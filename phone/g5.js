/* GAME SCREEN - rendering the board (paint/render), inspector, log, hand, targeting, turn flow, undo, game-over screen,
  deck list, damage breakdown, stage scaling (fitAll), speed/sound prefs. Reads the engine state `G`; never changes rules.
  Placeholders {"Myeloid tank":{"Kupffer cell":3,"Alveolar macrophage":2,"Inflammatory monocyte":3,"Neutrophil":2,"Monocyte":2,"Macrophage":3,"M2 macrophage":2,"M1 macrophage":3,"Trained macrophage":1,"IL-1b":2,"IL-6":2,"Granuloma formation":2,"DAMP release":1,"NETosis":1,"TNF":1,"Cytokine storm":1,"GM-CSF":1,"Atherosclerosis":2,"Rheumatoid arthritis":2,"Mycobacterium tuberculosis":1,"Staphylococcus aureus":1,"Streptococcus pneumoniae":1,"Saccharomyces cerevisiae":1},"T Th1/CD8":{"Naive CD8 T cell":3,"Naive CD4 T cell":3,"Intraepithelial lymphocyte (IEL)":2,"Immature dendritic cell":3,"ILC1":1,"Mature dendritic cell":3,"Th1 cell":3,"Cross-presentation":2,"IL-12":1,"IL-2":1,"Cytotoxic T lymphocyte (CTL)":3,"Memory CD8 T cell":1,"Memory CD4 T cell":1,"CAR T cell":1,"IFN-g":2,"Anti-CD28":2,"Chronic viral hepatitis":2,"Type 1 diabetes":2,"Influenza A (seasonal)":1,"Staphylococcus aureus":1,"SARS-CoV-2":1,"Escherichia coli K-12 (lab strain)":1},"T Th17/inflammation":{"CCL2 (MCP-1)":1,"Candida albicans":1,"Gamma-delta T cell":3,"IL-17":2,"IL-1b":3,"IL-6":1,"IgG3":1,"Inflammatory monocyte":2,"M1 macrophage":3,"Monocyte":3,"Multiple sclerosis":1,"NETosis":1,"Naive CD4 T cell":2,"Neutrophil":3,"Psoriasis":2,"Rheumatoid arthritis":2,"Streptococcus pneumoniae":2,"TNF":1,"Th17 cell":3,"Trained macrophage":1,"S1P":1,"DAMP release":1},"B/Th2/Tfh":{"Naive B cell":3,"Marginal zone B cell":3,"B-1 cell":2,"Subcapsular sinus macrophage":3,"Follicular dendritic cell":1,"Plasma cell":3,"Plasmablast":3,"Memory B cell":1,"Long-lived plasma cell":1,"IgM":2,"IgG1":2,"IgG3":1,"C1q":1,"C3b":2,"Membrane attack complex":2,"Opsonization":2,"Allergic rhinitis (hay fever)":2,"Autoimmune haemolytic anaemia (AIHA)":2,"Plasmodium falciparum":1,"Staphylococcus aureus":1,"HIV":1,"Saccharomyces cerevisiae":1},"NK / innate lymphoid":{"Activated NK cell":3,"CD56bright NK cell":1,"Candida albicans":2,"Gamma-delta T cell":3,"IL-12":1,"IL-18":3,"ILC1":3,"ILC3":3,"ILC2":2,"Measles virus":2,"Melanoma":2,"Memory-like NK cell":1,"NK cell":3,"NKT cell":3,"Plasmodium falciparum":2,"S1P":1,"Anti-CD28":1,"Ki67":2,"Intraepithelial lymphocyte (IEL)":1,"CXCL12":1},"T resident memory":{"Intraepithelial lymphocyte (IEL)":3,"Naive CD8 T cell":3,"Naive CD4 T cell":2,"Gamma-delta T cell":2,"Naive Treg":1,"Kupffer cell":1,"Tissue-resident CD8 T cell":1,"Epithelial niche":2,"CD69 retention":2,"IL-2":1,"Ki67":1,"Memory CD8 T cell":3,"Cytotoxic T lymphocyte (CTL)":2,"Th1 cell":2,"Memory CD4 T cell":1,"Treg cell":1,"Macrophage":1,"IFN-a/b":2,"Perforin":1,"Celiac disease":2,"Type 1 diabetes":2,"Influenza A (seasonal)":2,"Measles virus":1,"Listeria monocytogenes":1},"Emergency myelopoiesis":{"Neutrophil":3,"Inflammatory monocyte":3,"Monocyte":3,"Alveolar macrophage":2,"Kupffer cell":1,"Plasmacytoid DC":2,"Macrophage":3,"M1 macrophage":2,"Bone marrow transplant":1,"CCL2 (MCP-1)":3,"IL-17":2,"G-CSF":2,"GM-CSF":2,"TNF":1,"Atherosclerosis":2,"Rheumatoid arthritis":2,"Staphylococcus aureus":1,"Candida albicans":1,"Streptococcus pneumoniae":1,"Escherichia coli K-12 (lab strain)":1,"IL-1b":2},"Germinal centre":{"Naive B cell":3,"B-1 cell":2,"Marginal zone B cell":3,"Follicular dendritic cell":2,"Naive CD4 T cell":3,"Germinal center B cell":3,"Tfh cell":3,"Memory B cell":1,"Plasma cell":1,"Long-lived plasma cell":1,"Somatic hypermutation boost":2,"CD40L":3,"BAFF":1,"IgG1":2,"IgM":1,"Allergic rhinitis (hay fever)":2,"Myasthenia gravis":2,"Lupus":1,"Plasmodium falciparum":1,"Streptococcus pneumoniae":1,"Saccharomyces cerevisiae":1,"IgG3":1},"Gut patrol":{"Naive CD4 T cell":3,"Naive CD8 T cell":2,"Intraepithelial lymphocyte (IEL)":3,"Gamma-delta T cell":2,"Immature dendritic cell":2,"Mature dendritic cell":2,"Th1 cell":3,"Tfh cell":3,"Cytotoxic T lymphocyte (CTL)":2,"Memory CD8 T cell":1,"Memory CD4 T cell":1,"Tissue-resident CD8 T cell":1,"Ki67":2,"IFN-g":2,"IL-2":1,"IL-12":1,"TGF-b":1,"Listeria monocytogenes":2,"Celiac disease":2,"Mycobacterium tuberculosis":1,"Influenza A (seasonal)":1,"Escherichia coli K-12 (lab strain)":1,"Measles virus":1},"Relapse":{"Naive CD4 T cell":3,"Naive CD8 T cell":3,"Immature dendritic cell":2,"Th17 cell":3,"Th1 cell":3,"Cytotoxic T lymphocyte (CTL)":3,"Mature dendritic cell":2,"Macrophage":2,"Monocyte":2,"IL-6":1,"IFN-g":2,"Perforin":2,"Ki67":2,"TGF-b":1,"IL-1b":1,"Multiple sclerosis":2,"Psoriasis":2,"Rheumatoid arthritis":2,"Candida albicans":1,"Staphylococcus aureus":1},"Vaccine lab":{"Naive CD8 T cell":3,"Naive CD4 T cell":3,"Immature dendritic cell":3,"Mature dendritic cell":3,"Plasmacytoid DC":1,"Th1 cell":3,"Cytotoxic T lymphocyte (CTL)":3,"Memory CD8 T cell":1,"CAR T cell":1,"Cross-presentation":2,"IL-12":1,"IL-2":1,"IFN-g":2,"Checkpoint inhibitor":2,"Ki67":2,"Melanoma":2,"Influenza A (seasonal)":2,"Measles virus":1,"Listeria monocytogenes":1,"Escherichia coli K-12 (lab strain)":1,"SARS-CoV-2":1,"IL-18":1},"Type 2 lungs":{"Naive CD4 T cell":3,"Th2 cell":3,"ILC3":3,"ILC2":3,"Eosinophil":3,"Mast cell":2,"Alveolar macrophage":2,"Tfh cell":2,"Naive B cell":1,"Plasma cell":2,"IL-4":3,"IL-5":3,"Allergic asthma":2,"Allergic rhinitis (hay fever)":2,"Schistosoma mansoni":2,"Influenza A (seasonal)":2,"IL-1b":1,"Ki67":1},"NET kidney":{"Neutrophil":3,"Monocyte":1,"Inflammatory monocyte":3,"Plasmacytoid DC":2,"Naive B cell":2,"Plasmablast":2,"Plasma cell":2,"Macrophage":1,"NETosis":3,"IFN-a/b":3,"IL-6":2,"TNF":1,"BAFF":2,"Ki67":3,"Lupus":2,"Autoimmune haemolytic anaemia (AIHA)":2,"Rheumatoid arthritis":1,"Staphylococcus aureus":1,"Streptococcus pneumoniae":1,"Saccharomyces cerevisiae":1,"IL-1b":2},"Skin guard":{"Gamma-delta T cell":3,"NKT cell":3,"Intraepithelial lymphocyte (IEL)":3,"Th17 cell":3,"Naive CD4 T cell":3,"Neutrophil":2,"Macrophage":2,"Immature dendritic cell":2,"IL-17":3,"IL-23":2,"IL-1b":2,"TNF":1,"Perforin":2,"Ki67":1,"Staphylococcus aureus":2,"Candida albicans":2,"Psoriasis":2,"Streptococcus pneumoniae":1,"Escherichia coli K-12 (lab strain)":1},"Sepsis":{"Monocyte":3,"Neutrophil":3,"Macrophage":3,"M1 macrophage":3,"Inflammatory monocyte":3,"Kupffer cell":3,"Alveolar macrophage":2,"IL-1b":3,"IL-6":3,"TNF":2,"NETosis":2,"GM-CSF":1,"Cytokine storm":1,"Staphylococcus aureus":2,"Yersinia pestis":2,"Streptococcus pneumoniae":2,"Mycobacterium tuberculosis":1,"Escherichia coli K-12 (lab strain)":1},"Metastasis":{"M2 macrophage":3,"Macrophage":3,"Kupffer cell":3,"Monocyte":3,"Inflammatory monocyte":3,"Neutrophil":2,"Trained macrophage":1,"TGF-b":3,"IL-6":2,"GM-CSF":2,"G-CSF":2,"CCL2 (MCP-1)":3,"Fibrosis":1,"Checkpoint inhibitor":1,"Melanoma":2,"B-cell lymphoma":1,"SARS-CoV-2":1,"Staphylococcus aureus":1,"Streptococcus pneumoniae":1,"Candida albicans":1,"Saccharomyces cerevisiae":1}} and {
 "Myeloid tank": {
  "title": "The wall that flares",
  "text": "Outlast, then flare. Put two cheap myeloid cells per turn on the board and keep one Guard up (Kupffer, Alveolar, Macrophage). Granuloma formation heals your Guard cells by 20 and makes them take 20 less damage for a turn; DAMP release puts 2 Inflammation stacks on an enemy card; TNF and M1 spread Inflammation. Atherosclerosis hits harder every turn, and Rheumatoid arthritis spreads Inflammation while you have a myeloid cell. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2. Leader: evolve an M1 macrophage into the Multinucleated giant cell; your Guard cells heal 10 each turn and their attacks apply Inflammation."
 },
 "T Th1/CD8": {
  "title": "Prime, license, exhaust",
  "text": "Set up, then burst. Play your free naive T cells and Immature dendritic cells first; use Mature on an Immature DC to turn it into a Mature DC, and play Cross-presentation to license your CD8 cells (+20 damage and +20 HP, and you draw a card). A Th1 on the board gives Serial killing: a CD8 cell that destroys a card can attack again. IL-2 evolves one of your Tier 1 cells into a Tier 2 cell for free, and Anti-CD28 lets a T cell that already attacked hit a second time. Type 1 diabetes hits harder with each CD8 cell, and Chronic viral hepatitis makes the strongest enemy cell deal 10 less. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2. Leader: evolve a Mature DC into cDC1; every CD8 cell you play is licensed at once."
 },
 "T Th17/inflammation": {
  "title": "Mark, then swarm",
  "text": "Put Inflammation on enemy cells (Th17 cell, IL-1β, Rheumatoid arthritis, Psoriasis), then Neutrophils hit inflamed targets for +20. G-CSF brings the Neutrophils, and IL-17 gives your Th17 cells and Neutrophils +20 for a turn. Multiple sclerosis heals 20 HP every turn, so it stays on the board. Leader: Tfh13 cell. Evolve a Naive CD4 or a Th17 cell into it: your other CD4 cells hit +30. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "B/Th2/Tfh": {
  "title": "The antibody factory",
  "text": "Slow control. Keep a B cell: attach an antibody to it for +20 damage and +20 HP (it glows yellow), or attach it to an enemy to tick 10 damage per turn while you control a B cell. Six antibodies: two at most on each B cell, the others on enemies. The Subcapsular sinus macrophage Guards and fetches one antibody; a Plasma cell takes 1 AP off your first antibody or Complement card each turn; MAC executes a stacked target. AIHA takes 1 AP from the opponent when it is played. Weak early, strongest late. Leader: evolve a Plasma cell or a Plasmablast into the IgM plasmablast; Complement cards cost 1 less AP, antibodies too, and the MAC needs nothing attached."
 },
 "NK / innate lymphoid": {
  "title": "First strike",
  "text": "Flood the board with innate cells on turns 1 and 2 (Gamma-delta T cells are Rapid: they do not count in the 2 new cells per turn). IL-12 brings an NK cell for free, ILC1 gives your Phagocytes and CD8 cells +10 while it is on the board, and Perforin finishes a damaged target. Keep a Kupffer cell on Guard. Leader: Tissue γδ T cell. Evolve a Gamma-delta T cell into it. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "T resident memory": {
  "title": "Stay, guard, strike",
  "text": "Hold the border. Play your free IEL and naive T cells, then let Epithelial niche fetch a TRM or an IEL for free. CD69 retention heals a Tier 2 T cell by 30 and makes it immune to damage until your next turn, so your Memory CD8 cells can recall again and again. IL-2 evolves a Tier 1 cell for free. Type 1 diabetes hits harder with each CD8 cell, and Celiac disease makes the opponent discard a card. Leader: evolve a TRM or a Memory CD8 into the CD103⁺ sentinel TRM. It sounds the first alarm (20 damage to an enemy Pathogen or Disease), shields your Memory CD8 and IEL cells from Pathogen and Disease abilities and hits Viruses 20 harder."
 },
 "Emergency myelopoiesis": {
  "title": "Flood the field",
  "text": "Out-number them. Neutrophils and Inflammatory monocytes are cheap and fast: G-CSF recruits a Neutrophil, CCL2 a monocyte, and GM-CSF finds a Tier 2 Myeloid cell, and Bone marrow transplant heals your line. Atherosclerosis hits harder every turn, and Rheumatoid arthritis spreads Inflammation while you have a myeloid cell. Leader: evolve a Neutrophil or an Inflammatory monocyte into the Neutrophil swarm. Under it every Tier 1 myeloid cell can attack the turn it is played and hits 10 harder."
 },
 "Germinal centre": {
  "title": "Mutate, select, neutralize",
  "text": "Make your B cells better every turn. Play naive B and B-1 cells, bring Tfh cells and Follicular dendritic cells for the germinal centre, and use Somatic hypermutation boost to give a B cell +20 damage for good (max +60, draw a card). Antibodies on B cells add +20 damage and +20 HP. Myasthenia gravis makes every enemy cell deal 10 less, and Lupus heals 10 HP every turn. Leader: evolve a Germinal center B cell or a Memory B cell into the Broadly neutralizing B cell. Each turn one of your B cells gains +10 damage (max +50) and it hits for 60."
 },
 "Gut patrol": {
  "title": "Patrol the gut",
  "text": "Guard the border, then strike. Play your free IEL and naive T cells, add gamma-delta T cells, let IgA heal your Host while it sits on an enemy card, and keep Tfh and Th1 cells coming for help and licensing; the TRM stays in the tissue. Celiac disease makes the opponent discard a card, and Schistosoma has Armour: the first attack each turn deals 20 less. Leader: αβ T cell, waiting outside your 40 cards. Evolve a Th1 cell or a Tfh cell into it. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Relapse": {
  "title": "Come back again and again",
  "text": "Autoreactive T cells that never stay down. Evolve Th17 and Th1 cells from your naive cells, back them with M1 macrophages, and stack Inflammation with DAMP release, Psoriasis and Rheumatoid arthritis. Then Cytokine storm cashes it in. Multiple sclerosis heals 20 HP every turn. This is the hardest of the scientist decks: play for the long game. Leader: Relapsing-remitting MS stays in the Leader zone and can be played once, for free, when your Host is at half HP or less. Keep your Host alive until then. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Vaccine lab": {
  "title": "Prime, then boost",
  "text": "Build the response with dendritic cells. Evolve Mature DCs, add Th1 cells and CTLs, and use Cross-presentation to license your killers; Checkpoint inhibitor and the CAR T cell finish. Melanoma takes 10 less damage from immune cards. B-cell lymphoma is a BSL 4 card: very strong, but its loss counts as 2 knockouts. Leader: DC vaccine stays in the Leader zone. Once you have a Mature DC and a Tier 2 T cell on your board, you can play it once, for its own 3 AP. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Type 2 lungs": {
  "title": "Defend the airway",
  "text": "Put IgE on the target: the Subcapsular sinus macrophage finds one the first time it Guards. Then Eosinophils hit much harder. IgA on an enemy card heals your Host 10 each turn, 20 with a Th2 cell. A Th2 cell makes IgE and Eosinophils cheaper, and feeds Allergic asthma. Leader: Tfh13 cell. Evolve a Naive CD4 or a Th2 cell into it: your other CD4 cells hit +30. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "NET kidney": {
  "title": "Trap and tear",
  "text": "Neutrophils and monocytes in numbers, NETosis and IFN-α/β to push, and a few B cells for the autoimmune Diseases (Lupus, AIHA). AIHA takes 1 AP from the opponent when it is played, and Myasthenia gravis makes every enemy cell deal 10 less. Leader: Lupus neutrophil. Evolve a Neutrophil into it. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Skin guard": {
  "title": "Strike first at the barrier",
  "text": "Cheap barrier cells: gamma-delta, IEL and naive T cells, Th17 cells behind them. Gamma-delta cells are Rapid: they do not count in the 2 new cells per turn. Epithelial niche brings a TRM or an IEL for free, Cross-presentation licenses your CD8 cells, and Perforin finishes a damaged target. Leader: Tissue γδ T cell. Evolve a Gamma-delta T cell into it. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Sepsis": {
  "title": "Ride the storm",
  "text": "Monocytes, neutrophils and macrophages flood the board; IL-1β, IL-6 and TNF keep the fire going and the Cytokine storm finishes. Leader: Septic shock stays in the Leader zone. When your Host is 60 HP or more below its maximum, play it once. It costs the usual 3 cards for BSL 4. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Metastasis": {
  "title": "Kill, then strike the niche",
  "text": "Myeloid cells that make room, TGF-β and CCL2 to feed the niche, and checkpoint release at the right time. Tuberculosis heals 20 HP every turn. B-cell lymphoma is a BSL 4 card: very strong, but its loss counts as 2 knockouts. Leader: Seed and soil stays in the Leader zone. Once an enemy Pathogen or Disease has been destroyed, play it once, for its own 3 AP, to hit the enemy Host. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 }
} are replaced by build.py with data/decks.json and data/tutorials.json. */
'use strict';
const $ = id => document.getElementById(id);
const ICON = {Pathogen: 'P', Disease: 'D', Cell: 'C', 'Antibody / complement': 'A', Molecule: 'M'};
let G = null,
  ME = 0,
  HOT = false,
  NET = null,
  MULL = null,
  S = {msg: '', pending: null, discard: null, sel: null, busy: false, turn: 0},
  CFG = {you: 'Myeloid tank', ai: 'Random legal deck', mode: 'ai', level: 'postdoc'};
