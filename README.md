# Quilt Foxes

A cosy logic puzzle for phones, in plain HTML, CSS and JavaScript.

Settle one sleepy fox in every row, column and color patch of the quilt. Foxes never touch, not even at the corners. Numbered buttons count the foxes around them. Three hearts per quilt.

- 200 quilts from 4 x 4 to 10 x 10: 50 each for Easy, Medium, Hard and Expert, unlocked one at a time
- A daily quilt and unlimited free play
- Every quilt has exactly one answer and never needs a guess
- Works offline once opened, and installs to the home screen

Play on iPhone: open the site in Safari, tap Share, then Add to Home Screen.

There is no build step. The whole game is in `index.html`.

Every push to `main` runs `tests/game.test.js`, then deploys to GitHub Pages if it passes. In Settings, Pages, set Source to GitHub Actions.
