'use client';

import { useEffect, useState, useCallback } from 'react';
import StoreCard from '@/components/StoreCard';
import type { Store, Prefecture, Municipality } from '@/lib/types';
import { STORE_CATEGORIES } from '@/lib/types';

export default function StoresPage() {
  const [prefectures, setPrefectures]   = useState<Prefecture[]>([]);
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [stores, setStores]             = useState<Store[]>([]);
  const [total, setTotal]               = useState(0);
  const [loading, setLoading]           = useState(false);

  const [prefId, setPrefId]         = useState('');
  const [muncId, setMuncId]         = useState('');
  const [category, setCategory]     = useState('');
  const [query, setQuery]           = useState('');

  useEffect(() => {
    fetch('/api/prefectures').then(r => r.json()).then(setPrefectures);
  }, []);

  useEffect(() => {
    setMuncId('');
    if (!prefId) { setMunicipalities([]); return; }
    fetch(`/api/municipalities?prefecture_id=${prefId}`)
      .then(r => r.json())
      .then(setMunicipalities);
  }, [prefId]);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ limit: '50' });
    if (prefId)   params.set('prefecture_id', prefId);
    if (muncId)   params.set('municipality_id', muncId);
    if (query)    params.set('q', query);
    const data = await fetch(`/api/stores?${params}`).then(r => r.json());
    setStores(data.stores ?? []);
    setTotal(data.total ?? 0);
    setLoading(false);
  }, [prefId, muncId, query]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">店舗一覧</h1>

      {/* Filters */}
      <div className="bg-white rounded-xl border p-4 mb-6 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="店名で検索..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-48"
        />
        <select
          value={prefId}
          onChange={e => setPrefId(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">都道府県 (全国)</option>
          {prefectures.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        {municipalities.length > 0 && (
          <select
            value={muncId}
            onChange={e => setMuncId(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">市区町村 (全て)</option>
            {municipalities.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        )}
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">業種 (全て)</option>
          {STORE_CATEGORIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Count */}
      <p className="text-sm text-gray-500 mb-4">{total}件の店舗</p>

      {/* Store grid */}
      {loading ? (
        <div className="text-center py-16 text-gray-400">読み込み中...</div>
      ) : stores.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg mb-2">店舗が見つかりません</p>
          <p className="text-sm">価格を投稿すると自動的に店舗が登録されます</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores
            .filter(s => !category || s.category === category)
            .map(s => <StoreCard key={s.id} store={s} />)}
        </div>
      )}
    </div>
  );
}
