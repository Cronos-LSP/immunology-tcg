/* RULES ENGINE (part 1) - no DOM. Game state, turn flow, damage, attacks, Host/kill logic, seeded RNG.
  Key entry points: newGame(deckA,deckB,first,cfg) · beginTurn · doAttack · pdAttack · calc/atkDmg (damage numbers) · capCheck (end-of-action checks, winner) · mulligan.
  Tunable numbers (HOST hp, WIN kills, AP rules, per-card constants) are the `let/const` list at the top.
  The same file runs in node (tests) and in the browser. */
'use strict';
let LASTW = false,
  NOWR = true,
  APINC = 4, // reference income: cfg.apinc values are read as offsets from it (apinc 5 = one AP more than the ramp)
  ALARM = false,
  DANGER = false,
  MACD = 100,
  PLASMAD = 30,
  IGM = 40,
  IG1 = 30,
  IG3 = 40,
  HAG = 40,
  BAB = 0,
  ABTICK = 10, // v46: was 20
  CB = 0,
  CHAIN = 10,
  BAMP = 0,
  INFMAX = 3,
  AMAT = 0,
  MATV = 10, // v39: Memory B cell grows by 10 per turn (was 20), still up to +60 (6 turns); B-1 grows by 10 up to +30
  MATMAX = 3,
  FEEDV = 30;
const MATUR = new Set(['B-1 cell', 'Memory B cell', 'Memory-like NK cell']),
  FEED = new Set(['Plasmablast', 'Plasma cell']);
const HOST = 400,
  MAXAP = 8,
  WIN = 4,
  CAP = 40;
const INFATK = new Set([
    'αβ T cell',
    'M1 macrophage',
    'Trained macrophage',
    'Multinucleated giant cell',
    'Inflammatory monocyte',
    'Th17 cell'
  ]),
  INFMOL = new Set(['IL-1b', 'Histamine', 'Leukotriene B4', 'TNF', 'IL-6']);
const onBoard = (g, t) => g.p[t.owner].pd.includes(t) || g.p[t.owner].im.includes(t);
const chainCount = t =>
  t.att.reduce((s, a) => s + (a[0].name === 'C4b' ? 2 : a[0].tags.has('Complement') ? 1 : 0), 0);
