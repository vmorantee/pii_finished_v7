import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/providers';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'SDCE Internships',
  description: 'Internship Management Platform for SDCE',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          <main className="mx-auto max-w-7xl px-6 py-12">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
