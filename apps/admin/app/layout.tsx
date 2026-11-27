import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Newsreader, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    default: 'NewsFree365 Admin | Editorial & Operations Portal',
    template: '%s | NewsFree365 Admin',
  },
  description: 'Dedicated editorial desk, RSS feed pipelines, social publishing, and ranking controls for NewsFree365.',
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#070b14',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${newsreader.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="admin-portal min-h-[100dvh] bg-[#070b14] font-sans text-slate-100 antialiased selection:bg-teal-500/30 selection:text-teal-200">
        <div className="admin-portal fixed inset-0 z-50 flex h-full min-h-[100dvh] w-full min-w-0 flex-col overflow-hidden bg-[#070b14] text-slate-100 font-sans antialiased">
          <div className="flex h-full w-full flex-1 min-w-0 flex-col overflow-hidden">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
