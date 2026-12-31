/* RULES ENGINE (part 2) - what a card DOES when played from the hand, plus the AI.
  handModes(g,pi,card) lists the choices a card offers; execMode runs one; playPD plays Pathogen/Disease cards.
  `pool()` computes the legal targets of a mode. aiTurn/aiImmune/aiPlayPD is the computer opponent. legalDeckCheck = deck rules.
  To change what a Molecule/Antibody card does, look for its card NAME in this file. */
// ---------------------------------------------------------------- hand card modes
let PERF = 60,
  PERFB = 30;
let CSV = 30,
  CSPD = 60,
  DEGRED = 1,
  DEGV = 13;
const LYM = c =>
  c.cat === 'Cell' &&
  (c.lin.includes('T cell') ||
    c.lin.includes('B cell') ||
    c.lin.includes('Innate lymphoid') ||
    c.tags.has('NK'));
const pullOff = (g, t) => {
  const ow = t.owner,
    po = g.p[ow];
  const k = po.im.indexOf(t);
  if (k < 0) return false;
  po.im.splice(k, 1);
  licSync(g);
  EV(g, {t: 'ret', card: t.c, pi: ow});
  for (const [ac, own] of t.att) g.p[own].disc.push(ac);
  for (const ac of t.ab || []) po.disc.push(ac);
  return true;
};
const mk = (tag, amt, turns, uses, cat, kind) => ({
  pred: cat ? c => c.cat === cat : tag ? c => c.tags.has(tag) : c => true,
  amt,
  turns: turns === undefined ? null : turns,
  uses: uses === undefined ? null : uses,
  kind: kind || 'def',
  lab: `−${amt} from ${tag || cat || 'all attacks'}${turns != null ? ` (${turns} turn${turns > 1 ? 's' : ''})` : uses != null ? ` (next ${uses} hit${uses > 1 ? 's' : ''})` : ''}`
});
function threat(o, tag, cat) {
  let s = 0;
  for (const x of o.pd) {
    if (tag && !x.c.tags.has(tag)) continue;
    if (cat && x.c.cat !== cat) continue;
    s += x.c.atks.length ? x.c.atks[0][2] : 0;
  }
  return s;
}
function pool(g, pi, m) {
  const p = g.p[pi],
    o = g.p[1 - pi];
  const oim = o.im.filter(x => !x.fl.inert); // v46: the enemy bacteraemia bacterium is not targetable
  let a =
    m.pool === 'epd'
      ? o.pd.concat(oim.filter(x => isPD(x.c))) // a lymphoma that took its immune slot (mission 14) is still a Disease
      : m.pool === 'eany'
        ? o.pd.concat(oim, p.im.filter(x => x.fl.inert)) // ...but your own damage molecules may clear your own bacterium
        : m.pool === 'own'
          ? p.im
          : m.pool === 'ownpd'
            ? p.pd
            : [];
  return m.ok ? a.filter(m.ok) : a;
}
function pdNeed(c) {
  return [0, 0, 1, 2, 3][c.bsl];
}
const WAIT75 = 'A cell cannot evolve on the turn it arrives or evolves. Wait for your next turn.';
const fresh75 = (g, x) => x.born === g.t || x.fl.came === g.t;
function handModes0(g, pi, card) {
  const p = g.p[pi],
    o = g.p[1 - pi],
    n = card.name,
    cost = costOf(g, pi, card),
    tg = card.tags,
    M = [];
  const rc = p.im.filter(x => ready(g, x));
  const nready = f => rc.filter(x => f(x.c)).length;
  const mode = (label, pool_, ok, run, val, extra) =>
    M.push(Object.assign({label, cost, pool: pool_, ok, run, val: val || (() => 0)}, extra || {}));
  const dmg = (label, base, filt, pdonly, extra, xval, ign) =>
    mode(
      label,
      pdonly ? 'epd' : 'eany',
      filt,
      t => {
        applyDamage(g, pi, t, calc(g, pi, t, base, tg, 'Molecule', ign), n, null, 'mol');
        if (extra) extra(t);
      },
      t => {
        const d = calc(g, pi, t, base, tg, 'Molecule', ign);
        return d > 0 ? scoreHit(t, d) + (xval || 0) : 0;
      },
      {pv: t => calc(g, pi, t, base, tg, 'Molecule', ign)}
    );
  const healWorst = amt => {
    if (p.im.length) {
      const y = p.im.reduce((m, z) => (z.hp / z.c.hp < m.hp / m.c.hp ? z : m));
      y.hp = healTo(y, amt);
    }
  };
  if (n === 'Opsonization') {
    const tgts = () => [...o.pd, ...o.im].filter(t => t.att.some(z => z[1] === pi));
    mode(
      'Every antibody or Complement card you attached to enemy cards becomes 20 damage to its target',
      null,
      null,
      () => {
        for (const t of tgts()) {
          const mine = t.att.filter(z => z[1] === pi);
          t.att = t.att.filter(z => z[1] !== pi);
          for (const z of mine) p.disc.push(z[0]);
          applyDamage(g, pi, t, calc(g, pi, t, 20 * mine.length, tg, 'Molecule'), n, null, 'mol');
        }
      },
      () => tgts().reduce((m, t) => m + t.att.filter(z => z[1] === pi).length, 0) * 7,
      {can: () => tgts().length > 0, why: 'Needs an antibody or Complement card of yours attached to an enemy card.'}
    );
    return M;
  }
  if (isPD(card)) {
    return [
      {label: 'Play (free)', cost: 0, pool: null, pd: true, run: () => {}, val: () => pdValue(card), ok: null}
    ];
  }
  if (card.cat === 'Cell') {
    if (card.tier === 1)
      mode(
        'Play',
        null,
        null,
        () => newCell(g, pi, card),
        () => (freeSlotFor(p, card) ? cellPower(card) * 1.1 : 0)
      );
    else
      mode(
        'Evolve',
        'own',
        t => t.c.cat === 'Cell' && evOk(card, t.c) && !fresh75(g, t) && t.fl.noevo !== g.t && !(card.tier === 3 && g.cfg.xv && g.cfg.xv.t3cap && p.im.some(y => y.c.tier === 3)),
        t => newCell(g, pi, card, t),
        t => {
          const lic =
            LIC && card.name === 'Th1 cell'
              ? p.im.filter(x => x !== t && licensable(x.c) && !x.fl.lic).length * 9
              : 0;
          const sk = card.name === 'Th1 cell' && !p.im.some(x => x.c.name === 'Th1 cell') ? p.im.filter(x => x !== t && x.c.tags.has('CD8') && x.c.tier >= 2).length * 5 : 0; // v58 Serial killing
          const g_ = sk + cellPower(card) - cellPower(t.c) * (t.hp / Math.max(1, t.c.hp)) + lic + (card.leader ? 30 : 0); // v47: the AI wants its Leader out
          return g_ > 4 ? g_ * 1.1 : 0;
        }
      );
    // v75c: say why when the only matching cell has just arrived
    if (card.tier > 1 && p.im.some(t => evOk(card, t.c) && fresh75(g, t)) && !p.im.some(t => evOk(card, t.c) && !fresh75(g, t)))
      M[M.length - 1].why = WAIT75;
    return M;
  }
  if (card.fin) {
    const f = card.fin,
      ok = p.im.length >= f.need && p.ap >= f.minap;
    if (f.type === 'kill')
      mode(
        'Finisher: destroy the enemy Pathogen/Disease',
        null,
        null,
        () => {
          const t = o.pd[0];
          if (t) destroy(g, t, pi, 'Finisher');
        },
        () => {
          const t = o.pd[0];
          if (!ok || !t) return 0;
          const wins = p.kills + kw(g, t.c) >= winOf(g, pi);
          return wins ? 1000 : f.loose && p.kills + kw(g, t.c) >= winOf(g, pi) - 1 ? 30 : 0;
        }
      );
    else
      mode(
        `Finisher: ${f.dmg} + ${f.per} per cell damage to the Host`,
        null,
        null,
        () => {
          const src = p.im.reduce((m, z) => (z.c.atks.length && z.hp > m.hp ? z : m), p.im[0]);
          if (src) hostHit(g, pi, src, finDmg(g, pi, card));
        },
        () => {
          const d = finDmg(g, pi, card);
          if (!ok) return 0;
          return d >= o.host ? 1000 : f.loose && d >= o.host * 0.6 ? 30 : 0;
        }
      );
    return M;
  }
  if (card.cat === 'Molecule') {
    switch (n) {
      case 'IL-2': {
        // v47: evolve one of your Tier 1 cells on the board into a Tier 2 cell from your deck, for free
        const evK = t => findDeck(p, x => x.cat === 'Cell' && x.tier === 2 && evOk(x, t.c));
        mode(
          'Evolve a Tier 1 cell from your deck for free',
          'own',
          t => t.c.cat === 'Cell' && t.c.tier === 1 && t.fl.noevo !== g.t && evK(t) >= 0,
          t => {
            const k = evK(t);
            if (k >= 0) newCell(g, pi, p.deck.splice(k, 1)[0], t);
          },
          t => {
            const k = evK(t);
            return k >= 0 ? Math.max(4, cellPower(p.deck[k]) - cellPower(t.c) * (t.hp / Math.max(1, t.c.hp))) * 1.3 : 0;
          }
        );
        mode(
          'Choose a card: it heals 40',
          'own',
          t => t.hp < t.c.hp - 10,
          t => {
            t.hp = healTo(t, 40);
          },
          t => Math.min(14, (t.c.hp - t.hp) / 3)
        );
        break;
      }
      case 'IFN-g':
        {
          const okI = t => t.c.tags.has('Phagocyte') || t.c.tags.has('T cell'),
            nI = p.im.filter(okI).length;
          if (nI >= 2)
            mode(
              'Choose 2 Phagocyte or T cells: +20 this turn',
              'own',
              okI,
              ts => {
                for (const t of ts) t.fl.ifng = g.t;
              },
              t => 14,
              {multi: 2}
            );
          else if (nI === 1)
            mode(
              'Choose a Phagocyte or T cell: +20 this turn',
              'own',
              okI,
              t => {
                t.fl.ifng = g.t;
              },
              t => 14
            );
        }
        dmg('30 damage to a Virus', 30, t => t.c.tags.has('Virus'), true);
        break;
      case 'TNF':
        mode(
          '20 to the enemy Host and the enemy Pathogen/Disease, +1 Inflammation',
          null,
          null,
          () => {
            const wd = wallCut(g, 1 - pi, 20);
            o.host -= wd;
            EV(g, {t: 'host', pi: 1 - pi, d: wd, src: null});
            hostDown(g, pi, o);
            for (const t of [...o.pd]) {
              applyDamage(g, pi, t, calc(g, pi, t, 20, tg, 'Molecule'), n, null, 'mol');
              if (o.pd.includes(t)) applyInf(g, t);
            }
            for (const t of [...p.im.filter(x => x.fl.inert)]) applyDamage(g, pi, t, 20, n, null, 'mol'); // v46: also burns your own bacteraemia bacterium
          },
          () => 10 + 14 * o.pd.length + (p.im.some(x => x.fl.inert) ? 8 : 0)
        );
        break;
      case 'IL-4':
        if (findDeck(p, x => x.name === 'IgE') >= 0)
          mode(
            'Attach an IgE from your deck',
            null,
            null,
            () => {
              const k = findDeck(p, x => x.name === 'IgE'),
                cd = p.deck.splice(k, 1)[0],
                t = pickAttachTarget(g, pi, cd);
              if (t) t.att.push([cd, pi]);
              else p.disc.push(cd);
              g.th2ev++;
            },
            () => 12
          );
        break;
      case 'IL-6':
        mode(
          'Choose an immune card: it heals 30, then draw 1',
          'own',
          t => t.hp < t.c.hp,
          t => {
            t.hp = healTo(t, 30);
            draw(g, pi, 1);
          },
          t => 10 + (t.c.hp - t.hp > 15 ? 8 : 0) + (t.hp / t.c.hp < 0.5 ? 3 : 0)
        );
        mode(
          'Draw 1 (no damaged card to heal)',
          null,
          null,
          () => draw(g, pi, 1),
          () => 10,
          {can: () => !p.im.some(x => x.hp < x.c.hp)}
        );
        break;
      case 'IL-10':
        mode(
          'Cancel the last enemy vaccine, heal Tregs 10, remove 1 Inflammation',
          null,
          null,
          () => {
            const v = o.mods.filter(m => m.kind === 'vac');
            if (v.length) o.mods.splice(o.mods.indexOf(v[v.length - 1]), 1);
            for (const x of p.im)
              if (x.c.name === 'Treg cell' || x.c.name === 'Naive Treg' || x.c.name === 'Engineered Treg')
                x.hp = healTo(x, 10);
            const y = [...p.pd, ...p.im]
              .filter(z => z.fl.inf && z.fl.inf.s > 0)
              .sort((a, b) => b.fl.inf.s - a.fl.inf.s)[0];
            if (y) {
              y.fl.inf.s--;
              if (!y.fl.inf.s) y.fl.inf = null;
            }
          },
          () =>
            (o.mods.some(m => m.kind === 'vac') ? 12 : 0) + ([...p.pd, ...p.im].some(z => z.fl.inf) ? 10 : 0)
        );
        break;
      case 'IL-12': {
        const f = x => x.name === 'NK cell' || x.name === 'Naive CD4 T cell';
        if (canFrom(p, f))
          mode(
            'Play an NK cell or Naive CD4 T from your deck',
            null,
            null,
            () => {
              playFromDeck(g, pi, f);
            },
            () => 20
          );
        break;
      }
      case 'IL-17': {
        const f17 = () => p.im.filter(x => (x.c.name === 'Th17 cell' || /neutrophil/i.test(x.c.name)) && ready(g, x) && x.fl.att !== g.t);
        mode(
          'Your Th17 cells and Neutrophils deal +20 this turn',
          null,
          null,
          () => {
            p.tb.th17 = (p.tb.th17 || 0) + 20;
            p.tb.neut = (p.tb.neut || 0) + 20;
          },
          () => 9 * f17().length
        );
        break;
      }
      case 'TGF-b':
        mode(
          'Target enemy immune card deals -20 next attack',
          'eany',
          t => t.c.cat === 'Cell',
          t => {
            t.fl.weak = 20;
          },
          () => 8
        );
        {
          const reg = x => x.name === 'Treg cell' || x.name === 'Engineered Treg' || /tissue-resident|\bTRM\b/i.test(x.name);
          if (findDeck(p, x => reg(x) && !x.leader) >= 0)
            mode(
              'Take a Treg or a TRM from your deck',
              null,
              null,
              () => {
                const k = findDeck(p, x => reg(x) && !x.leader);
                if (k >= 0) p.hand.push(p.deck.splice(k, 1)[0]);
              },
              () => (p.hand.length < 10 ? 9 : 0),
              {can: () => p.hand.length < 10, why: 'Your hand is full.'}
            );
        }
        break;
      case 'IFN-a/b': {
        const hm = () => p.mods.push(mk('Virus', 10, 2, null, null, 'def'));
        mode(
          '20 damage to a Virus + Host shield',
          'epd',
          t => t.c.tags.has('Virus'),
          t => {
            applyDamage(g, pi, t, calc(g, pi, t, 20, tg, 'Molecule'), n, null, 'mol');
            hm();
          },
          t => {
            const d = calc(g, pi, t, 20, tg, 'Molecule');
            return d > 0 ? scoreHit(t, d) + 4 : 0;
          }
        );
        mode('Host takes -10 from Virus for 2 turns', null, null, hm, () =>
          threat(o, 'Virus') > 0 ? 10 : 0
        );
        break;
      }
      case 'IL-15':
        mode(
          'NK cells +20 and heal 10, draw 1',
          null,
          null,
          () => {
            p.tb.nk = (p.tb.nk || 0) + 20;
            for (const x of p.im) if (x.c.tags.has('NK')) x.hp = healTo(x, 10);
            draw(g, pi, 1);
          },
          () => nready(c => c.tags.has('NK')) * 16 + 7
        );
        break;
      case 'IL-5':
        mode(
          'Eosinophils and ILC2 +20 this turn, draw 1',
          null,
          null,
          () => {
            p.tb.eos = (p.tb.eos || 0) + 20;
            g.th2ev++;
            draw(g, pi, 1);
          },
          () => nready(c => c.name === 'Eosinophil' || c.name === 'ILC2') * 16 + 7
        );
        break;
      case 'CCL2 (MCP-1)': {
        const f = x => x.name === 'Monocyte' || x.name === 'Inflammatory monocyte';
        if (canFrom(p, f))
          mode(
            'Play a monocyte from your deck',
            null,
            null,
            () => playFromDeck(g, pi, f),
            () => 14
          );
        mode(
          'Heal a macrophage 40',
          'own',
          t => /macrophage|Kupffer/i.test(t.c.name) && t.hp < t.c.hp,
          t => {
            t.hp = healTo(t, 40);
          },
          t => Math.min(16, (t.c.hp - t.hp) / 2.5)
        );
        break;
      }
      case 'IL-1b':
        mode(
          '10 damage and Inflammation',
          'eany',
          null,
          t => {
            applyDamage(g, pi, t, calc(g, pi, t, 10, tg, 'Molecule'), n, null, 'mol');
            if (onBoard(g, t)) applyInf(g, t);
          },
          t => 8 + (isPD(t.c) ? 8 : 0) + t.hp * 0.05
        );
        break;
      case 'IL-18':
        mode(
          'NK and innate lymphoid cards +20 this turn',
          null,
          null,
          () => {
            p.tb.nk = (p.tb.nk || 0) + 20;
            p.tb.inn76 = (p.tb.inn76 || 0) + 20;
          },
          () => nready(c => c.tags.has('NK') || c.lin.includes('Innate lymphoid')) * 12
        );
        break;
      case 'Histamine':
        mode(
          '10 damage and Inflammation to a Pathogen/Disease',
          'epd',
          null,
          t => {
            applyDamage(g, pi, t, calc(g, pi, t, 10, tg, 'Molecule'), n, null, 'mol');
            if (onBoard(g, t)) applyInf(g, t);
          },
          t => 12
        );
        break;
      case 'Leukotriene B4':
        mode(
          'Inflammation, fetch a Neutrophil',
          'eany',
          null,
          t => {
            applyInf(g, t);
            const k = findDeck(p, x => x.name === 'Neutrophil');
            if (k >= 0) addHand(g, p, p.deck.splice(k, 1)[0]);
          },
          t => 10 + (isPD(t.c) ? 6 : 0)
        );
        break;
      case 'BAFF':
        mode(
          'Your B cells get +20 HP for the rest of the game',
          null,
          null,
          () => {
            for (const x of p.im)
              if (x.c.tags.has('B cell')) {
                x.hp += 20;
                x.fl.baff = (x.fl.baff || 0) + 20;
              }
          },
          () => 7 * p.im.filter(x => x.c.tags.has('B cell')).length,
          {can: () => p.im.some(x => x.c.tags.has('B cell')), why: 'Needs a B cell on your board.'}
        );
        break;
      case 'IL-21':
        const il21 = t => {
          const k = p.hand.findIndex(x => x.cat === 'Antibody / complement');
          if (k >= 0) {
            const tt = pickAttachTarget(g, pi, p.hand[k]);
            if (tt) tt.att.push([p.hand.splice(k, 1)[0], pi]);
          }
          if (t) t.hp = healTo(t, 20);
          p.tb.bcell = (p.tb.bcell || 0) + 10;
        };
        const il21v = () =>
          (p.hand.some(x => x.cat === 'Antibody / complement') ? 14 : 0) +
          nready(c => c.tags.has('B cell')) * 5;
        mode(
          'Free antibody from hand, choose a B cell to heal 20, B cells +10',
          'own',
          t => t.c.tags.has('B cell'),
          t => il21(t),
          t => il21v() + Math.min(20, t.c.hp - t.hp) * 0.3
        );
        mode(
          'Free antibody from hand, B cells +10 (no B cell on your side)',
          null,
          null,
          () => il21(null),
          il21v,
          {can: () => !p.im.some(x => x.c.tags.has('B cell'))}
        );
        break;
      case 'CD40L':
        mode(
          'B cells +20 this turn',
          null,
          null,
          () => {
            p.tb.bcell = (p.tb.bcell || 0) + 20;
          },
          () => nready(c => c.tags.has('B cell')) * 12
        );
        break;
      case 'GM-CSF': {
        const m2 = x => x.cat === 'Cell' && x.tier === 2 && x.lin.includes('Myeloid');
        mode(
          'Take a Tier 2 Myeloid cell from your deck',
          null,
          null,
          () => {
            const k = findDeck(p, m2);
            if (k >= 0) addHand(g, p, p.deck.splice(k, 1)[0]);
          },
          () => (findDeck(p, m2) >= 0 ? 10 : 0)
        );
        break;
      }
      case 'IL-8':
        mode(
          'Inflammation on up to 2 enemy cards',
          'eany',
          t => !UNTARGET.has(t.c.name),
          ts => {
            for (const t of ts) if (onBoard(g, t)) applyInf(g, t);
            p.tb.neut = (p.tb.neut || 0) + 10;
          },
          t => 10 + (isPD(t.c) ? 6 : 0),
          {multi: 2}
        );
        mode(
          'Inflammation on 1 enemy card',
          'eany',
          t => !UNTARGET.has(t.c.name),
          t => {
            applyInf(g, t);
            p.tb.neut = (p.tb.neut || 0) + 10;
          },
          t => 10 + (isPD(t.c) ? 6 : 0) + nready(c => c.name === 'Neutrophil') * 3
        );
        break;
      case 'IL-23':
        mode(
          'Take a Th17 cell from your deck',
          null,
          null,
          () => {
            const k = findDeck(p, x => x.name === 'Th17 cell');
            if (k >= 0) addHand(g, p, p.deck.splice(k, 1)[0]);
          },
          () =>
            (findDeck(p, x => x.name === 'Th17 cell') >= 0 ? 10 : 0)
        );
        break;
      case 'Cytokine storm': {
        const infT = () => o.pd.concat(o.im).filter(t => t.fl.inf && t.fl.inf.s > 0);
        const dd = t => calc(g, pi, t, (isPD(t.c) ? CSPD : CSV) * t.fl.inf.s, tg, 'Molecule');
        mode(
          'Detonate Inflammation: ' +
            CSV +
            ' damage per stack on every enemy card' +
            (CSPD !== CSV ? ' (' + CSPD + ' on Pathogens and Diseases)' : ''),
          null,
          null,
          () => {
            for (const t of infT()) {
              if (!onBoard(g, t) || !t.fl.inf) continue;
              const d = dd(t);
              t.fl.inf = null;
              applyDamage(g, pi, t, d, n, null, 'mol');
            }
          },
          () => {
            const v = infT().reduce((s, t) => s + scoreHit(t, dd(t)), 0);
            return v > 0 ? v - 3 : 0;
          },
          {can: () => infT().length > 0, why: 'Needs an enemy card with Inflammation.'}
        );
        break;
      }
      case 'Degranulation': {
        const inn = c => c.tags.has('NK') || c.lin.includes('Innate lymphoid');
        const used = () =>
          p.im.filter(x => x.fl.att === g.t && inn(x.c) && !x.c.atks.some(a => a[0] === 'Guard'));
        mode(
          'Your NK and innate lymphoid cards may attack again; attacks cost ' + DEGRED + ' less this turn',
          null,
          null,
          () => {
            for (const x of used()) x.fl.att = 0;
            p.tb.atkred = (p.tb.atkred || 0) + DEGRED;
          },
          () => {
            const u = used();
            return u.length >= 2 ? u.length * DEGV : 0;
          },
          {
            can: () => used().length > 0,
            why: 'Needs an NK or innate lymphoid card that has already attacked this turn.'
          }
        );
        break;
      }
      case 'S1P':
        mode(
          "Egress: return an enemy Tier 1-2 immune cell (or a Leader) to its owner's hand",
          'eany',
          t => !isPD(t.c) && t.c.cat === 'Cell' && (t.c.tier <= 2 || t.c.leader),
          t => {
            if (pullOff(g, t)) {
              if (t.c.leader) o.leader = t.c;
              else addHand(g, o, t.c);
              L(g, `${t.c.name} leaves ${nm(g, 1 - pi)}'s board and returns to the hand.`);
            }
          },
          t => cellPower(t.c) * (t.c.tier === 2 ? 0.95 : 0.6) + (t.fl.guard ? 5 : 0) + (t.fl.inf ? 4 : 0),
          {why: 'The opponent has no Tier 1-2 immune cell on the board.'}
        );
        break;
      case 'CXCL12':
        mode(
          "Retention: put an enemy Tier 1 or Tier 2 immune cell on the bottom of its owner's deck (a Leader returns to its zone)",
          'eany',
          t => !isPD(t.c) && t.c.cat === 'Cell' && (t.c.tier <= 2 || t.c.leader),
          t => {
            if (pullOff(g, t)) {
              if (t.c.leader) o.leader = t.c;
              else o.deck.unshift(t.c);
              L(g, `${t.c.name} is held back in the marrow: bottom of ${nm(g, 1 - pi)}'s deck.`);
            }
          },
          t => cellPower(t.c) * (t.c.tier === 2 ? 1 : 0.9) + 6 + (t.fl.guard ? 5 : 0),
          {why: 'The opponent has no Tier 1 or Tier 2 immune cell on the board.'}
        );
        break;
      case 'Fingolimod':
        mode(
          'Lymph-node trap: an enemy T, B or NK cell cannot attack or Guard for 2 turns',
          'eany',
          t => !isPD(t.c) && LYM(t.c) && !(t.fl.stun > 0),
          t => {
            t.fl.stun = 2;
            t.fl.guard = false;
            L(g, `${t.c.name} is trapped in the lymph node for 2 turns.`);
          },
          t => {
            const d = t.c.atks.length ? Math.max(...t.c.atks.map(a => a[2])) : 0;
            return d * 0.55 + (t.c.atks.some(a => a[0] === 'Guard') ? 8 : 0) + 4;
          },
          {why: 'The opponent has no T, B or NK cell to trap.'}
        );
        break;
      // ---- v58: Host damage, disruption (1 AP, early) and comeback cards (late)
      case 'Immunopathology':
      case 'Vascular leak': {
        const amt = () =>
          Math.min(
            60,
            20 *
              (n === 'Immunopathology'
                ? p.im.filter(x => x.c.tags.has('CD8')).length
                : o.pd.concat(o.im).reduce((s, x) => s + (x.fl.inf ? x.fl.inf.s : 0), 0))
          );
        mode(
          n === 'Immunopathology' ? '20 damage to the enemy Host per CD8 cell on your board (max 60)' : '20 damage to the enemy Host per Inflammation stack on enemy cards (max 60)',
          null,
          null,
          () => {
            const d = wallCut(g, 1 - pi, amt());
            o.host -= d;
            EV(g, {t: 'host', pi: 1 - pi, d, src: null});
            L(g, `${n} hits ${nm(g, 1 - pi)}'s Host for ${d}.`);
            hostDown(g, pi, o);
          },
          () => (amt() >= o.host ? 500 : amt() >= 40 ? amt() * 0.8 : 0),
          {can: () => amt() > 0, why: n === 'Immunopathology' ? 'Needs a CD8 cell on your board.' : 'Needs an enemy card with Inflammation.'}
        );
        break;
      }
      case 'Anergy':
        mode(
          "An enemy Tier 1 or 2 cell cannot attack or Guard next turn",
          'eany',
          t => !isPD(t.c) && t.c.cat === 'Cell' && t.c.tier <= 2 && !(t.fl.stun > 0),
          t => {
            t.fl.stun = 1;
            t.fl.guard = false;
            EV(g, {t: 'lab', pos: posOf(g, t), txt: 'Anergy'});
            L(g, `${t.c.name} becomes anergic: no attack or Guard next turn.`);
          },
          t => (t.c.atks.length ? Math.max(...t.c.atks.map(a => a[2])) : 0) * 0.5 + 5 + (t.fl.guard && o.pd.length ? 5 : 0),
          {why: 'The opponent has no Tier 1 or Tier 2 immune cell on the board.'}
        );
        break;
      case 'CTLA-4':
        mode(
          'The opponent has 2 AP less next turn',
          null,
          null,
          () => {
            o.apx = (o.apx || 0) + 2;
            EV(g, {t: 'lab', pi: 1 - pi, txt: '−2 AP next turn'});
            L(g, `${nm(g, 1 - pi)} will have 2 fewer AP next turn.`);
          },
          () => (o.hand.length >= 2 || o.im.length >= 2 ? 9 : 4),
          {can: () => (o.apx || 0) < 2, why: 'Already active: your opponent loses 2 AP next turn.'}
        );
        break;
      case 'Decoy receptor':
        mode(
          "The next enemy Molecule card has no effect",
          null,
          null,
          () => {
            o.decoy = 1e6; // v76: until it is used
            EV(g, {t: 'lab', pi: 1 - pi, txt: 'Decoy receptor'});
            L(g, `Decoy receptors wait for ${nm(g, 1 - pi)}'s next Molecule card.`);
          },
          () => (o.hand.length >= 3 ? 9 : 4),
          {can: () => !(o.decoy > g.t), why: 'A decoy receptor is already waiting.'}
        );
        break;
      case 'Immune exhaustion': {
        const dm = t => (t.c.atks.length ? Math.max(...t.c.atks.map(a => a[2])) : t.c.name === 'Plasma cell' ? 25 : 0);
        mode(
          'An enemy cell cannot attack or Guard until it evolves',
          'eany',
          t => !isPD(t.c) && t.c.cat === 'Cell' && !t.fl.exh,
          t => {
            t.fl.exh = 1;
            t.fl.guard = false;
            EV(g, {t: 'lab', pos: posOf(g, t), txt: 'Exhausted'});
            L(g, `${t.c.name} is exhausted: it cannot attack or Guard until it evolves.`);
          },
          t => (dm(t) > 0 ? dm(t) * 0.8 * (t.hp / t.c.hp + 0.3) + (t.c.tier === 3 ? 8 : 0) : 0),
          {why: 'The opponent has no immune cell to exhaust.'}
        );
        break;
      }
      case 'Memory recall': {
        const names = [...new Set((p.rip || []).filter(c => p.disc.includes(c)).map(c => c.name))].sort((a, b) => cellPower(C[b]) - cellPower(C[a])).slice(0, 3);
        const room = () => p.im.length < 4 - (p.lock || 0);
        const back = nmc => () => {
          const k = p.disc.findIndex(c => c.name === nmc);
          if (k < 0 || !room()) return;
          const c = p.disc[k],
            i = p.rip.findIndex(z => z.name === nmc),
            nc = p.tb.newc;
          p.disc.splice(k, 1);
          p.rip = p.rip.filter((z, j) => j !== i);
          newCell(g, pi, c);
          p.tb.newc = nc; // the returning cell does not count toward the 2 new cells per turn
          L(g, `${nmc} comes back to ${nm(g, pi)}'s board with full HP.`);
        };
        for (const x of names) mode('Bring back ' + x, null, null, back(x), () => cellPower(C[x]) + 6, {can: room, why: 'Needs a free immune slot.'});
        if (!names.length) mode('Bring back a destroyed Tier 2 cell', null, null, () => {}, null, {can: () => false, why: 'None of your Tier 2 cells has been destroyed.'});
        break;
      }
      case 'Emergency haematopoiesis': {
        const f = x => x.cat === 'Cell' && x.tier === 1,
          cells = q => q.im.filter(x => !x.fl.inert).length,
          room = () => 4 - (p.lock || 0) - p.im.length;
        mode(
          'Play up to 2 Tier 1 cells from your deck for free',
          null,
          null,
          () => {
            const nc = p.tb.newc;
            for (let i = 0; i < 2 && room() > 0; i++) {
              const k = findDeck(p, f);
              if (k < 0) break;
              newCell(g, pi, p.deck.splice(k, 1)[0]);
            }
            p.tb.newc = nc; // free cells: they do not count toward the 2 new cells per turn
          },
          () => 9 * Math.min(2, room()) + 3,
          {
            can: () => cells(p) < cells(o) && room() > 0 && findDeck(p, f) >= 0,
            why: cells(p) >= cells(o) ? 'Only when you have fewer immune cells than your opponent.' : 'Needs a free immune slot and a Tier 1 cell in your deck.'
          }
        );
        break;
      }
      case 'Methotrexate': {
        const all = q => q.im.filter(x => x.c.cat === 'Cell' && !x.fl.inert && !x.fl.p2),
          sc = x => (x.hp <= 40 ? cellPower(x.c) + 6 + (x.c.leader ? 30 : 0) : cellPower(x.c) * 0.35);
        mode(
          '40 damage to every immune cell on both boards',
          null,
          null,
          () => {
            for (const t of [...all(o), ...all(p)]) if (!g.over && onBoard(g, t)) applyDamage(g, pi, t, 40, n, null, 'mol');
          },
          () => all(o).reduce((s, x) => s + sc(x), 0) - all(p).reduce((s, x) => s + sc(x), 0),
          {can: () => all(o).length > 0, why: 'The opponent has no immune cell on the board.'}
        );
        break;
      }
      case 'Fibrosis':
        mode(
          'Scarring: the opponent has one fewer immune slot for 2 turns',
          null,
          null,
          () => {
            o.slk = {n: 1, t: 2};
            L(g, `${nm(g, 1 - pi)} loses one immune slot for 2 turns.`);
          },
          () => {
            const cells = o.hand.filter(c => c.cat === 'Cell').length;
            return o.im.length <= 2 && cells >= 1 ? 9 : o.im.length === 3 && cells >= 2 ? 8 : 2;
          },
          {can: () => !o.slk}
        );
        break;
      case 'Perforin':
        mode(
          'Perforin: destroy a damaged enemy card with ' + PERF + ' HP or less',
          'eany',
          t => !UNTARGET.has(t.c.name) && t.hp < mxHp(t) && t.hp <= PERF,
          t => {
            L(g, `Perforin punches through ${t.c.name}.`);
            destroy(g, t, pi);
          },
          t => scoreHit(t, t.hp) - 2,
          {why: 'No damaged enemy card has ' + PERF + ' HP or less.'}
        );
        break;
      case 'NETosis': {
        const nd = t => calc(g, pi, t, 30 + 20 * (t.fl.inf ? t.fl.inf.s : 0), tg, 'Molecule');
        mode(
          'Discard one of your Neutrophils: 30 damage, +20 per Inflammation stack',
          'eany',
          null,
          t => {
            const nu = p.im.filter(x => x.c.name === 'Neutrophil').sort((a, b) => a.hp - b.hp)[0];
            const d = nd(t);
            if (nu) destroy(g, nu, 1 - pi);
            applyDamage(g, pi, t, d, n, null, 'mol');
          },
          t => {
            if (!p.im.some(x => x.c.name === 'Neutrophil')) return 0;
            const d = nd(t);
            return d > 0 ? scoreHit(t, d) - 9 : 0;
          },
          {
            pv: nd,
            can: () => p.im.some(x => x.c.name === 'Neutrophil'),
            why: 'Needs a Neutrophil on your board.'
          }
        );
        break;
      }
      case 'DC vaccine': {
        const f = x => x.name === 'Mature dendritic cell';
        const f2 = x => x.cat === 'Cell' && x.tier === 2 && x.tags.has('T cell');
        mode(
          'Play a Mature DC and a Tier 2 T cell for free; they deal +30 for 3 turns; Host shield',
          null,
          null,
          () => {
            for (const ff of [f, f2]) {
              g.lastNew = null;
              if (canFrom(p, ff) && playFromDeck(g, pi, ff) && g.lastNew) g.lastNew.fl.vacT = 4;
            }
            p.mods.push(mk(null, 10, 3, null, 'Pathogen', 'vac'));
            L(g, 'The new cells deal +30 damage for 3 turns.');
          },
          () => (canFrom(p, f) ? 10 : 0) + (canFrom(p, f2) ? 14 : 0) + 8,
          {can: () => canFrom(p, f) || canFrom(p, f2), why: 'Needs a Mature dendritic cell or a Tier 2 T cell in your deck.'}
        );
        break;
      }
      case 'Seed and soil': {
        // Dr ER scientist card: the enemy immune cells are the soil. 10 damage to the enemy Host per Tier 1 cell, 20 per Tier 2 or Tier 3 cell.
        const sd = () => o.im.reduce((a, x) => a + (x.c.tier >= 2 ? 20 : 10), 0);
        mode(
          '10 damage to the enemy Host per enemy Tier 1 immune cell, 20 per Tier 2 or Tier 3',
          null,
          null,
          () => {
            const d = sd();
            const wd = wallCut(g, 1 - pi, d);
            o.host -= wd;
            EV(g, {t: 'host', pi: 1 - pi, d: wd, src: null});
            L(g, `Seed and soil hits ${nm(g, 1 - pi)}'s Host for ${d}.`);
            hostDown(g, pi, o);
          },
          () => sd() * 0.8,
          {can: () => o.im.length > 0, why: 'Needs an immune cell on the enemy board.'}
        );
        break;
      }
      case 'Antibiotic':
        dmg('50 damage to a Bacterium', 50, t => t.c.tags.has('Bacterium'), true);
        break;
      case 'Antiviral':
        dmg('40 damage to a Virus', 40, t => t.c.tags.has('Virus'), true);
        break;
      case 'Antifungal / antiparasitic':
        dmg(
          '40 damage to a Fungus or Parasite',
          40,
          t => t.c.tags.has('Fungus') || t.c.tags.has('Parasite'),
          true
        );
        break;
      case 'Corticosteroid':
        dmg(
          '40 damage to an Autoimmune or Allergy Disease',
          40,
          t => t.c.cat === 'Disease' && (t.c.tags.has('Autoimmune') || t.c.tags.has('Allergy')),
          true
        );
        break;
      case 'Epinephrine':
        dmg(
          '20 damage and heal your Host 20',
          20,
          null,
          false,
          () => {
            p.host = Math.min(p.hmax, p.host + 20);
          },
          6
        );
        break;
      case 'Anti-TNF':
        dmg('30 damage, remove TNF loop', 30, null, false, t => {
          t.fl.noloop = true;
        });
        break;
      case 'Anti-IgE':
        dmg('30 damage, detach IgE', 30, null, false, t => {
          const keep = [];
          for (const a of t.att) {
            if (a[0].name === 'IgE') g.p[a[1]].disc.push(a[0]);
            else keep.push(a);
          }
          t.att = keep;
        });
        break;
      case 'Checkpoint inhibitor':
        dmg(
          '40 damage to a Cancer, remove PD-L1',
          40,
          t => t.c.tags.has('Cancer'),
          true,
          t => {
            t.fl.pdl1 = false;
          },
          8
        );
        break;
      case 'Rituximab':
        dmg('50 damage to a B-cell malignancy', 50, t => t.c.name === 'B-cell lymphoma', true);
        break;
      case 'Anti-CD3':
      case 'Anti-IgM':
        mode(
          n === 'Anti-CD3' ? 'Gain 3 AP this turn' : 'Gain 2 AP this turn',
          null,
          null,
          () => {
            p.ap += n === 'Anti-CD3' ? 3 : 2;
            if (n === 'Anti-CD3') p.tb.cd3 = true;
          },
          () => (p.hand.length >= 3 && p.ap <= 3 ? 13 : 0)
        );
        break;
      case 'Anti-CD28':
        {
          // v47: one of your T cells that has already attacked may attack a second time this turn
          const again = () => p.im.filter(x => x.fl.att === g.t && x.c.tags.has('T cell') && x.c.atks.length > 0 && !x.fl.stunned);
          mode(
            'One T cell may attack a second time this turn',
            'own',
            t => t.fl.att === g.t && t.c.tags.has('T cell') && t.c.atks.length > 0,
            t => {
              t.fl.att = 0;
            },
            t => 10 + Math.min(...t.c.atks.map(a => a[2])) * 0.2,
            {can: () => again().length > 0, why: 'Needs a T cell that has already attacked this turn.'}
          );
        }
        break;
      case 'Cross-presentation': {
        const un = () => p.im.filter(x => x.c.tags.has('CD8') && x.fl.lic !== 1);
        mode(
          'Your CD8 cells are licensed (+20 damage and +20 HP for the rest of the game); draw a card',
          null,
          null,
          () => {
            for (const x of un()) giveLic(x);
            draw(g, pi, 1);
          },
          () => 6 + un().length * 10
        );
        break;
      }
      case 'Epithelial niche': {
        const f = x => x.cat === 'Cell' && (x.name.includes('Tissue-resident CD8') || x.name.includes('(IEL)'));
        mode(
          'Play a TRM or an IEL cell from your deck for free',
          null,
          null,
          () => {
            playFromDeck(g, pi, f);
          },
          () => (findDeck(p, f) >= 0 && p.im.length < 4 - (p.lock || 0) && (p.tb.newc || 0) < 2 ? 14 : 0),
          {can: () => findDeck(p, f) >= 0 && p.im.length < 4 - (p.lock || 0) && (p.tb.newc || 0) < 2, why: 'Needs a TRM or IEL cell in the deck and a free slot.'}
        );
        break;
      }
      case 'CD69 retention':
        mode(
          'A Tier 2 T cell heals 30 and takes no damage until your next turn',
          'own',
          t => t.c.tier === 2 && t.c.tags.has('T cell'),
          t => {
            t.hp = healTo(t, 30);
            t.fl.prot = g.t;
          },
          t => 6 + Math.min(30, t.c.hp - t.hp) / 3 + (t.hp < t.c.hp * 0.6 ? 6 : 0)
        );
        break;
      case 'G-CSF': {
        const fn = x => x.name === 'Neutrophil';
        const room = () => 4 - (p.lock || 0) - p.im.length;
        mode(
          'Play a Neutrophil from your deck',
          null,
          null,
          () => playFromDeck(g, pi, fn),
          () => ((p.tb.newc || 0) < 2 && room() >= 1 && findDeck(p, fn) >= 0 ? 13 : 0),
          {can: () => room() >= 1 && (p.tb.newc || 0) < 2 && findDeck(p, fn) >= 0, why: 'Needs a free slot and a Neutrophil in the deck.'}
        );
        break;
      }
      case 'Somatic hypermutation boost':
        mode(
          'A B cell deals +20 damage for the rest of the game (max +60); draw a card',
          'own',
          t => t.c.tags.has('B cell') && (t.fl.shm || 0) < 60 && t.c.atks.length > 0 && t.c.name !== 'Germinal center B cell',
          t => {
            t.fl.shm = Math.min(60, (t.fl.shm || 0) + 20);
            draw(g, pi, 1);
          },
          t => 8 + Math.min(...t.c.atks.filter(a => a[2] > 0).map(a => a[2]), 99) * 0.15,
          {can: () => p.im.some(t => t.c.tags.has('B cell') && (t.fl.shm || 0) < 60 && t.c.atks.length > 0), why: 'Needs a B cell that can attack.'}
        );
        break;
      case 'Granuloma formation': {
        const gd = () => p.im.filter(x => x.fl.guard || x.c.atks.some(a => a[0] === 'Guard'));
        mode(
          'Your Guard cells heal 20 and take 20 less damage until your next turn',
          null,
          null,
          () => {
            for (const x of gd()) {
              x.hp = healTo(x, 20);
              x.fl.gran = g.t;
            }
          },
          () => (gd().length ? 4 + gd().length * 7 : 0),
          {can: () => gd().length > 0, why: 'Needs a Guard cell on your board.'}
        );
        break;
      }
      case 'DAMP release':
        mode(
          '2 Inflammation stacks on an enemy card',
          'eany',
          null,
          t => {
            applyInf(g, t);
            if (onBoard(g, t)) applyInf(g, t);
          },
          t => 12 + (isPD(t.c) ? 6 : 0) - (t.fl.inf ? 3 * t.fl.inf.s : 0)
        );
        break;
      case 'PMA / ionomycin':
        mode(
          'Attack AP costs -1 this turn',
          null,
          null,
          () => {
            p.tb.atkred = 1;
          },
          () => (nready(c => true) >= 2 ? nready(c => true) * 8 : 0)
        );
        break;
      case 'Ki67':
        mode(
          'Draw 2 cards',
          null,
          null,
          () => draw(g, pi, 2),
          () => 13
        );
        break;
      case 'Opportunistic':
        if (findDeck(p, x => x.cat === 'Pathogen') >= 0)
          mode(
            'Add a Pathogen from your deck to your hand',
            null,
            null,
            () => {
              let k = findDeck(p, x => x.cat === 'Pathogen' && x.bsl <= 2);
              if (k < 0) k = findDeck(p, x => x.cat === 'Pathogen');
              addHand(g, p, p.deck.splice(k, 1)[0]);
            },
            () => (p.pd.length < 1 ? 11 : 0)
          );
        break;
      case 'Infection':
        mode(
          '20 damage to the enemy Host',
          null,
          null,
          () => {
            p.tb.hostmol = true;
            const wd = wallCut(g, 1 - pi, 20);
            o.host -= wd;
            EV(g, {t: 'host', pi: 1 - pi, d: wd, src: null});
            L(g, `Infection hits ${nm(g, 1 - pi)}'s Host for 20.`);
            hostDown(g, pi, o);
          },
          () => (p.pd.length && !p.tb.hostmol ? 14 : 0),
          {
            can: () => p.pd.length > 0 && !p.tb.hostmol,
            why: 'Needs a Pathogen or Disease on your board (one Host-damage molecule per turn).'
          }
        );
        break;
      case 'Toxin':
        mode(
          'Your next Pathogen attack +30',
          null,
          null,
          () => {
            p.perm.toxin = 30;
          },
          () => (p.pd.length ? 9 : 0),
          {can: () => p.pd.length > 0, why: 'Needs a Pathogen or Disease on your board.'}
        );
        break;
      case 'Beta-lactamase':
        mode(
          'One of your Bacteria takes -30 next hit',
          'ownpd',
          t => t.c.tags.has('Bacterium'),
          t => {
            t.fl.dr30 = 1;
          },
          () => (o.im.length ? 8 : 0)
        );
        break;
      case 'Biofilm':
        mode(
          'A Bacterium takes -20 from Phagocytes for 2 turns',
          'ownpd',
          t => t.c.tags.has('Bacterium'),
          t => {
            t.fl.biofilm = 2;
          },
          () => (o.im.some(y => y.c.tags.has('Phagocyte')) ? 9 : 0)
        );
        break;
      case 'mRNA vaccine':
        mode(
          'Fetch a B cell, Host -20 from Virus for 3 turns',
          null,
          null,
          () => {
            const k = findDeck(p, x => x.tags.has('B cell'));
            if (k >= 0) addHand(g, p, p.deck.splice(k, 1)[0]);
            p.mods.push(mk('Virus', 20, 3, null, null, 'vac'));
          },
          () => 8 + threat(o, 'Virus') * 0.6 + (findDeck(p, x => x.tags.has('B cell')) >= 0 ? 6 : 0)
        );
        break;
      case 'Live-attenuated vaccine':
        mode(
          'Host shield: -20 from Pathogens (-30 Virus), 3 turns',
          null,
          null,
          () =>
            p.mods.push(
              Object.assign(mk(null, 20, 3, null, 'Pathogen', 'vac'), {
                amtf: c => (c.tags.has('Virus') ? 30 : 20),
                lab: '\u221220 from Pathogens (\u221230 Virus), 3 turns'
              })
            ),
          () => 6 + threat(o, null, 'Pathogen') * 0.5 + threat(o, 'Virus') * 0.3
        );
        break;
      case 'Conjugate vaccine':
        mode(
          'Host shield: -10 from Pathogens (-30 Bacterium), 3 turns',
          null,
          null,
          () =>
            p.mods.push(
              Object.assign(mk(null, 10, 3, null, 'Pathogen', 'vac'), {
                amtf: c => (c.tags.has('Bacterium') ? 30 : 10),
                lab: '\u221210 from Pathogens (\u221230 Bacterium), 3 turns'
              })
            ),
          () => 5 + threat(o, null, 'Pathogen') * 0.3 + threat(o, 'Bacterium') * 0.5
        );
        break;
      case 'Toxoid vaccine':
        mode(
          'Antibodies cost -1, Host -10 from Pathogens, 3 turns',
          null,
          null,
          () => {
            p.perm.abred = 3;
            p.mods.push(mk(null, 10, 3, null, 'Pathogen', 'vac'));
          },
          () => 6 + threat(o, null, 'Pathogen') * 0.3
        );
        break;
    }
    return M;
  }
  // antibodies / complement
  const attach = (ok, bonus) =>
    mode(
      'Attach to an enemy',
      'eany',
      t => t.att.length < 3 && (!ok || ok(t)),
      t => {
        const ck = chainCount(t);
        t.att.push([card, pi]);
        if (n === 'C3b' || n === 'C5a' || n === 'C3a' || n === 'C4b')
          applyDamage(
            g,
            pi,
            t,
            calc(
              g,
              pi,
              t,
              {C3b: 20 + CB, C5a: 10 + CB, C3a: 20 + CB, C4b: 10 + CB}[n] + CHAIN * ck,
              tg,
              'Molecule'
            ),
            n,
            null,
            'mol'
          );
        if (n === 'C5a') {
          const k = findDeck(p, x => x.tags.has('Phagocyte'));
          if (k >= 0) addHand(g, p, p.deck.splice(k, 1)[0]);
        }
        if (n === 'C3a') draw(g, pi, 1);
        if (n === 'IgG4') t.fl.weak = 10;
      },
      t => {
        if (!isPD(t.c) && t.c.tier < 2) return 0;
        let v = t.hp * 0.08 + (isPD(t.c) ? 6 : -4);
        v += bonus || 0;
        if (NEUT && isPD(t.c) && t.c.name !== 'Plasmodium falciparum' && card.sub === 'Antibody') {
          const bs = t.c.atks.length ? t.c.atks[0][2] : 0;
          const have = t.att.filter(z => z[1] === pi && z[0].sub === 'Antibody').length;
          if (have * NEUT < NEUTMAX) v += Math.min(NEUT, bs) * 1.2 + 3;
        }
        return v > 0 ? v : 0;
      },
      {
        keep: true,
        pv: t =>
          ['C3b', 'C5a', 'C3a', 'C4b'].includes(n)
            ? calc(
                g,
                pi,
                t,
                {C3b: 20 + CB, C5a: 10 + CB, C3a: 20 + CB, C4b: 10 + CB}[n] + CHAIN * chainCount(t),
                tg,
                'Molecule'
              )
            : null
      }
    );
  const attachB = () => {
    // v46: the antibody can instead ride on one of your own B cells: +20 damage and +20 HP while it stays there
    if (card.sub !== 'Antibody') return;
    mode(
      'Attach to your B cell: +20 damage and +20 HP',
      'own',
      t => t.c.tags.has('B cell') && (t.ab || []).length < ABMAX,
      t => {
        t.ab = t.ab || [];
        t.ab.push(card);
        t.hp += ABBC;
      },
      t => 9 + t.c.tier * 2 + (t.c.atks.length ? 3 : 0),
      {keep: true}
    );
  };
  const def = (label, mod, val) => mode(label, null, null, () => p.mods.push(mod), val);
  const th = tag => threat(o, tag);
  switch (n) {
    case 'IgM':
      attach(null, 0);
      break;
    case 'IgG1':
      attach(null, 0);
      break;
    case 'IgG3':
      attach(null, 6);
      break;
    case 'IgA':
      attach(null, 5);
      break;
    case 'IgE':
      attach(t => isPD(t.c), 0);
      break;
    case 'IgG2':
      attach(null, 0);
      break;
    case 'IgG4':
      attach(null, 0);
      break;
    case 'Broadly neutralizing antibody':
      attach(t => isPD(t.c) && t.c.tags.has('Virus'), 14);
      break;
    case 'IgG1 (afucosylated)':
      attach(null, 6);
      break;
    case 'C3b':
      attach(null, 18);
      break;
    case 'C5a':
      attach(null, 8);
      break;
    case 'C3a':
      attach(null, 18);
      break;
    case 'C1q':
      attach(t => {
        const a = attTags(t);
        return a.has('IgM') || a.has('IgG');
      }, 0);
      break;
    case 'Mannose-binding lectin (MBL)':
      attach(t => !inter(attTags(t), new Set(['IgM', 'IgG', 'IgA', 'IgE'])), 0);
      break;
    case 'High-affinity IgG':
      attach(null, 10);
      break;
    case 'Immune complex':
      attach(null, 8);
      break;
    case 'C4b':
      attach(null, 14);
      break;
    case 'Properdin':
      attach(null, 10);
      break;
    case 'Membrane attack complex':
      mode(
        '100 damage (needs IgM, IgG or C3b attached)',
        'eany',
        t => p.im.some(z => z.c.name === 'IgM plasmablast') || inter(attTags(t), new Set(['IgM', 'IgG', 'Complement'])),
        t =>
          applyDamage(g, pi, t, calc(g, pi, t, MACD + CHAIN * chainCount(t), tg, 'Molecule'), n, null, 'mol'),
        t => {
          const d = calc(g, pi, t, MACD + CHAIN * chainCount(t), tg, 'Molecule');
          return d > 0 ? scoreHit(t, d) : 0;
        },
        {pv: t => calc(g, pi, t, MACD + CHAIN * chainCount(t), tg, 'Molecule')}
      );
      break;
    case 'Maternal IgG':
      def(
        'Defense: Pathogen damage -10 for 3 turns',
        mk(null, 10, 3, null, 'Pathogen'),
        () => 0.9 * Math.min(10, threat(o, null, 'Pathogen')) * 3
      );
      break;
    case 'Antitoxin':
      def(
        'Defense: next Bacterium damage -30',
        mk('Bacterium', 30, null, 1),
        () => Math.min(30, th('Bacterium')) * 0.8
      );
      break;
    case 'IVIG':
      def(
        'Defense: Pathogen damage -20 for 2 turns',
        mk(null, 20, 2, null, 'Pathogen'),
        () => Math.min(20, threat(o, null, 'Pathogen')) * 1.6
      );
      break;
    case 'Factor H':
      mode(
        'Shield a Bacterium or Fungus from Complement',
        'ownpd',
        t => t.c.tags.has('Bacterium') || t.c.tags.has('Fungus'),
        t => {
          t.fl.cf = 1;
        },
        () => 6
      );
      break;
  }
  attachB();
  return M;
}
// ---------------------------------------------------------------- play a card (shared by AI and human)
function playPD(g, pi, card, discards) {
  const p = g.p[pi],
    o = g.p[1 - pi];
  const k = p.hand.indexOf(card),
    fromLead = k < 0 && p.leader === card && (!card.act || actReady(g, pi, card)); // v48: an activation Leader (disease) enters from its zone
  if ((k < 0 && !fromLead) || p.pd.length >= 1) return false;
  if (fromLead) {
    p.leader = null;
    p.lused = card.name;
  } else p.hand.splice(k, 1);
  const need = pdNeed(card);
  if (discards)
    for (const d of discards) {
      const j = p.hand.indexOf(d);
      if (j >= 0) {
        tmDisc(g, pi, d);
        p.disc.push(p.hand.splice(j, 1)[0]);
      }
    }
  else discardLow(g, pi, need);
  if (g.tm && g.tm[pi]) {
    tmCount(g.tm[pi].pdp, card.name);
    g.tm[pi].pd++;
  }
  const ni = new Inst(card, pi, g.t);
  p.pd.push(ni);
  EV(g, {t: 'play', pos: posOf(g, ni), card});
  L(g, `${nm(g, pi)} plays ${card.name}.`);
  if (card.name === 'Septic shock') {
    const wd = wallCut(g, 1 - pi, 20);
    o.host -= wd;
    EV(g, {t: 'host', pi: 1 - pi, d: wd, src: null});
    L(g, `Septic shock hits ${nm(g, 1 - pi)}'s Host for 20.`);
    hostDown(g, pi, o);
  }
  // v33 (lever F): a new Pathogen/Disease also does its free start-of-turn action right away, so it cannot be
  // destroyed before it has done anything. Only one Pathogen/Disease can be on the board, so this is just the new card.
  if (PD_ENTRY_ACT && !g.over) pdPhase(g, pi);
  if (!g.over) pdPlay72(g, pi, card);
  return true;
}
const PD_ENTRY_ACT = true;
function execMode(g, pi, card, m, target) {
  const p = g.p[pi];
  p.ap -= m.cost;
  tmPlay(g, pi, card, m.cost);
  if (card.cat === 'Antibody / complement') p.tb.abfree = 1;
  const k = p.hand.indexOf(card);
  let wasLead = false;
  if (k >= 0) p.hand.splice(k, 1);
  else if (p.leader === card) {
    p.leader = null; // v47: the Leader leaves its zone
    wasLead = true;
    if (card.act) p.lused = card.name; // v48: an activation Leader is used once per game
  }
  if (g.cfg && g.cfg.xv && g.cfg.xv.t2sac && card.cat === 'Cell' && card.tier === 2) discardLow(g, pi, 1);
  if (card.cat !== 'Cell') {
    EV(g, {
      t: 'card',
      card,
      pi,
      label: m.label,
      to: target && target.c && onBoard(g, target) ? posOf(g, target) : null
    });
    L(g, `${nm(g, pi)} plays ${card.name}: ${m.label}.`);
  }
  if (typeof pwCytokine === 'function') pwCytokine(g, pi, card);
  if (card.cat === 'Molecule' && !wasLead && p.decoy > g.t) {
    // v58 Decoy receptor: the card is paid and discarded, nothing happens
    p.decoy = 0;
    EV(g, {t: 'lab', pi, txt: 'No effect'});
    L(g, `The decoy receptor catches ${card.name}: no effect.`);
    m = Object.assign({}, m, {run: () => {}});
  }
  m.run(target);
  if (!m.keep && card.cat !== 'Cell' && !wasLead) p.disc.push(card);
}
// ---------------------------------------------------------------- AI
function pdValue(c) {
  const d = c.atks.length ? c.atks[0][2] : 0;
  return d + c.hp * 0.06 + (c.name === 'HIV' ? 3 : 0);
}
function aiPlayPD(g, pi) {
  const p = g.p[pi];
  if (p.pd.length >= 1) return;
  let best = null;
  for (const c of p.leader && isPD(p.leader) && actReady(g, pi, p.leader) ? [...p.hand, p.leader] : p.hand) {
    if (!isPD(c)) continue;
    const need = pdNeed(c);
    if (p.hand.length - (c === p.leader ? 0 : 1) < need) continue;
    const v = pdValue(c) + pdPlan72(g, pi, c) - (kw(g, c) > 1 && g.p[1 - pi].kills === winOf(g, 1 - pi) - 2 ? 12 : 0) - need * 6 + (g.keep && g.keep.includes(c.name) ? 40 : 0) + (c === p.leader ? 40 : 0); // the scientist main card is played first
    if (!best || v > best[0]) best = [v, c];
  }
  if (best) playPD(g, pi, best[1], null);
}
function aiPlayP2(g, pi) {
  // phase 2 of a two-phase boss: pathogens are played into free immune slots (no free attack there, only the paid one). Cost 1 AP (BSL 1-2), 2 (BSL 3), 3 (BSL 4).
  const p = g.p[pi];
  if (!g.ph2 || pi !== 1) return;
  for (let it = 0; it < 4; it++) {
    if (p.im.length >= 4 - (p.lock || 0)) return;
    let best = null;
    for (const c of p.hand) {
      if (!isPD(c)) continue;
      const cost = Math.max(1, c.bsl - 1);
      if (cost > p.ap) continue;
      const v = pdValue(c) / cost;
      if (!best || v > best[0]) best = [v, c, cost];
    }
    if (!best) return;
    const [, c, cost] = best;
    p.hand.splice(p.hand.indexOf(c), 1);
    p.ap -= cost;
    const ni = new Inst(c, pi, g.t);
    ni.fl.p2 = 1;
    p.im.push(ni);
    EV(g, {t: 'play', pos: posOf(g, ni), card: c});
    L(g, `${nm(g, pi)} releases ${c.name} into its immune slot.`);
  }
}
function aiImmuneStep(g, pi) {
  const p = g.p[pi],
    o = g.p[1 - pi];
  {
    if (g.over) return false;
    let best = null;
    for (const x of p.im) {
      if (x.fl.att === g.t || !ready(g, x) || x.fl.lym || x.fl.p2) continue; // a lymphoma acts like a Disease (free hit in pdPhase, paid attack below)
      const n = x.c.name;
      x.c.atks.forEach((a, ai) => {
        const cs = atkCost(g, pi, x, ai);
        if (cs > p.ap) return;
        let cand = null;
        if (a[0] === 'Guard') {
          const ev =
            (o.pd.length && !x.fl.guard ? (o.pd.some(y => y.c.atks.length > 1) ? 14 : 9) : 0) +
            (p.host < p.hmax - 9 && !x.fl.guard ? 6 : 0) +
            (n === 'Subcapsular sinus macrophage' &&
            !x.fl.guard &&
            !x.fl.relay &&
            findDeck(p, y => y.sub === 'Antibody') >= 0
              ? 8
              : 0);
          if (ev) cand = [ev / (cs + 0.5), 'a', x, ai, null];
        } else if (a[0] === 'Mature') {
          if (canMature(p)) cand = [14 / (cs + 0.5), 'a', x, ai, null];
        } else if (n === 'Tissue γδ T cell' && ai === 1) {
          cand = [(o.host <= 20 ? 14 : 5) / (cs + 0.5), 'a', x, ai, 'host'];
        } else if (n === 'Germinal center B cell') {
          if (findDeck(p, y => y.tags.has('B cell') || y.cat === 'Antibody / complement') >= 0)
            cand = [14 / (cs + 0.5), 'a', x, ai, null];
        } else if (n === 'Bone marrow transplant') {
          if (p.im.some(y => y.hp < y.c.hp - 20)) cand = [16 / (cs + 0.5), 'a', x, ai, null];
        } else {
          let bt = null;
          for (const t of o.pd.concat(o.im)) {
            if (!canHit(g, x, t)) continue;
            const d = atkDmg(g, pi, x, t, ai);
            if (d <= 0) continue;
            const v = scoreHit(t, d);
            if (!bt || v > bt[0]) bt = [v, t];
          }
          if (hostOpen(g, pi) && hostAtkOk(x, ai)) {
            const hd = hostDmg(g, pi, x, ai),
              hv = hd * 0.8 + (o.host <= hd ? 500 : 0);
            if (hd > 0 && (!bt || hv > bt[0])) bt = [hv, 'host'];
          }
          if (bt) cand = [bt[0] / (cs + 0.5), 'a', x, ai, bt[1]];
        }
        if (cand && (!best || cand[0] > best[0])) best = cand;
      });
    }
    for (const x of p.pd.concat(p.im.filter(y => y.fl.lym || y.fl.p2))) {
      if (x.born === g.t || x.fl.att === g.t || x.c.atks.length < 2) continue;
      if (g.cfg && g.cfg.nopaid && g.cfg.nopaid[pi]) continue;
      const a0 = x.c.atks[1],
        a = [a0[0], a0[1], a0[2] + fuelBonus(g, pi, x)];
      if (a[1] > p.ap) continue;
      const gd = o.im.filter(y => y.fl.guard);
      const tg2 = gd.length ? gd : o.im.filter(y => !y.fl.inert);
      let bt = null;
      if (!gd.length && (!x.fl.p2 || hostOpen(g, pi))) {
        const hv = a[2] * 0.8 + (o.host <= a[2] ? 500 : 0);
        bt = [hv, 'host'];
      }
      for (const t of tg2) {
        const d = calc(g, pi, t, a[2] + plasM(x, t), x.c.tags, 'Pathogen');
        if (d <= 0) continue;
        const v = scoreHit(t, d);
        if (!bt || v > bt[0]) bt = [v, t];
      }
      if (bt) {
        const c = [bt[0] / (a[1] + 0.5), 'p', x, 0, bt[1]];
        if (!best || c[0] > best[0]) best = c;
      }
    }
    const seen = new Set();
    for (const card of p.leader ? [...p.hand, p.leader] : p.hand) {
      if (isPD(card) || seen.has(card.name)) continue;
      seen.add(card.name);
      const cs = costOf(g, pi, card);
      if (cs > p.ap) continue;
      if (g.cfg && g.cfg.xv && g.cfg.xv.t2sac && card.cat === 'Cell' && card.tier === 2 && p.hand.length < 2) continue;
      const kb = g.keep && g.keep.includes(card.name) ? 8 : 1; // the scientist main card is played with priority
      for (const m of handModes(g, pi, card)) {
        if (m.multi) {
          const ts = pool(g, pi, m)
            .map(t => [m.val(t), t])
            .filter(x => x[0] > 0)
            .sort((a, b) => b[0] - a[0])
            .slice(0, m.multi);
          if (ts.length < m.multi) continue;
          const v = ts.reduce((s, x) => s + x[0], 0);
          const c2 = [(kb * v) / (cs + 0.5), 'm', card, m, ts.map(x => x[1])];
          if (!best || c2[0] > best[0]) best = c2;
          continue;
        }
        if (card.cat === 'Cell' && m.pool === null && !freeSlotFor(p, card)) continue;
        if (m.pool === null) {
          const v = m.val();
          if (v > 0) {
            const c = [(kb * v) / (cs + 0.5), 'm', card, m, null];
            if (!best || c[0] > best[0]) best = c;
          }
        } else
          for (const t of pool(g, pi, m)) {
            const v = m.val(t);
            if (v > 0) {
              const c = [(kb * v) / (cs + 0.5), 'm', card, m, t];
              if (!best || c[0] > best[0]) best = c;
            }
          }
      }
    }
    if (!best || best[0] < 2.5) return false;
    if (best[1] === 'a') doAttack(g, pi, best[2], best[3], best[4]);
    else if (best[1] === 'p') pdAttack(g, pi, best[2], best[4]);
    else execMode(g, pi, best[2], best[3], best[4]);
    return true;
  }
}
function aiImmune(g, pi) {
  for (let it = 0; it < 40; it++) {
    if (!aiImmuneStep(g, pi)) return;
  }
}
function aiTurn(g, pi) {
  const p = g.p[pi],
    h0 = p.hand.length,
    ap0 = p.ap;
  aiPlayPD(g, pi);
  aiPlayP2(g, pi);
  aiImmune(g, pi);
  if (!g.over) aiPlayPD(g, pi); // v47: a draw during the turn can make a Pathogen/Disease affordable that was not at the start
  // v46: dead hand. With an empty board and nothing playable (typically only Tier 2 cells that need a Tier 1 to evolve), the AI
  // swaps its most advanced card for two new ones instead of passing turn after turn.
  if (!g.over && p.ap === ap0 && p.hand.length === h0 && p.hand.length && !p.pd.length && !p.im.length && p.deck.length) {
    const k = p.hand.reduce((m, c, i) => (rating(c) < rating(p.hand[m]) ? m : i), 0);
    const c = p.hand.splice(k, 1)[0];
    p.disc.push(c);
    L(g, `${nm(g, pi)} has no playable card: it discards ${c.name} and draws 2.`);
    draw(g, pi, 2);
    aiImmune(g, pi);
  }
}
// ---------------------------------------------------------------- decks
function legalDeckCheck(deck) {
  const pdl = deck.filter(isPD),
    imm = deck.filter(c => !isPD(c));
  const errs = [];
  if (deck.length !== 40) errs.push(`The deck has ${deck.length} cards (40 needed).`);
  if (pdl.length !== 8) errs.push(`${pdl.length} Pathogen/Disease cards (8 needed).`);
  const cnt = {};
  deck.forEach(c => (cnt[c.name] = (cnt[c.name] || 0) + 1));
  for (const [k, v] of Object.entries(cnt)) {
    const c = C[k];
    const lim = c.maxc;
    if (v > lim) errs.push(`${k}: ${v} copies (max ${lim}).`);
  }
  if (pdl.filter(c => c.bsl === 4).length > 1) errs.push('Only one BSL-4 card allowed.');
  if (deck.some(c => c.leader)) errs.push('Leader cards stay outside the 40 cards: remove them (your deck gets its Leader automatically).');
  return errs;
}
function randomDeck() {
  const pdl = Object.values(C).filter(isPD);
  const deck = [],
    cnt = {};
  let b4 = 0;
  while (deck.length < 8) {
    const c = pick(pdl),
      n = cnt[c.name] || 0;
    if (n >= 2) continue;
    if (c.bsl === 4) {
      if (b4 >= 1 || n >= 1) continue;
      b4++;
    }
    cnt[c.name] = n + 1;
    deck.push(c);
  }
  const poolc = Object.values(C).filter(c => !isPD(c));
  const w = poolc.map(c => (c.cat === 'Cell' ? (c.tier === 1 ? 3 : c.tier === 2 ? 2 : 0.7) : 1));
  const tot = w.reduce((a, b) => a + b, 0);
  const imm = [],
    c2 = {};
  while (imm.length < 32) {
    let r = RND() * tot,
      k = 0;
    while (r > w[k]) {
      r -= w[k];
      k++;
    }
    const c = poolc[Math.min(k, poolc.length - 1)];
    const lim = c.maxc;
    if ((c2[c.name] || 0) >= lim) continue;
    c2[c.name] = (c2[c.name] || 0) + 1;
    imm.push(c);
  }
  let t1 = imm.filter(c => c.cat === 'Cell' && c.tier === 1).length;
  while (t1 < 8) {
    const cand = poolc.filter(c => c.cat === 'Cell' && c.tier === 1 && (c2[c.name] || 0) < 3);
    const idx = imm.findIndex(c => !(c.cat === 'Cell' && c.tier === 1));
    const c = pick(cand);
    c2[imm[idx].name]--;
    c2[c.name] = (c2[c.name] || 0) + 1;
    imm[idx] = c;
    t1++;
  }
  return deck.concat(imm);
}
const THEMES = {
  'T cell': c => c.lin.includes('T cell'),
  'B cell + CD4 help': c => c.lin.includes('B cell') || c.lin.includes('CD4 T'),
  Myeloid: c => c.lin.includes('Myeloid'),
  'NK / innate lymphoid': c => c.lin.includes('Innate lymphoid')
};
function themedDeck(theme) {
  const pdl = Object.values(C).filter(isPD);
  const deck = [],
    cnt = {};
  let b4 = 0;
  while (deck.length < 8) {
    const c = pick(pdl),
      n = cnt[c.name] || 0;
    if (n >= 2) continue;
    if (c.bsl === 4) {
      if (b4 >= 1 || n >= 1) continue;
      b4++;
    }
    cnt[c.name] = n + 1;
    deck.push(c);
  }
  const f = THEMES[theme || pick(Object.keys(THEMES))];
  const cells = Object.values(C).filter(c => c.cat === 'Cell' && f(c));
  const others = Object.values(C).filter(c => c.cat === 'Antibody / complement' || c.cat === 'Molecule');
  const w = cells.map(c => [0, 3, 2.5, 1.5, 1.5][c.tier]);
  const tot = w.reduce((a, b) => a + b, 0);
  const imm = [],
    c2 = {};
  const ncell = 17 + rint(5);
  while (imm.filter(c => c.cat === 'Cell').length < ncell) {
    let r = RND() * tot,
      k = 0;
    while (r > w[k]) {
      r -= w[k];
      k++;
    }
    const c = cells[Math.min(k, cells.length - 1)];
    const lim = c.maxc;
    if ((c2[c.name] || 0) >= lim) continue;
    c2[c.name] = (c2[c.name] || 0) + 1;
    imm.push(c);
  }
  {
    let t1 = imm.filter(c => c.tier === 1).length,
      guard = 0;
    const c1 = cells.filter(c => c.tier === 1);
    while (t1 < 8 && guard++ < 200) {
      const idx = imm.findIndex(c => c.tier > 1);
      if (idx < 0) break;
      const c = pick(c1);
      if ((c2[c.name] || 0) >= c.maxc) continue;
      c2[imm[idx].name]--;
      c2[c.name] = (c2[c.name] || 0) + 1;
      imm[idx] = c;
      t1++;
    }
  }
  while (imm.length < 32) {
    const c = pick(others);
    if ((c2[c.name] || 0) >= 3) continue;
    c2[c.name] = (c2[c.name] || 0) + 1;
    imm.push(c);
  }
  return deck.concat(imm);
}
/* ---- v78 AI brain: three levels that plan like a person ----
   aiThink78(g, pi, lv, mem) returns the next action of the turn, or null to end it; aiAct78 plays it.
   The brain works on copies: its own deck is reshuffled and the opponent's hand is replaced by a random guess, so it never
   uses hidden information. All levels get the same AP and the same rules as the player.
   student   : looks at one action at a time, overlooks things, does not think about the answer
   postdoc   : plans the whole turn and checks what the board can answer; sometimes misses a card
   professor : plans the whole turn, imagines several possible hands for the opponent, keeps cards and AP for later */
