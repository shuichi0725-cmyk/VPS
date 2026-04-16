export interface Prefecture {
  id: number;
  name: string;
  name_kana: string;
}

export interface Municipality {
  id: number;
  prefecture_id: number;
  name: string;
  prefecture_name?: string;
}

export interface Store {
  id: number;
  name: string;
  branch_name: string | null;
  address: string | null;
  municipality_id: number | null;
  prefecture_id: number;
  category: string;
  created_at: string;
  prefecture_name?: string;
  municipality_name?: string;
  price_count?: number;
}

export interface PriceReport {
  id: number;
  store_id: number;
  product_name: string;
  product_brand: string | null;
  product_volume: string | null;
  price: number;
  price_type: 'tax_included' | 'tax_excluded';
  note: string | null;
  reporter_name: string;
  created_at: string;
  store_name?: string;
  branch_name?: string | null;
  prefecture_name?: string;
  municipality_name?: string;
}

export type StoreCategory =
  | 'スーパーマーケット'
  | 'コンビニエンスストア'
  | 'ドラッグストア'
  | 'ホームセンター'
  | 'ディスカウントストア'
  | '百貨店・デパート'
  | '食料品専門店'
  | 'その他';

export const STORE_CATEGORIES: StoreCategory[] = [
  'スーパーマーケット',
  'コンビニエンスストア',
  'ドラッグストア',
  'ホームセンター',
  'ディスカウントストア',
  '百貨店・デパート',
  '食料品専門店',
  'その他',
];