const STORE_KEY = 'tcg_mydecks_v1'; // v80: my decks have their own slot; tcg_decks_v1 keeps the unlocked decks and points
let MEMSTORE = {};
function loadDecks() {
  try {
    let s = localStorage.getItem(STORE_KEY);
    if (s === null) {
      // first time after v80: move the decks out of the shared slot
      const o = JSON.parse(localStorage.getItem('tcg_decks_v1') || '{}') || {};
      delete o.pts;
      delete o.own;
      s = JSON.stringify(o);
      localStorage.setItem(STORE_KEY, s);
    }
    return JSON.parse(s) || {};
  } catch (e) {
    return MEMSTORE;
  }
}
function saveDecks(d) {
  MEMSTORE = d;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(d));
  } catch (e) {}
}
const toList = counts => {
  const a = [];
  for (const [n, k] of Object.entries(counts)) if (C[n]) for (let i = 0; i < k; i++) a.push(C[n]);
  return a;
};
const FIXEDDECKS = {"Myeloid tank":{"Kupffer cell":3,"Alveolar macrophage":2,"Inflammatory monocyte":3,"Neutrophil":2,"Monocyte":2,"Macrophage":3,"M2 macrophage":2,"M1 macrophage":3,"Trained macrophage":1,"IL-1b":2,"Granuloma formation":2,"DAMP release":1,"TNF":1,"Cytokine storm":1,"Vascular leak":1,"Decoy receptor":1,"Emergency haematopoiesis":1,"Atherosclerosis":2,"Rheumatoid arthritis":2,"Mycobacterium tuberculosis":1,"Staphylococcus aureus":1,"Streptococcus pneumoniae":1,"Saccharomyces cerevisiae":1,"CCL2 (MCP-1)":1},"T Th1/CD8":{"Naive CD8 T cell":3,"Naive CD4 T cell":3,"Intraepithelial lymphocyte (IEL)":3,"Immature dendritic cell":3,"Mature dendritic cell":3,"Th1 cell":3,"Cross-presentation":2,"IL-2":1,"Cytotoxic T lymphocyte (CTL)":3,"Memory CD8 T cell":1,"Memory CD4 T cell":1,"CAR T cell":1,"IFN-g":1,"Anti-CD28":1,"Immunopathology":1,"CTLA-4":1,"Immune exhaustion":1,"Chronic viral hepatitis":2,"Type 1 diabetes":2,"Influenza A (seasonal)":1,"Staphylococcus aureus":1,"SARS-CoV-2":1,"Escherichia coli K-12 (lab strain)":1},"T Th17/inflammation":{"GM-CSF":1,"IL-2":3,"Inflammatory monocyte":3,"Kupffer cell":3,"Naive CD4 T cell":3,"Neutrophil":3,"Th17 cell":3,"G-CSF":2,"IL-17":2,"IL-23":2,"Immature dendritic cell":2,"Multiple sclerosis":2,"Psoriasis":2,"Streptococcus pneumoniae":2,"Candida albicans":1,"IL-1b":1,"IL-6":1,"Rheumatoid arthritis":1,"Trained macrophage":1,"M1 macrophage":2},"B/Th2/Tfh":{"Naive B cell":3,"Marginal zone B cell":2,"B-1 cell":2,"Subcapsular sinus macrophage":3,"Follicular dendritic cell":2,"Plasma cell":3,"Plasmablast":3,"Memory B cell":1,"Long-lived plasma cell":1,"IgM":3,"IgG1":3,"C3b":2,"Membrane attack complex":2,"Anergy":1,"Memory recall":1,"Allergic rhinitis (hay fever)":2,"Autoimmune haemolytic anaemia (AIHA)":2,"Plasmodium falciparum":1,"Staphylococcus aureus":1,"HIV":1,"Saccharomyces cerevisiae":1},"NK / innate lymphoid":{"Activated NK cell":3,"Gamma-delta T cell":3,"IL-12":2,"Kupffer cell":2,"Monocyte":2,"NK cell":3,"Chronic viral hepatitis":2,"HIV":2,"ILC1":2,"Melanoma":2,"Perforin":2,"Staphylococcus aureus":2,"Alveolar macrophage":1,"CD56bright NK cell":2,"CXCL12":1,"IL-2":1,"ILC3":1,"Ki67":1,"Memory-like NK cell":1,"NKT cell":1,"S1P":1,"Trained macrophage":1,"Plasmacytoid DC":2},"T resident memory":{"Intraepithelial lymphocyte (IEL)":3,"Naive CD8 T cell":3,"Naive CD4 T cell":2,"Gamma-delta T cell":2,"Naive Treg":1,"Kupffer cell":1,"Tissue-resident CD8 T cell":1,"Epithelial niche":2,"CD69 retention":2,"IL-2":1,"Ki67":1,"Memory CD8 T cell":3,"Cytotoxic T lymphocyte (CTL)":2,"Th1 cell":2,"Memory CD4 T cell":1,"Treg cell":1,"Macrophage":1,"IFN-a/b":2,"Perforin":1,"Celiac disease":2,"Type 1 diabetes":2,"Influenza A (seasonal)":2,"Measles virus":1,"Listeria monocytogenes":1},"Emergency myelopoiesis":{"Neutrophil":3,"Inflammatory monocyte":3,"Monocyte":3,"Alveolar macrophage":2,"Kupffer cell":1,"Plasmacytoid DC":2,"Macrophage":3,"M1 macrophage":2,"Bone marrow transplant":1,"CCL2 (MCP-1)":3,"IL-17":2,"G-CSF":2,"GM-CSF":2,"TNF":1,"Atherosclerosis":2,"Rheumatoid arthritis":2,"Staphylococcus aureus":1,"Candida albicans":1,"Streptococcus pneumoniae":1,"Escherichia coli K-12 (lab strain)":1,"IL-1b":2},"Germinal centre":{"Naive B cell":3,"B-1 cell":2,"Marginal zone B cell":3,"Follicular dendritic cell":2,"Naive CD4 T cell":3,"Germinal center B cell":3,"Tfh cell":3,"Memory B cell":1,"Plasma cell":1,"Long-lived plasma cell":1,"Somatic hypermutation boost":2,"CD40L":3,"BAFF":1,"IgG1":2,"IgM":1,"Allergic rhinitis (hay fever)":2,"Myasthenia gravis":2,"Lupus":1,"Plasmodium falciparum":1,"Streptococcus pneumoniae":1,"Saccharomyces cerevisiae":1,"IgG3":1},"Gut patrol":{"Cytotoxic T lymphocyte (CTL)":3,"IgA":3,"Intraepithelial lymphocyte (IEL)":3,"Marginal zone B cell":3,"Naive CD4 T cell":3,"Naive CD8 T cell":3,"Celiac disease":2,"Epithelial niche":2,"Schistosoma mansoni":1,"Tfh cell":2,"Th1 cell":2,"CAR T cell":1,"Cross-presentation":1,"Escherichia coli K-12 (lab strain)":1,"Influenza A (seasonal)":1,"Listeria monocytogenes":1,"Memory B cell":1,"Memory CD8 T cell":1,"Plasma cell":1,"Tissue-resident CD8 T cell":1,"Type 1 diabetes":1,"Gamma-delta T cell":2,"HIV":1},"Relapse":{"Naive CD4 T cell":3,"Monocyte":3,"Inflammatory monocyte":3,"Kupffer cell":3,"Immature dendritic cell":1,"Neutrophil":1,"Th17 cell":3,"Th1 cell":2,"M1 macrophage":3,"Trained macrophage":1,"Ki67":2,"IL-17":1,"IL-2":1,"DAMP release":1,"IL-6":1,"Cytokine storm":1,"Fibrosis":1,"Anergy":1,"Multiple sclerosis":2,"Psoriasis":2,"Rheumatoid arthritis":2,"Candida albicans":1,"Staphylococcus aureus":1},"Vaccine lab":{"Checkpoint inhibitor":3,"Cytotoxic T lymphocyte (CTL)":3,"Immature dendritic cell":3,"Intraepithelial lymphocyte (IEL)":3,"Mature dendritic cell":3,"Naive CD4 T cell":3,"Naive CD8 T cell":3,"Cross-presentation":2,"Escherichia coli K-12 (lab strain)":2,"Melanoma":2,"SARS-CoV-2":2,"Th1 cell":2,"B-cell lymphoma":1,"CAR T cell":1,"IL-12":1,"Immune exhaustion":1,"Listeria monocytogenes":1,"Memory CD4 T cell":1,"Memory CD8 T cell":1,"Perforin":1,"Plasmacytoid DC":1},"Type 2 lungs":{"Naive CD4 T cell":3,"Naive Treg":1,"Th2 cell":2,"Tfh cell":2,"Eosinophil":3,"ILC2":2,"Subcapsular sinus macrophage":3,"Alveolar macrophage":3,"Naive B cell":2,"B-1 cell":1,"IgE":3,"IgA":2,"IL-2":2,"IL-5":1,"S1P":1,"CXCL12":1,"Allergic asthma":2,"Allergic rhinitis (hay fever)":2,"Schistosoma mansoni":2,"Plasmodium falciparum":2},"NET kidney":{"IgG1":3,"Inflammatory monocyte":3,"NETosis":3,"Naive B cell":3,"Neutrophil":3,"Autoimmune haemolytic anaemia (AIHA)":2,"IL-2":2,"Lupus":2,"Monocyte":2,"Myasthenia gravis":2,"Plasmablast":2,"Plasmacytoid DC":2,"Subcapsular sinus macrophage":2,"Atherosclerosis":1,"B-1 cell":1,"Emergency haematopoiesis":1,"IFN-a/b":1,"Marginal zone B cell":1,"Memory B cell":1,"Plasma cell":1,"Rheumatoid arthritis":1,"Trained macrophage":1},"Skin guard":{"Gamma-delta T cell":3,"Intraepithelial lymphocyte (IEL)":3,"Naive CD8 T cell":3,"Naive CD4 T cell":3,"Inflammatory monocyte":2,"Memory CD8 T cell":2,"Cytotoxic T lymphocyte (CTL)":2,"Th17 cell":2,"Tissue-resident CD8 T cell":1,"CAR T cell":1,"Epithelial niche":2,"Cross-presentation":2,"Ki67":2,"IL-2":1,"TNF":1,"S1P":1,"Perforin":1,"Staphylococcus aureus":2,"Escherichia coli K-12 (lab strain)":2,"Melanoma":2,"Psoriasis":2},"Sepsis":{"Monocyte":3,"Neutrophil":3,"Macrophage":3,"M1 macrophage":3,"Inflammatory monocyte":3,"Kupffer cell":3,"Alveolar macrophage":2,"IL-1b":3,"IL-6":2,"TNF":2,"NETosis":1,"GM-CSF":1,"Cytokine storm":1,"Staphylococcus aureus":2,"Yersinia pestis":2,"Streptococcus pneumoniae":2,"Mycobacterium tuberculosis":1,"Escherichia coli K-12 (lab strain)":1,"IL-2":1,"Trained macrophage":1},"Metastasis":{"Alveolar macrophage":3,"CCL2 (MCP-1)":3,"Inflammatory monocyte":3,"Kupffer cell":3,"M1 macrophage":3,"M2 macrophage":3,"Monocyte":3,"GM-CSF":2,"Macrophage":2,"Melanoma":2,"Mycobacterium tuberculosis":2,"Staphylococcus aureus":2,"TGF-b":2,"B-cell lymphoma":1,"Checkpoint inhibitor":1,"Fibrosis":1,"SARS-CoV-2":1,"Trained macrophage":1,"Neutrophil":2}};
// parked for the beta: not offered to the player (the lists stay in FIXEDDECKS: enemies in the campaign and the run still use their cards)
const PARKED_DECKS = [];
// v72: every duel gives points (win 2, loss 1) to the family of the deck played. At 3, 8, 15, 24 points the next deck of the family challenges you: beat it to win it.
const PATH72 = {'T Th1/CD8': ['T Th17/inflammation', 'T resident memory', 'Vaccine lab', 'Relapse'], 'Myeloid tank': ['Emergency myelopoiesis', 'Sepsis', 'NET kidney', 'Metastasis'], 'B/Th2/Tfh': ['Germinal centre', 'Type 2 lungs', 'Gut patrol'], 'NK / innate lymphoid': ['Skin guard']};
const STEP72 = [3, 8, 15, 24], ANY72 = 'NK / innate lymphoid', START72 = ['T Th1/CD8', 'Myeloid tank', 'B/Th2/Tfh'];
let DK72 = null;
const load72 = () => {
  if (DK72) return DK72;
  loadDecks(); // v80: moves the saved decks to their own slot before this one is written again
  try {
    DK72 = JSON.parse(localStorage.getItem('tcg_decks_v1'));
  } catch (e) {}
  DK72 = DK72 && DK72.pts && DK72.own ? DK72 : {pts: {}, own: []};
  return DK72;
};
const save72 = () => {
  try {
    localStorage.setItem('tcg_decks_v1', JSON.stringify(DK72));
  } catch (e) {}
};
// decks opened before v72 (whole campaign, scientist missions) stay open, and a scientist mission still gives its deck at once
const deckOn = k => {
  const o = load72();
  if (START72.includes(k) || o.own.includes(k)) return true;
  if ((BFG_DECKS.includes(k) && bfgOn()) || (SCI_DECKS[k] && sciOn(k))) {
    o.own.push(k);
    save72();
    return true;
  }
  return false;
};
const fam72 = k => (START72.includes(k) || k === ANY72 ? k : Object.keys(PATH72).find(f => PATH72[f].includes(k)) || null);
const sum72 = () => Object.values(load72().pts).reduce((a, b) => a + b, 0);
// [points, points needed] for a locked deck
const need72 = k => {
  if (k === ANY72) return [sum72(), STEP72[0]];
  const f = fam72(k);
  return [load72().pts[f] || 0, STEP72[PATH72[f].indexOf(k)]];
};
const ready72 = k => !deckOn(k) && need72(k)[0] >= need72(k)[1];
// the deck in sight for a family: the first locked one of its row (the NK deck comes first, with any deck)
const next72 = f => (!deckOn(ANY72) && ready72(ANY72) ? ANY72 : (PATH72[f] || []).find(k => !deckOn(k)) || (!deckOn(ANY72) ? ANY72 : null));
// v47: three decks unlock when the whole campaign has been won (persistent flag)
const BFG_DECKS = ['T resident memory', 'Emergency myelopoiesis', 'Germinal centre'];
const bfgOn = () => {
  try {
    return localStorage.getItem('immtcg_bfg') === '1';
  } catch (e) {
    return false;
  }
};
// v48: eight decks led by a scientist card, each unlocked by winning its scientist mission
const SCI_DECKS = {'Gut patrol': 's1', Relapse: 's2', 'Vaccine lab': 's3', 'Type 2 lungs': 's4', 'NET kidney': 's5', 'Skin guard': 's6', Sepsis: 's7', Metastasis: 's8'};
const sciOn = k => {
  if (!SCI_DECKS[k]) return true;
  try {
    return !!(typeof SAVE24 !== 'undefined' && SAVE24.spec && SAVE24.spec[SCI_DECKS[k]] && SAVE24.spec[SCI_DECKS[k]].won);
  } catch (e) {
    return false;
  }
};
// v48z: a new campaign or a reset locks the unlocked decks again (the three campaign decks and the scientist decks), and a locked deck
// can no longer stay selected as the player's deck or the opponent's deck
function relockDecks() {
  Object.keys(FIXEDDECKS).forEach(deckOn); // v72: a deck you have won stays yours, also in a new campaign
  try {
    if (typeof SAVE24 !== 'undefined' && SAVE24) SAVE24.spec = {};
  } catch (e) {}
  try {
    const ok = k => !FIXEDDECKS[k] || PLAYDECKS().includes(k);
    if (typeof CFG !== 'undefined' && CFG) {
      if (!ok(CFG.you)) CFG.you = 'Myeloid tank';
      if (!ok(CFG.ai)) CFG.ai = 'Random legal deck';
      if (!ok(CFG._you)) CFG._you = 'Myeloid tank';
    }
    if (typeof HS !== 'undefined' && HS && HS.deck && !ok(HS.deck)) HS.deck = null;
  } catch (e) {}
}
const PLAYDECKS = () => Object.keys(FIXEDDECKS).filter(deckOn);
// v48: the Leader of a custom deck (deck name -> Leader name), chosen in the deck builder; without a choice the automatic Leader is used
const DLK = 'immtcg_dleader';
const dleaders = () => {
  try {
    return JSON.parse(localStorage.getItem(DLK) || '{}') || {};
  } catch (e) {
    return {};
  }
};
const setDLeader = (n, l) => {
  const d = dleaders();
  if (l) d[n] = l;
  else delete d[n];
  try {
    localStorage.setItem(DLK, JSON.stringify(d));
  } catch (e) {}
};
// every Leader a custom deck may use: the Leader cells of the three first decks and of the unlocked decks, and the unlocked scientist Leaders
const leaderUnlocked = n => {
  const k = n === 'Tissue ILC2' ? ['Type 2 lungs'] : Object.keys(LEADERKEY).filter(x => LEADERKEY[x] === n); // v79: Tissue ILC2 still comes with the asthma deck
  return !k.length || k.some(deckOn);
};
const leaderChoices = list => {
  const names = [...Object.values(C).filter(c => c.leader).map(c => c.name), ...Object.keys(SCI_LEADERS)];
  return names.filter(n => leaderUnlocked(n) && (!leadCard(n).from || list.some(c => leadCard(n).from.includes(c.name))));
};
const customLeader = (n, list) => {
  const l = dleaders()[n];
  return l && leaderChoices(list).includes(l) ? l : leaderAuto(list);
};
const LEADURL = {};
const leaderURL = n => {
  const c = leadCard(n);
  if (!c) return '';
  return (
    LEADURL[n] ||
    (LEADURL[n] =
      svgURL59(leaderFace(SVGS[c.id] || ''))
    )
  );
};
const TUTORIALS = {
 "Myeloid tank": {
  "title": "The wall that flares",
  "text": "Outlast, then flare. Put two cheap myeloid cells per turn on the board and keep one Guard up (Kupffer, Alveolar, Macrophage). Granuloma formation heals your Guard cells by 20 and makes them take 20 less damage for a turn; DAMP release puts 2 Inflammation stacks on an enemy card; TNF and M1 spread Inflammation. Atherosclerosis hits harder every turn, and Rheumatoid arthritis spreads Inflammation while you have a myeloid cell. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2. Leader: evolve an M1 macrophage into the Multinucleated giant cell; your Guard cells heal 10 each turn and their attacks apply Inflammation."
 },
 "T Th1/CD8": {
  "title": "Prime, license, exhaust",
  "text": "Set up, then burst. Play your free naive T cells and Immature dendritic cells first; use Mature on an Immature DC to turn it into a Mature DC, and play Cross-presentation to license your CD8 cells (+20 damage and +20 HP, and you draw a card). A Th1 on the board gives Serial killing: a CD8 cell that destroys a card can attack again. IL-2 evolves one of your Tier 1 cells into a Tier 2 cell for free, and Anti-CD28 lets a T cell that already attacked hit a second time. Type 1 diabetes hits harder with each CD8 cell, and Chronic viral hepatitis makes the strongest enemy cell deal 10 less. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2. Leader: evolve a Mature DC into cDC1; every CD8 cell you play is licensed at once."
 },
 "T Th17/inflammation": {
  "title": "Mark, then swarm",
  "text": "Put Inflammation on enemy cells (Th17 cell, IL-1β, Rheumatoid arthritis, Psoriasis), then Neutrophils hit inflamed targets for +20. G-CSF brings the Neutrophils, and IL-17 gives your Th17 cells and Neutrophils +20 for a turn. Multiple sclerosis heals 20 HP every turn, so it stays on the board. Leader: Tfh13 cell. Evolve a Naive CD4 or a Th17 cell into it: your other CD4 cells hit +30. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "B/Th2/Tfh": {
  "title": "The antibody factory",
  "text": "Slow control. Keep a B cell: attach an antibody to it for +20 damage and +20 HP (it glows yellow), or attach it to an enemy to tick 10 damage per turn while you control a B cell. Six antibodies: two at most on each B cell, the others on enemies. The Subcapsular sinus macrophage Guards and fetches one antibody; a Plasma cell takes 1 AP off your first antibody or Complement card each turn; MAC executes a stacked target. AIHA takes 1 AP from the opponent when it is played. Weak early, strongest late. Leader: evolve a Plasma cell or a Plasmablast into the IgM plasmablast; Complement cards cost 1 less AP, antibodies too, and the MAC needs nothing attached."
 },
 "NK / innate lymphoid": {
  "title": "First strike",
  "text": "Flood the board with innate cells on turns 1 and 2 (Gamma-delta T cells are Rapid: they do not count in the 2 new cells per turn). IL-12 brings an NK cell for free, ILC1 gives your Phagocytes and CD8 cells +10 while it is on the board, and Perforin finishes a damaged target. Keep a Kupffer cell on Guard. Leader: Tissue γδ T cell. Evolve a Gamma-delta T cell into it. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "T resident memory": {
  "title": "Stay, guard, strike",
  "text": "Hold the border. Play your free IEL and naive T cells, then let Epithelial niche fetch a TRM or an IEL for free. CD69 retention heals a Tier 2 T cell by 30 and makes it immune to damage until your next turn, so your Memory CD8 cells can recall again and again. IL-2 evolves a Tier 1 cell for free. Type 1 diabetes hits harder with each CD8 cell, and Celiac disease makes the opponent discard a card. Leader: evolve a TRM or a Memory CD8 into the CD103⁺ sentinel TRM. It sounds the first alarm (20 damage to an enemy Pathogen or Disease), shields your Memory CD8 and IEL cells from Pathogen and Disease abilities and hits Viruses 20 harder."
 },
 "Emergency myelopoiesis": {
  "title": "Flood the field",
  "text": "Out-number them. Neutrophils and Inflammatory monocytes are cheap and fast: G-CSF recruits a Neutrophil, CCL2 a monocyte, and GM-CSF finds a Tier 2 Myeloid cell, and Bone marrow transplant heals your line. Atherosclerosis hits harder every turn, and Rheumatoid arthritis spreads Inflammation while you have a myeloid cell. Leader: evolve a Neutrophil or an Inflammatory monocyte into the Neutrophil swarm. Under it every Tier 1 myeloid cell can attack the turn it is played and hits 10 harder."
 },
 "Germinal centre": {
  "title": "Mutate, select, neutralize",
  "text": "Make your B cells better every turn. Play naive B and B-1 cells, bring Tfh cells and Follicular dendritic cells for the germinal centre, and use Somatic hypermutation boost to give a B cell +20 damage for good (max +60, draw a card). Antibodies on B cells add +20 damage and +20 HP. Myasthenia gravis makes every enemy cell deal 10 less, and Lupus heals 10 HP every turn. Leader: evolve a Germinal center B cell or a Memory B cell into the Broadly neutralizing B cell. Each turn one of your B cells gains +10 damage (max +50) and it hits for 60."
 },
 "Gut patrol": {
  "title": "Patrol the gut",
  "text": "Guard the border, then strike. Play your free IEL and naive T cells, add gamma-delta T cells, let IgA heal your Host while it sits on an enemy card, and keep Tfh and Th1 cells coming for help and licensing; the TRM stays in the tissue. Celiac disease makes the opponent discard a card, and Schistosoma has Armour: the first attack each turn deals 20 less. Leader: αβ T cell, waiting outside your 40 cards. Evolve a Th1 cell or a Tfh cell into it. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Relapse": {
  "title": "Come back again and again",
  "text": "Autoreactive T cells that never stay down. Evolve Th17 and Th1 cells from your naive cells, back them with M1 macrophages, and stack Inflammation with DAMP release, Psoriasis and Rheumatoid arthritis. Then Cytokine storm cashes it in. Multiple sclerosis heals 20 HP every turn. This is the hardest of the scientist decks: play for the long game. Leader: Relapsing-remitting MS stays in the Leader zone and can be played once, for free, when your Host is at half HP or less. Keep your Host alive until then. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Vaccine lab": {
  "title": "Prime, then boost",
  "text": "Build the response with dendritic cells. Evolve Mature DCs, add Th1 cells and CTLs, and use Cross-presentation to license your killers; Checkpoint inhibitor and the CAR T cell finish. Melanoma takes 10 less damage from immune cards. B-cell lymphoma is a BSL 4 card: very strong, but its loss counts as 2 knockouts. Leader: DC vaccine stays in the Leader zone. Once you have a Mature DC and a Tier 2 T cell on your board, you can play it once, for its own 3 AP. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Type 2 lungs": {
  "title": "Defend the airway",
  "text": "Put IgE on the target: the Subcapsular sinus macrophage finds one the first time it Guards. Then Eosinophils hit much harder. IgA on an enemy card heals your Host 10 each turn, 20 with a Th2 cell. A Th2 cell makes IgE and Eosinophils cheaper, and feeds Allergic asthma. Leader: Tfh13 cell. Evolve a Naive CD4 or a Th2 cell into it: your other CD4 cells hit +30. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "NET kidney": {
  "title": "Trap and tear",
  "text": "Neutrophils and monocytes in numbers, NETosis and IFN-α/β to push, and a few B cells for the autoimmune Diseases (Lupus, AIHA). AIHA takes 1 AP from the opponent when it is played, and Myasthenia gravis makes every enemy cell deal 10 less. Leader: Lupus neutrophil. Evolve a Neutrophil into it. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Skin guard": {
  "title": "Strike first at the barrier",
  "text": "Cheap barrier cells: gamma-delta, IEL and naive T cells, Th17 cells behind them. Gamma-delta cells are Rapid: they do not count in the 2 new cells per turn. Epithelial niche brings a TRM or an IEL for free, Cross-presentation licenses your CD8 cells, and Perforin finishes a damaged target. Leader: Tissue γδ T cell. Evolve a Gamma-delta T cell into it. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Sepsis": {
  "title": "Ride the storm",
  "text": "Monocytes, neutrophils and macrophages flood the board; IL-1β, IL-6 and TNF keep the fire going and the Cytokine storm finishes. Leader: Septic shock stays in the Leader zone. When your Host is 60 HP or more below its maximum, play it once. It costs the usual 3 cards for BSL 4. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 },
 "Metastasis": {
  "title": "Kill, then strike the niche",
  "text": "Myeloid cells that make room, TGF-β and CCL2 to feed the niche, and checkpoint release at the right time. Tuberculosis heals 20 HP every turn. B-cell lymphoma is a BSL 4 card: very strong, but its loss counts as 2 knockouts. Leader: Seed and soil stays in the Leader zone. Once an enemy Pathogen or Disease has been destroyed, play it once, for its own 3 AP, to hit the enemy Host. Pathogens cost cards to play: BSL 1 is free, BSL 2 costs 1 discard, BSL 3 costs 2, BSL 4 costs 3."
 }
};
function fixedList(n) {
  const d = [];
  for (const [k, c] of Object.entries(FIXEDDECKS[n])) for (let i = 0; i < c; i++) d.push(C[k]);
  return d;
}
function deckForSide(side, sel) {
  const fx = CFG.fixed && CFG.fixed[side];
  if (fx && fx.name === sel) return fx.list.slice();
  return deckFor(sel);
}
// v58: "Random deck" picks one of the ready-made decks the player has unlocked
let LASTDK = [null, null];
const realDeck = k => { if (k !== 'Random legal deck') return k; const a = PLAYDECKS(); return a[Math.floor(Math.random() * a.length)]; };
function deckFor(sel) {
  sel = realDeck(sel);
  if (sel.startsWith('My deck: ')) {
    const d = loadDecks()[sel.slice(9)];
    if (d && !legalDeckCheck(toList(d)).length) return toList(d);
  }
  if (FIXEDDECKS[sel]) return fixedList(sel);
  return randomDeck();
}
function setMsg(m) {
  S.msg = m;
  const el = $('msg');
  if (el) el.textContent = m;
}
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}
// ---------------------------------------------------------------- card art for tiles (cropped from the card SVG)
const ARTC = {};
function artURL(id) { // the picture alone, cropped to a wide window (366 x 190)
  if (ARTC[id]) return ARTC[id];
  const A = ART59[id === 'D09m' ? 'D09' : id];
  if (!A) return '';
  const w = 420, h = (420 * A.h) / A.w, H = 218, y = A.w / A.h > 0.85 ? (h - H) / 2 : 100;
  return (ARTC[id] = svgURL59('<svg xmlns="http://www.w3.org/2000/svg" width="366" height="190" viewBox="0 ' + y + ' 420 ' + H + '" preserveAspectRatio="xMidYMid slice"><image href="' + A.u + '" width="' + w + '" height="' + h + '"/></svg>'));
}
const shortName = n => {
  n = n.replace(/ \(.*\)/, '');
  const M = {
    'Membrane attack complex': 'MAC',
    'Mannose-binding lectin': 'MBL',
    'Broadly neutralizing antibody': 'bnAb'
  };
  if (M[n]) return M[n];
  return n.length > 9 ? n.slice(0, 8) + '…' : n;
};
const LCOL = {'T cell': '#1F78C8', 'B cell': '#7E57C2', Myeloid: '#D6336C', 'Innate lymphoid': '#F08C00'},
  LLET = {'T cell': 'T', 'B cell': 'B', Myeloid: 'M', 'Innate lymphoid': 'N'};
function lineOf(c) {
  const toks = Object.keys(LCOL).filter(t => c.lin.includes(t));
  if (!toks.length) return null;
  return {
    c1: LCOL[toks[0]],
    bg: toks.length > 1 ? `linear-gradient(135deg,${LCOL[toks[0]]} 50%,${LCOL[toks[1]]} 50%)` : LCOL[toks[0]],
    letter: LLET[toks[0]],
    names: toks.join(' + ')
  };
}
const KCLASS = c => {
  if (c.cat === 'Cell') {
    const L = lineOf(c);
    if (!L) return 'k-T';
    return L.names.includes('+') ? 'k-TN' : 'k-' + L.letter;
  }
  return isPD(c) ? 'k-P' : c.cat === 'Molecule' ? 'k-MOL' : 'k-AB';
};
const CURL = {};
const cardURL = id => {
  const LD = typeof LEADIDS !== 'undefined' && LEADIDS.has(id), // v48: a scientist card that is a Leader in this game
    key = LD ? id + '#L' : id;
  return (
    (!LD && typeof rareOwned === 'function' && rareOwned(id) && rareURL(id)) || // v46: cards unlocked in the In vitro lab show their silver rare face
    CURL[key] ||
    (CURL[key] =
      svgURL59(LD ? leaderFace(SVGS[id] || '') : SVGS[id] || ''))
  );
};
let UNDO = [];
// ---------------------------------------------------------------- v22 render layer (UI patch v0.9 markup)
const LEG = () => 'Numbers show the damage (KO = destroyed).';
function pvOf(t) {
  const P = S.pending;
  if (!P) return null;
  let d = null;
  if (P.kind === 'atk') d = atkDmg(G, ME, P.x, t, P.ai);
  else if (P.kind === 'pdatk')
    d = calc(G, ME, t, P.x.c.atks[1][2] + fuelBonus(G, ME, P.x) + plasM(P.x, t), P.x.c.tags, 'Pathogen');
  else if (P.kind === 'mode' && P.mode.pv) d = P.mode.pv(t);
  else if (P.kind === 'gz') d = t.hp;
  if (d == null) return null;
  return {d, ko: d > 0 && d >= t.hp};
}
const IC = {
  heart:
    '<svg viewBox="0 0 16 16"><path d="M8 14 C2 9.5 1 6.5 1 5 A3.2 3.2 0 0 1 8 3.6 A3.2 3.2 0 0 1 15 5 C15 6.5 14 9.5 8 14Z" fill="currentColor"/></svg>',
  shield:
    '<svg viewBox="0 0 16 16"><path d="M8 1.5 L13.5 3.5 V8 Q13 12 8 14.5 Q3 12 2.5 8 V3.5Z" fill="#fff"/></svg>',
  flame:
    '<svg viewBox="0 0 16 16"><path d="M8 1 Q2 8 5.5 11.5 Q4 12 5.5 14.5 Q8 16 10.5 14.5 Q13.5 11 10.5 8 Q10.5 4.5 8 1Z" fill="#FFB36B"/></svg>',
  drop: '<svg viewBox="0 0 16 16"><path d="M8 1.5 C11 6 13 8 13 10.5 A5 5 0 0 1 3 10.5 C3 8 5 6 8 1.5Z" fill="#FFD35A"/></svg>',
  Y: '<svg viewBox="0 0 16 16"><path d="M8 15 V8 M8 8 L3 2 M8 8 L13 2" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="#fff"/><path d="M8 11 V8 A4 4 0 0 1 16 8 V11" fill="none" stroke="#fff" stroke-width="2.6"/></svg>',
  sword:
    '<svg viewBox="0 0 16 16"><path d="M3 13 L10 6 M10 6 L13 3 L13 6 L10 9Z" stroke="currentColor" stroke-width="1.8" fill="currentColor"/></svg>'
};
const LETTER = {T: 'T', B: 'B', M: 'M', N: 'N', TN: 'T', P: '!', AB: 'Y', MOL: '●'};
const kOf = c => KCLASS(c).slice(2);
const sideOf = pi => (pi === ME ? 'me' : 'opp');
const posKey = p => (p ? sideOf(p.o) + '-' + (p.k === 'pd' ? 'pd' : p.i + 1) : null);
const sEl = k => (k ? document.querySelector('#stage [data-slot="' + k + '"]') : null);
const hpClass = (h, m) => {
  const f = h / m;
  return f <= 0.25 ? 'low' : f <= 0.5 ? 'mid' : '';
};
const plain = n => n.replace(/\s*\([^)]*\)\s*$/, '');
const CBYID = {};
Object.values(C).forEach(c => {
  CBYID[c.id] = c;
});
function costLabel(c, me) {
  if (isPD(c)) {
    const need = pdNeed(c);
    return need ? '−' + need + (need > 1 ? ' cards' : ' card') : 'FREE';
  }
  const cs = G && me ? costOf(G, ME, c) : c.ap;
  return cs === 0 ? 'FREE' : cs + ' AP';
}
// v46: glows and the "+X damage / +X HP" badge
const INFGAIN = new Set(['Neutrophil', 'NETosis', 'Cytokine storm']);
function inflAvail() {
  if (!G) return false;
  const o = G.p[1 - ME];
  return o.pd.concat(o.im).some(t => t.fl.inf && t.fl.inf.s > 0);
}
function reinf(x) {
  // damage and HP that this card carries beyond its printed values
  const tb = G && G.p[x.owner] ? G.p[x.owner].tb || {} : {},
    tg = x.c.tags;
  let d = 20 * (x.ab ? x.ab.length : 0),
    h = d;
  if (x.fl.cd28 === (G && G.t)) d += x.fl.cd28v || 0;
  if (x.fl.vacT > 0) d += 30;
  if (G && x.owner === (S && S.turn === 0 ? ME : 1 - ME)) {
    if (tg.has('T cell')) d += tb.tcell || 0;
    if (tg.has('B cell')) d += tb.bcell || 0;
    if (tg.has('NK')) d += tb.nk || 0;
    if (x.c.lin.includes('Myeloid')) d += tb.myel || 0;
  }
  return {d, h};
}
const TRIGSEEN = new WeakMap(); // v48s: last Trigger state of each Disease on the board, so its chip ignites when it switches on
function chipsHTML(x) {
  const c = x.c;
  let st = '';
  const rf = reinf(x);
  if (rf.d || rf.h)
    st +=
      '<span class="chip reinf" title="Reinforced: ' +
      (rf.d ? '+' + rf.d + ' damage' : '') +
      (rf.d && rf.h ? ' and ' : '') +
      (rf.h ? '+' + rf.h + ' HP' : '') +
      '">' +
      (rf.d ? '+' + rf.d + ' dmg' : '') +
      (rf.d && rf.h ? ' ' : '') +
      (rf.h ? '+' + rf.h + ' HP' : '') +
      '</span>';
  const c58 = (cl, t, s) => (st += '<span class="chip c58 ' + cl + '" title="' + t + '">' + s + '</span>');
  if (x.fl.sk === (G && G.t) && x.fl.att !== G.t) c58('go', 'Serial killing: this cell can attack once more this turn', 'Attack again');
  if (x.fl.exh) c58('', 'Exhausted: cannot attack or Guard until it evolves', 'Exhausted');
  if (G && x.fl.noevo >= G.t) c58('', 'Anergic: no attack, Guard or evolution this turn', 'Anergic');
  if (x.fl.guard)
    st +=
      '<span class="chip guard" title="Guard: enemy attacks must hit this card first">' +
      IC.shield +
      'Guard</span>';
  if (trigDisease(c) && c.trig) {
    const tk = c.trig,
      on = trigOn(G, x.owner, tk),
      was = TRIGSEEN.get(x);
    TRIGSEEN.set(x, on);
    st +=
      '<span class="chip fuel' + (on && was === false ? ' ign' : '') + '" style="' + (on ? '' : 'opacity:.45') + '" title="Trigger ' +
      (on ? 'ON' : 'off (needs ' + TRIGDEF[tk].n + ' matching cells on your board)') + ' - ' + esc(TRIGTXT[tk]) + '">' +
      IC.drop + esc(TRIGTXT[tk].split(':')[0]) + '</span>';
  }

  if (x.fl.inf)
    st +=
      '<span class="chip inf" title="Inflammation: ' +
      x.fl.inf.s +
      ' stack(s), ' +
      x.fl.inf.t +
      ' turn(s) left">' +
      IC.flame +
      '×' +
      x.fl.inf.s +
      '</span>';
  st += x.att
    .map(
      a =>
        '<span class="chip att ' +
        (a[1] === ME ? 'mine' : 'theirs') +
        '" title="' +
        esc(a[0].name) +
        ' (attached by ' +
        esc(nm(G, a[1])) +
        ')" data-info="' +
        a[0].id +
        '">' +
        IC.Y +
        esc(shortName(a[0].name)) +
        '</span>'
    )
    .join('');
  return st;
}
// v48s: what a played card turns into on its way to the target (one antibody, complement, or molecules in a colour)
const fxKind = c => (c.cat === 'Antibody / complement' ? (/^(Ig|High-affinity|Immune complex|Natural antibod)/.test(c.name) ? 'ab' : 'comp') : 'mol');
const fxCol = c => (/IFN|IL-12|IL-2\b|IL-15|IL-21|IL-18/.test(c.name) ? '#5CC8F0' : /IL-4|IL-5|IL-13|Histamine|IgE/.test(c.name) ? '#A58AE0' : /TNF|IL-1|IL-6|IL-8|IL-17|IL-23|GM-CSF|G-CSF|DAMP|Leukotriene|C5a/.test(c.name) ? '#F06A98' : /TGF|IL-10|Treg/.test(c.name) ? '#3FBF6F' : '#FFD35A');
function tileHTML(x, pos, o) {
  const c = x.c,
    k = kOf(c),
    pd = isPD(c),
    m = x.fl.inert ? 30 : mxHp(x),
    hp = Math.max(0, x.hp);
  const tag =
    x.fl.inert
      ? ''
      : o.tag === 'ready'
      ? '<span class="tag ready">Ready</span>'
      : o.tag === 'wait'
        ? '<span class="tag wait">Just played</span>'
        : o.tag === 'used'
          ? '<span class="tag used">Used</span>'
          : '';
  const pv = o.pv
    ? '<div class="pv' +
      (o.pv.ko ? ' ko' : '') +
      '">−' +
      o.pv.d +
      (o.pv.ko ? ' <small>KO</small>' : '') +
      '</div>'
    : '';
  return (
    '<div class="slot k-' +
    k +
    (o.sel ? ' sel' : '') +
    (o.valid ? ' valid' : '') +
    (o.dim ? ' dim' : '') +
    (o.tag === 'ready' && G && surgeFor(G, x.owner, c) ? ' pwsurge' : '') +
    (x.fl.lic ? ' glow-lic' : '') +
    (c.leader ? ' leaderslot' : '') +
    (x.fl.inert ? ' inert' : '') +
    (x.fl.stun > 0 || x.fl.stunned ? ' stunned' : '') +
    (x.fl.exh ? ' exh58' : '') +
    (x.fl.mal ? ' malig' : '') +
    (x.fl.lym ? ' lymph' : '') + (x.fl.p2 ? ' p2slot' : '') +
    (x.ab && x.ab.length ? ' glow-ab' : '') +
    (x.owner === ME && c.name === 'Neutrophil' && inflAvail() ? ' glow-inf' : '') +
    '" data-slot="' +
    pos +
    '" data-lin="' +
    k +
    '" data-max="' +
    m +
    '" data-inst="' +
    o.id +
    '" data-id="' +
    c.id +
    '" tabindex="0" aria-label="' +
    esc(c.name) +
    ', ' +
    hp +
    ' of ' +
    m +
    ' health' +
    (o.tag === 'ready' ? ', ready' : '') +
    '">' +
    '<div class="tile k-' +
    k +
    '">' +
    '<div class="t-art"><img alt="" src="' +
    artRaw59(c.id) +
    '">' + tileSVG59(x) + '<span class="lin" aria-hidden="true">' +
    LETTER[k] +
    '</span><span class="t-info" data-info="' +
    c.id +
    '" aria-hidden="true">i</span>' +
    '<div class="tchips">' +
    chipsHTML(x) +
    '</div></div>' +
    '<div class="t-plate"><div class="nm" title="' +
    esc(c.name) +
    '">' +
    esc(plain(c.name)) +
    '</div><div><div class="hpbar ' +
    hpClass(hp, m) +
    '" style="--n:13;--sq:7.4;--m:' + Math.min(100, m / 2.6).toFixed(1) + '%"><b style="width:' +
    Math.min(100, Math.max(0, hp / 2.6)) +
    '%"></b></div><div class="hprow"><span class="hp' + (hp > c.hp ? ' up' : '') + '">' +
    hp +
    '</span>' +
    tag +
    '</div></div></div></div>' +
    pv +
    '<span class="lock">' +
    IC.lock +
    '</span></div>'
  );
}
function emptyHTML(pos, pd) {
  return (
    '<div class="slot-empty' +
    (pd ? ' pd' : '') +
    '" data-slot="' +
    pos +
    '" data-empty="1"><span class="plus">+</span>' +
    (pd ? 'Pathogen or Disease slot' : 'Immune slot') +
    '</div>'
  );
}
function pipsHTML(n, cls) {
  let s = '';
  for (let i = 0; i < 8; i++) s += '<span class="pip' + (i < n ? ' on' : '') + '"></span>';
  return '<span class="pips ' + (cls || '') + '" data-pips="me">' + s + '</span>';
}
// v47 Leader: gold crown medallion + LEADER CELL label under the Host. Ready (in its zone) = gold and clickable for you; on the board = grey; lost = struck out.

// ---- v50c interface fixes (review round 2): Leader progress, unspent AP reminder, board light
function leaderProg(p, lz) {
  // "1 of 2" towards awakening the Leader. Cell Leaders: a named cell on your board, and the AP to play it. Activation Leaders: their condition.
  const pi = G.p.indexOf(p);
  if (lz.act) {
    const ok = actReady(G, pi, lz);
    return {n: ok ? 1 : 0, of: 1, need: ok ? 'ready' : lz.act};
  }
  const named = (lz.from || []).filter(nm => p.im.some(x => x.c.name === nm)),
    hasCell = named.length > 0,
    cost = costOf(G, pi, lz),
    hasAp = p.ap >= cost,
    n = (hasCell ? 1 : 0) + (hasAp ? 1 : 0);
  const short = nm => nm.replace(' cell', '');
  return {n, of: 2, need: !hasCell ? (lz.from || []).map(short).join(' or ') : !hasAp ? cost + ' AP' : 'ready', why: !hasCell ? 'needs ' + (lz.from || []).join(' or ') + ' on your board' : !hasAp ? 'needs ' + cost + ' AP' : 'ready: click'};
}
let ENDWARN = null; // {t, ap}: the unspent AP reminder was shown this turn
function endWarnInfo(me) {
  // a cell or card the engine would still find worth playing: ask the AI's own step on a copy of the game (the real random stream is left alone)
  if (!G || G.over || S.turn !== 0 || me.ap < 2) return null;
  if (typeof TUT !== 'undefined' && TUT && TUT.cur) return null;
  const g = cloneG(G),
    keep = RND;
  let k = 0;
  g.fx = false;
  RND = () => [0.5, 0.21, 0.77, 0.34, 0.63][k++ % 5];
  const n0 = g.log ? g.log.length : 0;
  let did = false;
  try {
    did = !!aiImmuneStep(g, ME);
  } catch (e) {
    did = false;
  } finally {
    RND = keep;
  }
  if (!did) return null;
  const cnt = h => {
      const m = {};
      h.forEach(c => (m[c.name] = (m[c.name] || 0) + 1));
      return m;
    },
    a = cnt(G.p[ME].hand),
    b = cnt(g.p[ME].hand),
    played = Object.keys(a).filter(nm => (b[nm] || 0) < a[nm])[0];
  return {ap: me.ap, name: played || ''};
}
function endLabel(me) {
  return ENDWARN && ENDWARN.g === G && ENDWARN.t === G.t && ENDWARN.ap === me.ap ? 'End turn anyway' : 'End turn';
}
function endReminder() {
  const me = G.p[ME];
  if (ENDWARN && ENDWARN.g === G && ENDWARN.t === G.t) return false; // shown once per turn, the second press ends the turn
  const w = endWarnInfo(me);
  if (!w) return false;
  ENDWARN = {g: G, t: G.t, ap: me.ap};
  setMsg(me.ap + ' AP left' + (w.name ? ': ' + w.name + ' is still playable' : ': you can still play or attack') + '. Press End turn again to finish.');
  render();
  return true;
}
function boardMood() {
  // the table light follows the stakes: red heartbeat when your Host is at 30% or less, warm gold when you are a kill from winning or the enemy Host is at 30% or less
  const bd = $('board');
  if (!bd) return;
  let danger = false,
    close = false;
  if (G && !G.over && !HOT && typeof ME === 'number') {
    const me = G.p[ME],
      op = G.p[1 - ME];
    danger = me.host <= (me.hmax || HOST) * 0.3;
    close = !danger && (op.host <= (op.hmax || HOST) * 0.3 || me.kills >= winOf(G, ME) - 1);
  }
  bd.classList.toggle('mood-danger', danger);
  bd.classList.toggle('mood-close', close);
}
function leaderHTML(p, side) {
  const lz = p.leader,
    lb = p.im.find(x => x.c.leader) || p.pd.find(x => x.c.leader),
    lu = !lz && !lb && p.lused, // v48: an activation Leader that has been used
    name = lz ? lz.name : lb ? lb.c.name : p.lost ? 'lost' : lu ? lu : '';
  if (!lz && !lb && !p.lost && !lu) return '';
  const st = lz ? 'ready' : lb || lu ? 'onb' : 'gone',
    tip = lz
      ? lz.act
        ? 'Leader ' + lz.name + ': activates when ' + lz.act + (actReady(G, G.p.indexOf(p), lz) ? ' (ready: click).' : '.')
        : 'Leader cell ' + lz.name + ': evolve one of its named Tier 2 cells into it (click to see how).'
      : lb
        ? lb.c.name + ' is on the board.'
        : lu
          ? lu + ' was used.'
          : 'Your Leader is lost for the game.',
    pg = lz && side !== 'opp' ? leaderProg(p, lz) : null,
    inner = '<span class="crown"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19h18l1.2-11.5-5.2 4.3L12 4.5 6.8 11.8 1.8 7.5z" fill="currentColor"/><rect x="3" y="19.8" width="18" height="2.2" rx="1" fill="currentColor"/></svg></span><span class="lt"><b>LEADER CELL</b><small>' + esc(lz ? lz.name : lb ? lb.c.name : 'lost') + '</small>' + (pg ? '<small class="lp' + (pg.n === pg.of ? ' go' : '') + '">' + pg.n + '/' + pg.of + ' · ' + esc(pg.need) + '</small>' : '') + '</span>';
  return lz && side !== 'opp'
    ? '<button class="ldr ready" data-leader="me" title="' + esc(tip) + '">' + inner + '</button>'
    : '<div class="ldr ' + st + '" title="' + esc(tip) + '">' + inner + '</div>';
}
function hostHTML(p, side, adj) {
  const pi = G.p.indexOf(p),
    hp = Math.max(0, p.host + (adj || 0)),
    f = hp / (p.hmax || HOST),
    ok = hostValid(p),
    who = labelOf(pi);
  let pv = '';
  if (ok) {
    const x = S.pending.x,
      d = S.pending.kind === 'atk' ? hostDmg(G, ME, x, S.pending.ai) : x.c.atks[1][2] + fuelBonus(G, ME, x);
    pv =
      '<div class="hpv pv' +
      (d >= hp ? ' ko' : '') +
      '">−' +
      d +
      (d >= hp ? ' <small>KO</small>' : '') +
      '</div>';
  }
  let kp = '';
  for (let i = 0, n = winOf(G, pi); i < (n >= 99 ? 0 : n); i++) kp += '<i class="' + (i < p.kills ? 'on' : '') + '"></i>';
  let mp = '';
  for (let j = 0; j < 8; j++) mp += '<i class="' + (j < p.ap ? 'on' : '') + '"></i>';
  let cb = '';
  for (let q = 0; q < Math.min(p.hand.length, 10); q++) cb += '<i></i>';
  const fx = effectsOf(p);
  const ld = leaderHTML(p, side);
  return (
    '<div class="host' + (ld ? ' hl' : '') + '"><div class="hostdish' +
    (f <= 0.25 && hp > 0 ? ' low' : '') +
    (ok ? ' valid' : '') +
    (hostOpen(G, p === G.p[ME] ? 1 - ME : ME) ? ' exposed' : '') +
    '" data-host="' +
    side +
    '" data-hp="' +
    hp +
    '" data-max="' +
    (p.hmax || HOST) +
    '" style="--hp:' +
    f +
    ';--ghost:' +
    f +
    '" role="img" aria-label="' +
    esc(who) +
    ' Host, ' +
    hp +
    ' of ' +
    (p.hmax || HOST) +
    ' health">' +
    '<div class="dish"><i style="left:12px;top:16px;width:24px;height:24px"></i><i style="left:80px;top:70px;width:18px;height:18px"></i><i style="left:62px;top:12px;width:9px;height:9px"></i><span class="l">Host</span><span class="n">' +
    hp +
    '</span><span class="o">of ' +
    (p.hmax || HOST) +
    '</span></div>' +
    (p.wall && typeof granHTML === 'function' ? granHTML() : '') +
    pv +
    '</div>' +
    ld +
    '<div class="killsm' +
    (p.kills === winOf(G, pi) - 1 ? ' m3' : '') +
    '" data-kills="' +
    side +
    '" role="img" aria-label="' +
    esc(who) +
    ': ' +
    p.kills +
    ' of ' +
    winOf(G, pi) +
    ' kills" title="Enemy Pathogens and Diseases destroyed. HIV also counts, then returns to its owner’s hand once."><span class="kn"><span class="kc"><b>' +
    p.kills +
    '</b>/' +
    (winOf(G, pi) >= 99 ? '–' : winOf(G, pi)) +
    '</span><small>' +
    (p.kills === winOf(G, pi) - 1 ? '1 TO WIN' : 'KILLS') +
    '</small></span><span class="kp">' +
    kp +
    '</span></div>' +
    (side === 'opp'
      ? '<div class="hrow"><b class="nm2">' +
        esc(who) +
        '</b><span title="Enemy AP: ' +
        p.ap +
        '"><span class="mpips">' +
        mp +
        '</span></span></div><div class="hrow"><span title="Cards in hand"><span class="cbacks">' +
        cb +
        '</span> ' +
        p.hand.length +
        '</span><span>Deck ' +
        p.deck.length +
        '</span></div>'
      : '<div class="hrow"><b class="nm2">' +
        esc(who) +
        '</b><span>Hand ' +
        p.hand.length +
        '</span><span>Deck ' +
        p.deck.length +
        '</span></div>') +
    (fx.length
      ? '<div class="fxicons">' +
        fx
          .slice(0, 2)
          .map(
            t =>
              '<span class="fxicon" title="' +
              esc(t) +
              '">' +
              esc((t => (t.length > 26 ? t.slice(0, 25) + '…' : t))(FR76S(t))) +
              '</span>'
          )
          .join('') +
        (fx.length > 2
          ? '<span class="fxicon" title="' +
            esc(fx.slice(2).join(' | ')) +
            '">+' +
            (fx.length - 2) +
            '</span>'
          : '') +
        '</div>'
      : '') +
    '</div>'
  );
}
let HANDX = 0;
const SWIPE = () => Math.min(innerWidth / 1440, innerHeight / 900) < 0.6;
// v31: one short line about what a hand card does, shown on a ribbon at the bottom of the card
function capShort(t) { // phone: shorter hand captions (the full text is in the card panel)
  if (!SWIPE()) return t;
  t = t.replace(/\s*\([^)]*\)/g, '')
    .replace(/^Au début de votre tour,? ?/i, 'Début de tour : ').replace(/^À la pose,? ?/i, 'À la pose : ').replace(/^Quand (il|elle) attaque,? ?/i, 'À l\'attaque, ')
    .replace(/^At the start of your turn,? ?/i, 'Turn start: ').replace(/^When played,? ?/i, 'On play: ').replace(/^When (it|this) attacks,? ?/i, 'On attack, ')
    .replace(/ (jusqu'à|until) .*$/i, '').replace(/ (et|and) (piochez|draw) .*$/i, '').replace(/^Son attaque applique une charge d'inflammation.*$/i, 'Attaque : inflammation').replace(/^Its attack (applies|adds) .*Inflammation.*$/i, 'Attack: Inflammation')
    .replace(/(\S) ?; .*$/, '$1').replace(/;$/, '');
  return t.trim();
}
function handLine(c) {
  if (c.fx) {
    const t = c.fx.replace(/^Choose one: /, '');
    return t.split(/(?<=[.;])\s/)[0].replace(/\.$/, '');
  }
  return (c.atks || [])
    .map(a => a[0] + (a[2] ? ' ' + a[2] : ''))
    .join(' · ');
}
function handHTML(me) {
  const n = me.hand.length,
    bench = benchOn(),
    cw = bench ? 140 : n > 8 ? 112 : 122, // v31: up to 8 cards sit side by side (step >= card width - 5 px)
    ch = Math.round(cw * 1.55),
    W = bench ? 643 - 36 - cw : 1072 - 36 - cw - 82 - 14,
    sw = SWIPE() && n > 1,
    step = n > 1 ? Math.min(W / (n - 1), sw ? cw * 1.04 : 128) : 0,
    tot = step * (n - 1),
    over = sw && tot > W;
  HANDX = over ? Math.max(W - tot, Math.min(0, HANDX)) : 0;
  const x0 = over ? 18 + HANDX : 18 + (W - tot) / 2,
    dis = S.discard;
  return me.hand
    .map((c, i) => {
      let on = false;
      if (dis && i === dis.idx) on = true;
      if (S.pending && S.pending.idx === i) on = true;
      if (!S.pending && S.modeCard && S.modeIdx === i) on = true;
      const k = kOf(c),
        off = i - (n - 1) / 2,
        x = x0 + i * step,
        y = bench ? 8 : sw ? 66 : (n > 8 ? 58 : 68) + off * off * (n > 8 ? 0.55 : 0.9),
        r = sw ? 0 : off * (n > 8 ? 1.45 : 1.7),
        hid = over && (x < 18 - cw * 0.45 || x > 18 + W + 10);
      const cs = isPD(c) ? 0 : costOf(G, ME, c),
        afford = isPD(c) || cs <= me.ap,
        chosen = dis && dis.chosen.includes(i),
        picking = dis && !on;
      const lab = costLabel(c, true),
        cls = lab === 'FREE' ? 'free' : isPD(c) ? 'bsl' : '';
      return (
        '<button class="hand-slot k-' +
        k +
        (hid ? ' offs' : '') +
        (INFGAIN.has(c.name) && inflAvail() ? ' glow-inf' : '') +
        (on ? ' sel' : '') +
        (afford ? '' : ' dim') +
        (chosen ? ' chosen' : '') +
        (picking ? ' picking' : '') +
        '" data-hand="' +
        i +
        '" data-id="' +
        c.id +
        '" aria-pressed="' +
        on +
        '" aria-label="' +
        esc(c.name) +
        ', cost ' +
        lab +
        (afford ? '' : ', not enough AP') +
        '" data-i="' +
        i +
        '" style="--x:' +
        x.toFixed(1) +
        'px;--y:' +
        y.toFixed(1) +
        'px;--r:' +
        r.toFixed(2) +
        'deg;--z:' +
        (HSIDE && !sw ? n - i : i + 1) +
        ';--cw:' +
        cw +
        'px;--ch:' +
        ch +
        'px">' +
        '<span class="cimg"><img alt="" src="' +
        cardURL(c.id) +
        '"><span class="cost pill-ap ' +
        cls + (!afford || (isPD(c) ? lab === 'FREE' && c.bsl > 1 : cs !== c.ap) ? ' chg' : '') +
        '">' +
        (afford ? lab : 'needs ' + (cs - me.ap)) +
        '</span><span class="fxl">' +
        esc(capShort(handLine(c))) +
        '</span></span></button>'
      );
    })
    .join('');
}
function railHTML(me) {
  const x = '<button class="cancel" data-act="cancel" aria-label="Cancel (Esc)">✕</button>';
  if (G.over) return '<div class="msg" id="msg">Game over.</div>';
  if (S.turn !== 0) {
    const st = S.estep || 0;
    return (
      '<div class="rail enemy"><span class="steps">' +
      [1, 2, 3, 4]
        .map(
          i => '<i class="' + (i <= (st - 1) % 4 ? 'done' : i === ((st - 1) % 4) + 1 ? 'cur' : '') + '"></i>'
        )
        .join('') +
      '</span><div class="ptxt">' +
      esc(S.msg || (NET ? G.names[1 - ME] : window.STORYAI || 'AI')) +
      '<small>' +
      (st ? 'Action ' + st : 'Start of the AI turn') +
      '</small></div><button class="ropt ghost" data-act="skip">Skip ▸▸ <kbd>Space</kbd></button></div>'
    );
  }
  if (S.discard) {
    const d = S.discard,
      ok = d.chosen.length >= d.need;
    return (
      '<div class="rail"><div class="ptxt">Contain ' +
      esc(plain(d.card.name)) +
      ': discard ' +
      d.need +
      ' card' +
      (d.need > 1 ? 's' : '') +
      '<small>' +
      d.chosen.length +
      ' of ' +
      d.need +
      ' chosen in your hand</small></div><button class="ropt" data-act="confirm"' +
      (ok ? '' : ' disabled') +
      '>Confirm and place</button>' +
      x +
      '</div>'
    );
  }
  if (S.modeList && !S.pending) {
    const cs = costOf(G, ME, S.modeCard);
    return (
      '<div class="rail"><div class="ptxt">' +
      esc(plain(S.modeCard.name)) +
      ': choose a mode<small>' +
      S.modeList.length +
      ' modes, use one</small></div>' +
      S.modeList
        .map(
          (m, i) =>
            '<button class="ropt" data-act="mode" data-i="' +
            i +
            '">' +
            esc(m.label) +
            ' <span class="cst">' +
            (cs ? cs + ' AP' : 'free') +
            '</span></button>'
        )
        .join('') +
      x +
      '</div>'
    );
  }
  if (S.sel && !S.pending) {
    const xx = S.sel,
      c = xx.c;
    let b = '';
    if (isPD(c)) {
      const a = c.atks[1],
        fb = fuelBonus(G, ME, xx);
      b =
        '<button class="ropt" data-act="attack" data-i="1"' +
        (a[1] > me.ap ? ' disabled' : '') +
        '>' +
        esc(a[0]) +
        ' <span class="cst">' +
        a[1] +
        ' AP</span><span class="dmgn">' +
        (a[2] + fb) +
        '</span></button>';
    } else
      b = c.atks
        .map((a, i) => {
          const cs = atkCost(G, ME, xx, i);
          return (
            '<button class="ropt" data-act="attack" data-i="' +
            i +
            '"' +
            (cs > me.ap || (a[0] === 'Mature' && !canMature(me)) ? ' disabled' : '') +
            '>' +
            esc(a[0]) +
            ' <span class="cst">' +
            (cs ? cs + ' AP' : 'free') +
            '</span>' +
            (a[2] ? '<span class="dmgn">' + dmgAtk59(xx, i) + '</span>' : '') + // v81: with the bonuses that are on
            '</button>'
          );
        })
        .join('');
    return (
      '<div class="rail"><div class="ptxt">' +
      esc(plain(c.name)) +
      ': choose an attack<small>You have ' +
      me.ap +
      ' AP</small></div>' +
      b +
      x +
      '</div>'
    );
  }
  if (S.pending)
    return (
      '<div class="rail"><div class="ptxt">' +
      esc(S.msg || 'Select a target') +
      '<small>Click a highlighted target</small></div>' +
      x +
      '</div>'
    );
  return (
    '<div class="msg" id="msg">' +
    esc(S.msg || 'Pick a card from your hand, or click one of your ready cells.') +
    '</div>'
  );
}
// ---- v38 campaign powers (IFN-g Surge, Granzyme Strike): two chips in the strip, only when the battle carries powers
function pwHTML(me) {
  const w = me.pw;
  if (!w) return '';
  const ok = G.over === null && !S.busy && S.turn === 0 && !FXN,
    on = surgeOn(G, ME),
    aim = !!(S.pending && S.pending.kind === 'gz'),
    sr = surgeReady(G, ME) && ok,
    gr = gzReady(G, ME) && ok;
  const tipS =
      'IFN-γ Surge: your Th1/CD8 cells and macrophages hit +' + SURGE_DMG + ' and cost 1 AP less until the end of the turn. ' +
      (on ? 'Active now.' : 'Recharge: play ' + SURGE_NEED + ' cytokines (' + w.cy + '/' + SURGE_NEED + ').'),
    tipG =
      'Granzyme Strike: destroys any one card (not bosses, not BSL 3+ pathogens). ' +
      (w.gz >= GZ_NEED ? 'Ready: one shot.' : 'Recharges after ' + GZ_NEED + ' battles (' + w.gz + '/' + GZ_NEED + ').');
  const kd = w.kind || 'T';
  if (kd !== 'T') {
    const B = kd === 'B',
      need = B ? AFF_NEED : EFF_NEED,
      rd = powReady(G, ME, kd) && ok,
      aimA = !!(S.pending && S.pending.kind === 'aff'),
      tip = B
        ? 'Affinity maturation: one of your B cells hits +' + AFF_DMG + ' this turn and gets +' + AFF_HP + ' HP. Recharge: play ' + need + ' antibodies (' + w.ch + '/' + need + ').'
        : 'Efferocytosis: your Host heals ' + EFF_HOST + ' and every Myeloid cell of yours heals ' + EFF_HP + '. Recharge: destroy ' + need + ' enemy cards (' + w.ch + '/' + need + ').';
    return (
      '<div class="pwr"><button class="pwb s' + (rd ? ' rdy' : '') + (aimA ? ' on' : '') + '" data-act="pw" data-k="' + (B ? 'aff' : 'eff') + '" style="--f:' + w.ch / need + '"' + (rd || aimA ? '' : ' disabled') +
      ' data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '"><span>' + (B ? 'Affin' : 'Effer') + '</span></button>' +
      '</div>'
    );
  }
  return (
    '<div class="pwr"><button class="pwb s' + (sr ? ' rdy' : '') + (on ? ' on' : '') + '" data-act="pw" data-k="surge" style="--f:' + w.cy / SURGE_NEED + '"' + (sr ? '' : ' disabled') +
    ' data-tip="' + esc(tipS) + '" aria-label="' + esc(tipS) + '"><span>IFNγ</span></button>' +
    '<button class="pwb g' + (gr ? ' rdy' : '') + (aim ? ' on' : '') + '" data-act="pw" data-k="gz" style="--f:' + Math.min(1, w.gz / GZ_NEED) + '"' + (gr || aim ? '' : ' disabled') +
    ' data-tip="' + esc(tipG) + '" aria-label="' + esc(tipG) + '"><span>Granz</span></button></div>'
  );
}
function usePower(k) {
  if (G.over || S.busy || S.turn !== 0) return;
  const me = G.p[ME];
  if (!me.pw) return;
  if (k === 'eff') {
    clearSel();
    if (pwEffer(G, ME)) setMsg('Efferocytosis: Host +' + EFF_HOST + ', every Myeloid cell +' + EFF_HP + ' HP.');
    render();
    return;
  }
  if (k === 'aff') {
    if (S.pending && S.pending.kind === 'aff') {
      clearSel();
      render();
      return;
    }
    if (!powReady(G, ME, 'B')) return;
    clearSel();
    S.pending = {kind: 'aff'};
    setMsg('Affinity maturation: pick one of your B cells');
    render();
    return;
  }
  if (k === 'surge') {
    clearSel();
    if (pwSurge(G, ME)) {
      setMsg('IFN-γ Surge: Th1/CD8 cells and macrophages hit +' + SURGE_DMG + ' and cost 1 AP less this turn.');
    }
    render();
    return;
  }
  if (S.pending && S.pending.kind === 'gz') {
    clearSel();
    render();
    return;
  }
  if (!gzReady(G, ME)) return;
  clearSel();
  S.pending = {kind: 'gz'};
  setMsg('Granzyme Strike: pick a card to destroy');
  render();
}
function stripHTML(me) {
  const rail = S.pending || S.discard || S.modeList || S.sel || S.turn !== 0;
  return (
    '<div class="ap"><b>Your AP</b>' +
    pipsHTML(Math.min(8, me.ap), rail ? 'compact' : '') +
    '<span class="aptxt">' +
    me.ap +
    ' of 8</span></div>' +
    pwHTML(me) +
    railHTML(me) +
    '<div class="acts"><button class="btn-outline undo" id="undo" data-act="undo" title="Undo your last action (Ctrl+Z), against the AI"' +
    (UNDO.length && canUndo() ? '' : ' disabled') +
    '>Undo</button><button class="btn-primary end' +
    (endLabel(me) !== 'End turn' ? ' warnend' : '') +
    '" id="endturn" data-act="end"' +
    (G.over === null && !S.busy && S.turn === 0 && !FXN ? '' : ' disabled') +
    '>' + endLabel(me) + '</button></div>'
  );
}
function cytoHTML() {
  const CC = ['#FFB3A8', '#8FD3FF', '#C9B3FF', '#FFD98A', '#fff'];
  let i,
    h = '',
    dots = '',
    seed = 11;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (i = 0; i < 14; i++) {
    const sz = 8 + ((i * 5) % 11),
      xx = 50 + ((i * 13) % 23) - 11;
    h +=
      '<i class="cc" style="width:' +
      sz +
      'px;height:' +
      sz +
      'px;left:' +
      xx +
      '%;background:' +
      CC[i % 5] +
      ';--d:' +
      (4.4 + (i % 4) * 0.9) +
      's;--dl:-' +
      (i * 0.55).toFixed(1) +
      's"></i>';
  }
  [
    ['#8FD3FF', 24, 72, 10, 10, 44],
    ['#FF8FB3', 56, 52, 11, 11, 26],
    ['#FFB84D', 76, 24, 12, 10, 34]
  ].forEach(g => {
    for (i = 0; i < g[5]; i++)
      dots +=
        '<b style="left:' +
        (g[1] + (rnd() - 0.5) * g[3] * 2).toFixed(1) +
        '%;top:' +
        (g[2] + (rnd() - 0.5) * g[4] * 2).toFixed(1) +
        '%;background:' +
        g[0] +
        ';--dl:-' +
        (rnd() * 6).toFixed(1) +
        's"></b>';
  });
  return (
    '<div class="cyto full"><div class="rd"><span><i></i>FLOW CYTOMETER</span><span>STANDBY</span></div><div class="cscr"><div class="fc"><div class="tube">' +
    h +
    '</div><div class="laser"></div><span class="lbl">488 nm</span></div><div class="plot"><div class="pt">' +
    dots +
    '</div><span class="ax x">FSC-A</span><span class="ax y">SSC-A</span></div></div><div class="rd ft"><span>EVENTS <em>12,408</em></span><span class="tk"></span><span>60 µL/min</span></div></div>'
  );
}
let INS = {id: null, src: ''},
  INST = 0;
function benchOn() {
  return typeof BENCH === 'object' && !!G && BENCH.on(BOARDBG.pick(G.cfg && G.cfg.bg));
}
function inspectHTML() {
  if (!INS.id) return benchOn() ? '' : cytoHTML(); // bench: nothing when no card is pointed
  const c = CBYID[INS.id],
    cost = costLabel(c, false);
  return (
    '<div class="eyebrow"><span>' +
    INS.src +
    '</span><span>' +
    cost +
    '</span></div><h2>' +
    esc(c.name) +
    '</h2>' +
    (INS.src === 'In your hand'
      ? '<img class="cardimg" alt="' + esc(c.name) + '" src="' + cardURL(c.id) + '">'
      : FX.scope(cardURL(c.id), tr(INS.src).toUpperCase(), cost)) +
    '<div class="hint zh">Click the card or press Z to enlarge</div>'
  );
}
function setReader(on, right) {
  const el = $('inspect');
  if (!el) return;
  if (on) {
    const w = Math.max(296, Math.min(330, 1416 - (right + 10)));
    el.style.left = 1416 - w + 'px';
    el.style.width = w + 'px';
    el.style.height = '812px';
    el.classList.add('reader');
  } else {
    el.style.left = '';
    el.style.width = '';
    el.style.height = '';
    el.classList.remove('reader');
  }
}
function showCard(id, src, el) {
  const c = CBYID[id];
  if (!c) return;
  clearTimeout(INST);
  INS = {id, src: src || 'Card'};
  const ins = $('inspect');
  if (ins) {
    ins.innerHTML = inspectHTML();
    if (el && src !== 'In your hand' && !S.pending) {
      const r = FX.R(el);
      setReader(true, r.l + r.w);
    } else setReader(false);
  }
  const i2 = $('inspect2');
  if (i2) {
    i2.innerHTML = SVGS[id] || '';
    $('inspname2').textContent = c.name;
  }
}
function idleInspect(ms) {
  clearTimeout(INST);
  INST = setTimeout(
    () => {
      INS = {id: null, src: ''};
      setReader(false);
      const ins = $('inspect');
      if (ins) ins.innerHTML = inspectHTML();
    },
    ms == null ? 2500 : ms
  );
}
function logHTML() {
  const L = G.log.slice(-70),
    rows = [];
  let enemy = false;
  for (const l of L) {
    if (l.startsWith('---')) {
      const t = l.replace(/-/g, '').trim();
      enemy = !t.startsWith(G.names[ME]);
      rows.push(
        '<div class="lgturn">' +
          esc(
            LANG === 'fr'
              ? trLog(l)
                  .replace(/-/g, '')
                  .trim()
                  .replace(/ : \d+ PA$/, '')
              : t.replace(/: \d+ AP$/, '')
          ) +
          '</div>'
      );
    } else
      rows.push(
        '<div class="lg' +
          (enemy ? ' e' : '') +
          '">' +
          IC.sword +
          '<span>' +
          esc(trLog(l)).replace(
            /(\d+) \((\d+) (HP left|PV restants)\)/,
            '<span class="dn">$1</span> ($2 $3)'
          ) +
          '</span></div>'
      );
  }
  return (
    '<h3>' +
    tr('Log') +
    ' <small>' +
    tr('Turn ' + Math.max(1, G.p[ME].turn || 1)) +
    '</small></h3><div class="lgscroll">' +
    rows.reverse().join('') +
    '</div>'
  );
}
let LAST = null;
function setLast(card, text) {
  LAST = {id: card ? card.id : null, t: text, s: 'Turn ' + Math.max(1, G.p[1 - ME].turn || 1), fresh: true};
}
function paint(adj) {
  try { boardMood(); } catch (e) {}
  if (!G) return;
  adj = adj || [0, 0];
  const me = G.p[ME],
    op = G.p[1 - ME],
    T = targetsOf(),
    reg = {},
    mine = S.turn === 0 && !G.over;
  const zone = (p, side) => {
    const owner = G.p.indexOf(p);
    const one = (x, kind, i) => {
      const pos = side + '-' + (kind === 'pd' ? 'pd' : i + 1);
      if (!x) return emptyHTML(pos, kind === 'pd');
      const id = 'i' + owner + kind + i;
      reg[id] = x;
      const valid = T.has(x);
      let tag = '';
      if (owner === ME && mine && !S.busy) {
        if (kind === 'im') tag = x.fl.att === G.t ? 'used' : ready(G, x) ? 'ready' : 'wait';
        else tag = x.born === G.t ? 'wait' : x.fl.att === G.t ? 'used' : x.c.atks.length > 1 ? 'ready' : '';
      }
      return tileHTML(x, pos, {
        id,
        valid,
        sel: S.sel === x,
        dim: !!S.pending && !valid && S.sel !== x && !(S.pending.x === x),
        tag,
        pv: valid ? pvOf(x) : null
      });
    };
    let s = one(p.pd[0], 'pd', 0) + '<span class="sep"></span>';
    for (let i = 0; i < 4; i++) s += one(p.im[i], 'im', i);
    return (
      '<section class="zone ' +
      (side === 'opp' ? 'opp' : 'me') +
      ((S.turn === 0) === (side === 'me') && !G.over ? ' active' : '') +
      '" id="z-' +
      side +
      '">' +
      hostHTML(p, side, adj[owner]) +
      '<div class="slots">' +
      s +
      '</div></section>'
    );
  };
  S.reg = reg;
  $('board').classList.toggle('targeting', !!S.pending);
  $('zones').innerHTML = zone(op, 'opp') + zone(me, 'me');
  $('strip').innerHTML = stripHTML(me);
  $('hand').innerHTML = handHTML(me);
  $('handcount').textContent = me.hand.length + ' of 10';
  $('deckn').textContent = me.deck.length;
  $('log').innerHTML = logHTML();
  if (!INS.id && !$('inspect').firstChild) $('inspect').innerHTML = inspectHTML();
  const w = $('who');
  w.textContent = G.over
    ? 'Game over'
    : mine
      ? HOT
        ? G.names[ME] + "'s turn"
        : 'Your turn'
      : NET
        ? G.names[1 - ME] + "'s turn"
        : HOT
          ? 'Waiting…'
          : 'AI turn';
  w.className = 'who' + (mine || G.over ? '' : ' enemy');
  const turnNo = Math.max(1, G.p[S.turn === 0 ? ME : 1 - ME].turn || 1);
  const bonusTurns = CFG.m24 != null && !NET && typeof CH24 !== 'undefined' ? CH24[CFG.m24 - 1] : 0;
  $('turnn').textContent = 'Turn ' + turnNo + (bonusTurns ? ' / ' + bonusTurns : '');
  $('turnn').classList.toggle('late', !!bonusTurns && turnNo > bonusTurns);
  $('turnn').title = bonusTurns
    ? tr('Bonus star: win within ' + bonusTurns + ' of your turns')
    : '';
  const gc = $('goalchip');
  if (gc) {
    const m = CFG.m24 != null && typeof M24 !== 'undefined' ? M24[CFG.m24 - 1] : null;
    gc.style.display = m || CFG.run ? '' : 'none';
    if (!m && CFG.run && window.runChip) {
      gc.textContent = runChip();
      gc.title = LANG === 'fr' ? 'Mode Infection : cliquez pour voir vos reliques et la souche' : 'Infection run: click to see your relics and the strain';
    }
    if (m) {
      gc.textContent = G.cfg && G.cfg.boss2 ? (G.ph2 ? (FRL() ? 'Phase 2 : Hôte ennemi à 0' : 'Phase 2: enemy Host to 0') : (FRL() ? 'But : Hôte ennemi à 0' : 'Goal: enemy Host to 0')) : G.cfg && G.cfg.surv ? (FRL() ? 'Survivez jusqu’au tour ' : 'Survive until turn ') + G.cfg.surv : tr('Goal: ' + winOf(G, ME) + ' kills');
      gc.title = (m.modifier ? m.modifier + '. ' : '') + (G.cfg && G.cfg.boss2 ? tr('Final battle: only the Host counts.') : tr('Win by destroying ' + winOf(G, ME) + ' Pathogens or Diseases, or by taking the enemy Host to 0.'));
    }
  }
  const la = $('lastact');
  if (LAST && !HOT) {
    la.style.display = '';
    la.innerHTML =
      (LAST.id ? '<img alt="" src="' + artURL(LAST.id) + '">' : '') +
      '<span>' +
      esc(LAST.t) +
      '<small>' +
      LAST.s +
      '</small></span>';
    la.classList.toggle('fresh', !!LAST.fresh);
    LAST.fresh = false;
  } else la.style.display = 'none';
  hidePeek();
}
// ---------------------------------------------------------------- events: engine events -> FX events, played on the OLD board, then the final state is painted
let FXN = 0,
  FXQ = Promise.resolve(),
  PREVHAND = null,
  APPREV = null,
  HPPREV = new WeakMap(),
  HOSTPREV = [null, null],
  PAINTG = null;
function convert(evs) {
  const out = [],
    left = [0, 0];
  evs.forEach(e => {
    if (e.t === 'host') left[e.pi] += e.d;
  });
  const mid = () => {
    const a = left.slice();
    out.push({t: 'call', fn: () => paint(a)});
  };
  const ai = p => !HOT && p != null && p !== ME;
  for (const e of evs) {
    if (e.t === 'turn' || e.t === 'ap' || e.t === 'wait') {
      out.push(e);
    } else if (e.t === 'atk') {
      const f = posKey(e.from),
        t = posKey(e.to);
      if (ai(e.from.o)) out.push({t: 'intent', from: f, to: t});
      out.push({t: 'atk', from: f, to: t, fam: e.fam, pf: e.pf, paid: e.paid});
    } else if (e.t === 'dmg') out.push({t: 'dmg', pos: posKey(e.pos), d: e.d, src: e.src, hp: e.hp});
    else if (e.t === 'kill') out.push({t: 'kill', pos: posKey(e.pos)});
    else if (e.t === 'gz') out.push({t: 'gz', pos: posKey(e.pos)});
    else if (e.t === 'mev') out.push({t: 'mev', k: e.k, pos: Array.isArray(e.pos) ? e.pos.map(posKey) : e.pos ? posKey(e.pos) : null});
    else if (e.t === 'surge') out.push({t: 'surge', pos: e.pos.map(posKey), label: e.label});
    else if (e.t === 'host') {
      left[e.pi] -= e.d;
      const src = e.src ? posKey(e.src) : null,
        side = sideOf(e.pi);
      if (src && ai(e.src.o) && e.paid) out.push({t: 'intent', from: src, to: side});
      out.push({t: 'host', pi: side, d: e.d, src, pf: e.pf, paid: e.paid});
    } else if (e.t === 'play') {
      mid();
      out.push({t: 'play', pos: posKey(e.pos)});
      if (ai(e.pos.o)) setLast(e.card, last59('Played ', 'A joué ', e.card));
      else seen(e.card);
    } else if (e.t === 'evolve') {
      const k = posKey(e.pos),
        ev = {t: 'evolve', pos: k, tier: e.card.tier, card: e.card.name};
      out.push({
        t: 'call',
        fn: () => {
          const el = sEl(k),
            t = el && el.querySelector('.tile');
          ev.ghost = t ? document.createElement('i') : null; // v73: the old card is not drawn, only the glow on its place
        }
      });
      mid();
      out.push(ev);
      if (ai(e.pos.o)) setLast(e.card, last59('Evolved to ', 'A évolué en ', e.card));
      else seen(e.card);
    } else if (e.t === 'guard') {
      mid();
      out.push({t: 'guard', pos: posKey(e.pos)});
    } else if (e.t === 'lab') {
      const k = e.pos ? posKey(e.pos) : sideOf(e.pi);
      mid();
      out.push({t: 'call', fn: () => { if (window.lab58) lab58(k, e.txt); }});
    } else if (e.t === 'inf') out.push({t: 'inf', pos: posKey(e.pos)});
    else if (e.t === 'ret') {
      const enemy = e.pi !== ME;
      out.push({
        t: 'call',
        fn: () =>
          FX.one({
            t: 'card',
            from: {x: 720, y: enemy ? 215 : 475},
            to: enemy ? {x: 130, y: 200} : {x: 536, y: 800},
            img: cardURL(e.card.id),
            enemy,
            name: plain(e.card.name) + ' returns to hand',
            cost: 'ONCE'
          })
      });
    } else if (e.t === 'card') {
      const enemy = e.pi !== ME,
        to = e.to ? posKey(e.to) : null,
        from = enemy ? {x: 130, y: 200} : S.from || {x: 536, y: 800};
      if (enemy && !HOT) setLast(e.card, last59('Played ', 'A joué ', e.card));
      else seen(e.card);
      out.push({
        t: 'call',
        fn: () => {
          const el = sEl(to);
          let tp = null;
          if (el) {
            const r = FX.R(el);
            tp = {x: r.x, y: r.y};
          }
          return FX.one({
            t: 'card',
            from,
            to: tp,
            img: cardURL(e.card.id),
            enemy: enemy && !HOT,
            name: plain(e.card.name),
            cost: costLabel(e.card, false),
            kind: fxKind(e.card),
            col: fxCol(e.card)
          });
        }
      });
    }
  }
  return out;
}
// v46: campaign combos. The first time one lands, its name shows in a banner for a couple of seconds.
const COMBO46 = [
  {id: 'lic', n: 'Licensed killer', t: (p, o) => p.im.some(x => x.fl.lic) && p.im.some(x => x.c.name === 'Th1 cell')},
  {id: 'lic2', n: 'Full licence', t: p => p.im.filter(x => x.fl.lic).length >= 2},
  {id: 'storm', n: 'Inflammatory storm', t: (p, o) => p.im.some(x => x.c.name === 'Neutrophil') && o.pd.concat(o.im).some(x => x.fl.inf && x.fl.inf.s >= 2)},
  {id: 'armed', n: 'Armed B cell', t: p => p.im.some(x => x.ab && x.ab.length)},
  {id: 'double', n: 'Double-armed B cell', t: p => p.im.some(x => x.ab && x.ab.length >= 2)},
  {id: 'help', n: 'T-B cooperation', t: p => p.im.some(x => x.c.name === 'Tfh cell') && p.im.some(x => x.c.tags.has('B cell'))},
  {id: 'opson', n: 'Opsonization', t: (p, o) => o.pd.concat(o.im).some(x => x.att.some(a => a[1] === G.p.indexOf(p) && a[0].sub === 'Antibody') && x.att.some(a => a[1] === G.p.indexOf(p) && a[0].tags && a[0].tags.has('Complement'))) && p.im.some(x => x.c.tags.has('B cell'))},
  {id: 'cd28', n: 'Full costimulation', t: p => p.im.some(x => x.fl.cd28 === G.t && x.fl.cd28v >= CD28B)}
];
function comboSeen() {
  try {
    return JSON.parse(localStorage.getItem('tcg_combo46') || '{}');
  } catch (e) {
    return {};
  }
}
function comboBanner(name) {
  const d = document.createElement('div');
  d.className = 'combo46';
  d.innerHTML = '<small>COMBO</small>' + esc(name);
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 2800);
}
function checkCombos() {
  if (!G || NET || CFG.m24 == null || G.over) return;
  const p = G.p[ME],
    o = G.p[1 - ME];
  let seen = null;
  for (const cb of COMBO46) {
    let ok = false;
    try {
      ok = cb.t(p, o);
    } catch (e) {}
    if (!ok) continue;
    seen = seen || comboSeen();
    if (seen[cb.id]) continue;
    seen[cb.id] = 1;
    try {
      localStorage.setItem('tcg_combo46', JSON.stringify(seen));
    } catch (e) {}
    comboBanner(cb.n);
    break;
  }
}
function render() {
  if (G && G.cfg && (G.cfg.mev || G.cfg.boss2) && !G._mevB && typeof mevStart === 'function') {
    G._mevB = 1;
    mevStart(G);
  }
  if (!G) return FXQ;
  if (typeof BOARDBG === 'object') {
    const bgId = BOARDBG.pick(G.cfg && G.cfg.bg);
    if (typeof BENCH === 'object' && BENCH.on(bgId)) BENCH.apply(bgId);
    else {
      if (typeof BENCH === 'object') BENCH.off();
      BOARDBG.apply(bgId);
    }
  } // v48s: board background of the mission's place (fluorescence elsewhere)
  try {
    checkCombos();
  } catch (e) {}
  const evs = G.ev ? G.ev.splice(0) : [];
  if (!evs.length) {
    if (!FXN) {
      paint();
      if (G.over) overCheck();
    }
    return FXQ;
  }
  FXN++;
  const budget = S.turn !== 0 ? 4500 : 0;
  FXQ = FXQ.then(() => FX.run(convert(evs), {budget}))
    .catch(e => console.error(e))
    .then(() => {
      FXN--;
      paint();
      afterPaint();
      return overCheck();
    });
  return FXQ;
}
function afterPaint() {
  if (!G) return;
  const me = G.p[ME];
  if (PAINTG !== G) {
    PAINTG = G;
    PREVHAND = null;
    APPREV = null;
    HOSTPREV = [null, null];
  }
  for (const id in S.reg || {}) {
    const x = S.reg[id],
      prev = HPPREV.get(x);
    if (prev !== undefined && x.hp > prev) {
      const el = document.querySelector('#stage [data-inst="' + id + '"]');
      if (el) FX.one({t: 'heal', pos: el.dataset.slot, d: x.hp - prev});
    }
    HPPREV.set(x, x.hp);
  }
  [0, 1].forEach(pi => {
    const h = G.p[pi].host;
    if (HOSTPREV[pi] !== null && h > HOSTPREV[pi]) FX.one({t: 'heal', pi: sideOf(pi), d: h - HOSTPREV[pi]});
    HOSTPREV[pi] = h;
  });
  const hs = [...document.querySelectorAll('#hand .hand-slot')],
    n = hs.length;
  if (PREVHAND !== null && n > PREVHAND && PREVHAND >= 0) {
    const nw = hs.slice(PREVHAND);
    nw.forEach(s => s.classList.add('drawn'));
    FX.one({t: 'draw', slots: nw});
  }
  PREVHAND = n;
  if (APPREV !== null && S.turn === 0 && me.ap < APPREV.ap && APPREV.t === G.t && APPREV.me === ME)
    FX.one({t: 'ap', side: 'me', from: APPREV.ap, to: me.ap});
  APPREV = {ap: me.ap, t: G.t, me: ME};
}
function overHTML() {
  const w = G.over[0],
    win = w >= 0 && (NET ? w === ME : HOT || w === ME || w === 0),
    me = G.p[NET ? ME : HOT && w >= 0 ? w : 0];
  const title =
    w < 0
      ? 'Draw.'
      : NET
        ? w === ME
          ? 'You win!'
          : esc(G.names[w]) + ' wins.'
        : HOT
          ? esc(G.names[w]) + ' wins!'
          : w === 0
            ? 'You win!'
            : 'The AI wins.';
  const why =
    {
      host: 'The Host reached 0.',
      kills: winOf(G, w) + ' Pathogens or Diseases were destroyed.',
      surv: 'You held out until turn ' + (G.cfg && G.cfg.surv) + '.',
      cap: 'Turn limit reached.',
      draw: ''
    }[G.over[1]] || '';
  return (
    '<div class="over ' +
    (win ? 'win' : 'lose') +
    '"><div class="card"><div class="rays" style="' +
    (win ? '' : 'display:none') +
    '"></div><div class="trophy"><div class="hostdish" style="--hp:' +
    (win ? 1 : 0) +
    ';--ghost:' +
    (win ? 1 : 0) +
    ';width:150px;height:150px;' +
    (win ? '' : 'filter:grayscale(1)') +
    '"><div class="dish" style="inset:13px"><span class="n" style="font-size:44px">' +
    (win ? '✓' : '0') +
    '</span></div></div></div><h2>' +
    title +
    '</h2><p>' +
    why +
    '</p><div class="stats"><span><b>' +
    Math.max(1, me.turn || 1) +
    '</b>turns</span><span><b>' +
    me.kills +
    '</b>kills</span><span><b>' +
    Math.max(0, me.host) +
    '</b>Host left</span></div><div class="btns">' +
    (NET ? '' : '<button class="btn-outline" data-act="again">Play again</button>') +
    '<button class="btn-primary" data-act="tomenu">Go to menu</button></div></div></div>'
  );
}
async function overCheck() {
  if (!G || !G.over || S.overQ) return;
  S.overQ = true;
  const w = G.over[0],
    win = w >= 0 && (NET ? w === ME : HOT || w === 0);
  await FX.run([{t: 'over', win}]);
  if (!G || !G.over) return;
  $('over').innerHTML = overHTML();
  $('over').style.display = 'block';
  if (typeof statsRecord === 'function') statsRecord(w, G);
  if (window.onGameOver && !NET) window.onGameOver(w === 0, G);
}
// ---------------------------------------------------------------- hand peek
let PEEKREAD = false,
  PEEKEL = null;
function showPeek(el) {
  if (!G || !el || FXN) return;
  const i = +el.dataset.hand,
    me = G.p[ME],
    c = me.hand[i];
  if (!c) return;
  PEEKEL = el;
  const pk = $('peek'),
    cs = isPD(c) ? 0 : costOf(G, ME, c),
    afford = isPD(c) || cs <= me.ap,
    r = FX.R(el),
    w = PEEKREAD ? 425 : 315,
    x = Math.max(24, Math.min(1096 - w, r.x - w / 2));
  pk.className = 'peek on' + (PEEKREAD ? ' read' : '');
  pk.style.left = x + 'px';
  pk.style.bottom = '8px';
  pk.style.top = 'auto';
  pk.innerHTML =
    '<div class="cap2"><span class="' +
    (afford ? '' : 'no') +
    '"><b>' +
    costLabel(c, true) +
    '</b>' +
    (afford
      ? (cs ? '→ ' + (me.ap - cs) + ' AP left' : '') + ' · click to play'
      : ' · need ' + (cs - me.ap) + ' more AP') +
    '</span></div><img alt="" src="' +
    cardURL(c.id) +
    '">';
  const row = document.querySelector('#stage [data-pips="me"]');
  if (row && !S.pending && !S.discard) {
    row.querySelectorAll('.pip').forEach(p => p.classList.remove('will'));
    const ons = row.querySelectorAll('.pip.on');
    for (let q = ons.length - 1; q >= ons.length - (afford ? cs : 0) && q >= 0; q--)
      ons[q].classList.add('will');
  }
  showCard(c.id, 'In your hand');
}
function hidePeek() {
  PEEKEL = null;
  const pk = $('peek');
  if (pk) pk.classList.remove('on');
  const row = document.querySelector('#stage [data-pips="me"]');
  if (row) row.querySelectorAll('.pip.will').forEach(p => p.classList.remove('will'));
}

// phone: the hand is a flat row that can be swiped sideways
(function () {
  let d = null,
    moved = false;
  const W = () => {
    const n = G ? G.p[ME].hand.length : 0,
      cw = 140;
    return {W: benchOn() ? 643 - 36 - cw : 1072 - 36 - cw - 82 - 14, cw, n};
  };
  const place = () => {
    if (!G) return;
    const {W: w, cw, n} = W(),
      step = n > 1 ? Math.min(cw * 1.04, w / (n - 1)) : 0,
      tot = step * (n - 1);
    HANDX = Math.max(0, (w - tot) / 2);
    document.querySelectorAll('#hand .hand-slot').forEach((el, i) => {
      const x = 18 + HANDX + i * step;
      el.style.setProperty('--x', x.toFixed(1) + 'px');
      el.classList.toggle('offs', x < 18 - cw * 0.45 || x > 18 + w + 10);
    });
    document.documentElement.classList.toggle('hswipe', SWIPE());
    if (SWIPE()) document.querySelectorAll('#hand .hand-slot .tab').forEach(t => { // phone: name fits the card width (shrinks, then ellipsis)
      const sp = t.querySelector('span'); if (!sp) return;
      let f = 16; t.style.fontSize = f + 'px'; sp.style.maxWidth = '';
      while (sp.scrollWidth > sp.clientWidth + 1 && f > 13) { f -= 0.5; t.style.fontSize = f + 'px'; }
    });
    // phone: arrows telling that more cards are hidden on that side (scroll the hand sideways)
    const hz = document.querySelector('.hand-zone');
    if (hz) {
      ['l', 'r'].forEach(k => { if (!hz.querySelector('.hmore.' + k)) { const a = document.createElement('div'); a.className = 'hmore ' + k; a.textContent = k === 'l' ? '‹' : '›'; a.setAttribute('aria-hidden', 'true'); hz.appendChild(a); } });
      hz.querySelector('.hmore.l').classList.toggle('on', SWIPE() && HANDX < -6);
      hz.querySelector('.hmore.r').classList.toggle('on', SWIPE() && HANDX > w - tot + 6);
    }
  };
  document.addEventListener('pointerdown', e => {
    if (!G || !SWIPE() || !e.target.closest('.hand-zone')) return;
    d = {x: e.clientX, h: HANDX};
    moved = false;
  });
  document.addEventListener('pointermove', e => {
    if (!d) return;
    const s = Math.min(innerWidth / 1440, innerHeight / 900),
      dx = (e.clientX - d.x) / s;
    if (!moved && Math.abs(dx) < 8) return;
    moved = true;
    HANDX = d.h + dx;
    place();
  });
  const up = () => {
    d = null;
  };
  { const hd = document.getElementById('hand'); if (hd) new MutationObserver(() => { if (G && SWIPE()) place(); else document.querySelectorAll('.hand-zone .hmore.on').forEach(x => x.classList.remove('on')); }).observe(hd, { childList: true }); }
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', up);
  document.addEventListener(
    'click',
    e => {
      if (moved && e.target.closest('.hand-zone')) {
        e.stopPropagation();
        e.preventDefault();
        moved = false;
      }
    },
    true
  );
})();

const hostValid = p =>
  !!(
    S.pending &&
    p !== G.p[ME] &&
    ((S.pending.kind === 'pdatk' && !p.im.some(y => y.fl.guard)) ||
      (S.pending.kind === 'atk' && hostOpen(G, ME) && hostAtkOk(S.pending.x, S.pending.ai)))
  );
function targetsOf() {
  const P = S.pending;
  if (!P) return new Set();
  let a = [];
  if (P.kind === 'mode') a = pool(G, ME, P.mode).filter(t => !(P.ts || []).includes(t));
  else if (P.kind === 'atk') {
    const o = G.p[1 - ME];
    a = o.pd.concat(o.im).filter(t => canHit(G, P.x, t));
  } else if (P.kind === 'aff') {
    a = G.p[ME].im.filter(t => t.c.tags.has('B cell'));
  } else if (P.kind === 'gz') {
    a = G.p[0].pd.concat(G.p[0].im, G.p[1].pd, G.p[1].im).filter(t => gzOk(G, ME, t));
  } else if (P.kind === 'pdatk') {
    const o = G.p[1 - ME];
    const gd = o.im.filter(y => y.fl.guard);
    a = gd.length ? gd : o.im.slice();
  }
  return new Set(a);
}
function labelOf(i) {
  return NET ? (i === ME ? 'You' : G.names[i]) : HOT ? G.names[i] : i === 0 ? 'You' : window.STORYAI || 'AI';
}
function clearSel() {
  S.modeIdx = null;
  S.pending = null;
  S.discard = null;
  S.sel = null;
  S.modeList = null;
  S.modeCard = null;
  setMsg(S.turn === 0 && G && !G.over ? `${HOT ? G.names[ME] + ', y' : 'Y'}our turn.` : '');
}
function onHand(i) {
  if (G.over || S.busy || S.turn !== 0) return;
  const me = G.p[ME],
    c = i === -1 ? me.leader : me.hand[i]; // v47: -1 = the Leader zone
  if (!c) return;
  if (S.discard && i === -1) return;
  if (S.discard) {
    const d = S.discard;
    if (i === d.idx) return;
    const k = d.chosen.indexOf(i);
    if (k >= 0) d.chosen.splice(k, 1);
    else d.chosen.push(i);
    if (d.chosen.length > d.need) d.chosen.shift();
    setMsg(
      d.chosen.length < d.need
        ? `Choose ${d.need - d.chosen.length} card(s) to discard for containment.`
        : 'Confirm to place the card.'
    );
    render();
    return;
  }
  clearSel();
  showCard(c.id, 'Selected');
  if (i === -1 && c.act && !actReady(G, ME, c)) {
    setMsg('Leader activation: ' + c.act + '.'); // v48
    return;
  }
  if (isPD(c)) {
    if (me.pd.length >= 1) {
      setMsg('Your Pathogen/Disease slot is full.');
      render();
      return;
    }
    const need = pdNeed(c);
    if (me.hand.length - (i === -1 ? 0 : 1) < need) {
      setMsg(`Needs ${need} ${i === -1 ? '' : 'other '}card(s) in hand to pay containment.`);
      render();
      return;
    }
    if (need > 0) {
      S.discard = {card: c, idx: i, need, chosen: []};
      setMsg(`Containment: choose ${need} card(s) from your hand to discard.`);
      render();
      return;
    }
    playPD(G, ME, c, []);
    seen(c);
    checkEnd();
    return;
  }
  const cs = costOf(G, ME, c);
  if (cs > me.ap) {
    setMsg(`Not enough AP (${cs} needed).`);
    render();
    return;
  }
  const all = handModes(G, ME, c);
  let modes = all.filter(m => {
    if (m.can && !m.can()) return false;
    if (c.cat === 'Cell' && m.pool === null && !freeSlotFor(me, c)) return false;
    if (m.pool !== null) return pool(G, ME, m).length >= (m.multi || 1);
    return true;
  });
  if (!modes.length) {
    const why = all.map(m => m.why).filter(Boolean)[0];
    setMsg(
      why ||
        (c.cat === 'Cell' && c.tier > 1
          ? 'No valid cell to evolve from on your board.'
          : c.cat === 'Cell'
            ? me.im.length >= 4
              ? 'Your immune slots are full.'
              : 'You already placed 2 new cells this turn (only Rapid cells can still be played).'
            : 'No legal use for this card right now.')
    );
    render();
    return;
  }
  if (modes.length === 1 && modes[0].pool === null) {
    execMode(G, ME, c, modes[0], null);
    setMsg(`${c.name} played.`);
    checkEnd();
    return;
  }
  S.modeList = modes;
  S.modeCard = c;
  S.modeIdx = i;
  setMsg('Choose how to play it.');
  render();
}
function chooseMode(card, m) {
  S.modeList = null;
  if (m.pool === null) {
    execMode(G, ME, card, m, null);
    clearSel();
    checkEnd();
    return;
  }
  S.pending = {kind: 'mode', card, idx: S.modeIdx, mode: m, ts: []};
  setMsg(
    m.multi
      ? `Select ${m.multi} targets, one at a time.`
      : m.pv
        ? 'Select a target. ' + LEG()
        : 'Select a target.'
  );
  render();
}
function chooseAttack(ai_) {
  const x = S.sel;
  if (isPD(x.c)) {
    S.pending = {kind: 'pdatk', x};
    setMsg('Select a target: the enemy Host or an immune card. Numbers show the damage.');
    render();
    return;
  }
  if (x.c.name === 'Tissue γδ T cell' && ai_ === 1) {
    doAttack(G, ME, x, ai_, 'host');
    clearSel();
    checkEnd();
    return;
  }
  if (
    x.c.atks[ai_][0] === 'Guard' ||
    x.c.atks[ai_][0] === 'Mature' ||
    x.c.name === 'Germinal center B cell' ||
    x.c.name === 'Bone marrow transplant'
  ) {
    doAttack(G, ME, x, ai_, null);
    clearSel();
    checkEnd();
    return;
  }
  S.pending = {kind: 'atk', x, ai: ai_};
  setMsg('Select a target. ' + LEG());
  render();
}
function onInst(id) {
  if (G.over || S.busy || S.turn !== 0) return;
  const x = S.reg[id];
  if (!x) return;
  if (S.pending) {
    const P = S.pending;
    if (!targetsOf().has(x)) {
      setMsg('Not a valid target.');
      render();
      return;
    }
    if (P.kind === 'aff') {
      pwAffinity(G, ME, x);
      clearSel();
      checkEnd();
      return;
    }
    if (P.kind === 'gz') {
      pwGranzyme(G, ME, x);
      clearSel();
      checkEnd();
      return;
    }
    if (P.kind === 'pdatk') {
      pdAttack(G, ME, P.x, x);
      clearSel();
      checkEnd();
      return;
    }
    if (P.kind === 'atk') {
      doAttack(G, ME, P.x, P.ai, x);
      clearSel();
      checkEnd();
      return;
    }
    if (P.mode.multi) {
      P.ts.push(x);
      if (P.ts.length < P.mode.multi) {
        setMsg(`Select ${P.mode.multi - P.ts.length} more.`);
        render();
        return;
      }
      execMode(G, ME, P.card, P.mode, P.ts);
      clearSel();
      checkEnd();
      return;
    }
    execMode(G, ME, P.card, P.mode, x);
    clearSel();
    checkEnd();
    return;
  }
  if (x.owner === ME && G.p[ME].pd.includes(x)) {
    if (x.born === G.t) {
      setMsg('This card was just played: it cannot use its paid attack yet.');
      render();
      return;
    }
    if (x.fl.att === G.t) {
      setMsg('Already attacked this turn.');
      render();
      return;
    }
    if (x.c.atks.length < 2) {
      setMsg('This card has no paid attack.');
      render();
      return;
    }
    clearSel();
    S.sel = x;
    setMsg(`${x.c.name}: choose its attack.`);
    render();
    return;
  }
  if (x.owner === ME && G.p[ME].im.includes(x)) {
    if (!ready(G, x)) {
      setMsg(
        x.fl.att === G.t
          ? 'This cell already attacked this turn.'
          : 'This cell was just played: it cannot attack yet.'
      );
      render();
      return;
    }
    if (x.fl.att === G.t) {
      setMsg('Already attacked this turn.');
      render();
      return;
    }
    clearSel();
    S.sel = x;
    setMsg(`${x.c.name}: choose an attack.`);
    render();
  } else render();
}
function checkEnd() {
  capCheck(G);
  render();
}
function handoff(pi, cb, auto) {
  S.busy = true;
  const el = $('pass');
  if (auto) {
    // between turns: no question, a short swipe that names the next player, then the turn starts
    $('passtxt').textContent = `${G.names[pi]}'s turn`;
    el.classList.add('auto');
    el.style.display = 'flex';
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      el.style.display = 'none';
      el.classList.remove('auto');
      S.busy = false;
      cb();
    };
    el.onclick = go;
    setTimeout(go, 1300);
    return;
  }
  el.classList.remove('auto');
  el.onclick = null;
  $('passtxt').textContent = `Pass the device to ${G.names[pi]}`;
  el.style.display = 'flex';
  $('passgo').onclick = () => {
    el.style.display = 'none';
    S.busy = false;
    cb();
  };
}
function endTurn() {
  if (G.over || S.busy) return;
  clearSel();
  if (G.tm && G.tm[ME] && !HOT) {
    G.tm[ME].unused += G.p[ME].ap; // AP left unspent when the turn ends
    G.tm[ME].tn++;
  }
  capCheck(G);
  if (G.over) {
    render();
    return;
  }
  if (HOT) {
    const nxt = 1 - ME;
    S.busy = true;
    setMsg('');
    render();
    handoff(nxt, () => startTurnFor(nxt), true);
    return;
  }

  runAI();
}
function showMull(pi, done) {
  ME = pi;
  MULL = {sel: [], pi, done};
  render();
  const d = () => {
    $('mullhand').innerHTML = G.p[pi].hand
      .map(
        (c, i) =>
          `<div class="mc ${MULL.sel.includes(i) ? 'chosen' : ''}" data-mull="${i}">${SVGS[c.id] || ''}</div>`
      )
      .join('');
    $('mullgo').textContent = MULL.sel.length ? `Replace ${MULL.sel.length} card(s)` : 'Replace selected';
    $('mulltitle').textContent = HOT ? `${G.names[pi]}: starting hand` : 'Starting hand';
  };
  MULL.draw = d;
  d();
  MULL.prev = 0;
  $('mullprev').innerHTML = SVGS[G.p[pi].hand[0].id] || '';
  $('mull').style.display = 'flex';
}
function finishMull(replace) {
  if (!MULL) return;
  if (replace && MULL.sel.length)
    mulligan(
      G,
      MULL.pi,
      MULL.sel.map(j => G.p[MULL.pi].hand[j])
    );
  const dn = MULL.done;
  MULL = null;
  $('mull').style.display = 'none';
  dn();
}
// ---------------------------------------------------------------- v22 turn flow, input and settings
function seen(c) {
  try {
    if (window.markSeen) window.markSeen(c.id);
  } catch (e) {}
}
function confirmDiscard() {
  const d = S.discard,
    me = G.p[ME];
  if (!d || d.chosen.length < d.need) return;
  const nmx = d.card.name;
  playPD(
    G,
    ME,
    d.card,
    d.chosen.map(j => me.hand[j])
  );
  seen(d.card);
  clearSel();
  setMsg(nmx + ' played.');
  checkEnd();
}
function startTurnFor(pi) {
  UNDO = [];
  ME = pi;
  S.turn = 0;
  S.busy = true;
  paint();
  G.ev.push({
    t: 'turn',
    side: 'me',
    label: HOT ? G.names[pi] + "'s turn" : 'Your turn',
    sub: 'Turn ' + ((G.p[pi].turn || 0) + 1)
  });
  beginTurn(G, pi);
  capCheck(G);
  S.busy = false;
  clearSel();
  if (!G.over)
    setMsg((HOT ? G.names[pi] + ': t' : 'T') + 'urn ' + G.p[pi].turn + ', you have ' + G.p[pi].ap + ' AP.');
  render();
  if (window.onPlayerTurn) window.onPlayerTurn();
}
const LEVELS = {
  student: {n: 'Student', ap: -1, d: 'The AI has 1 AP less each turn.', q: 'Plays one card at a time and overlooks things.'},
  postdoc: {n: 'Postdoc', ap: 0, d: 'The standard AI.', q: 'Plans its whole turn, but sometimes misses a card.'},
  professor: {n: 'Professor', ap: 1, d: 'The AI has 1 AP more each turn.', q: 'Plans its whole turn and thinks about your answer.'}
};
// v78: quick duels use the new brain (same AP as the player); the campaign, the guided duels, the run and the Lab duels keep the old one
const quick78 = () => !HOT && !NET && CFG.mode === 'ai' && !CFG.cfg && !CFG.tutorial && !CFG.run && !CFG.mission && CFG.m24 == null && CFG.s24 == null && !window.STORYAI && !document.body.classList.contains('leson');
const lvAp78 = () => (quick78() ? 0 : (LEVELS[CFG.level] || LEVELS.postdoc).ap);
let MEM78 = {};
const newMem78 = () => { MEM78 = {style: Object.keys(STY78)[Math.floor(Math.random() * 4)]}; };
// a person takes longer when two plays are close, and at the start of the turn
const pause78 = (first) => {
  const sp = FX.speed();
  if (!sp) return Promise.resolve();
  const h = MEM78.hard || 0, ms = (first ? 350 + 550 * h : 40 + 420 * h) * (0.75 + Math.random() * 0.5) * (sp < 1 ? 0.5 : 1);
  return new Promise(r => setTimeout(r, ms));
};
async function turn78() {
  const g = G;
  let n = 0;
  while (!g.over && n++ < 45) {
    const a = aiThink78(g, 1, CFG.level, MEM78);
    if (a) await pause78(n === 1);
    if (G !== g) return;
    if (!a) break;
    aiAct78(g, 1, a);
    S.estep++;
    S.msg = lastLog();
    render();
    await FXQ;
    if (G !== g) return;
  }
}
function lastLog() {
  const l = G.log[G.log.length - 1] || '';
  return l.startsWith('---') ? 'AI turn' : l;
}
async function runAI() {
  UNDO = [];
  S.turn = 1;
  S.busy = true;
  S.estep = 0;
  clearSel();
  S.msg = 'AI is thinking…';
  paint();
  G.ev.push({t: 'turn', side: 'opp', label: 'AI turn', sub: 'Turn ' + ((G.p[1].turn || 0) + 1)});
  beginTurn(G, 1);
  const lv = LEVELS[CFG.level] || LEVELS.postdoc;
  const brain = quick78(), g78 = G;
  if (lv.ap && !brain && !G.over) G.p[1].ap = Math.max(0, Math.min(MAXAP + 1, G.p[1].ap + lv.ap));
  render();
  await FXQ;
  if (brain) {
    if (G !== g78) return;
    await turn78();
    if (G !== g78) return;
  } else if (!G.over) {
    S.estep = 1;
    aiPlayPD(G, 1);
    S.msg = lastLog();
    render();
    await FXQ;
    let n = 0;
    while (!G.over && n++ < 40) {
      if (!aiImmuneStep(G, 1)) break;
      S.estep++;
      S.msg = lastLog();
      render();
      await FXQ;
    }
  }
  capCheck(G);
  S.busy = false;
  if (G.over) {
    S.turn = 0;
    render();
    return;
  }
  startTurnFor(0);
}
function newGameFromCfg() {
  if (typeof statsUnfinished === 'function') statsUnfinished(false);
  UNDO = [];
  HOT = CFG.mode === 'hot';
  LAST = null;
  const YK = realDeck(CFG.you),
    AK = realDeck(CFG.ai),
    you = CFG.youList ? CFG.youList.slice() : deckForSide('youdeck', YK),
    ai = CFG.aiList ? CFG.aiList.slice() : deckForSide('aideck', AK);
  LASTDK = [YK, AK];
  const lead = !CFG.cfg && !CFG.youList && !CFG.aiList && !CFG.tutorial && CFG.mode !== 'lan' ? [LEADERKEY[YK] || (/^My deck: /.test(YK) ? customLeader(YK.slice(9), you) : null), LEADERKEY[AK] || (/^My deck: /.test(AK) ? customLeader(AK.slice(9), ai) : null)] : null;
  G = newGame(you, ai, undefined, CFG.cfg || (lead && (lead[0] || lead[1]) ? {lead} : undefined));
  if (CFG.tutorial) {
    let n = 0;
    while (G.first !== 0 && n++ < 40) G = newGame(you, ai);
  }
  G.names = HOT ? ['Player 1', 'Player 2'] : ['Player', 'AI'];
  G.fx = true;
  G.ev = [];
  ME = 0;
  S = {msg: '', pending: null, discard: null, sel: null, busy: false, turn: 0};
  $('menu').style.display = 'none';
  $('game').style.display = 'block';
  $('over').style.display = 'none';
  $('over').innerHTML = '';
  $('board').classList.remove('desat');
  FX.clear();
  INS = {id: null, src: ''};
  $('inspect').innerHTML = '';
  setReader(false);
  fitAll();
  L(G, G.names[G.first] + ' goes first. The second player gets +1 card and +1 AP on the first turn.');
  if (!HOT && CFG.level && (quick78() || CFG.level !== 'postdoc'))
    L(G, 'AI level: ' + LEVELS[CFG.level].n + '. ' + (quick78() ? LEVELS[CFG.level].q : LEVELS[CFG.level].d));
  if (benchOn()) BENCH.apply(BOARDBG.pick(G.cfg && G.cfg.bg)); // class "bench" must be on #board before the first paint
  else if (typeof BENCH === 'object') BENCH.off();
  paint();
  if (benchOn() && BOARDBG.pick(G.cfg && G.cfg.bg) === 'fluo') { // v49e: the seat intro only for duels; missions keep their own briefing
    document.body.classList.add('benchintro-on'); // hides the starting-hand modal until the intro is gone
    BENCH.intro(() => document.body.classList.remove('benchintro-on'));
  }
  if (FX.speed() && !FX.isRM())
    $('stage').animate(
      [{clipPath: 'circle(0px at 720px 450px)'}, {clipPath: 'circle(1700px at 720px 450px)'}],
      {duration: 650, easing: 'cubic-bezier(.65,0,.35,1)'}
    );
  if (window.onGameStart) window.onGameStart();
  if (HOT) {
    showMull(0, () => handoff(1, () => showMull(1, () => handoff(G.first, () => startTurnFor(G.first), true))));
  } else
    showMull(0, () => {
      const go = () => {
        if (quick78()) { newMem78(); aiMull78(G, 1, CFG.level); }
        else aiMulligan(G, 1);
        if (G.first === 0) startTurnFor(0);
        else runAI();
      };
      if (window.afterMull24 && window.afterMull24(G, go)) return; // v50d campaign Immune memory cards
      go();
    });
}
function toMenu() {
  if (typeof statsUnfinished === 'function') statsUnfinished(false);
  $('game').style.display = 'none';
  $('menu').style.display = 'block';
  FX.clear();
  fitAll();
  if (window.buildMenu) buildMenu();
  if (window.onMenu) window.onMenu();
}
document.addEventListener('click', e => {
  try {
    const m = e.target.closest('[data-mull]');
    if (m && MULL) {
      const ix = +m.dataset.mull;
      const k = MULL.sel.indexOf(ix);
      if (k >= 0) MULL.sel.splice(k, 1);
      else if (MULL.sel.length < 3) MULL.sel.push(ix);
      MULL.draw();
      return;
    }
    if (!G || $('game').style.display === 'none') return;
    const act = e.target.closest('#stage [data-act]');
    if (act) {
      const a = act.dataset.act;
      if (a === 'skip') {
        FX.skip();
        return;
      }
      if (a === 'again') {
        newGameFromCfg();
        return;
      }
      if (a === 'tomenu') {
        toMenu();
        return;
      }
      if (FXN || act.disabled) return;
      if (a === 'cancel') {
        clearSel();
        render();
        return;
      }
      if (a === 'undo') {
        doUndo();
        return;
      }
      if (a === 'end') {
        if (endReminder()) return;
        endTurn();
        return;
      }
      if (a === 'pw') {
        usePower(act.dataset.k);
        return;
      }
      if (a === 'mode') {
        chooseMode(S.modeCard, S.modeList[+act.dataset.i]);
        return;
      }
      if (a === 'attack') {
        chooseAttack(+act.dataset.i);
        return;
      }
      if (a === 'confirm') {
        confirmDiscard();
        return;
      }
      return;
    }
    if (FXN) return;
    const inf = e.target.closest('#stage [data-info]');
    if (inf) {
      e.stopPropagation();
      showCard(inf.dataset.info, 'Card', inf.closest('.slot'));
      return;
    }
    const hh = e.target.closest('#stage [data-host]');
    if (hh && S.pending && S.pending.kind === 'atk' && hh.dataset.host === 'opp') {
      if (!hostValid(G.p[1 - ME])) {
        setMsg('The Host is protected: it is exposed only when the enemy has no immune cell on the board.');
        return;
      }
      const P = S.pending;
      doAttack(G, ME, P.x, P.ai, 'host');
      clearSel();
      checkEnd();
      return;
    }
    if (hh && S.pending && S.pending.kind === 'pdatk' && hh.dataset.host === 'opp') {
      if (!hostValid(G.p[1 - ME])) {
        setMsg('A Guard cell protects the Host: hit it first.');
        return;
      }
      const P = S.pending;
      pdAttack(G, ME, P.x, 'host');
      clearSel();
      checkEnd();
      return;
    }
    const lbn = e.target.closest('[data-leader="me"]');
    if (lbn) {
      const r = FX.R(lbn);
      S.from = {x: r.x, y: r.y};
      hidePeek();
      onHand(-1);
      return;
    }
    const h = e.target.closest('#hand [data-hand]');
    if (h) {
      const r = FX.R(h);
      S.from = {x: r.x, y: r.y};
      hidePeek();
      onHand(+h.dataset.hand);
      return;
    }
    const s = e.target.closest('#stage [data-inst]');
    if (s) {
      onInst(s.dataset.inst);
      return;
    }
  } catch (err) {
    setMsg('Error: ' + err.message);
    console.error(err);
  }
});
document.addEventListener('mouseover', e => {
  if (!G) return;
  const hs = e.target.closest('#hand .hand-slot');
  if (hs) {
    if (PEEKEL !== hs) showPeek(hs);
    return;
  }
  const t = e.target.closest('#zones .slot[data-id]');
  if (t && !FXN) showCard(t.dataset.id, 'Pointing at', t);
});
document.addEventListener('mouseout', e => {
  if (!G) return;
  const hs = e.target.closest('#hand .hand-slot');
  if (hs && !hs.contains(e.relatedTarget)) {
    hidePeek();
    idleInspect();
  }
  const t = e.target.closest('#zones .slot[data-id]');
  if (t && !t.contains(e.relatedTarget)) idleInspect();
});
document.addEventListener('focusin', e => {
  const hs = e.target.closest('#hand .hand-slot');
  if (hs && G) showPeek(hs);
});
document.addEventListener('focusout', e => {
  const hs = e.target.closest('#hand .hand-slot');
  if (hs) hidePeek();
});
document.addEventListener('keydown', e => {
  if (!G || $('game').style.display === 'none') return;
  if (e.key === 'Escape' && !FXN && (S.pending || S.discard || S.modeList || S.sel)) {
    clearSel();
    render();
    return;
  }
  if (e.key === ' ' && FXN) {
    e.preventDefault();
    FX.skip();
    return;
  }
  if (
    (e.key === 'Enter' || e.key === ' ') &&
    document.activeElement &&
    document.activeElement.matches('#zones .slot[data-inst]') &&
    !FXN
  ) {
    e.preventDefault();
    onInst(document.activeElement.dataset.inst);
    return;
  }
  if (e.key.toLowerCase() === 'z' && !e.ctrlKey && !e.metaKey && !PEEKREAD) {
    PEEKREAD = true;
    if (PEEKEL) showPeek(PEEKEL);
  }
});
document.addEventListener('keyup', e => {
  if (e.key.toLowerCase() === 'z' && PEEKREAD) {
    PEEKREAD = false;
    if (PEEKEL) showPeek(PEEKEL);
  }
});
$('mullgo').onclick = () => finishMull(true);
$('mullkeep').onclick = () => finishMull(false);

// v76: short French status labels, so that they fit in the small chip
const FRSH = {'The next Molecule has no effect (2 turns left)': 'Prochaine Molécule annulée (2 tours)', 'The next Molecule has no effect (last turn)': 'Prochaine Molécule annulée (1 tour)', 'The next Molecule has no effect': 'Prochaine Molécule annulée', 'Cells cost 1 AP more this turn': 'Cellules +1 PA ce tour', 'Cells cost 1 AP more next turn': 'Cellules +1 PA bientôt', 'Early tolerance: the next enemy cell attack deals 10 less': 'Prochaine attaque −10'};
const ENSH = {'The next Molecule has no effect (2 turns left)': 'Next Molecule cancelled (2 turns)', 'The next Molecule has no effect (last turn)': 'Next Molecule cancelled (1 turn)', 'The next Molecule has no effect': 'Next Molecule cancelled', 'Cells cost 1 AP more this turn': 'Cells +1 AP this turn', 'Cells cost 1 AP more next turn': 'Cells +1 AP next turn', 'Early tolerance: the next enemy cell attack deals 10 less': 'Next attack −10'};
const FR76S = t => (LANG === 'fr' ? FRSH[t] || tr(t) : ENSH[t] || t);
function effectsOf(p) {
  const a = [];
  for (const m of p.mods) a.push(m.lab || 'Defense');
  if (p.apx) a.push('−' + p.apx + ' AP next turn'); // v58
  if (p.calm) a.push('Early tolerance: the next enemy cell attack deals 10 less');
  if (G && p.decoy > G.t) a.push('The next Molecule has no effect' + (p.decoy > 1e5 ? '' : p.decoy - G.t > 2 ? ' (2 turns left)' : ' (last turn)'));
  if (G && p.amn >= G.t) a.push('Cells cost 1 AP more' + (p.amn > G.t ? ' next turn' : ' this turn')); // v76
  const tb = p.tb || {},
    pm = p.perm || {};
  const T = {
    ifng: 'IFN-\u03b3: Phagocytes and Th1 +20',
    phag10: 'Phagocytes +10',
    th1: 'Th1 +10',
    nk: `NK +${tb.nk}`,
    eos: `Eosinophil and ILC2 +${tb.eos}`,
    tcell: `T cells +${tb.tcell}`,
    bcell: `B cells +${tb.bcell}`,
    neut: `Neutrophils +${tb.neut}`,
    myel: `Myeloid cards +${tb.myel}`,
    atkred: 'Attacks cost \u22121 AP'
  };
  for (const k in T) if (tb[k]) a.push(T[k] + ' (this turn)');
  if (pm.toxin) a.push(`Next Pathogen attack +${pm.toxin}`);
  if ((pm.abred || 0) > 0) a.push(`Antibodies cost \u22121 AP (${pm.abred} turn${pm.abred > 1 ? 's' : ''})`);
  if (pm.cyto_cancer) a.push(`Cytotoxic +${pm.cyto_cancer} vs Cancer`);
  return a;
}
// round 5: checked against the engine (Guard cells, Affinity maturation +10, BSL costs, lineage colours); FR_G in i18n_fr.js follows the same order
const GLOSS = [
  ["AP", "Action points. You gain 3 on each of your first 2 turns, 4 on turns 3 and 4, 5 on turns 5 and 6, then 6 per turn; unspent AP is kept, up to 8. The second player gets +1 AP and +1 card on their first turn."],
  ["Host", "Your health bar (400). At 0 you lose."],
  ["Kills", "Destroy 4 enemy Pathogens or Diseases to win. A BSL 4 card counts as 2."],
  ["Hand limit", "10 cards. With a full hand you simply do not draw."],
  ["Immune slots", "Each board has 4 immune slots. You can place at most 2 new cells per turn (Rapid cells do not count)."],
  ["Free and paid attack", "A Pathogen/Disease attacks the Host for free at the start of its owner’s turn, and once more the moment it is played. Its paid attack costs AP, can hit the Host or an immune card, and cannot be used on the turn the card is played."],
  ["Tier 1, 2, 3", "Tier 1 cells are basic (most cost 0 AP). A Tier 2 or 3 cell is played on top of a lower-tier cell of its family, shown by the badge under its AP cost. A cell cannot evolve on the turn it arrives or evolves."],
  ["Guard", "A 1 AP action of 7 cells (Immature dendritic cell, Macrophage, Kupffer cell, Alveolar macrophage, Subcapsular sinus macrophage, Follicular dendritic cell, Multinucleated giant cell): heal your Host 10. Until your next turn, enemy attacks must hit the Guard cell first, so the Host is safe."],
  ["Open Host", "When a player has no immune cell on the board, the other player's immune cells can hit that Host directly (it glows). Pathogen and Disease attacks always can."],
  ["Inflammation", "A status: 10 damage per stack at the start of the card’s owner’s turn, for 3 turns, up to 3 stacks."],
  ["Cytotoxic", "Cells that kill infected cells (CD8, CTL, NK)."],
  ["Phagocyte", "Cells that swallow microbes (macrophages, neutrophils, monocytes)."],
  ["Antibodies and B cells", "An antibody can be attached to one of your B cells (+20 damage and +20 HP, up to 2 per cell) or to an enemy card. While you control a B cell, each antibody (not Complement) attached to an enemy deals 10 damage to it at the start of your turn."],
  ["Leader", "Each fixed deck has one Leader outside its 40 cards: the gold LEADER CELL button under your Host. Most Leaders evolve from a cell named on their card: click the button, choose Evolve, then pick that cell. The Leaders of the scientist decks are played once, when the condition on their card is met. A Leader has an aura that defines the deck; if it is destroyed it counts as a kill for your opponent and does not come back. S1P and CXCL12 send it back to its zone."],
  ["Rapid", "The cell does not count in the 2 new cells per turn (γδ T cells)."],
  ["Licence", "+20 damage and +20 HP. From the Th1 cell: for your CD8 cells and macrophages, while it is on your board. From Cross-presentation and the cDC1 Leader: for your CD8 cells, for the rest of the game, kept when the cell evolves. One licence per card."],
  ["Serial killing", "While your Th1 cell is on the board, a CD8 cell that destroys an enemy card can attack once more this turn. It pays its AP again, once per turn for each cell."],
  ["Swarm", "Neutrophil: +20 damage to a target that has Inflammation."],
  ["Complement chain", "Each Complement card already attached to a target adds +10 damage to the next one."],
  ["Grow", "+10 damage at the start of each of your turns, up to the limit written on the card."],
  ["Feedback", "+30 damage for each antibody or Complement card on the target (Plasmablast, Plasma cell)."],
  ["BSL and containment", "BSL 2 costs 1 discarded card to play, BSL 3 costs 2, BSL 4 costs 3. BSL 1 is free. A deck holds at most one BSL 4 card."],
  ["Lineage badges", "Each cell shows its lineage in the corner badge: T (blue) T cells, B (purple) B cells, M (magenta) myeloid cells, N (orange) NK and innate lymphoid cells. The card frame uses the same colour. Two colours mean two lineages (for example γδ T cells)."],
  ["Returns to hand", "HIV goes back to its owner’s hand the first time it is destroyed. The kill is still counted."],
  ["Research", "Draw 2 extra cards each turn (E. coli and Allergic rhinitis)."],
  ["Armour", "The first cell attack against the card each turn deals 20 less."],
  ["Find", "Take a card from your deck into your hand."],
  ["Recruit", "Play a cell from your deck for free."],
  ["High risk", "BSL 4 cards: the loss of the card counts as 2 knockouts."],
  ["Mulligan", "Before the first turn, replace up to 3 cards of your hand once."]
];
$('glossbody').innerHTML = GLOSS.map(([k, v]) => `<p><b>${k}</b><br>${v}</p>`).join('');
$('glossb').onclick = () => ($('gloss').style.display = 'flex');
$('glossx').onclick = () => ($('gloss').style.display = 'none');
const CARDL = Object.values(C).sort((a, b) => a.id.localeCompare(b.id, undefined, {numeric: true}));
function galRender() {
  const q = $('galq').value.toLowerCase(),
    cat = $('galc').value;
  $('galgrid').innerHTML = CARDL.filter(
    c => (!cat || c.cat === cat) && (!q || c.name.toLowerCase().includes(q) || c.id.toLowerCase() === q)
  )
    .map(
      c =>
        `<img loading="lazy" data-gal="${c.id}" src="${cardURL(c.id)}" alt="${esc(c.name)}" title="${esc(c.name)}">`
    )
    .join('');
}
$('galb').onclick = () => {
  $('gal').style.display = 'flex';
  galRender();
};
$('galx').onclick = () => ($('gal').style.display = 'none');
$('galq').oninput = galRender;
$('galc').onchange = galRender;
document.addEventListener('click', e => {
  const g = e.target.closest('[data-gal]');
  if (g) $('galview').innerHTML = '<img alt="" src="' + cardURL(g.dataset.gal) + '" style="width:100%;border-radius:12px;display:block">'; // v46: same face as the grid (lineage colours, lab rare)
});
function cloneInst(x) {
  const y = new Inst(x.c, x.owner, x.born, x.hp);
  y.att = x.att.map(a => [a[0], a[1]]);
  y.ab = (x.ab || []).slice();
  y.fl = JSON.parse(JSON.stringify(x.fl));
  return y;
}
function cloneG(g) {
  const c = Object.assign({}, g);
  c.p = g.p.map(p => {
    const q = Object.assign({}, p);
    q.deck = p.deck.slice();
    q.hand = p.hand.slice();
    q.disc = p.disc.slice();
    q.pd = p.pd.map(cloneInst);
    q.im = p.im.map(cloneInst);
    q.mods = p.mods.map(m => Object.assign({}, m));
    q.tb = Object.assign({}, p.tb);
    q.perm = Object.assign({}, p.perm);
    q.used = Object.assign({}, p.used);
    if (p.pw) q.pw = Object.assign({}, p.pw);
    return q;
  });
  c.log = g.log.slice();
  c.ev = [];
  c.names = g.names.slice();
  return c;
}
const canUndo = () => !!G && !HOT && !NET && S.turn === 0 && !S.busy && !G.over && !FXN;
function pushUndo() {
  if (canUndo()) {
    UNDO.push(cloneG(G));
    if (UNDO.length > 30) UNDO.shift();
  }
}
function doUndo() {
  if (!UNDO.length || !canUndo()) return;
  G = UNDO.pop();
  G.fx = true;
  G.ev = [];
  S.pending = null;
  S.discard = null;
  S.sel = null;
  S.modeList = null;
  S.modeCard = null;
  S.modeIdx = null;
  FXQ = Promise.resolve();
  FX.clear();
  render();
  setMsg('Action undone.');
}
['execMode', 'playPD', 'doAttack', 'pdAttack', 'pwSurge', 'pwGranzyme', 'pwAffinity', 'pwEffer'].forEach(n => {
  const f = window[n];
  window[n] = function (g, pi) {
    if (g === G && pi === ME) pushUndo();
    return f.apply(this, arguments);
  };
});
document.addEventListener('keydown', e => {
  if (
    (e.ctrlKey || e.metaKey) &&
    !e.shiftKey &&
    e.key.toLowerCase() === 'z' &&
    G &&
    $('game').style.display !== 'none'
  ) {
    e.preventDefault();
    doUndo();
  }
});
function treeRender(tok) {
  $('treetabs').innerHTML = Object.keys(LCOL)
    .map(
      t =>
        `<button class="${t === tok ? '' : 'ghost'}" data-tree="${t}" style="border:2px solid ${LCOL[t]};${t === tok ? `background:${LCOL[t]};` : ''}">${t === 'Innate lymphoid' ? 'Innate lymphoid (NK, ILC)' : t}</button>`
    )
    .join(' ');
  const cells = Object.values(C).filter(c => c.cat === 'Cell');
  const first = c => c.lin.split(';')[0].trim();
  const t1 = cells.filter(c => c.tier === 1 && c.lin.includes(tok)),
    t2 = cells.filter(c => c.tier === 2 && first(c) === tok),
    t3 = cells.filter(c => c.tier === 3 && first(c) === tok);
  const chip = c => {
    const dm = c.atks
      .filter(a => a[0] !== 'Guard' && a[2] > 0)
      .map(a => a[2])
      .join('/');
    const gd = c.atks.some(a => a[0] === 'Guard');
    const L = lineOf(c);
    return `<div class="tc" data-tv="${c.id}" style="border-color:${LCOL[tok]}" title="${esc(c.name)}"><div class="tl" style="background:${L.bg}">${L.letter}</div><img src="${artURL(c.id)}" alt=""><div class="tn">${esc(c.name.replace(/ \(.*\)/, ''))}</div><div class="tm"><span class="tap">${c.ap === 0 ? 'FREE' : c.ap + ' AP'}</span> \u2665${c.hp}${dm ? ' \u2694' + dm : ''}${gd ? ' \u25c8' : ''}${c.maxc === 1 ? ' \u2605' : ''}${c.lin.includes('CD4 T') && c.tier > 1 ? ' <i>CD4</i>' : ''}</div></div>`;
  };
  const col = (t, list, tag) =>
    `<div class="tcol"><div class="tt">${t}</div>${list.length ? list.map(chip).join('') : '<div class="tnone">none</div>'}${tag || ''}</div>`;
  const arrow = txt => `<div class="tarr"><span>\u25b6</span><small>${txt}</small></div>`;
  const n3 =
    tok === 'T cell'
      ? '<div class="tnote">CAR T cell evolves from a Tier 2 CD8 cell, αβ T cell from a Tier 2 CD4 cell.</div>'
      : tok === 'Myeloid'
        ? '<div class="tnote">Bone marrow transplant accepts any Myeloid cell (Tier 2).</div>'
        : '';
  $('treebody').innerHTML =
    `<div class="treecols">${col('Tier 1 \u00b7 basic, played without discarding', t1)}${arrow('discard a Tier 1 of the same family')}${col('Tier 2', t2)}${arrow('discard a Tier 2 of the same family')}${col('Tier 3', t3, n3)}</div>`;
}
function openTree(tok) {
  $('tree').style.display = 'flex';
  treeRender(tok || 'T cell');
  $('treeview').innerHTML = '';
}
$('treeb').onclick = () => openTree('T cell');
$('btree').onclick = () => openTree('T cell');
$('treex').onclick = () => ($('tree').style.display = 'none');
document.addEventListener('click', e => {
  const tb = e.target.closest('[data-tree]');
  if (tb) {
    treeRender(tb.dataset.tree);
    return;
  }
  const tv = e.target.closest('[data-tv]');
  if (tv) $('treeview').innerHTML = SVGS[tv.dataset.tv] || '';
});

let DL = null;
function dlRender() {
  const list = DL.list;
  $('dltitle').textContent = 'Deck list: ' + DL.name;
  const grp = {'Pathogens and Diseases': [], Cells: [], 'Antibodies and Complement': [], Molecules: []};
  for (const c of list)
    (isPD(c)
      ? grp['Pathogens and Diseases']
      : c.cat === 'Cell'
        ? grp['Cells']
        : c.cat === 'Molecule'
          ? grp['Molecules']
          : grp['Antibodies and Complement']
    ).push(c);
  const t1 = list.filter(c => c.cat === 'Cell' && c.tier === 1).length;
  $('dlsum').textContent =
    list.length +
    ' cards · ' +
    grp['Pathogens and Diseases'].length +
    ' Pathogen/Disease · ' +
    grp['Cells'].length +
    ' cells (' +
    t1 +
    ' Tier 1) · ' +
    grp['Antibodies and Complement'].length +
    ' antibodies · ' +
    grp['Molecules'].length +
    ' molecules' +
    (DL.name.startsWith('My deck: ') || LEADERKEY[DL.name] ? ' · + 1 Leader' : '');
  let h = TUTORIALS[DL.name]
    ? `<div class="dlhow"><b>How to play: ${esc(TUTORIALS[DL.name].title)}</b><p>${esc(TUTORIALS[DL.name].text)}</p></div>`
    : '';
  const lk = DL.name.startsWith('My deck: ') ? customLeader(DL.name.slice(9), list) : LEADERKEY[DL.name];
  if (lk && leadCard(lk))
    h +=
      `<div class="dlh">Leader (outside the 40 cards)</div><div class="dlr dlld" data-dll="${esc(lk)}"><b>1×</b> ${esc(lk)} <span style="color:var(--mut);font-size:12px">${leadCard(lk).from ? 'evolves from ' + leadCard(lk).from.join(' or ') : 'activation: ' + (leadCard(lk).act || '')}</span></div>`;
  for (const [k, arr] of Object.entries(grp)) {
    if (!arr.length) continue;
    const m = new Map();
    arr.forEach(c => {
      const o = m.get(c.id) || {c, n: 0};
      o.n++;
      m.set(c.id, o);
    });
    const rows = [...m.values()].sort(
      (a, b) => (a.c.tier || 0) - (b.c.tier || 0) || a.c.name.localeCompare(b.c.name)
    );
    h +=
      `<div class="dlh">${k} (${arr.length})</div>` +
      rows
        .map(
          ({c, n}) =>
            `<div class="dlr" data-dl="${c.id}"><b>${n}×</b> ${esc(c.name)} <span style="color:var(--mut);font-size:12px">${c.cat === 'Cell' ? 'Tier ' + c.tier : isPD(c) ? 'BSL ' + c.bsl + (c.trig ? ' · ' + TRIGTXT[c.trig].split(':')[0] : '') + (c.bsl > 1 ? ' · discard ' + pdNeed(c) : '') : c.ap + ' AP'}</span></div>`
        )
        .join('');
  }
  $('dlbody').innerHTML = h;
  $('dlnew').style.display = DL.name.startsWith('My deck: ') || FIXEDDECKS[DL.name] ? 'none' : '';
  if (!$('dlcard').innerHTML)
    $('dlcard').innerHTML = '<p style="color:var(--mut)">Point at a card to see it.</p>';
}
function showDeckList(name, side) {
  const fx = CFG.fixed && CFG.fixed[side];
  DL = {name, side, list: fx && fx.name === name ? fx.list.slice() : deckFor(name)};
  $('dlcard').innerHTML = '';
  dlRender();
  $('dlist').style.display = 'flex';
}
document.addEventListener('click', e => {
  const v = e.target.closest('[data-vdeck]');
  if (v) {
    e.preventDefault();
    e.stopPropagation();
    showDeckList(v.dataset.vdeck, v.dataset.side);
    return;
  }
  const rl = e.target.closest('[data-dll]');
  if (rl && DL) {
    $('dlcard').innerHTML = '<img alt="" style="width:100%;border-radius:10px" src="' + leaderURL(rl.dataset.dll) + '">';
    return;
  }
  const r = e.target.closest('[data-dl]');
  if (r && DL) {
    $('dlcard').innerHTML = SVGS[r.dataset.dl] || '';
    return;
  }
  if (e.target.id === 'dlclose' || e.target.id === 'dlist') {
    $('dlist').style.display = 'none';
    return;
  }
  if (e.target.id === 'dlnew' && DL) {
    DL.list = deckFor(DL.name);
    $('dlcard').innerHTML = '';
    dlRender();
    return;
  }
  if (e.target.id === 'dlplay' && DL) {
    CFG.fixed = CFG.fixed || {};
    CFG.fixed[DL.side] = {name: DL.name, list: DL.list.slice()};
    if (DL.side === 'youdeck') CFG.you = DL.name;
    else CFG.ai = DL.name;
    $('dlist').style.display = 'none';
    buildMenu();
  }
});
document.addEventListener('mouseover', e => {
  const r = e.target.closest('[data-dl]');
  if (r && DL && $('dlist').style.display === 'flex') $('dlcard').innerHTML = SVGS[r.dataset.dl] || '';
});

document.addEventListener('mouseover', e => {
  const m = e.target.closest('#mullhand [data-mull]');
  if (m && MULL) {
    const c = G.p[MULL.pi].hand[+m.dataset.mull];
    if (c) $('mullprev').innerHTML = SVGS[c.id] || '';
  }
});

// ---------------------------------------------------------------- v21 design: stage scaling, menu button, how to play, speed and sound
// ---------------------------------------------------------------- v22: damage breakdown, stage scaling, speed, sound
function totalFnFor() {
  const P = S.pending;
  if (!P) return null;
  if (P.kind === 'atk') return t => atkDmg(G, ME, P.x, t, P.ai);
  if (P.kind === 'pdatk')
    return t => calc(G, ME, t, P.x.c.atks[1][2] + fuelBonus(G, ME, P.x) + plasM(P.x, t), P.x.c.tags, 'Pathogen');
  if (P.kind === 'mode' && P.mode.pv) return t => P.mode.pv(t) || 0;
  return null;
}
function breakdownHTML(t) {
  const f = totalFnFor();
  if (!f) return '';
  const at = t.att;
  let tot, noAtt;
  try {
    tot = f(t);
    t.att = [];
    noAtt = f(t);
  } finally {
    t.att = at;
  }
  const att = tot - noAtt,
    L = [['Base and bonuses', tot - att]];
  if (att) L.push(['Attached cards', att]);
  return (
    L.map(([k, v], i) => `<div><span>${k}</span><b>${i && v > 0 ? '+' : ''}${v}</b></div>`).join('') +
    `<div class="tot"><span>Damage</span><b>${tot}</b></div>`
  );
}
document.addEventListener('mouseover', e => {
  const s = e.target.closest('#zones .slot.valid');
  const tip = $('tip');
  if (!s || !S.pending || FXN) {
    tip.style.display = 'none';
    return;
  }
  const x = (S.reg || {})[s.dataset.inst];
  if (!x) {
    tip.style.display = 'none';
    return;
  }
  const h = breakdownHTML(x);
  if (!h) {
    tip.style.display = 'none';
    return;
  }
  tip.innerHTML = h;
  tip.style.display = 'block';
});
document.addEventListener('mousemove', e => {
  const tip = $('tip');
  if (tip.style.display === 'block') {
    tip.style.left = Math.min(e.clientX + 16, innerWidth - 200) + 'px';
    tip.style.top = e.clientY + 16 + 'px';
  }
});
const PREFS = (() => {
  try {
    return JSON.parse(localStorage.getItem('tcg_prefs_v1') || '{}');
  } catch (e) {
    return {};
  }
})();
function savePrefs() {
  try {
    localStorage.setItem('tcg_prefs_v1', JSON.stringify(PREFS));
  } catch (e) {}
}
function fitAll() {
  if (typeof phoneFit === 'function' && phoneFit()) return;
  const s = Math.min(innerWidth / 1440, innerHeight / 900),
    tr =
      'translate(' +
      (innerWidth - 1440 * s) / 2 +
      'px,' +
      (innerHeight - 900 * s) / 2 +
      'px) scale(' +
      s +
      ')';
  $('hstage').style.transform = tr;
  $('stage').style.transform = tr;
}
addEventListener('resize', fitAll);
fitAll();
FX.init({stage: $('stage'), layer: $('fx')});
let SPD = PREFS.speed || 'normal',
  SND = !!PREFS.sound;
function setSpeed(v) {
  SPD = v;
  PREFS.speed = v;
  savePrefs();
  FX.setSpeed(v);
  $('spdb').textContent = 'Animations: ' + v;
  document
    .querySelectorAll('#spdseg button')
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === v)));
}
function setSnd(on) {
  SND = on;
  PREFS.sound = on;
  savePrefs();
  FX.setSound(on);
  $('sndb').textContent = on ? 'Sound on' : 'Sound off';
  const a = $('snd-on'),
    b = $('snd-off');
  if (a) {
    a.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-pressed', String(!on));
  }
}
/* v56: menu button sounds (only when Sound is on; not on the battle board) */
document.addEventListener(
  'click',
  function (ev) {
    if (!SND || !ev.target.closest) return;
    var b = ev.target.closest('button,[role="button"],a.btn-primary,a.btn-outline');
    if (!b || b.disabled || b.closest('#stage')) return;
    var t = (b.getAttribute('aria-label') || b.textContent || '').trim(),
      n = 'ui_click';
    if (b.matches('.btn-primary,.go,.rn-go,.dgo,.b.pri')) n = 'ui_confirm';
    else if (/^(←|‹|<|back\b|close\b|cancel\b|×|✕|✖)/i.test(t) || /back|close/i.test(b.className)) n = 'ui_back';
    FX.ui(n);
  },
  true
);
['touchend', 'click'].forEach(k => document.addEventListener(k, () => FX.wake(), {capture: true, passive: true}));
if (matchMedia('(prefers-reduced-motion:reduce)').matches) FX.setReduced(true);
document.documentElement.dataset.art = 'dark';
$('spdb').onclick = () => {
  const o = ['normal', 'fast', 'off'];
  setSpeed(o[(o.indexOf(SPD) + 1) % 3]);
};
$('sndb').onclick = () => sndAll(!SND);
document.addEventListener('click', e => {
  const sp = e.target.closest('#spdseg [data-s]');
  if (sp) {
    setSpeed(sp.dataset.s);
    return;
  }
  if (e.target.id === 'snd-on') {
    sndAll(true);
    return;
  }
  if (e.target.id === 'snd-off') {
    sndAll(false);
    return;
  }
});
setSpeed(SPD);
setSnd(SND);
$('howtob').onclick = () => {
  $('howto').style.display = 'flex';
};
$('rulesb').onclick = $('howtob').onclick;
$('howtox').onclick = () => {
  $('howto').style.display = 'none';
};
$('galb2').onclick = () => $('galb').click();
$('treeb2').onclick = () => $('treeb').click();
$('menubtn').onclick = () => {
  if (G && !G.over && !confirm('Leave this game and go back to the menu?')) return;
  toMenu();
};
$('lastact').onclick = () => {
  const lg = $('log');
  if (lg) lg.animate([{boxShadow: '0 0 0 3px #FF6B57'}, {boxShadow: '0 0 0 0 transparent'}], {duration: 900});
};
document.addEventListener('visibilitychange', () => {});
// v46: tilt inspection. The card turns toward the pointer and a light spot follows it (Z zoom, Collection, campaign card view).
function tiltHtml(src) {
  return '<div class="ztilt"><img alt="" src="' + src + '"><i class="zgl"></i></div>';
}
function bindTilt(z) {
  const tc = z.querySelector('.ztilt');
  if (!tc) return;
  const mv = ev => {
    const r = tc.getBoundingClientRect(),
      x = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)),
      y = Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
    tc.classList.add('on');
    tc.style.setProperty('--ry', (x - 0.5) * 28 + 'deg');
    tc.style.setProperty('--rx', (0.5 - y) * 22 + 'deg');
    tc.style.setProperty('--mx', x);
    tc.style.setProperty('--my', y);
  };
  z.addEventListener('pointermove', mv);
  z.addEventListener('pointerdown', mv);
  z.addEventListener('pointerleave', () => {
    tc.classList.remove('on');
    ['--rx', '--ry'].forEach(k => tc.style.setProperty(k, '0deg'));
  });
}
(function () {
  const st = $('stage');
  let z = null;
  function closeZ() {
    if (z) {
      z.remove();
      z = null;
    }
  }
  function openZ(src) {
    if (!src || !st) return;
    closeZ();
    z = document.createElement('div');
    z.className = 'zoomc';
    z.innerHTML = tiltHtml(src) + '<span>Move the mouse (or your finger) over the card to tilt it. Click or press Esc to close</span>';
    z.onclick = closeZ;
    st.appendChild(z);
    bindTilt(z);
  }
  $('inspect').addEventListener('click', e => {
    if (e.target.closest('img') && INS.id) openZ(cardURL(INS.id));
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeZ();
    else if (
      (e.key === 'z' || e.key === 'Z') &&
      !e.ctrlKey &&
      !e.metaKey &&
      INS.id &&
      !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') &&
      $('game').style.display !== 'none'
    ) {
      z ? closeZ() : openZ(cardURL(INS.id));
    }
  });
})();

