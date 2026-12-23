// Le carrousel : 4 rôles, et chaque veste passe d'un rôle au suivant.
//
//   sortie  <-  centre  <-  miniature  <-  coulisses
//
// Le CSS décide où se trouvent le centre et la miniature.
// Le JavaScript lit ces emplacements et y envoie les vestes.

const ROLES = ['centre', 'miniature', 'coulisses', 'sortie'];
const CACHES = ['coulisses', 'sortie'];

function creerCarrousel({ scene, conteneur, placeCentre, placeMiniature, produits, surChangement }) {
  const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)');
  let actif = 0;
  let animation = null;

  const vestes = produits.map((produit) => {
    const veste = document.createElement('div');
    veste.className = 'veste';
    veste.dataset.id = produit.id;
    const image = document.createElement('img');
    image.src = produit.image;
    image.alt = '';
    veste.append(image);
    conteneur.append(veste);
    return veste;
  });

  // Le rôle dépend de la distance entre la veste et la veste active.
  function roleDe(index) {
    const ecart = (index - actif + produits.length) % produits.length;
    if (ecart === produits.length - 1) return 'sortie';
    return ROLES[Math.min(ecart, 2)];
  }

  // Où se trouve chaque rôle à l'écran, en pixels dans la scène.
  function calculerPositions() {
    const s = scene.getBoundingClientRect();
    const c = placeCentre.getBoundingClientRect();
    const m = placeMiniature.getBoundingClientRect();
    const echelle = m.width / c.width;
    const x = c.left - s.left, y = c.top - s.top;
    const mx = m.left - s.left, my = m.top - s.top;
    return {
      largeur: c.width,
      centre:    { x, y, scale: 1, opacity: 1 },
      miniature: { x: mx, y: my, scale: echelle, opacity: 1 },
      coulisses: { x: mx + m.width * 0.9, y: my + m.height * 0.4, scale: echelle * 0.5, opacity: 0 },
      sortie:    { x: x - c.width * 0.45, y: y - c.height * 0.55, scale: 0.55, opacity: 0 },
    };
  }

  function placerSansAnimer() {
    if (animation) animation.kill();
    const positions = calculerPositions();
    vestes.forEach((veste, i) => {
      veste.dataset.position = roleDe(i);
      gsap.set(veste, { width: positions.largeur, ...positions[roleDe(i)] });
    });
    const { clair, sombre } = produits[actif];
    gsap.set(scene, { '--clair': clair, '--sombre': sombre });
  }

  function allerDe(pas) {
    actif = (actif + pas + produits.length) % produits.length;
    surChangement(produits[actif], produits[(actif + 1) % produits.length]);

    if (mouvementReduit.matches) return placerSansAnimer();

    // Un clic pendant l'animation : on l'arrête et on repart de la position actuelle.
    if (animation) animation.kill();
    const positions = calculerPositions();
    animation = gsap.timeline({ defaults: { duration: 1, ease: 'power3.inOut' } });

    vestes.forEach((veste, i) => {
      const role = roleDe(i);
      const ancien = veste.dataset.position;
      veste.dataset.position = role;

      // D'un rôle caché à l'autre : on efface, puis on déplace sans que ça se voie.
      if (CACHES.includes(role) && CACHES.includes(ancien)) {
        animation.to(veste, { opacity: 0, duration: 0.2 }, 0).set(veste, positions[role], 0.2);
      } else {
        animation.to(veste, positions[role], 0);
      }
    });

    const { clair, sombre } = produits[actif];
    animation.to(scene, { '--clair': clair, '--sombre': sombre }, 0);
  }

  placerSansAnimer();
  new ResizeObserver(() => { if (!animation || !animation.isActive()) placerSansAnimer(); }).observe(scene);
  surChangement(produits[actif], produits[1]);

  return { suivant: () => allerDe(1), precedent: () => allerDe(-1), actif: () => produits[actif] };
}
