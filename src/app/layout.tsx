import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rank it! — Party Card Game',
  description:
    'A tactile, mobile-friendly party card game. Rank 5 paper cards from First to Worst, share the QR code, and see which friends know you best!',
};

export const viewport: Viewport = {
  themeColor: '#07080f',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv">
      <body className="antialiased selection:bg-pink-500/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
