import { LegoSet } from '@/types/LegoSet';
import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'sets.db';

type SetRow = {
  id: string;
  name: string;
  number: number;
  theme: string;
  price: number;
  piece_count: number;
  image_url: string | null;
  stores: string | null;
  retirement_date: string | null;
  note: string | null;
};

const DATABASE_VERSION = 1;

/** Create or upgrade the tables. Runs once when the app opens the database. */
export async function migrate(db: SQLiteDatabase) {
  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = result?.user_version ?? 0;
  if (version >= DATABASE_VERSION) return;

  if (version === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = 'wal';
      CREATE TABLE IF NOT EXISTS sets (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        number INTEGER NOT NULL,
        theme TEXT NOT NULL,
        price REAL NOT NULL,
        piece_count INTEGER NOT NULL,
        image_url TEXT,
        stores TEXT,
        retirement_date TEXT,
        note TEXT,
        created_at INTEGER NOT NULL
      );
    `);
    version = 1;
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

const fromRow = (row: SetRow): LegoSet => ({
  id: row.id,
  name: row.name,
  number: row.number,
  theme: row.theme,
  price: row.price,
  pieceCount: row.piece_count,
  imageUrl: row.image_url ?? undefined,
  stores: row.stores ?? undefined,
  retirementDate: row.retirement_date ?? undefined,
  note: row.note ?? undefined,
});

export async function loadSets(db: SQLiteDatabase): Promise<LegoSet[]> {
  const rows = await db.getAllAsync<SetRow>('SELECT * FROM sets ORDER BY created_at');
  return rows.map(fromRow);
}

export async function insertSet(db: SQLiteDatabase, set: LegoSet) {
  await db.runAsync(
    `INSERT INTO sets (id, name, number, theme, price, piece_count, image_url, stores, retirement_date, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    set.id,
    set.name,
    set.number,
    set.theme,
    set.price,
    set.pieceCount,
    set.imageUrl ?? null,
    set.stores ?? null,
    set.retirementDate ?? null,
    set.note ?? null,
    Date.now(),
  );
}

export async function updateSetRow(db: SQLiteDatabase, set: LegoSet) {
  await db.runAsync(
    `UPDATE sets SET name = ?, number = ?, theme = ?, price = ?, piece_count = ?, image_url = ?, stores = ?, retirement_date = ?, note = ?
     WHERE id = ?`,
    set.name,
    set.number,
    set.theme,
    set.price,
    set.pieceCount,
    set.imageUrl ?? null,
    set.stores ?? null,
    set.retirementDate ?? null,
    set.note ?? null,
    set.id,
  );
}

export async function deleteSetRow(db: SQLiteDatabase, id: string) {
  await db.runAsync('DELETE FROM sets WHERE id = ?', id);
}
