interface PaginationProps {
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export function Pagination({ hasPrevious, hasNext, onPrevious, onNext }: PaginationProps) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" onClick={onPrevious} disabled={!hasPrevious}>
        ⟵ Previous
      </button>
      <button type="button" onClick={onNext} disabled={!hasNext}>
        Next ⟶
      </button>
    </nav>
  );
}
