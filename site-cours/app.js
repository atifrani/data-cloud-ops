/* Site interactif des cours : routage, étapes, progression, quiz, recherche, laboratoire. */
{
const D = window.COURS_DATA;
const app = document.getElementById('app');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Mémoire locale (progression, réponses) ---------- */
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('cours:' + k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cours:' + k, JSON.stringify(v)); } catch (e) {} }
};
const progress = store.get('progress', {});   // { "devops-git/3.GIT": { "4": 1 } }
const answers = store.get('answers', {});     // { id: "B" }
const ticks = store.get('ticks', {});         // { id: 1 }
let mode = store.get('mode', 'etapes');
const save = () => { store.set('progress', progress); store.set('answers', answers); store.set('ticks', ticks); };

const SAISON_VAR = { 1: 'var(--caramel)', 2: 'var(--glacier)', 3: 'var(--cloud)', 4: 'var(--ml)' };
const coursById = Object.fromEntries(D.cours.map(c => [c.id, c]));
const pageBySlug = {};
for (const [k, p] of Object.entries(D.pages)) pageBySlug[p.cours + '--' + p.slug] = k;

/* ---------- Découpage d'un chapitre en étapes ---------- */
const KINDS = [
  ['🎤', 'cours', 'Cours'], ['👀', 'demo', 'Exemple · démo'], ['🛠', 'prat', 'À vous de jouer'],
  ['👥', 'equipe', 'En équipe'], ['🧠', 'quiz', 'Quiz en classe'], ['💬', 'echange', 'Échange'],
  ['📌', 'retenir', 'À retenir'], ['🏠', 'maison', 'Avant la prochaine séance'], ['🎯', 'obj', 'Objectifs'],
  ['💻', 'prep', 'Préparation'], ['🏅', 'badge', 'Badge'], ['🗓', 'deroule', 'Déroulé'], ['🎬', 'intro', 'Épisode']
];
const LEGEND = ['cours', 'demo', 'prat', 'equipe', 'quiz', 'retenir'];
const kindOf = t => (KINDS.find(k => t.trim().startsWith(k[0])) || [null, 'autre', ''])[1];
const kindLabel = k => (KINDS.find(x => x[1] === k) || [0, 0, 'Lecture'])[2];
const strip = t => t.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').replace(/(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, '').trim();
const noEmoji = t => t.replace(/^[\p{Extended_Pictographic}️‍\s]+/u, '').trim();
const slugify = t => strip(t).toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const loose = s => s.replace(/-+/g, '-').replace(/^-|-$/g, '');

const stepCache = {};
function getSteps(key) {
  if (stepCache[key]) return stepCache[key];
  const page = D.pages[key];
  const tokens = marked.lexer(page.md);
  const links = tokens.links;
  const steps = [];
  const anchors = {};
  const seen = {};
  let group = '';
  let cur = { title: 'Introduction', kind: 'intro', group: '', tokens: [] };
  steps.push(cur);
  const isEmpty = s => s.tokens.every(t => t.type === 'space' || t.type === 'hr' || t.type === 'heading');
  for (const t of tokens) {
    if (t.type === 'heading') {
      let s = slugify(t.text);
      if (seen[s] !== undefined) { seen[s]++; s = s + '-' + seen[s]; } else seen[s] = 0;
      t._id = s;
      if (t.depth === 1) { anchors[s] = steps.length - 1; continue; }
      if (t.depth === 2 && page.type === 'chapitre') {
        group = strip(t.text);
        cur = { title: group, kind: kindOf(group), group, tokens: [], h2: true };
        steps.push(cur);
      } else if (t.depth === 3 && page.type === 'chapitre') {
        if (cur.h2 && isEmpty(cur)) { cur.title = strip(t.text); cur.kind = kindOf(cur.title); cur.h2 = false; }
        else { cur = { title: strip(t.text), kind: kindOf(t.text), group, tokens: [] }; steps.push(cur); }
        if (cur.kind === 'autre') cur.kind = kindOf(group);
      }
      anchors[s] = steps.length - 1;
    }
    cur.tokens.push(t);
  }
  const kept = steps.filter(s => !isEmpty(s));
  // ré-indexe les ancres sur les étapes conservées
  const remap = steps.map(s => kept.indexOf(s));
  for (const a in anchors) { let i = anchors[a]; while (i < steps.length && remap[i] < 0) i++; anchors[a] = Math.max(0, remap[i] ?? 0); }
  if (page.type !== 'chapitre') { const all = { title: page.titre, kind: 'autre', group: '', tokens: kept.flatMap(s => s.tokens) }; return stepCache[key] = { steps: [all], anchors: Object.fromEntries(Object.keys(anchors).map(a => [a, 0])), links }; }
  return stepCache[key] = { steps: kept, anchors, links };
}

function renderTokens(list, links) {
  return list.map(t => {
    if (t.type === 'heading') {
      if (t.depth === 1) return '';
      return `<h${t.depth} id="${esc(t._id)}">${marked.parseInline(t.text)}</h${t.depth}>`;
    }
    const arr = [t]; arr.links = links;
    return marked.parser(arr);
  }).join('');
}

/* ---------- Progression ---------- */
const doneOf = key => progress[key] || (progress[key] = {});
function ratio(key) {
  const p = D.pages[key];
  if (p.type !== 'chapitre') return 0;
  const n = getSteps(key).steps.length;
  return Math.min(1, Object.keys(progress[key] || {}).length / n);
}
const ring = (r, col) => {
  const c = 2 * Math.PI * 7;
  return `<svg class="ring" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="var(--line)" stroke-width="3"/>` +
    (r > 0 ? `<circle cx="9" cy="9" r="7" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="${(c * r).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 9 9)" stroke-linecap="round"/>` : '') +
    (r >= 1 ? `<path d="M5.5 9.2l2.3 2.2 4.4-4.6" fill="none" stroke="${col}" stroke-width="2"/>` : '') + '</svg>';
};
const courseRatio = c => c.chapitres.length ? c.chapitres.reduce((a, k) => a + ratio(k), 0) / c.chapitres.length : 0;
const shortTitle = t => t.replace(/^Chapitre\s+\d+\s*·\s*/, '').replace(/[\p{Extended_Pictographic}️‍]+/gu, '').trim();

/* ---------- Routage : #accueil, #<cours>, #<cours>--<page>, #<cours>--<page>--e<n> ---------- */
function parseHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h || h === 'accueil') return { view: 'home' };
  const m = h.match(/^([a-z0-9-]+?)--([a-z0-9-]+?)(?:--e(\d+))?$/);
  if (m && pageBySlug[m[1] + '--' + m[2]]) return { view: 'page', key: pageBySlug[m[1] + '--' + m[2]], step: m[3] ? +m[3] - 1 : null };
  if (coursById[h]) return { view: 'cours', id: h };
  return { view: 'home' };
}
const pageHash = (key, step) => { const p = D.pages[key]; return '#' + p.cours + '--' + p.slug + (step != null ? '--e' + (step + 1) : ''); };
let pendingAnchor = null;

