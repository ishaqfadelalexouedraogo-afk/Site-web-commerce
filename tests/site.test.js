// Tests dans un vrai navigateur. Lancer : node tests/site.test.js
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

const URL_PAGE = 'file://' + path.join(__dirname, '..', 'index.html');
const FIN_ANIMATION = 1300;

const auCentre = (page) =>
  page.$$eval('.veste[data-position="centre"]', (v) => v.map((e) => e.dataset.id));
const boite = (page, sel) =>
  page.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, d: r.right, b: r.bottom }; });

const tests = {
  async 'démarre sur orange, noir en miniature'(page) {
    assert.deepEqual(await auCentre(page), ['orange']);
    assert.equal(await page.getAttribute('.veste[data-position="miniature"]', 'data-id'), 'noir');
  },
  async 'les 4 images se chargent'(page) {
    const ok = await page.$$eval('.veste img', (i) => i.map((e) => e.complete && e.naturalWidth > 0));
    assert.deepEqual(ok, [true, true, true, true]);
  },
  async 'suivant boucle sur les 4 couleurs et change le fond'(page) {
    const fond = () => page.$eval('.scene', (e) => getComputedStyle(e).backgroundImage);
    const depart = await fond();
    for (const id of ['noir', 'blanc', 'rouge', 'orange']) {
      await page.click('#suivant');
      await page.waitForTimeout(FIN_ANIMATION);
      assert.deepEqual(await auCentre(page), [id]);
      if (id !== 'orange') assert.notEqual(await fond(), depart);
    }
    assert.equal(await fond(), depart);
  },
  async 'précédent revient en arrière'(page) {
    await page.click('#precedent');
    assert.deepEqual(await auCentre(page), ['rouge']);
  },
  async 'la miniature amène sa veste au centre'(page) {
    await page.click('#miniature');
    await page.waitForTimeout(FIN_ANIMATION);
    const veste = await boite(page, '.veste[data-id="noir"]');
    const place = await boite(page, '#place-centre');
    assert.ok(Math.abs(veste.x - place.x) < 2 && Math.abs(veste.w - place.w) < 2);
  },
  async 'clics très rapides : une seule veste au centre, deux visibles'(page) {
    for (let i = 0; i < 7; i++) await page.click('#suivant', { delay: 0 });
    await page.click('#precedent');
    await page.waitForTimeout(FIN_ANIMATION);
    assert.deepEqual(await auCentre(page), ['blanc']);
    const visibles = await page.$$eval('.veste', (v) => v.filter((e) => +getComputedStyle(e).opacity > 0.01).length);
    assert.equal(visibles, 2);
  },
  async 'flèches du clavier, sans gêner le choix de taille'(page) {
    await page.keyboard.press('ArrowRight');
    assert.deepEqual(await auCentre(page), ['noir']);
    await page.focus('input[name="taille"]:checked');
    await page.keyboard.press('ArrowRight');
    assert.deepEqual(await auCentre(page), ['noir']);
    assert.equal(await page.$eval('input[name="taille"]:checked', (e) => e.value), '38');
  },
  async 'le panier retient la couleur et la taille choisies'(page) {
    await page.click('#suivant');
    await page.click('label[for="taille-40"]');
    await page.click('#ajouter');
    await page.click('#ajouter');
    assert.equal(await page.textContent('#panier-nombre'), '2');
    await page.click('#ouvrir-panier');
    const texte = await page.textContent('#panier-liste');
    assert.match(texte, /Noir/); assert.match(texte, /40/);
    assert.match(await page.textContent('#panier-total'), /196\s000\sFCFA/);
    await page.click('#panier-liste button');
    assert.match(await page.textContent('#panier-liste'), /vide/);
  },
  async 'les prix sont en FCFA, plus aucun euro'(page) {
    assert.match(await page.textContent('.prix'), /98\s000\sFCFA.*130\s000\sFCFA/);
    assert.ok(!(await page.content()).includes('€'));
  },
  async 'le favori est propre à chaque couleur'(page) {
    const presse = () => page.getAttribute('#favori', 'aria-pressed');
    await page.click('#favori');
    assert.equal(await presse(), 'true');
    await page.click('#suivant');
    assert.equal(await presse(), 'false');
    await page.click('#precedent');
    assert.equal(await presse(), 'true');
  },
  async 'après redimensionnement, la veste suit sa place'(page) {
    await page.setViewportSize({ width: 900, height: 700 });
    await page.waitForTimeout(300);
    const veste = await boite(page, '.veste[data-position="miniature"]');
    const place = await boite(page, '#miniature');
    assert.ok(Math.abs(veste.x - place.x) < 2 && Math.abs(veste.y - place.y) < 2);
  },
  async 'aucun débordement ni chevauchement selon les écrans'(page) {
    for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 620], [1024, 768], [820, 1180], [768, 1024], [390, 844], [360, 640], [844, 390]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(200);
      const taille = `${width}x${height}`;
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'déborde ' + taille);
      const blocs = {};
      for (const s of ['.entete', '.texte', '.achat', '#place-centre', '#miniature', '.reseaux']) blocs[s] = await boite(page, s);
      const noms = Object.keys(blocs);
      for (const [i, a] of noms.entries()) for (const b of noms.slice(i + 1)) {
        const A = blocs[a], B = blocs[b];
        const croise = Math.min(A.d, B.d) - Math.max(A.x, B.x) > 1 && Math.min(A.b, B.b) - Math.max(A.y, B.y) > 1;
        assert.ok(!croise, `${a} chevauche ${b} en ${taille}`);
      }
      const lignes = await page.$$eval('.menu a', (l) => new Set(l.map((e) => Math.round(e.getBoundingClientRect().y))).size);
      assert.equal(lignes, 1, 'menu sur plusieurs lignes ' + taille);
    }
  },
};

