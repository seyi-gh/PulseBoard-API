import { pool } from '../db/pool';
import { Router, Request, Response } from 'express';
import { FilterParams, MetricsPayload } from '../types';

export const metricsRouter = Router();

function validateFilters(query: Request['query']): FilterParams {
  const { from, to, region, category } = query;

  const VALID_REGIONS = ['North', 'South', 'East', 'West', 'Central'];
  const VALID_CATEGORIES = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports'];
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  return {
    from: typeof from === 'string' && DATE_RE.test(from) ? from : undefined,
    to: typeof to === 'string' && DATE_RE.test(to) ? to : undefined,
    region: typeof region === 'string' && VALID_REGIONS.includes(region) ? region : undefined,
    category: typeof category === 'string' && VALID_CATEGORIES.includes(category) ? category : undefined,
  };
}

export async function getMetrics(filters: FilterParams): Promise<MetricsPayload> {
  const conditions: string[] = [];
  const params: unknown[] = [];
  let i = 1;

  if (filters.from) { conditions.push(`created_at >= $${i++}`); params.push(filters.from); }
  if (filters.to) { conditions.push(`created_at <= $${i++}`); params.push(filters.to + 'T23:59:59Z'); }
  if (filters.region) { conditions.push(`region = $${i++}`); params.push(filters.region); }
  if (filters.category) { conditions.push(`category = $${i++}`); params.push(filters.category); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [totalSales, revenueByRegion, revenueByCategory, salesOverTime, totalOrders, activeUsers] =
    await Promise.all([
      pool.query(`SELECT COALESCE(SUM(amount),0) AS total FROM sales ${where}`, params),
      pool.query(`SELECT region, COALESCE(SUM(amount),0) AS revenue FROM sales ${where} GROUP BY region ORDER BY revenue DESC`, params),
      pool.query(`SELECT category, COALESCE(SUM(amount),0) AS revenue FROM sales ${where} GROUP BY category ORDER BY revenue DESC`, params),
      pool.query(`SELECT DATE(created_at) AS date, COALESCE(SUM(amount),0) AS total FROM sales ${where} GROUP BY DATE(created_at) ORDER BY date ASC`, params),
      pool.query(`SELECT COUNT(*) AS total FROM orders`),
      pool.query(`SELECT count FROM active_users_log ORDER BY recorded_at DESC LIMIT 1`),
    ]);

  return {
    totalSales: parseFloat(totalSales.rows[0].total),
    activeUsers: activeUsers.rows[0]?.count ?? 0,
    totalOrders: parseInt(totalOrders.rows[0].total, 10),
    revenueByRegion: revenueByRegion.rows.map((r: { region: string; revenue: string }) => ({
      region: r.region,
      revenue: parseFloat(r.revenue),
    })),
    revenueByCategory: revenueByCategory.rows.map((r: { category: string; revenue: string }) => ({
      category: r.category,
      revenue: parseFloat(r.revenue),
    })),
    salesOverTime: salesOverTime.rows.map((r: { date: string; total: string }) => ({
      date: r.date,
      total: parseFloat(r.total),
    })),
  };
}

metricsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const filters = validateFilters(req.query);
    const data = await getMetrics(filters);
    res.json(data);
  } catch (err) {
    console.error('Metrics error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

metricsRouter.get('/export', async (req: Request, res: Response) => {
  try {
    const filters = validateFilters(req.query);
    const data = await getMetrics(filters);

    const rows = data.salesOverTime.map(r => `${r.date},${r.total}`);
    const csv = ['date,total', ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="report.csv"');
    res.send(csv);
  } catch (err) {
    console.error('Export error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});