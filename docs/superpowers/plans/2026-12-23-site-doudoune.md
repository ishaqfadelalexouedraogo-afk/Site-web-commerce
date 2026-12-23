# Plan : page produit animée

**Spec :** docs/superpowers/specs/2026-12-23-site-doudoune-design.md
**Technique :** HTML, CSS, JavaScript sans compilation, GSAP 3 local, tests Playwright.

## Fichiers
- `index.html` structure et textes ; `css/style.css` apparence
- `js/produits.js` données (`PRODUITS`) ; `js/carrousel.js` animation (`creerCarrousel`) ; `js/main.js` interactions
- `tests/site.test.js` tests navigateur

## Points à surveiller
1. Clics très rapides : jamais deux vestes au centre.
2. Redimensionnement : la miniature reste dans l'écran.
3. Mouvement réduit : changement sans déplacement.
4. Petits écrans (360 px) et écrans bas : ni débordement ni chevauchement.
5. Ajouter au panier après changement : bonne couleur et bonne taille.

## Tâches
- [x] 1. Images : 4 vestes détourées, recadrées à l'identique, en WebP
- [x] 2. Tests écrits d'abord, constatés en échec
- [x] 3. Structure, style, carrousel, interactions ; tests au vert
- [x] 4. Contrôle visuel ordinateur et mobile, corrections
- [x] 5. Journal et livraison