const testsTactiles = {
  async 'glisser vers la gauche passe à la suivante'(page) {
    const cdp = await page.context().newCDPSession(page);
    const p = await boite(page, '#place-centre');
    const y = p.y + p.h / 2, x = p.x + p.w * 0.8;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 5; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - i * 25, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert.deepEqual(await auCentre(page), ['noir']);
  },
};

const testsMouvementReduit = {
  async 'mouvement réduit : la veste ne se déplace pas'(page) {
    await page.click('#suivant');
    await page.waitForTimeout(60);
    const veste = await boite(page, '.veste[data-id="noir"]');
    const place = await boite(page, '#place-centre');
    assert.ok(Math.abs(veste.x - place.x) < 2);
  },
};

(async () => {
  const nav = await chromium.launch();
  let echecs = 0;
  const lancerUn = async (nom, test, options) => {
    const contexte = await nav.newContext({ viewport: { width: 1440, height: 810 }, ...options });
    const page = await contexte.newPage();
    page.setDefaultTimeout(4000);
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push(e.message));
    try {
      await page.goto(URL_PAGE);
      await test(page);
      assert.deepEqual(erreurs, []);
      console.log('OK    ' + nom);
    } catch (e) { echecs++; console.log('ÉCHEC ' + nom + '\n      ' + e.message.split('\n')[0]); }
    await contexte.close();
  };
  const file = [
    ...Object.entries(tests).map((t) => [...t, {}]),
    ...Object.entries(testsTactiles).map((t) => [...t, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]),
    ...Object.entries(testsMouvementReduit).map((t) => [...t, { reducedMotion: 'reduce' }]),
  ];
  // Trois tests à la fois : plus rapide, chacun dans sa propre page
  await Promise.all([1, 2, 3].map(async () => { while (file.length) await lancerUn(...file.shift()); }));
  await nav.close();
  console.log(echecs ? `\n${echecs} échec(s)` : '\nTous les tests passent');
  process.exit(echecs ? 1 : 0);
})();
