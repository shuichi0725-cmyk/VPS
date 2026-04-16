import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';

export const metadata: Metadata = {
  title: 'ネダン.jp - 全国の価格情報を共有',
  description: '日本全国の市町村単位で店舗・商品の価格情報を共有できるサービスです。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <Header />
        <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
        <footer className="border-t mt-16 py-6 text-center text-sm text-gray-500">
          © 2025 ネダン.jp — みんなで作る価格情報
        </footer>
      </body>
    </html>
  );
}
