// Les produits. Pour ajouter une couleur, ajoutez une ligne ici.
// clair : couleur du fond derrière la veste ; sombre : couleur des bords.
// Prix en francs CFA. Conversion de l'euro au taux fixe (1 € = 655,957 FCFA), puis arrondi.
const PRIX = 98000;
const ANCIEN_PRIX = 130000;

// 98000 devient « 98 000 FCFA », sans retour à la ligne au milieu
const formaterPrix = (montant) => montant.toLocaleString('fr-FR').replace(/\s/g, '\u00a0') + '\u00a0FCFA';

const PRODUITS = [
  { id: 'orange', nom: 'Orange', image: 'images/orange.webp', clair: '#e2620c', sombre: '#743205' },
  { id: 'noir',   nom: 'Noir',   image: 'images/noir.webp',   clair: '#4a4b4d', sombre: '#151617' },
  { id: 'blanc',  nom: 'Blanc',  image: 'images/blanc.webp',  clair: '#8f9aa4', sombre: '#48525b' },
  { id: 'rouge',  nom: 'Rouge',  image: 'images/rouge.webp',  clair: '#c4101c', sombre: '#5c0309' },
];
