import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'School Admin Portal - Ecosystem Platform',
  description: 'Enterprise School Administration & Management Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-sky-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
