import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Inter, Outfit, Newsreader, JetBrains_Mono } from 'next/font/google';

const NextScript = Script as React.ComponentType<any>;
import './globals.css';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteJsonLd } from '@/components/SiteJsonLd';
import { PwaSplash } from '@/components/PwaSplash';
import { PushSubscriptionPrompt } from '@/components/PushSubscriptionPrompt';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { storyFallbackImageUrl } from '@newsfree365/ui/lib/story-image';
import { absoluteUrl, publicSiteOrigin, siteDescription, siteName } from '@/lib/site';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['500', '600', '700'],
});

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMarketsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-markets-mono',
  display: 'swap',
});

const defaultOgImage = storyFallbackImageUrl();

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0f766e' },
    { media: '(prefers-color-scheme: dark)', color: '#042f2e' },
  ],
  colorScheme: 'dark light',
};

/** Google AdSense publisher ID; override with NEXT_PUBLIC_ADSENSE_CLIENT in .env if needed. */
const adsenseClient =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || 'ca-pub-1508845535613236';

/** AdSense often returns 403 on localhost / unreviewed origins; load the script only in production. */
const loadAdsenseScript =
  process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_ADSENSE_DISABLED !== 'true';

/** Optional search engine domain verifications from environment */
const yandexVerify = process.env.NEXT_PUBLIC_YANDEX_VERIFY?.trim();
const pinterestVerify = process.env.NEXT_PUBLIC_PINTEREST_VERIFY?.trim();
const facebookVerify = process.env.NEXT_PUBLIC_FACEBOOK_VERIFY?.trim();

/** Google Analytics 4 (GA4) measurement ID (e.g. G-XXXXXXXXXX) */
const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();

/** OneSignal Web Push App ID */
const oneSignalAppId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(publicSiteOrigin()),
  title: {
    default: `${siteName}: Policy & news, clearly told`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  icons: {
    icon: [{ url: '/images/brand-logo.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  keywords: [
    'news',
    'breaking news',
    'world news',
    'policy',
    'politics',
    'business news',
    'markets',
    'India news',
    'RSS news',
    siteName,
  ],
  authors: [{ name: siteName, url: absoluteUrl('/') }],
  creator: siteName,
  alternates: {
    types: {
      'application/rss+xml': absoluteUrl('/feed.xml'),
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName,
    title: siteName,
    description: siteDescription,
    url: absoluteUrl('/'),
    images: [
      {
        url: defaultOgImage,
        width: 1200,
        height: 630,
        alt: `${siteName} default cover`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteName,
    description: siteDescription,
    images: [defaultOgImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: {
    google: 'UuJfYPFX1nOwmN_mg9mUJEZQkJQWqSsLxHmF3VJF63c',
    ...(yandexVerify ? { yandex: yandexVerify } : {}),
  },
  /** Search Engine Verification & Integration tags */
  other: {
    'google-site-verification': 'UuJfYPFX1nOwmN_mg9mUJEZQkJQWqSsLxHmF3VJF63c',
    'msvalidate.01': 'EC6F809ECC7199497C4F3C2803B7C39C',
    ...(yandexVerify ? { 'yandex-verification': yandexVerify } : {}),
    ...(pinterestVerify ? { 'p:domain_verify': pinterestVerify } : {}),
    ...(facebookVerify ? { 'facebook-domain-verification': facebookVerify } : {}),
    'google-adsense-account': 'ca-pub-1508845535613236',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} ${newsreader.variable} ${jetbrainsMarketsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Preconnect to major external image CDNs to shave DNS/TLS negotiation time */}
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://static01.nyt.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://ichef.bbci.co.uk" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://static01.nyt.com" />
        <link rel="dns-prefetch" href="https://ichef.bbci.co.uk" />
      </head>
      <body
        className="flex min-h-screen flex-col bg-paper font-sans antialiased text-ink"
        suppressHydrationWarning
      >
        {/* Shield to prevent 3rd-party browser extensions from triggering Next.js dev error overlays */}
        <script
          id="extension-error-shield"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window === 'undefined') return;
                function isExtensionError(err, filename) {
                  if (filename && (filename.indexOf('chrome-extension://') !== -1 || filename.indexOf('moz-extension://') !== -1 || filename.indexOf('safari-extension://') !== -1)) return true;
                  if (err && err.stack && (err.stack.indexOf('chrome-extension://') !== -1 || err.stack.indexOf('moz-extension://') !== -1)) return true;
                  return false;
                }
                window.addEventListener('error', function(e) {
                  if (isExtensionError(e.error, e.filename)) {
                    e.stopImmediatePropagation();
                    e.preventDefault();
                    return true;
                  }
                }, true);
                window.addEventListener('unhandledrejection', function(e) {
                  if (e.reason && isExtensionError(e.reason, '')) {
                    e.stopImmediatePropagation();
                    e.preventDefault();
                    return true;
                  }
                }, true);
              })();
            `,
          }}
        />
        {gaId ? (
          <>
            <NextScript
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
              strategy="afterInteractive"
            />
            <NextScript
              id="ga-init"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${gaId}', { page_path: window.location.pathname });
                `,
              }}
            />
          </>
        ) : null}

        {oneSignalAppId ? (
          <>
            <NextScript
              src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"
              strategy="lazyOnload"
            />
            <NextScript
              id="onesignal-init"
              strategy="lazyOnload"
              dangerouslySetInnerHTML={{
                __html: `
                  window.OneSignalDeferred = window.OneSignalDeferred || [];
                  OneSignalDeferred.push(async function(OneSignal) {
                    try {
                      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                        await OneSignal.init({
                          appId: '${oneSignalAppId}',
                          allowLocalhostAsSecureOrigin: true,
                        });
                      } else {
                        await OneSignal.init({
                          appId: '${oneSignalAppId}',
                        });
                      }
                    } catch (err) {
                      console.debug('[OneSignal] Initialization skipped or caught:', err);
                    }
                  });
                `,
              }}
            />
          </>
        ) : null}

        {loadAdsenseScript && (
          <NextScript
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1508845535613236"
            strategy="lazyOnload"
            crossOrigin="anonymous"
          />
        )}

        {/* Seamless Google Translate Initialization */}
        <div id="google_translate_element" style={{ display: 'none' }} aria-hidden="true" />
        <NextScript
          id="google-translate-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              function googleTranslateElementInit() {
                try {
                  if (window.google && window.google.translate) {
                    new google.translate.TranslateElement({
                      pageLanguage: 'en',
                      autoDisplay: false
                    }, 'google_translate_element');
                  }
                } catch(e) {}
              }
            `,
          }}
        />
        <NextScript
          src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          strategy="afterInteractive"
        />

        <SiteJsonLd />
        <PwaSplash />
        <PushSubscriptionPrompt />
        <CookieConsentBanner />
        <LanguageSwitcher />
        <SiteHeader />
        <main className="min-w-0 max-w-[100vw] flex-1 overflow-x-clip">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}

