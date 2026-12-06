---
name: design-system
description: Impose la cohérence UI, l'accessibilité WCAG et les tokens CSS du Design System pour l'application d'analyse de la concurrence locale.
---

# Référence obligatoire : docs/design-system/design-system.html

Avant toute création ou modification de page, de style ou de composant :
1. Lire `docs/design-system/design-system.html` et `src/styles/tokens.css` comme sources de vérité uniques.
2. Réutiliser exclusivement les variables CSS définies (`--bg`, `--surface`, `--text-primary`, `--text-secondary`, `--primary`, `--primary-hover`, `--border`, `--success`, `--warning`, `--danger`) sans jamais coder de couleurs hexadécimales en dur.
3. Respecter scrupuleusement l'apparence, les rayons de bordure et les états (`:hover`, `:focus-visible`, `:disabled`) des boutons, champs de formulaire, badges et cartes de concurrents.

## Règles strictes de conception UI & Accessibilité

- **Palette & Contrastes WCAG AA :**
  - Fond global (`--bg`) : `#F8FAFC`
  - Surface des cartes (`--surface`) : `#FFFFFF`
  - Texte principal (`--text-primary`) : `#0F172A` (contraste > 15:1)
  - Texte secondaire (`--text-secondary`) : `#475569` (contraste > 7:1)
  - Action principale (`--primary`) : `#1D4ED8` / survol (`--primary-hover`) : `#1E40AF` (texte `#FFFFFF`, contraste > 6.5:1)
  - Bordures (`--border`) : `#CBD5E1` (1px solide)
  - États métier (Saturation / Statut) : `--success` `#15803D`, `--warning` `#B45309`, `--danger` `#B91C1C`
- **Typographie & Échelle :**
  - Police principale : `'Inter', system-ui, -apple-system, sans-serif`
  - Police technique (SIREN, codes NAF, chiffres clés) : `'JetBrains Mono', monospace`
  - Taille de base : `16px` (`1rem`), hauteur de ligne `1.5`.
- **Géométrie & Espacements :**
  - Rayon des cartes et panneaux : `8px` (`--radius-md`)
  - Rayon des boutons, inputs et badges : `6px` (`--radius-sm`)
  - Grille d'espacement multiple de `4px` (`8px`, `12px`, `16px`, `24px`, `32px`).
- **Responsive & Navigation Clavier :**
  - Zéro débordement horizontal (`overflow-x`) à `375 px` (mobile) comme à `1280+ px` (desktop).
  - Balises HTML5 sémantiques obligatoires (`<header>`, `<main>`, `<section>`, `<article>`, `<nav>`).
  - Anneau de focus clavier visible (`outline: 2px solid var(--primary); outline-offset: 2px;`) sur tous les éléments interactifs.