const AI78 = {
  student: {beam: 1, wide: 5, fin: 0, hands: 0, miss: 0.4, temp: 34, ap: 0.3},
  postdoc: {beam: 3, wide: 4, fin: 3, hands: 1, miss: 0.32, temp: 9, ap: 0.6},
  professor: {beam: 20, wide: 12, fin: 14, hands: 4, guess: 1, miss: 0, temp: 0.5, ap: 1.6}
};
// play styles: one is drawn for each duel, so two duels against the same deck do not feel the same
const STY78 = {
  hunter: {foe: 1, kill: 1.2, board: 1, own: 0.95},
  racer: {foe: 1.35, kill: 0.95, board: 0.95, own: 0.9},
  builder: {foe: 0.9, kill: 1, board: 1.2, own: 1.05},
  keeper: {foe: 0.9, kill: 1.05, board: 1.05, own: 1.25}
};
const W78 = {own: 0.24, foe: 0.24, low: 0.18, kill: 34, pd: 0.26, pdd: 0.55, risk: 0.55, cell: 1, hand: 1, ohand: 2.5, open: 14, guard: 8, att: 7, inf: 0.5, now: 0.35};
const cpI78 = x => {
  const y = new Inst(x.c, x.owner, x.born, x.hp);
  y.att = x.att.map(a => [a[0], a[1]]);
  y.ab = (x.ab || []).slice();
  y.fl = Object.assign({}, x.fl);
  if (y.fl.inf) y.fl.inf = Object.assign({}, y.fl.inf);
  return y;
};
function cp78(g) {
  const c = Object.assign({}, g);
  c.fx = false; c.ev = []; c.log = []; c.tm = null; c.lastNew = null;
  c.cfg = Object.assign({}, g.cfg);
  if (c.cfg.apinc) c.cfg.apinc = c.cfg.apinc.slice();
  c.p = g.p.map(p => {
    const q = Object.assign({}, p);
    for (const k of ['deck', 'hand', 'disc']) q[k] = p[k].slice();
    q.pd = p.pd.map(cpI78);
    q.im = p.im.map(cpI78);
    q.mods = p.mods.map(m => Object.assign({}, m));
    for (const k of ['tb', 'perm', 'used', 'pw', 'slk']) if (p[k]) q[k] = Object.assign({}, p[k]);
    return q;
  });
  return c;
}
const at78 = (g, r) => (r === 'host' || r == null ? r : g.p[r[0]][r[1]][r[2]]);
const ref78 = (g, t) => {
  if (t === 'host' || t == null) return t;
  const q = g.p[t.owner];
  const i = q.pd.indexOf(t);
  return i >= 0 ? [t.owner, 'pd', i] : [t.owner, 'im', q.im.indexOf(t)];
};
const sig78 = g => {
  let s = g.t + '/';
  for (const p of g.p) {
    s += p.host + ',' + p.ap + ',' + p.kills + ',' + p.mods.length + ',' + (p.tb.newc || 0) + ':' + p.hand.map(c => c.id).sort().join('.') + (p.leader ? 'L' : '') + ':';
    s += p.pd.concat(p.im).map(x => x.c.id + x.hp + (x.fl.att === g.t ? 'a' : '') + (x.fl.guard ? 'g' : '') + (x.fl.ifng === g.t ? 'i' : '') + (x.fl.stun || '') + (x.fl.inf ? 'f' + x.fl.inf.s : '') + x.att.length + (x.ab || []).length).sort().join('.') + '/';
  }
  return s;
};
// what a card in hand is worth later: a Tier 2 cell needs a parent, a second copy is worth less
function keep78(g, pi, c, hand) {
  const p = g.p[pi];
  let v = isPD(c) ? 7 : c.cat === 'Cell' ? [0, 6, 7, 8, 8][c.tier] : 5.5;
  if (isPD(c)) {
    if (p.hand.length - 1 < pdNeed(c)) v -= 3;
    v += Math.min(4, pdValue(c) * 0.08);
  } else if (c.cat === 'Cell' && c.tier > 1) {
    if (p.im.some(x => evOk(c, x.c))) v += 4;
    else if (!p.hand.some(h => h.cat === 'Cell' && evOk(c, h))) v -= 3.5;
    v += cellPower(c) * 0.05;
  }
  const same = hand.filter(h => h === c).length;
  if (same > 1) v *= 0.75;
  return v;
}
const HV78 = (h, k) => h * k + Math.min(h, 120) * W78.low; // low Host: every point counts more
function val78(g, pi, s, lv) {
  if (g.over) return g.over[0] === pi ? 5000 - g.t : g.over[0] < 0 ? 0 : -5000 + g.t;
  const p = g.p[pi], o = g.p[1 - pi];
  let v = HV78(p.host, W78.own) * s.own - HV78(o.host, W78.foe) * s.foe;
  const kv = (k, w) => { let r = 0; for (let i = 0; i < k; i++) r += W78.kill * (1 + (i + 1 + (4 - w)) * 0.16); return r; };
  v += kv(p.kills, winOf(g, pi)) * s.kill - kv(o.kills, winOf(g, 1 - pi));
  const side = (q, e, i) => {
    let r = 0;
    for (const x of q.pd) {
      const d = x.c.atks.length ? x.c.atks[0][2] + (x.fl.grow || 0) : 0, d2 = x.c.atks[1] ? x.c.atks[1][2] * 0.35 : 0;
      r += 6 + (d + d2) * W78.pdd + x.hp * W78.pd * (kw(g, x.c) > 1 ? 1.3 : 1) - W78.kill * kw(g, x.c) * W78.risk;
    }
    for (const x of q.im) {
      if (x.fl.inert) continue;
      const mx = Math.max(1, x.c.hp);
      let c = (isPD(x.c) ? 14 + x.hp * 0.2 : cellPower(x.c)) * (0.42 + 0.58 * Math.min(1.3, x.hp / mx));
      if (x.fl.lic) c += 9;
      if (x.c.leader) c += 14;
      c += (x.ab || []).length * 7 + Math.min(20, (x.fl.mat || 0) * 2 + (x.fl.shm || 0) * 0.3);
      if (x.fl.guard) c += e.pd.length ? W78.guard : 3;
      if (x.fl.stun > 0) c *= 0.75;
      r += c * W78.cell * (i === pi ? s.board : 1);
    }
    for (const x of q.pd.concat(q.im)) {
      const own = isPD(x.c) ? 0.9 : 0.55;
      if (x.fl.inf) r -= x.fl.inf.s * 10 * Math.min(2, x.fl.inf.t) * own * W78.inf;
      for (const a of x.att) if (a[1] !== x.owner) r -= isPD(x.c) ? W78.att : W78.att / 2;
    }
    if (!q.im.length) r -= W78.open; // the Host is open
    for (const m of q.mods) r += Math.min(8, (m.amt || 0) * 0.25 * (m.turns || 1));
    return r;
  };
  v += side(p, o, pi) - side(o, p, 1 - pi);
  for (const c of p.hand) v += keep78(g, pi, c, p.hand) * W78.hand;
  v -= Math.min(6, o.hand.length) * W78.ohand;
  v += Math.min(p.ap, Math.max(0, MAXAP - apRamp(p.turn + 1))) * lv.ap;
  return v;
}
// every legal action with a first impression of its worth (used to look at the promising ones first)
function acts78(g, pi) {
  const p = g.p[pi], o = g.p[1 - pi], A = [];
  const cid = r => { const y = Array.isArray(r) && typeof r[1] === 'string' ? at78(g, r) : null; return y ? y.c.id : ''; };
  const add = (h, a) => { a.h = h; a.w = cid(a.x) + '>' + cid(a.t); A.push(a); };
  if (!p.pd.length) {
    const seen = new Set();
    for (const c of p.leader && isPD(p.leader) && actReady(g, pi, p.leader) ? [...p.hand, p.leader] : p.hand) {
      if (!isPD(c) || seen.has(c.name)) continue;
      seen.add(c.name);
      const need = pdNeed(c), lead = c === p.leader;
      if (p.hand.length - (lead ? 0 : 1) < need) continue;
      const rest = p.hand.slice();
      if (!lead) rest.splice(rest.indexOf(c), 1);
      const kp = x => keep78(g, pi, x, rest) + (g.keep && g.keep.includes(x.name) ? 100 : 0);
      const dis = rest.sort((a, b) => kp(a) - kp(b)).slice(0, need);
      add(20 + pdValue(c) * 0.5 + pdPlan72(g, pi, c) - need * 5 + (g.keep && g.keep.includes(c.name) ? 60 : 0), {k: 'pd', card: c, dis: dis});
    }
  }
  for (const x of p.im) {
    if (x.fl.att === g.t || !ready(g, x) || x.fl.lym || x.fl.p2) continue;
    const X = ref78(g, x), n = x.c.name;
    x.c.atks.forEach((a, ai) => {
      const cs = atkCost(g, pi, x, ai);
      if (cs > p.ap) return;
      const u = v => v / (cs + 0.5);
      if (a[0] === 'Guard') {
        if (!x.fl.guard) add(u((o.pd.length ? 11 : 2) + (p.host < p.hmax - 9 ? 6 : 0) + (n === 'Subcapsular sinus macrophage' && !x.fl.relay ? 8 : 0)), {k: 'a', x: X, ai, t: null, gd: 1});
      } else if (a[0] === 'Mature') {
        if (canMature(p)) add(u(16), {k: 'a', x: X, ai, t: null});
      } else if (n === 'Tissue γδ T cell' && ai === 1) add(u(o.host <= 20 ? 500 : 6), {k: 'a', x: X, ai, t: 'host'});
      else if (n === 'Germinal center B cell') {
        if (findDeck(p, y => y.tags.has('B cell') || y.cat === 'Antibody / complement') >= 0) add(u(14), {k: 'a', x: X, ai, t: null});
      } else if (n === 'Bone marrow transplant') {
        if (p.im.some(y => y.hp < y.c.hp - 10)) add(u(14), {k: 'a', x: X, ai, t: null});
      } else {
        for (const t of o.pd.concat(o.im)) {
          if (!canHit(g, x, t)) continue;
          const d = atkDmg(g, pi, x, t, ai);
          if (d > 0) add(u(scoreHit(t, d)), {k: 'a', x: X, ai, t: ref78(g, t)});
        }
        if (hostOpen(g, pi) && hostAtkOk(x, ai)) {
          const hd = hostDmg(g, pi, x, ai);
          if (hd > 0) add(u(hd * 0.8 + (o.host <= hd ? 900 : 0)), {k: 'a', x: X, ai, t: 'host'});
        }
      }
    });
  }
  for (const x of p.pd.concat(p.im.filter(y => y.fl.lym || y.fl.p2))) {
    if (x.born === g.t || x.fl.att === g.t || x.c.atks.length < 2) continue;
    if (g.cfg && g.cfg.nopaid && g.cfg.nopaid[pi]) continue;
    const a0 = x.c.atks[1], dm = a0[2] + fuelBonus(g, pi, x);
    if (a0[1] > p.ap) continue;
    const X = ref78(g, x), gd = o.im.filter(y => y.fl.guard), u = v => v / (a0[1] + 0.5);
    if (!gd.length && (!x.fl.p2 || hostOpen(g, pi))) add(u(dm * 0.8 + (o.host <= dm ? 900 : 0)), {k: 'p', x: X, t: 'host'});
    for (const t of gd.length ? gd : o.im.filter(y => !y.fl.inert)) {
      const d = calc(g, pi, t, dm + plasM(x, t), x.c.tags, 'Pathogen');
      if (d > 0) add(u(scoreHit(t, d)), {k: 'p', x: X, t: ref78(g, t)});
    }
  }
  const seen = new Set();
  for (const card of p.leader ? [...p.hand, p.leader] : p.hand) {
    if (isPD(card) || seen.has(card.name)) continue;
    seen.add(card.name);
    const cs = costOf(g, pi, card);
    if (cs > p.ap) continue;
    const kb = g.keep && g.keep.includes(card.name) ? 8 : 1, u = v => (kb * v) / (cs + 0.5);
    handModes(g, pi, card).forEach((m, mi) => {
      if (m.can && !m.can()) return;
      if (m.multi) {
        const ts = pool(g, pi, m).map(t => [m.val(t), t]).filter(z => z[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, m.multi);
        if (ts.length >= m.multi) add(u(ts.reduce((s, z) => s + z[0], 0)), {k: 'm', card, mi, t: ts.map(z => ref78(g, z[1])), mu: 1});
      } else if (m.pool === null) {
        if (card.cat === 'Cell' && !freeSlotFor(p, card)) return;
        const v = m.val();
        if (v > 0) add(u(v), {k: 'm', card, mi, t: null});
      } else for (const t of pool(g, pi, m)) {
        const v = m.val(t);
        if (v > 0) add(u(v), {k: 'm', card, mi, t: ref78(g, t)});
      }
    });
  }
  return A;
}
function aiAct78(g, pi, a) {
  if (a.k === 'pd') return playPD(g, pi, a.card, a.dis.slice());
  if (a.k === 'a') return doAttack(g, pi, at78(g, a.x), a.ai, at78(g, a.t));
  if (a.k === 'p') return pdAttack(g, pi, at78(g, a.x), at78(g, a.t));
  const m = handModes(g, pi, a.card)[a.mi];
  return execMode(g, pi, a.card, m, a.mu ? a.t.map(r => at78(g, r)) : at78(g, a.t));
}
const kA78 = a => a.k + (a.card ? a.card.id : '') + (a.x || '') + (a.ai || 0) + (a.mi || 0) + '>' + a.t;
// the opponent's next turn, then the start of ours
function reply78(g, pi, s, lv, blind) {
  const c = cp78(g), q = c.p[1 - pi];
  if (blind) { q.hand = []; }
  else {
    const all = shuffle(q.hand.concat(q.deck)), n = q.hand.length;
    q.hand = all.slice(0, n);
    q.deck = all.slice(n);
  }
  beginTurn(c, 1 - pi);
  if (!c.over) blind ? aiImmune(c, 1 - pi) : aiTurn(c, 1 - pi);
  const w = c.over ? val78(c, pi, s, lv) : (beginTurn(c, pi), val78(c, pi, s, lv));
  return w > 4000 ? 600 : w < -4000 ? -900 : w;
}
const ok78 = (g, a) => {
  const id = r => { const y = Array.isArray(r) && typeof r[1] === 'string' ? at78(g, r) : null; return y ? y.c.id : ''; };
  return a.w === undefined || a.w === id(a.x) + '>' + id(a.t);
};
function aiThink78(g0, pi, level, mem) {
  const lv = AI78[level] || AI78.postdoc, s = STY78[mem.style] || STY78.hunter;
  if (mem.t !== g0.t) { mem.t = g0.t; mem.plan = null; mem.blind = {}; mem.n = 0; }
  if (++mem.n > 40) return null;
  if (mem.plan && mem.plan.length && mem.sig === sig78(g0) && ok78(g0, mem.plan[0].a)) {
    const nx = mem.plan.shift();
    mem.sig = nx.after;
    mem.hard = 0;
    return nx.a;
  }
  if (mem.plan && !mem.plan.length && mem.sig === sig78(g0)) return null;
  const R0 = RND;
  RND = Math.random;
  if (mem.rnd) RND = mem.rnd;
  try {
    const root = cp78(g0);
    shuffle(root.p[pi].deck);
    // an overlooked action stays overlooked for the whole turn, as for a person who has not seen it
    const sees = a => {
      if (a.h > 300) return level !== 'student' || (mem.blind.win = mem.blind.win || (RND() < 0.12 ? 2 : 1)) === 1;
      const k = a.card ? 'c' + a.card.id : 'x' + a.x + (a.gd || 0);
      if (mem.blind[k] === undefined) mem.blind[k] = RND() < lv.miss * (a.gd ? 1.5 : a.card ? 1.2 : 0.25);
      return !mem.blind[k];
    };
    const base = {g: root, seq: [], v: val78(root, pi, s, lv)};
    let front = [base];
    const ends = [base], seen = new Set([sig78(root)]);
    for (let d = 0; d < 16 && front.length; d++) {
      const nxt = [];
      for (const nd of front) {
        const A = acts78(nd.g, pi).filter(sees).sort((a, b) => b.h - a.h);
        for (const a of A.slice(0, lv.wide)) {
          const c = cp78(nd.g);
          aiAct78(c, pi, a);
          const sg = sig78(c);
          if (seen.has(sg)) continue;
          seen.add(sg);
          const v = val78(c, pi, s, lv);
          const e = {g: c, seq: nd.seq.concat({a, after: sg}), v};
          ends.push(e);
          if (!c.over) nxt.push(e);
        }
      }
      nxt.sort((a, b) => b.v - a.v);
      if (lv.beam === 1) {
        // one step at a time: take the best-looking action, with a hesitation between close ones
        const all = nxt.concat(ends.filter(e => e.g.over && e.v > 4000)).map(e => [e.v + (RND() - 0.5) * lv.temp, e]).sort((a, b) => b[0] - a[0]);
        mem.plan = null;
        mem.hard = all.length > 1 ? Math.max(0, 1 - (all[0][0] - all[1][0]) / 20) : 0;
        return all.length && all[0][0] > base.v - 1 ? all[0][1].seq[0].a : null;
      }
      front = nxt.slice(0, lv.beam);
      if (ends.some(e => e.v > 4000)) break;
    }
    ends.sort((a, b) => b.v - a.v);
    let top = ends.slice(0, lv.fin);
    if (!(top[0].v > 4000)) {
      if (!top.includes(base)) top.push(base);
      for (const e of top) {
        let r = 0;
        const n = lv.hands;
        for (let i = 0; i < n; i++) r += reply78(e.g, pi, s, lv, !lv.guess);
        e.w = e.v * W78.now + (r / n) * (1 - W78.now) + (RND() - 0.5) * lv.temp;
      }
      top.sort((a, b) => b.w - a.w);
      mem.hard = top.length > 1 ? Math.max(0, 1 - (top[0].w - top[1].w) / 12) : 0;
    } else mem.hard = 0;
    const best = top[0];
    mem.plan = best.seq.slice();
    mem.sig = sig78(g0);
    if (!mem.plan.length) return null;
    const nx = mem.plan.shift();
    mem.sig = nx.after;
    return nx.a;
  } finally {
    RND = R0;
  }
}
// starting hand: keep a start (two Tier 1 cells) and one good Pathogen or Disease; the student keeps more by habit
function aiMull78(g, pi, level) {
  const p = g.p[pi];
  if (level === 'student') return aiMulligan(g, pi);
  const t1 = p.hand.filter(c => c.cat === 'Cell' && c.tier === 1), pds = p.hand.filter(isPD).sort((a, b) => pdValue(b) - pdNeed(b) * 6 - pdValue(a) + pdNeed(a) * 6), bad = [], n2 = {};
  for (const c of p.hand) {
    if (g.keep && g.keep.includes(c.name)) continue;
    let s = 0;
    if (isPD(c)) s = c === pds[0] && pdNeed(c) < 3 ? 0 : 3;
    else if (c.cat === 'Cell' && c.tier > 1) {
      n2[c.name] = (n2[c.name] || 0) + 1;
      if (!t1.some(x => evOk(c, x))) s = 4;
      else if (n2[c.name] > 1) s = 2;
    } else if (c.cat !== 'Cell' && (t1.length < 2 || c.ap >= 3)) s = 1.5;
    if (s) bad.push([s, c]);
  }
  bad.sort((a, b) => b[0] - a[0]);
  mulligan(g, pi, bad.slice(0, 3).map(x => x[1]));
}
function playAIvsAI(d0, d1) {
  const g = newGame(d0, d1);
  aiMulligan(g, 0);
  aiMulligan(g, 1);
  let pi = g.first;
  for (let k = 0; k < CAP * 2; k++) {
    beginTurn(g, pi);
    if (!g.over) aiTurn(g, pi);
    capCheck(g);
    if (g.over) break;
    pi = 1 - pi;
  }
  if (!g.over) capCheck(g);
  return g;
}

const FALL = new Set(['IL-4', 'Rituximab', 'Checkpoint inhibitor', 'Biofilm', 'Beta-lactamase', 'Factor H']);
function handModes(g, pi, card) {
  if (card.act && g.p[pi].leader === card && !actReady(g, pi, card))
    return [{label: 'Locked: ' + card.act, cost: 0, pool: null, can: () => false, why: 'Leader activation: ' + card.act + '.', run: () => {}, val: () => 0}];
  const M = handModes0(g, pi, card);
  if (FALL.has(card.name))
    M.push({
      label: 'No valid target: draw 1 card',
      cost: costOf(g, pi, card),
      pool: null,
      ok: null,
      run: () => draw(g, pi, 1),
      val: () => 6
    });
  return M;
}

const has = (c, s) => c.lin.includes(s);
const ARCH = {
  'Myeloid tank': {
    cells: c =>
      has(c, 'Myeloid') || ['Naive CD8 T cell', 'Th1 cell', 'Cytotoxic T lymphocyte (CTL)'].includes(c.name),
    mols: [
      'IL-1b',
      'IL-18',
      'Histamine',
      'Leukotriene B4',
      'TNF',
      'IL-6',
      'IFN-g',
      'GM-CSF',
      'IL-8',
      'Antibiotic',
      'C3b',
      'IgG1'
    ]
  },
  'T Th1/CD8': {
    cells: c =>
      (has(c, 'T cell') &&
        !['Th17 cell', 'Th2 cell', 'Tfh cell', 'Treg cell', 'Naive Treg'].includes(c.name)) ||
      ['Macrophage', 'M1 macrophage', 'Monocyte', 'Kupffer cell'].includes(c.name),
    mols: ['IFN-g', 'IL-2', 'IL-12', 'Anti-CD28', 'Anti-CD3', 'Checkpoint inhibitor', 'Antiviral', 'IgG1']
  },
  'T Th17/inflammation': {
    cells: c =>
      [
        'Th17 cell',
        'Naive CD4 T cell',
        'Neutrophil',
        'Inflammatory monocyte',
        'Monocyte',
        'M1 macrophage',
        'Naive Treg',
        'Trained macrophage',
        'Kupffer cell',
        'Gamma-delta T cell',
        'Naive CD8 T cell',
        'Cytotoxic T lymphocyte (CTL)',
        'Multinucleated giant cell'
      ].includes(c.name),
    mols: ['IL-17', 'IL-1b', 'IL-18', 'Histamine', 'Leukotriene B4', 'TNF', 'IL-6', 'Antibiotic', 'IgG3']
  },
  'B/Th2/Tfh': {
    cells: c =>
      has(c, 'B cell') ||
      [
        'Th2 cell',
        'Tfh cell',
        'Naive CD4 T cell',
        'Eosinophil',
        'Kupffer cell',
        'Alveolar macrophage',
        'Macrophage',
        'Memory CD4 T cell',
        'Plasmacytoid DC',
        'Mature dendritic cell',
        'Immature dendritic cell'
      ].includes(c.name),
    mols: [
      'BAFF',
      'IL-21',
      'CD40L',
      'IL-4',
      'IL-5',
      'IgG1',
      'IgG3',
      'IgM',
      'C1q',
      'C3b',
      'C4b',
      'Properdin',
      'Immune complex',
      'High-affinity IgG',
      'Membrane attack complex',
      'Mannose-binding lectin (MBL)'
    ]
  },
  'NK / innate lymphoid': {
    cells: c => has(c, 'Innate lymphoid') || ['Gamma-delta T cell', 'MAIT cell', 'NKT cell'].includes(c.name),
    mols: ['IL-15', 'IL-12', 'IL-18', 'IFN-g', 'IL-2', 'Antiviral', 'Anti-IgM']
  }
};
function archDeck(name) {
  const A = ARCH[name];
  const pdl = Object.values(C).filter(isPD);
  const deck = [],
    cnt = {};
  let b4 = 0;
  while (deck.length < 8) {
    const c = pick(pdl),
      n = cnt[c.name] || 0;
    if (n >= 2) continue;
    if (c.bsl === 4) {
      if (b4 >= 1 || n >= 1) continue;
      b4++;
    }
    cnt[c.name] = n + 1;
    deck.push(c);
  }
  const cells = Object.values(C).filter(c => c.cat === 'Cell' && A.cells(c));
  const w = cells.map(c => [0, 3, 2.5, 1.2][c.tier]);
  const tot = w.reduce((a, b) => a + b, 0);
  const imm = [],
    c2 = {};
  const ncell = 17 + rint(5);
  while (imm.length < ncell) {
    let r = RND() * tot,
      k = 0;
    while (r > w[k]) {
      r -= w[k];
      k++;
    }
    const c = cells[Math.min(k, cells.length - 1)];
    if ((c2[c.name] || 0) >= c.maxc) continue;
    c2[c.name] = (c2[c.name] || 0) + 1;
    imm.push(c);
  }
  {
    let t1 = imm.filter(c => c.tier === 1).length,
      guard = 0;
    const c1 = cells.filter(c => c.tier === 1);
    while (t1 < 8 && guard++ < 300) {
      const idx = imm.findIndex(c => c.tier > 1);
      if (idx < 0) break;
      const c = pick(c1);
      if ((c2[c.name] || 0) >= c.maxc) continue;
      c2[imm[idx].name]--;
      c2[c.name] = (c2[c.name] || 0) + 1;
      imm[idx] = c;
      t1++;
    }
  }
  const mols = A.mols.map(n => C[n]).filter(Boolean);
  let guard2 = 0;
  while (imm.length < 32 && guard2++ < 2000) {
    const c =
      RND() < 0.8
        ? pick(mols)
        : pick(Object.values(C).filter(x => x.cat === 'Molecule' || x.cat === 'Antibody / complement'));
    if ((c2[c.name] || 0) >= c.maxc) continue;
    c2[c.name] = (c2[c.name] || 0) + 1;
    imm.push(c);
  }
  return deck.concat(imm);
}
