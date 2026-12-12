const visionneuse = document.createElement('dialog');
visionneuse.className = 'visionneuse';
const grande = document.createElement('img');
visionneuse.append(grande);
document.body.append(visionneuse);

document.querySelectorAll('a.zoom').forEach(lien => {
  lien.addEventListener('click', e => {
    e.preventDefault();
    grande.src = lien.href;
    grande.alt = lien.querySelector('img')?.alt || '';
    visionneuse.showModal();
    visionneuse.scrollTop = 0;
  });
});

visionneuse.addEventListener('click', () => visionneuse.close());

(() => {
  const logo = document.querySelector('.marque .corbeau');
  if (!logo) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return;
  try {
    if (sessionStorage.getItem('corbeau-vu')) return;
    sessionStorage.setItem('corbeau-vu', '1');
  } catch (e) { return; }

  const voile = document.createElement('div');
  voile.className = 'envol';
  voile.setAttribute('aria-hidden', 'true');
  const porteur = document.createElement('div');
  porteur.className = 'envol-oiseau';
  const oiseau = logo.cloneNode(true);
  porteur.append(oiseau);
  voile.append(porteur);
  document.body.append(voile);
  logo.style.visibility = 'hidden';

  const aile = oiseau.querySelector('.aile');
  const pattes = oiseau.querySelector('g[fill="#1d1e22"]');
  const taille = Math.min(280, innerWidth * 0.55);

  const lisse = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const borne = t => Math.max(0, Math.min(1, t));
  const mix = (a, b, t) => a + (b - a) * t;

  const APPARITION = 450, POSE = 500, DECOLLAGE = 350, VOL = 1500, ATTERRISSAGE = 450;
  const T1 = APPARITION, T2 = T1 + POSE, T3 = T2 + DECOLLAGE, T4 = T3 + VOL, FIN = T4 + ATTERRISSAGE;

  let debut = null, fini = false;

  function cadre(maintenant) {
    if (fini) return;
    if (debut === null) debut = maintenant;
    const t = maintenant - debut;
    const cible = logo.getBoundingClientRect();
    const x0 = innerWidth / 2 - taille / 2, y0 = innerHeight / 2 - taille / 2;
    const s1 = cible.width / taille;

    let x = x0, y = y0, s = 1, sens = 1, penche = 0, angle = 0, opacite = 1, fond = 1, pattesVis = 1;

    if (t < T1) {
      const k = lisse(borne(t / APPARITION));
      opacite = k; s = mix(0.85, 1, k);
    } else if (t < T2) {
      const k = (t - T1) / POSE;
      y = y0 + Math.sin(k * Math.PI) * 6;
    } else if (t < T3) {
      const k = lisse(borne((t - T2) / DECOLLAGE));
      angle = mix(0, -70, k);
      sens = mix(1, -1, k);
      y = y0 - k * 18;
      pattesVis = 1 - k;
    } else if (t < T4) {
      const k = borne((t - T3) / VOL);
      const e = lisse(k);
      x = mix(x0, cible.left, e);
      const arc = Math.min(70, (y0 - cible.top) * 0.25);
      y = Math.max(4, mix(y0 - 18, cible.top, e) - Math.sin(k * Math.PI) * arc);
      s = mix(1, s1, e);
      sens = -1;
      penche = -18 * Math.sin(k * Math.PI);
      const battement = Math.sin((t - T3) / 1000 * Math.PI * 2 * 3.2);
      angle = mix(-45, -25, e) + battement * mix(40, 25, e);
      fond = 1 - lisse(borne(k * 1.4));
      pattesVis = 0;
    } else {
      const k = borne((t - T4) / ATTERRISSAGE);
      const e = lisse(k);
      x = cible.left; y = cible.top; s = s1;
      sens = mix(-1, 1, e);
      angle = mix(-25, 0, e);
      y -= Math.sin(k * Math.PI) * 4;
      fond = 0;
      pattesVis = e;
    }

    porteur.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
    porteur.style.width = porteur.style.height = taille + 'px';
    porteur.style.opacity = opacite;
    oiseau.style.transform = `scaleX(${sens}) rotate(${penche}deg)`;
    voile.style.backgroundColor = `color-mix(in srgb, var(--fond) ${fond * 100}%, transparent)`;
    if (aile) aile.setAttribute('transform', `rotate(${angle} 31.8 18)`);
    if (pattes) pattes.style.opacity = pattesVis;

    if (t >= FIN) terminer(); else requestAnimationFrame(cadre);
  }

  function terminer() {
    if (fini) return;
    fini = true;
    logo.style.visibility = '';
    voile.remove();
  }

  voile.addEventListener('click', terminer);
  addEventListener('keydown', terminer, { once: true });
  setTimeout(terminer, FIN + 2500);
  requestAnimationFrame(cadre);
})();
