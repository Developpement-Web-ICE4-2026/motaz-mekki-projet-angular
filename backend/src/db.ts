import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dbPath = process.env.DB_PATH ?? './data/forepets.db';
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK (length(trim(username)) > 0),
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS pets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    species TEXT NOT NULL CHECK (length(trim(species)) > 0),
    breed TEXT,
    birth_date TEXT CHECK (
      birth_date IS NULL OR birth_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
    ),
    weight_kg REAL CHECK (weight_kg IS NULL OR weight_kg > 0)
  );

  CREATE TABLE IF NOT EXISTS health_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pet_id INTEGER NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('checkup', 'vaccine', 'weight', 'note')),
    record_date TEXT NOT NULL CHECK (
      record_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
    ),
    weight_kg REAL CHECK (weight_kg IS NULL OR weight_kg > 0),
    notes TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_health_records_pet_id
    ON health_records(pet_id);

  CREATE INDEX IF NOT EXISTS idx_health_records_record_date
    ON health_records(record_date);

  CREATE TABLE IF NOT EXISTS care_reminders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pet_id INTEGER NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('checkup', 'vaccine')),
    due_date TEXT NOT NULL CHECK (
      due_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
    ),
    notes TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_care_reminders_pet_due_date
    ON care_reminders(pet_id, due_date);
`);

const healthRecordColumns = db.prepare('PRAGMA table_info(health_records)').all() as Array<{ name: string }>;
if (!healthRecordColumns.some(({ name }) => name === 'weight_kg')) {
  db.exec('ALTER TABLE health_records ADD COLUMN weight_kg REAL CHECK (weight_kg IS NULL OR weight_kg > 0)');
}

const petColumns = db.prepare('PRAGMA table_info(pets)').all() as Array<{ name: string }>;
if (!petColumns.some(({ name }) => name === 'user_id')) {
  db.exec('ALTER TABLE pets ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE CASCADE');
}

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_pets_user_id ON pets(user_id);
`);