function route() {
  const r = parseHash();
  stopLab();
  topnav(r);
  if (r.view === 'home') renderHome();
  else if (r.view === 'cours') renderCours(coursById[r.id]);
  else renderPage(r.key, r.step);
}

function topnav(r) {
  const active = r.view === 'cours' ? r.id : r.view === 'page' ? D.pages[r.key].cours : '';
  $('#topnav').innerHTML = D.cours.map(c => `<a href="#${c.id}" class="${c.id === active ? 'on' : ''} ${c.disponible ? '' : 'off'}">${c.emoji} ${esc(c.titre)}</a>`).join('');
}

/* ---------- Accueil ---------- */
function renderHome() {
  document.title = 'Cours Data & Cloud';
  const stations = D.cours.map(c => {
    const sc = SAISON_VAR[c.saison];
    const dots = c.disponible ? c.chapitres.map(k => { const r = ratio(k); return `<i class="${r >= 1 ? 'done' : r > 0 ? 'part' : ''}" title="${esc(shortTitle(D.pages[k].titre))}"></i>`; }).join('') : '';
    const pct = Math.round(courseRatio(c) * 100);
    return `<a class="station ${c.disponible ? '' : 'soon'}" href="#${c.id}" style="--sc:${sc}">
      <span class="pin">${c.emoji}</span>
      <span class="card"><span class="num">Saison ${c.saison}</span><h2>${esc(c.titre)}</h2><p>${esc(c.resume)}</p>
      ${c.disponible ? `<span class="dots" aria-label="${c.chapitres.length} chapitres">${dots}</span><span class="meta"><span>${c.chapitres.length} chapitres · ${c.duree}</span><span>${pct ? pct + ' % fait' : 'Pas commencé'}</span></span>` : '<span class="tag-soon">En préparation</span>'}
      </span></a>`;
  }).join('');
  const s1 = coursById['devops-git'];
  app.innerHTML = `
  <section class="hero gutter"><div class="wrap">
    <h1>Du premier commit au modèle en production</h1>
    <p class="lead">Quatre saisons pour devenir l'équipe data de DataCafé, une jeune entreprise qui vend du café en ligne. Chaque chapitre se suit pas à pas, en classe : cours, démonstration, exercices et quiz. Votre progression reste enregistrée dans ce navigateur.</p>
    <div class="route">${stations}</div>
  </div></section>

  <section class="band gutter"><div class="wrap">
    <h2 class="title">Le labo : faites tomber l'entrepôt</h2>
    <p class="sub">Les commandes de DataCafé arrivent dans un entrepôt virtuel Snowflake. Montez la charge, déclenchez le Black Friday et regardez la file d'attente déborder. Ensuite, trouvez la taille d'entrepôt la moins chère qui tient le choc. Les notions sont expliquées au chapitre 3 de la saison 2.</p>
    <div class="lab">
      <div class="lab-scene">
        <div class="fig" id="lab-fig"></div>
        <div class="metrics">
          <div class="metric" id="m-lat"><b>0,2 s</b><span>Latence</span></div>
          <div class="metric" id="m-queue"><b>0</b><span>En file d'attente</span></div>
          <div class="metric" id="m-lost"><b>0 %</b><span>Commandes perdues</span></div>
          <div class="metric" id="m-cost"><b>1</b><span>Crédits par heure</span></div>
        </div>
        <div class="lab-status" id="lab-status"><span class="led"></span><span>Tout est fluide.</span></div>
      </div>
      <div class="lab-ctrl">
        <div><label for="lab-rate">Commandes par seconde <output id="lab-rate-out">300</output></label>
          <input type="range" id="lab-rate" min="50" max="3000" step="50" value="300"></div>
        <div><label>Taille de l'entrepôt</label>
          <div class="seg" id="lab-size">${['XS','S','M','L','XL'].map((s, i) => `<button type="button" data-i="${i}" class="${i === 1 ? 'on' : ''}">${s}</button>`).join('')}</div></div>
        <label class="switch"><input type="checkbox" id="lab-multi"> Multi-cluster : jusqu'à 3 clusters si la file grossit</label>
        <button type="button" class="btn danger" id="lab-spike">Déclencher le Black Friday (×4 pendant 8 s)</button>
        <button type="button" class="btn" id="lab-reset">Remettre à zéro</button>
        <p class="lab-note">Modèle simplifié : un entrepôt S traite environ 400 commandes par seconde, chaque taille au-dessus double la capacité et le coût. Les vrais débits dépendent des requêtes.</p>
      </div>
    </div>
  </div></section>

  <section class="band gutter"><div class="wrap prof">
    <img src="contenu/cours-devops-git/images/axel.jpg" alt="Axel Tifrani">
    <div><h2>Votre professeur : Axel Tifrani</h2>
    <ul><li>Architecte solutions Data et Cloud, 15 ans d'expérience en big data et cloud computing.</li>
    <li>Professeur en Big Data et cloud computing (ECE, ESME, MBA ESG, ESCP).</li>
    <li>Fondateur de Logbrain, cabinet de conseil en big data et cloud computing.</li></ul></div>
  </div></section>
  <footer class="foot gutter"><div class="wrap">Cours Data &amp; Cloud · ${D.cours.reduce((n, c) => n + (c.disponible ? c.chapitres.length : 0), 0)} chapitres disponibles · Supports publiés depuis les fichiers Markdown du dépôt.</div></footer>`;
  window.scrollTo(0, 0);
  startLab();
}

