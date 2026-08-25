import { FormEvent, useState } from "react";

interface SearchBarProps {
  onChangeDebounced: (query: string) => void;
  onSubmit: (query: string) => void;
}

export function SearchBar({ onChangeDebounced, onSubmit }: SearchBarProps) {
  const [value, setValue] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value);
    onChangeDebounced(e.target.value);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit(value);
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <label htmlFor="search-input" className="visually-hidden">
        Search tracks
      </label>
      <input
        id="search-input"
        type="text"
        value={value}
        onChange={handleChange}
        placeholder="Search for tracks, artists…"
        autoComplete="off"
      />
      <button type="submit">Go</button>
    </form>
  );
}
