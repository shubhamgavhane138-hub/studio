import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { FirebaseClientProvider } from '@/firebase';
import { AppLayoutClient } from './app-layout-client';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Suryasakshi FPC Database',
  description: 'Track sales, purchases, and expenses for your agricultural operations.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} font-sans antialiased`}>
        <FirebaseClientProvider>
          <AppLayoutClient>{children}</AppLayoutClient>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
