import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '茶录｜以地寻茶',
  description: '从山脉、云雾到杯中余韵，探索中国茶的产地与工艺。',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

