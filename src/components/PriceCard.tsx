import Link from 'next/link';
import type { PriceReport } from '@/lib/types';

interface Props {
  report: PriceReport;
  showStore?: boolean;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
}

export default function PriceCard({ report, showStore = true }: Props) {
  return (
    <div className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 truncate">{report.product_name}</p>
          {(report.product_brand || report.product_volume) && (
            <p className="text-xs text-gray-500 mt-0.5">
              {[report.product_brand, report.product_volume].filter(Boolean).join(' / ')}
            </p>
          )}
        </div>
        <div className="text-right shrink-0">
          <p className="text-xl font-bold text-blue-600">¥{report.price.toLocaleString()}</p>
          <p className="text-xs text-gray-400">
            {report.price_type === 'tax_included' ? '税込' : '税抜'}
          </p>
        </div>
      </div>

      {showStore && report.store_name && (
        <div className="mt-3 pt-3 border-t flex items-center justify-between text-sm">
          <Link
            href={`/stores/${report.store_id}`}
            className="text-blue-600 hover:underline font-medium truncate"
          >
            {report.store_name}
            {report.branch_name ? ` ${report.branch_name}` : ''}
          </Link>
          <span className="text-gray-400 text-xs shrink-0 ml-2">
            {[report.prefecture_name, report.municipality_name].filter(Boolean).join(' ')}
          </span>
        </div>
      )}

      <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
        <span>{report.reporter_name}</span>
        <span>{formatDate(report.created_at)}</span>
      </div>

      {report.note && (
        <p className="mt-2 text-xs text-gray-600 bg-gray-50 rounded px-2 py-1">{report.note}</p>
      )}
    </div>
  );
}
