import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  const db = getDb();
  const prefectures = db.prepare('SELECT id, name, name_kana FROM prefectures ORDER BY id').all();
  return NextResponse.json(prefectures);
}
