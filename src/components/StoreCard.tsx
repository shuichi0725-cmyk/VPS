import Link from 'next/link';
import type { Store } from '@/lib/types';

const CATEGORY_COLORS: Record<string, string> = {
  'スーパーマーケット':     'bg-green-100 text-green-700',
  'コンビニエンスストア':   'bg-orange-100 text-orange-700',
  'ドラッグストア':         'bg-red-100 text-red-700',
  'ホームセンター':         'bg-yellow-100 text-yellow-700',
  'ディスカウントストア':   'bg-purple-100 text-purple-700',
  '百貨店・デパート':       'bg-pink-100 text-pink-700',
  '食料品専門店':           'bg-teal-100 text-teal-700',
  'その他':                 'bg-gray-100 text-gray-600',
};

export default function StoreCard({ store }: { store: Store }) {
  const badgeClass = CATEGORY_COLORS[store.category] ?? 'bg-gray-100 text-gray-600';

  return (
    <Link href={`/stores/${store.id}`}>
      <div className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow cursor-pointer h-full">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900">
              {store.name}
              {store.branch_name && (
                <span className="text-gray-500 font-normal"> {store.branch_name}</span>
              )}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {[store.prefecture_name, store.municipality_name].filter(Boolean).join(' ')}
            </p>
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${badgeClass}`}>
            {store.category}
          </span>
        </div>

        {store.address && (
          <p className="mt-2 text-xs text-gray-500 truncate">{store.address}</p>
        )}

        <div className="mt-3 pt-3 border-t flex items-center justify-between text-xs text-gray-400">
          <span>価格情報 {store.price_count ?? 0}件</span>
        </div>
      </div>
    </Link>
  );
}
