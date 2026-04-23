import { pool } from '../db/pool';

const REGIONS = ['North', 'South', 'East', 'West', 'Central'];
const CATEGORIES = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports'];
const STATUSES = ['pending', 'completed', 'cancelled'] as const;

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function startSimulator(): Promise<void> {
  setInterval(async () => {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      await client.query(`
        DELETE FROM sales WHERE id = (SELECT id FROM sales ORDER BY created_at ASC LIMIT 1)
      `);
      await client.query(
        'INSERT INTO sales (amount, region, category) VALUES ($1, $2, $3)',
        [rand(10, 5000).toFixed(2), pick(REGIONS), pick(CATEGORIES)],
      );

      await client.query(`
        DELETE FROM orders WHERE id = (SELECT id FROM orders ORDER BY created_at ASC LIMIT 1)
      `);
      await client.query(
        'INSERT INTO orders (status, total) VALUES ($1, $2)',
        [pick(STATUSES), rand(20, 8000).toFixed(2)],
      );

      await client.query(`
        DELETE FROM active_users_log WHERE id = (SELECT id FROM active_users_log ORDER BY recorded_at ASC LIMIT 1)
      `);
      await client.query(
        'INSERT INTO active_users_log (count) VALUES ($1)',
        [Math.floor(rand(50, 1200))],
      );

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Simulator error:', err);
    } finally {
      client.release();
    }
  }, 3000);

  console.log('Simulator running — rotating rows every 3s');
}