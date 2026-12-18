// Leçon animée : cours « Agilité, Git & DevOps », chapitre 1 (Introduction au DevOps).
// Source : cours-devops-git/1.DEVOPS.md, étapes 1 à 4.
// Construire : python scripts/build.py course.js -o index.html (script du skill course-to-animated-lesson)
//
// Plan du sol (une seule disposition pour toute la leçon) :
//   Karim, DEV (0, 7) → Tom, OPS (7, 0) → Site (14, -7), de gauche à droite ; Clients (20, -1) sous le site.
//   Monitor (14, 7) ferme la boucle par en dessous : Site → Monitor → Karim.

const dev = (o = {}) => ({ type: 'box', x: 0, y: 7, s: 4.4, h: 30, scheme: 'violet', icon: 'code', label: 'Karim · DEV', sub: 'livrer vite', ...o });
const ops = (o = {}) => ({ type: 'box', x: 7, y: 0, s: 4.4, h: 30, scheme: 'amber', icon: 'settings', label: 'Tom · OPS', sub: 'garder stable', ...o });
const site = (o = {}) => ({ type: 'box', x: 14, y: -7, s: 4.6, h: 40, scheme: 'navy', icon: 'globe', label: 'Site DataCafé', sub: 'boutique en ligne', ...o });
const clients = (o = {}) => ({ type: 'crowd', x0: 17.5, x1: 22.5, y0: -3.5, y1: 1.5, n: 10, label: 'Clients', icon: 'cart', ...o });
const monitor = (o = {}) => ({ type: 'box', x: 14, y: 7, s: 4, h: 24, scheme: 'green', icon: 'gauge', label: 'Monitor', sub: 'mesurer', ...o });
const changes = (n, o = {}) => ({ type: 'queue', x: -3.4, y: 7, n, dir: [-1, 0], gap: .95, ...o });

const zDev = { type: 'zone', x0: -8.5, x1: 2.6, y0: 4, y1: 10, label: 'Les DEV', tone: 'violet' };
const zOps = { type: 'zone', x0: 4.4, x1: 9.8, y0: -3, y1: 3, label: 'Les OPS', tone: 'amber' };
const wall = { type: 'label', x: 3.5, y: 3.5, z: 8, text: 'Mur de la confusion', tone: 'red', icon: 'alert' };
const team = { type: 'zone', x0: -8.5, x1: 9.8, y0: -3, y1: 10, label: 'Une équipe, un objectif commun', tone: 'blue' };

const L = (from, to, o = {}) => ({ from, to, heads: 'end', ...o });
// Karim → Tom passe par (0, 0) pour ne pas longer la ligne Monitor → Karim.
const D = (o = {}) => L('dev', 'ops', { via: [[0, 0]], ...o });
const IDLE = { style: 'idle' };
const SHOP = { c_s: L('clients', 'site', { heads: 'both' }) };
const BUY = { route: ['c_s'], rate: 1.6, bounce: true };
const BIG = { route: ['d_o', 'o_s'], kind: 'heavy', rate: .3, speed: .4 };
const SMALL = { route: ['d_o', 'o_s'], kind: 'load', rate: 1.4, speed: 1.2 };
const LOOP = { s_m: L('site', 'monitor', { label: 'mesures' }), m_d: L('monitor', 'dev', { label: 'alertes' }) };

const before = { zDev, zOps, wall };