// v49: "Quit game" in the main menu. A web page cannot always close itself, so it tries, then shows a goodbye screen.
$('quitb').onclick = () => {
  if (typeof statsUnfinished === 'function') statsUnfinished(true);
  try {
    window.close();
  } catch (e) {}
  setTimeout(() => {
    let q = document.getElementById('quitscr');
    if (q) q.remove();
    q = document.createElement('div');
    q.id = 'quitscr';
    q.innerHTML = '<div><h2>Thanks for playing!</h2><p>You can close this tab now.</p><button class="btn-primary" id="quitback">Back to the game</button></div>';
    document.body.appendChild(q);
    q.querySelector('#quitback').onclick = () => q.remove();
  }, 250);
};

/* DECK BUILDER UI (v48z26), shared by Quick duel (builder.js) and the campaign (campaign.js openBuilder24).
   Three layouts, from the Deck building lab demo:
     A  collection + deck panel  (everyday builder, both modes)
     B  deck mat                 (campaign only: every slot of the mission's deck on screen)
     C  guided                   (opened by "New deck"; Leader, evolution line, Pathogens/Diseases by Trigger, support, check)
   The caller passes an adapter `ad` with the rules of its mode; this file only draws and edits the counts.
   ad = {mode:'qd'|'camp', fr, eyebrow, title, layouts:['A','C'], layout, counts, name|null, pool:[cards], limit,
         max(c), why(c,cnt), lock(c), rules(cnt)->[[ok,text,value]], need(cnt)->{pd,im}, pdSlots(cnt),
         leader(cnt)->{name,choices,fixed,note}|null, setLeader(n), leaderPick()->[names] (guided step 1),
         side(cnt)->html, buttons(cnt,valid)->html, click(e,api)->true if handled, close()} */
