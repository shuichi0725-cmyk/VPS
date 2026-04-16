'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import PriceCard from '@/components/PriceCard';
import type { Store, PriceReport } from '@/lib/types';

const CATEGORY_COLORS: Record<string, string> = {
  'スーパーマーケット':   'bg-green-100 text-green-700',
  'コンビニエンスストア': 'bg-orange-100 text-orange-700',
  'ドラッグストア':       'bg-red-100 text-red-700',
  'ホームセンター':       'bg-yellow-100 text-yellow-700',
  'ディスカウントストア': 'bg-purple-100 text-purple-700',
  '百貨店・デパート':     'bg-pink-100 text-pink-700',
  '食料品専門店':         'bg-teal-100 text-teal-700',
  'その他':               'bg-gray-100 text-gray-600',
};

export default function StoreDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [store, setStore]   = useState<Store | null>(null);
  const [prices, setPrices] = useState<PriceReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    fetch(`/api/stores/${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) { setError(data.error); return; }
        setStore(data.store);
        setPrices(data.prices);
      })
      .catch(() => setError('読み込みに失敗しました'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-20 text-gray-400">読み込み中...</div>;
  if (error)   return <div className="text-center py-20 text-red-500">{error}</div>;
  if (!store)  return null;

  const badgeClass = CATEGORY_COLORS[store.category] ?? 'bg-gray-100 text-gray-600';

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-4 flex items-center gap-1">
        <Link href="/" className="hover:underline">トップ</Link>
        <span>/</span>
        <Link href="/stores" className="hover:underline">店舗一覧</Link>
        <span>/</span>
        <span className="text-gray-800">{store.name}</span>
      </nav>

      {/* Store header */}
      <div className="bg-white rounded-xl border p-6 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {store.name}
              {store.branch_name && (
                <span className="text-gray-500 font-normal text-xl"> {store.branch_name}</span>
              )}
            </h1>
            <p className="text-gray-500 mt-1">
              {[store.prefecture_name, store.municipality_name].filter(Boolean).join(' ')}
            </p>
            {store.address && <p className="text-sm text-gray-500 mt-1">{store.address}</p>}
          </div>
          <span className={`text-sm px-3 py-1 rounded-full shrink-0 ${badgeClass}`}>
            {store.category}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
          <span>価格情報 {prices.length}件</span>
        </div>
      </div>

      {/* Action */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-800">価格情報一覧</h2>
        <Link
          href={`/submit?store_id=${store.id}`}
          className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-orange-600 transition-colors"
        >
          この店舗の価格を投稿
        </Link>
      </div>

      {/* Price list */}
      {prices.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="mb-2">まだ価格情報がありません</p>
          <Link
            href={`/submit?store_id=${store.id}`}
            className="text-blue-600 hover:underline"
          >
            最初の価格を投稿する
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {prices.map(p => (
            <PriceCard key={p.id} report={p} showStore={false} />
          ))}
        </div>
      )}
    </div>
  );
}
