'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import type { Prefecture, Municipality, Store } from '@/lib/types';
import { STORE_CATEGORIES } from '@/lib/types';

type Step = 'location' | 'store' | 'price' | 'done';

function SubmitForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialStoreId = searchParams.get('store_id');

  const [step, setStep] = useState<Step>(initialStoreId ? 'price' : 'location');

  // Step 1 — location
  const [prefectures, setPrefectures]     = useState<Prefecture[]>([]);
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [prefId, setPrefId]               = useState('');
  const [muncId, setMuncId]               = useState('');
  const [newMuncName, setNewMuncName]     = useState('');

  // Step 2 — store
  const [stores, setStores]         = useState<Store[]>([]);
  const [storeId, setStoreId]       = useState(initialStoreId ?? '');
  const [newStore, setNewStore]     = useState({
    name: '', branch_name: '', address: '', category: 'スーパーマーケット',
  });

  // Step 3 — price
  const [priceForm, setPriceForm] = useState({
    product_name: '', product_brand: '', product_volume: '',
    price: '', price_type: 'tax_included', note: '', reporter_name: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  useEffect(() => {
    fetch('/api/prefectures').then(r => r.json()).then(setPrefectures);
  }, []);

  useEffect(() => {
    setMuncId('');
    setMunicipalities([]);
    if (!prefId) return;
    fetch(`/api/municipalities?prefecture_id=${prefId}`)
      .then(r => r.json())
      .then(setMunicipalities);
  }, [prefId]);

  useEffect(() => {
    if (!prefId) { setStores([]); return; }
    const params = new URLSearchParams({ prefecture_id: prefId, limit: '100' });
    if (muncId) params.set('municipality_id', muncId);
    fetch(`/api/stores?${params}`).then(r => r.json()).then(d => setStores(d.stores ?? []));
  }, [prefId, muncId]);

  // ── Step 1: Confirm location ──────────────────────────────────────────────
  async function handleLocationNext() {
    if (!prefId) { setError('都道府県を選択してください'); return; }
    setError('');

    // Create municipality if user typed a new one
    if (!muncId && newMuncName.trim()) {
      const res = await fetch('/api/municipalities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefecture_id: Number(prefId), name: newMuncName.trim() }),
      });
      const data = await res.json();
      setMuncId(String(data.id));
    }

    setStep('store');
  }

  // ── Step 2: Select or create store ────────────────────────────────────────
  async function handleStoreNext() {
    if (storeId) { setStep('price'); return; }

    // Create new store
    if (!newStore.name.trim()) { setError('店名を入力してください'); return; }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/stores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newStore,
          prefecture_id:   Number(prefId),
          municipality_id: muncId ? Number(muncId) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStoreId(String(data.id));
      setStep('price');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '店舗の登録に失敗しました');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Step 3: Submit price ───────────────────────────────────────────────────
  async function handlePriceSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!priceForm.product_name.trim() || !priceForm.price) {
      setError('商品名と価格を入力してください');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id:       Number(storeId),
          product_name:   priceForm.product_name,
          product_brand:  priceForm.product_brand || undefined,
          product_volume: priceForm.product_volume || undefined,
          price:          Number(priceForm.price),
          price_type:     priceForm.price_type,
          note:           priceForm.note || undefined,
          reporter_name:  priceForm.reporter_name || '匿名',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStep('done');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '投稿に失敗しました');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Step indicator ─────────────────────────────────────────────────────────
  const steps = ['location', 'store', 'price'];
  const stepLabels = ['場所を選ぶ', '店舗を選ぶ', '価格を入力'];
  const currentIdx = steps.indexOf(step);

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">価格を投稿する</h1>

      {/* Step progress */}
      {step !== 'done' && (
        <div className="flex items-center mb-8">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
                ${i <= currentIdx ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                {i + 1}
              </div>
              <span className={`ml-1.5 text-xs hidden sm:block ${i <= currentIdx ? 'text-blue-600' : 'text-gray-400'}`}>
                {stepLabels[i]}
              </span>
              {i < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${i < currentIdx ? 'bg-blue-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 mb-4 text-sm">
          {error}
        </div>
      )}

      {/* ── STEP 1: Location ── */}
      {step === 'location' && (
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">店舗の場所を選んでください</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">都道府県 *</label>
            <select
              value={prefId}
              onChange={e => setPrefId(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">選択してください</option>
              {prefectures.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">市区町村</label>
            {municipalities.length > 0 ? (
              <select
                value={muncId}
                onChange={e => setMuncId(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">選択してください (任意)</option>
                {municipalities.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="市区町村名を入力 (例: 渋谷区、横浜市)"
                value={newMuncName}
                onChange={e => setNewMuncName(e.target.value)}
                disabled={!prefId}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
              />
            )}
          </div>

          <button
            onClick={handleLocationNext}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            次へ
          </button>
        </div>
      )}

      {/* ── STEP 2: Store ── */}
      {step === 'store' && (
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">店舗を選んでください</h2>

          {stores.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">既存の店舗から選ぶ</label>
              <select
                value={storeId}
                onChange={e => setStoreId(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">新しい店舗を登録する</option>
                {stores.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}{s.branch_name ? ` ${s.branch_name}` : ''} ({s.category})
                  </option>
                ))}
              </select>
            </div>
          )}

          {!storeId && (
            <div className="space-y-3 pt-2">
              <p className="text-sm font-medium text-gray-700">新しい店舗を登録</p>
              <div>
                <label className="block text-xs text-gray-600 mb-1">店名 *</label>
                <input
                  type="text"
                  placeholder="例: イオン、セブン-イレブン"
                  value={newStore.name}
                  onChange={e => setNewStore(s => ({ ...s, name: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">支店・店舗名 (任意)</label>
                <input
                  type="text"
                  placeholder="例: ○○店、××号店"
                  value={newStore.branch_name}
                  onChange={e => setNewStore(s => ({ ...s, branch_name: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">住所 (任意)</label>
                <input
                  type="text"
                  placeholder="例: 東京都渋谷区○○1-2-3"
                  value={newStore.address}
                  onChange={e => setNewStore(s => ({ ...s, address: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">業種 *</label>
                <select
                  value={newStore.category}
                  onChange={e => setNewStore(s => ({ ...s, category: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  {STORE_CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => { setError(''); setStep('location'); }}
              className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg hover:bg-gray-50 transition-colors"
            >
              戻る
            </button>
            <button
              onClick={handleStoreNext}
              disabled={submitting}
              className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60"
            >
              {submitting ? '登録中...' : '次へ'}
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 3: Price ── */}
      {step === 'price' && (
        <form onSubmit={handlePriceSubmit} className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">価格情報を入力してください</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">商品名 *</label>
            <input
              type="text"
              placeholder="例: 牛乳、コカ・コーラ 500ml、卵 10個"
              value={priceForm.product_name}
              onChange={e => setPriceForm(f => ({ ...f, product_name: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">メーカー・ブランド</label>
              <input
                type="text"
                placeholder="例: 明治、キリン"
                value={priceForm.product_brand}
                onChange={e => setPriceForm(f => ({ ...f, product_brand: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">容量・数量</label>
              <input
                type="text"
                placeholder="例: 500ml、1L、10個"
                value={priceForm.product_volume}
                onChange={e => setPriceForm(f => ({ ...f, product_volume: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">価格 (円) *</label>
              <input
                type="number"
                min={0}
                placeholder="例: 198"
                value={priceForm.price}
                onChange={e => setPriceForm(f => ({ ...f, price: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">税表示</label>
              <select
                value={priceForm.price_type}
                onChange={e => setPriceForm(f => ({ ...f, price_type: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="tax_included">税込</option>
                <option value="tax_excluded">税抜</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">メモ (任意)</label>
            <input
              type="text"
              placeholder="例: セール中、会員価格"
              value={priceForm.note}
              onChange={e => setPriceForm(f => ({ ...f, note: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">投稿者名 (任意)</label>
            <input
              type="text"
              placeholder="匿名"
              value={priceForm.reporter_name}
              onChange={e => setPriceForm(f => ({ ...f, reporter_name: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            {!initialStoreId && (
              <button
                type="button"
                onClick={() => { setError(''); setStep('store'); }}
                className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg hover:bg-gray-50 transition-colors"
              >
                戻る
              </button>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-orange-500 text-white py-2.5 rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-60"
            >
              {submitting ? '投稿中...' : '投稿する'}
            </button>
          </div>
        </form>
      )}

      {/* ── DONE ── */}
      {step === 'done' && (
        <div className="bg-white rounded-xl border p-8 text-center">
          <div className="text-5xl mb-4">✓</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">投稿完了！</h2>
          <p className="text-gray-500 mb-6">価格情報を投稿していただきありがとうございます。</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => {
                setStep('price');
                setPriceForm({ product_name: '', product_brand: '', product_volume: '', price: '', price_type: 'tax_included', note: '', reporter_name: '' });
                setError('');
              }}
              className="border border-gray-300 text-gray-700 px-5 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              続けて投稿する
            </button>
            <button
              onClick={() => router.push('/')}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              トップに戻る
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SubmitPage() {
  return (
    <Suspense>
      <SubmitForm />
    </Suspense>
  );
}
