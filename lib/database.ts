import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Database version. Bump this when you add new migrations (e.g. new tables or columns).
 * We use SQLite's PRAGMA user_version to run migrations only when needed.
 */
const DATABASE_VERSION = 1;

/** One row from the order_types table */
export interface OrderType {
  id: number;
  name: string;
  sort_order: number;
}

/** One row from the orders table */
export interface Order {
  id: number;
  customer_name: string;
  phone: string | null;
  email: string | null;
  order_type_id: number;
  description: string | null;
  order_date: string;
  delivery_date: string;
  price: number;
  status: 'pending' | 'completed';
  created_at: string;
}

/** Default order types to insert when the database is first created */
const DEFAULT_ORDER_TYPES = [
  'Brownie',
  'Engagement Cake',
  'Wedding Cake',
  'Brookies',
  'Cookies',
];

/**
 * Called when the app opens the database (via SQLiteProvider onInit).
 * Creates tables if they don't exist and seeds order_types on first run.
 */
export async function initDatabase(db: SQLiteDatabase): Promise<void> {
  const result = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) {
    return;
  }

  // Enable WAL for better performance
  await db.execAsync("PRAGMA journal_mode = 'wal'");

  if (currentVersion === 0) {
    // Create order_types table (dropdown options for "Order Type")
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS order_types (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );
    `);

    // Create orders table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        order_type_id INTEGER NOT NULL,
        description TEXT,
        order_date TEXT NOT NULL,
        delivery_date TEXT NOT NULL,
        price REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL,
        FOREIGN KEY (order_type_id) REFERENCES order_types (id)
      );
    `);

    // Seed default order types
    for (let i = 0; i < DEFAULT_ORDER_TYPES.length; i++) {
      await db.runAsync(
        'INSERT INTO order_types (name, sort_order) VALUES (?, ?)',
        DEFAULT_ORDER_TYPES[i],
        i
      );
    }
  }

  // Mark migration as done
  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

/**
 * Deletes all orders and order types, then re-seeds default order types.
 * Use for "Clear all data" in Settings.
 */
export async function clearAllData(db: SQLiteDatabase): Promise<void> {
  await db.runAsync('DELETE FROM orders');
  await db.runAsync('DELETE FROM order_types');
  for (let i = 0; i < DEFAULT_ORDER_TYPES.length; i++) {
    await db.runAsync(
      'INSERT INTO order_types (name, sort_order) VALUES (?, ?)',
      DEFAULT_ORDER_TYPES[i],
      i
    );
  }
}