const DUI_LAY = 'immtcg_dui_layout';
function duiLin(c) {
  if (c && c.name === 'Follicular dendritic cell') return 'BM'; // v79: it helps B cells and was shown nowhere
  const s = (c && c.lin) || '',
    t = /T cell/.test(s),
    n = /Innate/.test(s);
  return t && n ? 'TN' : t ? 'T' : n ? 'N' : /B cell/.test(s) ? 'B' : /Myeloid/.test(s) ? 'M' : '';
}
const DUI_LC = {BM: '#D6336C', T: '#1F78C8', B: '#7E57C2', M: '#D6336C', N: '#F08C00', TN: '#3D82B8', '': '#8A92A6'};
const duiPD = c => c.cat === 'Pathogen' || c.cat === 'Disease';
const duiKind = c => (duiPD(c) ? 'pd' : c.cat === 'Cell' ? 'cell' : c.cat === 'Molecule' ? 'mol' : 'ab');
function duiStats(cnt) {
  const s = {tot: 0, pd: 0, im: 0, b4: 0, cell: 0, ab: 0, mol: 0, t: [0, 0, 0, 0], lin: {T: 0, B: 0, M: 0, N: 0, TN: 0, BM: 0, '': 0}, trig: {}, tc: {exh: 0, flare: 0, shield: 0}};
  for (const [n, k] of Object.entries(cnt)) {
    const c = C[n];
    if (!c) continue;
    s.tot += k;
    const kd = duiKind(c);
    if (kd === 'pd') {
      s.pd += k;
      if (c.bsl === 4) s.b4 += k;
      if (c.trig && typeof trigDisease === 'function' && trigDisease(c)) s.trig[c.trig] = (s.trig[c.trig] || 0) + k;
    } else s.im += k;
    if (kd === 'cell') {
      s.cell += k;
      s.t[Math.min(c.tier, 3)] += k;
      s.lin[duiLin(c)] += k;
      if (typeof TRIGDEF !== 'undefined') for (const t in TRIGDEF) if (TRIGDEF[t].f(c)) s.tc[t] += k;
    }
    if (kd === 'ab') s.ab += k;
    if (kd === 'mol') s.mol += k;
  }
  return s;
}
function openDeckUI(ad) {
  const fr = !!ad.fr,
    T = (a, b) => (fr ? b : a);
  let lay = ad.layout || 'A';
  if (!ad.layouts.includes(lay)) lay = ad.layouts[0];
  const cnt = ad.counts;
  const st = {f: {k: 'all', lin: 'all', tier: 'all', q: '', own: false}, step: 0, toast: null, why: null, undo: [], prev: null};
  const TRN = {exh: T('Exhaustion', 'Épuisement'), flare: T('Flare', 'Embrasement'), shield: T('Shield', 'Bouclier')};
  const TRNEED = {exh: T('2 CD8 cells on your board', '2 cellules CD8 sur votre plateau'), flare: T('3 macrophage-type cells on your board', '3 cellules de type macrophage sur votre plateau'), shield: T('3 B cells on your board', '3 cellules B sur votre plateau')};
  const TRFX = {exh: T('the paid attack stuns the cell it hits', 'l’attaque payante étourdit la cellule touchée'), flare: T('+20 on the paid attack', '+20 à l’attaque payante'), shield: T('your Host takes 10 less from each attack', 'votre Hôte subit 10 de moins par attaque')};
  // in the deck, a Trigger can switch on when the deck holds about twice the cells it needs on the board
  const trigOk = (s, t) => s.tc[t] >= (TRIGDEF[t] ? TRIGDEF[t].n * 2 : 4);
  const LN = {T: T('T cell', 'Cellule T'), B: T('B cell', 'Cellule B'), M: T('Myeloid', 'Myéloïde'), N: T('Innate lymphoid', 'Lymphoïde innée'), TN: T('T + innate', 'T + innée')};
  const short = n => n.replace(/ \(.*\)$/, ''),
    SEP = T(': ', ' : ');
  const o = document.createElement('div');
  o.className = 'c24brief c24bld duiov';
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-modal', 'true');
  const lockSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  // ------------------------------------------------------------ edits
  const push = () => {
    st.undo.push(JSON.stringify(cnt));
    if (st.undo.length > 60) st.undo.shift();
  };
  const setCnt = obj => {
    for (const k of Object.keys(cnt)) delete cnt[k];
    Object.assign(cnt, obj);
  };
  function add(n) {
    const c = C[n];
    if (!c) return;
    const w = ad.why(c, cnt);
    if (w) {
      st.why = [n, w];
      draw(1);
      return;
    }
    push();
    cnt[n] = (cnt[n] || 0) + 1;
    st.why = null;
    st.toast = null;
    draw(1);
  }
  function sub(n) {
    if (!cnt[n]) return;
    push();
    if (!--cnt[n]) delete cnt[n];
    st.why = null;
    st.toast = null;
    draw(1);
  }
  function undo() {
    if (!st.undo.length) return;
    setCnt(JSON.parse(st.undo.pop()));
    st.toast = null;
    draw(1);
  }
  function clear() {
    push();
    setCnt({});
    st.toast = null;
    draw(1);
  }
  // explained Smart complete: fills the open slots with legal cards and says why it chose each group
  function smart() {
    push();
    const added = {},
      why = {};
    let seed = 1 + (Object.keys(cnt).length * 7919) % 2147483646;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let g = 0; g < 400; g++) {
      const w = ad.need(cnt);
      if (w.pd <= 0 && w.im <= 0) break;
      const s = duiStats(cnt),
        main = Object.entries(s.lin).filter(([l]) => l && l !== 'TN').sort((a, b) => b[1] - a[1])[0],
        ml = main && main[1] ? main[0] : '';
      const cand = ad.pool.filter(c => !c.leader && !ad.lock(c) && !ad.why(c, cnt) && (duiPD(c) ? w.pd > 0 : w.im > 0));
      if (!cand.length) break;
      const inDeck = Object.keys(cnt).map(n => C[n]).filter(Boolean);
      const L = ad.leader ? ad.leader(cnt) : null;
      let best = null,
        bv = -1,
        br = '';
      for (const c of cand) {
        let v = 1,
          r = T('Fills an open slot', 'Remplit une place libre');
        const kd = duiKind(c),
          l = duiLin(c);
        if (kd === 'cell') {
          v = c.tier === 1 ? 3 : c.tier === 2 ? 2 : 0.6;
          if (ml && l.includes(ml)) {
            v += 3;
            r = T('Same lineage as your main line', 'Même lignée que votre ligne principale') + ' (' + LN[ml] + ')';
          }
          if (inDeck.some(x => x.cat === 'Cell' && x.tier === c.tier + 1 && evOk(x, c)) && !inDeck.some(x => x.cat === 'Cell' && x.tier === c.tier && inDeck.some(y => y.tier === c.tier + 1 && evOk(y, x)))) {
            v += 3;
            r = T('Base for your higher-tier cells', 'Base pour vos cellules de palier supérieur');
          }
          if (c.tier >= 2 && !inDeck.some(x => x.cat === 'Cell' && x.tier === c.tier - 1 && evOk(c, x))) v -= 1.5;
          if (L && L.name && leadCard(L.name) && (leadCard(L.name).from || []).includes(c.name) && !(cnt[c.name] > 1)) {
            v += 2;
            r = T('Your Leader evolves from it', 'Votre Leader évolue à partir d’elle');
          }
        } else if (kd === 'pd') {
          v = 1.2 + (c.bsl <= 2 ? 0.5 : 0);
          if (c.trig && trigOk(s, c.trig)) {
            v += 3;
            r = TRN[c.trig] + T(' Trigger works with your cells', ' : le Déclencheur marche avec vos cellules');
          }
        } else if (kd === 'ab') {
          v = ml === 'B' ? 2.5 : 0.6;
          if (ml === 'B') r = T('Antibodies boost your B cells', 'Les anticorps renforcent vos cellules B');
        } else v = 0.9;
        v *= 0.6 + rnd() * 0.8;
        if (v > bv) (bv = v), (best = c), (br = r);
      }
      cnt[best.name] = (cnt[best.name] || 0) + 1;
      added[best.name] = 1;
      (why[br] = why[br] || []).includes(short(best.name)) || why[br].push(short(best.name));
    }
    const n = Object.keys(added).length;
    st.toast = n
      ? {ok: 1, t: T('Smart complete filled the deck. Why:', 'Compléter a rempli le deck. Pourquoi :'), l: Object.entries(why).map(([r, a]) => r + SEP + a.slice(0, 4).join(', ') + (a.length > 4 ? ' +' + (a.length - 4) : ''))}
      : {ok: 0, t: T('Nothing to add: the deck is full or no card fits.', 'Rien à ajouter : le deck est plein ou aucune carte ne convient.'), l: []};
    draw(1);
  }
  // ------------------------------------------------------------ checks (rules from the adapter + advice)
  function checks() {
    const L = ad.rules(cnt).map(r => ['y', r[0], r[1], r[2]]),
      s = duiStats(cnt),
      inDeck = Object.keys(cnt).map(n => C[n]).filter(Boolean);
    const orphan = inDeck.filter(c => c.cat === 'Cell' && c.tier >= 2 && !c.leader && !inDeck.some(x => x.cat === 'Cell' && x.tier === c.tier - 1 && evOk(c, x)));
    L.push(['t', !orphan.length, orphan.length ? T('No lower-tier base for: ', 'Pas de base de palier inférieur pour : ') + orphan.slice(0, 2).map(c => short(c.name)).join(', ') + (orphan.length > 2 ? '…' : '') : T('Every Tier 2 or 3 cell can evolve from a cell of the deck', 'Chaque cellule de palier 2 ou 3 peut évoluer depuis une cellule du deck'), '']);
    for (const t of ['exh', 'flare', 'shield']) if (s.trig[t]) L.push(['t', trigOk(s, t), TRN[t] + T(' needs ', ' demande ') + TRNEED[t], String(s.tc[t])]);
    const ld = ad.leader ? ad.leader(cnt) : null;
    if (ld) L.push(['t', !!ld.name, ld.name ? 'Leader' + SEP + ld.name : ld.note || T('No Leader yet', 'Pas encore de Leader'), '']);
    return L;
  }
  const valid = () => ad.rules(cnt).every(r => r[0]);
  // ------------------------------------------------------------ pieces
  function tile(c) {
    const k = cnt[c.name] || 0,
      lk = ad.lock(c),
      w = ad.why(c, cnt),
      mx = Math.min(4, Math.max(ad.max(c), k, 1));
    let p = '';
    for (let i = 0; i < mx; i++) p += '<i class="' + (i < k ? 'f' : '') + '"></i>';
    const big = ad.max(c) >= 99;
    return (
      '<div class="dui-t' + (k ? ' din' : '') + (lk ? ' dlk' : w && !k ? ' doff' : '') + '" data-id="' + c.id + '"><button class="dui-tb" data-add="' + esc(c.name) + '" title="' + esc(lk || c.name) + '"><img alt="' + esc(c.name) + '" loading="lazy" src="' + cardURL(c.id) + '"></button>' +
      (lk ? '<span class="dui-lk">' + lockSvg + esc(lk) + '</span>' : '') +
      (st.why && st.why[0] === c.name && !lk ? '<span class="dui-why">' + esc(st.why[1]) + '</span>' : '') +
      '<button class="dui-zb" data-zoom="' + c.id + '" aria-label="' + T('Look at ', 'Voir ') + esc(c.name) + '">⤢</button>' +
      (lk ? '' : '<span class="dui-pips">' + (big && k > 3 ? '<b>' + k + '</b>' : p) + '</span>') +
      '</div>'
    );
  }
  function filtered() {
    const f = st.f,
      q = f.q.toLowerCase();
    const rk = c => (ad.lock(c) ? 1 : 0);
    return ad.pool
      .filter(c => {
        const kd = duiKind(c);
        if (f.k !== 'all' && kd !== f.k) return false;
        if (f.lin !== 'all' && !(kd === 'cell' && duiLin(c).includes(f.lin))) return false;
        if (f.tier !== 'all' && !(kd === 'cell' && String(Math.min(c.tier, 3)) === f.tier)) return false;
        if (f.own && ad.lock(c)) return false;
        return !q || c.name.toLowerCase().includes(q) || (c.fx || '').toLowerCase().includes(q) || (c.atks || []).some(a => String(a[0]).toLowerCase().includes(q));
      })
      .map((c, i) => [c, i])
      .sort((a, b) => rk(a[0]) - rk(b[0]) || a[1] - b[1])
      .map(x => x[0]);
  }
  function filters(noKind) {
    const f = st.f,
      ch = (g, v, l, dot) => '<button class="dui-chip" data-f="' + g + '" data-v="' + v + '" aria-pressed="' + (f[g] === v) + '">' + (dot ? '<i style="background:' + dot + '"></i>' : '') + l + '</button>';
    return (
      '<div class="dui-filt"><input type="search" data-q placeholder="' + T('Search a name or an effect', 'Chercher un nom ou un effet') + '" value="' + esc(f.q) + '">' +
      (noKind ? '' : ch('k', 'all', T('All', 'Toutes')) + ch('k', 'cell', T('Cells', 'Cellules')) + ch('k', 'ab', T('Antibodies', 'Anticorps')) + ch('k', 'mol', T('Molecules', 'Molécules')) + ch('k', 'pd', T('Pathogens · Diseases', 'Pathogènes · Maladies'), '#FF6B57')) +
      (f.k === 'all' || f.k === 'cell'
        ? '<span class="dui-gap"></span>' + ch('lin', 'all', T('Any lineage', 'Toute lignée')) + ch('lin', 'T', 'T', DUI_LC.T) + ch('lin', 'B', 'B', DUI_LC.B) + ch('lin', 'M', T('Myeloid', 'Myéloïde'), DUI_LC.M) + ch('lin', 'N', T('Innate', 'Innée'), DUI_LC.N) +
          '<span class="dui-gap"></span>' + ch('tier', 'all', T('All tiers', 'Tous paliers')) + ch('tier', '1', 'Tier 1') + ch('tier', '2', 'Tier 2') + ch('tier', '3', 'Tier 3')
        : '') +
      ('<span class="dui-gap"></span><button class="dui-chip" data-own aria-pressed="' + f.own + '">' + T('Unlocked only', 'Débloquées seulement') + '</button>') +
      '</div>'
    );
  }
  function curve(s) {
    const b = [['T1', s.t[1], '#5AA9E6'], ['T2', s.t[2], '#1F78C8'], ['T3', s.t[3], '#C9A43A'], ['Ab', s.ab, '#E9C46A'], ['Mol', s.mol, '#9FB3D8'], ['P/D', s.pd, '#FF6B57']],
      mx = Math.max(8, ...b.map(x => x[1]));
    return '<div class="dui-curve" title="' + T('Deck shape', 'Forme du deck') + '">' + b.map(([l, v, c]) => '<div><b>' + v + '</b><i style="height:' + Math.round((v / mx) * 54) + 'px;background:' + c + '"></i><small>' + l + '</small></div>').join('') + '</div>';
  }
  function comp(s, legend) {
    const tot = Math.max(1, s.tot),
      seg = [
        [s.lin.T + s.lin.TN, DUI_LC.T, T('T cells', 'Cellules T')],
        [s.lin.B + s.lin.BM, DUI_LC.B, T('B cells', 'Cellules B')],
        [s.lin.M, DUI_LC.M, T('Myeloid', 'Myéloïdes')],
        [s.lin.N, DUI_LC.N, T('Innate', 'Innées')],
        [s.lin[''], '#8A92A6', T('Other cells', 'Autres cellules')],
        [s.ab, '#E9C46A', T('Antibodies', 'Anticorps')],
        [s.mol, '#9FB3D8', T('Molecules', 'Molécules')],
        [s.pd, '#FF6B57', T('Pathogen / Disease', 'Pathogène / Maladie')]
      ].filter(x => x[0]);
    return '<div class="dui-comp">' + seg.map(x => '<i style="width:' + (x[0] / tot) * 100 + '%;background:' + x[1] + '" title="' + x[2] + ' ' + x[0] + '"></i>').join('') + '</div>' + (legend ? '<div class="dui-leg">' + seg.map(x => '<span><i style="background:' + x[1] + '"></i>' + x[2] + ' ' + x[0] + '</span>').join('') + '</div>' : '');
  }
  function checklist() {
    return '<ul class="dui-checks">' + checks().map(([lv, ok, t, v]) => '<li class="' + (lv === 'y' ? (ok ? 'ky' : 'kn') : 'kt') + '"><span class="ic">' + (lv === 'y' ? (ok ? '✓' : '!') : ok ? '✓' : 'i') + '</span><span>' + esc(t) + '</span><em>' + esc(v) + '</em></li>').join('') + '</ul>';
  }
  function rows() {
    const G = [
      [T('Pathogens & Diseases', 'Pathogènes et maladies'), c => duiPD(c)],
      [T('Tier 1 cells', 'Cellules de tier 1'), c => c.cat === 'Cell' && c.tier === 1],
      [T('Tier 2 cells', 'Cellules de tier 2'), c => c.cat === 'Cell' && c.tier === 2],
      [T('Tier 3 cells', 'Cellules de tier 3'), c => c.cat === 'Cell' && c.tier >= 3],
      [T('Antibodies & complement', 'Anticorps et complément'), c => duiKind(c) === 'ab'],
      [T('Molecules', 'Molécules'), c => duiKind(c) === 'mol']
    ];
    const all = Object.keys(cnt).map(n => C[n]).filter(Boolean).sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));
    let h = '';
    for (const [t, fn] of G) {
      const it = all.filter(fn);
      if (!it.length) continue;
      h +=
        '<div class="dui-rg"><span>' + t + '</span><span>' + it.reduce((a, c) => a + cnt[c.name], 0) + '</span></div>' +
        it.map(c => {
          const col = duiPD(c) ? '#FF6B57' : duiKind(c) === 'cell' ? DUI_LC[duiLin(c)] : duiKind(c) === 'ab' ? '#E9C46A' : '#9FB3D8';
          return '<div class="dui-row" data-id="' + c.id + '"><i style="background:' + col + '"></i><span class="nm" style="background-image:url(&quot;' + artURL(c.id) + '&quot;)"><span>' + esc(short(c.name)) + '</span></span><span class="ct"><button class="dui-mini" data-sub="' + esc(c.name) + '" aria-label="−">−</button><b>' + cnt[c.name] + '</b><button class="dui-mini" data-add="' + esc(c.name) + '" aria-label="+"' + (ad.why(c, cnt) ? ' disabled' : '') + '>+</button></span></div>';
        }).join('');
    }
    return h || '<p class="dui-dim">' + T('Empty. Pick cards in the collection, or use Smart complete.', 'Vide. Choisissez des cartes dans la collection, ou utilisez Compléter.') + '</p>';
  }
  function leaderBox() {
    const L = ad.leader ? ad.leader(cnt) : null;
    if (!L) return '';
    const im = L.name ? '<img alt="" src="' + leaderURL(L.name) + '">' : '<span class="dph"></span>';
    return (
      '<div class="dui-ldr"' + (L.name && leadCard(L.name) ? ' data-id="' + leadCard(L.name).id + '"' : '') + '>' + im + '<div><small>' + T('LEADER · OUTSIDE THE DECK', 'LEADER · HORS DU DECK') + '</small>' +
      (!L.fixed && L.choices && L.choices.length
        ? '<select data-leader>' + L.choices.map(([v, lab]) => '<option value="' + esc(v) + '"' + (v === L.sel ? ' selected' : '') + '>' + esc(lab) + '</option>').join('') + '</select>'
        : '<b>' + esc(L.name || '') + '</b>') +
      '<div class="dui-dim">' + esc(L.note || '') + '</div></div></div>'
    );
  }
  function toast() {
    const t = st.toast;
    return t ? '<div class="dui-toast' + (t.ok ? '' : ' dwarn') + '"><b>' + esc(t.t) + '</b>' + (t.l.length ? '<ul>' + t.l.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') + '</div>' : '';
  }
  function tools() {
    return '<div class="dui-btns"><button class="dui-btn dsm" data-smart>' + T('Smart complete', 'Compléter') + '</button><button class="dui-btn dsm" data-undo' + (st.undo.length ? '' : ' disabled') + '>' + T('Undo', 'Annuler') + '</button><button class="dui-btn dsm" data-clear>' + T('Clear', 'Vider') + '</button></div>';
  }
  const limTxt = () => ad.limit;
  const nameBox = () => (ad.name != null ? '<input class="dui-name" data-name value="' + esc(ad.name) + '" placeholder="' + T('Deck name', 'Nom du deck') + '">' : '');
  function sideBlock() {
    const s = duiStats(cnt);
    return nameBox() + leaderBox() + '<div class="dui-big"><b>' + s.tot + '</b><span>/ ' + limTxt() + ' ' + T('cards', 'cartes') + '</span></div>' + curve(s) + comp(s, true) + tools() + toast() + '<div class="dui-rows" data-keep="rows">' + rows() + '</div>' + checklist() + '<div class="dui-act">' + ad.buttons(cnt, valid()) + '</div>' + (ad.side ? ad.side(cnt) : '');
  }
  // ------------------------------------------------------------ layouts
  function layA() {
    const L = filtered();
    return '<div class="dui-A"><div class="dui-coll">' + filters() + '<div class="dui-grid" data-keep="grid">' + (L.length ? L.map(tile).join('') : '<p class="dui-dim">' + T('No card matches these filters.', 'Aucune carte ne correspond.') + '</p>') + '</div></div><aside class="dui-side" data-keep="side">' + sideBlock() + '</aside></div>';
  }
  function layB() {
    const s = duiStats(cnt),
      n = ad.limit,
      npd = ad.pdSlots(cnt),
      nim = Math.max(0, n - npd);
    const list = [];
    for (const c of ad.pool) for (let i = 0; i < (cnt[c.name] || 0); i++) list.push(c);
    const pd = list.filter(duiPD),
      im = list.filter(c => !duiPD(c));
    const slot = (c, p) => (c ? '<button class="dui-slot dfull' + (p ? ' dpd' : '') + '" data-sub="' + esc(c.name) + '" data-id="' + c.id + '" title="' + esc(c.name) + T(' (click to remove)', ' (cliquez pour retirer)') + '"><img alt="" loading="lazy" src="' + cardURL(c.id) + '"><span class="x">−</span></button>' : '<span class="dui-slot' + (p ? ' dpd' : '') + '"></span>');
    let ps = '',
      is = '';
    for (let i = 0; i < Math.max(npd, pd.length); i++) ps += slot(pd[i], 1);
    for (let i = 0; i < Math.max(nim, im.length); i++) is += slot(im[i]);
    const L = filtered();
    const sh = [
      [T('Tier 1 cells', 'Cellules de tier 1'), c => c.cat === 'Cell' && c.tier === 1],
      [T('Tier 2 and 3 cells', 'Cellules de tier 2 et 3'), c => c.cat === 'Cell' && c.tier >= 2],
      [T('Antibodies & complement', 'Anticorps et complément'), c => duiKind(c) === 'ab'],
      [T('Molecules', 'Molécules'), c => duiKind(c) === 'mol'],
      [T('Pathogens & Diseases', 'Pathogènes et maladies'), duiPD]
    ];
    const cols = Math.min(16, Math.max(8, Math.ceil(nim / 2)));
    return (
      '<div class="dui-B"><div class="dui-mat"><div class="dui-zone"><h4>' + T('Pathogen / Disease', 'Pathogène / Maladie') + ' <em>' + s.pd + ' / ' + npd + (ad.mode === 'camp' ? '+' : '') + '</em></h4><div class="dui-slots dpd" style="--n:' + cols + '">' + ps + '</div></div>' +
      '<div class="dui-zone"><h4>' + T('Immune cards', 'Cartes immunitaires') + ' <em>' + s.im + ' / ' + nim + '</em></h4><div class="dui-slots" style="--n:' + cols + '">' + is + '</div></div>' +
      '<div class="dui-matf"><span class="dui-mc">' + comp(s) + '</span>' + tools() + '<span class="dui-act">' + ad.buttons(cnt, valid()) + '</span></div>' + toast() + '</div>' +
      filters() + '<div class="dui-shelves" data-keep="shelves">' +
      sh.map(([t, fn], i) => {
        const it = L.filter(fn);
        return it.length ? '<div class="dui-shelf"><h4>' + t + ' <small>' + it.length + '</small></h4><div class="dui-scr" data-keep="sh' + i + '">' + it.map(tile).join('') + '</div></div>' : '';
      }).join('') +
      '</div></div>'
    );
  }
  const GS = [
    [T('Leader', 'Leader'), T('The card your deck is built around', 'La carte autour de laquelle se construit le deck')],
    [T('Evolution line', 'Ligne d’évolution'), T('Tier 1 cells, then the cells they become', 'Les cellules de palier 1, puis celles qu’elles deviennent')],
    [T('Pathogens & Diseases', 'Pathogènes et maladies'), T('Pick those that help your plan', 'Choisissez ceux qui servent votre plan')],
    [T('Support cards', 'Cartes de soutien'), T('Antibodies and molecules', 'Anticorps et molécules')],
    [T('Check and save', 'Vérifier et enregistrer'), T('Fix what is red', 'Corrigez ce qui est rouge')]
  ];
  function layC() {
    const s = duiStats(cnt),
      Ld = ad.leader ? ad.leader(cnt) : null,
      i = st.step;
    const need = ad.need(cnt);
    const done = [!!(Ld && Ld.name), s.cell >= Math.round(ad.limit * 0.35), need.pd <= 0, s.ab + s.mol >= Math.round(ad.limit * 0.1), valid()];
    let m = '';
    if (i === 0) {
      const pick = ad.leaderPick ? ad.leaderPick() : [];
      m =
        '<h3>' + T('Choose a Leader', 'Choisissez un Leader') + '</h3><p>' +
        T('The Leader gives the deck its plan. Picking one adds the cell it evolves from, and the next step shows that lineage.', 'Le Leader donne son plan au deck. En choisir un ajoute la cellule dont il évolue, et l’étape suivante montre cette lignée.') + '</p>' +
        (pick.length
          ? '<div class="dui-lgrid">' + pick.map(n => {
              const lc = leadCard(n);
              return '<button class="dui-lc" data-id="' + leadCard(n).id + '" data-lead="' + esc(n) + '" aria-pressed="' + (Ld && Ld.name === n) + '"><img alt="" loading="lazy" src="' + leaderURL(n) + '"><b>' + esc(n) + '</b><small>' + (lc && lc.from ? T('Evolves from ', 'Évolue de ') + esc(lc.from.map(n => short(tr(n))).join(T(' or ', ' ou '))) : esc(lc && lc.act ? lc.act : '')) + '</small></button>';
            }).join('') + '</div>'
          : '<p class="dui-toast dwarn">' + esc((Ld && Ld.note) || T('No Leader in this mode yet.', 'Pas de Leader dans ce mode pour l’instant.')) + '</p>');
    } else if (i === 1) {
      const lc = Ld && Ld.name ? leadCard(Ld.name) : null,
        ll = lc && lc.from ? duiLin(C[lc.from[0]]) : '',
        lf = st.f.lin !== 'all' ? st.f.lin : ll === 'TN' ? 'T' : ll || 'T';
      const ok = c => !st.f.own || !ad.lock(c);
      const t1 = ad.pool.filter(c => c.cat === 'Cell' && c.tier === 1 && duiLin(c).includes(lf) && ok(c)),
        t2 = ad.pool.filter(c => c.cat === 'Cell' && c.tier >= 2 && !c.leader && duiLin(c).includes(lf) && ok(c));
      m =
        '<h3>' + T('Build the evolution line', 'Construisez la ligne d’évolution') + '</h3><p>' +
        T('A Tier 2 cell evolves from a Tier 1 cell of the same lineage, a Tier 3 from a Tier 2. Aim for about two Tier 1 cells for each Tier 2 cell.', 'Une cellule de palier 2 évolue d’une cellule de palier 1 de même lignée, une de palier 3 d’une de palier 2. Visez environ deux cellules de palier 1 par cellule de palier 2.') + '</p>' +
        '<div class="dui-filt dflat">' + ['T', 'B', 'M', 'N'].map(l => '<button class="dui-chip" data-f="lin" data-v="' + l + '" aria-pressed="' + (lf === l) + '"><i style="background:' + DUI_LC[l] + '"></i>' + LN[l] + '</button>').join('') +
        (true ? '<button class="dui-chip" data-own aria-pressed="' + st.f.own + '">' + T('Unlocked only', 'Débloquées seulement') + '</button>' : '') +
        '<span class="dui-dim">' + T('In the deck: ', 'Dans le deck : ') + s.t[1] + ' T1 · ' + s.t[2] + ' T2 · ' + s.t[3] + ' T3</span></div>' +
        '<div class="dui-chain"><div><h5>Tier 1</h5><div class="dui-grid sm">' + t1.map(tile).join('') + '</div></div><div class="dui-arr">→</div><div><h5>Tier 2 · 3</h5><div class="dui-grid sm">' + t2.map(tile).join('') + '</div></div>' +
        (lc ? '<div class="dui-arr">→</div><div class="dui-lead1"><h5>Leader</h5><div class="dui-lc" data-id="' + lc.id + '" aria-pressed="true"><img alt="" src="' + leaderURL(lc.name) + '"><b>' + esc(lc.name) + '</b><small>' + (lc.from && lc.from.some(n => cnt[n]) ? T('Ready: its base is in the deck', 'Prêt : sa base est dans le deck') : lc.from ? T('Add ', 'Ajoutez ') + esc(short(lc.from[0])) : '') + '</small></div></div>' : '') +
        '</div>';
    } else if (i === 2) {
      const pds = ad.pool.filter(duiPD).filter(c => !st.f.own || !ad.lock(c));
      const grp = [...['exh', 'flare', 'shield'].map(t => [t, pds.filter(c => c.trig === t && trigDisease(c))]), ['', pds.filter(c => !(c.trig && trigDisease(c)))]];
      m =
        '<h3>' + T('Pathogens & Diseases', 'Pathogènes et maladies') + '</h3><p>' +
        (ad.mode === 'qd' ? T('Exactly 8. ', 'Exactement 8. ') : T('At least 20% of the deck. ', 'Au moins 20 % du deck. ')) +
        T('Each one has one effect: pick those that help your cells. Only one BSL 4 card: it is stronger, but its loss counts as 2 knockouts.', 'Chacun a un seul effet : prenez ceux qui aident vos cellules. Une seule carte BSL 4 : elle est plus forte, mais sa perte compte pour 2 éliminations.') + '</p>' +
        (true ? '<div class="dui-filt dflat"><button class="dui-chip" data-own aria-pressed="' + st.f.own + '">' + T('Unlocked only', 'Débloquées seulement') + '</button></div>' : '') +
        grp.map(([t, it]) => {
          if (!it.length) return '';
          const on = t ? trigOk(s, t) : null;
          return '<div class="dui-tg"><h4>' + (t ? TRN[t] + (on ? ' <span class="dui-on">' + T('Your cells can switch it on', 'Vos cellules peuvent l’allumer') + '</span>' : ' <span class="dui-dim">' + T('Needs ', 'Demande ') + TRNEED[t] + '</span>') : T('All of them', 'Tous')) + '</h4><p>' + (t ? T('Effect: ', 'Effet : ') + TRFX[t] + '.' : T('Read the effect on each card.', 'Lisez l’effet sur chaque carte.')) + '</p><div class="dui-grid sm">' + it.map(tile).join('') + '</div></div>';
        }).join('');
    } else if (i === 3) {
      const main = Object.entries(s.lin).filter(([l]) => l && l !== 'TN').sort((a, b) => b[1] - a[1])[0],
        lin = main && main[1] ? main[0] : 'T';
      const key = {T: /T cell|CD8|CD4|IL-2|IL-12|IFN|Perforin|Anti-CD|Th1|CTL/i, B: /B cell|antibod|IgG|IgM|IgA|BAFF|CD40|Complement|plasma/i, M: /acrophage|onocyte|eutrophil|Inflammation|GM-CSF|TNF|IL-1|IL-6|DAMP|granuloma/i, N: /NK|innate|ILC|IL-15|IL-18|IL-12/i}[lin];
      const sup = ad.pool.filter(c => (duiKind(c) === 'ab' || duiKind(c) === 'mol') && (!st.f.own || !ad.lock(c))).map(c => [c, key.test(c.name + ' ' + (c.fx || '')) ? 1 : 0]).sort((a, b) => b[1] - a[1]);
      m =
        '<h3>' + T('Support cards', 'Cartes de soutien') + '</h3><p>' + T('Antibodies and molecules. The cards first in the list mention your main lineage', 'Anticorps et molécules. Les premières cartes citent votre lignée principale') + ' (' + LN[lin] + ').</p>' +
        (true ? '<div class="dui-filt dflat"><button class="dui-chip" data-own aria-pressed="' + st.f.own + '">' + T('Unlocked only', 'Débloquées seulement') + '</button></div>' : '') +
        '<div class="dui-grid sm">' + sup.map(x => tile(x[0])).join('') + '</div>';
    } else {
      m =
        '<h3>' + T('Check and save', 'Vérifier et enregistrer') + '</h3><p>' + T('Red lines block play; blue lines are advice. Smart complete fills what is missing and says why.', 'Les lignes rouges bloquent la partie ; les bleues sont des conseils. Compléter remplit ce qui manque et dit pourquoi.') + '</p>' +
        '<div class="dui-fin">' + nameBox() + checklist() + tools() + toast() + '<div class="dui-act">' + ad.buttons(cnt, valid()) + '</div></div>';
    }
    return (
      '<div class="dui-C"><nav class="dui-steps">' +
      GS.map(([t, sb], k) => '<button class="dui-step' + (done[k] ? ' ddone' : '') + '" data-step="' + k + '" aria-current="' + (k === i) + '"><span class="n">' + (done[k] ? '✓' : k + 1) + '</span><span><b>' + t + '</b><small>' + sb + '</small></span></button>').join('') +
      '<span class="dui-sp"></span><div class="dui-btns"><button class="dui-btn dsm" data-step="' + Math.max(0, i - 1) + '">' + T('Back', 'Retour') + '</button><button class="dui-btn dsm dgo" data-step="' + Math.min(4, i + 1) + '">' + T('Next step', 'Étape suivante') + '</button></div></nav>' +
      '<div class="dui-gm" data-keep="gm">' + m + '</div><aside class="dui-side" data-keep="side">' + ring(s) + leaderBox() + curve(s) + (i === 4 ? '' : tools() + toast()) + '<div class="dui-rows" data-keep="rows">' + rows() + '</div></aside></div>'
    );
  }
  function ring(s) {
    const n = ad.limit,
      p = Math.min(1, s.tot / n),
      r = 44,
      Cc = 2 * Math.PI * r;
    return '<div class="dui-ring"><svg viewBox="0 0 104 104"><circle cx="52" cy="52" r="' + r + '" fill="none" stroke="#2A2F5A" stroke-width="9"/><circle cx="52" cy="52" r="' + r + '" fill="none" stroke="' + (valid() ? '#3FBF6F' : '#FFD35A') + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + Cc * p + ' ' + Cc + '" transform="rotate(-90 52 52)"/></svg><div><b>' + s.tot + '</b><span>' + T('of ', 'sur ') + n + '</span></div></div>';
  }
  // ------------------------------------------------------------ frame
  const LAYN = {A: T('Collection', 'Collection'), B: T('Deck mat', 'Tapis de deck'), C: T('Guided', 'Guidé')};
  function draw(keep) {
    const sc = {};
    if (keep) o.querySelectorAll('[data-keep]').forEach(e => (sc[e.dataset.keep] = [e.scrollTop, e.scrollLeft]));
    const s = duiStats(cnt);
    o.innerHTML =
      '<div class="dui"><header class="dui-h"><div class="dui-ht"><div class="dui-eb">' + esc(ad.eyebrow) + '</div><h2>' + esc(ad.title) + '</h2></div>' +
      '<div class="dui-tabs" role="tablist">' + ad.layouts.map(l => '<button role="tab" data-lay="' + l + '" aria-selected="' + (l === lay) + '">' + LAYN[l] + '</button>').join('') + '</div>' +
      '<span class="dui-sum"><b>' + s.tot + '/' + ad.limit + '</b> · ' + s.pd + ' P/D · <span class="' + (valid() ? 'dui-on' : 'dui-no') + '">' + (valid() ? T('Ready', 'Prêt') : T('Not ready', 'Pas prêt')) + '</span></span>' +
      '<button class="dui-x" data-x aria-label="' + T('Close', 'Fermer') + '">×</button></header>' +
      (lay === 'A' ? layA() : lay === 'B' ? layB() : layC()) +
      '</div>';
    if (keep)
      o.querySelectorAll('[data-keep]').forEach(e => {
        const v = sc[e.dataset.keep];
        if (v) (e.scrollTop = v[0]), (e.scrollLeft = v[1]);
      });
  }
  function zoom(id) {
    const c = CBYID[id] || leadCard(id);
    if (!c) return;
    const z = document.createElement('div');
    z.className = 'c24zoom dui-zoom';
    const l = duiLin(c),
      lds = Object.values(C).filter(x => x.leader && (x.from || []).includes(c.name)).map(x => x.name),
      lk = ad.lock(c);
    const info = [];
    if (c.cat === 'Cell' && !c.leader && l !== 'BM') info.push(c.tier === 1 ? T('Tier 2 ', 'Les cellules de palier 2 ') + (LN[l] || '') + T(' cells evolve from it.', ' évoluent d’elle.') : T('Evolves from a Tier ', 'Évolue d’une cellule de palier ') + (c.tier - 1) + ' ' + (LN[l] || '') + T(' cell.', '.'));
    if (lds.length) info.push('Leader' + SEP + lds.join(', '));
    if (c.trig && trigDisease(c)) info.push(TRN[c.trig] + SEP + TRNEED[c.trig] + ' → ' + TRFX[c.trig] + '.');
    if (lk) info.push(lk);
    if (!c.leader) info.push(T('In the deck: ', 'Dans le deck : ') + (cnt[c.name] || 0) + ' / ' + (ad.max(c) >= 99 ? '∞' : ad.max(c)));
    z.innerHTML = '<div class="dui-zin">' + tiltHtml(cardURL(c.id)) + '<div class="dui-zt"><h3>' + esc(c.name) + '</h3>' + info.map(x => '<p>' + esc(x) + '</p>').join('') + (c.leader ? (ad.leaderPick && ad.leaderPick().includes(c.name) && ad.mode === 'qd' ? '<button class="dui-btn dgo" data-lead="' + esc(c.name) + '">' + T('Choose this Leader', 'Choisir ce Leader') + '</button>' : '') : lk ? '' : '<button class="dui-btn dgo" data-zadd="' + esc(c.name) + '">' + T('Add one', 'En ajouter une') + '</button>') + '</div></div>';
    if (typeof bindTilt === 'function') bindTilt(z);
    // v75: step from card to card without closing the zoom
    const seq = [...o.querySelectorAll('[data-zoom]')].map(b => b.dataset.zoom);
    const at = seq.indexOf(c.id);
    if (seq.length > 1 && at >= 0) {
      z.insertAdjacentHTML('beforeend',
        '<button class="dui-zn prev" data-zstep="-1" aria-label="' + T('Previous card', 'Carte précédente') + '">\u2039</button>' +
        '<button class="dui-zn next" data-zstep="1" aria-label="' + T('Next card', 'Carte suivante') + '">\u203a</button>' +
        '<span class="dui-zc">' + (at + 1) + ' / ' + seq.length + '</span>');
    }
    z.addEventListener('click', e => {
      const s = e.target.closest('[data-zstep]');
      if (s) { e.stopPropagation(); const k = (at + +s.dataset.zstep + seq.length) % seq.length; z.remove(); zoom(seq[k]); return; }
      const b = e.target.closest('[data-zadd]');
      if (b) add(b.dataset.zadd);
      z.remove();
    });
    z._step = d => { if (seq.length > 1 && at >= 0) { const k = (at + d + seq.length) % seq.length; z.remove(); zoom(seq[k]); } };
    o.appendChild(z);
  }
  const api = {
    draw,
    close,
    toast: (t, ok, l) => {
      st.toast = {ok: ok !== false ? 1 : 0, t, l: l || []};
      draw(1);
    },
    setCounts: obj => {
      push();
      setCnt(obj);
      draw(1);
    },
    setLayout: (l, step) => {
      lay = l;
      if (step != null) st.step = step;
      draw();
    },
    counts: cnt
  };
  function close() {
    o.remove();
    document.removeEventListener('keydown', kd);
    if (ad.close) ad.close();
  }
  const kd = e => {
    const zz = o.querySelector('.c24zoom');
    const typing = /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '');
    if (e.key === 'Escape') {
      if (zz) zz.remove();
      else close();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z') && !typing) {
      e.preventDefault();
      undo();
      return;
    }
    if ((e.key === 'z' || e.key === 'Z') && !typing) {
      if (zz) zz.remove();
      else if (st.prev) zoom(st.prev);
    }
    if (zz && zz._step && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); zz._step(e.key === 'ArrowRight' ? 1 : -1); }
  };
  document.addEventListener('keydown', kd);
  o.addEventListener('mouseover', e => {
    const t = e.target.closest('[data-id]');
    if (t) st.prev = t.dataset.id;
  });
  o.addEventListener('contextmenu', e => {
    const t = e.target.closest('.dui-t [data-add]');
    if (t) {
      e.preventDefault();
      sub(t.dataset.add);
    }
  });
  o.addEventListener('input', e => {
    if (e.target.matches('[data-q]')) {
      st.f.q = e.target.value;
      const p = e.target.selectionStart;
      draw(1);
      const i = o.querySelector('[data-q]');
      if (i) {
        i.focus();
        i.setSelectionRange(p, p);
      }
    } else if (e.target.matches('[data-name]')) ad.name = e.target.value;
  });
  o.addEventListener('change', e => {
    if (e.target.matches('[data-leader]')) {
      ad.setLeader(e.target.value);
      draw(1);
    }
  });
  o.addEventListener('click', e => {
    const g = s => e.target.closest(s);
    let b;
    if (ad.click && ad.click(e, api)) return;
    if ((b = g('[data-zoom]'))) return zoom(b.dataset.zoom);
    if ((b = g('[data-add]'))) return add(b.dataset.add);
    if ((b = g('[data-sub]'))) return sub(b.dataset.sub);
    if (g('[data-smart]')) return smart();
    if (g('[data-undo]')) return undo();
    if (g('[data-clear]')) return clear();
    if ((b = g('[data-f]'))) {
      st.f[b.dataset.f] = b.dataset.v;
      if (b.dataset.f === 'k' && b.dataset.v !== 'cell' && b.dataset.v !== 'all') (st.f.lin = 'all'), (st.f.tier = 'all');
      return draw();
    }
    if (g('[data-own]')) {
      st.f.own = !st.f.own;
      return draw();
    }
    if ((b = g('[data-lay]'))) {
      lay = b.dataset.lay;
      try {
        localStorage.setItem(DUI_LAY + '_' + ad.mode, lay);
      } catch (_) {}
      st.toast = null;
      return draw();
    }
    if ((b = g('[data-step]'))) {
      st.step = +b.dataset.step;
      st.toast = null;
      draw();
      return;
    }
    if ((b = g('[data-lead]'))) {
      const n = b.dataset.lead,
        lc = leadCard(n);
      ad.setLeader(n);
      if (lc && lc.from && !lc.from.some(f => cnt[f])) {
        const base = lc.from.find(f => C[f] && !ad.why(C[f], cnt));
        if (base) {
          push();
          cnt[base] = (cnt[base] || 0) + 1;
        }
      }
      if (lc && lc.from) {
        const l = duiLin(C[lc.from[0]]);
        st.f.lin = l === 'TN' ? 'T' : l || 'all';
      }
      return draw(1);
    }
    if (g('[data-x]') || e.target === o) close();
  });
  draw();
  document.body.appendChild(o);
  return api;
}
const duiLayout = (mode, def) => {
  try {
    return localStorage.getItem(DUI_LAY + '_' + mode) || def;
  } catch (_) {
    return def;
  }
};

