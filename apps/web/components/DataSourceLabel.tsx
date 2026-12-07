interface DataSourceLabelProps {
  source: string;
  url?: string | null;
  fetchedAt?: string | null;
}

function formatFetchedAt(val?: string | null): string {
  if (!val) return 'Pending sync';
  const d = new Date(val);
  return Number.isNaN(d.getTime())
    ? val
    : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function DataSourceLabel({ source, url, fetchedAt }: DataSourceLabelProps) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-xs text-gray-500">
      <span>
        Source:{' '}
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-600 hover:underline"
          >
            {source}
          </a>
        ) : (
          <span className="font-medium text-gray-700">{source}</span>
        )}
      </span>
      <span>Last checked: {formatFetchedAt(fetchedAt)}</span>
    </div>
  );
}
