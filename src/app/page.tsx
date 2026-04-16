'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import PriceCard from '@/components/PriceCard';
import type { PriceReport, Prefecture } from '@/lib/types';

export default function HomePage() {
  const [query, setQuery]           = useState('');
  const [prefectureId, setPrefId]   = useState('');
  const [prefectures, setPrefectures] = useState<Prefecture[]>([]);
  const [prices, setPrices]         = useState<PriceReport[]>([]);
  const [total, setTotal]           = useState(0);
  const [loading, setLoading]       = useState(false);

  useEffect(() => {
    fetch('/api/prefectures').then(r => r.json()).then(setPrefectures);
  }, []);

  const search = useCallback(async (q: string, pref: string) => {
    setLoading(true);
    const params = new URLSearchParams({ limit: '20' });
    if (q)    params.set('q', q);
    if (pref) params.set('prefecture_id', pref);
    const data = await fetch(`/api/prices?${params}`).then(r => r.json());
    setPrices(data.prices ?? []);
    setTotal(data.total ?? 0);
    setLoading(false);
  }, []);

  useEffect(() => { search(query, prefectureId); }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    search(query, prefectureId);
  }

  return (
    <div>
      {/* Hero */}
      <section className="text-center py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          全国の価格情報を、みんなで共有
        </h1>
        <p className="text-gray-500 mb-8">
          近くのスーパーやコンビニの値段を投稿・検索できます
        </p>

        {/* Search bar */}
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="商品名で検索 (例: 牛乳、卵、ポテトチップス...)"
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={prefectureId}
            onChange={e => setPrefId(e.target.value)}
            className="border rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">全国</option>
            {prefectures.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            検索
          </button>
        </form>
      </section>

      {/* CTAs */}
      <div className="flex flex-wrap justify-center gap-3 mb-10 text-sm">
        <Link
          href="/submit"
          className="bg-orange-500 text-white px-5 py-2 rounded-full font-semibold hover:bg-orange-600 transition-colors"
        >
          価格を投稿する
        </Link>
        <Link
          href="/stores"
          className="border border-gray-300 text-gray-700 px-5 py-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          店舗を探す
        </Link>
      </div>

      {/* Results */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">
            {query || prefectureId
              ? `検索結果 (${total}件)`
              : `最新の価格情報 (${total}件)`}
          </h2>
          {(query || prefectureId) && (
            <button
              onClick={() => { setQuery(''); setPrefId(''); search('', ''); }}
              className="text-sm text-blue-600 hover:underline"
            >
              クリア
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-400">読み込み中...</div>
        ) : prices.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg mb-2">まだ価格情報がありません</p>
            <Link href="/submit" className="text-blue-600 hover:underline">
              最初の価格を投稿してみましょう！
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {prices.map(p => (
              <PriceCard key={p.id} report={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
