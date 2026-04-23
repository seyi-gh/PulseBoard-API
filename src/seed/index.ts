import { pool } from '../db/pool';
import { createSchema } from '../db/schema';

const REGIONS = ['North', 'South', 'East', 'West', 'Central'];
const CATEGORIES = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports'];
const STATUSES = ['pending', 'completed', 'cancelled'] as const;

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomItem<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(daysBack: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
  d.setHours(Math.floor(Math.random() * 24));
  d.setMinutes(Math.floor(Math.random() * 60));
  return d;
}

async function seed(): Promise<void> {
  await createSchema();

  // Clear existing
  await pool.query('TRUNCATE sales, orders, active_users_log RESTART IDENTITY CASCADE');

  // Sales: 2000 rows
  const salesValues: string[] = [];
  const salesParams: unknown[] = [];
  let p = 1;

  for (let i = 0; i < 2000; i++) {
    salesValues.push(`($${p++}, $${p++}, $${p++}, $${p++})`);
    salesParams.push(
      randomBetween(10, 5000).toFixed(2),
      randomItem(REGIONS),
      randomItem(CATEGORIES),
      randomDate(90),
    );
  }

  await pool.query(
    `INSERT INTO sales (amount, region, category, created_at) VALUES ${salesValues.join(',')}`,
    salesParams,
  );

  // Orders: 1000 rows
  const orderValues: string[] = [];
  const orderParams: unknown[] = [];
  p = 1;

  for (let i = 0; i < 1000; i++) {
    orderValues.push(`($${p++}, $${p++}, $${p++})`);
    orderParams.push(
      randomItem(STATUSES),
      randomBetween(20, 8000).toFixed(2),
      randomDate(90),
    );
  }

  await pool.query(
    `INSERT INTO orders (status, total, created_at) VALUES ${orderValues.join(',')}`,
    orderParams,
  );

  // Active users log: 500 rows
  const uvValues: string[] = [];
  const uvParams: unknown[] = [];
  p = 1;

  for (let i = 0; i < 500; i++) {
    uvValues.push(`($${p++}, $${p++})`);
    uvParams.push(
      Math.floor(randomBetween(50, 1200)),
      randomDate(90),
    );
  }

  await pool.query(
    `INSERT INTO active_users_log (count, recorded_at) VALUES ${uvValues.join(',')}`,
    uvParams,
  );

  console.log('Seed complete: 2000 sales, 1000 orders, 500 active_users_log');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});