import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ExternalLink,
  Globe,
  Loader2,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
  X,
} from 'lucide-react';

const FIELD_DEFS = [
  { key: 'nom_entreprise', label: 'Nom de l’entreprise', group: 'identite', mono: false, placeholder: 'Ex : Dameyo' },
  { key: 'siret', label: 'SIRET', group: 'identite', mono: true, placeholder: '14 chiffres' },
  { key: 'siren', label: 'SIREN', group: 'identite', mono: true, placeholder: '9 chiffres' },
  { key: 'code_naf', label: 'Code NAF / APE', group: 'identite', mono: true, placeholder: 'Ex : 56.10A' },
  { key: 'adresse', label: 'Adresse', group: 'identite', mono: false, placeholder: 'Adresse postale' },
  { key: 'site_entreprise', label: 'Site web officiel', group: 'web', mono: false, isUrl: true, placeholder: 'https://...' },
  { key: 'facebook', label: 'Facebook', group: 'web', mono: false, isUrl: true, placeholder: 'https://facebook.com/...' },
  { key: 'instagram', label: 'Instagram', group: 'web', mono: false, isUrl: true, placeholder: 'https://instagram.com/...' },
  { key: 'x', label: 'X (Twitter)', group: 'web', mono: false, isUrl: true, placeholder: 'https://x.com/...' },
  { key: 'tiktok', label: 'TikTok', group: 'web', mono: false, isUrl: true, placeholder: 'https://tiktok.com/...' },
];

