import Database from 'better-sqlite3';
import { env } from './env';
import path from 'path';
import fs from 'fs';

// Ensure the data directory exists
const dbDir = path.dirname(path.resolve(env.DB_PATH));
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Connect to SQLite using better-sqlite3
const db = new Database(path.resolve(env.DB_PATH), { verbose: console.log });

// Enable foreign keys
db.pragma('foreign_keys = ON');

export default db;