/* ═══════════════════════════════════════════════════════════════════
   Calendrier de l'Avent — moteur
   Rien à modifier ici : tout le contenu se règle dans surprises.js.
   ═══════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ── 0. Lecture de la configuration ─────────────────────────────── */

  const boot = document.getElementById('boot');
  if (boot) boot.remove();
  const C = window.CALENDRIER;
  const LIST = window.SURPRISES;
  if (!C || !Array.isArray(LIST)) { showConfigError(); return; }

  const params = new URLSearchParams(location.search);
  const YEAR = Number(C.annee) || new Date().getFullYear();
  const NAME = str(C.prenom);
  const NICK = str(C.petitNom);
  // Version (réglée dans index.html) : 'elle' = la version à lui envoyer, dates bloquées et
  // aucun mode test ; 'moi' = tout s'ouvre, rien n'est enregistré ; '' = modes test par l'adresse.
  const MODE = window.MODE_CALENDRIER === 'elle' || window.MODE_CALENDRIER === 'moi' ? window.MODE_CALENDRIER : '';
  const PREVIEW = MODE === 'moi' || (MODE === '' && (params.has('apercu') || params.has('preview')));
  const FAKE = MODE === 'elle' ? null : parseFakeDate(params.get('date'));
  const SANDBOX = PREVIEW || !!FAKE;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HTTP = /^https?:$/.test(location.protocol);
  const CACHE = 'avent-v2';
  const KEY = 'avent-' + slug(NAME || 'calendrier') + '-' + YEAR;

  const S = {};
  LIST.forEach((s) => { if (s && s.jour >= 1 && s.jour <= 24) S[s.jour] = s; });
  const get = (n) => S[n] || { jour: n };

  /* ── 1. Petits outils ───────────────────────────────────────────── */

  function str(v) { return typeof v === 'string' ? v.trim() : ''; }
  function slug(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function inline(s) {
    return esc(s)
      .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');
  }
  function paragraphs(text) {
    const lines = String(text).replace(/\r/g, '').split('\n').map((l) => l.trim());
    const paras = [];
    let cur = [];
    lines.forEach((l) => {
      if (l) cur.push(l);
      else if (cur.length) { paras.push(cur); cur = []; }
    });
    if (cur.length) paras.push(cur);
    return paras.map((p) => '<p>' + p.map(inline).join('<br>') + '</p>').join('');
  }
  function parseFakeDate(v) {
    if (!v) return null;
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v);
    if (m) return { y: +m[1], mo: +m[2] - 1, d: +m[3] };
    m = /^(\d{1,2})$/.exec(v);
    if (m) return { y: YEAR, mo: 11, d: +m[1] };
    return null;
  }
  function now() {
    const t = new Date();
    if (!FAKE) return t;
    return new Date(FAKE.y, FAKE.mo, FAKE.d, t.getHours(), t.getMinutes(), t.getSeconds());
  }
  // 0 avant le 1er décembre, 1 à 24 pendant l'Avent, 25 après.
  function todayIndex(d = now()) {
    const y = d.getFullYear();
    const m = d.getMonth();
    if (y < YEAR || (y === YEAR && m < 11)) return 0;
    if (y > YEAR) return 25;
    return Math.min(d.getDate(), 25);
  }
  const WEEKDAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const weekday = (n) => WEEKDAYS[new Date(YEAR, 11, n).getDay()];
  const dayNum = (n) => (n === 1 ? '1er' : String(n));
  const dayLabel = (n) => dayNum(n) + ' décembre';
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const vibrate = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* rien */ } };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const photosOf = (s) => (Array.isArray(s.photo) ? s.photo : [s.photo]).map(str).filter(Boolean);
  const captionsOf = (s) => (Array.isArray(s.legende) ? s.legende.map(str) : [str(s.legende)]);
  const bonOf = (s) => (s.bon && str(s.bon.titre) ? s.bon : null);
  const lienOf = (s) => (s.lien && /^https?:\/\//i.test(str(s.lien.url)) ? s.lien : null);
  const checksOf = (s) => (Array.isArray(s.consignes) ? s.consignes.map(str).filter(Boolean) : []);
  const listOf = (s) => (Array.isArray(s.liste) ? s.liste.map(str).filter(Boolean) : []);
  const ambianceOf = (n) => str(get(n).ambiance);
  function isEmpty(s) {
    return !str(s.titre) && !str(s.texte) && !str(s.poeme) && !photosOf(s).length && !bonOf(s)
      && !lienOf(s) && !checksOf(s).length && !listOf(s).length && !str(s.secret)
      && !str(s.recuperer) && !str(s.texteFin);
  }

  /* ── 2. Mémoire (sur le téléphone, jamais envoyée nulle part) ───── */

  if (params.has('reset')) {
    try { localStorage.removeItem(KEY); } catch (e) { /* rien */ }
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* rien */ }
  }
  const state = Object.assign({ opened: {}, revealed: {}, used: {}, received: {}, checks: {}, finale: 0 }, load());
  function load() {
    if (SANDBOX) return {};
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save() {
    if (SANDBOX) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* stockage indisponible */ }
  }

  let T = todayIndex();
  const isOpened = (n) => !!state.opened[n];
  function isAvailable(n) {
    if (PREVIEW) return true;
    if (n > Math.min(T, 24)) return false;
    if (C.rattrapage === false) return n === T || isOpened(n);
    return true;
  }
  const openedDays = () => Array.from({ length: 24 }, (_, i) => i + 1).filter(isOpened);

  /* ── 3. Icônes ──────────────────────────────────────────────────── */

  const ICONS = {
    heart: '<path d="M12 20.3s-7.6-4.7-7.6-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.7c0 5.5-7.6 10.2-7.6 10.2z"/>',
    heartFill: '<path fill="currentColor" stroke="none" d="M12 20.3s-7.6-4.7-7.6-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.7c0 5.5-7.6 10.2-7.6 10.2z"/>',
    polaroid: '<rect x="4.5" y="3.5" width="15" height="17" rx="1.6"/><rect x="7" y="6" width="10" height="9" rx=".6"/><path d="M12 13.2s-2.2-1.3-2.2-2.8a1.2 1.2 0 0 1 2.2-.7 1.2 1.2 0 0 1 2.2.7c0 1.5-2.2 2.8-2.2 2.8z"/>',
    camera: '<rect x="3" y="7" width="18" height="13" rx="2.6"/><path d="M8.6 7l1.5-2.5h3.8L15.4 7"/><circle cx="12" cy="13.4" r="3.6"/>',
    quill: '<path d="M19.5 3.5C12 4.5 7.5 9.5 6.5 17.5"/><path d="M19.5 3.5c-.3 6.8-4.8 11.4-11.6 12.6"/><path d="M10 12.4h4.6"/><path d="M6.5 17.5L5 21"/>',
    ticket: '<path d="M3 7.2h18v3.1a1.9 1.9 0 0 0 0 3.4v3.1H3v-3.1a1.9 1.9 0 0 0 0-3.4z"/><path d="M15 7.5v1.6M15 11.2v1.6M15 14.9v1.6"/>',
    gift: '<rect x="4" y="10.5" width="16" height="9.5" rx="1"/><rect x="3" y="7" width="18" height="3.5" rx="1"/><path d="M12 7v13"/><path d="M12 7c-1.4-2.8-5-3.4-5-1.2C7 7.2 10.2 7 12 7zm0 0c1.4-2.8 5-3.4 5-1.2C17 7.2 13.8 7 12 7z"/>',
    seal: '<circle cx="12" cy="12" r="8"/><path d="M12 16s-3.4-2-3.4-4.4A1.8 1.8 0 0 1 12 10.5a1.8 1.8 0 0 1 3.4 1.1C15.4 14 12 16 12 16z"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    play: '<circle cx="12" cy="12" r="9"/><path fill="currentColor" stroke="none" d="M10 8.6v6.8l5.6-3.4z"/>',
    left: '<path d="M14.5 6l-6 6 6 6"/>',
    right: '<path d="M9.5 6l6 6-6 6"/>',
    sparkle: '<path fill="currentColor" stroke="none" d="M12 1.5c.5 5.8 4.7 10 10.5 10.5-5.8.5-10 4.7-10.5 10.5C11.5 16.7 7.3 12.5 1.5 12 7.3 11.5 11.5 7.3 12 1.5z"/>',
    star: '<path fill="currentColor" stroke="none" d="M12 2.5l2.8 6.1 6.7.7-5 4.5 1.4 6.6L12 17l-5.9 3.4 1.4-6.6-5-4.5 6.7-.7z"/>',
    flake: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M12 2.5l-2 2M12 2.5l2 2M12 21.5l-2-2M12 21.5l2-2"/>',
    bauble: '<circle cx="12" cy="14" r="7"/><path d="M10 6.5h4v1.8h-4zM12 6.5V4.2"/><path d="M5.5 13c2.2 1 4.3 1.3 6.5 1.3s4.3-.3 6.5-1.3"/>',
    tree: '<path d="M12 2.5l-4.2 6h2.6L6 14.5h3.4L5 20.5h14l-4.4-6H18l-4.4-6h2.6z"/>',
    envelope: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.6 6.6l8.4 6.4 8.4-6.4"/>',
    compass: '<circle cx="12" cy="12" r="8.6"/><path d="M15.6 8.4l-2.2 5-5 2.2 2.2-5z"/>',
  };
  const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  const TYPES = {
    declaration: { label: 'Déclaration', icon: 'heart' },
    lettre: { label: 'Lettre', icon: 'envelope' },
    cadeau: { label: 'Cadeau à récupérer', icon: 'gift' },
    mission: { label: 'Mission', icon: 'compass' },
    souvenir: { label: 'Souvenir', icon: 'polaroid' },
    poeme: { label: 'Poème', icon: 'quill' },
    photo: { label: 'Photo', icon: 'camera' },
    bon: { label: 'Bon cadeau', icon: 'ticket' },
    attention: { label: 'Petite attention', icon: 'gift' },
    mystere: { label: 'Top secret', icon: 'seal' },
  };
  const typeOf = (s) => TYPES[str(s.type)] || TYPES.attention;

  /* ── 4. En-tête ─────────────────────────────────────────────────── */

  if (NAME) {
    $('[data-name]').textContent = NAME;
    document.title = MODE === 'moi' ? 'Aperçu · Calendrier de ' + NAME : 'Pour ' + NAME + ' · Calendrier de l\'Avent';
  }
  $('[data-year]').textContent = YEAR;
  if (str(C.messageAccueil)) $('[data-welcome]').innerHTML = inline(str(C.messageAccueil));
  if (str(C.piedDePage)) $('[data-footer]').textContent = str(C.piedDePage);

  if (SANDBOX) {
    const banner = $('#banner');
    const empties = Array.from({ length: 24 }, (_, i) => i + 1).filter((n) => isEmpty(get(n))).length;
    const parts = [];
    if (MODE === 'moi') parts.push('<strong>Version pour moi</strong><span>tout s\'ouvre · rien n\'est enregistré</span>');
    else if (PREVIEW) parts.push('<strong>Mode aperçu</strong><span>toutes les cases s\'ouvrent · rien n\'est enregistré</span>');
    if (FAKE) parts.push(`<strong>Date simulée</strong><span>${cap(weekday(FAKE.d))} ${dayLabel(FAKE.d)}</span>`);
    if (empties) parts.push(`<span>${empties} case${empties > 1 ? 's' : ''} encore vide${empties > 1 ? 's' : ''}</span>`);
    if (MODE !== 'moi') parts.push(`<a href="${location.pathname}">quitter</a>`);
    banner.innerHTML = parts.join('<span aria-hidden="true">·</span>');
    banner.hidden = false;
  }

  /* ── 5. Guirlande lumineuse ─────────────────────────────────────── */

  function buildGarland() {
    const box = $('#garland');
    const W = Math.max(320, Math.round(box.clientWidth || window.innerWidth));
    const H = 96;
    const swags = W < 640 ? 2 : W < 1100 ? 3 : 4;
    const colors = ['#f4d996', '#eaa3b5', '#fff3dc', '#e2b65c', '#f6cdd7'];
    const ns = 'http://www.w3.org/2000/svg';
    let wires = '';
    let bulbs = '';
    let k = 0;
    for (let i = 0; i < swags; i++) {
      const x0 = (W / swags) * i - 4;
      const x1 = (W / swags) * (i + 1) + 4;
      const y0 = 6;
      const sag = 30 + (i % 2) * 6;
      const cx = (x0 + x1) / 2;
      wires += `<path class="wire" d="M${x0} ${y0} Q${cx} ${y0 + sag * 2} ${x1} ${y0}"/>`;
      wires += `<path class="wire-hi" d="M${x0} ${y0 - 0.6} Q${cx} ${y0 + sag * 2 - 0.6} ${x1} ${y0 - 0.6}"/>`;
      const count = Math.max(5, Math.round((x1 - x0) / 34));
      for (let j = 1; j < count; j++) {
        const t = j / count;
        const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
        const c = colors[k % colors.length];
        const dur = (2.2 + ((k * 37) % 17) / 10).toFixed(2);
        const dl = (-((k * 53) % 29) / 10).toFixed(2);
        const rot = ((k % 3) - 1) * 9;
        bulbs += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})" style="--t:${dur}s;--dl:${dl}s">`
          + `<circle class="halo" cx="0" cy="10" r="11" fill="${c}" filter="url(#gGlow)"/>`
          + `<rect class="cap" x="-2.4" y="-1" width="4.8" height="4.6" rx="1"/>`
          + `<ellipse class="bulb" cx="0" cy="9.6" rx="3.6" ry="5.6" fill="${c}"/>`
          + `<ellipse cx="-1.1" cy="7.6" rx="1" ry="1.8" fill="#fff" opacity=".6"/>`
          + '</g>';
        k++;
      }
    }
    box.innerHTML = `<svg xmlns="${ns}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice">`
      + '<defs><filter id="gGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4"/></filter></defs>'
      + wires + bulbs + '</svg>';
  }

  /* ── 6. Les 24 cases ────────────────────────────────────────────── */

  const STAR = 19; // la case mise en avant : plus grande, dorée, animée
  const SIZE = { 1: 'w', 12: 'w', 19: 'b', 24: 'b' };
  const VARIANT = { 1: 'b', 2: 'c', 3: 'b', 4: 'c', 5: 'c', 6: 'r', 7: 'c', 8: 'c', 9: 'b', 10: 'd', 11: 'c', 12: 'c',
    13: 'd', 14: 'r', 15: 'r', 16: 'r', 17: 'b', 18: 'b', 19: 'g', 20: 'b', 21: 'b', 22: 'd', 23: 'b', 24: 'd' };
  const ORN = ['sparkle', 'heartFill', 'flake', 'star', 'sparkle', 'flake', 'heartFill', 'star'];
  const ORDER = [7, 1, 15, 13, 6, 22, 3, 18, 10, 12, 4, 19, 9, 16, 2, 21, 5, 14, 20, 11, 24, 8, 17, 23];

  const grid = $('#grid');
  const doors = {};

  function buildGrid() {
    grid.innerHTML = '';
    ORDER.forEach((n, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `door v-${VARIANT[n]}${SIZE[n] ? ' door--' + SIZE[n] : ''}${n === 12 ? ' door--seal' : ''}${n === STAR ? ' door--star' : ''}`;
      b.style.gridArea = 'd' + n;
      b.style.setProperty('--i', i);
      b.dataset.n = n;
      const extra = n === 12
        ? `<span class="door__seal" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 21s-8-4.9-8-10.8A4.6 4.6 0 0 1 12 7.3a4.6 4.6 0 0 1 8 2.9C20 16.1 12 21 12 21z"/></svg></span>`
        : n === 24 ? `<span class="door__tree" aria-hidden="true">${icon('tree')}</span>`
        : n === STAR ? `<span class="door__bigheart" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 21s-8-4.9-8-10.8A4.6 4.6 0 0 1 12 7.3a4.6 4.6 0 0 1 8 2.9C20 16.1 12 21 12 21z"/></svg></span>`
          + '<span class="door__shine" aria-hidden="true"></span><span class="door__hearts" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' : '';
      b.innerHTML = `
        <span class="door__inside"><span class="door__glow"></span><span class="door__content"></span></span>
        <span class="door__leaf">
          <span class="door__face">
            ${extra}
            <span class="door__num">${n}</span>
            <span class="door__orn" aria-hidden="true">${icon(ORN[n % ORN.length])}</span>
            <span class="door__lock" aria-hidden="true">${icon('lock')}</span>
          </span>
          <span class="door__back"></span>
        </span>`;
      grid.appendChild(b);
      doors[n] = b;
    });
  }

  function insideHTML(n) {
    const s = get(n);
    const ph = photosOf(s)[0];
    if (ph) return `<img class="inside__photo" src="${esc(ph)}" alt="" loading="lazy" decoding="async" onerror="this.remove()"><span class="inside__num">${n}</span>`;
    return `<span class="inside__icon">${icon(typeOf(s).icon)}</span><span class="inside__num">${n}</span>`;
  }

  function updateDoor(n, staticOpen = true) {
    const b = doors[n];
    if (!b || b.classList.contains('is-opening')) return;
    const avail = isAvailable(n);
    const open = isOpened(n);
    b.classList.toggle('is-locked', !avail);
    b.classList.toggle('is-open', open);
    if (open && staticOpen) b.classList.add('is-static');
    b.classList.toggle('is-today', !open && n === T);
    b.classList.toggle('is-ready', avail && !open && n !== T);
    const lock = $('.door__lock', b);
    if (lock) lock.style.display = avail ? 'none' : '';

    let sp = $('.door__sparkles', b);
    if (b.classList.contains('is-today') && !sp) {
      sp = document.createElement('span');
      sp.className = 'door__sparkles';
      sp.innerHTML = '<i></i><i></i><i></i>';
      $('.door__face', b).appendChild(sp);
    } else if (!b.classList.contains('is-today') && sp) sp.remove();

    let dot = $('.door__dot', b);
    const needDot = avail && !open && n !== T && !PREVIEW;
    if (needDot && !dot) {
      dot = document.createElement('span');
      dot.className = 'door__dot';
      $('.door__face', b).appendChild(dot);
    } else if (!needDot && dot) dot.remove();

    const content = $('.door__content', b);
    if (open && !content.dataset.filled) { content.innerHTML = insideHTML(n); content.dataset.filled = '1'; }

    const when = `${weekday(n)} ${dayLabel(n)}`;
    b.setAttribute('aria-label', open ? `Case ${n}, ouverte : revoir la surprise`
      : avail ? `Case ${n} : l'ouvrir` : `Case ${n}, verrouillée jusqu'au ${when}`);
  }
  const updateDoors = () => { for (let n = 1; n <= 24; n++) updateDoor(n); };

  let busy = false;
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.door');
    if (!b) return;
    const n = +b.dataset.n;
    if (!isAvailable(n)) { lockedFeedback(n, b); return; }
    if (isOpened(n)) { openSheet(n); return; }
    openDoor(n);
  });

  function lockedFeedback(n, b) {
    b.classList.remove('is-shake');
    void b.offsetWidth;
    b.classList.add('is-shake');
    setTimeout(() => b.classList.remove('is-shake'), 600);
    vibrate([12, 40, 12]);
    const p = NICK ? `Patience, ${NICK}…` : 'Patience…';
    if (T === 0) toast(`${p} le calendrier commence le 1er décembre ✨`);
    else if (n === T + 1) toast(`${p} cette case s'ouvrira demain ✨`);
    else if (n > T) toast(`${p} la case ${n} s'ouvrira le ${weekday(n)} ${dayLabel(n)} ✨`);
    else toast('Cette case ne s\'ouvrait que le ' + dayLabel(n) + '…');
  }

  function openDoor(n) {
    if (busy) return;
    busy = true;
    const b = doors[n];
    state.opened[n] = Date.now();
    save();
    const content = $('.door__content', b);
    content.innerHTML = insideHTML(n);
    content.dataset.filled = '1';
    b.classList.remove('is-today', 'is-ready', 'is-static', 'is-open');
    $$('.door__sparkles, .door__dot', b).forEach((x) => x.remove());
    void b.offsetWidth;
    b.classList.add('is-opening');
    vibrate(18);
    const r = b.getBoundingClientRect();
    setTimeout(() => FX.burst(r.left + r.width / 2, r.top + r.height / 2, ambianceOf(n), n === STAR ? 1.7 : 1), RM ? 0 : 320);
    setTimeout(() => openSheet(n, { first: true }), RM ? 40 : 900);
    setTimeout(() => {
      b.classList.remove('is-opening');
      b.classList.add('is-open');
      busy = false;
      refresh(n);
    }, RM ? 60 : 1500);
  }

  /* ── 7. Fenêtre de surprise ─────────────────────────────────────── */

  const sheet = $('#sheet');
  const card = $('#card');
  const scroller = $('#cardScroll');
  let current = 0;
  let lastFocus = null;
  let closeTimer = 0;

  function openSheet(n, opts = {}) {
    clearTimeout(closeTimer);
    const wasOpen = !sheet.hidden && sheet.classList.contains('is-in');
    current = n;
    if (!wasOpen) {
      lastFocus = document.activeElement;
      sheet.hidden = false;
      document.documentElement.classList.add('is-locked');
      if (!history.state || !history.state.sheet) history.pushState({ sheet: 1 }, '');
    }
    if (n === 'bons') renderVouchers(); else renderCard(n, opts);
    if (!wasOpen) {
      void sheet.offsetWidth;
      sheet.classList.add('is-in');
      setTimeout(() => { const c = $('.card__close', card); if (c) c.focus({ preventScroll: true }); }, 80);
    }
    if (typeof n === 'number') {
      if (opts.first) celebrate(n);
      else if (!wasOpen && !RM) setTimeout(() => FX.hearts(8), 200);
    }
  }

  function closeSheet() {
    if (sheet.hidden) return;
    if (history.state && history.state.sheet) history.back();
    else doClose();
  }
  function doClose() {
    if (sheet.hidden) return;
    const was = current;
    sheet.classList.remove('is-in');
    document.documentElement.classList.remove('is-locked');
    closeTimer = setTimeout(() => { sheet.hidden = true; scroller.innerHTML = ''; }, 420);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    current = 0;
    if (was === 24 && hasFinale() && (SANDBOX || !state.finale)) setTimeout(showFinale, 450);
  }
  window.addEventListener('popstate', () => {
    if (finaleOpen()) hideFinale();
    else if (!sheet.hidden) doClose();
  });
  sheet.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeSheet(); });
  document.addEventListener('keydown', (e) => {
    if (sheet.hidden) return;
    if (e.key === 'Escape') closeSheet();
    if (e.key === 'Tab') {
      const f = $$('button, a[href], [tabindex]:not([tabindex="-1"])', card).filter((x) => !x.disabled && x.offsetParent);
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  function headHTML(n, s) {
    const t = typeOf(s);
    const amb = str(s.ambiance);
    return `<header class="card__head">
        <div class="card__deco" aria-hidden="true">${decoHTML(amb)}</div>
        <p class="card__wd">${weekday(n)}</p>
        <p class="card__num">${n}</p>
        <p class="card__month">décembre ${YEAR}</p>
        <span class="card__badge">${icon(t.icon)}${t.label}</span>
      </header>`;
  }

  function decoHTML(amb) {
    if (amb === 'voyage') {
      const lantern = '<svg class="deco-lantern CLS" viewBox="0 0 22 66" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M11 0v20"/><path d="M7 20h8l2 6v14l-2 6H7l-2-6V26z"/><path d="M5 26h12M5 40h12M11 46v6M8 52h6"/><ellipse class="flame" cx="11" cy="33" rx="2.4" ry="4" fill="#ffd98a" stroke="none" opacity=".9"/></svg>';
      return '<svg class="deco-arch" viewBox="0 0 170 196" fill="none" stroke="currentColor" stroke-width="1.2">'
        + '<path d="M28 196V112C10 92 6 64 20 40 34 16 60 6 85 6s51 10 65 34c14 24 10 52-8 72v84"/>'
        + '<path d="M38 196V114C22 96 19 70 31 48 43 27 64 18 85 18s42 9 54 30c12 22 9 48-7 66v82" opacity=".6"/>'
        + '</svg>' + lantern.replace('CLS', 'l') + lantern.replace('CLS', 'r');
    }
    if (amb === 'feerie') {
      return '<div class="deco-stars"></div>'
        + '<svg class="deco-arc" viewBox="0 0 230 120" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="1 5" stroke-linecap="round"><path d="M10 110C40 30 190 10 220 70"/></svg>'
        + '<span class="deco-twinkle" style="top:22px;left:18%"></span>'
        + '<span class="deco-twinkle" style="top:56px;right:14%;width:10px;height:10px;animation-delay:.8s"></span>'
        + '<span class="deco-twinkle" style="top:120px;left:10%;width:9px;height:9px;animation-delay:1.5s"></span>'
        + '<span class="deco-twinkle" style="top:30px;right:30%;width:8px;height:8px;animation-delay:2s"></span>';
    }
    if (amb === 'noel') return '<div class="deco-rays"></div>' + flakesHTML();
    if (amb === 'amour') {
      return '<svg class="deco-heart" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-8-4.9-8-10.8A4.6 4.6 0 0 1 12 7.3a4.6 4.6 0 0 1 8 2.9C20 16.1 12 21 12 21z"/></svg>'
        + '<div class="deco-rise"><i></i><i></i><i></i><i></i><i></i><i></i></div>'
        + '<span class="deco-twinkle" style="top:24px;left:16%"></span>'
        + '<span class="deco-twinkle" style="top:70px;right:13%;width:10px;height:10px;animation-delay:.9s"></span>';
    }
    return flakesHTML();
  }
  function flakesHTML() {
    const f = [[14, 18, 22], [82, 12, 16], [8, 120, 14], [88, 110, 26], [70, 60, 10], [24, 70, 10]];
    return '<div class="deco-flakes">' + f.map(([x, y, s]) =>
      `<svg viewBox="0 0 24 24" style="left:${x}%;top:${y}px;width:${s}px;height:${s}px" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">${ICONS.flake}</svg>`).join('') + '</div>';
  }

  function blocksHTML(n, s) {
    if (isEmpty(s)) {
      return `<div class="b-empty"><div class="b-empty__icon">${icon('gift')}</div>
        <p>Cette surprise est encore en train d'être emballée…</p>
        ${PREVIEW ? `<p class="hint">Case vide : complète le jour ${n} dans <b>surprises.js</b>.</p>` : ''}</div>`;
    }
    let h = '';
    const ph = photosOf(s);
    if (ph.length) {
      const caps = captionsOf(s);
      const rots = [-1.8, 1.5, -0.9, 2.1];
      const pol = (src, i) => `<figure class="polaroid" style="--rot:${rots[i % 4]}deg"><img src="${esc(src)}" alt="${esc(caps[i] || '')}" decoding="async" data-src="${esc(src)}">${caps[i] ? `<figcaption>${inline(caps[i])}</figcaption>` : ''}</figure>`;
      h += ph.length === 1 ? pol(ph[0], 0)
        : `<div class="gallery">${ph.map(pol).join('')}</div><p class="gallery__hint">Fais glisser les photos →</p>`;
    }
    if (str(s.texte)) h += `<div class="b-text">${paragraphs(s.texte)}</div>`;
    const items = listOf(s);
    if (items.length) {
      h += '<ol class="b-list">' + items.map((t, i) => `<li><span class="b-list__n">${i + 1}</span><span class="b-list__t">${inline(t)}</span></li>`).join('') + '</ol>';
    }
    const checks = checksOf(s);
    if (checks.length) {
      h += '<ul class="checks">' + checks.map((c, i) => {
        const k = n + '-' + i;
        const done = !!state.checks[k];
        return `<li><button type="button" class="check${done ? ' is-done' : ''}" data-check="${k}" aria-pressed="${done}"><span class="check__box">${icon('check')}</span><span class="check__label">${inline(c)}</span></button></li>`;
      }).join('') + '</ul>';
    }
    if (str(s.poeme)) h += `<div class="b-poem">${paragraphs(s.poeme)}</div>`;
    const bon = bonOf(s);
    if (bon) h += ticketHTML(n, bon);
    if (str(s.recuperer)) h += tagHTML(n, str(s.recuperer));
    const lien = lienOf(s);
    if (lien) h += `<a class="b-link" href="${esc(str(lien.url))}" target="_blank" rel="noopener">${icon('play')}<span>${inline(str(lien.texte) || 'Ouvrir')}</span></a>`;
    if (str(s.texteFin)) h += `<div class="b-text b-text--end">${paragraphs(s.texteFin)}</div>`;
    return h;
  }

  function titleHTML(s) {
    const t = str(s.titre);
    return (t ? `<h2 class="card__title">${inline(t)}</h2>` : '')
      + `<div class="card__divider" aria-hidden="true"><span></span><svg viewBox="0 0 24 24">${ICONS.heart.replace('<path', '<path fill="currentColor"')}</svg><span></span></div>`;
  }

  function signHTML(s) {
    const sig = str(s.signature) || str(C.signature);
    return sig && !isEmpty(s) ? `<p class="b-sign">${inline(sig)}</p>` : '';
  }

  function tagHTML(n, what) {
    const got = state.received[n];
    return `<div class="tag-wrap">
        <svg class="tag__string" viewBox="0 0 60 70" fill="none" aria-hidden="true"><path d="M38 66C30 52 6 52 8 34 10 16 34 22 30 8 28 2 22 1 18 3" stroke="#a8294c" stroke-width="1.8" stroke-linecap="round"/></svg>
        <div class="tag${got ? ' is-done' : ''}" data-tag="${n}">
          <span class="tag__kicker">${icon('gift')}À récupérer</span>
          <p class="tag__title">${inline(what)}</p>
          <button type="button" class="tag__btn">${got ? 'Annuler' : 'Je l\'ai récupéré ♥'}</button>
          <div class="tag__stamp" aria-hidden="true">Récupéré<small>${got ? fmtShort(got) : ''}</small></div>
        </div>
      </div>`;
  }

  function ticketHTML(n, bon) {
    const used = state.used[n];
    return `<div class="ticket${used ? ' is-used' : ''}" data-ticket="${n}">
        <div class="ticket__top"><span class="ticket__kicker">Bon pour</span><span class="ticket__no">N° ${String(n).padStart(2, '0')} / 24</span></div>
        <p class="ticket__title">${inline(str(bon.titre))}</p>
        ${str(bon.details) ? `<p class="ticket__details">${inline(str(bon.details))}</p>` : ''}
        <div class="ticket__bottom">
          <span class="ticket__valid">${str(bon.validite) ? inline(str(bon.validite)) : ''}</span>
          <button type="button" class="ticket__btn">${used ? 'Annuler' : 'Utiliser ce bon'}</button>
        </div>
        <div class="ticket__stamp" aria-hidden="true">Utilisé<small>${used ? fmtShort(used) : ''}</small></div>
      </div>`;
  }
  function fmtShort(ts) {
    const d = new Date(ts);
    return 'le ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }

  function navHTML(n) {
    const pool = PREVIEW ? Array.from({ length: 24 }, (_, i) => i + 1) : openedDays();
    const prev = pool.filter((k) => k < n).pop();
    const next = pool.find((k) => k > n);
    if (!prev && !next) return '';
    return `<nav class="card__nav" aria-label="Autres surprises">
        ${prev ? `<button type="button" data-go="${prev}">${icon('left')}${dayLabel(prev)}</button>` : '<span></span>'}
        ${next ? `<button type="button" data-go="${next}">${dayLabel(next)}${icon('right')}</button>` : '<span></span>'}
      </nav>`;
  }

  function renderCard(n, opts = {}) {
    const s = get(n);
    const amb = str(s.ambiance);
    const reveal = str(s.revelation);
    const pending = !!reveal && !state.revealed[n] && (reveal === 'sceau' || (reveal === 'grattage' && !!str(s.secret)));
    card.className = `card t-${str(s.type) || 'attention'}${amb ? ' amb-' + amb : ''}`;
    card.setAttribute('aria-label', `Surprise du ${dayLabel(n)}`);

    const main = titleHTML(s) + blocksHTML(n, s) + signHTML(s);
    let body;
    if (pending && reveal === 'sceau') {
      body = `<div class="envelope" data-envelope>
          <div class="envelope__body">
            <div class="envelope__pocket"></div>
            <div class="envelope__flap"></div>
            <p class="envelope__to">${NAME ? 'Pour ' + esc(NAME) : 'Pour toi'}</p>
            <p class="envelope__label">Confidentiel</p>
            <button type="button" class="seal" aria-label="Briser le sceau et ouvrir l'enveloppe">
              <span class="seal__half seal__half--l"></span><span class="seal__half seal__half--r"></span>
            </button>
          </div>
          <p class="envelope__hint">Touche le sceau pour l'ouvrir</p>
        </div>
        <div class="reveal-wrap" hidden>${main}</div>`;
    } else if (pending && reveal === 'grattage') {
      body = `<div class="scratch" data-scratch><p class="scratch__secret">${inline(str(s.secret))}</p><canvas aria-hidden="true"></canvas></div>
        <button type="button" class="scratch-skip" data-skip>Tout révéler d'un coup</button>
        <div class="reveal-wrap" hidden>${main}</div>`;
    } else if (reveal === 'grattage' && str(s.secret)) {
      body = `<div class="scratch is-done"><p class="scratch__secret">${inline(str(s.secret))}</p></div>` + main;
    } else {
      body = main;
    }

    scroller.innerHTML = headHTML(n, s) + `<div class="card__body">${body}</div>` + navHTML(n);
    scroller.scrollTop = 0;
    wireCard(n, opts);
  }

  function wireCard(n) {
    $$('img[data-src]', scroller).forEach((img) => {
      img.addEventListener('error', () => {
        const fig = img.closest('.polaroid');
        if (PREVIEW) {
          const d = document.createElement('div');
          d.className = 'photo-missing';
          d.innerHTML = `📷 Photo introuvable :<br><code>${esc(img.dataset.src)}</code><br>Vérifie le nom du fichier dans le dossier photos/.`;
          img.replaceWith(d);
        } else if (fig) fig.remove();
      }, { once: true });
    });

    const env = $('[data-envelope]', scroller);
    if (env) {
      $('.seal', env).addEventListener('click', () => {
        env.classList.add('is-open');
        vibrate(25);
        const r = $('.seal', env).getBoundingClientRect();
        FX.burst(r.left + r.width / 2, r.top + r.height / 2, '', 0.5);
        setTimeout(() => env.classList.add('is-gone'), 1150);
        setTimeout(() => {
          env.remove();
          unveil(n);
        }, 1600);
      });
    }

    const sc = $('[data-scratch]', scroller);
    if (sc) {
      const finish = setupScratch(sc, () => {
        const skip = $('[data-skip]', scroller);
        if (skip) skip.remove();
        unveil(n);
        if (!RM) { FX.fireworks(5, ambianceOf(n) || 'feerie'); FX.rain(ambianceOf(n) || 'feerie', 50); }
        vibrate([20, 60, 30]);
      });
      $('[data-skip]', scroller).addEventListener('click', finish);
    }
  }

  function unveil(n) {
    state.revealed[n] = Date.now();
    save();
    const w = $('.reveal-wrap', scroller);
    if (w) w.hidden = false;
  }

  scroller.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]');
    if (go) { swapTo(+go.dataset.go); return; }
    const ck = e.target.closest('[data-check]');
    if (ck) {
      const k = ck.dataset.check;
      state.checks[k] = !state.checks[k];
      if (!state.checks[k]) delete state.checks[k];
      save();
      ck.classList.toggle('is-done', !!state.checks[k]);
      ck.setAttribute('aria-pressed', !!state.checks[k]);
      if (state.checks[k]) vibrate(10);
      return;
    }
    const tb = e.target.closest('.ticket__btn');
    if (tb) { onTicket(tb); return; }
    const gb = e.target.closest('.tag__btn');
    if (gb) { onTag(gb); return; }
    const vb = e.target.closest('[data-open]');
    if (vb) { swapTo(+vb.dataset.open); }
  });

  function swapTo(n) {
    if (!PREVIEW && !isOpened(n)) return;
    if (PREVIEW && !isOpened(n)) { state.opened[n] = Date.now(); refresh(n); }
    card.classList.add('is-swap');
    setTimeout(() => {
      current = n;
      renderCard(n);
      card.classList.remove('is-swap');
    }, 200);
  }

  function onTicket(btn) {
    const t = btn.closest('.ticket');
    const n = +t.dataset.ticket;
    if (!btn.classList.contains('is-confirm')) {
      btn.classList.add('is-confirm');
      btn.dataset.label = btn.textContent;
      btn.textContent = state.used[n] ? 'Vraiment l\'annuler ?' : 'On l\'utilise ? Touche encore';
      clearTimeout(btn._t);
      btn._t = setTimeout(() => { btn.classList.remove('is-confirm'); btn.textContent = btn.dataset.label; }, 3500);
      return;
    }
    clearTimeout(btn._t);
    btn.classList.remove('is-confirm');
    if (state.used[n]) {
      delete state.used[n];
      t.classList.remove('is-used');
      btn.textContent = 'Utiliser ce bon';
    } else {
      state.used[n] = Date.now();
      $('.ticket__stamp small', t).textContent = fmtShort(state.used[n]);
      t.classList.add('is-used');
      btn.textContent = 'Annuler';
      vibrate([15, 50, 15]);
      const r = t.getBoundingClientRect();
      FX.burst(r.right - 60, r.top + r.height / 2, '', 0.45);
    }
    save();
    renderVouchersButton();
  }

  function onTag(btn) {
    const t = btn.closest('.tag');
    const n = +t.dataset.tag;
    if (state.received[n] && !btn.classList.contains('is-confirm')) {
      btn.classList.add('is-confirm');
      btn.dataset.label = btn.textContent;
      btn.textContent = 'Vraiment l\'annuler ?';
      clearTimeout(btn._t);
      btn._t = setTimeout(() => { btn.classList.remove('is-confirm'); btn.textContent = btn.dataset.label; }, 3500);
      return;
    }
    clearTimeout(btn._t);
    btn.classList.remove('is-confirm');
    if (state.received[n]) {
      delete state.received[n];
      t.classList.remove('is-done');
      btn.textContent = 'Je l\'ai récupéré ♥';
    } else {
      state.received[n] = Date.now();
      $('.tag__stamp small', t).textContent = fmtShort(state.received[n]);
      t.classList.add('is-done');
      btn.textContent = 'Annuler';
      vibrate([15, 50, 15]);
      const r = t.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, 'amour', 0.5);
    }
    save();
  }

  /* Mes bons cadeaux */
  function voucherDays() {
    return Array.from({ length: 24 }, (_, i) => i + 1).filter((n) => bonOf(get(n)) && (PREVIEW || isOpened(n)));
  }
  function renderVouchersButton() {
    const btn = $('#vouchersBtn');
    const list = voucherDays();
    btn.hidden = !list.length;
    if (!list.length) return;
    const left = list.filter((n) => !state.used[n]).length;
    btn.innerHTML = `${icon('ticket')}<span>Mes bons cadeaux · ${left}/${list.length}</span>`;
  }
  $('#vouchersBtn').addEventListener('click', () => openSheet('bons'));

  function renderVouchers() {
    card.className = 'card t-bon';
    card.setAttribute('aria-label', 'Mes bons cadeaux');
    const list = voucherDays();
    const rows = list.map((n) => {
      const b = bonOf(get(n));
      const used = state.used[n];
      return `<button type="button" class="check${used ? ' is-done' : ''}" data-open="${n}">
          <span class="check__box">${icon('check')}</span>
          <span class="check__label">${inline(str(b.titre))}<br><small style="font-family:var(--sans);font-weight:400;font-size:12px;letter-spacing:.06em;color:var(--ink-soft)">${dayLabel(n)} · ${used ? 'utilisé ' + fmtShort(used) : 'à utiliser'}</small></span>
        </button>`;
    }).join('');
    scroller.innerHTML = `<header class="card__head">
        <div class="card__deco" aria-hidden="true">${flakesHTML()}</div>
        <p class="card__wd">À utiliser ensemble</p>
        <p class="card__num" style="font-family:var(--script);font-weight:400;font-size:58px;line-height:1.2">Mes bons</p>
        <span class="card__badge">${icon('ticket')}${list.length} bon${list.length > 1 ? 's' : ''} cadeau${list.length > 1 ? 'x' : ''}</span>
      </header>
      <div class="card__body"><div class="checks">${rows}</div>
      <p class="b-empty" style="font-size:16px;padding-top:0">Touche un bon pour le revoir… et le montrer quand tu veux l'utiliser.</p></div>`;
    scroller.scrollTop = 0;
  }

  /* ── 8. Statut du jour et compte à rebours ──────────────────────── */

  const statusBox = $('#status');
  let cdEl = null;

  function renderStatus() {
    cdEl = null;
    const nick = NICK ? ', ' + NICK : '';
    const allOpen = openedDays().length === 24;
    let sub = '';
    let main = '';
    let btn = '';
    const missed = [];
    for (let n = 1; n < Math.min(T, 25); n++) if (isAvailable(n) && !isOpened(n)) missed.push(n);

    if (T === 0) {
      const days = Math.ceil((new Date(YEAR, 11, 1) - now()) / 864e5);
      sub = 'Bientôt';
      main = `Rendez-vous le 1er décembre · encore ${days} jour${days > 1 ? 's' : ''}`;
    } else if (T <= 24) {
      if (!isOpened(T)) {
        sub = `${cap(weekday(T))} ${dayLabel(T)}`;
        main = `Ta surprise du jour t'attend${nick} ✨`;
        btn = `<button type="button" class="status__btn" data-today="${T}">Ouvrir ${icon('sparkle')}</button>`;
      } else if (missed.length) {
        sub = 'Tu as oublié une case ?';
        main = `${missed.length} surprise${missed.length > 1 ? 's' : ''} à rattraper`;
        btn = `<button type="button" class="status__btn" data-today="${missed[0]}">Ouvrir ${icon('sparkle')}</button>`;
      } else if (T < 24) {
        sub = 'Case du jour ouverte';
        main = 'Prochaine surprise dans <span class="status__cd" data-cd></span>';
      } else {
        sub = `${cap(weekday(24))} 24 décembre`;
        main = `Joyeux Noël${nick} ❤️`;
      }
      if (!isOpened(T) && missed.length) sub += ` · ${missed.length} à rattraper`;
    } else {
      sub = 'Noël est passé par ici';
      main = allOpen ? 'Toutes les surprises sont ouvertes ❤️' : `Encore ${24 - openedDays().length} surprise${24 - openedDays().length > 1 ? 's' : ''} à découvrir`;
      if (!allOpen) btn = `<button type="button" class="status__btn" data-today="${missed[0] || 1}">Ouvrir ${icon('sparkle')}</button>`;
    }
    statusBox.className = 'status reveal' + (btn ? '' : ' status--center');
    statusBox.innerHTML = `<span class="status__txt"><span class="status__sub">${sub}</span><span class="status__main">${main}</span></span>${btn}`;
    cdEl = $('[data-cd]', statusBox);
    tick();
  }
  statusBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-today]');
    if (!b) return;
    const n = +b.dataset.today;
    const d = doors[n];
    const r = d.getBoundingClientRect();
    const visible = r.top > 60 && r.bottom < window.innerHeight - 20;
    if (!visible) d.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => { if (isOpened(n)) openSheet(n); else openDoor(n); }, visible ? 0 : 650);
  });

  function tick() {
    const t = todayIndex();
    if (t !== T) {
      T = t;
      updateDoors();
      renderStatus();
      if (T >= 1 && T <= 24) toast(`Une nouvelle case vient de s'ouvrir ✨`);
      return;
    }
    if (cdEl) {
      const d = now();
      const ms = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d;
      const h = Math.floor(ms / 36e5);
      const m = Math.floor((ms % 36e5) / 6e4);
      const s = Math.floor((ms % 6e4) / 1e3);
      cdEl.textContent = `${h} h ${String(m).padStart(2, '0')} min ${String(s).padStart(2, '0')} s`;
    }
  }

  /* ── 9. Le sapin : une boule s'allume à chaque case ouverte ─────── */

  const tree = $('#tree');
  const baubles = {};
  function buildTree() {
    const swags = [
      { y: 64, hw: 15, n: 3, sag: 6 },
      { y: 100, hw: 28, n: 5, sag: 8 },
      { y: 140, hw: 38, n: 7, sag: 9 },
      { y: 166, hw: 54, n: 9, sag: 7 },
    ];
    const cols = ['#f4d996', '#eaa3b5', '#fff3dc', '#c43a5e', '#e2b65c', '#f6cdd7'];
    let day = 1;
    let swagPaths = '';
    let balls = '';
    swags.forEach((w) => {
      swagPaths += `<path class="swag" d="M${100 - w.hw - 4} ${w.y - 1} Q100 ${w.y + w.sag * 2} ${100 + w.hw + 4} ${w.y - 1}"/>`;
      for (let i = 0; i < w.n; i++) {
        const t = w.n === 1 ? 0 : -1 + (2 * i) / (w.n - 1);
        const x = 100 + t * w.hw;
        const y = w.y + w.sag * (1 - t * t) + 3;
        const c = cols[(day * 5) % cols.length];
        balls += `<g class="bauble" data-day="${day}" style="--c:${c};--dl:${(-(day * 0.37) % 3).toFixed(2)}s">`
          + `<circle class="halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.5" fill="${c}" filter="url(#tGlow)"/>`
          + `<circle class="ball" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${day === 24 ? 5 : 4.2}"/>`
          + '</g>';
        day++;
      }
    });
    const star = 'M100 9l3.6 7.6 8.3.9-6.2 5.6 1.8 8.2L100 27.1l-7.5 4.2 1.8-8.2-6.2-5.6 8.3-.9z';
    let rays = '';
    for (let i = 0; i < 12; i++) rays += `<path d="M100 22L${(100 + Math.cos((i * Math.PI) / 6) * 26).toFixed(1)} ${(22 + Math.sin((i * Math.PI) / 6) * 26).toFixed(1)}" stroke="#f4d996" stroke-width="${i % 2 ? 0.5 : 1}"/>`;
    tree.innerHTML = `
      <defs>
        <linearGradient id="treeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a0f24" stop-opacity=".55"/><stop offset="1" stop-color="#22050d" stop-opacity=".75"/></linearGradient>
        <radialGradient id="starFill"><stop offset="0" stop-color="#fff6d6"/><stop offset="1" stop-color="#e2b65c"/></radialGradient>
        <filter id="tGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.6"/></filter>
      </defs>
      <ellipse class="ground" cx="100" cy="200" rx="86" ry="9"/>
      <g class="rays">${rays}</g>
      <path class="tier" d="M100 84 L28 182 Q100 166 172 182 Z"/>
      <path class="tier" d="M100 50 L48 130 Q100 116 152 130 Z"/>
      <path class="tier" d="M100 24 L64 82 Q100 72 136 82 Z"/>
      <rect class="trunk" x="92" y="180" width="16" height="17" rx="1.5"/>
      <g class="gift"><rect x="56" y="186" width="20" height="14" rx="1.5" fill="#8c1d3d"/><path d="M66 186v14M56 192h20" stroke="#f4d996"/></g>
      <g class="gift"><rect x="124" y="183" width="16" height="17" rx="1.5" fill="#f3e4cc"/><path d="M132 183v17M124 190h16" stroke="#c96d88"/></g>
      ${swagPaths}${balls}
      <path class="star" d="${star}"/>`;
    $$('.bauble', tree).forEach((g) => { baubles[+g.dataset.day] = g; });
    tree.addEventListener('click', (e) => {
      const g = e.target.closest('.bauble.is-lit');
      if (g) openSheet(+g.dataset.day);
    });
  }
  function updateTree(fresh) {
    const count = openedDays().length;
    for (let n = 1; n <= 24; n++) {
      const g = baubles[n];
      if (!g) continue;
      const lit = isOpened(n);
      g.classList.toggle('is-lit', lit);
      if (fresh === n && lit) { g.classList.remove('is-new'); void g.getBoundingClientRect(); g.classList.add('is-new'); }
    }
    tree.classList.toggle('is-complete', count === 24);
    $('#treeCaption').innerHTML = count === 24
      ? 'Toutes les boules brillent. L\'étoile aussi.<b>24 / 24</b>'
      : `Chaque case ouverte allume une boule de notre sapin.<b>${count} / 24</b>`;
  }

  /* ── 10. Dernier mot ────────────────────────────────────────────── */

  function renderFinal() {
    const f = C.messageFinal || {};
    const box = $('#final');
    const show = (str(f.texte) || str(f.titre)) && (PREVIEW || isOpened(24));
    box.hidden = !show;
    if (!show) return;
    box.innerHTML = `<div class="final__card">
        ${str(f.titre) ? `<h2 class="final__title">${inline(str(f.titre))}</h2>` : ''}
        ${str(f.texte) ? `<div class="b-text">${paragraphs(f.texte)}</div>` : ''}
        ${str(C.signature) ? `<p class="b-sign">${inline(str(C.signature))}</p>` : ''}
        <button type="button" class="pill-btn pill-btn--ink" data-finale>${icon('sparkle')}Revoir l'écran de Noël</button>
      </div>`;
  }
  $('#final').addEventListener('click', (e) => { if (e.target.closest('[data-finale]')) showFinale(); });

  /* Écran final, après la 24e case */
  const finale = document.createElement('div');
  finale.className = 'finale';
  finale.hidden = true;
  finale.setAttribute('role', 'dialog');
  finale.setAttribute('aria-modal', 'true');
  document.body.appendChild(finale);
  let finaleT = 0;
  let finaleAt = 0;
  const hasFinale = () => !!(str((C.messageFinal || {}).titre) || str((C.messageFinal || {}).texte));
  const finaleOpen = () => !finale.hidden;
  const emojiSafe = (html) => html.replace(/(\p{Extended_Pictographic}\uFE0F?)/gu, '<span class="emoji">$1</span>');

  function showFinale() {
    if (!hasFinale() || finaleOpen()) return;
    const f = C.messageFinal || {};
    finale.setAttribute('aria-label', str(f.titre) || 'Joyeux Noël');
    finale.innerHTML = `<div class="finale__rays" aria-hidden="true"></div>
      <div class="finale__inner">
        <p class="finale__kicker">${cap(weekday(24))} 24 décembre ${YEAR}</p>
        ${str(f.titre) ? `<h2 class="finale__title">${emojiSafe(inline(str(f.titre)))}</h2>` : ''}
        ${str(f.texte) ? `<div class="finale__text">${paragraphs(f.texte)}</div>` : ''}
        <button type="button" class="finale__btn">Revenir au calendrier</button>
      </div>`;
    finale.hidden = false;
    finaleAt = Date.now();
    document.documentElement.classList.add('is-locked');
    if (!history.state || !history.state.finale) history.pushState({ finale: 1 }, '');
    void finale.offsetWidth;
    finale.classList.add('is-in');
    setTimeout(() => { const b = $('.finale__btn', finale); if (b) b.focus({ preventScroll: true }); }, 100);
    vibrate([30, 80, 30, 80, 60]);
    if (!RM) {
      FX.fireworks(7, 'noel');
      FX.rain('noel', 110);
      FX.hearts(14);
      FX.snowfall(40);
      clearTimeout(finaleT);
      finaleT = setTimeout(() => { if (finaleOpen()) { FX.fireworks(6, 'noel'); FX.rain('noel', 60); } }, 2800);
    }
    if (!state.finale) { state.finale = Date.now(); save(); }
  }
  function closeFinale() {
    if (!finaleOpen()) return;
    if (history.state && history.state.finale) history.back();
    else hideFinale();
  }
  function hideFinale() {
    clearTimeout(finaleT);
    finale.classList.remove('is-in');
    document.documentElement.classList.remove('is-locked');
    setTimeout(() => { finale.hidden = true; finale.innerHTML = ''; }, 700);
    renderFinal();
  }
  finale.addEventListener('click', () => { if (Date.now() - finaleAt > 1200) closeFinale(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && finaleOpen()) closeFinale(); });

  function refresh(fresh) {
    updateDoors();
    renderStatus();
    updateTree(fresh);
    renderVouchersButton();
    renderFinal();
  }

  /* ── 11. Toast ──────────────────────────────────────────────────── */

  const toastEl = $('#toast');
  let toastT = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-in');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-in'), 2800);
  }

  /* ── 12. Neige de fond ──────────────────────────────────────────── */

  function snow() {
    const cv = $('#snow');
    const ctx = cv.getContext('2d');
    let W = 0;
    let H = 0;
    let flakes = [];
    let raf = 0;
    let last = 0;
    const mk = (init) => {
      const r = Math.random() ** 2 * 2.3 + 0.6;
      return { x: Math.random() * W, y: init ? Math.random() * H : -8, r, vy: 0.22 + r * 0.26, ph: Math.random() * 6.28, sw: 0.3 + Math.random() * 0.7, a: 0.3 + Math.random() * 0.5 };
    };
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(120, Math.round((W * H) / 6500));
      while (flakes.length < n) flakes.push(mk(true));
      flakes.length = n;
      if (RM) draw();
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fff6ee';
      for (const f of flakes) {
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fill();
      }
    }
    function frame(t) {
      const dt = last ? Math.min(3, (t - last) / 16.67) : 1;
      last = t;
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.ph += 0.012 * dt;
        f.x += Math.sin(f.ph) * f.sw * 0.35 * dt;
        if (f.y > H + 8 || f.x < -10 || f.x > W + 10) Object.assign(f, mk(false));
      }
      draw();
      raf = requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener('resize', resize);
    if (RM) return;
    raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
    });
  }

  /* ── 13. Effets : cœurs, confettis, étincelles, feu d'artifice ──── */

  const FX = (() => {
    const cv = $('#fx');
    const ctx = cv.getContext('2d');
    let W = 0;
    let H = 0;
    let parts = [];
    let raf = 0;
    let last = 0;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const PAL = {
      '': ['#e2b65c', '#f4d996', '#eaa3b5', '#f6cdd7', '#fbf3e6', '#a8294c', '#c96d88'],
      voyage: ['#e8a44a', '#f4d996', '#d9673b', '#f1c27d', '#fbf3e6', '#b5462a', '#eaa3b5'],
      feerie: ['#f4d996', '#f6cdd7', '#b9c4ff', '#ffffff', '#e2b65c', '#d6b8ff'],
      noel: ['#e2b65c', '#f4d996', '#fbf3e6', '#c43a5e', '#eaa3b5'],
      amour: ['#f4d996', '#e2b65c', '#eaa3b5', '#f6cdd7', '#fff3dc', '#c43a5e', '#ffffff'],
    };
    const HEARTS = ['#e05a7d', '#eaa3b5', '#c43a5e', '#f6cdd7', '#e2b65c'];
    const pal = (a) => PAL[a] || PAL[''];
    const pick = (a) => a[(Math.random() * a.length) | 0];
    const R = (a, b) => a + Math.random() * (b - a);

    function add(p) {
      parts.push(Object.assign({ age: 0, rot: 0, vr: 0, ph: R(0, 6.28), drag: 0.98, g: 0, fade: true, sway: 0 }, p));
      if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
    }
    function loop(t) {
      const dt = last ? Math.min(3, (t - last) / 16.67) : 1;
      last = t;
      ctx.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age < 0) continue;
        if (p.age >= p.life) { parts.splice(i, 1); continue; }
        const dr = Math.pow(p.drag, dt);
        p.vx *= dr;
        p.vy = p.vy * dr + p.g * dt;
        p.x += p.vx * dt + (p.sway ? Math.sin(p.ph) * p.sway * dt : 0);
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.ph += 0.1 * dt;
        if (p.kind === 'rocket') {
          if (p.vy > -1.4) { explode(p); parts.splice(i, 1); continue; }
          if (Math.random() < 0.7) add({ kind: 'dot', x: p.x, y: p.y + 4, vx: R(-0.3, 0.3), vy: R(0.2, 0.8), s: R(0.8, 1.5), c: p.c, life: R(14, 24) });
        }
        draw(p);
      }
      ctx.globalAlpha = 1;
      if (parts.length) raf = requestAnimationFrame(loop);
      else { raf = 0; ctx.clearRect(0, 0, W, H); }
    }
    function heartPath() {
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(-10, -1, -5, -10, 0, -4);
      ctx.bezierCurveTo(5, -10, 10, -1, 0, 6);
      ctx.closePath();
    }
    function star4(s) {
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(0, 0, s, 0);
      ctx.quadraticCurveTo(0, 0, 0, s);
      ctx.quadraticCurveTo(0, 0, -s, 0);
      ctx.quadraticCurveTo(0, 0, 0, -s);
      ctx.closePath();
    }
    function draw(p) {
      const k = p.age / p.life;
      let a = p.fade ? Math.min(1, (1 - k) * 2.4) : 1;
      if (p.kind === 'spark') a *= 0.5 + 0.5 * Math.sin(p.ph * 2.2);
      if (p.kind === 'heart' && p.age < 8) a *= p.age / 8;
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.fillStyle = p.c;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      switch (p.kind) {
        case 'heart': ctx.scale(p.s / 16, p.s / 16); heartPath(); ctx.fill(); break;
        case 'confetti': ctx.scale(1, Math.cos(p.ph * 1.6)); ctx.fillRect(-p.s / 2, -p.s / 4.5, p.s, p.s / 2.2); break;
        case 'spark': star4(p.s); ctx.fill(); break;
        case 'flake': ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.283); ctx.fill(); break;
        case 'dot': case 'rocket': ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.283); ctx.fill(); break;
        default: break;
      }
      ctx.restore();
    }
    function explode(p) {
      const n = 44;
      const c2 = pick(p.pal);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + R(-0.05, 0.05);
        const v = R(2.4, 4.6);
        add({ kind: 'dot', x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.045, drag: 0.955, s: R(1.2, 2.2), c: i % 3 ? p.c : c2, life: R(60, 90) });
      }
      for (let i = 0; i < 10; i++) {
        const a = R(0, 6.28);
        const v = R(0.5, 2.2);
        add({ kind: 'spark', x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.02, drag: 0.96, s: R(2.5, 4.5), c: '#fff8e0', life: R(50, 80) });
      }
    }

    return {
      burst(x, y, amb = '', scale = 1) {
        if (RM) return;
        const P = pal(amb);
        const m = (n) => Math.round(n * scale);
        for (let i = 0; i < m(36); i++) {
          const a = R(0, Math.PI * 2);
          const v = R(3, 9);
          add({ kind: 'confetti', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, g: 0.2, drag: 0.955, s: R(6, 11), rot: R(0, 6), vr: R(-0.18, 0.18), c: pick(P), life: R(70, 110), sway: 0.25 });
        }
        for (let i = 0; i < m(16); i++) {
          const a = R(-Math.PI * 0.92, -Math.PI * 0.08);
          const v = R(1.8, 5.5);
          add({ kind: 'heart', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: -0.035, drag: 0.955, s: R(10, 20), rot: R(-0.4, 0.4), vr: R(-0.015, 0.015), c: pick(HEARTS), life: R(85, 130), sway: 0.35 });
        }
        for (let i = 0; i < m(14); i++) {
          const a = R(0, Math.PI * 2);
          const v = R(1, 5);
          add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.02, drag: 0.94, s: R(3, 7), c: '#fff3cf', life: R(40, 75) });
        }
        for (let i = 0; i < m(12); i++) {
          const a = R(0, Math.PI * 2);
          const v = R(0.6, 3);
          add({ kind: 'flake', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: 0.03, drag: 0.97, s: R(1.4, 3), c: '#ffffff', life: R(90, 140), sway: 0.4 });
        }
      },
      rain(amb = '', n = 60) {
        if (RM) return;
        const P = pal(amb);
        for (let i = 0; i < n; i++) {
          add({ kind: 'confetti', x: R(0, W), y: R(-60, -10), vx: R(-0.6, 0.6), vy: R(1.6, 3.2), g: 0.012, drag: 0.995, s: R(6, 11), rot: R(0, 6), vr: R(-0.12, 0.12), c: pick(P), life: R(160, 240), age: -R(0, 70), sway: 0.6 });
        }
      },
      cannons(amb = 'amour', n = 70) {
        if (RM) return;
        const P = pal(amb);
        [[0, -1], [W, 1]].forEach(([x0, dir]) => {
          for (let i = 0; i < n; i++) {
            const a = dir < 0 ? R(-1.38, -0.78) : R(-2.36, -1.76);
            const v = R(10, 19);
            const heart = i % 6 === 0;
            add({ kind: heart ? 'heart' : 'confetti', x: x0, y: H + 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.17, drag: 0.968,
              s: heart ? R(12, 20) : R(7, 12), rot: R(0, 6), vr: R(-0.2, 0.2), c: heart ? pick(HEARTS) : pick(P), life: R(120, 170), age: -R(0, 10), sway: 0.3 });
          }
        });
      },
      hearts(n = 12) {
        if (RM) return;
        for (let i = 0; i < n; i++) {
          add({ kind: 'heart', x: R(W * 0.1, W * 0.9), y: H + R(10, 40), vx: R(-0.3, 0.3), vy: R(-2.6, -1.4), g: -0.005, drag: 0.998, s: R(10, 22), rot: R(-0.3, 0.3), vr: R(-0.01, 0.01), c: pick(HEARTS), life: R(150, 230), age: -R(0, 60), sway: 0.5 });
        }
      },
      snowfall(n = 30) {
        if (RM) return;
        for (let i = 0; i < n; i++) {
          add({ kind: 'flake', x: R(0, W), y: R(-40, -5), vx: R(-0.3, 0.3), vy: R(0.8, 1.8), g: 0, drag: 1, s: R(1.6, 3.4), c: '#ffffff', life: R(200, 320), age: -R(0, 90), sway: 0.5 });
        }
      },
      fireworks(n = 5, amb = 'feerie') {
        if (RM) return;
        const P = pal(amb);
        for (let i = 0; i < n; i++) {
          const h = R(0.42, 0.68) * H;
          const g = 0.16;
          add({ kind: 'rocket', x: R(W * 0.15, W * 0.85), y: H + 10, vx: R(-0.6, 0.6), vy: -Math.sqrt(2 * g * h), g, drag: 1, s: 1.8, c: pick(P), pal: P, life: 400, fade: false, age: -i * R(14, 26) });
        }
      },
    };
  })();

  function celebrate(n) {
    if (RM) return;
    const amb = ambianceOf(n);
    const reveal = str(get(n).revelation);
    setTimeout(() => {
      if (amb === 'feerie') { if (reveal !== 'grattage') FX.fireworks(6, 'feerie'); FX.rain('feerie', 40); }
      else if (amb === 'noel') { FX.fireworks(4, 'noel'); FX.rain('noel', 70); FX.snowfall(40); }
      else if (amb === 'voyage') { FX.rain('voyage', 55); FX.hearts(8); }
      else if (amb === 'amour') {
        FX.cannons('amour', 75);
        FX.hearts(18);
        setTimeout(() => { FX.rain('amour', 70); FX.cannons('amour', 40); }, 900);
      }
      else { FX.rain('', 55); FX.hearts(12); FX.snowfall(24); }
    }, 250);
  }

  /* ── 14. Ticket à gratter ───────────────────────────────────────── */

  function setupScratch(wrap, onDone) {
    const cv = $('canvas', wrap);
    const ctx = cv.getContext('2d');
    let done = false;
    let drawing = false;
    let lastP = null;
    let moves = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;

    function paint() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.offsetWidth;
      h = wrap.offsetHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#c99a45');
      g.addColorStop(0.3, '#f6dea0');
      g.addColorStop(0.5, '#d4a755');
      g.addColorStop(0.72, '#f3d690');
      g.addColorStop(1, '#b4852f');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 90; i++) {
        ctx.globalAlpha = Math.random() * 0.35;
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 1.4 + 0.3, 0, 6.283);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(110, 21, 48, .35)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      ctx.strokeRect(9.5, 9.5, w - 19, h - 19);
      ctx.setLineDash([]);
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(82, 14, 32, .88)';
      ctx.font = `400 ${Math.round(Math.min(46, w / 7))}px "Great Vibes", cursive`;
      ctx.fillText('Gratte-moi', w / 2, h / 2 + 4);
      ctx.font = '500 11px "Jost", sans-serif';
      ctx.fillStyle = 'rgba(82, 14, 32, .7)';
      ctx.fillText('A V E C   L E   B O U T   D U   D O I G T', w / 2, h / 2 + 30);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = '#000';
      ctx.fillStyle = '#000';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(34, w / 9);
    }
    const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    requestAnimationFrame(() => paint());
    ready.then(() => { if (!done && !moves) paint(); });

    const pos = (e) => {
      const b = cv.getBoundingClientRect();
      const k = b.width ? w / b.width : 1;
      return { x: (e.clientX - b.left) * k, y: (e.clientY - b.top) * k };
    };
    cv.addEventListener('pointerdown', (e) => {
      if (done) return;
      drawing = true;
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
      lastP = pos(e);
      ctx.beginPath();
      ctx.arc(lastP.x, lastP.y, ctx.lineWidth / 2, 0, 6.283);
      ctx.fill();
      moves++;
    });
    cv.addEventListener('pointermove', (e) => {
      if (!drawing || done) return;
      const p = pos(e);
      ctx.beginPath();
      ctx.moveTo(lastP.x, lastP.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      lastP = p;
      if (++moves % 10 === 0) { check(); if (moves % 30 === 0) vibrate(4); }
    });
    const end = () => { drawing = false; check(); };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);

    function check() {
      if (done || !cv.width) return;
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let clear = 0;
      let total = 0;
      for (let i = 3; i < d.length; i += 4 * 24) { total++; if (d[i] < 50) clear++; }
      if (total && clear / total > 0.48) finish();
    }
    function finish() {
      if (done) return;
      done = true;
      cv.classList.add('is-gone');
      setTimeout(() => cv.remove(), 800);
      onDone();
    }
    return finish;
  }

  /* ── 15. Hors connexion : mise en cache (sur un vrai site seulement) ── */

  function offline() {
    if (!HTTP) return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => { /* rien */ });
    }
    if ('caches' in window) {
      const urls = [];
      LIST.forEach((s) => { if (s) photosOf(s).forEach((p) => urls.push(p)); });
      if (!urls.length) return;
      setTimeout(() => {
        caches.open(CACHE).then((c) => Promise.all(urls.map((u) => c.match(u).then((hit) => hit || c.add(u)).catch(() => null))))
          .catch(() => { /* rien */ });
      }, 4000);
    }
  }

  /* ── 16. Erreur dans surprises.js ───────────────────────────────── */

  function showConfigError() {
    const errs = (window.__erreurs || []).filter((e) => e && e.filename && /surprises\.js/.test(e.filename));
    const e = errs[0];
    const box = document.createElement('div');
    box.className = 'config-error';
    if (!e) {
      box.innerHTML = '<h2>Il manque un fichier</h2>'
        + '<p>Le fichier <b>surprises.js</b> est introuvable : vérifie qu\'il est bien dans le même dossier que index.html, puis remets le dossier en ligne.</p>';
      document.querySelector('main').replaceWith(box);
      const s0 = document.getElementById('status');
      if (s0) s0.remove();
      return;
    }
    box.innerHTML = '<h2>Oups, une petite erreur</h2>'
      + '<p>Le fichier <b>surprises.js</b> contient une faute de frappe, donc le calendrier ne peut pas s\'afficher.</p>'
      + (e ? `<code>Ligne ${e.lineno} : ${String(e.message).replace(/[<>&]/g, '')}</code>` : '')
      + '<p>Regarde juste avant cette ligne : une virgule oubliée en fin de ligne, un guillemet " ou un accent grave ` non refermé, ou une accolade { } en trop ou en moins.</p>';
    document.querySelector('main').replaceWith(box);
    const st = document.getElementById('status');
    if (st) st.remove();
  }

  /* ── 17. C'est parti ────────────────────────────────────────────── */

  buildGarland();
  buildGrid();
  buildTree();
  refresh();
  snow();
  offline();
  setInterval(tick, 1000);

  let rz = 0;
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return; // la barre d'adresse du téléphone qui bouge : rien à refaire
    lastW = window.innerWidth;
    clearTimeout(rz);
    rz = setTimeout(buildGarland, 200);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  if (params.has('reset')) toast('Progression effacée sur cet appareil');
})();
