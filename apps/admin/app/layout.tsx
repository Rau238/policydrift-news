import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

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
      className="dark"
    >
      <body className="admin-portal min-h-[100dvh] bg-[#070b14] font-sans text-slate-100 antialiased selection:bg-teal-500/30 selection:text-teal-200">
        <TooltipProvider>
          <div className="admin-portal fixed inset-0 z-50 flex h-full min-h-[100dvh] w-full min-w-0 flex-col overflow-hidden bg-[#070b14] text-slate-100 font-sans antialiased">
            <div className="flex h-full w-full flex-1 min-w-0 flex-col overflow-hidden">
              {children}
            </div>
          </div>
          <Toaster />
        </TooltipProvider>
      </body>
    </html>
  );
}
