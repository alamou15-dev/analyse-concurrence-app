import { useEffect, useState } from 'react';
import { Loader2, RotateCcw, Users, Store } from 'lucide-react';

const fmtInt = (n) => (typeof n === 'number' ? n.toLocaleString('fr-FR') : '—');
const fmtDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');

function Card({ children, accent = false }) {
  return (
    <div className={`bloc${accent ? ' bloc--ratio' : ''}`}>
      {children}
    </div>
  );
}

function Title({ icon: Icon, children }) {
  return (
    <span className="bloc__titre">
      <Icon size={14} aria-hidden="true" /> {children}
    </span>
  );
}

function Loading({ progress, children }) {
  return (
    <span role="status" className="bloc__chargement">
      <Loader2 size={14} className="animate-spin" aria-hidden="true" /> {children}
      {progress ? ` (page ${progress.page}/${progress.totalPages})` : ''}
    </span>
  );
}

function ZoneError({ error, onRetry, polite = false }) {
  return (
    <div role={polite ? 'status' : 'alert'} className="bloc__erreur">
      <span>⚠️ {error.message} Aucune valeur n’est affichée plutôt qu’une valeur inventée.</span>
      <button
        type="button"
        onClick={onRetry}
        className="btn btn--reessayer"
      >
        <RotateCcw size={12} aria-hidden="true" /> Réessayer
      </button>
    </div>
  );
}

/** Carte « 1 concurrent pour N habitants » (commune du point recherché). */
export function RatioCard({ zone, onRetry }) {
  const { commune, ratio, ratioStatus, ratioError, progress } = zone;
  return (
    <Card accent>
      <Title icon={Users}>Habitants par concurrent</Title>
      {ratioStatus === 'loading' && <Loading progress={progress}>Lecture des établissements de la commune…</Loading>}
      {ratioStatus === 'error' && <ZoneError error={ratioError} onRetry={onRetry} />}
      {ratioStatus === 'ready' && commune && ratio && (
        <>
          {ratio.inhabitantsPerCompetitor ? (
            <p className="ratio__valeur">
              1 concurrent pour {ratio.complete ? '' : 'au plus '}{fmtInt(ratio.inhabitantsPerCompetitor)} hab.
            </p>
          ) : ratio.competitors === 0 ? (
            <p className="ratio__valeur ratio__valeur--texte">Aucun établissement ouvert du secteur recensé dans la commune.</p>
          ) : (
            <p className="ratio__valeur ratio__valeur--texte">Population indisponible : ratio non calculable.</p>
          )}
          <p className="bloc__note">
            {commune.nom} : {fmtInt(commune.population)} habitants (population municipale INSEE, geo.api.gouv.fr) ÷{' '}
            {ratio.complete ? '' : 'au moins '}{fmtInt(ratio.competitors)} établissements ouverts du secteur dans la commune
            (API Recherche d’entreprises). Calculé sur la commune entière, pas sur le rayon choisi.
          </p>
        </>
      )}
      {ratioStatus === 'ready' && !commune && (
        <p className="bloc__note">Point hors d’une commune française : ratio non calculable.</p>
      )}
    </Card>
  );
}

/** Encart « X établissements du secteur fermés ces 3 dernières années ». */
export function ClosuresCard({ zone, onRetry, initialVisible = 4 }) {
  const { commune, closures, closuresStatus, closuresError, progress } = zone;
  const [showAll, setShowAll] = useState(false);
  const communeCode = commune?.code;
  useEffect(() => setShowAll(false), [communeCode]);
  const items = closures?.items ?? [];
  const visible = showAll ? items : items.slice(0, initialVisible);

  return (
    <Card>
      <Title icon={Store}>Fermetures récentes</Title>
      {closuresStatus === 'loading' && <Loading progress={progress}>Recherche des fermetures…</Loading>}
      {closuresStatus === 'error' && <ZoneError error={closuresError} onRetry={onRetry} polite />}
      {closuresStatus === 'ready' && commune && closures && (
        <>
          <p className="fermetures__phrase">
            <strong className="fermetures__nombre">
              {closures.complete ? '' : 'au moins '}
              {fmtInt(closures.count)}
            </strong>{' '}
            établissement{closures.count > 1 ? 's' : ''} du même secteur fermé{closures.count > 1 ? 's' : ''} depuis le{' '}
            {fmtDate(closures.sinceIso)} ({closures.years} ans) à {commune.nom}{' '}
            <span className="fermetures__precision">(cessation d’activité ou déménagement)</span>.
          </p>
          {!closures.complete && (
            <p className="bloc__note bloc__note--alerte">
              Analyse partielle : {fmtInt(closures.scannedCompanies)} entreprises lues sur {fmtInt(closures.totalCompanies)}
              (plafond de 60 pages pour respecter la limite de l’API).
            </p>
          )}
          {items.length > 0 && (
            <ul className="fermetures__liste">
              {visible.map((c) => (
                <li key={c.siret} className="fermeture">
                  <span className="fermeture__nom">{c.name}</span>
                  <span className="fermeture__adresse">{c.address}</span>
                  <span className="fermeture__date">
                    Fermé le {fmtDate(c.dateFermeture)} · SIRET {c.siret}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {items.length > initialVisible && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="lien"
            >
              {showAll ? 'Réduire la liste' : `Voir les ${fmtInt(items.length)} fermetures`}
            </button>
          )}
          <p className="bloc__source">
            Source : API Recherche d’entreprises (entreprises du secteur ayant un établissement dans la commune, actives ou
            cessées) ; on lit la date de fermeture de chaque établissement fermé situé dans la commune. Sirene ne distingue
            pas une fermeture définitive d’un transfert d’adresse : un déménagement compte aussi comme une fermeture.
          </p>
        </>
      )}
    </Card>
  );
}
