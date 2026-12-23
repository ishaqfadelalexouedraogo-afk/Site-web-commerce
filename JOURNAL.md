# Journal du projet : page produit animée « Congère »

Toutes les étapes, dans l'ordre, pour servir de support à la formation.

**Résultat :** une page produit où la veste, la miniature et le fond changent ensemble. Ouvrir `index.html` dans un navigateur suffit : rien à installer ni à compiler.

---

## Étape 1 : Analyser la référence

**Fait :** vidéo découpée en images (8,7 s, 720 × 720, 60 images/s).

```bash
ffmpeg -i video.mp4 -vf "fps=2,scale=480:-1,tile=4x5" -frames:v 1 planche.png
```

**Observé :**
- Produit au centre, avec ombre ; produit suivant en miniature en bas à droite.
- Au clic : l'actif sort en haut à gauche en s'effaçant, la miniature glisse au centre en grandissant, une nouvelle miniature apparaît.
- Le fond change de couleur en même temps. Les textes, eux, ne bougent pas.
- Défaut de l'original : « Contact » passe à la ligne dans le menu.

**À retenir :** décrire l'animation avec des mots avant de coder. Ici, 4 rôles suffisent : coulisses, miniature, centre, sortie.

## Étape 2 : Cadrer

**Décidé :**
- Le site est l'exercice de la formation, pas la page qui la vend.
- HTML, CSS et JavaScript simples avec GSAP. React a été écarté : il faudrait l'enseigner d'abord.
- Marque inventée et images originales, pour ne pas copier la référence.
- Pas de paiement réel ni d'autres pages.

Détails : `docs/superpowers/specs/` (design) et `docs/superpowers/plans/` (plan).

## Étape 3 : Installer les skills

Installés dans `.claude/skills/`, après lecture de leur contenu :

| Skill | Source | Rôle |
|---|---|---|
| `frontend-design` | github.com/anthropics/skills | Qualité visuelle |
| `webapp-testing` | github.com/anthropics/skills | Tests dans le navigateur |
| `gsap-core` | github.com/greensock/gsap-skills | Bases de l'animation |
| `gsap-timeline` | github.com/greensock/gsap-skills | Enchaîner les animations |

```bash
git clone --depth 1 https://github.com/anthropics/skills
git clone --depth 1 https://github.com/greensock/gsap-skills
mkdir -p .claude/skills
cp -r skills/skills/frontend-design skills/skills/webapp-testing .claude/skills/
cp -r gsap-skills/skills/gsap-core gsap-skills/skills/gsap-timeline .claude/skills/
```

Méthode de travail (cadrage, plan) : skills `superpowers`, déjà présents.

Bibliothèques, copiées dans `vendor/` pour fonctionner hors ligne : GSAP 3.15.1, polices Montserrat et DM Sans.

## Étape 4 : Créer les images

**Outil :** Higgsfield, modèle `nano_banana_3`. **Coût :** 3 crédits (4 × 0,75).

1. Une première veste orange, sur fond transparent.
2. Les 3 autres couleurs **à partir de la première image**, en demandant de ne changer que la couleur. La coupe et le cadrage restent identiques : sans cela, la veste semblerait changer de forme pendant l'animation.
3. Recadrage commun et conversion en WebP : 71 à 100 Ko par image.

```bash
pip install pillow
python3 outils/preparer_images.py images/originales images
```

**Prompt de la première veste :**

> Ghost-mannequin e-commerce studio photo of a cropped puffer jacket in glossy vivid orange nylon. Tall padded funnel collar with a small two-tone dark grosgrain pull tab on the zipper, asymmetrical diagonal quilting across the chest that turns into horizontal baffles on the body, full zip closed, elastic cuffs and hem. Sleeves hang slightly away from the body, front view, perfectly symmetrical and centered, entire jacket visible with a margin all around. Soft studio light from above with crisp highlights on the nylon folds. No person, no hanger, no logo, no text, no ground shadow. Isolated on a fully transparent background, clean edges.

**Prompt des déclinaisons (exemple du noir) :**

> Change only the color of this puffer jacket to deep charcoal black glossy nylon with visible soft grey highlights on the folds. Keep exactly the same shape, quilting, zipper, pull tab, framing, size, position and lighting. Fully transparent background, clean edges, no shadow.