/* DECK BUILDER (free play / Quick duel): the rules of a 40-card deck, saved decks in localStorage, import / export.
   v48z26: the screen itself is drawn by openDeckUI (deckui.js): layout A (collection + deck panel) by default, layout C (guided) for "New deck". */
// ------------------------------------------------------------------ deck builder
const CAT_ORDER = ['Pathogen', 'Disease', 'Cell', 'Antibody / complement', 'Molecule'];
const POOL = Object.values(C).filter(c => !c.leader).sort(
  (a, b) =>
    CAT_ORDER.indexOf(a.cat) - CAT_ORDER.indexOf(b.cat) ||
    a.tier - b.tier ||
    a.bsl - b.bsl ||
    a.name.localeCompare(b.name)
);
// the builder grid shows cells first (by tier), then antibodies, molecules, Pathogens and Diseases
const BPOOL = POOL.filter(c => !/^S\d/.test(c.id)).sort((a, b) => {
  const o = c => (c.cat === 'Cell' ? 0 : c.cat === 'Antibody / complement' ? 1 : c.cat === 'Molecule' ? 2 : 3);
  return o(a) - o(b) || a.tier - b.tier || a.bsl - b.bsl || a.name.localeCompare(b.name);
});
let BD = {name: 'My deck', counts: {}},
  BUI = null; // the open deck builder (openDeckUI api)
