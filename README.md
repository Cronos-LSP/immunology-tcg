# immunology-tcg
Immunology cards game, build with Claude AI and as a pedagogical purposes 

## Play

- Online: https://cronos-lsp.github.io/immunology-tcg/ (GitHub Pages, once it is switched on).
- Offline: download `index.html` and open it in a browser. The whole game is in this one file.

The game is made for a computer screen. Progress (campaign, collection, options) is saved in the browser of each device.

## Update the online game

Replace `index.html` with the new build and push to `main`. The workflow in `.github/workflows/pages.yml` publishes it again within a minute or two.

One-time setup: Settings → Pages → Build and deployment → Source: **GitHub Actions**.

## Phone version

Open `/phone/` (https://cronos-lsp.github.io/immunology-tcg/phone/) on a phone, in landscape. Same game, split into files so it starts faster: the card art (WebP) loads with a progress bar and the film music loads in the background. Tap a card once to read it on the right, tap again (or *Play this card*) to play it. It can be added to the home screen.
