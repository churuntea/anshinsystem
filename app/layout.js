import './globals.css';
import Navigation from '@/components/Navigation';

export const metadata = {
  title: '安信不動產管理系統',
  description: '安信不動產內部案件管理系統',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-TW">
      <body>
        <Navigation />
        <main className="main-content">
          {children}
        </main>
      </body>
    </html>
  );
}