Pour les deux autres, même texte en remplaçant la couleur :
- Blanc : `clean off-white glossy nylon with soft neutral grey shading in the folds`
- Rouge : `a cool crimson red, clearly red with a slight raspberry tint and not orange, glossy nylon`

Les 4 images d'origine (2048 × 2048) sont dans `images/originales/`.

## Étape 5 : Écrire les tests d'abord

13 tests dans un vrai navigateur, lancés avant d'écrire la page : 13 échecs, comme prévu. (Il faut Node.js et Playwright.)

```bash
node tests/site.test.js
```

Ils couvrent le changement de couleur, les clics très rapides, le clavier, le doigt, le panier, les favoris, le mouvement réduit et 9 tailles d'écran.

## Étape 6 : Construire la page

| Fichier | Rôle |
|---|---|
| `index.html` | Structure et textes |
| `css/style.css` | Apparence, versions ordinateur et mobile |
| `js/produits.js` | Liste des couleurs, avec les teintes du fond |
| `js/carrousel.js` | Animation |
| `js/main.js` | Boutons, panier, favoris |

**Les 3 idées à enseigner :**
1. **Le CSS place, le JavaScript déplace.** Deux emplacements vides (`#place-centre` et `#miniature`) sont positionnés par le CSS. Le JavaScript lit leur position et y envoie les vestes. La même animation marche donc sur mobile sans code en plus.
2. **Chaque veste a un rôle.** Au clic, tous les rôles se décalent d'un cran.
3. **Le fond est fait de deux variables CSS** (`--clair` et `--sombre`), animées par GSAP en même temps que les vestes.

## Étape 7 : Contrôler et corriger

| Problème | Cause | Correction |
|---|---|---|
| Clic sur une taille bloqué dans le test | Le bouton radio invisible recouvrait son étiquette | `pointer-events: none` sur le bouton radio |
| La veste blanche paraissait beige | Dominante chaude de l'image créée | Désaturation et éclaircissement dans `preparer_images.py`, sans nouveau crédit |
| Tests trop lents | Exécution un par un | 3 tests à la fois : environ 6 secondes |

**Résultat à cette étape :** 13 tests sur 13 réussis. Rendu vérifié sur captures d'écran, ordinateur, tablette et mobile (Chromium seulement).

## Étape 8 : Mettre le projet sur GitHub

Dépôt : https://github.com/ishaqfadelalexouedraogo-afk/site-web-commerce

```bash
git init
git add -A
git commit -m "Page produit animée"
git branch -M main
git remote add origin https://github.com/ishaqfadelalexouedraogo-afk/site-web-commerce.git
git push -u origin main
```

La vidéo de référence n'est pas dans le dépôt : elle appartient à son auteur et le dépôt est public.

## Étape 9 : Passer les prix en FCFA

- Taux fixe : 1 € = 655,957 FCFA. 149 € donnent 97 738, arrondis à **98 000 FCFA** ; 199 € donnent 130 535, arrondis à **130 000 FCFA**.
- Les prix se changent à un seul endroit : `PRIX` et `ANCIEN_PRIX` dans `js/produits.js`. Le texte de `<meta name="description">` dans `index.html` est à modifier à la main.
- Un 14e test vérifie qu'il ne reste aucun euro sur la page.

## Étape 10 : Mettre le site en ligne

1. Sur GitHub : Settings > Pages > Source « GitHub Actions ».
2. Ajouter `.github/workflows/pages.yml`, qui copie les fichiers du site et les publie. Les tests, le journal et les images d'origine restent dans le dépôt, mais pas sur le site.

Adresse : https://ishaqfadelalexouedraogo-afk.github.io/Site-web-commerce/

Ensuite, chaque envoi sur `main` met le site à jour. Le suivi se fait dans l'onglet « Actions » du dépôt.

## Limites connues

- Le panier et les favoris se vident quand on recharge la page.
- Collection, À propos, Contact et les réseaux sociaux affichent « lien à compléter ».
- Non testé sur Safari, Firefox ni un vrai téléphone.

## Idées d'exercices pour les élèves

1. Ajouter une 5e couleur dans `js/produits.js`.
2. Changer la durée et l'accélération (`duration`, `ease`) dans `js/carrousel.js`.
3. Garder le panier après rechargement avec `localStorage`.
4. Créer la page « Collection ».