const CYTC = new Set([
  'Naive CD4 T cell',
  'Memory CD4 T cell',
  'Th17 cell',
  'Th1 cell',
  'Th2 cell',
  'ILC2',
  'ILC1',
  'ILC3',
  'Tfh cell',
  'Plasmacytoid DC',
  'Mature dendritic cell',
  'Treg cell',
  'Naive Treg'
]);
function famOf(c) {
  if (c.tags.has('NK')) return 'nk'; // v48s: NK cells have their own attack (missing-self scan, then granules)
  if (c.tags.has('B cell')) return 'ab';
  if (CYTC.has(c.name)) return 'cyt';
  if (c.tags.has('Cytotoxic') || c.tags.has('CD8')) return 'cyto';
  return 'sq';
}
function pfamOf(c) {
  const t = c.tags;
  return t.has('Virus')
    ? 'virus'
    : t.has('Bacterium')
      ? 'bact'
      : t.has('Fungus')
        ? 'fungus'
        : t.has('Parasite')
          ? 'para'
          : t.has('Cancer')
            ? 'cancer'
            : 'dis';
}
function applyInf(g, x) {
  if (g.p[x.owner].im.some(y => y.c.name === 'Engineered Treg')) return;
  EV(g, {t: 'inf', pos: posOf(g, x)});
  x.fl.inf = x.fl.inf || {s: 0, t: 0};
  x.fl.inf.s = Math.min(INFMAX, x.fl.inf.s + 1);
  x.fl.inf.t = 3;
}
let RND = Math.random;
function seedRnd(s) {
  let a = s >>> 0;
  RND = function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rint = n => Math.floor(RND() * n),
  pick = a => a[rint(a.length)];
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rint(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const C = {};
CARDS_RAW.forEach(c => {
  c.tags = new Set(c.tags);
  c.weak = new Set(c.weak);
  c.resist = new Set(c.resist);
  C[c.name] = c;
});
const inter = (a, b) => {
  for (const x of a) if (b.has(x)) return true;
  return false;
};
const RESEARCH = new Set([
  'Escherichia coli K-12 (lab strain)',
  'Allergic rhinitis (hay fever)'
]);
const UNTARGET = new Set(); // v76: Quiescent removed
const isPD = c => c.cat === 'Pathogen' || c.cat === 'Disease';
const posOf = (g, x) => {
  const p = g.p[x.owner];
  let i = p.pd.indexOf(x);
  if (i >= 0) return {o: x.owner, k: 'pd', i};
  i = p.im.indexOf(x);
  return i >= 0 ? {o: x.owner, k: 'im', i} : null;
};
const EV = (g, e) => {
  if (g.fx) g.ev.push(e);
};
class Inst {
  constructor(c, owner, born, hp) {
    this.c = c;
    this.hp = hp === undefined ? c.hp : hp;
    this.owner = owner;
    this.att = [];
    this.ab = []; // v46: antibodies carried by this B cell (+20 damage and +20 HP each)
    this.born = born;
    this.fl = {};
  }
}
// v47: the Leader of each fixed deck (it waits outside the 40 cards and evolves a named Tier 2 cell: see evOk / `from`)
const LEADERKEY = {'T Th1/CD8': 'cDC1', 'Myeloid tank': 'Multinucleated giant cell', 'B/Th2/Tfh': 'IgM plasmablast', 'T resident memory': 'CD103⁺ sentinel TRM', 'Emergency myelopoiesis': 'Neutrophil swarm', 'Germinal centre': 'Broadly neutralizing B cell', 'Gut patrol': 'αβ T cell', 'Relapse': 'Relapsing-remitting MS', 'Vaccine lab': 'DC vaccine', 'Type 2 lungs': 'Tfh13 cell', 'NET kidney': 'Lupus neutrophil', 'Skin guard': 'Tissue γδ T cell', 'Sepsis': 'Septic shock', 'Metastasis': 'Seed and soil', 'T Th17/inflammation': 'Tfh13 cell', 'NK / innate lymphoid': 'Tissue γδ T cell'};
// v48 scientist Leaders: the 8 scientist cards used as Leaders. A Leader is a twin of the card (same name, art and effects) flagged `leader`,
// kept out of C so the normal S card still works in the scientist missions. 4 cells evolve a named cell (`from`); 4 diseases/molecules wait in the
// Leader zone until an activation condition is met (`act`, see actReady).
const SCI_LEADERS = {
  'αβ T cell': {from: ['Th1 cell', 'Tfh cell']},
  'Tissue ILC2': {from: ['ILC2']},
  'Lupus neutrophil': {from: ['Neutrophil']},
  'Tissue γδ T cell': {from: ['Gamma-delta T cell']},
  'Relapsing-remitting MS': {act: 'your Host is at or below half HP'},
  'DC vaccine': {act: 'a Mature dendritic cell and a Tier 2 T cell are on your board'},
  'Septic shock': {act: 'your Host has lost 60 HP or more'},
  'Seed and soil': {act: 'an enemy Pathogen or Disease was destroyed this game'}
};
const LEADC = {};
for (const [n, o] of Object.entries(SCI_LEADERS))
  if (C[n]) LEADC[n] = Object.assign({}, C[n], {leader: 1}, o.from ? {from: o.from} : {act: o.act});
const leadCard = n => LEADC[n] || C[n] || null;
const LEADIDS = new Set(); // v48: ids of the scientist cards that are Leaders in the running game (they get the gold face)
function actReady(g, pi, card) {
  const p = g.p[pi];
  switch (card.name) {
    case 'Relapsing-remitting MS':
      return p.host <= (p.hmax || HOST) / 2;
    case 'DC vaccine':
      return (
        p.im.some(x => x.c.name === 'Mature dendritic cell') &&
        p.im.some(x => x.c.cat === 'Cell' && x.c.tier === 2 && x.c.tags.has('T cell'))
      );
    case 'Septic shock':
      return (p.hmax || HOST) - p.host >= 60;
    case 'Seed and soil':
      return (p.pdk || 0) > 0;
  }
  return true;
}
// automatic Leader of any deck list (custom decks, LAN): the Leader whose named Tier 2 cells are the most numerous in the deck (at least 2)
function leaderAuto(deck) {
  let best = null,
    bn = 1;
  for (const L of Object.values(C)) {
    if (!L.leader) continue;
    const n = deck.filter(c => L.from.includes(c.name)).length;
    if (n > bn) {
      bn = n;
      best = L.name;
    }
  }
  return best;
}
const winOf = (g, i) => (g.cfg && g.cfg.win && g.cfg.win[i] != null ? g.cfg.win[i] : WIN);
function newP(i, deck, hp) {
  return {
    i,
    deck: shuffle([...deck]),
    hand: [],
    disc: [],
    host: hp || HOST,
    hmax: hp || HOST,
    ap: 0,
    pd: [],
    im: [],
    mods: [],
    kills: 0,
    leader: null, // v47: the Leader card waits here (outside the deck) until it evolves a named Tier 2 cell
    turn: 0,
    tb: {},
    perm: {},
    used: {}
  };
}
// v49 telemetry: per-side counters of what was played, kept in g.tm (read by the optional, consent-based result sharing)
const tmCount = (o, n) => {
  o[n] = (o[n] || 0) + 1;
};
function tmInit(g) {
  g.tm = [0, 1].map(i => {
    const d = {};
    for (const c of g.p[i].deck) tmCount(d, c.name);
    return {deck: d, open: [], mull: [], played: {}, pdp: {}, t1: 0, t2: 0, t3: 0, ab: 0, mol: 0, pd: 0, apc: 0, apa: 0, atk: 0, disc: {}, unused: 0, tn: 0};
  });
}
function tmPlay(g, pi, card, cost) {
  const t = g.tm && g.tm[pi];
  if (!t) return;
  tmCount(t.played, card.name);
  t.apc += cost || 0;
  if (card.cat === 'Cell') t[card.tier >= 3 ? 't3' : card.tier === 2 ? 't2' : 't1']++;
  else if (card.cat === 'Antibody / complement') t.ab++;
  else if (card.cat === 'Molecule') t.mol++;
}
function tmDisc(g, pi, card) {
  const t = g.tm && g.tm[pi];
  if (t) tmCount(t.disc, card.name);
}
function newGame(d0, d1, first, cfg) {
  cfg = cfg || {};
  const g = {
    cfg,
    p: [newP(0, d0, (cfg.host || [])[0]), newP(1, d1, (cfg.host || [])[1])],
    t: 0,
    over: null,
    th2ev: 0,
    log: [],
    first: first === undefined ? rint(2) : first,
    names: ['Player', 'AI']
  };
  LEADIDS.clear();
  if (cfg.lead)
    for (const i of [0, 1])
      if (cfg.lead[i] && leadCard(cfg.lead[i])) {
        g.p[i].leader = leadCard(cfg.lead[i]);
        if (LEADC[cfg.lead[i]]) LEADIDS.add(g.p[i].leader.id);
      }
  // v38 campaign powers (Th1/CD8 road): cfg.pw[i] = {gz: Granzyme charge 0-2, noPd: no strike on Pathogen/Disease cards}
  if (cfg.pw) for (const i of [0, 1]) if (cfg.pw[i]) g.p[i].pw = {cy: 0, sg: -1, gz: cfg.pw[i].gz || 0, noPd: !!cfg.pw[i].noPd, used: false, kind: cfg.pw[i].kind || 'T', ch: 0};
  if (cfg.hs) for (const i of [0, 1]) if (cfg.hs[i] != null) g.p[i].host = Math.max(1, Math.min(g.p[i].hmax, cfg.hs[i])); // run mode: start with a damaged Host
  if (cfg.xv && cfg.xv.fin)
    for (const i of [0, 1]) {
      for (let k = 0; k < (cfg.xv.fin.n || 2); k++) g.p[i].deck.push(mkFin(cfg.xv.fin));
      g.p[i].deck = shuffle(g.p[i].deck);
    }
  tmInit(g);
  for (const i of [0, 1]) draw(g, i, 6 + (i !== g.first ? 1 : 0));
  for (const i of [0, 1]) g.tm[i].open = g.p[i].hand.map(c => c.name);
  mevInit(g);
  return g;
}
const L = (g, m) => {
  g.log.push(m);
  if (g.log.length > 400) g.log.shift();
};
const nm = (g, i) => g.names[i];
const HANDMAX = 10;
function addHand(g, p, c) {
  if (p.hand.length >= HANDMAX) {
    p.deck.push(c); // v48: a full hand never discards: the card stays on top of the deck (no draw)
    L(g, `${nm(g, p.i)}'s hand is full (${HANDMAX} cards): no card is drawn.`);
    return false;
  }
  p.hand.push(c);
  return true;
}
function draw(g, pi, n = 1) {
  const p = g.p[pi];
  for (let k = 0; k < n; k++) if (p.deck.length && !addHand(g, p, p.deck.pop())) break;
}
const RAPID = new Set(['Gamma-delta T cell', 'Tissue γδ T cell']);
const freeSlotFor = (p, c) =>
  p.im.length < 4 - (p.lock || 0) && ((p.tb.newc || 0) < 2 || !!(RAPIDON && c && RAPID.has(c.name)));
const canFrom = (p, f) => {
  if (p.im.length >= 4 - (p.lock || 0)) return false;
  return (p.tb.newc || 0) < 2
    ? findDeck(p, f) >= 0
    : RAPIDON && findDeck(p, x => f(x) && RAPID.has(x.name)) >= 0;
};
// v58: a licence gives +20 damage and +20 HP; HP limit of a card with its bonuses (licence, antibodies, Tfh help); healing never lowers HP
const giveLic = x => { if (!x.fl.lic) x.hp += 20; x.fl.lic = 1; }; // 1: for the game
const mxHp = x => x.c.hp + 20 * ((x.fl.lic ? 1 : 0) + (x.ab ? x.ab.length : 0) + (x.fl.tfhhp ? 1 : 0)) + (x.fl.baff || 0);
const healTo = (x, n) => Math.max(x.hp, Math.min(mxHp(x), x.hp + n));
const licensable = c => c.tags.has('CD8') || /acrophage|Kupffer/.test(c.name);
function licSync(g) { // v82: Th1 aura, checked each time a cell arrives or leaves (fl.lic 2: only while a Th1 cell is on the board)
  if (!LIC) return;
  for (const p of g.p) {
    const on = p.im.some(x => x.c.name === 'Th1 cell' && !x.fl.inert);
    for (const x of p.im) {
      if (on && !x.fl.lic && !x.fl.inert && licensable(x.c)) {
        x.fl.lic = 2;
        x.hp += 20;
      } else if (!on && x.fl.lic === 2) {
        x.fl.lic = 0;
        if (x.hp > 0) x.hp = Math.max(1, x.hp - 20);
      }
    }
  }
}
function attTags(inst) {
  const t = new Set();
  for (const [a] of inst.att) for (const x of a.tags) t.add(x);
  return t;
}
// ---------------------------------------------------------------- ev rules
let XVFAM = null; // demo v42: evolution families {t1:{name:[fam]}, t2:{name:fam}, t3:{name:fam}}
let XVEVO = null; // v42 experiment: restrictive evolution map {Tier 2/3 name: [allowed source names]}
function evOk(nw, old) {
  if (nw.from) return old.cat === 'Cell' && nw.from.includes(old.name); // v47: a Leader evolves only from the cells it names (any tier)
  if (nw.tier < 2 || old.cat !== 'Cell' || old.tier !== nw.tier - 1) return false;
  if (XVFAM) {
    if (nw.tier === 2) return (XVFAM.t1[old.name] || []).includes(XVFAM.t2[nw.name]);
    if (nw.tier === 3) return XVFAM.t2[old.name] === XVFAM.t3[nw.name];
  }
  if (XVEVO && XVEVO[nw.name]) return XVEVO[nw.name].includes(old.name);
  const tok = nw.name === 'Engineered Treg' ? 'CD4 T' : nw.lin.split(';')[0].trim();
  return old.lin.includes(tok);
}
// ---------------------------------------------------------------- damage
function calc(g, spi, tgt, base, tags, srccat, ignore) {
  if (base <= 0) return 0;
  LASTW = false;
  const c = tgt.c,
    n = c.name;
  const T = new Set(tags);
  for (const x of attTags(tgt)) T.add(x);
  let d = base;
  const d0 = d;
  for (const [ac] of tgt.att) {
    const an = ac.name;
    if (an === 'IgM' && tags.has('Complement')) d += IGM;
    else if (an === 'IgG1' && (tags.has('Phagocyte') || tags.has('NK'))) d += IG1;
    else if (an === 'IgG1' && tags.has('B cell')) d += 20;
    else if (an === 'IgG3' && (tags.has('Phagocyte') || tags.has('Complement'))) d += IG3;
    else if (an === 'IgE' && (tags.has('Mast cell') || tags.has('Eosinophil'))) d += 30;
    else if (an === 'IgG2' && (tags.has('Phagocyte') || tags.has('Complement')))
      d += c.tags.has('Bacterium') ? 30 : 20;
    else if (an === 'Broadly neutralizing antibody') d += 30;
    else if (an === 'IgG1 (afucosylated)' && (tags.has('NK') || tags.has('Eosinophil'))) d += 40;
    else if (an === 'C1q' && tags.has('Complement')) d += 30;
    else if (an === 'Mannose-binding lectin (MBL)' && tags.has('Complement'))
      d += c.tags.has('Bacterium') || c.tags.has('Fungus') ? 30 : 20;
    else if (an === 'C3a' && (tags.has('Mast cell') || tags.has('Basophil'))) d += 20;
    else if (an === 'High-affinity IgG') d += HAG;
    else if (an === 'Immune complex' && tags.has('Complement')) d += 40;
    else if (an === 'Properdin' && tags.has('Complement')) d += 20;
  }
  if (g.cfg && g.cfg.ibonus != null && c.tags.has('Intracellular'))
    d = d0 + Math.round((d - d0) * g.cfg.ibonus);
  if ((n === 'Streptococcus pneumoniae' || n === 'Schistosoma mansoni') && srccat === 'Cell' && spi !== tgt.owner && tgt.fl.cap72 !== g.t) d -= 20; // v72 Capsule: the first cell attack of each turn
  if (n === 'Severe combined immunodeficiency (SCID)' && srccat === 'Cell') d -= 20;
  if (n === 'Melanoma' && tgt.fl.pdl1 !== false && !ignore && (srccat === 'Cell' || srccat === 'Molecule'))
    d -= 10;
  if (n === 'B-cell lymphoma' && tags.has('CD8') && !tags.has('CAR')) d = 0;
  if (n === 'Relapsing-remitting MS' && tgt.hp < c.hp / 2) d -= 20;
  if (tgt.fl.dr30) d -= 30;
  if ((tgt.fl.biofilm || 0) > 0 && tags.has('Phagocyte')) d -= 20;
  if (tags.has('T cell') && srccat === 'Cell') {
    for (const x of g.p[tgt.owner].pd)
      if (x.c.name === 'Lassa virus') {
        d -= 20;
        break;
      }
  }
  return Math.max(0, Math.floor(d));
}
function applyDamage(g, spi, tgt, d, src, atkr, kind) {
  if (d <= 0) return 0;
  if (tgt.fl.inert && spi !== tgt.owner) return 0; // v46: the bacteraemia bacterium cannot be targeted by the enemy
  const c = tgt.c,
    n = c.name;
  kind = kind || 'atk';
  if (false) { // v76: Armour, see calc
    if (tgt.fl.teg !== g.t) {
      tgt.fl.teg = g.t;
      L(g, `${n} shrugs off the first hit (tegument).`);
      return 0;
    }
  }
  if (
    tgt.fl.cf &&
    (kind === 'atk' || kind === 'mol') &&
    ['C3b', 'C5a', 'C1q', 'Membrane attack complex', 'Mannose-binding lectin (MBL)', 'C3a'].includes(src)
  )
    return 0;
  if (tgt.fl.gran && g.t <= tgt.fl.gran + 1 && spi !== tgt.owner) d = Math.max(0, d - 20); // v47 Granuloma formation
  if (tgt.fl.prot && g.t <= tgt.fl.prot + 1 && spi !== tgt.owner) return 0; // v47 CD69 retention
  if (d <= 0) return 0;
  tgt.hp -= d;
  EV(g, {t: 'dmg', d, pos: posOf(g, tgt), hp: Math.max(0, tgt.hp), src});
  LASTW = false;
  L(g, `${src} deals ${d} to ${n}${tgt.hp > 0 ? ` (${tgt.hp} HP left)` : ''}.`);
  if ((n === 'Streptococcus pneumoniae' || n === 'Schistosoma mansoni') && kind === 'atk' && atkr) tgt.fl.cap72 = g.t;
  tgt.fl.dr30 = 0;
  if (tgt.hp <= 0) destroy(g, tgt, spi, src);
  return d;
}
function destroy(g, inst, by, src) {
  const p = g.p[inst.owner],
    c = inst.c;
  if (ALARM && !isPD(c) && p.alarm !== g.t && !g.over) {
    p.alarm = g.t;
    draw(g, inst.owner, 1);
  }
  const pos0 = posOf(g, inst);
  let k = p.pd.indexOf(inst);
  if (k >= 0) p.pd.splice(k, 1);
  else {
    k = p.im.indexOf(inst);
    if (k < 0) return;
    p.im.splice(k, 1);
    help73(g);
    licSync(g);
  }
  L(g, `${c.name} (${nm(g, inst.owner)}) is destroyed.`);
  EV(g, {t: 'kill', inst, pos: pos0});
  if (inst.fl.inert) {
    L(g, 'The bacteraemia is cleared.');
    return;
  }
  if (typeof by === 'number' && by !== inst.owner && g.p[by].pw && g.p[by].pw.kind === 'M' && g.p[by].pw.ch < EFF_NEED) g.p[by].pw.ch++; // Efferocytosis charge
  if (isPD(c)) {
    g.p[1 - inst.owner].pdk = (g.p[1 - inst.owner].pdk || 0) + 1; // v48: counts for the Seed and soil Leader
    const key = 'ret' + c.name;
    if (c.name === 'HIV' && !p.used[key]) {
      p.used[key] = true;
      addHand(g, p, c);
      EV(g, {t: 'ret', card: c, pi: inst.owner});
      for (const [ac, own] of inst.att) g.p[own].disc.push(ac);
      g.p[1 - inst.owner].kills += kw(g, c);
      if (g.p[1 - inst.owner].kills >= winOf(g, 1 - inst.owner) && !g.over)
        g.over = [1 - inst.owner, 'kills'];
      L(g, `${c.name} returns to ${nm(g, inst.owner)}'s hand.`);
      return;
    }
    p.disc.push(c);
    g.p[1 - inst.owner].kills += kw(g, c);
    if (g.p[1 - inst.owner].kills >= winOf(g, 1 - inst.owner) && !g.over) g.over = [1 - inst.owner, 'kills'];
    if (!g.over) pdDie72(g, inst);
  } else if (c.leader) {
    // v47: a destroyed Leader is gone for the game (not in the discard pile) and counts as a kill for the other side
    p.lost = (p.lost || 0) + 1;
    g.p[1 - inst.owner].kills += 1;
    L(g, `${nm(g, inst.owner)}'s Leader ${c.name} is lost for the game.`);
    if (g.p[1 - inst.owner].kills >= winOf(g, 1 - inst.owner) && !g.over) g.over = [1 - inst.owner, 'kills'];
  } else {
    p.disc.push(c);
    if (c.cat === 'Cell' && c.tier === 2) p.rip = (p.rip || []).concat(c); // v58 Memory recall
    if (c.name === 'Plasmablast') {
      const k2 = p.deck.findIndex(x => x.name === 'Plasma cell');
      if (k2 >= 0) {
        addHand(g, p, p.deck.splice(k2, 1)[0]);
        L(g, 'A Plasma cell is added to the hand.');
      }
    }
  }
  for (const [ac, own] of inst.att) g.p[own].disc.push(ac);
  for (const ac of inst.ab || []) p.disc.push(ac);
  if (c.name === 'Lupus neutrophil' && !g.over) {
    const en = g.p[1 - inst.owner].im;
    if (en.length) {
      const y = pick(en);
      L(g, `NETosis: ${c.name} takes ${y.c.name} with it.`);
      destroy(g, y, inst.owner, 'NETosis');
    }
  }
}
let NEUT = 0, // v46: Neutralization (10 less Host damage per antibody) removed; was 10
  ABBC = 20, // v46: antibody on a B cell: +20 damage and +20 HP
  ABMAX = 2, // at most 2 antibodies per B cell
  CD28A = 40, // v46: Anti-CD28 on one T cell
  CD28B = 60, // ... after Anti-CD3
  NEUTMAX = 30,
  NINF = 20,
  BFREE = 0, // v46: the first antibody each turn is no longer free
  LIC = 1,
  RAPIDON = 1;
function hostHit(g, pi, inst, base) {
  const o = g.p[1 - pi],
    c = inst.c;
  let d = base;
  if (NEUT && inst.att && c.name !== 'Plasmodium falciparum') {
    const nn = inst.att.filter(z => z[1] === 1 - pi && z[0].sub === 'Antibody').length;
    if (nn) d -= Math.min(NEUTMAX, nn * NEUT);
  }
  for (const m of [...o.mods])
    if (m.pred(c)) {
      d -= m.amtf ? m.amtf(c) : m.amt;
      if (m.uses != null) {
        m.uses--;
        if (m.uses <= 0) o.mods.splice(o.mods.indexOf(m), 1);
      }
    }
  if (c.tags.has('Autoimmune') || c.tags.has('Allergy')) {
    if (o.im.some(x => x.c.name === 'Treg cell')) d -= 10;
    if (o.im.some(x => x.c.name === 'Engineered Treg')) d -= 20;
  }
  d = Math.max(0, d - (o.wall || 0));
  if (d > 0 && o.pd.some(y => y.c.trig === 'shield') && trigOn(g, 1 - pi, 'shield')) d = Math.max(0, d - 10);
  o.host -= d;
  EV(g, {t: 'host', pi: 1 - pi, d, src: posOf(g, inst), pf: pfamOf(c), paid: !!g.paid});
  L(g, `${c.name} hits ${nm(g, 1 - pi)}'s Host for ${d} (${Math.max(0, o.host)} left).`);
  hostDown(g, pi, o);
  return d;
}
// ---------------------------------------------------------------- helpers
const rating = c => (isPD(c) ? 50 : c.cat === 'Cell' ? [0, 40, 30, 12, 10][c.tier] : 25);
function costOf(g, pi, c) {
  const p = g.p[pi];
  let a = c.ap;
  const on = p.im.map(x => x.c.name);
  if (
    c.cat === 'Cell' &&
    (on.includes('Mature dendritic cell') || on.includes('cDC1')) &&
    (c.tier === 1 || c.tier === 2) &&
    (c.tags.has('T cell') || c.tags.has('B cell'))
  )
    a = Math.max(a > 0 ? 1 : 0, a - 1);
  if (c.cat === 'Antibody / complement' && on.includes('IgM plasmablast')) a = Math.max(0, a - 1); // v47 Leader aura
  if (c.name === 'Eosinophil' && on.includes('Th2 cell')) a = Math.max(a > 0 ? 1 : 0, a - 1);
  if (c.name === 'IgE' && on.includes('Th2 cell')) a = Math.max(a > 0 ? 1 : 0, a - 1);
  if (c.cat === 'Antibody / complement') {
    if ((p.perm.abred || 0) > 0) a = Math.max(0, a - 1);
  }
  if (c.cat === 'Antibody / complement' && !p.tb.abfree && p.im.some(x => PLASMAN.has(x.c.name))) a = Math.max(0, a - 1); // v79 Secretion
  const xv = g.cfg && g.cfg.xv;
  if (xv && xv.t2ap && c.cat === 'Cell' && c.tier === 2) a += xv.t2ap;
  if (xv && xv.t3ap && c.cat === 'Cell' && c.tier === 3) a += xv.t3ap;
  if (c.cat === 'Cell' && p.amn === g.t) a += 1; // v76 Immune amnesia: one turn
  if (c.fin) a = p.ap >= c.fin.minap ? p.ap : 99; // finisher: spends the whole turn
  return a;
}
function discardLow(g, pi, n) {
  const p = g.p[pi];
  for (let k = 0; k < n && p.hand.length; k++) {
    let bi = 0,
      bv = 1e9;
    p.hand.forEach((c, i) => {
      const v = rating(c) + RND() + (pi === 1 && g.keep && g.keep.includes(c.name) ? 1000 : 0); // the AI keeps its scientist main card
      if (v < bv) {
        bv = v;
        bi = i;
      }
    });
    const dc = p.hand.splice(bi, 1)[0];
    tmDisc(g, pi, dc);
    p.disc.push(dc);
  }
}
function scoreHit(tg, d) {
  const p = isPD(tg.c);
  let v = d * (p ? 1 : 0.5);
  if (d >= tg.hp) v += p ? 45 : 12;
  return v;
}
const canTargetAb = x => !UNTARGET.has(x.c.name) && !x.fl.inert;
function findDeck(p, f) {
  return p.deck.findIndex(f);
}
function pickAttachTarget(g, pi, card) {
  const o = g.p[1 - pi];
  let best = null,
    bv = -1e9;
  for (const t of [...o.pd, ...o.im]) {
    if (t.att.length >= 3) continue;
    let v = isPD(t.c) ? t.hp * 0.1 : -5;
    if (NEUT && isPD(t.c) && t.c.name !== 'Plasmodium falciparum' && card.sub === 'Antibody') {
      const bs = t.c.atks.length ? t.c.atks[0][2] : 0;
      const have = t.att.filter(z => z[1] === pi && z[0].sub === 'Antibody').length;
      if (have * NEUT < NEUTMAX) v += Math.min(NEUT, bs) * 1.2 + 3;
    }
    if (inter(card.tags, t.c.weak)) v += 25;
    if (v > bv) {
      bv = v;
      best = t;
    }
  }
  return bv > -5 ? best : null;
}
function newCell(g, pi, card, old, old2) {
  const p = g.p[pi];
  let inst;
  if (old) {
    const k = p.im.indexOf(old);
    inst = new Inst(card, pi, old.born);
    inst.fl.came = g.t; // v75c
    if (card.name === 'Memory CD8 T cell') inst.fl.rcl = g.t;
    if (old.fl.lic === 1) giveLic(inst);
    for (const k of ['ifng', 'shm', 'vacT']) if (old.fl[k] > 0) inst.fl[k] = old.fl[k]; // v81
    if (old.ab && old.ab.length && card.tags.has('B cell')) {
      inst.ab = old.ab;
      inst.hp += ABBC * old.ab.length;
    } else if (old.ab) for (const ac of old.ab) g.p[pi].disc.push(ac);
    p.im[k] = inst;
    p.disc.push(old.c);
    for (const [ac, own] of old.att) g.p[own].disc.push(ac);
    if (old2) {
      const k2 = p.im.indexOf(old2);
      if (k2 >= 0) {
        p.im.splice(k2, 1);
        p.disc.push(old2.c);
      }
    }
  } else {
    inst = new Inst(card, pi, g.t);
    if (card.name === 'Memory CD8 T cell') inst.fl.rcl = g.t;
    p.im.push(inst);
    if (!(RAPIDON && RAPID.has(card.name))) p.tb.newc = (p.tb.newc || 0) + 1;
  }
  if (card.tags.has('CD8') && p.im.some(x => x.c.name === 'cDC1')) giveLic(inst); // v47 Leader cDC1: CD8 cells arrive licensed
  licSync(g); // v82
  g.lastNew = inst;
  EV(g, old ? {t: 'evolve', pos: posOf(g, inst), from: old.c, card} : {t: 'play', pos: posOf(g, inst), card});
  L(g, `${nm(g, pi)} plays ${card.name}${old ? ' (evolving)' : ''}.`);
  tfhSync(g, pi);
  const o = g.p[1 - pi],
    n = card.name;
  if (n === 'Th2 cell') g.th2ev++;
  else if (n === 'cDC1') {
    for (const x of p.im) if (x !== inst && x.c.tags.has('CD8')) giveLic(x);
    L(g, `${nm(g, pi)}'s Leader awakens: the CD8 cells are licensed.`);
  } else if (n === 'CD103⁺ sentinel TRM') {
    const tg = o.pd.filter(z => !z.fl.inert);
    if (tg.length) {
      const t = tg.reduce((a, b) => (b.hp > a.hp ? b : a));
      L(g, `${nm(g, pi)}'s Leader sounds the first alarm.`);
      applyDamage(g, pi, t, calc(g, pi, t, 20, new Set(['Virus']), 'Cell'), n, null, 'abil');
    }
  } else if (n === 'Monocyte') {
    const k = findDeck(p, x => INFMOL.has(x.name));
    if (k >= 0) addHand(g, p, p.deck.splice(k, 1)[0]);
  } else if (!old && cell72(g, pi, inst)) {
  } else if (n === 'Follicular dendritic cell') {
    const k = findDeck(p, y => y.cat === 'Cell' && y.tier === 2 && y.tags.has('B cell')); // v79
    if (k >= 0) addHand(g, p, p.deck.splice(k, 1)[0]);
  }
  else if (n === 'Tissue γδ T cell') draw(g, pi, 1);
  else if (n === 'αβ T cell') playFromDeck(g, pi, x => x.name === 'Tfh cell');
  else if (n === 'Marginal zone B cell') {
    // v39: Quick antibody now searches the deck for an antibody and adds it to the hand (the old Naive B cell effect)
    const k = findDeck(p, x => x.cat === 'Antibody / complement');
    if (k >= 0) addHand(g, p, p.deck.splice(k, 1)[0]);
  }
  help73(g);
  return inst;
}
function playFromDeck(g, pi, f) {
  const p = g.p[pi];
  if (p.im.length >= 4 - (p.lock || 0)) return false;
  let k = -1;
  if ((p.tb.newc || 0) < 2) k = findDeck(p, f);
  else if (RAPIDON) k = findDeck(p, x => f(x) && RAPID.has(x.name));
  if (k < 0) return false;
  newCell(g, pi, p.deck.splice(k, 1)[0]);
  return true;
}
// ---------------------------------------------------------------- turn flow
function startTurn(g, pi) {
  const p = g.p[pi],
    o = g.p[1 - pi];
  p.turn++;
  mevTurn(g, pi);
  p.lock = p.slk && p.slk.t > 0 ? p.slk.n : 0;
  if (p.slk) {
    p.slk.t--;
    if (p.slk.t <= 0) p.slk = null;
  }
  for (const x of p.im) {
    x.fl.stunned = (x.fl.stun || 0) > 0;
    if (x.fl.stun > 0) x.fl.stun--;
    x.fl.guard = false;
    if (x.fl.vacT > 0) x.fl.vacT--;
    if (MATUR.has(x.c.name)) x.fl.mat = Math.min(x.c.name === 'B-1 cell' ? MATMAX : 6, (x.fl.mat || 0) + 1);
  }
  // v48r: Plasmodium falciparum, Antigen variation: every antibody attached to it falls off at the start of its owner's turn
  for (const x of [])
    if (x.c.name === 'Plasmodium falciparum' && x.att.some(a => a[0].sub === 'Antibody')) {
      L(g, `${nm(g, pi)}: Antigen variation, the antibodies fall off ${x.c.name}.`);
      for (const [ac, own] of x.att) if (ac.sub === 'Antibody') g.p[own].disc.push(ac);
      x.att = x.att.filter(a => a[0].sub !== 'Antibody');
    }
  if (false) { // v76: Calm the tissue removed
    const y = [...p.pd, ...p.im].find(z => z.fl.inf && z.fl.inf.s > 0);
    if (y) {
      y.fl.inf.s--;
      if (!y.fl.inf.s) y.fl.inf = null;
    }
  }
  for (const x of [...p.pd, ...p.im]) {
    if (!x.fl.inf || !onBoard(g, x)) continue;
    applyDamage(g, 1 - pi, x, 10 * x.fl.inf.s, 'Inflammation', null, 'pas');
    if (x.fl.inf) {
      x.fl.inf.t--;
      if (x.fl.inf.t <= 0) x.fl.inf = null;
    }
  }
  for (const x of [...p.pd]) {
    const c = x.c;
    if (c.name === 'Lupus' || c.name === 'Relapsing-remitting MS' || c.name === 'Multiple sclerosis') x.hp = Math.min(c.hp, x.hp + 10); // v73: only where the card says so
    if (c.name === 'Mycobacterium tuberculosis' || c.name === 'Multiple sclerosis')
      x.hp = Math.min(c.hp, x.hp + (c.name === 'Multiple sclerosis' ? 10 : 20));
    if ((x.fl.biofilm || 0) > 0) x.fl.biofilm--;
    x.fl.dr30 = 0;
    x.fl.cf = 0;
  }
  if (p.im.some(x => x.c.name === 'Broadly neutralizing B cell')) {
    const bs = p.im.filter(x => x.c.tags.has('B cell') && (x.fl.shm || 0) < 50);
    if (bs.length) {
      const b = bs.reduce((a, c) => ((c.fl.shm || 0) < (a.fl.shm || 0) ? c : a));
      b.fl.shm = (b.fl.shm || 0) + 10;
    }
  }
  if (p.im.some(x => x.c.name === 'Multinucleated giant cell'))
    for (const x of p.im) if (x.c.atks.some(z => z[0] === 'Guard') && x.hp < x.c.hp) x.hp = healTo(x, 10); // v47 Leader aura Smouldering wall
  for (const x of [...p.im]) {
    if (x.c.name === 'Tissue ILC2') p.host = Math.min(p.hmax, p.host + 10);
    if (x.c.name === 'Plasmablast') {
      x.hp -= 10;
      if (x.hp <= 0) {
        destroy(g, x, 1 - pi);
        continue;
      }
    }
    if (x.c.name === 'Bone marrow transplant') {
      p.host = Math.min(p.hmax, p.host + 20);
      const dm = p.im.filter(y => y.hp < y.c.hp);
      if (dm.length) {
        const y = dm.reduce((m, z) => (z.hp / z.c.hp < m.hp / m.c.hp ? z : m));
        y.hp = healTo(y, 10);
      }
    }
  }
  for (const t of [...o.pd, ...o.im])
    if (t.fl.mem === pi)
      applyDamage(
        g,
        pi,
        t,
        calc(g, pi, t, 10, new Set(['Cytotoxic', 'CD8', 'T cell']), 'Cell'),
        'Memory CD8 T cell',
        null,
        'pas'
      );
  {
    const hasB = p.im.some(x => x.c.tags.has('B cell'));
    if (ABTICK && hasB)
      for (const t of [...o.pd, ...o.im])
        for (const [ac, own] of [...t.att])
          if (
            own === pi &&
            ac.cat === 'Antibody / complement' &&
            !ac.tags.has('Complement') &&
            (o.pd.includes(t) || o.im.includes(t))
          )
            applyDamage(
              g,
              pi,
              t,
              calc(g, pi, t, ABTICK, new Set(['Antibody']), 'Molecule'),
              ac.name,
              null,
              'pas'
            );
  }
  {
    // v76 IgA on an enemy card: the Host heals 10, 20 with a Th2 cell
    const na = [...o.pd, ...o.im].reduce((s, t) => s + t.att.filter(z => z[1] === pi && z[0].name === 'IgA').length, 0);
    if (na && p.host < p.hmax) {
      const h = p.host;
      p.host = Math.min(p.hmax, p.host + na * (p.im.some(x => x.c.name === 'Th2 cell') ? 20 : 10));
      say72(g, pi, 'Host +' + (p.host - h));
      L(g, `IgA heals the Host ${p.host - h}.`);
    }
  }
  for (const x of p.im)
    if (false) { // v76: Plasma cell no longer hits the Host
      // v58: serum antibodies reach the enemy Host
      const d = wallCut(g, 1 - pi, 10);
      if (d > 0) {
        o.host -= d;
        EV(g, {t: 'host', pi: 1 - pi, d, src: null});
        L(g, `The Plasma cell's antibodies hit ${nm(g, 1 - pi)}'s Host for ${d}.`);
        hostDown(g, pi, o);
      }
    }
  if (p.im.some(x => x.c.name === 'Long-lived plasma cell') && !p.used['llpc' + g.t]) {
    p.used['llpc' + g.t] = 1;
    const AB = cd =>
      cd.cat === 'Antibody / complement' &&
      !['Maternal IgG', 'IVIG', 'Antitoxin', 'Factor H'].includes(cd.name);
    let bi = -1,
      bv = -1;
    p.disc.forEach((cd, k) => {
      if (AB(cd)) {
        const v = typeof rating === 'function' ? rating(cd) : 1;
        if (v > bv) {
          bv = v;
          bi = k;
        }
      }
    });
    if (bi >= 0) {
      addHand(g, p, p.disc.splice(bi, 1)[0]);
      L(g, 'The Long-lived plasma cell recovers an antibody from the discard.');
    }
  }
  p.tb = {};
  if ((p.perm.abred || 0) > 0) p.perm.abred--;
}
// ---------------------------------------------------------------- v72: Pathogens and Diseases that serve the plan of a deck
const RX72 = {cd8: c => c.tags.has('CD8') || /\(IEL\)|CAR T/.test(c.name), b: c => c.tags.has('B cell'), my: c => /acrophage|Kupffer|onocyte|eutrophil|giant cell/.test(c.name)};
const cnt72 = (p, k) => p.im.filter(x => x.c.cat === 'Cell' && RX72[k](x.c)).length;
// bonus on both attacks of a card that grows (Type 1 diabetes with CD8 cells, Atherosclerosis with time)
const isTh2 = y => y.c.name === 'Th2 cell';
const grow72 = (g, x) =>
  x.c.name === 'Allergic asthma' && g.p[x.owner] ? 20 * g.p[x.owner].im.filter(isTh2).length : x.c.name === 'Type 1 diabetes' && g.p[x.owner] ? 10 * Math.min(3, cnt72(g.p[x.owner], 'cd8')) : x.c.name === 'Atherosclerosis' ? x.fl.grow || 0 : 0;
// what the attack of a cell loses: Myasthenia gravis on the other board, Early tolerance of a Naive Treg
const weak72 = (g, pi) => (g.p[1 - pi].pd.some(x => x.c.name === 'Myasthenia gravis') ? 10 : 0) + (g.p[1 - pi].calm || 0);
// v76 T cell exhaustion: the strongest enemy cell deals 10 less while Chronic viral hepatitis is on the board
const hep76 = (g, x) => {
  if (!g.p[1 - x.owner].pd.some(y => y.c.name === 'Chronic viral hepatitis')) return 0;
  const a = g.p[x.owner].im.filter(canTargetAb);
  return a.length && a.reduce((m, y) => (y.c.tier > m.c.tier || (y.c.tier === m.c.tier && y.c.hp > m.c.hp) ? y : m)) === x ? 10 : 0;
};
const foes72 = (g, pi) => g.p[1 - pi].im.filter(canTargetAb);
const top72 = a => a.slice().sort((x, y) => y.c.tier - x.c.tier || x.hp - y.hp)[0];
const hit72 = (g, pi, t, d, src) => t && !g.over && onBoard(g, t) && applyDamage(g, pi, t, d, src, null, 'abil');
const say72 = (g, pi, txt) => EV(g, {t: 'lab', pi, txt});
function pdPlay72(g, pi, c) {
  const p = g.p[pi], o = g.p[1 - pi], n = c.name, F = foes72(g, pi);
  if (n === 'Staphylococcus aureus') hit72(g, pi, F.slice().sort((a, b) => a.hp - b.hp)[0], 30, 'Leukocidin');
  else if (n === 'Candida albicans') for (const t of F) hit72(g, pi, t, 10, 'Hyphae');
  else if (n === 'SARS-CoV-2') {
    o.decoy = 1e6; // v76: until it is used
    say72(g, 1 - pi, 'Next Molecule: no effect');
    L(g, `${n}: the next Molecule of ${nm(g, 1 - pi)} has no effect.`);
  } else if (n === 'Measles virus') {
    o.amn = g.t + 1;
    say72(g, 1 - pi, 'Cells cost 1 AP more next turn');
    L(g, `Immune amnesia: the cells of ${nm(g, 1 - pi)} cost 1 AP more next turn.`);
  } else if (n === 'Yersinia pestis') {
    const t = top72(F);
    if (t) {
      t.fl.stun = Math.max(t.fl.stun || 0, 1);
      L(g, `${n}: ${t.c.name} is stunned and cannot attack on its next turn.`);
    }
  } else if (n === 'Saccharomyces cerevisiae') {
    p.ap = Math.min(MAXAP, p.ap + 2);
    say72(g, pi, 'Fermentation: +2 AP');
    L(g, `${nm(g, pi)} gains 2 AP (Fermentation).`);
  } else if (n === 'Autoimmune haemolytic anaemia (AIHA)') anaemia72(g, pi);
  else if (n === 'Celiac disease' && o.hand.length) {
    const d = o.hand.splice(rint(o.hand.length), 1)[0];
    tmDisc(g, 1 - pi, d);
    o.disc.push(d);
    say72(g, 1 - pi, 'Malabsorption: −1 card');
    L(g, `Malabsorption: ${nm(g, 1 - pi)} discards ${d.name}.`);
  } else if (n === 'Psoriasis') {
    const t = F.slice().sort((a, b) => b.hp - a.hp)[0];
    if (t) applyInf(g, t);
  }
}
function anaemia72(g, pi) {
  const o = g.p[1 - pi];
  o.apx = (o.apx || 0) + 1;
  say72(g, 1 - pi, 'Anaemia: −1 AP next turn');
  L(g, `Anaemia: ${nm(g, 1 - pi)} has 1 AP less next turn.`);
}
// start of its owner's turn (not on the turn it is played)
function pdTick72(g, pi, x) {
  if (x.born === g.t) return;
  const p = g.p[pi], n = x.c.name, F = foes72(g, pi);
  if (false) {
    const t = F.slice().sort((a, b) => b.c.tier - a.c.tier || b.hp - a.hp)[0], k = cnt72(p, 'cd8') ? 20 : 10;
    if (t) {
      t.fl.shm = Math.max(-20, (t.fl.shm || 0) - k);
      L(g, `T cell exhaustion: ${t.c.name} deals less damage until it evolves.`);
    }
  } else if (n === 'Autoimmune haemolytic anaemia (AIHA)') {
  } else if (n === 'Rheumatoid arthritis') {
    const t = F.slice().sort((a, b) => b.hp - a.hp)[0];
    if (t && cnt72(p, 'my')) applyInf(g, t);
  } else if (n === 'Atherosclerosis') x.fl.grow = Math.min(30, (x.fl.grow || 0) + 10);
}
function pdDie72(g, inst) {
  if (inst.c.name !== 'Influenza A (seasonal)') return;
  const pi = inst.owner, p = g.p[pi];
  hit72(g, pi, top72(foes72(g, pi)), 30, 'Cell lysis');
}
// small effects of Tier 1 cells when they are played
function cell72(g, pi, x) {
  const p = g.p[pi], n = x.c.name, heal = k => {
    const h = p.host;
    p.host = Math.min(p.hmax, p.host + k);
    if (p.host > h) say72(g, pi, 'Host +' + (p.host - h));
    L(g, `${n} heals the Host ${k}.`);
  };
  if (n === 'ILC1') {
    p.tb.phag10 = (p.tb.phag10 || 0) + 10;
    p.tb.cd872 = (p.tb.cd872 || 0) + 10;
  } else if (n === 'ILC3') heal(10);
  else if (n === 'Alveolar macrophage') heal(20);
  else if (n === 'Naive Treg') p.calm = 10;
  else if (n === 'NKT cell') {
    const k = findDeck(p, c => c.sub === 'Cytokine'); // v76 Find
    if (k >= 0) addHand(g, p, p.deck.splice(k, 1)[0]);
  }
  else return false;
  return true;
}
// the computer opponent: what each ability is worth on this board, beside damage and HP
function pdPlan72(g, pi, c) {
  const p = g.p[pi], n = c.name, F = foes72(g, pi).length;
  switch (n) {
    case 'Type 1 diabetes': return 8 * Math.min(3, cnt72(p, 'cd8'));
    case 'Allergic asthma': return 8 * p.im.filter(isTh2).length;
    case 'Chronic viral hepatitis': return F ? 6 : 0;
    case 'Atherosclerosis': return 8;
    case 'Rheumatoid arthritis': return cnt72(p, 'my') && F ? 6 : 0;
    case 'Autoimmune haemolytic anaemia (AIHA)': return 4;
    case 'Plasmodium falciparum': return 3 * foes72(g, pi).filter(y => y.c.lin.includes('Myeloid')).length;
    case 'Candida albicans': return 3 * F;
    case 'Staphylococcus aureus': return F ? 8 : 0;
    case 'Saccharomyces cerevisiae': case 'Myasthenia gravis': case 'Measles virus': return 6;
    case 'Influenza A (seasonal)': case 'SARS-CoV-2': case 'Yersinia pestis': return 4;
    default: return 0;
  }
}

// v73 CD4 help: +10 HP for the other Tier 1 cells while a Naive CD4 T cell is on the board, gone when it leaves
function help73(g) {
  for (const p of g.p) {
    const n = p.im.filter(y => y.c.name === 'Naive CD4 T cell').length;
    for (const y of p.im) {
      if (y.c.cat !== 'Cell' || y.c.tier !== 1 || y.fl.inert) continue;
      const w = 10 * (n - (y.c.name === 'Naive CD4 T cell' ? 1 : 0) > 0 ? 1 : 0), h = y.fl.h72 || 0;
      if (w === h) continue;
      if (w > h) y.hp += w - h;
      else if (y.hp > 0) y.hp = Math.max(Math.min(y.hp, 10), y.hp - (h - w));
      y.fl.h72 = w;
    }
  }
}
function pdPhase(g, pi) {
  const p = g.p[pi],
    o = g.p[1 - pi];
  for (const x of [...p.pd, ...p.im.filter(y => y.fl.lym)]) {
    if (g.over) return;
    if (!onBoard(g, x)) continue;
    const c = x.c,
      n = c.name;
    pdTick72(g, pi, x);
    if (g.over) return;
    if (!onBoard(g, x)) continue;
    let base = c.atks.length ? c.atks[0][2] + grow72(g, x) : 0;
    const sent = o.im.some(y => y.c.name === 'CD103⁺ sentinel TRM'); // v47 Leader aura
    const tg = o.im.filter(x => canTargetAb(x) && !(sent && (x.c.name === 'Memory CD8 T cell' || /\(IEL\)/.test(x.c.name))));
    if (false) { // v72: Leukocidin acts when the card arrives
      const ph = tg.filter(y => y.c.tags.has('Phagocyte'));
      if (ph.length) {
        const t = pick(ph);
        applyDamage(
          g,
          pi,
          t,
          calc(g, pi, t, 10, new Set(['Bacterium', 'Staphylococcus']), 'Pathogen'),
          n,
          null,
          'abil'
        );
      }
    }
    if (n === 'Ebola virus') {
      const ph = tg.filter(y => y.c.name.includes('dendritic') || y.c.name.includes('acrophage'));
      if (ph.length) {
        const t = pick(ph);
        applyDamage(g, pi, t, calc(g, pi, t, 30, new Set(['Virus', 'Ebola']), 'Pathogen'), n, null, 'abil');
      }
    }
    if (n === 'Anaphylaxis' && x.att.some(a => a[0].name === 'IgE')) base *= 2;
    if (p.perm.toxin && base > 0) {
      base += p.perm.toxin;
      delete p.perm.toxin;
    }
    if (base > 0 || n === 'Listeria monocytogenes') {
      const gd = o.im.filter(y => y.fl.guard);
      if (gd.length && base > 0) {
        const t = gd[0];
        EV(g, {t: 'atk', from: posOf(g, x), to: posOf(g, t), fam: 'pd', pf: pfamOf(c), paid: false});
        applyDamage(g, pi, t, calc(g, pi, t, base + plasM(x, t), c.tags, 'Pathogen'), n, x, 'atk');
      } else hostHit(g, pi, x, base);
    }
    if (g.over) return;
    if (n === 'Relapsing-remitting MS') {
      p.host = Math.min(p.hmax, p.host + 10);
      L(g, `${n} heals ${nm(g, pi)}'s Host by 10.`);
    }
    if (n === 'Septic shock' && tg.length) {
      const t = pick(tg);
      applyDamage(g, pi, t, calc(g, pi, t, 10, new Set(['Autoimmune']), 'Disease'), n, null, 'abil');
    }
    if (n === 'Listeria monocytogenes' && tg.length) {
      const t = pick(tg);
      applyDamage(
        g,
        pi,
        t,
        calc(g, pi, t, 10, new Set(['Bacterium', 'Listeria']), 'Pathogen'),
        n,
        null,
        'abil'
      );
    }
    x.fl.age = (x.fl.age || 0) + 1;
  }
  for (const m of [...o.mods])
    if (m.turns != null) {
      m.turns--;
      if (m.turns <= 0) o.mods.splice(o.mods.indexOf(m), 1);
    }
}
const PLASMAN = new Set(['Plasma cell']);
function tfhSync(g, pi) {
  const p = g.p[pi];
  const on = p.im.some(x => x.c.name === 'Tfh cell');
  for (const x of p.im) {
    const b = x.c.tags.has('B cell');
    if (b && on && !x.fl.tfhhp) {
      x.hp += 20;
      x.fl.tfhhp = 1;
    } else if (x.fl.tfhhp && !on) {
      x.hp = Math.max(1, x.hp - 20);
      x.fl.tfhhp = 0;
    }
  }
}
function beginTurn(g, pi) {
  g.t++;
  licSync(g);
  tfhSync(g, 0);
  tfhSync(g, 1);
  const p = g.p[pi];
  startTurn(g, pi);
  mevBegin(g, pi);
  if (g.over) return;
  pdPhase(g, pi);
  if (g.over) return;
  const extra = p.pd.filter(x => RESEARCH.has(x.c.name)).length;
  draw(g, pi, 2 + 2 * extra); // v79: 2 cards per turn, no refill
  p.ap = Math.min(
    MAXAP,
    p.ap +
      apRamp(p.turn) + // v50d AP ramp: 3 AP on turns 1-2, 4 on 3-4, 5 on 5-6, 6 from turn 7; cfg.apinc moves it up or down (campaign and run levers)
      (g.cfg && g.cfg.apinc && g.cfg.apinc[pi] != null ? g.cfg.apinc[pi] : APINC) - APINC +
      (p.turn === 1 && pi !== g.first ? 1 : 0)
  );
  if (p.apx) {
    // v58 CTLA-4
    p.ap = Math.max(0, p.ap - p.apx);
    p.apx = 0;
    L(g, `${nm(g, pi)} loses AP (CTLA-4 or anaemia).`);
    EV(g, {t: 'lab', pi, txt: 'Fewer AP this turn'});
  }
  if (DANGER && p.host <= p.hmax * 0.4) {
    p.ap = Math.min(MAXAP, p.ap + 1);
    draw(g, pi, 1);
  }
  L(g, `--- ${nm(g, pi)}'s turn ${p.turn}: ${p.ap} AP ---`);
}
// v50d: AP gained at the start of your Nth turn (all modes)
const apRamp = t => (t <= 2 ? 3 : t <= 4 ? 4 : t <= 6 ? 5 : 6);
// ---------------------------------------------------------------- v46 mission events (cfg.mev = {k:'bac'|'wall'|'lym', ...})
// bac: mission 10, a bacterium (30 HP, inert) sits in the player's immune row from turn 1 (3 immune cards only)
// wall: mission 12, after turn 1 granuloma walls cut every hit on the enemy Host by 20
// lym: mission 14, enemy B cells turn into weak Malignant B cells after 2 turns, then into a B-cell lymphoma after 2 more; cfg.surv = survive until your turn N
const wallCut = (g, hostOwner, d) => Math.max(0, d - (g.p[hostOwner].wall || 0));
let MALC = null;
function malCard() {
  if (MALC) return MALC;
  const b = C['B-cell lymphoma'];
  MALC = Object.assign({}, b, {
    id: 'D09m',
    name: 'Malignant B cell',
    cat: 'Cell',
    sub: 'Adaptive',
    tier: 2,
    lin: 'B cell',
    hp: 60,
    bsl: 0,
    tags: new Set(['B cell', 'Malignant']),
    atks: [['Clonal expansion', 1, 20]],
    fx: 'Malignant: no free attack and it cannot hit the Host. If it survives 2 more turns it becomes a B-cell lymphoma.'
  });
  return MALC;
}
// ---------------------------------------------------------------- v47 two-phase boss (cfg.boss2 = {at: 0.5, deck: [names]})
// Phase 1: a normal immune fight, but only the Host counts (kills do not win). The enemy Host cannot drop below `at` x its maximum until the change.
// Phase 2 (g.ph2 = 1): the enemy cells on the board become pathogens in place (no free attack; they hit the Host only when you have no immune cell),
// its hand and deck are replaced by a pathogen / disease deck, and the player's immune system rushes in (AP refill + cards).
const B2DECK = ['Lassa virus', 'Lassa virus', 'SARS-CoV-2', 'SARS-CoV-2', 'HIV', 'HIV', 'Mycobacterium tuberculosis', 'Mycobacterium tuberculosis', 'Yersinia pestis', 'Yersinia pestis', 'Plasmodium falciparum', 'Plasmodium falciparum', 'Listeria monocytogenes', 'Listeria monocytogenes', 'Staphylococcus aureus', 'Candida albicans', 'Streptococcus pneumoniae', 'Measles virus']; // no Ebola: it is already the boss pathogen
const B2RESCUE = {ap: 8, draw: 2};
const bossAt = g => Math.floor(g.p[1].hmax * ((g.cfg.boss2 && g.cfg.boss2.at) || 0.5));
function bossPhase2(g) {
  const b = g.cfg.boss2,
    e = g.p[1],
    me = g.p[0];
  g.ph2 = 1;
  e.host = Math.max(e.host, bossAt(g));
  const names = (b.deck && b.deck.length ? b.deck : B2DECK).filter(n => C[n]),
    pool = shuffle(names.map(n => C[n]));
  const pos = [];
  for (const x of e.im) {
    if (x.fl.inert) continue;
    pos.push(posOf(g, x));
    for (const [ac, own] of x.att) g.p[own].disc.push(ac);
    e.disc.push(x.c);
    x.c = pool.length ? pool.pop() : C[names[0]];
    x.hp = x.c.hp;
    x.att = [];
    x.ab = [];
    x.fl = {p2: 1};
    x.born = g.t;
  }
  e.disc.push(...e.hand);
  e.hand = [];
  e.deck = shuffle(pool.concat(names.map(n => C[n]).slice(0, 8)));
  draw(g, 1, 4);
  g.cfg.win = [99, g.cfg.win && g.cfg.win[1] != null ? g.cfg.win[1] : WIN];
  me.ap = Math.max(me.ap, B2RESCUE.ap);
  draw(g, 0, B2RESCUE.draw);
  EV(g, {t: 'mev', k: 'boss2', pos});
  L(g, 'The pathogen takes over! Enemy cells turn into pathogens; your immune system rushes in (AP refilled, ' + B2RESCUE.draw + ' cards).');
}
// called wherever the enemy Host may have dropped: clamp it at the change point, switch phase, then the usual defeat check
function hostDown(g, pi, o) {
  if (g.cfg && g.cfg.boss2 && !g.ph2 && o.i === 1 && o.host <= bossAt(g)) {
    o.host = bossAt(g);
    bossPhase2(g);
  }
  if (o.host <= 0 && !g.over) g.over = [pi, 'host'];
}
function mevInit(g) {
  const mv = g.cfg && g.cfg.mev;
  if (!mv) return;
  if (mv.k === 'bac') {
    const x = new Inst(C['Escherichia coli K-12 (lab strain)'], 0, -1, 30);
    x.fl.inert = 1;
    g.p[0].im.push(x);
    L(g, 'Bacteraemia: a bacterium lodges in your immune row.');
  }
}
function mevTurn(g, pi) {
  const mv = g.cfg && g.cfg.mev;
  if (!mv || mv.k !== 'lym' || pi !== 1) return;
  const p = g.p[1];
  for (const x of [...p.im]) {
    if (x.fl.lym) continue;
    if (x.fl.mal) {
      x.fl.malT = (x.fl.malT || 0) + 1;
      if (x.fl.malT >= 2) {
        const pos = posOf(g, x);
        x.c = C['B-cell lymphoma'];
        x.hp = x.c.hp;
        x.ab = [];
        x.fl.mal = 0;
        x.fl.lym = 1;
        x.born = g.t;
        EV(g, {t: 'mev', k: 'lym2', pos});
        L(g, 'A malignant B cell becomes a full B-cell lymphoma!');
      }
    } else if (x.c.tags.has('B cell') && x.c.cat === 'Cell') {
      x.fl.bt = (x.fl.bt || 0) + 1;
      if (x.fl.bt >= 2) {
        x.c = malCard();
        x.hp = 60;
        x.ab = [];
        x.fl.mal = 1;
        x.fl.malT = 0;
        EV(g, {t: 'mev', k: 'lym1', pos: posOf(g, x)});
        L(g, 'A B cell turns malignant (60 HP, no free attack, cannot hit the Host).');
      }
    }
  }
}
function mevBegin(g, pi) {
  const mv = g.cfg && g.cfg.mev;
  if (g.cfg && g.cfg.boss2 && !g.ph2 && g.p[1].host <= bossAt(g)) hostDown(g, 0, g.p[1]);
  if (mv && mv.k === 'wall' && !g.p[1].wall && g.t >= 2) {
    g.p[1].wall = mv.cut || 20;
    EV(g, {t: 'mev', k: 'wall', pi: 1});
    L(g, 'Granuloma walls close around the enemy Host: every hit on it loses 20.');
  }
  if (mv && mv.k === 'fever' && g.p[pi].turn >= 2) {
    // run event: from its second turn each side loses 8 Host at the start of its own turn
    const q = g.p[pi];
    q.host = Math.max(1, q.host - 8);
    if (!g.mevF) {
      g.mevF = 1;
      EV(g, {t: 'mev', k: 'fever', pi});
    }
    L(g, 'Fever: ' + nm(g, pi) + ' loses 8 Host.');
  }
  if (mv && mv.k === 'recall' && pi === 0 && g.p[0].turn === 3 && !g.mevF) {
    g.mevF = 1;
    draw(g, 0, 2);
    EV(g, {t: 'mev', k: 'recall', pi: 0});
    L(g, 'Memory recall: you draw 2 extra cards.');
  }
  if (mv && mv.k === 'wave' && pi === 1 && g.p[1].turn === 4 && !g.mevF) {
    g.mevF = 1;
    g.cfg.apinc = [g.cfg.apinc && g.cfg.apinc[0] != null ? g.cfg.apinc[0] : APINC, (g.cfg.apinc && g.cfg.apinc[1] != null ? g.cfg.apinc[1] : APINC) + 1];
    EV(g, {t: 'mev', k: 'wave', pi: 1});
    L(g, 'Second wave: the enemy gains +1 AP per turn from now on.');
  }
  if (g.cfg && g.cfg.surv && pi === 0 && g.p[0].turn >= g.cfg.surv && !g.over) g.over = [0, 'surv'];
}
function capCheck(g) {
  help73(g);
  if (!g.over && g.t >= CAP * 2) {
    const a = g.p[0],
      b = g.p[1];
    g.over =
      a.kills !== b.kills
        ? [a.kills > b.kills ? 0 : 1, 'cap']
        : a.host !== b.host
          ? [a.host > b.host ? 0 : 1, 'cap']
          : [-1, 'draw'];
  }
}
// ---------------------------------------------------------------- cells
const ready = (g, x) => (x.born !== g.t || x.c.name === 'Neutrophil' || (x.c.tier === 1 && x.c.lin === 'Myeloid' && g.p[x.owner].im.some(y => y.c.name === 'Neutrophil swarm'))) && !x.fl.stunned && !x.fl.exh && !x.fl.inert;
function canHit(g, x, t) {
  const n = x.c.name;
  if (t.fl.inert && t.owner !== x.owner) return false;
  const gd = g.p[t.owner].im.filter(y => y.fl.guard);
  if (gd.length && !gd.includes(t) && n !== 'CAR T cell') return false;
  if (t.c.name === 'B-cell lymphoma' && x.c.tags.has('CD8') && !x.c.tags.has('CAR')) return false;
  if (
    n === 'Engineered Treg' &&
    !(t.c.cat === 'Disease' && (t.c.tags.has('Autoimmune') || t.c.tags.has('Allergy')))
  )
    return false;
  return true;
}
function atkExtra(g, pi, x, t) {
  const c = x.c,
    n = c.name,
    p = g.p[pi],
    tb = p.tb,
    tg = c.tags;
  let ex = 0,
    ign = false;
  const on = new Set(p.im.map(y => y.c.name));
  if (NINF && n === 'Neutrophil' && t && t !== 'host' && t.fl && t.fl.inf) ex += NINF;
  if (tg.has('Phagocyte')) {
    if (LIC) {
      if (x.fl.lic) ex += 20;
    } else if (on.has('Th1 cell')) ex += /acrophage|Kupffer/.test(n) ? 20 : 10;
    if (x.fl.ifng === g.t) {
      ex += 20;
      ign = true;
    }
    ex += tb.phag10 || 0;
  }
  if (tg.has('CD8') && !tg.has('Phagocyte') && (LIC ? x.fl.lic : on.has('Th1 cell'))) ex += 20;
  if (tb.cd872 && tg.has('CD8') && !tg.has('Phagocyte')) ex += tb.cd872; // v72 ILC1
  if (tg.has('T cell') && !tg.has('Th1') && !tg.has('Phagocyte') && x.fl.ifng === g.t) {
    ex += 20; // IFN-g: any T cell, not only Th1
    ign = true;
  }
  if (tg.has('Th1') && !tg.has('Phagocyte')) {
    if (x.fl.ifng === g.t) {
      ex += 20;
      ign = true;
    }
    ex += tb.th1 || 0;
  }
  if (n === 'Neutrophil') {
    ex += tb.neut || 0;
    if (on.has('Th17 cell')) ex += 10;
  }
  if (n === 'Th17 cell') ex += tb.th17 || 0;
  if (tg.has('NK')) ex += tb.nk || 0;
  else if (c.lin.includes('Innate lymphoid')) ex += tb.inn76 || 0; // v76 IL-18
  if (n === 'Memory-like NK cell') ex += MATV * (x.fl.mat || 0); // v76 Grow
  if (c.lin.includes('Myeloid')) ex += tb.myel || 0;
  if (n === 'Eosinophil' || n === 'ILC2') {
    ex += tb.eos || 0;
    if (n === 'Eosinophil' && on.has('Tissue ILC2')) ex += 20;
  }
  if (tg.has('B cell')) {
    ex += tb.bcell || 0;
    if (x.fl.aff === g.t) ex += AFF_DMG;
    if (FEED.has(n)) ex += FEEDV * t.att.filter(a => a[0].cat === 'Antibody / complement').length;
    if (MATUR.has(n)) ex += MATV * (x.fl.mat || 0);
    ex += ABBC * (x.ab ? x.ab.length : 0);
    if (on.has('Tfh cell')) ex += 20;
    if (on.has('Germinal center B cell') && n !== 'Germinal center B cell') ex += 20;
    if (on.has('Memory CD4 T cell')) ex += 20;
  }
  if (x.fl.vacT > 0) ex += 30;
  if (tg.has('T cell')) {
    ex += (tb.tcell || 0) + (p.perm.tcv || 0);
    if (x.fl.cd28 === g.t) ex += x.fl.cd28v || 0; // v46: Anti-CD28 on this T cell
    if (on.has('Memory CD4 T cell')) ex += 20;
  }
  if (tg.has('Cytotoxic') && t.c.tags.has('Cancer')) ex += p.perm.cyto_cancer || 0;
  const ia = attTags(t);
  if (n === 'Eosinophil' && ia.has('IgE')) ex += 20;
  if (n === 'Adaptive NK cell' && ia.has('IgG')) ex += 30;
  if ((n === 'NK cell' || n === 'Activated NK cell') && isPD(t.c)) ex += 20;
  if (on.has('CD56bright NK cell') && (tg.has('Phagocyte') || tg.has('CD8'))) ex += 30; // v79 auras: one copy counts
  if (on.has('Plasmacytoid DC') && c.lin.includes('Innate lymphoid')) ex += 10;
  if ((n === 'Tissue-resident CD8 T cell' || n === 'CD103⁺ sentinel TRM') && t.c.tags.has('Virus')) ex += 20;
  if (tg.has('CD4') && n !== 'Tfh13 cell' && on.has('Tfh13 cell')) ex += 30; // v79 Leader Tfh13
  if (on.has('Tfh13 cell') && t.fl && t.att && ((t.fl.inf && t.fl.inf.s > 0) || t.att.some(z => z[1] === pi && z[0].sub === 'Antibody'))) ex += 20;
  if (c.tier === 1 && c.lin === 'Myeloid' && on.has('Neutrophil swarm')) ex += 10; // v47 Leader Neutrophil swarm
  if (n === 'CAR T cell') ign = true;
  return [ex, ign];
}
function atkDmg(g, pi, x, t, ai) {
  if (x.fl.exh) return 0; // v58 Immune exhaustion
  const a = x.c.atks[ai];
  if (a[0] === 'Mature') return 0;
  let base = a[2];
  if (x.c.name === 'Long-lived plasma cell') base += 10 * g.p[pi].kills;
  const n = x.c.name;
  if (n === 'Mast cell' && attTags(t).has('IgE')) base = 40;
  if (n === 'Germinal center B cell' || n === 'Bone marrow transplant') return 0;
  base -= (x.fl.weak || 0) + weak72(g, pi, t) + hep76(g, x);
  base += x.fl.shm || 0; // v47 Somatic hypermutation boost / bnAb aura
  if (g.cfg && g.cfg.xv && g.cfg.xv.t2d && x.c.tier === 2) base += g.cfg.xv.t2d;
  const [ex, ign] = atkExtra(g, pi, x, t);
  if (surgeFor(g, pi, x.c)) base += SURGE_DMG;
  return calc(g, pi, t, base + ex, x.c.tags, 'Cell', ign);
}
const RECALLT = 4;
// ---- v38 powers. IFN-g Surge: 3 cytokines played fill it; for the rest of that turn Th1/CD8 cells and macrophages hit +25 and cost 1 AP less.
// Granzyme Strike: ready after 2 finished battles; destroys any one card (not a Pathogen/Disease of BSL 3+, nor any in the final mission).
const SURGE_DMG = 25,
  SURGE_NEED = 3,
  GZ_NEED = 2;
const surgeCard = c => c.cat === 'Cell' && (c.tags.has('Th1') || c.tags.has('CD8') || (c.tags.has('Phagocyte') && /acrophage|Kupffer/.test(c.name)));
const surgeOn = (g, pi) => !!(g.p[pi].pw && g.p[pi].pw.sg === g.t);
const surgeFor = (g, pi, c) => surgeOn(g, pi) && surgeCard(c);
function pwCytokine(g, pi, card) {
  const w = g.p[pi].pw;
  if (w && w.kind === 'B' && card.sub === 'Antibody' && w.ch < AFF_NEED) {
    w.ch++;
    L(g, `${nm(g, pi)}: Affinity maturation charge ${w.ch}/${AFF_NEED}.`);
    return;
  }
  if (!w || (w.kind || 'T') !== 'T' || !card.tags.has('Cytokine') || w.cy >= SURGE_NEED) return;
  w.cy++;
  L(g, `${nm(g, pi)}: IFN-g Surge charge ${w.cy}/${SURGE_NEED}.`);
}
function surgeReady(g, pi) {
  const w = g.p[pi].pw;
  return !!w && !g.over && (w.kind || 'T') === 'T' && w.cy >= SURGE_NEED && w.sg !== g.t;
}
function pwSurge(g, pi) {
  if (!surgeReady(g, pi)) return false;
  const w = g.p[pi].pw;
  w.cy = 0;
  w.sg = g.t;
  EV(g, {t: 'surge', pi, pos: g.p[pi].im.filter(x => surgeCard(x.c)).map(x => posOf(g, x))});
  L(g, `${nm(g, pi)} unleashes IFN-g Surge: Th1/CD8 cells and macrophages hit +${SURGE_DMG} and cost 1 AP less this turn.`);
  return true;
}
// v46 archetype powers. B cells: Affinity maturation (play 3 antibodies; one of your B cells hits +40 this turn and gets +30 HP).
// Macrophages: Efferocytosis (destroy 3 enemy cards; your Host heals 40 and every Myeloid cell of yours heals 30).
const AFF_NEED = 3,
  AFF_DMG = 40,
  AFF_HP = 30,
  EFF_NEED = 3,
  EFF_HOST = 40,
  EFF_HP = 30;
const powReady = (g, pi, kind) => {
  const w = g.p[pi].pw;
  return !!w && !g.over && w.kind === kind && w.ch >= (kind === 'B' ? AFF_NEED : EFF_NEED);
};
function pwAffinity(g, pi, t) {
  if (!powReady(g, pi, 'B') || !t || !g.p[pi].im.includes(t) || !t.c.tags.has('B cell')) return false;
  const w = g.p[pi].pw;
  w.ch = 0;
  t.fl.aff = g.t;
  t.hp += AFF_HP;
  EV(g, {t: 'surge', pi, pos: [posOf(g, t)], label: 'AFFINITY MATURATION'});
  L(g, `${nm(g, pi)} unleashes Affinity maturation on ${t.c.name}: +${AFF_DMG} damage this turn, +${AFF_HP} HP.`);
  return true;
}
function pwEffer(g, pi) {
  if (!powReady(g, pi, 'M')) return false;
  const p = g.p[pi],
    w = p.pw;
  w.ch = 0;
  p.host = Math.min(p.hmax, p.host + EFF_HOST);
  const hit = [];
  for (const x of p.im)
    if (x.c.lin.includes('Myeloid')) {
      x.hp = healTo(x, EFF_HP);
      hit.push(posOf(g, x));
    }
  EV(g, {t: 'surge', pi, pos: hit, label: 'EFFEROCYTOSIS'});
  L(g, `${nm(g, pi)} unleashes Efferocytosis: Host +${EFF_HOST}, every Myeloid cell +${EFF_HP} HP.`);
  return true;
}
function gzReady(g, pi) {
  const w = g.p[pi].pw;
  return !!w && !g.over && (w.kind || 'T') === 'T' && w.gz >= GZ_NEED; // v46: Granzyme Strike belongs to the T cell deck only
}
function gzOk(g, pi, t) {
  const w = g.p[pi].pw;
  if (!w || !gzReady(g, pi) || !t) return false;
  if (isPD(t.c) && (w.noPd || t.c.bsl >= 3)) return false;
  return g.p[t.owner].im.includes(t) || g.p[t.owner].pd.includes(t);
}
function pwGranzyme(g, pi, t) {
  if (!gzOk(g, pi, t)) return false;
  const w = g.p[pi].pw;
  w.gz = 0;
  w.used = true;
  L(g, `${nm(g, pi)} fires Granzyme Strike on ${t.c.name}.`);
  EV(g, {t: 'gz', pos: posOf(g, t)});
  destroy(g, t, pi, 'Granzyme Strike');
  return true;
}
// ---- v42 experimental duel-rule variants (simulation only). Everything is off unless cfg.xv is set:
// xv.hopen: immune cells may hit the Host directly when the enemy has no immune cell in play
// xv.hlow: ... or when the enemy Host is below this fraction of its maximum (guard is ignored)
// xv.t2ap / xv.t2sac / xv.t2d: Tier 2 costs +AP / needs a card discarded from the hand / hits +damage
// xv.fin = {type:'host'|'kill', n, need, minap, dmg, per}: finisher cards added to both decks
// xv.wk: a Pathogen/Disease of BSL >= wk counts 2 kills
let BSL4K = 2; // v73: a BSL 4 card is stronger, but its loss counts as 2 knockouts
const kw = (g, c) => (c.bsl === 4 && c.cat !== 'Cell' ? BSL4K : g.cfg && g.cfg.xv && g.cfg.xv.wk && c.bsl >= g.cfg.xv.wk ? 2 : 1);
const HOSTDUM = {c: {tags: new Set(), name: 'Host', cat: 'Host'}, att: [], fl: {}};
const XVDEF = {hopen: 1}; // standard rule since v43: immune cells may hit the Host when the enemy has no immune cell on the board
function hostOpen(g, pi) {
  const xv = (g.cfg && g.cfg.xv) || XVDEF;
  const o = g.p[1 - pi];
  if (xv.hkmin && g.p[pi].kills < xv.hkmin) return false; // needs this many kills before cells may hit the Host
  const nIm = o.im.filter(x => !x.fl.inert).length;
  if (xv.hand) return !nIm && o.host < o.hmax * xv.hand; // Host open only when the enemy has no immune cell AND its Host is below this fraction
  if (xv.hpd && !o.pd.length) return !(xv.hkmin && g.p[pi].kills < xv.hkmin); // Host open when the enemy has no Pathogen/Disease on board
  return !!((xv.hopen && !nIm) || (xv.hlow && o.host < o.hmax * xv.hlow && g.p[pi].kills >= (xv.hlk || 0)));
}
function hostAtkOk(x, ai) {
  const a = x.c.atks[ai];
  return !x.fl.mal && a[0] !== 'Guard' && a[2] > 0 && x.c.name !== 'Germinal center B cell' && x.c.name !== 'Bone marrow transplant';
}
function hostDmg(g, pi, x, ai) {
  if (x.fl.exh) return 0;
  let base = x.c.atks[ai][2] - (x.fl.weak || 0) - weak72(g, pi, null) - hep76(g, x) + (x.fl.shm || 0); // shm: Somatic hypermutation boost / bnAb aura
  if (x.c.name === 'Long-lived plasma cell') base += 10 * g.p[pi].kills;
  if (surgeFor(g, pi, x.c)) base += SURGE_DMG;
  const xv = g.cfg && g.cfg.xv;
  if (xv && xv.t2d && x.c.tier === 2) base += xv.t2d;
  return Math.max(0, base + atkExtra(g, pi, x, HOSTDUM)[0]);
}
function mkFin(f) {
  const b = C['TNF'] || Object.values(C).find(c => c.cat === 'Molecule'); // v48z27: template object (Antibiotic was parked)
  return Object.assign({}, b, {
    id: 'FIN',
    name: f.type === 'kill' ? 'Finisher: Cytotoxic Strike' : 'Finisher: Cytokine Storm',
    sub: 'Finisher',
    tags: new Set(),
    ap: f.minap || 4,
    atks: [],
    fin: Object.assign({minap: 4, need: 3, dmg: 60, per: 25}, f),
    fx: 'Finisher'
  });
}
function finDmg(g, pi, c) {
  return c.fin.dmg + c.fin.per * g.p[pi].im.length;
}
function atkCost(g, pi, x, ai) {
  const b = Math.max(0, x.c.atks[ai][1] - (g.p[pi].tb.atkred || 0) - (surgeFor(g, pi, x.c) ? 1 : 0));
  return x.c.name === 'Memory CD8 T cell' && x.fl.rcl != null && g.t - x.fl.rcl <= RECALLT
    ? Math.min(1, b)
    : b;
}
const canMature = p => p.hand.concat(p.deck).some(y => y.name === 'Mature dendritic cell');
function doAttack(g, pi, x, ai, t) {
  const p = g.p[pi],
    c = x.c,
    n = c.name,
    a = c.atks[ai];
  const ac = atkCost(g, pi, x, ai);
  p.ap -= ac;
  if (g.tm && g.tm[pi]) {
    g.tm[pi].atk++;
    g.tm[pi].apa += ac;
  }
  x.fl.att = g.t;
  L(g, `${nm(g, pi)}'s ${n} uses ${a[0]}.`);
  if (t === 'host') {
    const hd72 = hostDmg(g, pi, x, ai);
    g.p[1 - pi].calm = 0;
    hostHit(g, pi, x, hd72); // v58: the Host takes the same damage as the preview (licence, affinity, Tfh... included)
    x.fl.weak = 0;
    return;
  }
  if (t) EV(g, {t: 'atk', from: posOf(g, x), to: posOf(g, t), fam: famOf(c)});
  if (a[0] === 'Guard') {
    x.fl.guard = true;
    EV(g, {t: 'guard', pos: posOf(g, x)});
    p.host = Math.min(p.hmax, p.host + 10);
    L(g, `${c.name} guards and heals the Host 10.`);
    if (n === 'Subcapsular sinus macrophage' && !x.fl.relay) {
      x.fl.relay = 1; // v75: only the first Guard of this card
      const k = findDeck(p, y => y.sub === 'Antibody');
      if (k >= 0) {
        const y = p.deck.splice(k, 1)[0];
        addHand(g, p, y);
        L(g, `${nm(g, pi)} fetches ${y.name} (antigen relay).`);
      }
    }
    return;
  }
  if (a[0] === 'Mature') { // v79: the immature DC becomes a Mature DC taken from the hand, else from the deck
    const f = y => y.name === 'Mature dendritic cell', h = p.hand.findIndex(f), k = h < 0 ? findDeck(p, f) : -1;
    const y = h >= 0 ? p.hand.splice(h, 1)[0] : k >= 0 ? p.deck.splice(k, 1)[0] : null;
    if (y) newCell(g, pi, y, x).fl.att = g.t;
    return;
  }
  if (n === 'Germinal center B cell') {
    const k = findDeck(p, y => y.tags.has('B cell') || y.cat === 'Antibody / complement');
    if (k >= 0) {
      const y = p.deck.splice(k, 1)[0];
      addHand(g, p, y);
      L(g, `${nm(g, pi)} fetches ${y.name}.`);
    }
    return;
  }
  if (n === 'Bone marrow transplant') {
    if (p.im.length) {
      const y = p.im.reduce((m, z) => (z.hp / z.c.hp < m.hp / m.c.hp ? z : m));
      y.hp = healTo(y, 50);
      L(g, `${y.c.name} is healed by 50.`);
    }
    return;
  }
  const d = atkDmg(g, pi, x, t, ai);
  g.p[1 - pi].calm = 0; // v72 Early tolerance is used
  x.fl.weak = 0;
  if (n === 'Treg cell') t.fl.weak = 10;
  const hp0 = t.hp,
    dealt = applyDamage(g, pi, t, d, n, x);
  if (n === 'CAR T cell' && !onBoard(g, t) && dealt > hp0 && !g.over) {
    // v58 Bystander damage (v59b: Pathogens and Diseases too)
    const o = g.p[1 - pi],
      sp = wallCut(g, 1 - pi, dealt - hp0);
    if (sp > 0) {
      o.host -= sp;
      EV(g, {t: 'host', pi: 1 - pi, d: sp, src: null});
      L(g, `Bystander damage: ${nm(g, 1 - pi)}'s Host takes ${sp}.`);
      hostDown(g, pi, o);
    }
  }
  // v58 Serial killing: with a Th1 cell on the board, a CD8 cell that destroys an enemy card can attack once more (once per turn)
  if (c.tags.has('CD8') && x.fl.sk !== g.t && !g.over && !onBoard(g, t) && onBoard(g, x) && p.im.some(y => y.c.name === 'Th1 cell')) {
    x.fl.sk = g.t;
    x.fl.att = 0;
    EV(g, {t: 'lab', pos: posOf(g, x), txt: 'Serial killing'});
    L(g, `Serial killing: ${n} can attack again.`);
  }
  if (INFATK.has(n) && onBoard(g, t)) applyInf(g, t);
  else if (c.atks.some(z => z[0] === 'Guard') && p.im.some(z => z.c.name === 'Multinucleated giant cell') && onBoard(g, t)) applyInf(g, t); // v47 Leader aura Smouldering wall
  if (n === 'M2 macrophage' && p.im.length) {
    const y = p.im.reduce((m, z) => (z.hp / z.c.hp < m.hp / m.c.hp ? z : m));
    y.hp = healTo(y, 20);
  }
  if (n === 'ILC2' && !isPD(t.c) && onBoard(g, t) && !g.over && !t.fl.stunned && !(t.fl.stun > 0)) {
    t.fl.stun = 1; // v79 Paralysis: a cell still paralysed cannot be paralysed again
    EV(g, {t: 'lab', pos: posOf(g, t), txt: 'Paralysed'});
    L(g, `Paralysis: ${t.c.name} cannot attack or Guard next turn.`);
  }
  if (n === 'Neutrophil' && a[0].startsWith('NET') && p.im.includes(x)) destroy(g, x, 1 - pi);
  if (n === 'Lupus neutrophil' && p.im.includes(x)) {
    x.hp -= 10;
    L(g, `${c.name} loses 10 HP.`);
    if (x.hp <= 0) destroy(g, x, 1 - pi);
  }
}
const ABPOW = {
  Neutrophil: 6,
  Eosinophil: 8,
  'Mast cell': 8,
  'NK cell': 8,
  'Naive B cell': 10,
  'B-1 cell': 8,
  'Mature dendritic cell': 14,
  'Th1 cell': 10,
  'Th2 cell': 8,
  'Treg cell': 8,
  Plasmablast: 8,
  'M2 macrophage': 6,
  'CD56bright NK cell': 16,
  'Tfh cell': 14,
  'Long-lived plasma cell': 26,
  'Plasma cell': 22,
  'Plasmacytoid DC': 8,
  'Immature dendritic cell': 5,
  ILC2: 10,
  'Memory CD4 T cell': 20,
  'Tissue-resident CD8 T cell': 10,
  'Adaptive NK cell': 8,
  'Germinal center B cell': 20,
  'CAR T cell': 24,
  'Bone marrow transplant': 26,
  'Engineered Treg': 20,
  'Naive CD4 T cell': 3,
  'Naive CD8 T cell': 3
};
function cellPower(c) {
  let b = c.atks.length ? Math.max(...c.atks.map(a => a[2])) : 0;
  if (c.name === 'Germinal center B cell') b = 22;
  if (c.name === 'Bone marrow transplant') b = 25;
  return b * 0.9 + c.hp * 0.12 + (ABPOW[c.name] || 0);
}

function mulligan(g, pi, cards) {
  const p = g.p[pi];
  let n = 0;
  for (const c of cards) {
    const k = p.hand.indexOf(c);
    if (k >= 0) {
      if (g.tm && g.tm[pi]) g.tm[pi].mull.push(c.name);
      p.deck.push(p.hand.splice(k, 1)[0]);
      n++;
    }
  }
  if (n) {
    shuffle(p.deck);
    draw(g, pi, n);
    L(g, `${nm(g, pi)} replaces ${n} card(s).`);
  }
}
function aiMulligan(g, pi) {
  const p = g.p[pi];
  const t1 = p.hand.filter(c => c.cat === 'Cell' && c.tier === 1).length;
  const pds = p.hand.filter(isPD);
  const bad = [];
  for (const c of p.hand) {
    let s = 0;
    if (g.keep && g.keep.includes(c.name)) continue;
    if (c.cat === 'Cell' && c.tier > 1 && t1 < 2) s = 3;
    else if (isPD(c) && pds.length > 1 && c !== pds.reduce((m, x) => (pdValue(x) > pdValue(m) ? x : m)))
      s = 2;
    else if (c.ap >= 3 && c.cat !== 'Cell') s = 1;
    if (s) bad.push([s, c]);
  }
  bad.sort((a, b) => b[0] - a[0]);
  mulligan(
    g,
    pi,
    bad.slice(0, 3).map(x => x[1])
  );
}

// v48: Fuel is replaced by a Trigger (Exhaustion, Flare, Shield) written on each Disease card (`trig` in cards.json), chosen to fit the
// disease. It is on while enough cells of its family are on the owner's board. Allergic rhinitis, SCID and the Pathogens have none.
let TRIGGER = true;
const TRIGDEF = {
  exh: {n: 2, f: c => c.cat === 'Cell' && (c.tags.has('CD8') || /\(IEL\)|Tissue-resident CD8|Gamma-delta/.test(c.name))},
  flare: {n: 3, f: c => c.cat === 'Cell' && /acrophage|Kupffer|onocyte|Neutrophil|giant cell/.test(c.name)},
  shield: {n: 3, f: c => c.cat === 'Cell' && c.tags.has('B cell')}
};
const TRIGTXT = {
  exh: 'Exhaustion: the paid attack of your Disease stuns the cell it hits (it cannot attack on its next turn).',
  flare: 'Flare: the paid attack of your Disease deals +20 damage.',
  shield: 'Shield: your Host takes 10 less damage from each attack.'
};
const trigDisease = c => !!c && c.cat === 'Disease' && c.name !== 'Allergic rhinitis (hay fever)';
function trigOn(g, pi, k) {
  const p = g.p[pi];
  if (!TRIGGER || !k) return false;
  const d = TRIGDEF[k];
  return p.im.filter(y => d.f(y.c)).length >= d.n;
}
// Flare bonus on the paid attack of a Disease (kept under its old name for the callers)
function fuelBonus(g, pi, x) {
  return grow72(g, x) + (trigDisease(x.c) && x.c.trig === 'flare' && trigOn(g, pi, 'flare') ? 20 : 0);
}
// v79 Blood stage: Plasmodium hits Myeloid cells harder
const plasM = (x, t) => (x.c.name === 'Plasmodium falciparum' && t && t.c && t.c.lin && t.c.lin.includes('Myeloid') ? 10 : 0);
function pdAttack(g, pi, x, t) {
  pdAttack0(g, pi, x, t);
  if (x.c.name === 'HIV' && !g.over) {
    const f = foes72(g, pi); // v79: CD4 depletion is the paid attack
    if (f.length) hit72(g, pi, pick(f), 20, 'CD4 depletion');
  }
}
function pdAttack0(g, pi, x, t) {
  const p = g.p[pi],
    a0 = x.c.atks[1],
    fb = fuelBonus(g, pi, x),
    a = [a0[0], a0[1], a0[2] + fb];
  if (fb > grow72(g, x)) L(g, `Flare: ${x.c.name} gains +${fb} damage.`);
  p.ap -= a[1];
  if (g.tm && g.tm[pi]) {
    g.tm[pi].atk++;
    g.tm[pi].apa += a[1];
  }
  x.fl.att = g.t;
  L(g, `${nm(g, pi)}'s ${x.c.name} uses ${a[0]}.`);
  if (t !== 'host')
    EV(g, {t: 'atk', from: posOf(g, x), to: posOf(g, t), fam: 'pd', pf: pfamOf(x.c), paid: true});
  if (t === 'host') {
    g.paid = true;
    hostHit(g, pi, x, a[2]);
    g.paid = false;
  } else {
    applyDamage(g, pi, t, calc(g, pi, t, a[2] + plasM(x, t), x.c.tags, 'Pathogen'), a[0], x, 'atk');
    if (trigDisease(x.c) && x.c.trig === 'exh' && trigOn(g, pi, 'exh') && g.p[1 - pi].im.includes(t) && t.hp > 0) {
      t.fl.stun = Math.max(t.fl.stun || 0, 1);
      L(g, `Exhaustion: ${t.c.name} is stunned and cannot attack on its next turn.`);
    }
  }
}
