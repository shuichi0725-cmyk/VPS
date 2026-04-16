import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const prefectureId = searchParams.get('prefecture_id');

  const db = getDb();

  if (prefectureId) {
    const rows = db
      .prepare(
        `SELECT m.id, m.prefecture_id, m.name, p.name AS prefecture_name
         FROM municipalities m
         JOIN prefectures p ON p.id = m.prefecture_id
         WHERE m.prefecture_id = ?
         ORDER BY m.name`
      )
      .all(prefectureId);
    return NextResponse.json(rows);
  }

  const rows = db
    .prepare(
      `SELECT m.id, m.prefecture_id, m.name, p.name AS prefecture_name
       FROM municipalities m
       JOIN prefectures p ON p.id = m.prefecture_id
       ORDER BY m.prefecture_id, m.name`
    )
    .all();
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { prefecture_id, name } = body as { prefecture_id: number; name: string };

  if (!prefecture_id || !name?.trim()) {
    return NextResponse.json({ error: '都道府県IDと市区町村名は必須です' }, { status: 400 });
  }

  const db = getDb();

  const existing = db
    .prepare('SELECT id FROM municipalities WHERE prefecture_id = ? AND name = ?')
    .get(prefecture_id, name.trim());
  if (existing) {
    return NextResponse.json(existing);
  }

  const result = db
    .prepare('INSERT INTO municipalities (prefecture_id, name) VALUES (?, ?)')
    .run(prefecture_id, name.trim());

  return NextResponse.json({ id: result.lastInsertRowid, prefecture_id, name: name.trim() }, { status: 201 });
}
