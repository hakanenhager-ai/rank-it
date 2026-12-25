import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rank-it!',
  description:
    'A tactile, mobile-friendly party card game. Rank 5 paper cards from #1 to #5, share the QR code, and see which friends know you best!',
};

export const viewport: Viewport = {
  themeColor: '#07080f',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var id = localStorage.getItem('fow_v1_theme_id');
    if (id) document.documentElement.setAttribute('data-theme', id);
    var raw = localStorage.getItem('fow_v1_theme_vars');
    if (raw) {
      var vars = JSON.parse(raw);
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          document.documentElement.style.setProperty(k, vars[k]);
        }
      }
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
