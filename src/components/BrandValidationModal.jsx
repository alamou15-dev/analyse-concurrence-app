import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
  X,
  XCircle,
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
  const [description, setDescription] = useState('');
  const [logoFailed, setLogoFailed] = useState(false);

  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [screenshotTitle, setScreenshotTitle] = useState('');
  const [screenshotLoading, setScreenshotLoading] = useState(false);
  const [screenshotError, setScreenshotError] = useState('');

  // Résultat du modèle d'aide à la décision (liquid/d1.3-ultra)
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyingKeys, setVerifyingKeys] = useState([]);
  const [verifyError, setVerifyError] = useState('');
  const [verdicts, setVerdicts] = useState({}); // { [fieldKey]: { valid: boolean, score: number } }
  const [verifyModel, setVerifyModel] = useState('');

  const [activeQuery, setActiveQuery] = useState('');
  const [refiningFieldKey, setRefiningFieldKey] = useState(null);
  const [fieldRefineHint, setFieldRefineHint] = useState('');
  const [rejectedByField, setRejectedByField] = useState({});

  const domain = useMemo(
    () => extractDomainClient(fields.site_entreprise || ''),
    [fields.site_entreprise]
  );

  const hunterLogoSrc = domain ? `/api/hunter-logo?domain=${encodeURIComponent(domain)}` : '';

  const filledFields = useMemo(
    () => FIELD_DEFS.filter((f) => String(fields[f.key] || '').trim() !== ''),
    [fields]
  );

  const stats = useMemo(() => {
    let validCount = 0;
    let invalidCount = 0;
    for (const def of filledFields) {
      const v = verdicts[def.key];
      if (!v) continue;
      if (v.valid) validCount += 1;
      else invalidCount += 1;
    }
    return { validCount, invalidCount, total: filledFields.length };
  }, [filledFields, verdicts]);

  const SOCIAL_KEYS = new Set(['facebook', 'instagram', 'x', 'tiktok']);
  const hasInvalidRequired = filledFields.some(
    (f) => !SOCIAL_KEYS.has(f.key) && verdicts[f.key]?.valid === false
  );
  const invalidSocialCount = filledFields.filter(
    (f) => SOCIAL_KEYS.has(f.key) && verdicts[f.key]?.valid === false
  ).length;
  const canValidate =
    !lookupLoading &&
    !verifyLoading &&
    stats.total > 0 &&
    !hasInvalidRequired &&
    !verifyError;

  const runDecisionVerify = async (
    dataToVerify,
    { screenshot = '', targetQuery, targetLocation, onlyFields = [] } = {}
  ) => {
    const cleanData = {};
    for (const def of FIELD_DEFS) {
      const val = String(dataToVerify?.[def.key] || '').trim();
      if (val) cleanData[def.key] = val;
    }
    if (Object.keys(cleanData).length === 0) {
      if (onlyFields.length === 0) setVerdicts({});
      return;
    }

    setVerifyLoading(true);
    setVerifyingKeys(
      onlyFields.length > 0 ? onlyFields : Object.keys(cleanData)
    );
    setVerifyError('');
    try {
      const res = await fetch('/api/brand-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: targetQuery ?? activeQuery ?? query,
          location: targetLocation ?? resolvedLocation ?? locationLabel,
          sectorName,
          sectorNaf,
          data: cleanData,
          screenshotDataUrl: screenshot || '',
          onlyFields,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.error || `Erreur vérification IA (HTTP ${res.status})`);
      }
      if (onlyFields.length > 0) {
        setVerdicts((prev) => ({ ...prev, ...(payload.results || {}) }));
      } else {
        setVerdicts(payload.results || {});
      }
      setVerifyModel(payload.model || 'liquid/d1.3-ultra');
    } catch (err) {
      setVerifyError(err?.message || 'Impossible de lancer le modèle d’aide à la décision.');
      if (onlyFields.length === 0) setVerdicts({});
    } finally {
      setVerifyLoading(false);
      setVerifyingKeys([]);
    }
  };

  const fetchScreenshot = async (targetSiteUrl, { refresh = false } = {}) => {
    const cleaned = String(targetSiteUrl || '').trim();
    if (!cleaned) {
      setScreenshotUrl('');
      setScreenshotTitle('');
      setScreenshotError('');
      return '';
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
      const dataUrl = payload.imageDataUrl || '';
      setScreenshotUrl(dataUrl);
      setScreenshotTitle(payload.title || cleaned);
      return dataUrl;
    } catch (err) {
      setScreenshotUrl('');
      setScreenshotTitle('');
      setScreenshotError(err?.message || 'Impossible de capturer la page d’accueil.');
      return '';
    } finally {
      setScreenshotLoading(false);
    }
  };

  const runBrandLookup = async ({
    refresh = false,
    customQuery,
    onlyFields = [],
    excludedValues = {},
  } = {}) => {
    const trimmed = String(customQuery ?? query ?? '').trim();
    if (!trimmed) return;

    const isPartial = onlyFields.length > 0;
    setActiveQuery(trimmed);
    setLookupError('');
    setVerifyError('');

    if (!isPartial) {
      setLookupLoading(true);
      setLogoFailed(false);
      setScreenshotUrl('');
      setScreenshotError('');
      setVerdicts({});
      setRejectedByField({});
    } else {
      setVerifyLoading(true);
      setVerifyingKeys(onlyFields);
    }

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
          onlyFields,
          existingData: isPartial ? fields : undefined,
          excludedValues: isPartial ? excludedValues : undefined,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.error || `Erreur API Brave (HTTP ${res.status})`);
      }

      const data = payload.data || {};
      const nextFields = isPartial ? { ...fields } : {};
      const legalKeys = ['nom_entreprise', 'siret', 'siren', 'adresse', 'code_naf'];
      const legalChanged =
        isPartial &&
        onlyFields.some((k) => legalKeys.includes(k)) &&
        String(data.siret || '').trim() !== String(fields.siret || '').trim();
      const keysToSync = isPartial
        ? legalChanged
          ? Array.from(new Set([...onlyFields, ...legalKeys]))
          : onlyFields
        : FIELD_DEFS.map((d) => d.key);

      for (const def of FIELD_DEFS) {
        if (!isPartial || keysToSync.includes(def.key)) {
          nextFields[def.key] = String(data[def.key] || '').trim();
        }
      }

      const nextLocation = payload.location || resolvedLocation || locationLabel || '';
      setFields(nextFields);
      if (!isPartial) {
        setDescription(String(data.description || '').trim());
        setSourceMode(payload.sourceMode || 'brave');
        setResolvedLocation(nextLocation);
        setLookupLoading(false);
      }

      // Capture Selenium uniquement lors du chargement initial ou si le site officiel est relancé
      let shotDataUrl = screenshotUrl;
      if (!isPartial || onlyFields.includes('site_entreprise')) {
        if (nextFields.site_entreprise) {
          shotDataUrl = await fetchScreenshot(nextFields.site_entreprise, { refresh: isPartial });
        } else {
          shotDataUrl = '';
        }
      }

      await runDecisionVerify(nextFields, {
        screenshot: shotDataUrl,
        targetQuery: trimmed,
        targetLocation: nextLocation,
        onlyFields: isPartial ? keysToSync : [],
      });
    } catch (err) {
      setLookupError(err?.message || 'Impossible de récupérer les informations via Brave.');
      setLookupLoading(false);
      setVerifyLoading(false);
      setVerifyingKeys([]);
    }
  };

  // Déclenche la recherche dès l'ouverture de la modale
  useEffect(() => {
    if (!isOpen) return;
    setRefiningFieldKey(null);
    setFieldRefineHint('');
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

  const handleFieldChange = (key, value) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    // Si l'utilisateur corrige un champ, son ancien verdict n'est plus valable
    setVerdicts((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handleFieldRefineSubmit = (fieldKey) => {
    const hint = fieldRefineHint.trim();
    const base = String(query || '').trim();
    const combined =
      hint && !base.toLowerCase().includes(hint.toLowerCase())
        ? `${base} ${hint}`
        : base;

    // Ajoute la valeur actuelle aux valeurs rejetées pour que "Relancer" propose une alternative différente
    const currentVal = String(fields[fieldKey] || '').trim();
    const prevRejected = Array.isArray(rejectedByField[fieldKey]) ? rejectedByField[fieldKey] : [];
    const nextRejectedList =
      currentVal && !prevRejected.includes(currentVal)
        ? [...prevRejected, currentVal]
        : prevRejected;
    const nextRejected = { ...rejectedByField, [fieldKey]: nextRejectedList };
    setRejectedByField(nextRejected);

    setRefiningFieldKey(null);
    setFieldRefineHint('');
    runBrandLookup({
      refresh: true,
      customQuery: combined,
      onlyFields: [fieldKey],
      excludedValues: { [fieldKey]: nextRejectedList },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validatedData = {};
    for (const def of FIELD_DEFS) {
      const value = String(fields[def.key] || '').trim();
      // On n'envoie pas les réseaux sociaux explicitement marqués invalides (rouges)
      if (SOCIAL_KEYS.has(def.key) && verdicts[def.key]?.valid === false) continue;
      if (value) validatedData[def.key] = value;
    }
    onValidate?.({
      query: activeQuery || query,
      domain,
      logoUrl: !logoFailed && hunterLogoSrc ? hunterLogoSrc : '',
      screenshotUrl,
      data: validatedData,
      verdicts,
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
                    Extraction du SIRET, du site officiel et des réseaux sociaux pour « {activeQuery || query} ».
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
                        onClick={async () => {
                          const shot = await fetchScreenshot(fields.site_entreprise, { refresh: true });
                          if (shot) {
                            await runDecisionVerify(fields, { screenshot: shot });
                          }
                        }}
                        disabled={screenshotLoading || verifyLoading}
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

                {/* Colonne droite : Vérification IA (vert = valide, rouge = faux) */}
                <section className="brand-modal__fields" aria-label="Vérification des données">
                  <div className="brand-modal__fields-bar">
                    <span className="brand-modal__section-label">
                      <ShieldCheck size={14} />
                      {verifyLoading
                        ? 'Analyse d’aide à la décision en cours…'
                        : verifyModel
                          ? `Vérification IA (${verifyModel})`
                          : 'Vérification automatique'}
                    </span>
                    <button
                      type="button"
                      className="btn btn--secondaire"
                      onClick={() => {
                        const pendingOrInvalid = filledFields
                          .filter((f) => verdicts[f.key]?.valid !== true)
                          .map((f) => f.key);
                        if (pendingOrInvalid.length > 0) {
                          runDecisionVerify(fields, {
                            screenshot: screenshotUrl,
                            onlyFields: pendingOrInvalid,
                          });
                        }
                      }}
                      disabled={
                        verifyLoading ||
                        filledFields.every((f) => verdicts[f.key]?.valid === true)
                      }
                    >
                      {verifyLoading ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <RotateCcw size={12} />
                      )}
                      Revérifier
                    </button>
                  </div>

                  {verifyError && (
                    <div role="alert" className="brand-modal__state brand-modal__state--error" style={{ padding: '8px 10px' }}>
                      <TriangleAlert size={15} style={{ color: 'var(--danger)' }} />
                      <span style={{ fontSize: 12.5 }}>{verifyError}</span>
                    </div>
                  )}

                  <div className="brand-modal__group">
                    <h3 className="brand-modal__group-title">Identité légale</h3>
                    {identiteFields.map((def) => (
                      <FieldRow
                        key={def.key}
                        def={def}
                        value={fields[def.key] || ''}
                        verdict={verdicts[def.key]}
                        isVerifying={verifyingKeys.includes(def.key)}
                        isRefining={refiningFieldKey === def.key}
                        refineHint={refiningFieldKey === def.key ? fieldRefineHint : ''}
                        onToggleRefine={() => {
                          setFieldRefineHint('');
                          setRefiningFieldKey((prev) => (prev === def.key ? null : def.key));
                        }}
                        onRefineHintChange={setFieldRefineHint}
                        onRefineSubmit={() => handleFieldRefineSubmit(def.key)}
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
                        verdict={verdicts[def.key]}
                        isVerifying={verifyingKeys.includes(def.key)}
                        isRefining={refiningFieldKey === def.key}
                        refineHint={refiningFieldKey === def.key ? fieldRefineHint : ''}
                        onToggleRefine={() => {
                          setFieldRefineHint('');
                          setRefiningFieldKey((prev) => (prev === def.key ? null : def.key));
                        }}
                        onRefineHintChange={setFieldRefineHint}
                        onRefineSubmit={() => handleFieldRefineSubmit(def.key)}
                        onChange={(val) => handleFieldChange(def.key, val)}
                      />
                    ))}
                  </div>
                </section>
              </div>
            )}
          </div>

          {/* Pied */}
          <footer className="brand-modal__footer">
            <span className="brand-modal__counter">
              {verifyLoading ? (
                <span>Vérification IA en cours…</span>
              ) : hasInvalidRequired ? (
                <span style={{ color: 'var(--danger)', fontWeight: 600 }}>
                  {stats.invalidCount} champ(s) invalide(s) en rouge • {stats.validCount} valide(s)
                </span>
              ) : invalidSocialCount > 0 ? (
                <span style={{ color: 'var(--warning)', fontWeight: 600 }}>
                  {invalidSocialCount} réseau(x) invalide(s) ignoré(s) • Vous pouvez ouvrir la fiche
                </span>
              ) : stats.validCount > 0 ? (
                <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                  {stats.validCount} / {stats.total} champ(s) validé(s) en vert
                </span>
              ) : (
                <span><strong>{stats.total}</strong> champ(s) détecté(s)</span>
              )}
            </span>
            <div className="brand-modal__actions">
              <button type="button" className="btn" onClick={onClose}>
                Annuler
              </button>
              <button
                type="submit"
                className="btn brand-modal__submit"
                disabled={!canValidate}
              >
                <Check size={15} />
                {fields.siret?.trim() || fields.siren?.trim()
                  ? 'Valider et ouvrir la fiche'
                  : 'Valider'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}

function FieldRow({
  def,
  value,
  verdict,
  isVerifying,
  isRefining,
  refineHint,
  onToggleRefine,
  onRefineHintChange,
  onRefineSubmit,
  onChange,
}) {
  const inputId = useId();
  const hasValue = value.trim() !== '';

  const stateClass = !hasValue
    ? ''
    : verdict?.valid === true
      ? ' is-valid'
      : verdict?.valid === false
        ? ' is-invalid'
        : '';

  const pct =
    verdict && typeof verdict.score === 'number'
      ? `${Math.round(verdict.score * 100)} %`
      : null;

  return (
    <div className={`brand-field${stateClass}`}>
      <span className="brand-field__icon" aria-hidden="true">
        {isVerifying ? (
          <Loader2 size={14} className="animate-spin brand-field__icon--pending" />
        ) : verdict?.valid === true ? (
          <CheckCircle2 size={16} className="brand-field__icon--valid" />
        ) : verdict?.valid === false ? (
          <XCircle size={16} className="brand-field__icon--invalid" />
        ) : null}
      </span>
      <div className="brand-field__content">
        <div className="brand-field__head">
          <label htmlFor={inputId} className="brand-field__label">
            {def.label}
          </label>
          <div className="brand-field__meta">
            {verdict && pct && hasValue && (
              <span
                className={`brand-field__score ${verdict.valid ? 'brand-field__score--valid' : 'brand-field__score--invalid'
                  }`}
              >
                {verdict.valid ? `Valide (${pct})` : `Invalide (${pct})`}
              </span>
            )}
            {verdict?.valid === false && hasValue && (
              <button
                type="button"
                className="brand-field__retry"
                onClick={onToggleRefine}
                disabled={isVerifying}
              >
                <RotateCcw size={11} />
                Relancer
              </button>
            )}
          </div>
        </div>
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
        {isRefining && (
          <div className="brand-field__refine">
            <input
              type="text"
              value={refineHint}
              onChange={(e) => onRefineHintChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onRefineSubmit();
                }
              }}
              placeholder={`Précision pour ${def.label} (ville, adresse, mot-clé...)`}
              className="champ brand-field__input"
              autoFocus
            />
            <button
              type="button"
              className="btn brand-modal__submit"
              style={{ height: 30, padding: '0 10px', fontSize: 12 }}
              onClick={onRefineSubmit}
              disabled={isVerifying}
            >
              <RotateCcw size={12} />
              Relancer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
