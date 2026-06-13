import Database from 'better-sqlite3';
import path from 'path';

// Define the path to the database file
const dbPath = path.resolve(process.cwd(), 'data.db');

// Initialize the database connection
const db = new Database(dbPath);

// Define the schema
const initDb = () => {
  // Create cases table if not exists (original schema)
  db.exec(`
    CREATE TABLE IF NOT EXISTS cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      address TEXT,
      region TEXT,
      type TEXT,
      size REAL,
      rooms INTEGER,
      bathrooms INTEGER,
      price REAL,
      description TEXT,
      image TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create customers table
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      address TEXT,
      notes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Check and add new columns to cases table if they don't exist
  const tableInfo = db.prepare("PRAGMA table_info(cases)").all();
  const hasCustomerId = tableInfo.some(col => col.name === 'customerId');
  const hasStatus = tableInfo.some(col => col.name === 'status');
  const hasAgentId = tableInfo.some(col => col.name === 'agentId');

  if (!hasCustomerId) {
    db.exec(`ALTER TABLE cases ADD COLUMN customerId INTEGER`);
  }
  if (!hasStatus) {
    db.exec(`ALTER TABLE cases ADD COLUMN status TEXT DEFAULT '目前委任'`);
  }
  if (!hasAgentId) {
    db.exec(`ALTER TABLE cases ADD COLUMN agentId INTEGER`);
  }

  // Create agents table
  db.exec(`
    CREATE TABLE IF NOT EXISTS agents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      address TEXT,
      notes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const agentTableInfo = db.prepare("PRAGMA table_info(agents)").all();
  const hasAgentAddress = agentTableInfo.some(col => col.name === 'address');
  if (!hasAgentAddress) {
    db.exec(`ALTER TABLE agents ADD COLUMN address TEXT`);
  }
};

// Initialize the schema when the module is imported
initDb();

export default db;