const limOf = c => c.maxc;
function bTotals(cnt) {
  let pd = 0,
    im = 0,
    b4 = 0;
  for (const [n, k] of Object.entries(cnt || BD.counts)) {
    const c = C[n];
    if (!c) continue;
    if (isPD(c)) {
      pd += k;
      if (c.bsl === 4) b4 += k;
    } else im += k;
  }
  return {pd, im, b4, tot: pd + im};
}
function bWhy(c, cnt) {
  cnt = cnt || BD.counts;
  const fr = typeof FRL === 'function' && FRL(),
    T = (a, b) => (fr ? b : a);
  const k = cnt[c.name] || 0,
    t = bTotals(cnt),
    l = limOf(c);
  if (k >= l) return T(`Maximum ${l} cop${l > 1 ? 'ies' : 'y'}`, `Maximum ${l} exemplaire${l > 1 ? 's' : ''}`);
  if (isPD(c)) {
    if (t.pd >= 8) return T('8 Pathogen / Disease already', 'Déjà 8 Pathogènes / Maladies');
    if (c.bsl === 4 && t.b4 >= 1) return T('Only one BSL-4 card per deck', 'Une seule carte BSL-4 par deck');
  } else if (t.im >= 32) return T('32 immune cards already', 'Déjà 32 cartes immunitaires');
  return '';
}
function bRules(cnt) {
  const fr = typeof FRL === 'function' && FRL(),
    T = (a, b) => (fr ? b : a),
    t = bTotals(cnt),
    over = Object.entries(cnt).filter(([n, k]) => C[n] && k > limOf(C[n])),
    lk = Object.keys(cnt).filter(n => cnt[n] && C[n] && window.lock58 && lock58(C[n]));
  return [
    ...(lk.length ? [[false, T('Locked card: ', 'Carte verrouillée : ') + (typeof tr === 'function' ? tr(lk[0]) : lk[0]), '']] : []),
    [t.tot === 40, T('40 cards', '40 cartes'), t.tot + '/40'],
    [t.pd === 8, T('8 Pathogen / Disease cards', '8 cartes Pathogène / Maladie'), t.pd + '/8'],
    [t.im === 32, T('32 immune cards', '32 cartes immunitaires'), t.im + '/32'],
    [t.b4 <= 1, T('One BSL-4 card at most', 'Une carte BSL-4 au plus'), String(t.b4)],
    [!over.length, over.length ? T('Too many copies: ', 'Trop d’exemplaires : ') + over[0][0] : T('Copies within the limits', 'Exemplaires dans les limites'), '']
  ];
}
function bExportText(cnt) {
  const lines = [];
  for (const c of POOL) if (cnt[c.name]) lines.push(`${cnt[c.name]} ${c.name}`);
  return lines.join('\n');
}
function bImportText(txt) {
  const counts = {},
    bad = [],
    byLower = {};
  for (const c of POOL) {
    byLower[c.name.toLowerCase()] = c;
    byLower[c.name.replace(/ \(.*\)/, '').toLowerCase()] = c;
  }
  for (const raw of txt.split('\n')) {
    const l = raw.trim();
    if (!l) continue;
    const m = l.match(/^(\d+)\s*x?\s+(.+)$/i);
    const c = m && byLower[m[2].trim().toLowerCase()];
    if (!c) {
      bad.push(l);
      continue;
    }
    counts[c.name] = (counts[c.name] || 0) + +m[1];
  }
  return {counts, bad};
}
// opens the builder; fresh = true starts an empty deck in the guided layout ("New deck")
function openBuilder(fresh) {
  if (BUI) return;
  const fr = typeof FRL === 'function' && FRL(),
    T = (a, b) => (fr ? b : a);
  if (fresh === true) BD = {name: T('New deck', 'Nouveau deck'), counts: {}, leader: ''};
  const ad = {
    mode: 'qd',
    fr,
    eyebrow: T('Collection · Decks · Quick duel', 'Collection · Decks · Duel rapide'),
    title: T('Deck builder', 'Constructeur de deck'),
    layouts: ['A', 'C'],
    layout: fresh === true ? 'C' : 'A',
    counts: BD.counts,
    name: BD.name,
    pool: BPOOL,
    limit: 40,
    max: c => limOf(c),
    why: (c, cnt) => (window.lock58 && lock58(c)) || bWhy(c, cnt),
    lock: c => (window.lock58 ? lock58(c) : ''),
    rules: cnt => bRules(cnt),
    need: cnt => {
      const t = bTotals(cnt);
      return {pd: 8 - t.pd, im: 32 - t.im};
    },
    pdSlots: () => 8,
    leader: cnt => {
      const list = toList(cnt),
        ch = leaderChoices(list).filter(n => leadCard(n)),
        auto = leaderAuto(list),
        sel = BD.leader && ch.includes(BD.leader) ? BD.leader : '',
        name = sel || auto || '';
      return {
        name,
        sel,
        choices: [['', T('Automatic', 'Automatique') + ' (' + (auto ? tr(auto) : T('none', 'aucun')) + ')'], ...ch.map(n => [n, tr(n)])],
        note: name && leadCard(name).act ? T('Joins when ', 'Arrive quand ') + (typeof tr === 'function' ? tr(leadCard(name).act) : leadCard(name).act) : name && leadCard(name).from ? T('Evolves from ', 'Évolue de ') + leadCard(name).from.filter(n => cnt[n]).map(tr).join(T(' or ', ' ou ')) : T('Add a cell a Leader evolves from (Mature DC, M1 macrophage, Plasma cell…)', 'Ajoutez une cellule dont évolue un Leader (DC mature, macrophage M1, plasmocyte…)')
      };
    },
    setLeader: n => (BD.leader = n),
    leaderPick: () => [...Object.values(C).filter(c => c.leader).map(c => c.name), ...Object.keys(SCI_LEADERS)].filter(n => leaderUnlocked(n) && leadCard(n)),
    buttons: (cnt, ok) =>
      (ok ? '' : '<div class="dui-dim" style="flex-basis:100%">' + T('You can save an unfinished deck. It can be played once the red lines are green.', 'Vous pouvez enregistrer un deck inachevé. Il se joue quand les lignes rouges sont vertes.') + '</div>') +
      '<button class="dui-btn" data-bsave>' + T('Save', 'Enregistrer') + '</button><button class="dui-btn dgo" data-buse' + (ok ? '' : ' disabled') + '>' + T('Use as my deck', 'Utiliser comme mon deck') + '</button>',
    side: () => {
      const dk = loadDecks();
      return (
        '<div class="dui-saved"><div class="dui-btns" style="margin-bottom:8px"><button class="dui-btn dsm" data-bnew>+ ' + T('New deck', 'Nouveau deck') + '</button></div>' +
        '<b>' + T('Saved decks', 'Decks enregistrés') + '</b>' +
        (Object.keys(dk).length
          ? Object.keys(dk).map(n => '<div class="r"><a data-bload="' + esc(n) + '">' + esc(n) + '</a><button class="dui-btn dsm" data-bdel="' + esc(n) + '">' + T('Delete', 'Supprimer') + '</button></div>').join('')
          : '<span class="dui-dim">' + T('none yet', 'aucun pour l’instant') + '</span>') +
        '<details' + (ad._tx ? ' open' : '') + '><summary>' + T('Import / export as text', 'Importer / exporter en texte') + '</summary><textarea id="btext" rows="4" placeholder="3 Neutrophil">' + esc(ad._tx || '') + '</textarea><div class="dui-btns"><button class="dui-btn dsm" data-bexport>' + T('Export', 'Exporter') + '</button><button class="dui-btn dsm" data-bimport>' + T('Import', 'Importer') + '</button></div></details></div>'
      );
    },
    click: (e, api) => {
      const g = s => e.target.closest(s);
      let x;
      const nm = () => (ad.name || T('My deck', 'Mon deck')).trim();
      const store = () => {
        BD.name = nm();
        const d = loadDecks();
        d[BD.name] = Object.assign({}, BD.counts);
        saveDecks(d);
        setDLeader(BD.name, BD.leader && leaderChoices(toList(BD.counts)).includes(BD.leader) ? BD.leader : '');
      };
      if ((x = g('[data-bload]'))) {
        const n = x.dataset.bload;
        BD.name = ad.name = n;
        BD.leader = dleaders()[n] || '';
        api.setCounts(Object.assign({}, loadDecks()[n] || {}));
        api.toast(T(`Loaded “${n}”.`, `« ${n} » chargé.`));
        return true;
      }
      if ((x = g('[data-bdel]'))) {
        if (!askDel(x)) return true;
        deleteMyDeck(x.dataset.bdel);
        api.draw(1);
        return true;
      }
      if (g('[data-bnew]')) {
        BD.name = ad.name = T('New deck', 'Nouveau deck');
        BD.leader = '';
        api.setCounts({});
        api.setLayout('C', 0);
        return true;
      }
      if (g('[data-btree]')) {
        openTree('T cell');
        return true;
      }
      if (g('[data-bexport]')) {
        ad._tx = bExportText(BD.counts);
        api.toast(T('Deck list written in the box (copy it).', 'Liste du deck écrite dans la boîte (copiez-la).'));
        return true;
      }
      if (g('[data-bimport]')) {
        const r = bImportText(($('btext') || {}).value || '');
        ad._tx = '';
        api.setCounts(r.counts);
        api.toast(r.bad.length ? T(`Imported with ${r.bad.length} unknown line(s): `, `Importé avec ${r.bad.length} ligne(s) inconnue(s) : `) + r.bad.slice(0, 3).join(' | ') : T('Deck imported.', 'Deck importé.'), !r.bad.length);
        return true;
      }
      if (g('[data-bsave]')) {
        store();
        api.toast(T(`Saved as “${BD.name}”.`, `Enregistré sous « ${BD.name} ».`));
        return true;
      }
      if ((x = g('[data-buse]'))) {
        if (x.disabled || legalDeckCheck(toList(BD.counts)).length) return true;
        store();
        CFG.you = 'My deck: ' + BD.name;
        QS.you = true;
        api.close();
        HS.view = 'play';
        buildHome();
        return true;
      }
      return false;
    },
    close: () => {
      BUI = null;
      if (HS.view === 'decks') buildHome(); // round 5: the Decks page lists the saved decks
    }
  };
  BUI = openDeckUI(ad);
}
function bCloseOverlay() {
  if (BUI) BUI.close();
}
$('openbuilder').onclick = () => openBuilder();
