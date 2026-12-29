import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Parent Portal - School Ecosystem',
  description: 'Specialized Guardian Monitoring, Attendance & Academic Progress Tracking',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-orange-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
