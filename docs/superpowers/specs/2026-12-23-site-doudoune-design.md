# Design : page produit animée

**But :** exercice de formation. Les élèves reproduisent une page produit animée, étape par étape. Approuvé le 23/12/2026.

**Objectifs :** même composition et même animation que la vidéo ; code lisible par un débutant ; ordinateur et mobile.
**Hors périmètre :** paiement réel, autres pages, back-office.
**À éviter :** copier la marque ou les photos de la référence ; une étape de compilation.

**Approches étudiées**
- HTML/CSS/JS + GSAP (choisie) : rien à compiler, code proche de ce qu'on enseigne.
- React + Motion : plus courant en entreprise, mais il faut d'abord enseigner React.
- CSS seul : zéro dépendance, mais une animation interrompue ou inversée devient difficile à gérer.

**Comportement**
- 4 couleurs : orange, noir, blanc, rouge. Défilement en boucle.
- Suivant : l'actif sort en haut à gauche, la miniature glisse au centre, une nouvelle miniature apparaît, le fond change en même temps. Précédent : l'inverse.
- Commandes : flèches à l'écran, miniature, flèches du clavier, glissement du doigt.
- Taille à choix unique, panier avec compteur, favori par couleur. État en mémoire seulement.
- Mouvement réduit respecté ; focus visible ; couleur annoncée aux lecteurs d'écran.

**Choix du constructeur :** marque inventée « Congère » ; GSAP et polices servis en local pour fonctionner hors ligne.