const DEVOPS_LESSON = {
  id: 'panne-du-vendredi',
  title: 'La panne du vendredi : du mur au DevOps',
  summary: 'Pourquoi le lancement du site de DataCafé a cassé, pourquoi c’était prévisible, et comment petits lots, Agilité et DevOps l’auraient évité.',
  minutes: 12,
  level: 'Débutant',
  parts: [['Étape 1', 'Comprendre la panne du vendredi'], ['Étape 2', 'Petits lots, petits risques'], ['Étape 3', 'Le DevOps et ses 5 piliers'], ['Étape 4', 'La boucle DevOps en action']],
  metrics: [
    { key: 'batch', label: 'Taille du lot', icon: 'layers', count: true },
    { key: 'risk', label: 'Risque de panne', icon: 'alert', count: true },
    { key: 'ttm', label: 'Idée → client', icon: 'clock' },
    { key: 'lost', label: 'Ventes perdues', icon: 'cart', count: true },
  ],
  legend: { query: 'commande', reply: 'confirmation', heavy: 'grosse livraison', load: 'petit lot' },
  goals: [
    { text: 'Expliquer le mur de la confusion entre DEV et OPS', step: 2 },
    { text: 'Calculer le risque d’une grosse livraison', step: 7 },
    { text: 'Relier l’Agilité aux petits lots', step: 9 },
    { text: 'Citer les 5 piliers CALMS', step: 10 },
    { text: 'Dérouler la boucle DevOps et ses indicateurs', step: 12 },
  ],
  steps: [
    {
      short: 'DataCafé', kind: 'setup', title: 'Deux métiers pour faire vivre un site',
      body: [
        'DataCafé vend du café en ligne et dans trois boutiques. Son site tourne, les clients commandent.',
        'Derrière, deux métiers. Les <b>DEV</b> (développeurs) écrivent le code : chez DataCafé, c’est <b>Karim</b>. Les <b>OPS</b> (opérationnels) installent, surveillent et réparent les serveurs : c’est <b>Tom</b>.',
      ],
      changes: ['+ Karim, le développeur', '+ Tom, l’opérationnel', '+ Le site et ses clients'],
      metrics: { batch: ['—', 'none'], risk: ['—', 'none'], ttm: ['—', 'none'], lost: ['0', 'good'] },
      scene: {
        entities: { dev: dev(), ops: ops(), site: site(), clients: clients() },
        links: { ...SHOP, d_o: D(IDLE), o_s: L('ops', 'site', IDLE) },
        flows: [BUY],
      },
    },
    {
      short: 'Le mur', kind: 'problem', title: 'Deux objectifs opposés, un mur',
      body: [
        'Les DEV veulent livrer <b>vite</b> des nouveautés. Les OPS veulent un site <b>stable</b>. Chaque nouveauté est un risque pour la stabilité.',
        '« Les OPS bloquent tout », pense Karim. « Les DEV livrent du code buggé, et c’est nous qu’on réveille la nuit », pense Tom. Entre eux se dresse le <b>mur de la confusion</b>.',
      ],
      callout: { kind: 'insight', text: 'Chacun fait bien son travail, mais pas vers le même but. Le problème n’est pas une personne, c’est l’organisation.' },
      changes: ['+ Deux camps : DEV et OPS', '+ Le mur de la confusion entre eux'],
      metrics: { batch: ['—', 'none'], risk: ['—', 'none'], ttm: ['—', 'none'], lost: ['0', 'good'] },
      scene: {
        entities: {
          ...before, site: site(), clients: clients(),
          dev: dev({ tags: [{ text: 'Objectif : vite', tone: 'violet', icon: 'bolt' }] }),
          ops: ops({ tags: [{ text: 'Objectif : stable', tone: 'amber', icon: 'shield' }] }),
        },
        links: { ...SHOP, d_o: D(IDLE), o_s: L('ops', 'site', IDLE) },
        flows: [BUY],
      },
    },
    {
      short: '60 changements', kind: 'problem', title: 'Trois mois de code, 60 changements',
      body: [
        'De décembre à mars, Karim prépare le nouveau site : nouveau design, compte client, page promo, nouveau module de paiement…',
        'Rien n’est livré en route. Les changements s’empilent sur son PC : <b>60</b> au total, qui partiront tous ensemble.',
      ],
      changes: ['+ 60 changements en attente sur le PC de Karim', '~ Changements par livraison : 60'],
      metrics: { batch: ['60', 'bad'], risk: ['?', 'none'], ttm: ['3 mois', 'bad'], lost: ['0', 'good'] },
      scene: {
        entities: {
          ...before, site: site(), clients: clients(), ops: ops(),
          dev: dev({ tags: [{ text: 'Décembre → mars', tone: 'violet', icon: 'calendar' }] }),
          changes: changes(6, { tags: [{ text: '60 changements', tone: 'amber', icon: 'layers' }] }),
        },
        links: { ...SHOP, d_o: D(IDLE), o_s: L('ops', 'site', IDLE) },
        flows: [BUY],
      },
    },
    {
      short: 'Vendredi 18 h', kind: 'problem', title: 'Le code jeté par-dessus le mur',
      body: [
        'Vendredi 13 mars, 18 h. Karim envoie le code à Tom <b>par e-mail</b> : « Tout est prêt, ça marche sur mon PC. Bon week-end ! »',
        'À 18 h 40, Tom l’installe <b>à la main</b> sur le serveur, en suivant une procédure Word de 14 pages. À 19 h 05, le nouveau site est en ligne.',
      ],
      callout: { kind: 'warning', text: '« Ça marche sur mon PC » ne dit rien du serveur : il n’a pas forcément les mêmes logiciels, ni les mêmes versions.' },
      changes: ['− Les 60 changements quittent le PC', '+ Un seul gros envoi par e-mail', '+ Une installation à la main'],
      metrics: { batch: ['60', 'bad'], risk: ['?', 'none'], ttm: ['3 mois', 'bad'], lost: ['0', 'good'] },
      scene: {
        entities: {
          ...before, site: site(), clients: clients(), changes: changes(0),
          dev: dev({ tags: [{ text: '« Ça marche sur mon PC »', tone: 'violet', icon: 'laptop' }] }),
          ops: ops({ tags: [{ text: 'Procédure Word, 14 pages', tone: 'amber', icon: 'file' }] }),
        },
        links: { ...SHOP, d_o: D({ label: 'e-mail, 18 h' }), o_s: L('ops', 'site', { label: 'à la main' }) },
        flows: [BUY, BIG],
      },
    },
    {
      short: 'La panne', kind: 'problem', title: '19 h 30 : « Mon paiement est refusé ! »',
      body: [
        'Les premiers clients écrivent : leur paiement échoue. Tom cherche l’erreur, mais lequel des <b>60 changements</b> est en cause ? Karim ne répond plus au téléphone.',
        'À 22 h, Tom tente de remettre l’ancien site : la dernière sauvegarde date de 3 mois et ne fonctionne plus avec la nouvelle base de données.',
      ],
      changes: ['~ Le site tombe en panne', '+ Les paiements échouent', '− Pas de retour en arrière possible'],
      metrics: { batch: ['60', 'bad'], risk: ['?', 'none'], ttm: ['3 mois', 'bad'], lost: ['En hausse', 'bad'] },
      scene: {
        entities: {
          ...before, dev: dev({ tags: [{ text: 'Injoignable', tone: 'red', icon: 'phone' }] }), clients: clients(),
          ops: ops({ heat: .7, tags: [{ text: 'Lequel des 60 ?', tone: 'red', icon: 'search' }] }),
          site: site({ down: 1, tags: [{ text: 'Paiement refusé', tone: 'red', icon: 'x' }] }),
        },
        links: { c_s: L('clients', 'site', { style: 'bad' }), d_o: D(IDLE), o_s: L('ops', 'site', IDLE) },
        flows: [{ route: ['c_s'], kind: 'error', rate: 1.6, fail: 1 }],
      },
    },
    {
      short: 'Le bilan', kind: 'insight', title: 'Personne n’a été incompétent',
      body: [
        'Samedi 11 h, Léa joint enfin Karim. Ensemble, ils trouvent : le module de paiement demande une version de Python <b>plus récente</b> que celle du serveur. À 16 h 30, le site refonctionne.',
        'Bilan : environ <b>21 h 30 de panne</b>, <b>1 300 commandes perdues</b>, près de <b>7 800 €</b> de chiffre d’affaires.',
      ],
      callout: { kind: 'insight', text: 'Karim a codé, Tom a suivi sa procédure à la lettre. Et pourtant tout a cassé : le problème est ailleurs.' },
      changes: ['~ Le serveur est mis à jour', '~ Le site refonctionne', '= 1 300 commandes perdues'],
      metrics: { batch: ['60', 'bad'], risk: ['?', 'none'], ttm: ['3 mois', 'bad'], lost: ['1300', 'bad'] },
      panel: { title: 'Le journal de la panne', icon: 'clock', dock: 'tl', lines: [
        { text: 'Ven. 18 h 00 : le code part par e-mail' }, { text: '18 h 40 : installation à la main', tone: 'amber' },
        { text: '19 h 30 : paiements refusés', tone: 'red' }, { text: '22 h 00 : sauvegarde inutilisable', tone: 'red' },
        { text: 'Sam. 11 h 00 : la cause est trouvée', tone: 'blue' }, { text: 'Sam. 16 h 30 : le site refonctionne', tone: 'green' }] },
      scene: {
        entities: {
          ...before, dev: dev(), ops: ops(), clients: clients({ n: 6 }),
          site: site({ tags: [{ text: '21 h 30 de panne', tone: 'red', icon: 'timer' }, { text: '≈ 7 800 € perdus', tone: 'red', icon: 'coin' }] }),
        },
        links: { ...SHOP, d_o: D(IDLE), o_s: L('ops', 'site', IDLE) },
        flows: [{ ...BUY, rate: 1 }],
      },
    },
    {
      short: 'Le risque', kind: 'technique', title: 'Avec 60 changements, la panne était probable',
      body: [
        'Supposons que chaque changement a <b>2 %</b> de risque de casser le site. Livré seul, le risque est de 2 %, et on sait tout de suite lequel est en cause.',
        'Livrés ensemble, il faut que les 60 soient sans bug : 0,98⁶⁰ ≈ 0,30. Le risque de panne monte à <b>70 %</b>, et il faut chercher le coupable parmi 60.',
      ],
      callout: { kind: 'insight', text: 'Livrer rarement rend chaque livraison énorme, donc risquée, donc on ajoute des contrôles et on livre encore plus rarement : c’est un cercle vicieux.' },
      changes: ['+ Le calcul du risque', '~ Risque de panne : 70 %'],
      metrics: { batch: ['60', 'bad'], risk: ['70 %', 'bad'], ttm: ['3 mois', 'bad'], lost: ['1300', 'bad'] },
      panel: { title: 'Risque de panne par livraison', icon: 'alert', dock: 'tl', bars: [
        { label: '1 changement', value: .02 / .7, note: '2 %', tone: 'green' },
        { label: '60 changements', value: 1, note: '70 %', tone: 'red', bold: true }] },
      scene: {
        entities: {
          ...before, ops: ops(), site: site(), clients: clients(),
          dev: dev(), changes: changes(6, { tags: [{ text: '60 × 2 % de risque', tone: 'red', icon: 'alert' }] }),
        },
        links: { ...SHOP, d_o: D(IDLE), o_s: L('ops', 'site', IDLE) },
        flows: [BUY],
      },
    },
    {
      short: 'Petits lots', kind: 'solution', title: 'Livrer souvent, par petits lots',
      body: [
        'Le DevOps fait <b>exactement l’inverse</b> : livrer <b>souvent</b>, par <b>petits lots</b>, en <b>automatisant</b> les vérifications.',
        'Un changement à la fois : le risque de chaque livraison retombe à <b>2 %</b>. Et si ça casse, on sait tout de suite quel changement retirer.',
      ],
      callout: { kind: 'tip', text: 'Dans l’exercice 1.2, vous calculez vous-même le risque pour 10 et 30 changements, et celui d’une livraison par semaine.' },
      changes: ['− La pile de 60 changements', '+ Des petits lots, l’un après l’autre', '~ Risque par livraison : 70 % → 2 %'],
      metrics: { batch: ['1', 'good'], risk: ['2 %', 'good'], ttm: ['3 mois', 'bad'], lost: ['0', 'good'] },
      scene: {
        entities: { ...before, dev: dev(), ops: ops(), site: site(), clients: clients(), changes: changes(1) },
        links: { ...SHOP, d_o: D(), o_s: L('ops', 'site') },
        flows: [BUY, SMALL],
      },
    },
    {
      short: 'Agilité', kind: 'technique', title: 'L’Agilité : les petits lots, côté projet',
      body: [
        'Les 3 mois de Karim suivaient le <b>cycle en V</b> : tout spécifier, tout développer, tout tester, puis tout livrer d’un coup.',
        'Depuis le <b>Manifeste Agile</b> (2001), on avance par petites étapes. On tire la tâche la plus importante du <b>backlog</b>, on la livre au bout d’un <b>sprint</b> de 2 semaines, puis la <b>rétrospective</b> dit ce qu’on change. Le <b>time-to-market</b> fond : la page promo aurait été en ligne en janvier, et non en mars.',
      ],
      callout: { kind: 'tip', text: 'L’Agilité découpe le projet en petits lots ; le DevOps permet de livrer chacun d’eux en production, vite et sans casse.' },
      changes: ['~ La pile devient un backlog priorisé', '+ Un sprint de 2 semaines', '~ De l’idée au client : 3 mois → 2 semaines'],
      metrics: { batch: ['1', 'good'], risk: ['2 %', 'good'], ttm: ['2 semaines', 'good'], lost: ['0', 'good'] },
      panel: { title: 'Les trois outils de l’Agilité', icon: 'list', dock: 'tl', lines: [
        { text: 'Backlog : la liste priorisée', tone: 'blue' }, { text: 'Sprint : livrer en 2 semaines', tone: 'green' },
        { text: 'Rétrospective : ce qu’on change', tone: 'amber' }] },
      scene: {
        entities: {
          ...before, ops: ops(), site: site(), clients: clients(),
          dev: dev({ tags: [{ text: 'Sprint : 2 semaines', tone: 'green', icon: 'calendar' }] }),
          changes: changes(4, { tags: [{ text: 'Backlog', tone: 'blue', icon: 'list' }] }),
        },
        links: { ...SHOP, d_o: D({ label: 'page promo' }), o_s: L('ops', 'site') },
        flows: [BUY, { ...SMALL, rate: .9 }],
      },
    },
    {
      short: 'CALMS', kind: 'solution', title: 'Le DevOps fait tomber le mur',
      body: [
        '<b>DevOps</b> = <b>Dev</b>eloppement + <b>Op</b>érations : des pratiques et un état d’esprit qui rapprochent les deux métiers autour d’un objectif commun.',
        'Il repose sur 5 piliers, résumés par <b>CALMS</b> (« calme » : la fin de la panique du vendredi soir).',
      ],
      callout: { kind: 'warning', text: 'Le DevOps n’est ni un logiciel ni une équipe de plus. Une « équipe DevOps » entre DEV et OPS crée un troisième silo : c’est un anti-pattern.' },
      changes: ['− Le mur de la confusion', '+ Une seule équipe, un objectif commun', '~ Karim et Tom livrent ensemble'],
      metrics: { batch: ['1', 'good'], risk: ['2 %', 'good'], ttm: ['2 semaines', 'good'], lost: ['0', 'good'] },
      panel: { title: 'Les 5 piliers CALMS', icon: 'layers', dock: 'tl', lines: [
        { text: 'C · Culture : un objectif commun', tone: 'blue' }, { text: 'A · Automatisation des tâches répétitives', tone: 'blue' },
        { text: 'L · Lean : petits lots, pas de gaspillage', tone: 'blue' }, { text: 'M · Mesure : décider sur des chiffres', tone: 'blue' },
        { text: 'S · Sharing : partager savoir et outils', tone: 'blue' }] },
      scene: {
        entities: { team, dev: dev({ sub: 'livrer ensemble' }), ops: ops({ sub: 'livrer ensemble' }), site: site(), clients: clients(), changes: changes(3) },
        links: { ...SHOP, d_o: D({ heads: 'both' }), o_s: L('ops', 'site', { label: 'script' }) },
        flows: [BUY, SMALL],
      },
    },
    {
      short: 'La boucle', kind: 'technique', title: 'Une boucle qui ne s’arrête jamais',
      body: [
        'Le DevOps se dessine comme un symbole infini : <b>Plan → Code → Build → Test → Release → Deploy → Operate → Monitor</b>, et on recommence.',
        'Ce qu’on observe en production nourrit la suite. Quand Build et Test se lancent tout seuls à chaque modification, c’est l’<b>intégration continue</b> (CI) ; quand Release et Deploy suivent, le <b>déploiement continu</b> (CD).',
      ],
      callout: { kind: 'tip', text: 'Les outils que vous manipulerez dans ce cours : VS Code, Git, GitHub, les tags Git, les tests dbt et Streamlit Cloud.' },
      changes: ['+ Monitor : on mesure le site', '+ Les mesures reviennent à l’équipe', '~ La livraison devient une boucle'],
      metrics: { batch: ['1', 'good'], risk: ['2 %', 'good'], ttm: ['2 semaines', 'good'], lost: ['0', 'good'] },
      panel: { title: 'La boucle DevOps', icon: 'steps', dock: 'tl', lines: [
        { text: 'Plan · Code', tone: 'blue' }, { text: 'Build · Test  (CI)', tone: 'green' },
        { text: 'Release · Deploy  (CD)', tone: 'green' }, { text: 'Operate · Monitor', tone: 'amber' }] },
      scene: {
        entities: { team, dev: dev({ sub: 'Plan · Code' }), ops: ops({ sub: 'Deploy · Operate' }), site: site(), clients: clients(), monitor: monitor(), changes: changes(3) },
        links: { ...SHOP, d_o: D({ label: 'Build · Test · Release' }), o_s: L('ops', 'site', { label: 'Deploy' }), ...LOOP },
        flows: [BUY, SMALL, { route: ['s_m', 'm_d'], rate: .8, speed: .9 }],
      },
    },
    {
      short: 'Mesurer', kind: 'insight', title: 'Quatre chiffres pour savoir si ça marche',
      body: [
        'Le pilier <b>Mesure</b> tient en quatre indicateurs, dits <b>DORA</b> : la <b>fréquence</b> des mises en ligne, le <b>délai</b> entre l’idée et la mise en ligne, le <b>taux d’échec</b> (pannes / mises en ligne) et le <b>temps de réparation</b>.',
        'Appliqués au lancement raté : une seule mise en ligne en 3 mois, 3 mois de délai, une panne pour une mise en ligne, et 21 h 30 pour réparer.',
      ],
      callout: { kind: 'insight', text: 'Mesurer pour décider, plutôt que deviner : chaque action du post-mortem doit dire quel indicateur prouvera qu’elle marche.' },
      changes: ['+ Les 4 indicateurs DORA sur Monitor', '= La boucle continue de tourner'],
      metrics: { batch: ['1', 'good'], risk: ['2 %', 'good'], ttm: ['2 semaines', 'good'], lost: ['0', 'good'] },
      panel: { title: 'Les 4 indicateurs DORA', icon: 'gauge', dock: 'tl', lines: [
        { text: 'Fréquence des mises en ligne', tone: 'green' }, { text: 'Délai : de l’idée à la mise en ligne', tone: 'green' },
        { text: 'Taux d’échec : pannes / mises en ligne', tone: 'amber' }, { text: 'Temps de réparation', tone: 'amber' }] },
      scene: {
        entities: {
          team, dev: dev({ sub: 'Plan · Code' }), ops: ops({ sub: 'Deploy · Operate' }), site: site(), clients: clients(), changes: changes(3),
          monitor: monitor({ tags: [{ text: '4 indicateurs DORA', tone: 'green', icon: 'chart' }] }),
        },
        links: { ...SHOP, d_o: D({ label: 'Build · Test · Release' }), o_s: L('ops', 'site', { label: 'Deploy' }), ...LOOP },
        flows: [BUY, SMALL, { route: ['s_m', 'm_d'], rate: 1, speed: .9 }],
      },
    },
    {
      short: 'Récap', kind: 'recap', title: 'À retenir',
      body: [
        { list: [
          'Les <b>DEV</b> veulent livrer vite, les <b>OPS</b> veulent de la stabilité : ces objectifs opposés créent le <b>mur de la confusion</b>.',
          '60 changements à 2 % de risque chacun font <b>70 %</b> de risque de panne : livrer rarement de gros lots est plus risqué.',
          'L’<b>Agilité</b> découpe le projet (backlog, sprints, rétrospectives) ; le <b>DevOps</b> livre chaque petit lot, souvent et automatiquement.',
          'Le DevOps est une culture, pas un outil : <b>CALMS</b> (Culture, Automatisation, Lean, Mesure, Sharing).',
          'La boucle <b>Plan → Code → Build → Test → Release → Deploy → Operate → Monitor</b>, mesurée par 4 indicateurs.',
        ] },
      ],
      callout: { kind: 'next', text: 'Dans le cours : la mission finale (le post-mortem et le Kanban), puis le chapitre 2, où vous créez le projet datacafe dans VS Code.' },
      changes: [],
      metrics: { batch: ['1', 'good'], risk: ['2 %', 'good'], ttm: ['2 semaines', 'good'], lost: ['0', 'good'] },
      scene: {
        entities: { team, dev: dev({ sub: 'Plan · Code' }), ops: ops({ sub: 'Deploy · Operate' }), site: site(), clients: clients(), monitor: monitor(), changes: changes(3) },
        links: { ...SHOP, d_o: D({ label: 'Build · Test · Release' }), o_s: L('ops', 'site', { label: 'Deploy' }), ...LOOP },
        flows: [BUY, SMALL, { route: ['s_m', 'm_d'], rate: .8, speed: .9 }],
      },
    },
  ],
};

const COURSE = {
  id: 'devops-git',
  lang: 'fr',
  title: 'Agilité, Git & DevOps',
  subtitle: 'Saison 1, le projet DataCafé',
  source: {
    text: 'Cette leçon reprend les étapes 1 à 4 du chapitre 1. Les exercices, la mission finale et le quiz restent dans le',
    label: 'support du cours',
    url: 'https://github.com/atifrani/data-cloud-ops/blob/main/cours-devops-git/1.DEVOPS.md',
  },
  chapters: [
    { num: '1', title: 'Introduction au DevOps', lessons: [DEVOPS_LESSON] },
  ],
};