/* ---------- Page d'un cours ---------- */
function renderCours(c) {
  document.title = c.titre + ' · Cours Data & Cloud';
  document.documentElement.style.setProperty('--saison', SAISON_VAR[c.saison]);
  if (!c.disponible) {
    app.innerHTML = `<section class="cours-head gutter"><div class="wrap"><p class="kicker">Saison ${c.saison}</p><h1>${c.emoji} ${esc(c.titre)}</h1><p>${esc(c.resume)}</p></div></section>
    <section class="band gutter"><div class="wrap"><div class="soon-box"><p><b>Ce cours est en préparation.</b></p><p>Il apparaîtra ici dès que son dossier sera ajouté au dépôt. En attendant, commencez par la saison 1.</p><a class="btn primary" href="#devops-git">Aller à la saison 1</a></div></div></section>`;
    return window.scrollTo(0, 0);
  }
  const pct = Math.round(courseRatio(c) * 100);
  const next = c.chapitres.find(k => ratio(k) < 1) || c.chapitres[0];
  const rows = c.chapitres.map(k => {
    const p = D.pages[k]; const r = ratio(k);
    return `<a class="chap-row" href="${pageHash(k)}"><span class="n">${p.numero}</span>
      <span><h3>${esc(shortTitle(p.titre))}</h3><p class="ep">${esc(p.episode)}${p.badge ? ' · 🏅 ' + esc(p.badge) : ''}</p></span>
      <span class="side"><span>⏱️ ${esc(p.duree)}</span><span class="mini"><i style="width:${Math.round(r * 100)}%"></i></span></span></a>`;
  }).join('');
  const annexes = c.annexes.map(k => `<a class="chip" href="${pageHash(k)}">${D.pages[k].emoji} ${esc(D.pages[k].court)}</a>`).join('');
  const pres = getSteps(c.presentation);
  app.innerHTML = `<section class="cours-head gutter"><div class="wrap">
    <p class="kicker">Saison ${c.saison} · ${c.chapitres.length} chapitres · ${c.duree}</p>
    <h1>${c.emoji} ${esc(c.titre)}</h1><p>${esc(c.resume)}</p>
    <div class="bar"><span class="pbar"><i style="width:${pct}%"></i></span><span>${pct} % parcouru</span>
    <a class="btn primary" href="${pageHash(next)}" style="background:#f6ede4;color:#2a1810;border-color:#f6ede4">${pct ? 'Reprendre' : 'Commencer'} : chapitre ${D.pages[next].numero}</a></div>
  </div></section>
  <section class="band gutter"><div class="wrap">
    <div class="chap-list">${rows}</div>
    <div class="annexes">${annexes}</div>
  </div></section>
  <section class="band gutter" style="padding-top:0"><div class="wrap"><div class="md" id="pres">${renderTokens(pres.steps[0].tokens, pres.links)}</div></div></section>`;
  enhance($('#pres'), c.presentation, 0);
  window.scrollTo(0, 0);
}

