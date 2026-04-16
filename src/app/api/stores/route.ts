import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const prefectureId  = searchParams.get('prefecture_id');
  const municipalityId = searchParams.get('municipality_id');
  const q             = searchParams.get('q');
  const limit         = Math.min(Number(searchParams.get('limit') ?? 50), 100);
  const offset        = Number(searchParams.get('offset') ?? 0);

  const db = getDb();

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (prefectureId) {
    conditions.push('s.prefecture_id = ?');
    params.push(prefectureId);
  }
  if (municipalityId) {
    conditions.push('s.municipality_id = ?');
    params.push(municipalityId);
  }
  if (q) {
    conditions.push('(s.name LIKE ? OR s.branch_name LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const rows = db
    .prepare(
      `SELECT s.id, s.name, s.branch_name, s.address, s.municipality_id, s.prefecture_id,
              s.category, s.created_at,
              p.name  AS prefecture_name,
              m.name  AS municipality_name,
              COUNT(pr.id) AS price_count
       FROM stores s
       JOIN prefectures p ON p.id = s.prefecture_id
       LEFT JOIN municipalities m ON m.id = s.municipality_id
       LEFT JOIN price_reports pr ON pr.store_id = s.id
       ${where}
       GROUP BY s.id
       ORDER BY s.created_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  const total = (
    db
      .prepare(`SELECT COUNT(*) AS c FROM stores s ${where}`)
      .get(...params) as { c: number }
  ).c;

  return NextResponse.json({ stores: rows, total, limit, offset });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, branch_name, address, municipality_id, prefecture_id, category } = body as {
    name: string;
    branch_name?: string;
    address?: string;
    municipality_id?: number;
    prefecture_id: number;
    category: string;
  };

  if (!name?.trim() || !prefecture_id || !category) {
    return NextResponse.json({ error: '店名・都道府県・業種は必須です' }, { status: 400 });
  }

  const db = getDb();

  const result = db
    .prepare(
      `INSERT INTO stores (name, branch_name, address, municipality_id, prefecture_id, category)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      name.trim(),
      branch_name?.trim() || null,
      address?.trim() || null,
      municipality_id || null,
      prefecture_id,
      category
    );

  const store = db
    .prepare(
      `SELECT s.*, p.name AS prefecture_name, m.name AS municipality_name
       FROM stores s
       JOIN prefectures p ON p.id = s.prefecture_id
       LEFT JOIN municipalities m ON m.id = s.municipality_id
       WHERE s.id = ?`
    )
    .get(result.lastInsertRowid);

  return NextResponse.json(store, { status: 201 });
}
