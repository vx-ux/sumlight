# Sumlight

**Tagline:** One idea can cause mistakes in three topics. Sumlight finds it from a photo, then prints a pupil who makes the same mistakes, for the children to put right.

**Themes:** Understand and Diagnose, with a lesson and a re-check that carry it into Support and Empower.

## Three red crosses, one idea
It is Sunday evening, and a teacher is marking forty sheets. In October, Bilal wrote 1/2 + 1/3 = 2/5. In November he said 0.36 is bigger than 0.5. Tonight he says 2/5 is bigger than 3/4. That is three red crosses in three topics, and three separate corrections.

But Bilal made one mistake, not three. He reads everything as whole numbers.

Sumlight does two things about that:

- **It teaches the idea, not the three crosses.** Bilal's sum, his decimal and his comparison become one lesson. We link 50 wrong rules in six topics to just five ideas.
- **It gives him Golu.** Golu is a beetle who makes exactly Bilal's mistakes on a printed sheet. Bilal's job is to work out what Golu is thinking, show him why it can't be right, and tell him what to change.

![Golu's sheet for "Everything is a whole number"](pictures/5-golus-sheet.png)

Bilal is made up. His mistakes are not:

- **A few wrong rules give most of the wrong answers.** When researchers gave 1,055 pupils in China sums like 1/2 + 2/3, just three wrong rules gave 92% to 96% of the wrong answers at each visit, leaving out blanks. We worked this out from their [published table](https://eprints.whiterose.ac.uk/id/eprint/244198/). Of 333 Australian pupils followed from Grade 4 to 6, 71% showed "the longer decimal is larger" at least once ([Steinle and Stacey, 2004](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2004%20Annual%20Conference%20Proceedings/RP652004%20Steinle%20Stacey.pdf)).
- **Seeing the pattern is not enough.** In [a study of 90 teachers](https://pure.psu.edu/en/publications/identification-and-remediation-of-systematic-error-patterns-in-su/) on subtraction, teachers could describe the error patterns. More than half still chose to reteach basic facts first.
- **Wrong ideas come back.** In one small US study, 60% of pupils had returned to their wrong methods about four weeks after careful teaching ([reported by VanLehn](https://apps.dtic.mil/sti/pdfs/ADA186643.pdf)).
- **It matters for years.** In the US and the UK, how well 10-year-olds understood fractions and division predicted their maths at 16, even after allowing for IQ and family income ([Siegler and others, 2012](https://www.psychologicalscience.org/news/releases/knowledge-of-fractions-and-long-division-predicts-long-term-math-success.html)).

So a teacher needs three things: the idea behind the crosses for a whole class, something to teach tomorrow, and a way to know it lasted. Sumlight does all three with paper and one phone.

**We tested it on the answers of 1,053 real children.** When Sumlight named a wrong rule, it correctly predicted 95.8% of the answers it had not seen. Guessing the most common wrong rule for everyone gets 68.4%. That covers one topic, comparing fractions, and no child has used Sumlight yet.

![The class map, grouped by idea](pictures/3-class-by-idea.png)

## Try it in two minutes
[Open Sumlight](https://vx-ux.github.io/sumlight/). Nothing to install, no sign-up and no AI service that can fail while you try it. The class is made up. Each link opens that step already loaded.

1. [Read a sample photo](https://vx-ux.github.io/sumlight/#sample). It reads ten handwritten answers and asks you about the one it isn't sure of.
2. [See the class by idea](https://vx-ux.github.io/sumlight/#idea). Tap Bilal, type any question, and see what he would probably write.
3. Scroll down to the red lesson, then open [Golu's sheet](https://vx-ux.github.io/sumlight/#golu).
4. [Check again](https://vx-ux.github.io/sumlight/#again). See who let go of their rule four weeks later, and who didn't.
5. [Evidence](https://vx-ux.github.io/sumlight/#evidence). Every dot is one answer by a real child. Point at an orange one to see a prediction we got wrong.

## What it does
1. **Print.** Ten questions in any of six topics: adding, taking away, multiplying, comparing fractions, adding fractions and decimals.
2. **Photograph.** The phone finds the sheet, straightens it and reads the handwriting itself. If it isn't sure of an answer, it shows the child's own writing and asks. The photo never leaves the phone.
3. **See the class.** Children gather by the mistake they share, or by the idea underneath it.
4. **Teach.** Each group gets a question to ask first, the reason their mistake makes sense to them, a short activity and a sheet about Golu.
5. **Check again.** A second sheet four weeks later shows whether each rule is gone, still there, or swapped for another.

It works in English and Hindi. A button at the foot of the page saves it as one file that runs without internet.

## What is new here
Naming a wrong rule by computer is not new. It goes back to BUGGY in the 1970s, and other ConstructEd projects do it too. What we made is what happens next.

**One lesson for one idea, across topics.** The five ideas include "everything is a whole number" and "zero means nothing is there". Golu's sheet for an idea puts his mistakes from three topics side by side and asks what they have in common.

Real children's answers suggest these mistakes do travel together. At the first visit, 64% of the children who added tops and bottoms also compared fractions by their bigger numbers. Among the other children it was 37%. The gap was there at all four visits (23% against 9% at the last).

**A friend who is wrong in exactly your way.** Golu's sheet is made from the very rule the group follows, so Bilal's group gets a Golu who writes 1/2 + 1/4 = 2/6. They work out what he is doing, then shade paper strips to check him: he started with 1/2, added something, and ended with less. Then they tell him what to change. The aim is that they take apart their own idea without anyone saying it is theirs. There is a sheet for each of the 50 wrong rules.

**Questions chosen to give the idea away.** Many sheets let a wrong rule hide. We searched thousands of combinations for ten questions where each rule leaves a different pattern. We then gave one set of simulated children both our ten questions and ten random ones from the same pool. Our questions named the right rule for 90.6% of them, and random questions for 68.3%. A wrong label, or "looks right", fell from 7.9% to 1%.

**It would rather say "not sure".** We took each simulated child's rule off our list to see what happened. Picking the closest rule gave a wrong label to 35.7% of them. Sumlight gave one to 6.3%. Real children's answers agree: where Sumlight said "not sure", the closest rule would have predicted only 69% of their other answers.

**Next to other entries.** Going by their pages, Misrule is the closest: it groups a class by rule from typed answers and can say "I cannot tell". Right by Mistake finds wrong rules that a teacher's own quiz would miss. Sumlight starts from a pile of handwritten sheets, hands back a lesson and a printed sheet for each group, and returns after four weeks to see what stuck.

## How it works
Each wrong rule is a small program that does the sum the wrong way. Sumlight runs every rule in the topic on the child's questions and weighs how well each explains the answers, allowing for slips. The same answers always give the same result, and a teacher can check by hand that a named rule gives the child's answers.

The reader is a small neural network, 33 KB, trained on MNIST, a public set of handwritten digits. It only reads digits. It never judges a child. Everything runs inside the page, with no server and no AI service.

## What we tested
**First, on real children's answers.** The researchers behind the first study above also shared [each child's answers](https://osf.io/hce9v/). It is the same group of pupils, and 1,053 of them answered enough fraction comparisons to use: 3,893 tests, in Grades 4 and 5. We wrote our test plan first and changed none of our rules. Sumlight saw half of a child's fraction comparisons, named a rule, and predicted the other half.

**It got 95.8% of 62,386 unseen answers right when it had named a wrong rule.** Guessing that they all follow the most common wrong rule gets 68.4%, and the child's score alone gets 60.8%. It named a wrong rule on 67% of these half tests, called 17% right, and said "not sure" on the rest.

About six months later, only 18% of those children had the right method. 43% still had the same wrong rule, 28% had a different one, and for the other 11% it wasn't sure. That is why Sumlight has a second sheet.

These children did the study's own test, not our sheets, and we worked from typed answers, not photos. Only comparing fractions had enough questions to name a rule.

| Question | Test | Result |
|---|---|---|
| Do real pupils make these mistakes? | Totals printed in two studies of about 2,000 pupils in China | Three rules give 92% to 96% of the wrong answers in adding fractions. In [comparing fractions](https://eprints.whiterose.ac.uk/206211/), one rule gives the most common answer on all 20 pairs, 9 of them wrong |
| Does it name the right rule? | 7,200 simulated children who slip on 1 answer in 10 (a separate run from the one above) | Right 90.8%, wrong 0.5%, told "looks right" 0.1%, otherwise "not sure" |
| Can it read handwriting? | 600 simulated photos with real digits by people the reader had never seen | 97.8% of answers right |
| And on a bent sheet on a patterned cloth? | 600 harder simulated photos | 97.1% of answers right |
| Does "gone" mean gone? | Simulated second sheets | 97.9% who learned the method shown as gone. 92.1% who kept their rule caught |

**Three real photos taught us the most.** We had three sheets filled in by hand at home, not in a school, and photographed them with a phone. Our reader refused all three. The paper was curled, it lay on flowered cloth, and one photo had its top cut off. We rebuilt how it finds the page. It now reads 29 of 30 answers correctly and asks about 4, including the one it misread. We fixed it with these same photos, so this is not an independent test.

**A teacher's reaction.** A primary teacher who teaches maths in Grade 5 responded very positively to Sumlight. That is one person's reaction, not a test.

![Every dot is one test result, including the ones we got wrong](pictures/7-evidence.png)

**Check it yourself.** The [code](https://github.com/vx-ux/sumlight) has every figure in one file, `results.json`, and its README lists the command that repeats each test. The page's own tests run with one command too.

## What we don't know yet
- **No child has used Sumlight.** We have tested it on real children's answers in one topic, comparing fractions. The other five rest on simulated children, who follow our own rules.
- **Whether the lessons work.** Nothing above tests them. The five ideas are our own grouping. In real answers, two fraction mistakes from one idea often go together. That doesn't prove one causes the other, and we haven't checked decimals.
- **Children who switch rules.** A child who uses a rule only 70% of the time gets it named 60.1% of the time. For 7.6% it wrongly says the method looks right.
- **Comparing fractions** is the weakest topic. When a child's rule isn't on our list, it still names a wrong one 28.9% of the time.
- **Indian handwriting.** The reader learned mostly from American adults, and we have tried only three real photos.
- **The Hindi** still needs a fluent teacher's check.

## What happens next
Two Class 5 sections in one school, on adding fractions and decimals. In real answers, two fraction mistakes from one idea often go together. This tests whether decimals join them, and whether our lessons help. We haven't approached a school yet. Parents are asked first.

| When | What we do | What we need to see |
|---|---|---|
| Week 1 | Both sections do the first sheet in each topic. We compare 30 photos with a person's reading, and time the teacher | 95% read correctly, or we fix the reader first |
| Week 2 | Ask each child in a group the check question | At least 70% write what we predict, or we fix the rules |
| Week 2 | See whether children who add tops and bottoms also think the longer decimal is bigger | More often than the other children, or we group by mistake, not by idea |
| Weeks 2 to 3 | A coin toss decides which section gets Golu's lessons. The other gets its teacher's usual correction | |
| Week 7 | Both sections do the second sheets. Someone who doesn't know which section is which asks ten children from each to explain an answer | Our labels match what children say for at least 8 in 10 |

Two sections can't prove the lessons work. If 15 children in each start with a wrong rule, a lesson that does nothing would still look 20 points better about one time in five. So the pilot only tells us whether to ask for ten classes in three schools, chosen by lot. If it fails, we publish what went wrong and rebuild the lessons with teachers.

It costs a school about five sheets of paper per child, one phone, and by our guess 20 minutes of a teacher's time per class. We will time it in Week 1.

## Credits
Children's answers: Fraction Misconceptions Across Grade 4 and Grade 5, by Di Lonardo Burr and others, [osf.io/hce9v](https://osf.io/hce9v/), CC BY 4.0. We used it to test our rules. No child is named in the data, and we don't include it in our files beyond 1,000 single answers with no child number. Digits: MNIST (LeCun, Cortes, Burges), CC BY-SA 3.0. 3D: three.js, MIT. Fonts: Anek and Kalam, SIL Open Font License. Design rules drawn from the public design skills by Emil Kowalski, Impeccable and Taste, and pages reviewed with Impeccable's critique and checker.

**Use of AI:** Claude helped with the research, code, writing, Hindi and design. The tool itself makes no calls to any AI service.
