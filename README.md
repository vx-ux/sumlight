# Sumlight
One offline page that finds the idea behind a child's wrong maths answers, from a photo of a paper worksheet. It then prints a sheet about Golu, a beetle who makes the same mistakes, for the children to put right. Free, in English and Hindi, for primary teachers with one phone.

- **Try it:** https://vx-ux.github.io/sumlight/ or open `index.html` on your own device.
- **Read about it:** [WRITE-UP.md](WRITE-UP.md), made for [ConstructEd 2026](https://constructed-2026.devpost.com/).
- **How well it works, and what is not proved:** [Check it yourself](#check-it-yourself).

![The class map, grouped by idea](pictures/3-class-by-idea.png)

## The code

- `npm run build` joins `src/` into `index.html`. `npm run stage` bundles the 3D front page first (needs `npm install`).
- `npm test` checks the maths. `npm run test:page` uses the page in a browser.
- `npm run evaluate` runs the simulated children and writes `results.json`. `tools/read-test.js <mnist folder>` measures the photo reader. `HARD=1` bends the paper, adds a patterned cloth and cuts some tops off. `tools/dot-data.js` turns its output into the dots on the evidence page.
- `tools/real-children.js <answers.json>` tests Sumlight on 1,053 real children's answers (Di Lonardo Burr and others, https://osf.io/hce9v/, not included here) and picks the thousand dots shown first on the evidence page. `tools/random-sheets.js` compares our ten questions with random ones.
- `tools/train.py` and `tools/export.py` train the digit reader on MNIST (needs JAX).
- `node tools/fill-write-up.js WRITE-UP.md` puts the measured figures into the write-up.

`src/engine.js` holds the rules and the diagnosis, `src/sheet.js` the worksheet and photo reader, `src/friend.js` draws Golu's sheets and `src/golu.js` holds what they say for each rule and idea, `src/rules.js` and `src/words.js` all the text, `src/stage.js` the 3D numbers on the front page, `src/scenes.js` the moving picture on each of the other pages and `src/app.js` the pages.

## Check it yourself
Add these to the page's address to open one step already loaded: `#idea` (the class by idea), `#golu` (Golu's sheet), `#sample` (a photo being read), `#again` (four weeks later) or `#evidence`. All figures are in `results.json`.

| Claim | How to repeat it |
|---|---|
| 90.8% of simulated children who slip on 1 answer in 10 get the right rule | `node tools/evaluate.js`, key `all.s10` |
| "Not sure" when the child's rule is not on our list | `node tools/evaluate.js`, key `all.unknown` |
| Our ten questions name the rule for 90.6%, random questions for 68.3% | `node tools/random-sheets.js`, key `random` |
| Three wrong rules give 92% to 96% of real pupils' wrong answers in adding fractions | `node test/real-pupils.js` |
| 95.8% of real children's unseen answers predicted | Download the data from https://osf.io/hce9v/, put it in the form described at the top of `tools/real-children.js`, then run that file. Key `real` |
| Handwriting read from simulated photos | `node tools/read-test.js <mnist folder>`, keys `read` and `hard` |
| The page works as described | `npm install`, `npx playwright install chromium`, `npm run test:page` |

What is not proved: no child has used Sumlight, the lessons are untested, and only comparing fractions was tested on real children's answers. The three photos of sheets filled in at home are private, so the figure for them (29 of 30 answers) can't be repeated from here.

Credits: children's answers by Di Lonardo Burr and others (https://osf.io/hce9v/, CC BY 4.0; `src/dots-real.json` holds 1,000 of them with no child number). MNIST by LeCun, Cortes and Burges (CC BY-SA 3.0). three.js (MIT). Anek and Kalam fonts (SIL Open Font License, in `fonts/`).
