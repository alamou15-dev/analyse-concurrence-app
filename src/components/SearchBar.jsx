import { useState } from 'react';
import { Search } from 'lucide-react';

/**
 * Barre de recherche contrôlée pour interroger les entreprises par activité / commune.
 */
export default function SearchBar({ onSearch, isLoading }) {
  const [query, setQuery] = useState('boulangerie');
  const [codePostal, setCodePostal] = useState('92800');

  function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    onSearch({ query: query.trim(), codePostal: codePostal.trim() });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 border grid grid-cols-1 md:grid-cols-3 gap-3 items-end"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        borderRadius: 'var(--radius-md)',
      }}
    >
      <div className="flex flex-col gap-1">
        <label htmlFor="search-query" className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          Activité ou enseigne
        </label>
        <input
          id="search-query"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ex : boulangerie, coiffure..."
          className="px-3 py-2 border text-sm"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-primary)',
          }}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="search-cp" className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          Code postal (optionnel)
        </label>
        <input
          id="search-cp"
          type="text"
          value={codePostal}
          onChange={(e) => setCodePostal(e.target.value)}
          placeholder="Ex : 92800"
          className="px-3 py-2 border text-sm"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)',
          }}
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="px-4 py-2 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        style={{
          backgroundColor: 'var(--primary)',
          color: 'var(--primary-contrast)',
          borderRadius: 'var(--radius-sm)',
          minHeight: '40px',
        }}
      >
        <Search size={16} />
        <span>{isLoading ? 'Recherche...' : 'Analyser la concurrence'}</span>
      </button>
    </form>
  );
}
