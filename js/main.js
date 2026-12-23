// Relie les boutons de la page au carrousel, au panier et aux favoris.
const $ = (selecteur) => document.querySelector(selecteur);

const favoris = new Set();
let panier = []; // { nom, taille, quantite }

function afficherFavori(produit) {
  const oui = favoris.has(produit.id);
  $('#favori').setAttribute('aria-pressed', oui);
}

const carrousel = creerCarrousel({
  scene: $('.scene'),
  conteneur: $('#vestes'),
  placeCentre: $('#place-centre'),
  placeMiniature: $('#miniature'),
  produits: PRODUITS,
  surChangement(produit, prochain) {
    $('#couleur').textContent = produit.nom;
    $('#miniature').setAttribute('aria-label', `Voir la couleur suivante : ${prochain.nom}`);
    afficherFavori(produit);
  },
});

// --- Changer de couleur ---
$('#suivant').addEventListener('click', carrousel.suivant);
$('#miniature').addEventListener('click', carrousel.suivant);
$('#precedent').addEventListener('click', carrousel.precedent);

document.addEventListener('keydown', (e) => {
  if (e.target.matches('input') || $('#panier').open) return;
  if (e.key === 'ArrowRight') carrousel.suivant();
  if (e.key === 'ArrowLeft') carrousel.precedent();
});

let depart = null;
$('.scene').addEventListener('touchstart', (e) => { depart = e.touches[0]; }, { passive: true });
$('.scene').addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - depart.clientX;
  const dy = e.changedTouches[0].clientY - depart.clientY;
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return; // simple appui ou défilement
  dx < 0 ? carrousel.suivant() : carrousel.precedent();
}, { passive: true });

// --- Favoris ---
$('#favori').addEventListener('click', () => {
  const produit = carrousel.actif();
  if (!favoris.delete(produit.id)) favoris.add(produit.id);
  afficherFavori(produit);
});

// --- Panier (en mémoire : il se vide si on recharge la page) ---
function afficherPanier() {
  const nombre = panier.reduce((total, a) => total + a.quantite, 0);
  $('#panier-nombre').textContent = nombre;
  $('#panier-nombre').hidden = nombre === 0;
  $('#ouvrir-panier').setAttribute('aria-label', `Ouvrir le panier, ${nombre} article${nombre > 1 ? 's' : ''}`);
  $('#panier-total').textContent = nombre ? `Total : ${formaterPrix(nombre * PRIX)}` : '';

  $('#panier-liste').replaceChildren(...panier.map((article) => {
    const ligne = document.createElement('li');
    const retirer = document.createElement('button');
    ligne.textContent = `${article.quantite} × Doudoune ${article.nom}, taille ${article.taille}`;
    retirer.textContent = 'Retirer';
    retirer.type = 'button';
    retirer.addEventListener('click', () => {
      panier = panier.filter((a) => a !== article);
      afficherPanier();
    });
    ligne.append(retirer);
    return ligne;
  }));
  if (!nombre) $('#panier-liste').textContent = 'Votre panier est vide. Choisissez une couleur et une taille.';
}

$('#ajouter').addEventListener('click', () => {
  const { nom } = carrousel.actif();
  const taille = $('input[name="taille"]:checked').value;
  const existant = panier.find((a) => a.nom === nom && a.taille === taille);
  if (existant) existant.quantite++;
  else panier.push({ nom, taille, quantite: 1 });
  afficherPanier();
  afficherMessage(`Ajouté au panier : ${nom}, taille ${taille}`);
});

$('#ouvrir-panier').addEventListener('click', () => $('#panier').showModal());

// --- Message temporaire ---
let minuteur;
function afficherMessage(texte) {
  $('#message').textContent = texte;
  $('#message').classList.add('visible');
  clearTimeout(minuteur);
  minuteur = setTimeout(() => $('#message').classList.remove('visible'), 2500);
}

// Liens vers des pages qui n'existent pas encore dans l'exercice
document.querySelectorAll('[data-a-creer]').forEach((lien) => {
  lien.addEventListener('click', (e) => {
    e.preventDefault();
    afficherMessage(`« ${lien.dataset.aCreer} » : lien à compléter`);
  });
});

$('#prix').textContent = formaterPrix(PRIX);
$('#ancien-prix').textContent = formaterPrix(ANCIEN_PRIX);
afficherPanier();
