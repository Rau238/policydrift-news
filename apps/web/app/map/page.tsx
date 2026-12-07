import type { Metadata } from 'next';
import dynamic from 'next/dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Interactive Geopolitical World Map | PolicyDrift',
    description:
      'Explore global diplomatic relationships, sanctions, security events, GDP, data completeness, and upcoming summits on an interactive choropleth world map.',
    alternates: {
      canonical: '/map',
    },
    openGraph: {
      title: 'Interactive Geopolitical World Map | PolicyDrift',
      description:
        'Explore global diplomatic relationships, sanctions, security events, GDP, data completeness, and upcoming summits on an interactive choropleth world map.',
      url: '/map',
      type: 'website',
    },
  };
}

function MapSkeleton() {
  return (
    <div
      className="relative w-full h-[80vh] min-h-[540px] bg-slate-100 overflow-hidden border-y border-slate-200"
      aria-label="Loading world map"
    >
      <div className="grid grid-cols-4 grid-rows-3 gap-2 w-full h-full p-2 opacity-60">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="bg-slate-200 animate-pulse rounded" />
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/40 backdrop-blur-[1px]">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-400 border-t-slate-800" />
        <span className="text-sm font-medium text-slate-600">
          Loading interactive geopolitical world map...
        </span>
      </div>
    </div>
  );
}

const WorldMapClient = dynamic(() => import('./WorldMapClient'), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

export default function WorldMapPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Interactive Geopolitical World Map',
    description:
      'Interactive choropleth world map showing diplomatic relationships, sanctions, security events, GDP, data completeness, and upcoming summits.',
    url: '/map',
  };

  return (
    <main className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <WorldMapClient />
    </main>
  );
}
