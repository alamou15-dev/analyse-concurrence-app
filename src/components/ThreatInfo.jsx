import { useEffect, useId, useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { explainThreatScore, THREAT_RULES, THREAT_THRESHOLDS } from '../utils/threat.js';

/**
 * Bouton « i » à côté du badge de menace : ouvre un encart qui détaille
 * le calcul (points par critère, total, seuils). Fonctionne au clic/tap
 * (pas seulement au survol) pour être utilisable sur téléphone.
 */
export default function ThreatInfo({ place }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  const detail = explainThreatScore({
    distance: place.distance,
    trancheEffectif: place.trancheEffectif,
    dateCreation: place.dateCreation,
  });

  return (
    <div ref={rootRef} className="contents">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Comment est calculée la menace de ${place.name}`}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={`btn-info${open ? ' is-actif' : ''}`}
      >
        <Info size={14} aria-hidden="true" />
      </button>

      {open && (
        <div
          id={panelId}
          role="region"
          aria-label="Détail de la note de menace"
          onClick={(e) => e.stopPropagation()}
          className="menace"
        >
          <p className="menace__total">
            Note de menace : {detail.total} / {detail.max} → {detail.level}
          </p>
          <ul className="menace__criteres">
            {THREAT_RULES.map((rule) => {
              const c = detail.criteria[rule.id];
              return (
                <li key={rule.id} className="critere">
                  <span className="critere__tete">
                    <span className="critere__titre">{rule.title}</span>
                    <span className="critere__points">
                      +{c.points} / {rule.max}
                    </span>
                  </span>
                  <span>{c.label}</span>
                  <span className="critere__bareme">
                    Barème : {rule.rule}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="menace__seuils">
            Seuils : {THREAT_THRESHOLDS.high} pts et plus = Élevé · {THREAT_THRESHOLDS.medium} à {THREAT_THRESHOLDS.high - 1} = Modéré ·
            moins de {THREAT_THRESHOLDS.medium} = Faible. Indicateur simple, à croiser avec une visite terrain
            (il ne mesure ni le chiffre d’affaires ni la qualité).
          </p>
        </div>
      )}
    </div>
  );
}
