import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();

  const store = db
    .prepare(
      `SELECT s.*, p.name AS prefecture_name, m.name AS municipality_name
       FROM stores s
       JOIN prefectures p ON p.id = s.prefecture_id
       LEFT JOIN municipalities m ON m.id = s.municipality_id
       WHERE s.id = ?`
    )
    .get(id);

  if (!store) {
    return NextResponse.json({ error: '店舗が見つかりません' }, { status: 404 });
  }

  const prices = db
    .prepare(
      `SELECT * FROM price_reports
       WHERE store_id = ?
       ORDER BY created_at DESC
       LIMIT 100`
    )
    .all(id);

  return NextResponse.json({ store, prices });
}
