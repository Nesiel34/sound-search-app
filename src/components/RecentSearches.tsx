interface RecentSearchesProps {
  terms: string[];
  onSelect: (term: string) => void;
}

export function RecentSearches({ terms, onSelect }: RecentSearchesProps) {
  return (
    <section className="recent-searches" aria-label="Recent searches">
      <h2>Recent Searches</h2>
      {terms.length === 0 ? (
        <p className="recent-searches__empty">Your last searches will show up here.</p>
      ) : (
        <ul>
          {terms.map((term) => (
            <li key={term}>
              <button type="button" onClick={() => onSelect(term)}>
                {term}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
