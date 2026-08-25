export function LoadingView() {
  return (
    <div className="state-view" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>Searching…</p>
    </div>
  );
}

export function EmptyView({ query }: { query: string }) {
  return (
    <div className="state-view" role="status">
      <p>No results found for “{query}”.</p>
    </div>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="state-view state-view--error" role="alert">
      <p>Something went wrong: {message}</p>
      <button type="button" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
