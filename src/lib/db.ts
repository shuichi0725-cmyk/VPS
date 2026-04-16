import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'db.sqlite');

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  _db = new Database(DB_PATH);
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');

  initSchema(_db);
  seedPrefectures(_db);

  return _db;
}

function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS prefectures (
      id   INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      name_kana TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS municipalities (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      prefecture_id  INTEGER NOT NULL,
      name           TEXT NOT NULL,
      FOREIGN KEY (prefecture_id) REFERENCES prefectures(id),
      UNIQUE(prefecture_id, name)
    );

    CREATE TABLE IF NOT EXISTS stores (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      name             TEXT NOT NULL,
      branch_name      TEXT,
      address          TEXT,
      municipality_id  INTEGER,
      prefecture_id    INTEGER NOT NULL,
      category         TEXT NOT NULL DEFAULT 'その他',
      created_at       TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (municipality_id) REFERENCES municipalities(id),
      FOREIGN KEY (prefecture_id)   REFERENCES prefectures(id)
    );

    CREATE TABLE IF NOT EXISTS price_reports (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      store_id       INTEGER NOT NULL,
      product_name   TEXT NOT NULL,
      product_brand  TEXT,
      product_volume TEXT,
      price          INTEGER NOT NULL,
      price_type     TEXT NOT NULL DEFAULT 'tax_included',
      note           TEXT,
      reporter_name  TEXT NOT NULL DEFAULT '匿名',
      created_at     TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (store_id) REFERENCES stores(id)
    );

    CREATE INDEX IF NOT EXISTS idx_stores_prefecture   ON stores(prefecture_id);
    CREATE INDEX IF NOT EXISTS idx_stores_municipality ON stores(municipality_id);
    CREATE INDEX IF NOT EXISTS idx_prices_store        ON price_reports(store_id);
    CREATE INDEX IF NOT EXISTS idx_prices_product      ON price_reports(product_name);
    CREATE INDEX IF NOT EXISTS idx_prices_created      ON price_reports(created_at DESC);
  `);
}

function seedPrefectures(db: Database.Database): void {
  const count = (db.prepare('SELECT COUNT(*) as c FROM prefectures').get() as { c: number }).c;
  if (count > 0) return;

  const prefectures = [
    [1,  '北海道',   'ほっかいどう'],
    [2,  '青森県',   'あおもりけん'],
    [3,  '岩手県',   'いわてけん'],
    [4,  '宮城県',   'みやぎけん'],
    [5,  '秋田県',   'あきたけん'],
    [6,  '山形県',   'やまがたけん'],
    [7,  '福島県',   'ふくしまけん'],
    [8,  '茨城県',   'いばらきけん'],
    [9,  '栃木県',   'とちぎけん'],
    [10, '群馬県',   'ぐんまけん'],
    [11, '埼玉県',   'さいたまけん'],
    [12, '千葉県',   'ちばけん'],
    [13, '東京都',   'とうきょうと'],
    [14, '神奈川県', 'かながわけん'],
    [15, '新潟県',   'にいがたけん'],
    [16, '富山県',   'とやまけん'],
    [17, '石川県',   'いしかわけん'],
    [18, '福井県',   'ふくいけん'],
    [19, '山梨県',   'やまなしけん'],
    [20, '長野県',   'ながのけん'],
    [21, '岐阜県',   'ぎふけん'],
    [22, '静岡県',   'しずおかけん'],
    [23, '愛知県',   'あいちけん'],
    [24, '三重県',   'みえけん'],
    [25, '滋賀県',   'しがけん'],
    [26, '京都府',   'きょうとふ'],
    [27, '大阪府',   'おおさかふ'],
    [28, '兵庫県',   'ひょうごけん'],
    [29, '奈良県',   'ならけん'],
    [30, '和歌山県', 'わかやまけん'],
    [31, '鳥取県',   'とっとりけん'],
    [32, '島根県',   'しまねけん'],
    [33, '岡山県',   'おかやまけん'],
    [34, '広島県',   'ひろしまけん'],
    [35, '山口県',   'やまぐちけん'],
    [36, '徳島県',   'とくしまけん'],
    [37, '香川県',   'かがわけん'],
    [38, '愛媛県',   'えひめけん'],
    [39, '高知県',   'こうちけん'],
    [40, '福岡県',   'ふくおかけん'],
    [41, '佐賀県',   'さがけん'],
    [42, '長崎県',   'ながさきけん'],
    [43, '熊本県',   'くまもとけん'],
    [44, '大分県',   'おおいたけん'],
    [45, '宮崎県',   'みやざきけん'],
    [46, '鹿児島県', 'かごしまけん'],
    [47, '沖縄県',   'おきなわけん'],
  ];

  const insert = db.prepare('INSERT INTO prefectures (id, name, name_kana) VALUES (?, ?, ?)');
  const insertMany = db.transaction((rows: (string | number)[][]) => {
    for (const row of rows) insert.run(row);
  });
  insertMany(prefectures);
}
