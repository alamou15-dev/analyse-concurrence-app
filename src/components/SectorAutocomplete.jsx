import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { ALL_SECTORS, findSectorById } from '../services/entreprisesApi.js';

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function formatSectorLabel(sector) {
  return `${sector.name} (${sector.naf})`;
}

/**
 * Champ de recherche avec auto-complétion pour sélectionner un secteur ou un code NAF/APE.
 */
export default function SectorAutocomplete({ sectorId, onChange }) {
  const selectedSector = useMemo(() => findSectorById(sectorId), [sectorId]);
  const [query, setQuery] = useState(() => formatSectorLabel(selectedSector));
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isEditing) {
      setQuery(formatSectorLabel(selectedSector));
    }
  }, [selectedSector, isEditing]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setIsEditing(false);
        setQuery(formatSectorLabel(selectedSector));
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [selectedSector]);

  const filteredSectors = useMemo(() => {
    const raw = isEditing ? query.trim() : '';
    if (!raw) return ALL_SECTORS.slice(0, 30);

    const normQuery = normalizeText(raw);
    const compactQuery = normQuery.replace(/[.\s]/g, '');

    return ALL_SECTORS.filter((sector) => {
      const normName = normalizeText(sector.name);
      const normNaf = normalizeText(sector.naf);
      const compactNaf = normNaf.replace(/[.\s,]/g, '');
      return (
        normName.includes(normQuery) ||
        normNaf.includes(normQuery) ||
        compactNaf.includes(compactQuery)
      );
    }).slice(0, 30);
  }, [query, isEditing]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredSectors]);

  function selectSector(sector) {
    onChange(sector.id);
    setQuery(formatSectorLabel(sector));
    setIsOpen(false);
    setIsEditing(false);
  }

  function handleKeyDown(e) {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((idx) =>
        filteredSectors.length ? (idx + 1) % filteredSectors.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((idx) =>
        filteredSectors.length
          ? (idx - 1 + filteredSectors.length) % filteredSectors.length
          : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = filteredSectors[highlightedIndex];
      if (chosen) selectSector(chosen);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setIsEditing(false);
      setQuery(formatSectorLabel(selectedSector));
      inputRef.current?.blur();
    }
  }

  const activeOptionId =
    isOpen && filteredSectors[highlightedIndex]
      ? `sector-option-${filteredSectors[highlightedIndex].id}`
      : undefined;

  return (
    <div
      ref={containerRef}
      className="adresse basis-full lg:basis-auto lg:w-[270px] relative"
    >
      <label htmlFor="sector-select" className="sr-only">
        Secteur d&apos;activité ou code NAF
      </label>
      <Search size={14} className="adresse__ico" aria-hidden="true" />
      <input
        ref={inputRef}
        id="sector-select"
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isOpen}
        aria-controls="sector-listbox"
        aria-activedescendant={activeOptionId}
        value={query}
        placeholder="Rechercher un secteur ou code NAF..."
        onFocus={() => {
          setIsOpen(true);
          setIsEditing(true);
          setQuery('');
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsEditing(true);
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        className="champ champ--adresse pr-7"
        autoComplete="off"
      />

      {isEditing && query && (
        <button
          type="button"
          aria-label="Effacer la recherche de secteur"
          onMouseDown={(e) => {
            e.preventDefault();
            setQuery('');
            setIsOpen(true);
            inputRef.current?.focus();
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-0.5"
          style={{ color: 'var(--text-secondary)' }}
        >
          <X size={13} aria-hidden="true" />
        </button>
      )}

      {isOpen && (
        <ul
          id="sector-listbox"
          role="listbox"
          aria-label="Secteurs d'activité et codes NAF"
          className="suggestions"
        >
          {filteredSectors.length === 0 ? (
            <li
              className="px-2.5 py-2 text-xs"
              style={{ color: 'var(--text-secondary)' }}
            >
              Aucun secteur ou code NAF trouvé
            </li>
          ) : (
            filteredSectors.map((sector, idx) => {
              const isHighlighted = idx === highlightedIndex;
              const isSelected = sector.id === selectedSector.id;
              return (
                <li
                  key={sector.id}
                  id={`sector-option-${sector.id}`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectSector(sector);
                    }}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className="suggestion flex items-center justify-between gap-2"
                    style={
                      isHighlighted
                        ? {
                            backgroundColor: 'var(--primary-bg)',
                            color: 'var(--primary)',
                          }
                        : isSelected
                          ? { color: 'var(--primary)' }
                          : undefined
                    }
                  >
                    <span className="truncate">{sector.name}</span>
                    <span
                      className="shrink-0 text-xs"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        color: isHighlighted ? 'var(--primary)' : 'var(--text-secondary)',
                      }}
                    >
                      {sector.naf}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

