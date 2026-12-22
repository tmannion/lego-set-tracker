import { LegoSet, Priority, SetStatus } from '@/types/LegoSet';
import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'sets.db';

type SetRow = {
  id: string;
  status: string;
  priority: string | null;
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

const DATABASE_VERSION = 3;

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

  if (version === 1) {
    // #9: owned sets. Every set saved before this was on the wishlist.
    await db.execAsync(`ALTER TABLE sets ADD COLUMN status TEXT NOT NULL DEFAULT 'wanted';`);
    version = 2;
  }

  if (version === 2) {
    // #12: priority (high / medium / low), empty for sets saved before this.
    await db.execAsync(`ALTER TABLE sets ADD COLUMN priority TEXT;`);
    version = 3;
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

// Stores are saved as a JSON list. Sets saved before #23 hold plain text: keep it as one store.
const parseStores = (text: string | null): string[] | undefined => {
  if (!text) return undefined;
  try {
    const list = JSON.parse(text);
    if (Array.isArray(list)) return list.map(String);
  } catch {
    // plain text from before #23
  }
  return [text];
};

const storesToText = (stores?: string[]) => (stores && stores.length > 0 ? JSON.stringify(stores) : null);

const toPriority = (text: string | null): Priority | undefined =>
  text === 'high' || text === 'medium' || text === 'low' ? text : undefined;

const fromRow = (row: SetRow): LegoSet => ({
  id: row.id,
  status: (row.status === 'owned' ? 'owned' : 'wanted') as SetStatus,
  name: row.name,
  number: row.number,
  theme: row.theme,
  price: row.price,
  pieceCount: row.piece_count,
  imageUrl: row.image_url ?? undefined,
  stores: parseStores(row.stores),
  retirementDate: row.retirement_date ?? undefined,
  note: row.note ?? undefined,
  priority: toPriority(row.priority),
});

export async function loadSets(db: SQLiteDatabase): Promise<LegoSet[]> {
  const rows = await db.getAllAsync<SetRow>('SELECT * FROM sets ORDER BY created_at');
  return rows.map(fromRow);
}

export async function insertSet(db: SQLiteDatabase, set: LegoSet) {
  await db.runAsync(
    `INSERT INTO sets (id, status, name, number, theme, price, piece_count, image_url, stores, retirement_date, note, priority, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    set.id,
    set.status,
    set.name,
    set.number,
    set.theme,
    set.price,
    set.pieceCount,
    set.imageUrl ?? null,
    storesToText(set.stores),
    set.retirementDate ?? null,
    set.note ?? null,
    set.priority ?? null,
    Date.now(),
  );
}

export async function updateSetRow(db: SQLiteDatabase, set: LegoSet) {
  await db.runAsync(
    `UPDATE sets SET status = ?, name = ?, number = ?, theme = ?, price = ?, piece_count = ?, image_url = ?, stores = ?, retirement_date = ?, note = ?, priority = ?
     WHERE id = ?`,
    set.status,
    set.name,
    set.number,
    set.theme,
    set.price,
    set.pieceCount,
    set.imageUrl ?? null,
    storesToText(set.stores),
    set.retirementDate ?? null,
    set.note ?? null,
    set.priority ?? null,
    set.id,
  );
}

export async function deleteSetRow(db: SQLiteDatabase, id: string) {
  await db.runAsync('DELETE FROM sets WHERE id = ?', id);
}
