# Translation brief: Underskin (Spanish + Korean)

Underskin is a calm, premium cycle and hormone app for ambitious women. It helps her know when to push and when to slow down:
her cycle, hormones day by day, food for each phase (raw-first, whole food, Traditional Chinese Medicine), breathing,
rituals, a partner view, and "Letters From Your Body" (short, loving letters her body writes to her each morning).
The voice is a wise, warm friend: short sentences, plain words, never clinical, never preachy, never salesy.

## The one rule that matters most
It must read as if it were **written** in Spanish / Korean by a native writer with taste, not translated.
The owner's words: "very natural, touching words should not sound like AI or cringe."
If a literal translation sounds stiff, rewrite the sentence so it lands the same way for a native reader.
Shorter is better than longer. UI labels must stay short (buttons, tabs, pills are small).

## Korean (ko)
- Warm, everyday polite style: 해요체 (…해요, …예요, …세요). Never 합니다체 except fixed legal text. Never 반말.
- **Never use 당신.** Address her implicitly (Korean drops the subject) or with the name placeholder.
- Sound like a modern Korean wellness / beauty brand (soft, clean, a little poetic where the English is poetic). No translationese
  (avoid 것이다/~에 대한/~를 통해 chains, avoid overusing 당신의/여러분/우리의), no over-the-top 💕 sweetness beyond the English.
- Common health terms the way Korean women say them: 생리 (period), 생리 주기, 배란, 황체기, 난포기, 에스트로겐, 프로게스테론, PMS(생리 전 증후군),
  한의학 for Traditional Chinese Medicine. Food names as Koreans know them (케피어, 비살균 우유 for raw milk, never 생우유).
- Buttons: short nouns or 해요체 verbs (저장, 시작하기, 더 보기). Section titles: short noun phrases.

## Spanish (es)
- Natural, friendly **tú**. Neutral international Spanish that reads well in Spain and Latin America (avoid vosotros and strongly
  regional slang; "celular/móvil" → prefer "teléfono").
- Warm but not saccharine; no "¡querida!" unless the English is that affectionate. Keep English brevity; avoid long noun chains.
- Health terms: regla/período (use "regla" in warm, everyday lines and "período" in neutral/info lines), ciclo, ovulación,
  fase folicular/lútea, estrógeno, progesterona, SPM, Medicina Tradicional China.
- Use correct ¿? ¡! and typographic quotes “ ” only if the English has quotes.

## Placeholders (must be kept exactly)
- `{0}`, `{1}` … are numbers, dates, month/weekday names or her name. Keep every one, move them where the grammar needs.
  A `{n}` next to "day", "min", "g", "mg" is a number. A `{n}` at the start of a greeting or after a comma is usually her name.
- `<t0>…</t0>` wraps a styled piece (bold, a coloured word, a link). Keep each tag pair, put the matching words inside, you may
  move it. Empty pairs like `<t0></t0>` are decorative dots: keep them where they are.
- `<x0/>` is an icon, picture or line break. Keep each one, normally in the same position (icons at the start stay at the start).
- Do not add or drop placeholders, do not translate inside the tag names.

## Keep as is
- Brand: Underskin, underskin™, Under the Skin. Units, doses and numbers exactly as given (never change a dose).
- Recipe and dish names: translate naturally (they are names of dishes, keep them appetizing, not literal).
- Country names, month names: translate normally.
- Emojis stay.

## Content rules (also in translation)
- No long dashes (— or –) anywhere. Use a comma, a colon or a new sentence.
- Never tell her to cut tea or coffee. Never add claims, warnings or advice that are not in the English.
- Supplement, herb and tea doses and cautions must stay exactly as safe as the English.

## Output
A JSON object: each English string exactly as given (the key) → its translation. Valid JSON, UTF-8, nothing else in the file.

## German (de), added 10 Dec 2026
- Informal **du**, always lower case (du, dich, dir, dein). Never Sie/Ihnen/Ihr as address. Warm, modern, like a German wellness or beauty brand
  talking to a friend: light, clear, never stiff, never Amtsdeutsch, no translationese (avoid "bezüglich", "hinsichtlich", noun chains with "-ung").
- German runs long: keep buttons, tabs, pills and titles SHORT (pick the shorter word: "Speichern", "Mehr", "Weiter", "Los geht's").
- She is a woman: feminine forms where a word describes her (Anfängerin, Partnerin only if the English means a female partner). A partner of unknown
  gender stays "dein Partner" / "deine Partnerin" only when the English makes it clear; otherwise rephrase ("die Person, die du liebst").
- Names: "{0}'s rhythm" → "Rhythmus von {0}" (never guess the genitive -s).
- Dates: keep date placeholders in the English order; the app puts German dates in order itself.
- Health words the way German women say them: Periode / Tage (warm lines), Menstruation (info lines), Zyklus, Eisprung, Follikelphase,
  Lutealphase, Östrogen, Progesteron, Testosteron, LH, FSH, PMS, Traditionelle Chinesische Medizin (TCM).
- Glossary (use these every time): raw milk = Rohmilch · bone broth = Knochenbrühe · inner season = innere Jahreszeit (inner winter/spring/summer/
  autumn = innerer Winter/Frühling/Sommer/Herbst) · Letters From Your Body = Briefe von deinem Körper · check-in = Check-in · Today = Heute ·
  Calendar = Kalender · Log = Eintragen · Insights = Einblicke · Profile = Profil · Day = Tag · period = Periode · cycle = Zyklus · ovulation = Eisprung ·
  egg release = Eisprung · fertile = fruchtbar · spotting = Schmierblutung · cramps = Krämpfe · cravings = Heißhunger · bloating = Blähbauch ·
  breathing = Atmen/Atemübung · ritual = Ritual · seed cycling = Seed Cycling · Push or slow down? = Gas geben oder runterfahren? · glow = Glow ·
  your oak = deine Eiche · quest = Aufgabe · streak = Serie · XP = XP · free trial = kostenlose Testphase · Yearly/Monthly/Lifetime = Jährlich/Monatlich/Lebenslang.
- Never the words "Gottes Nahrung" (the food philosophy is never named). No long dashes (– or —), even though German likes them: use a comma, colon or new sentence.

## Romanian (ro), added 15 Dec 2026 (French parked for now)
- Informal **tu** (tu, te, ție, tău/ta), never dumneavoastră. Warm, modern, like a Romanian wellness or beauty brand talking to a friend:
  light, clear, simple words, no stiff bureaucratic Romanian, no needless anglicisms.
- Always correct diacritics with comma-below: ș ț (never ş ţ), plus ă â î.
- Romanian runs a bit long: keep buttons, tabs, pills and titles SHORT ("Salvează", "Mai mult", "Continuă", "Hai să începem").
- She is a woman: feminine agreement where a word describes her (pregătită, obosită, începătoare). A partner of unknown gender: rephrase
  ("persoana pe care o iubești") unless the English makes it clear.
- Names: rephrase so the name needs no case ending: "{0}'s rhythm" → "Ritmul pentru {0}" (never guess -ei/-ului on a name).
- Health terms the way Romanian women say them: menstruație (period; "ciclu" in warm lines is fine), ciclu menstrual, ovulație, faza foliculară /
  luteală, estrogen, progesteron, SPM (sindrom premenstrual), Medicina tradițională chineză (MTC).
- Dates: keep date placeholders in the English order; the app puts Romanian dates in order itself.

## No English left (her rule, 15 Dec 2026)
Every string gets a real translation. Never leave a sentence in English, never copy the English back as the "translation"
(only brand names, units, numbers and emoji stay as they are). Short UI words count too.
