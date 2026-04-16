import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const storeId      = searchParams.get('store_id');
  const prefectureId = searchParams.get('prefecture_id');
  const q            = searchParams.get('q');
  const limit        = Math.min(Number(searchParams.get('limit') ?? 20), 100);
  const offset       = Number(searchParams.get('offset') ?? 0);

  const db = getDb();

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (storeId) {
    conditions.push('pr.store_id = ?');
    params.push(storeId);
  }
  if (prefectureId) {
    conditions.push('s.prefecture_id = ?');
    params.push(prefectureId);
  }
  if (q) {
    conditions.push('pr.product_name LIKE ?');
    params.push(`%${q}%`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const rows = db
    .prepare(
      `SELECT pr.id, pr.store_id, pr.product_name, pr.product_brand, pr.product_volume,
              pr.price, pr.price_type, pr.note, pr.reporter_name, pr.created_at,
              s.name AS store_name, s.branch_name,
              p.name AS prefecture_name,
              m.name AS municipality_name
       FROM price_reports pr
       JOIN stores s      ON s.id = pr.store_id
       JOIN prefectures p ON p.id = s.prefecture_id
       LEFT JOIN municipalities m ON m.id = s.municipality_id
       ${where}
       ORDER BY pr.created_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  const total = (
    db
      .prepare(
        `SELECT COUNT(*) AS c
         FROM price_reports pr
         JOIN stores s ON s.id = pr.store_id
         ${where}`
      )
      .get(...params) as { c: number }
  ).c;

  return NextResponse.json({ prices: rows, total, limit, offset });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    store_id,
    product_name,
    product_brand,
    product_volume,
    price,
    price_type = 'tax_included',
    note,
    reporter_name = '匿名',
  } = body as {
    store_id: number;
    product_name: string;
    product_brand?: string;
    product_volume?: string;
    price: number;
    price_type?: string;
    note?: string;
    reporter_name?: string;
  };

  if (!store_id || !product_name?.trim() || price == null || price < 0) {
    return NextResponse.json({ error: '店舗・商品名・価格は必須です' }, { status: 400 });
  }

  const db = getDb();

  const storeExists = db.prepare('SELECT id FROM stores WHERE id = ?').get(store_id);
  if (!storeExists) {
    return NextResponse.json({ error: '指定された店舗が存在しません' }, { status: 404 });
  }

  const result = db
    .prepare(
      `INSERT INTO price_reports
         (store_id, product_name, product_brand, product_volume, price, price_type, note, reporter_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      store_id,
      product_name.trim(),
      product_brand?.trim() || null,
      product_volume?.trim() || null,
      price,
      price_type,
      note?.trim() || null,
      reporter_name?.trim() || '匿名'
    );

  const report = db
    .prepare('SELECT * FROM price_reports WHERE id = ?')
    .get(result.lastInsertRowid);

  return NextResponse.json(report, { status: 201 });
}