/* ---------- Page d'un chapitre ou d'une annexe ---------- */
function renderPage(key, stepArg) {
  const page = D.pages[key];
  const c = coursById[page.cours];
  const { steps, links } = getSteps(key);
  const isChap = page.type === 'chapitre';
  const stepMode = isChap && mode === 'etapes';
  const last = store.get('last', {});
  let step = stepArg ?? (stepMode ? (last[key] ?? 0) : null);
  if (step != null) step = Math.max(0, Math.min(steps.length - 1, step));
  if (stepMode) { last[key] = step; store.set('last', last); }
  document.title = shortTitle(page.titre) + ' · ' + c.titre;
  document.documentElement.style.setProperty('--saison', SAISON_VAR[c.saison]);
  const done = doneOf(key);

  const navItems = [
    `<a class="cours-link" href="#${c.id}">${c.emoji} ${esc(c.titre)}</a>`,
    '<h4>Chapitres</h4>',
    ...c.chapitres.map(k => `<a href="${pageHash(k)}" class="${k === key ? 'on' : ''}">${ring(ratio(k), 'var(--saison)')}<span>${D.pages[k].numero}. ${esc(shortTitle(D.pages[k].titre))}</span></a>`),
    '<h4>Ressources</h4>',
    `<a href="#${c.id}"><span>🏠</span><span>Présentation du cours</span></a>`,
    ...c.annexes.map(k => `<a href="${pageHash(k)}" class="${k === key ? 'on' : ''}"><span>${D.pages[k].emoji}</span><span>${esc(D.pages[k].court)}</span></a>`)
  ].join('');

  let planHtml = '';
  if (isChap) {
    let g = null;
    planHtml = '<h4>Plan du chapitre</h4>' + steps.map((s, i) => {
      let out = '';
      if (s.group !== g) { g = s.group; if (g && g !== s.title) out += `<div class="grp">${esc(g)}</div>`; }
      return out + `<a href="${pageHash(key, i)}" data-i="${i}" class="k-${s.kind} ${i === step ? 'on' : ''}"><span class="tick">${done[i] ? '✓' : ''}</span><span>${esc(noEmoji(s.title))}</span></a>`;
    }).join('');
  }

  const ribbon = isChap ? `<div class="ribbon" role="list" aria-label="Étapes du chapitre">${steps.map((s, i) =>
    `<button type="button" role="listitem" class="k-${s.kind} ${done[i] ? 'done' : ''} ${i === step && stepMode ? 'cur' : ''}" data-i="${i}" title="${i + 1}. ${esc(noEmoji(s.title))}" aria-label="Étape ${i + 1} : ${esc(noEmoji(s.title))}"></button>`).join('')}</div>
    <div class="legend">${LEGEND.map(k => `<span class="k-${k}"><i></i>${kindLabel(k)}</span>`).join('')}</div>` : '';

  const meta = isChap ? `<div class="chap-meta">${page.episode ? `<span>🎬 <b>${esc(page.episode)}</b></span>` : ''}<span>⏱️ ${esc(page.duree)}</span><span>${steps.length} étapes</span>${page.badge ? `<span>🏅 ${esc(page.badge)}</span>` : ''}</div>` : '';
  const toolbar = `<div class="toolbar"><button type="button" class="btn nav-btn" id="nav-btn">☰ Sommaire</button>${isChap ? `<button type="button" class="btn plan-btn" id="plan-btn">Plan</button>
      <div class="toggle" role="group" aria-label="Affichage"><button type="button" data-m="etapes" class="${mode === 'etapes' ? 'on' : ''}">Pas à pas</button><button type="button" data-m="complet" class="${mode === 'complet' ? 'on' : ''}">Tout le chapitre</button></div>
      <span class="counter">${stepMode ? `Étape ${step + 1} sur ${steps.length}` : ''} · ${Object.keys(done).length}/${steps.length} faites</span>` : ''}</div>`;

  const stepBlock = (s, i) => `<section class="step k-${s.kind}" data-step="${i}">${isChap && s.kind !== 'autre' ? `<span class="kind">${kindLabel(s.kind)}</span>` : ''}<div class="md">${renderTokens(s.tokens, links)}</div></section>`;
  let body;
  if (stepMode) {
    const s = steps[step];
    const prev = step > 0 ? `<a class="btn" href="${pageHash(key, step - 1)}">← <span>${esc(noEmoji(steps[step - 1].title))}</span></a>` : '<span></span>';
    const isLast = step === steps.length - 1;
    const nextBtn = isLast ? `<button type="button" class="btn primary" id="finish">Terminer le chapitre ✓</button>`
      : `<button type="button" class="btn primary" id="next"><span>${esc(noEmoji(steps[step + 1].title))}</span> →</button>`;
    body = stepBlock(s, step) + `<div class="stepnav">${prev}${nextBtn}</div><div id="finish-box"></div>`;
  } else {
    body = steps.map(stepBlock).join('');
  }

  app.innerHTML = `<div class="layout ${isChap ? '' : 'no-plan'}">
    <aside class="sidenav" id="sidenav">${navItems}</aside>
    <main class="main">
      <p class="crumbs"><a href="#accueil">Accueil</a> › <a href="#${c.id}">${esc(c.titre)}</a></p>
      <h1 class="chap-title">${esc(page.titre)}</h1>
      ${meta}${toolbar}${ribbon}
      <div id="content">${body}</div>
    </main>
    ${isChap ? `<aside class="plan" id="plan">${planHtml}</aside>` : ''}
  </div>`;

  $$('#content .step').forEach(el => enhance(el, key, +el.dataset.step));
  $$('.ribbon button').forEach(b => b.onclick = () => go(key, +b.dataset.i));
  $$('.toggle button').forEach(b => b.onclick = () => { mode = b.dataset.m; store.set('mode', mode); renderPage(key, mode === 'etapes' ? (step ?? 0) : null); });
  const nb = $('#nav-btn'); if (nb) nb.onclick = () => $('#sidenav').classList.toggle('open');
  const pb = $('#plan-btn'); if (pb) pb.onclick = () => $('#plan').classList.toggle('open');
  $$('.sidenav a, .plan a').forEach(a => a.addEventListener('click', () => { $('#sidenav').classList.remove('open'); const pl = $('#plan'); if (pl) pl.classList.remove('open'); }));
  if (!stepMode && isChap) $$('.plan a').forEach(a => a.onclick = e => { e.preventDefault(); const el = $(`#content .step[data-step="${a.dataset.i}"]`); if (el) el.scrollIntoView({ behavior: 'smooth' }); });
  const nx = $('#next');
  if (nx) nx.onclick = () => { done[step] = 1; save(); go(key, step + 1); };
  const fin = $('#finish');
  if (fin) fin.onclick = () => { done[step] = 1; save(); renderPage(key, step); showFinish(key); };
  if (!stepMode && isChap) spy(key);
  const onPlan = $('.plan a.on'); if (onPlan) onPlan.scrollIntoView({ block: 'center' });

  if (pendingAnchor) { const a = pendingAnchor; pendingAnchor = null; const el = document.getElementById(a); if (el) { el.scrollIntoView(); return; } }
  window.scrollTo(0, 0);
}

function go(key, i) { location.hash = pageHash(key, i); }

