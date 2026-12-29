import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Teacher Portal - School Platform',
  description: 'Specialized Educator Workspace for Classes, Attendance, and Online Classrooms',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className="min-h-screen bg-slate-900 text-slate-100 antialiased selection:bg-purple-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
