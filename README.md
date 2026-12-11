<div align="center">

<h1>Immunology TCG</h1>

<p><b>A card game about the immune system. Beat the pathogen before it beats your host.</b><br>
<b>Un jeu de cartes sur le système immunitaire. Battez le pathogène avant qu'il ne batte votre hôte.</b></p>

<p><a href="https://cronos-lsp.github.io/immunology-tcg/"><b>▶ Play on computer / Jouer sur ordinateur</b></a> &nbsp;·&nbsp; <a href="https://cronos-lsp.github.io/immunology-tcg/phone/"><b>📱 Play on phone / Jouer sur téléphone</b></a></p>

<img src="docs/home.jpg" alt="Immunology TCG home screen" width="720">

<p>English · <a href="#fran%C3%A7ais">Français</a></p>

</div>

---

## English

### See it in action

<p align="center"><img src="docs/duel.gif" alt="A few turns of a duel" width="720"></p>

<table>
<tr>
<td><img src="docs/cards.jpg" alt="Starting hand" width="420"><br><sub>Starting hand: keep it or replace up to three cards</sub></td>
<td><img src="docs/builder.jpg" alt="Deck builder" width="420"><br><sub>Deck builder with live rules checks</sub></td>
</tr>
<tr>
<td><img src="docs/campaign.jpg" alt="Campaign archetypes" width="420"><br><sub>Campaign: choose an immune family</sub></td>
<td><img src="docs/mice.jpg" alt="Mice room" width="420"><br><sub>The Mice Room, a care mini game</sub></td>
</tr>
</table>

### What it is

Immunology TCG teaches how the immune system works by letting you play it. You build a deck from 136 cards: immune cells, cytokines, antibodies, molecules, pathogens and diseases. Cards follow the real biology: a naive T cell has to be primed before it becomes an effector, a B cell becomes a plasma cell, and a leader cell shapes the response. The goal is to protect your host while the pathogen attacks.

It was made for teaching, for students and for anyone curious about immunology, and it needs no account or installation.

### Features

- **Quick duel** against an AI, with several difficulty levels.
- **Campaign**: pick an immune family (myeloid, T cells, B cells) and clear missions with your own deck.
- **Roguelike run**: a run through a map of encounters.
- **Multiplayer**: two players on one screen, or a LAN duel.
- **Learn**: tutorial, how to play, glossary, quiz and the **Immunopedia**, a page of real immunology for each card, unlocked as you play it.
- **Collection and decks**: browse every card and build decks with tier, evolution and biosafety rules.
- **Lab**: the Mice Room and an in vitro lab, to take care of mice and run small experiments.
- **Phone version**: the same game in landscape, with tap-to-read cards.
- **Bilingual**: English and French.

### Play

- **Computer**: https://cronos-lsp.github.io/immunology-tcg/
- **Phone** (hold it sideways): https://cronos-lsp.github.io/immunology-tcg/phone/ , it can be added to the home screen.
- **Offline**: download `index.html` and open it in a browser. The whole game is in this one file.

Progress (campaign, collection, options) is saved in the browser of each device.

### Credits and data

Made with Claude AI and Midjourney, for teaching purposes. The game can send anonymous play statistics to help balance the cards, only if you agree on the first launch. You can say no and play the same.

### Technical notes

- **Update the online game**: replace `index.html` with the new build and push to `main`. The workflow in `.github/workflows/pages.yml` publishes it again within a minute or two. One-time setup: Settings → Pages → Build and deployment → Source: **GitHub Actions**.
- **Phone version**: `/phone/` is the same game split into files so it starts faster: the card art (WebP) loads with a progress bar and the film music loads in the background. Tap a card once to read it on the right, tap again (or *Play this card*) to play it.

---

## Français

### En images

<p align="center"><img src="docs/duel.gif" alt="Quelques tours d'un duel" width="720"></p>

<table>
<tr>
<td><img src="docs/cards.jpg" alt="Main de départ" width="420"><br><sub>Main de départ : gardez-la ou remplacez jusqu'à trois cartes</sub></td>
<td><img src="docs/builder.jpg" alt="Constructeur de deck" width="420"><br><sub>Constructeur de deck avec vérification des règles</sub></td>
</tr>
<tr>
<td><img src="docs/campaign.jpg" alt="Archétypes de la campagne" width="420"><br><sub>Campagne : choisissez une famille immunitaire</sub></td>
<td><img src="docs/mice.jpg" alt="Salle des souris" width="420"><br><sub>La salle des souris, un mini-jeu de soins</sub></td>
</tr>
</table>

### De quoi s'agit-il

Immunology TCG explique le fonctionnement du système immunitaire en le faisant jouer. Vous construisez un deck parmi 136 cartes : cellules immunitaires, cytokines, anticorps, molécules, pathogènes et maladies. Les cartes suivent la vraie biologie : un lymphocyte T naïf doit être activé avant de devenir effecteur, un lymphocyte B devient plasmocyte, et une cellule leader oriente la réponse. Le but est de protéger votre hôte pendant que le pathogène attaque.

Le jeu a été conçu pour l'enseignement, pour les étudiants et pour toute personne curieuse d'immunologie. Il ne demande ni compte ni installation.

### Fonctionnalités

- **Duel rapide** contre une IA, avec plusieurs niveaux de difficulté.
- **Campagne** : choisissez une famille immunitaire (myéloïde, lymphocytes T, lymphocytes B) et réussissez des missions avec votre propre deck.
- **Run roguelike** : un parcours sur une carte de rencontres.
- **Multijoueur** : deux joueurs sur le même écran, ou duel en réseau local.
- **Apprendre** : tutoriel, comment jouer, glossaire, quiz et **Immunopédia**, une page d'immunologie réelle pour chaque carte, débloquée quand vous la jouez.
- **Collection et decks** : parcourez toutes les cartes et construisez des decks avec des règles de tiers, d'évolution et de biosécurité.
- **Laboratoire** : la salle des souris et un laboratoire in vitro, pour soigner des souris et faire de petites expériences.
- **Version téléphone** : le même jeu en mode paysage, avec lecture des cartes au toucher.
- **Bilingue** : anglais et français.

### Jouer

- **Ordinateur** : https://cronos-lsp.github.io/immunology-tcg/
- **Téléphone** (en mode paysage) : https://cronos-lsp.github.io/immunology-tcg/phone/ , il peut être ajouté à l'écran d'accueil.
- **Hors ligne** : téléchargez `index.html` et ouvrez-le dans un navigateur. Tout le jeu est dans ce seul fichier.

La progression (campagne, collection, options) est enregistrée dans le navigateur de chaque appareil.

### Crédits et données

Réalisé avec Claude AI et Midjourney, à des fins pédagogiques. Le jeu peut envoyer des statistiques de jeu anonymes pour aider à équilibrer les cartes, uniquement si vous l'acceptez au premier lancement. Vous pouvez refuser et jouer normalement.

### Notes techniques

- **Mettre à jour le jeu en ligne** : remplacez `index.html` par la nouvelle version et poussez sur `main`. Le workflow `.github/workflows/pages.yml` le republie en une ou deux minutes. Réglage unique : Settings → Pages → Build and deployment → Source : **GitHub Actions**.
- **Version téléphone** : `/phone/` est le même jeu découpé en fichiers pour démarrer plus vite : les images des cartes (WebP) se chargent avec une barre de progression et la musique des films se charge en arrière-plan. Touchez une carte une fois pour la lire à droite, touchez-la encore (ou *Play this card*) pour la jouer.