function showFinish(key) {
  const page = D.pages[key]; const c = coursById[page.cours];
  const idx = c.chapitres.indexOf(key); const nxt = c.chapitres[idx + 1];
  const n = Object.keys(progress[key] || {}).length, tot = getSteps(key).steps.length;
  $('#finish-box').innerHTML = `<div class="finish"><h3>${page.badge ? '🏅 ' + esc(page.badge) : 'Chapitre terminé'}</h3>
    <p>${n === tot ? 'Toutes les étapes sont faites. Bravo !' : `${n} étapes sur ${tot} sont marquées comme faites : il en reste ${tot - n} à revoir dans le ruban.`}</p>
    ${nxt ? `<a class="btn primary" href="${pageHash(nxt, 0)}">Chapitre suivant : ${esc(shortTitle(D.pages[nxt].titre))} →</a>` : `<a class="btn primary" href="#${c.id}">Retour au cours</a>`}</div>`;
  $('#finish-box').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function spy(key) {
  const links = $$('.plan a');
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { const i = e.target.dataset.step; links.forEach(a => a.classList.toggle('on', a.dataset.i === i)); doneOf(key)[i] = 1; save(); } });
  }, { rootMargin: '-30% 0px -60% 0px' });
  $$('#content .step').forEach(s => io.observe(s));
  spyObs = io;
}
let spyObs = null;

/* ---------- Mise en valeur du contenu ---------- */
const CALLOUT = { NOTE: ['note', 'ℹ️ Note'], TIP: ['tip', '💡 Astuce'], IMPORTANT: ['important', '❗ Important'], WARNING: ['warning', '⚠️ Attention'], CAUTION: ['caution', '🛑 Prudence'] };
let mermaidState = 0; // 0 pas chargé, 1 en cours, 2 prêt
const mermaidQueue = [];

