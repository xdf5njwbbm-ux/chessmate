# Curriculum source

Everything a learner reads in Learn, Practice and the level tests is written here and compiled into
`supabase/migrations/20261211000200_curriculum_seed_uk.sql` by `npm run content`.

## Lesson files (`a1.txt` … `b2.txt`)

```
# lesson a1-01 | greetings | Hello! | Привіт!
summary: One line shown in the lesson list.
intro: A short paragraph shown before the lesson starts.

## dialogue: Title of the section          (or "## phrases: Title")
Анна: Привіт!|Hi! Як|how справи?|(are)_things = Hi! How are you?
  > Optional note about the line above.
@formal Добрий|good день!|day = Hello! (formal)

## grammar: Title
A paragraph of explanation. **bold** is allowed.
ex: Я граю. = I play.

## drills
? Я ___ в шахи. | граю | граєш, грає, грають | I play chess.
  > граєш: Граєш is the ти form. With я use граю.
  > грає: Грає is the він/вона form. With я use граю.
  > грають: Грають is the вони form. With я use граю.

## vocab
привІт | hi | interjection | optional note
```

* A sentence line is `tokens = English`. Each token is `ukrainian|gloss`; underscores in a gloss are spaces.
  A token without `|` (for example a dash) has no gloss.
* `хотів{хотіла}|wanted` gives the masculine and feminine forms of a word. The app shows the form the
  learner chose in Settings and lets them reveal the other.
* `@formal`, `@informal` and `@spoken` mark register.
* Every wrong drill option needs a `> option: why` line. It's shown when a learner picks that option
  (in lessons and in the quick questions during games). The build fails if one is missing.
* In vocab, the stressed vowel is written in capitals (`пішАк` → піша́к). `^` capitalises the word.

## Other files

* `tests.txt` — placement and level tests (`*` marks the correct option).
* `scenarios.txt` — guided conversations (used when the AI tutor is off) and AI tutor scenarios.
* `pronunciation.txt` — pronunciation milestones A1–B2.
