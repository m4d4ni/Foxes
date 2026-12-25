# Quilt Foxes

A cosy logic puzzle for phones, in plain HTML, CSS and JavaScript.

Settle one sleepy fox in every row, column and color patch of the quilt. Foxes never touch, not even at the corners. Numbered buttons count the foxes around them. Three hearts and one free hint per quilt.

- 2,400 quilts: 50 for every size (5 x 5 to 10 x 10), difficulty (Easy, Medium, Hard, Expert) and button choice, unlocked one at a time
- A daily quilt and unlimited free play
- A running score: the red hearts left on each finished quilt, plus 2 for finishing under one minute or 1 under two
- Gold hearts for perfect Hard and Expert boards, fast Expert runs, daily streaks and finished lists. They pay for a wrong fox before your red hearts do, and for extra hints
- A hat for each of the 48 lists
- Thinking foxes: hold a square to pencil in a guess and see what it would rule out
- An animated opening scene and a playable 30-second tutorial
- An original lullaby, played live by the game, with a radio on the headboard to switch it off
- Fits any screen, from small phones to wide desktops, upright or sideways
- Every quilt has exactly one answer and never needs a guess
- Works offline once opened, and installs to the home screen

Play on iPhone: open the site in Safari, tap Share, then Add to Home Screen.

There is no build step. The whole game, quilts included, is in `index.html`.

Every push to `main` runs `tests/game.test.js`, then deploys to GitHub Pages if it passes. In Settings, Pages, set Source to GitHub Actions.