function enhance(root, key, stepIdx) {
  const page = D.pages[key];
  const c = coursById[page.cours];
  const base = 'contenu/' + c.dossier + '/';

  // Alertes GitHub
  $$('blockquote', root).forEach(bq => {
    const p = bq.firstElementChild;
    const m = p && p.tagName === 'P' && p.innerHTML.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(<br>)?/);
    if (!m) return;
    const [cls, label] = CALLOUT[m[1]];
    p.innerHTML = p.innerHTML.slice(m[0].length);
    if (!p.innerHTML.trim()) p.remove();
    const div = document.createElement('div');
    div.className = 'callout c-' + cls;
    div.innerHTML = `<div class="ct">${label}</div>` + bq.innerHTML;
    bq.replaceWith(div);
  });

  // Code, schémas mermaid, bouton copier
  $$('pre > code', root).forEach(code => {
    const pre = code.parentElement;
    if (code.classList.contains('language-mermaid')) {
      const div = document.createElement('div');
      div.className = 'mermaid';
      div.dataset.src = code.textContent;
      div.innerHTML = `<div class="mermaid-wait">${esc(code.textContent)}</div>`;
      pre.replaceWith(div);
      queueMermaid(div);
      return;
    }
    if (window.hljs) { try { hljs.highlightElement(code); } catch (e) {} }
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'copy'; b.textContent = 'Copier';
    b.onclick = () => {
      const ok = () => { b.textContent = 'Copié ✓'; setTimeout(() => b.textContent = 'Copier', 1500); };
      try { navigator.clipboard.writeText(code.textContent).then(ok, () => b.textContent = 'Sélectionnez le code'); } catch (e) { b.textContent = 'Sélectionnez le code'; }
    };
    pre.appendChild(b);
  });

  // Tableaux défilants
  $$('table', root).forEach(t => { const w = document.createElement('div'); w.className = 'scroll'; t.replaceWith(w); w.appendChild(t); });

  // Images : chemin relatif et zoom
  $$('img', root).forEach(img => {
    const src = img.getAttribute('src') || '';
    if (!/^([a-z]+:|\/|#)/i.test(src)) img.src = base + src.replace(/^\.\//, '');
    img.loading = 'lazy';
    img.onclick = () => { const lb = $('#lightbox'); $('img', lb).src = img.src; $('img', lb).alt = img.alt; lb.hidden = false; };
  });

  // Liens
  $$('a[href]', root).forEach(a => {
    const href = a.getAttribute('href');
    if (/^[a-z]+:/i.test(href)) { a.target = '_blank'; a.rel = 'noopener'; return; }
    const [file, anchor] = href.split('#');
    if (!file) { a.onclick = e => { e.preventDefault(); jump(key, anchor); }; a.removeAttribute('href'); a.href = 'javascript:void 0'; return; }
    if (/(^|\/)enseignant\//.test(file)) { const s = document.createElement('span'); s.innerHTML = a.innerHTML + ' <small>(réservé à l\'enseignant)</small>'; a.replaceWith(s); return; }
    if (file.endsWith('.md')) {
      const parts = file.replace(/^\.\//, '').split('/');
      let coursId = page.cours, name = parts[parts.length - 1].replace(/\.md$/, '');
      if (parts[0] === '..' && parts.length >= 3) { const cc = D.cours.find(x => x.dossier === parts[1]); if (cc) coursId = cc.id; }
      const target = D.pages[coursId + '/' + name];
      if (!target) return;
      if (name === 'README' && !anchor) { a.href = '#' + coursId; return; }
      const tk = coursId + '/' + name;
      a.href = pageHash(tk);
      if (anchor) a.onclick = e => { e.preventDefault(); jump(tk, anchor); };
      return;
    }
    a.href = base + file.replace(/^\.\//, ''); a.target = '_blank';
  });

  // Quiz : questions à choix (listes « A. … »)
  $$('ul', root).forEach((ul, qi) => {
    const lis = [...ul.children];
    if (lis.length < 2 || !lis.every(li => /^[A-F]\.\s/.test(li.textContent.trim()))) return;
    const prev = ul.previousElementSibling;
    const qlabel = prev && prev.textContent.match(/^Q\d+/) ? prev.textContent.match(/^Q\d+/)[0] : 'q' + qi;
    const id = `${key}|${stepIdx}|${qlabel}`;
    ul.className = 'quiz';
    lis.forEach(li => {
      const letter = li.textContent.trim()[0];
      const html = li.innerHTML.replace(/^\s*[A-F]\.\s*/, '');
      li.innerHTML = `<button type="button" class="${answers[id] === letter ? 'sel' : ''}" aria-pressed="${answers[id] === letter}"><span class="l">${letter}</span><span>${html}</span></button>`;
      $('button', li).onclick = () => {
        answers[id] = answers[id] === letter ? undefined : letter; save();
        lis.forEach(x => { const b = $('button', x); const on = answers[id] === x.textContent.trim()[0]; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
        note.textContent = answers[id] ? `Votre réponse : ${answers[id]}. On corrige ensemble en classe.` : 'Choisissez une réponse.';
      };
    });
    const note = document.createElement('p');
    note.className = 'quiz-note';
    note.textContent = answers[id] ? `Votre réponse : ${answers[id]}. On corrige ensemble en classe.` : 'Choisissez une réponse.';
    ul.after(note);
  });

  // Exercices : étapes à cocher
  const sk = root.classList.contains('step') ? [...root.classList].find(x => x.startsWith('k-')) : '';
  if (['k-prat', 'k-equipe', 'k-maison', 'k-prep'].includes(sk)) {
    $$('.md > ol', root).forEach((ol, oi) => {
      ol.classList.add('task');
      [...ol.children].forEach((li, n) => {
        const id = `${key}|${stepIdx}|${oi}|${n}`;
        const inner = document.createElement('div');
        while (li.firstChild) inner.appendChild(li.firstChild);
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'cb' + (ticks[id] ? ' on' : ''); b.setAttribute('aria-label', `Étape ${n + 1} faite`); b.setAttribute('aria-pressed', !!ticks[id]);
        b.textContent = ticks[id] ? '✓' : '';
        li.classList.toggle('done', !!ticks[id]);
        b.onclick = () => { ticks[id] = ticks[id] ? 0 : 1; if (!ticks[id]) delete ticks[id]; save(); b.classList.toggle('on', !!ticks[id]); b.textContent = ticks[id] ? '✓' : ''; b.setAttribute('aria-pressed', !!ticks[id]); li.classList.toggle('done', !!ticks[id]); };
        li.append(b, inner);
      });
    });
  }

  // « ✅ Vous avez réussi si… »
  $$('p', root).forEach((p, pi) => {
    if (!/^✅\s*(Vous avez réussi|Réussi)/.test(p.textContent.trim())) return;
    const id = `${key}|${stepIdx}|ok${pi}`;
    const box = document.createElement('div');
    box.className = 'reussi' + (ticks[id] ? ' on' : '');
    p.replaceWith(box); box.appendChild(p);
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = ticks[id] ? 'Validé ✓' : "C'est validé";
    b.onclick = () => { if (ticks[id]) delete ticks[id]; else ticks[id] = 1; save(); box.classList.toggle('on', !!ticks[id]); b.textContent = ticks[id] ? 'Validé ✓' : "C'est validé"; };
    box.appendChild(b);
  });
}

function jump(key, anchor) {
  const id = decodeURIComponent(anchor || '');
  const { anchors } = getSteps(key);
  let i = anchors[id];
  let target = id;
  if (i === undefined) { const k = Object.keys(anchors).find(a => loose(a) === loose(id)); if (k) { i = anchors[k]; target = k; } }
  pendingAnchor = target;
  const r = parseHash();
  const step = mode === 'etapes' && D.pages[key].type === 'chapitre' ? (i ?? 0) : null;
  const h = pageHash(key, step);
  if (location.hash === h && r.view === 'page') { renderPage(key, step); }
  else location.hash = h;
}

function queueMermaid(div) {
  mermaidQueue.push(div);
  if (mermaidState === 2) return runMermaid();
  if (mermaidState === 1) return;
  mermaidState = 1;
  const s = document.createElement('script');
  s.src = 'vendor/mermaid.min.js';
  s.onload = () => {
    const dark = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark';
    mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'neutral', securityLevel: 'strict', fontFamily: 'Inter, sans-serif' });
    mermaidState = 2; runMermaid();
  };
  s.onerror = () => { mermaidState = 0; };
  document.head.appendChild(s);
}
let mermaidN = 0;
async function runMermaid() {
  while (mermaidQueue.length) {
    const div = mermaidQueue.shift();
    if (!div.isConnected) continue;
    try { const { svg } = await mermaid.render('mmd' + (++mermaidN), div.dataset.src); div.innerHTML = svg; } catch (e) { /* le code source reste affiché */ }
  }
}

/* ---------- Recherche ---------- */
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
let index = null;
function buildIndex() {
  index = [];
  for (const [key, p] of Object.entries(D.pages)) {
    const { steps } = getSteps(key);
    steps.forEach((s, i) => {
      const raw = s.tokens.map(t => t.raw || '').join(' ').replace(/```[a-z]*\n?/g, ' ').replace(/[#>*_`|\[\]()!-]+/g, ' ').replace(/\s+/g, ' ');
      index.push({ key, i, title: noEmoji(s.title), page: shortTitle(p.titre), cours: coursById[p.cours].titre, text: raw, n: norm(noEmoji(s.title) + ' ' + raw) });
    });
  }
}
let sel = 0, hits = [];
function search(q) {
  if (!index) buildIndex();
  const terms = norm(q).split(/\s+/).filter(Boolean);
  const ul = $('#search-results');
  if (!terms.length) { ul.innerHTML = '<li class="empty">Tapez un mot : commit, warehouse, étoile, Cortex…</li>'; hits = []; return; }
  hits = index.filter(e => terms.every(t => e.n.includes(t)))
    .map(e => ({ e, score: terms.reduce((a, t) => a + (norm(e.title).includes(t) ? 5 : 0) + (e.n.split(t).length - 1), 0) }))
    .sort((a, b) => b.score - a.score).slice(0, 30).map(x => x.e);
  sel = 0;
  if (!hits.length) { ul.innerHTML = '<li class="empty">Aucun résultat. Essayez un autre mot.</li>'; return; }
  ul.innerHTML = hits.map((e, j) => {
    const nt = norm(e.text); const pos = Math.max(0, nt.indexOf(terms[0]) - 50);
    let snip = esc(e.text.slice(pos, pos + 150));
    terms.forEach(t => { snip = snip.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>'); });
    return `<li><a href="${D.pages[e.key].type === 'chapitre' ? pageHash(e.key, e.i) : pageHash(e.key)}" class="${j === 0 ? 'on' : ''}"><b>${esc(e.title)}</b><small>${esc(e.cours)} › ${esc(e.page)}</small><small>${pos ? '…' : ''}${snip}…</small></a></li>`;
  }).join('');
}
function openSearch() { $('#search').hidden = false; const i = $('#search-input'); i.value = ''; search(''); i.focus(); }
function closeSearch() { $('#search').hidden = true; }
$('#search-open').onclick = openSearch;
$('#search-input').oninput = e => search(e.target.value);
$('#search').onclick = e => { if (e.target.id === 'search') closeSearch(); };
$('#search-results').onclick = e => { if (e.target.closest('a')) { if (mode !== 'etapes') { mode = 'etapes'; store.set('mode', mode); } closeSearch(); } };
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  if (e.key === 'Escape') { closeSearch(); $('#lightbox').hidden = true; return; }
  if (!$('#search').hidden) {
    const as = $$('#search-results a');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % Math.max(as.length, 1); as.forEach((a, j) => a.classList.toggle('on', j === sel)); if (as[sel]) as[sel].scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter' && as[sel]) { e.preventDefault(); as[sel].click(); location.hash = as[sel].getAttribute('href'); closeSearch(); }
    return;
  }
  // Flèches gauche/droite pour changer d'étape
  const r = parseHash();
  if (r.view === 'page' && mode === 'etapes' && D.pages[r.key].type === 'chapitre' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
    const cur = r.step ?? (store.get('last', {})[r.key] ?? 0);
    if (e.key === 'ArrowRight' && cur < getSteps(r.key).steps.length - 1) { doneOf(r.key)[cur] = 1; save(); go(r.key, cur + 1); }
    if (e.key === 'ArrowLeft' && cur > 0) go(r.key, cur - 1);
  }
});
$('#lightbox').onclick = () => { $('#lightbox').hidden = true; };

/* ---------- Le labo : simulateur d'entrepôt ---------- */
let lab = null;
function startLab() {
  const fig = $('#lab-fig'); if (!fig) return;
  const S = { rate: 300, size: 1, multi: false, clusters: 1, spike: 0, queue: 0, lat: 0.2, hist: [], lostWin: [], parts: [], t: 0 };
  const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
  const MAXQ = 20000;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cap = () => 200 * 2 ** S.size * S.clusters;
  const fmt = n => n.toLocaleString('fr-FR', { maximumFractionDigits: n < 10 ? 1 : 0 });
  let W = 600, H = 300;
  const geo = () => {
    const pad = Math.min(70, W * 0.1);
    const xs = [pad, pad + (W - 2 * pad) * 0.33, pad + (W - 2 * pad) * 0.66, W - pad];
    return { xs, y: H * 0.42 };
  };
  const names = () => W < 520 ? ['Site', 'Snowpipe', 'Entrepôt', 'Tableau'] : ['Site DataCafé', 'Ingestion Snowpipe', 'Entrepôt virtuel', 'Tableau de bord'];
  const icons = ['🛒', '📥', '❄️', '📊'];
  function frame() {
    const { xs, y } = geo();
    const fill = Math.min(1, S.queue / MAXQ);
    const r2 = 30 + S.size * 4, tankW = Math.min(110, (xs[2] - xs[1]) * 0.55), tankH = Math.min(64, H * 0.2), tx = xs[2] - r2 - tankW - 6, ty = y + 16;
    const bad = S.lostWin.some(v => v > 0);
    const hist = S.hist.slice(-120);
    const maxL = Math.max(2, ...hist);
    const sx = W * 0.04, sw = W * 0.92, sy = H - 14, sh = Math.min(46, H * 0.15);
    const pts = hist.map((v, i) => `${(sx + (i / 119) * sw).toFixed(1)},${(sy - (v / maxL) * sh).toFixed(1)}`).join(' ');
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Simulation du pipeline de commandes">`;
    s += `<line x1="${xs[0]}" y1="${y}" x2="${xs[3]}" y2="${y}" stroke="var(--line)" stroke-width="6" stroke-linecap="round"/>`;
    S.parts.forEach(p => { s += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${p.lost ? 'var(--accent)' : p.out ? 'var(--ok)' : 'var(--caramel)'}"/>`; });
    xs.forEach((x, i) => {
      const r = i === 2 ? 30 + S.size * 4 : 26;
      const stroke = i === 2 ? (bad ? 'var(--accent)' : 'var(--glacier)') : 'var(--muted)';
      s += `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--bg)" stroke="${stroke}" stroke-width="3"/>`;
      s += `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="${i === 2 ? 22 + S.size * 2 : 20}">${icons[i]}</text>`;
      s += `<text x="${x}" y="${y - r - 10}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${names()[i]}</text>`;
    });
    // réservoir de la file d'attente
    s += `<rect x="${tx}" y="${ty}" width="${tankW}" height="${tankH}" rx="6" fill="var(--bg)" stroke="var(--line)" stroke-width="2"/>`;
    s += `<rect x="${tx + 2}" y="${ty + 2 + (tankH - 4) * (1 - fill)}" width="${tankW - 4}" height="${(tankH - 4) * fill}" rx="4" fill="${fill > 0.95 ? 'var(--accent)' : fill > 0.4 ? 'var(--cloud)' : 'var(--glacier)'}" opacity=".75"/>`;
    s += `<text x="${tx + tankW / 2}" y="${ty + tankH + 18}" text-anchor="middle" font-size="13" fill="var(--muted)">File d'attente</text>`;
    s += `<text x="${xs[2]}" y="${y + r2 + 20}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">${SIZES[S.size]}${S.clusters > 1 ? ' × ' + S.clusters : ''}</text>`;
    // courbe de latence
    if (hist.length > 1) {
      s += `<text x="${sx}" y="${sy - sh - 4}" font-size="13" fill="var(--muted)">Latence, ${fmt(maxL)} s max</text>`;
      s += `<polyline points="${pts}" fill="none" stroke="${bad ? 'var(--accent)' : 'var(--glacier)'}" stroke-width="2"/>`;
    }
    fig.innerHTML = s + '</svg>';
  }
  function tick() {
    const dt = 0.1;
    S.t += dt;
    if (S.spike > 0) S.spike -= dt;
    const mult = S.spike > 0 ? 4 : 1;
    const arrivals = S.rate * mult * dt * (0.85 + Math.random() * 0.3);
    if (S.multi) {
      if (S.queue > cap() * 3 && S.clusters < 3) S.clusters++;
      else if (S.queue < 1 && S.clusters > 1 && Math.random() < 0.05) S.clusters--;
    } else S.clusters = 1;
    const processed = Math.min(S.queue + arrivals, cap() * dt);
    S.queue += arrivals - processed;
    let lost = 0;
    if (S.queue > MAXQ) { lost = S.queue - MAXQ; S.queue = MAXQ; }
    S.lostWin.push(lost / Math.max(arrivals, 1)); if (S.lostWin.length > 30) S.lostWin.shift();
    S.lat = 0.2 + S.queue / cap();
    S.hist.push(S.lat); if (S.hist.length > 120) S.hist.shift();
    if (!reduce) {
      const { xs, y } = geo();
      const spawn = Math.min(4, Math.ceil(arrivals / 60));
      for (let k = 0; k < spawn; k++) S.parts.push({ x: xs[0] + Math.random() * 10, y: y + (Math.random() - 0.5) * 8, v: W / 40, stop: xs[2] - 32 });
      const outN = Math.min(3, Math.ceil(processed / 80));
      for (let k = 0; k < outN; k++) S.parts.push({ x: xs[2] + 30, y: y + (Math.random() - 0.5) * 8, v: W / 40, stop: xs[3] - 26, out: true });
      if (lost > 0) for (let k = 0; k < 3; k++) S.parts.push({ x: xs[2] - 40 + Math.random() * 20, y: y + 10, v: 0, vy: 6 + Math.random() * 6, lost: true });
      S.parts.forEach(p => { if (p.lost) p.y += p.vy; else p.x += p.v * (0.8 + Math.random() * 0.4); });
      S.parts = S.parts.filter(p => p.lost ? p.y < H : p.x < p.stop).slice(-260);
    }
    const lostPct = 100 * S.lostWin.reduce((a, b) => a + b, 0) / S.lostWin.length;
    $('#m-lat b').textContent = fmt(S.lat) + ' s';
    $('#m-queue b').textContent = fmt(Math.round(S.queue));
    $('#m-lost b').textContent = fmt(lostPct) + ' %';
    $('#m-cost b').textContent = fmt(2 ** S.size * S.clusters);
    $('#m-lat').classList.toggle('bad', S.lat > 5);
    $('#m-lost').classList.toggle('bad', lostPct > 0.05);
    const st = $('#lab-status');
    const [cls, msg] = lostPct > 0.05 ? ['ko', "Ça casse : la file d'attente déborde et des commandes sont perdues. Augmentez la taille ou activez le multi-cluster."]
      : S.lat > 5 ? ['warn', "La file grossit : les tableaux de bord affichent des données en retard."]
      : S.clusters > 1 ? ['', `Le multi-cluster a ajouté ${S.clusters - 1} cluster${S.clusters > 2 ? 's' : ''} pour absorber le pic.`]
      : arrivals / dt < cap() * 0.3 ? ['', "Tout est fluide, peut-être trop : un entrepôt plus petit coûterait moins cher."]
      : ['', 'Tout est fluide.'];
    st.className = 'lab-status ' + cls;
    st.lastElementChild.textContent = msg;
    frame();
  }
  const ro = new ResizeObserver(() => { W = fig.clientWidth || 600; H = fig.clientHeight || 300; frame(); });
  ro.observe(fig);
  const rate = $('#lab-rate');
  rate.oninput = () => { S.rate = +rate.value; $('#lab-rate-out').textContent = fmt(S.rate); };
  $$('#lab-size button').forEach(b => b.onclick = () => { S.size = +b.dataset.i; $$('#lab-size button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#lab-multi').onchange = e => { S.multi = e.target.checked; };
  $('#lab-spike').onclick = () => { S.spike = 8; };
  $('#lab-reset').onclick = () => { Object.assign(S, { queue: 0, hist: [], lostWin: [], parts: [], spike: 0, clusters: 1 }); };
  lab = { timer: setInterval(tick, 100), ro };
  // état de départ déjà en marche
  for (let k = 0; k < 20; k++) tick();
}
function stopLab() { if (lab) { clearInterval(lab.timer); lab.ro.disconnect(); lab = null; } if (spyObs) { spyObs.disconnect(); spyObs = null; } }

window.addEventListener('hashchange', route);
route();
}