function extractDomainClient(urlString) {
  if (!urlString) return '';
  try {
    const withProto = /^https?:\/\//i.test(urlString.trim())
      ? urlString.trim()
      : `https://${urlString.trim()}`;
    const parsed = new URL(withProto);
    if (!parsed.hostname || !parsed.hostname.includes('.')) return '';
    return parsed.hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
}

export default function BrandValidationModal({
  isOpen,
  query,
  targetCoords,
  locationLabel = '',
  sectorName = '',
  sectorNaf = '',
  onClose,
  onValidate,
}) {
  const titleId = useId();
  const closeBtnRef = useRef(null);

  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [sourceMode, setSourceMode] = useState('');
  const [resolvedLocation, setResolvedLocation] = useState('');
  const [fields, setFields] = useState({});
  const [checked, setChecked] = useState({});
  const [description, setDescription] = useState('');
  const [logoFailed, setLogoFailed] = useState(false);

  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [screenshotTitle, setScreenshotTitle] = useState('');
  const [screenshotLoading, setScreenshotLoading] = useState(false);
  const [screenshotError, setScreenshotError] = useState('');

  const [showRefine, setShowRefine] = useState(false);
  const [refinementHint, setRefinementHint] = useState('');
  const [activeQuery, setActiveQuery] = useState('');

  const domain = useMemo(
    () => extractDomainClient(fields.site_entreprise || ''),
    [fields.site_entreprise]
  );

  const hunterLogoSrc = domain ? `/api/hunter-logo?domain=${encodeURIComponent(domain)}` : '';

  const checkedCount = useMemo(
    () => FIELD_DEFS.filter((f) => checked[f.key] && String(fields[f.key] || '').trim() !== '').length,
    [checked, fields]
  );

  const allSelectableFilled = useMemo(
    () => FIELD_DEFS.filter((f) => String(fields[f.key] || '').trim() !== ''),
    [fields]
  );

  const allFilledChecked =
    allSelectableFilled.length > 0 && checkedCount === allSelectableFilled.length;

  const fetchScreenshot = async (targetSiteUrl, { refresh = false } = {}) => {
    const cleaned = String(targetSiteUrl || '').trim();
    if (!cleaned) {
      setScreenshotUrl('');
      setScreenshotTitle('');
      setScreenshotError('');
      return;
    }

    setScreenshotLoading(true);
    setScreenshotError('');
    try {
      const qs = new URLSearchParams({ url: cleaned });
      if (refresh) qs.set('refresh', '1');
      const res = await fetch(`/api/brand-screenshot?${qs.toString()}`);
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.error || `Erreur capture (HTTP ${res.status})`);
      }
      setScreenshotUrl(payload.imageDataUrl || '');
      setScreenshotTitle(payload.title || cleaned);
    } catch (err) {
      setScreenshotUrl('');
      setScreenshotTitle('');
      setScreenshotError(err?.message || 'Impossible de capturer la page d’accueil.');
    } finally {
      setScreenshotLoading(false);
    }
  };

  const runBrandLookup = async ({ refresh = false, customQuery } = {}) => {
    const trimmed = String(customQuery ?? query ?? '').trim();
    if (!trimmed) return;

    setActiveQuery(trimmed);
    setLookupLoading(true);
    setLookupError('');
    setLogoFailed(false);
    setScreenshotUrl('');
    setScreenshotError('');

    try {
      const res = await fetch('/api/brand-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          lat: targetCoords?.[0],
          lng: targetCoords?.[1],
          locationLabel,
          sectorName,
          sectorNaf,
          refresh,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.error || `Erreur API Brave (HTTP ${res.status})`);
      }

      const data = payload.data || {};
      const nextFields = {};
      const nextChecked = {};
      for (const def of FIELD_DEFS) {
        const val = String(data[def.key] || '').trim();
        nextFields[def.key] = val;
        nextChecked[def.key] = Boolean(val);
      }

      setFields(nextFields);
      setChecked(nextChecked);
      setDescription(String(data.description || '').trim());
      setSourceMode(payload.sourceMode || 'brave');
      setResolvedLocation(payload.location || locationLabel || '');

      if (nextFields.site_entreprise) {
        fetchScreenshot(nextFields.site_entreprise);
      }
    } catch (err) {
      setLookupError(err?.message || 'Impossible de récupérer les informations via Brave.');
    } finally {
      setLookupLoading(false);
    }
  };

  // Déclenche la recherche dès l'ouverture de la modale
  useEffect(() => {
    if (!isOpen) return;
    setShowRefine(false);
    setRefinementHint('');
    runBrandLookup({ customQuery: query });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, query]);

  // Reset du logo quand le domaine change
  useEffect(() => {
    setLogoFailed(false);
  }, [domain]);

  // Fermeture avec Escape + focus initial
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleToggleAll = () => {
    const shouldCheck = checkedCount < allSelectableFilled.length;
    const next = { ...checked };
    for (const def of FIELD_DEFS) {
      if (String(fields[def.key] || '').trim() !== '') {
        next[def.key] = shouldCheck;
      }
    }
    setChecked(next);
  };

  const handleFieldChange = (key, value) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (value.trim() !== '') {
      setChecked((prev) => ({ ...prev, [key]: true }));
    }
  };

  const handleRefineSubmit = () => {
    const hint = refinementHint.trim();
    if (!hint) return;
    const base = String(query || '').trim();
    const combined = base.toLowerCase().includes(hint.toLowerCase())
      ? base
      : `${base} ${hint}`;
    setShowRefine(false);
    runBrandLookup({ refresh: true, customQuery: combined });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validatedData = {};
    for (const def of FIELD_DEFS) {
      const value = String(fields[def.key] || '').trim();
      if (checked[def.key] && value) {
        validatedData[def.key] = value;
      }
    }
    onValidate?.({
      query: activeQuery || query,
      domain,
      logoUrl: !logoFailed && hunterLogoSrc ? hunterLogoSrc : '',
      screenshotUrl,
      data: validatedData,
    });
  };

  const identiteFields = FIELD_DEFS.filter((f) => f.group === 'identite');
  const webFields = FIELD_DEFS.filter((f) => f.group === 'web');
  const initials = (fields.nom_entreprise || query || '?')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="brand-modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className="brand-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {/* En-tête */}
        <header className="brand-modal__header">
          <div className="brand-modal__identity">
            <div className="brand-modal__logo" aria-hidden={!hunterLogoSrc || logoFailed}>
              {hunterLogoSrc && !logoFailed ? (
                <img
                  src={hunterLogoSrc}
                  alt={`Logo ${fields.nom_entreprise || query}`}
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="min-w-0">
              <h2 id={titleId} className="brand-modal__title">
                Validation de l’enseigne « {activeQuery || query} »
              </h2>
              <p className="brand-modal__subtitle">
                Brave Search
                {sourceMode === 'brave+openrouter' ? ' + IA' : ''}
                {sectorName ? ` • Secteur : ${sectorName}` : ''}
                {resolvedLocation || locationLabel ? ` • Zone : ${resolvedLocation || locationLabel}` : ''}
                {domain ? ` • Logo Hunter (${domain})` : ''}
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn--icone"
            onClick={onClose}
            aria-label="Fermer la fenêtre de validation"
          >
            <X size={16} />
          </button>
        </header>

        {/* Corps */}
        <form onSubmit={handleSubmit} className="brand-modal__form">
          <div className="brand-modal__body">
            {lookupLoading ? (
              <div className="brand-modal__state">
                <Loader2 size={24} className="animate-spin" style={{ color: 'var(--primary)' }} />
                <div>
                  <p className="brand-modal__state-title">Recherche en cours via l’API Brave…</p>
                  <p className="brand-modal__state-desc">
                    Extraction du SIRET, du site officiel et des réseaux sociaux pour « {query} ».
                  </p>
                </div>
              </div>
            ) : lookupError ? (
              <div className="brand-modal__state brand-modal__state--error">
                <TriangleAlert size={22} style={{ color: 'var(--danger)' }} />
                <div className="flex-1 min-w-0">
                  <p className="brand-modal__state-title">Échec de la récupération</p>
                  <p className="brand-modal__state-desc">{lookupError}</p>
                </div>
                <button
                  type="button"
                  className="btn btn--reessayer"
                  onClick={() => runBrandLookup({ refresh: true })}
                >
                  <RotateCcw size={14} />
                  Réessayer
                </button>
              </div>
            ) : (
              <div className="brand-modal__grid">
                {/* Colonne gauche : Screenshot Selenium */}
                <section className="brand-modal__preview" aria-label="Aperçu de la page d’accueil">
                  <div className="brand-modal__preview-head">
                    <span className="brand-modal__section-label">
                      <Camera size={14} />
                      Capture Selenium de la page d’accueil
                    </span>
                    {fields.site_entreprise && (
                      <button
                        type="button"
                        className="btn btn--secondaire"
                        onClick={() => fetchScreenshot(fields.site_entreprise, { refresh: true })}
                        disabled={screenshotLoading}
                      >
                        <RotateCcw size={12} />
                        Recapturer
                      </button>
                    )}
                  </div>

                  <div className="brand-modal__shot-box">
                    {screenshotLoading ? (
                      <div className="brand-modal__shot-placeholder">
                        <Loader2 size={20} className="animate-spin" style={{ color: 'var(--primary)' }} />
                        <span>Capture Chrome headless en cours…</span>
                      </div>
                    ) : screenshotUrl ? (
                      <img
                        src={screenshotUrl}
                        alt={`Capture de la page d’accueil de ${fields.site_entreprise}`}
                        className="brand-modal__shot-img"
                      />
                    ) : screenshotError ? (
                      <div className="brand-modal__shot-placeholder">
                        <TriangleAlert size={18} style={{ color: 'var(--warning)' }} />
                        <span>{screenshotError}</span>
                      </div>
                    ) : (
                      <div className="brand-modal__shot-placeholder">
                        <Globe size={18} style={{ color: 'var(--text-secondary)' }} />
                        <span>Aucun site officiel détecté pour la capture.</span>
                      </div>
                    )}
                  </div>

                  {screenshotTitle && (
                    <p className="brand-modal__shot-caption" title={screenshotTitle}>
                      {screenshotTitle}
                    </p>
                  )}

                  {description && (
                    <p className="brand-modal__desc">{description}</p>
                  )}
                </section>

                {/* Colonne droite : Checkboxes de validation */}
                <section className="brand-modal__fields" aria-label="Données à valider">
                  <div className="brand-modal__fields-bar">
                    <span className="brand-modal__section-label">
                      <ShieldCheck size={14} />
                      Cochez les informations exactes
                    </span>
                    <button
                      type="button"
                      className="lien"
                      onClick={handleToggleAll}
                      disabled={allSelectableFilled.length === 0}
                    >
                      {checkedCount < allSelectableFilled.length
                        ? 'Tout cocher'
                        : 'Tout décocher'}
                    </button>
                  </div>

                  <div className="brand-modal__group">
                    <h3 className="brand-modal__group-title">Identité légale</h3>
                    {identiteFields.map((def) => (
                      <FieldRow
                        key={def.key}
                        def={def}
                        value={fields[def.key] || ''}
                        isChecked={Boolean(checked[def.key])}
                        onToggle={() =>
                          setChecked((prev) => ({ ...prev, [def.key]: !prev[def.key] }))
                        }
                        onChange={(val) => handleFieldChange(def.key, val)}
                      />
                    ))}
                  </div>

                  <div className="brand-modal__group">
                    <h3 className="brand-modal__group-title">Site web & réseaux sociaux</h3>
                    {webFields.map((def) => (
                      <FieldRow
                        key={def.key}
                        def={def}
                        value={fields[def.key] || ''}
                        isChecked={Boolean(checked[def.key])}
                        onToggle={() =>
                          setChecked((prev) => ({ ...prev, [def.key]: !prev[def.key] }))
                        }
                        onChange={(val) => handleFieldChange(def.key, val)}
                      />
                    ))}
                  </div>
                </section>
              </div>
            )}
          </div>

          {/* Panneau de précision si ce n'est pas la bonne enseigne */}
          {showRefine && !lookupLoading && (
            <div className="brand-modal__refine">
              <p className="brand-modal__refine-title">
                Ce n’est pas la bonne enseigne ? Ajoutez une précision pour mieux la cibler :
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="text"
                  value={refinementHint}
                  onChange={(e) => setRefinementHint(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleRefineSubmit();
                    }
                  }}
                  placeholder="Ex : ville, code postal, rue, activité, SIRET..."
                  className="champ flex-1"
                  style={{ minWidth: 220 }}
                  autoFocus
                />
                <button
                  type="button"
                  className="btn brand-modal__submit"
                  onClick={handleRefineSubmit}
                  disabled={!refinementHint.trim()}
                >
                  <RotateCcw size={14} />
                  Relancer la recherche
                </button>
              </div>
            </div>
          )}

          {/* Pied */}
          <footer className="brand-modal__footer">
            <span className="brand-modal__counter">
              <strong>{checkedCount}</strong> / <strong>{allSelectableFilled.length}</strong> champ(s) confirmé(s)
              {!lookupLoading && allSelectableFilled.length > 0 && !allFilledChecked && (
                <span style={{ color: 'var(--warning)', marginLeft: 8 }}>
                  • Cochez tous les champs pour valider
                </span>
              )}
            </span>
            <div className="brand-modal__actions">
              <button
                type="button"
                className="btn btn--secondaire"
                onClick={() => setShowRefine((prev) => !prev)}
                disabled={lookupLoading}
              >
                Pas la bonne enseigne ?
              </button>
              <button type="button" className="btn" onClick={onClose}>
                Annuler
              </button>
              <button
                type="submit"
                className="btn brand-modal__submit"
                disabled={lookupLoading || !allFilledChecked}
              >
                <Check size={15} />
                {(checked.siret && fields.siret?.trim()) || (checked.siren && fields.siren?.trim())
                  ? 'Valider et ouvrir la fiche'
                  : 'Valider la sélection'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}

function FieldRow({ def, value, isChecked, onToggle, onChange }) {
  const inputId = useId();
  const hasValue = value.trim() !== '';

  return (
    <div className={`brand-field${isChecked && hasValue ? ' is-checked' : ''}`}>
      <input
        id={`${inputId}-cb`}
        type="checkbox"
        checked={isChecked}
        onChange={onToggle}
        className="brand-field__checkbox"
        aria-label={`Valider ${def.label}`}
      />
      <div className="brand-field__content">
        <label htmlFor={inputId} className="brand-field__label">
          {def.label}
        </label>
        <div className="brand-field__input-wrap">
          <input
            id={inputId}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={def.placeholder}
            className={`champ brand-field__input${def.mono ? ' font-mono' : ''}`}
          />
          {def.isUrl && hasValue && (
            <a
              href={/^https?:\/\//i.test(value) ? value : `https://${value}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--icone"
              title={`Ouvrir ${def.label}`}
              aria-label={`Ouvrir ${def.label} dans un nouvel onglet`}
            >
              <ExternalLink size={13} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
