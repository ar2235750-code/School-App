import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Student Portal - School Platform',
  description: 'Specialized Student Learning Hub, Live Classroom & Academic Tracking',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-emerald-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
