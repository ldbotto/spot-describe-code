# Spot, Describe, Code: a congenital conditions skills lab

A skills lab for health workers. Adapted by the International Center on Birth Defects (ICBD), 2027, from *Birth defects surveillance: quick reference handbook of selected congenital anomalies and infections* (WHO, 2020, CC BY-NC-SA 3.0 IGO).

ICBD is the Study Center of the International Clearinghouse for Birth Defects Surveillance and Research (ICBDSR).

**Try it: https://ldbotto.github.io/spot-describe-code/** (test version)

To run it on your own computer, open `index.html` in a browser. It needs no installation, and works offline (with a system font instead of the web font). Keep the folder together when you copy it.

## Changing the content

All questions, cards and drill content are in four files. No other code needs to change.

| File | Holds |
| --- | --- |
| `content-cards.js` | Units, study cards, the context sentence for each card (`CTX`), ICD-10 codes for the code set |
| `content-questions.js` | Question bank |
| `content-cases.js` | Look-alike sorts and case files |
| `content-drills.js` | Point to it, Code it or not, Syndrome match, Clue by clue |

- In questions and cases, the correct option (or options) come first. The app shuffles them.
- Every question shows a context line: the card's name and its `CTX` sentence. Add `cx: ['label', 'sentence']` to a question to replace that line when it would give the answer away.
- `p` is the printed handbook page. The PDF page is the printed page plus 6.
- Keep each question's id when you edit it, because learners' progress is stored by id. Give a new question a new id.

### Adding a picture to "Point to it"

1. Put the picture in `img/` as a JPG.
2. Add a line to `SPOTS` in `content-drills.js`. `at` holds the target as an ellipse: centre x, centre y, half-width and half-height, all in percent of the picture.

Patient photographs work in the same way. The ones in the handbook belong to third parties, so get permission from each owner first.

## Known points in the source

- Handbook Fig. 29: the drawing of type E looks like type D, which contradicts the text (type E is a fistula without atresia). The app does not use the type E drawing.
- Zika: the handbook codes P35.8 with Q02. Later ICD-10 versions have P35.4, congenital Zika virus disease. The Zika card says so.

## Licence

CC BY-NC-SA 3.0 IGO, as the handbook requires for adaptations. Do not add the WHO logo or suggest WHO endorsement.
Drawings are the CDC/NCBDDD ones in the handbook. Patient photographs are not used.
The footer logo is `img/icbdsr-logo.png`. To change it, replace that file.
