// Your method (9 Dec 2026, her ask): the app built for women on hormonal birth control, a copper IUD, coming off it,
// or with irregular cycles. One page that adapts to her: where she is, four small things that help her method work
// for her today, the nutrients it uses up (food first, safe doses), how it treats her, what's normal, when to act,
// and which tests to ask for. Calm, honest, never pushing her on or off anything.

// which version of the page she sees
export const METHOD_NAMES = {
  pill: ['Your pill', 'The pill'], hiud: ['Your hormonal IUD', 'Hormonal IUD'], implant: ['Your implant', 'Implant'],
  shot: ['Your shot', 'The shot'], ring: ['Your ring', 'The ring'], patch: ['Your patch', 'The patch'],
  copper: ['Your copper IUD', 'Copper IUD'], off: ['Coming off', 'Coming off'], irregular: ['Your irregular cycle', 'Irregular cycle'],
};
// "Implant, shot, ring or patch" is one answer in the setup, so she picks which one on her page
export const OTHER_KINDS = [['implant', 'Implant', '💪'], ['shot', 'Shot', '💉'], ['ring', 'Ring', '⭕'], ['patch', 'Patch', '🩹']];

// four daily ticks per version: [key, label, emoji]
export const MH_HABITS = {
  pill: [['time', 'Pill at the same time', '⏰'], ['b', 'B vitamin food', '🥚'], ['mg', 'Magnesium food', '🎃'], ['gut', 'Fibre and ferments', '🥬']],
  hiud: [['iron', 'Iron with vitamin C', '🥩'], ['mg', 'Magnesium food', '🎃'], ['move', '30 minutes moving', '🚶‍♀️'], ['bed', 'In bed by 11', '🌙']],
  implant: [['b', 'B vitamin food', '🥚'], ['protein', 'Protein every meal', '🍳'], ['move', '30 minutes moving', '🚶‍♀️'], ['bed', 'In bed by 11', '🌙']],
  shot: [['bone', 'Calcium food', '🥛'], ['sun', 'Daylight on your skin', '☀️'], ['lift', 'Strength or jumping', '💪'], ['b', 'B vitamin food', '🥚']],
  ring: [['b', 'B vitamin food', '🥚'], ['mg', 'Magnesium food', '🎃'], ['gut', 'Fibre and ferments', '🥬'], ['move', '30 minutes moving', '🚶‍♀️']],
  patch: [['b', 'B vitamin food', '🥚'], ['mg', 'Magnesium food', '🎃'], ['gut', 'Fibre and ferments', '🥬'], ['move', '30 minutes moving', '🚶‍♀️']],
  copper: [['iron', 'Iron with vitamin C', '🥩'], ['warm', 'Warm, cooked meals', '🍲'], ['mg', 'Magnesium food', '🎃'], ['bed', 'In bed by 11', '🌙']],
  off: [['b', 'Folate and B12 food', '🥚'], ['zinc', 'Zinc food', '🦪'], ['protein', 'Protein first', '🍳'], ['sign', 'Check your discharge', '💧']],
  irregular: [['protein', 'Protein every meal', '🍳'], ['walk', 'Walk after a meal', '🚶‍♀️'], ['eat', 'No skipped meals', '🥣'], ['bed', 'In bed by 11', '🌙']],
};

// what each method uses up, and the food that gives it back: [nutrient, why, foods, safe dose if she wants a supplement]
const N = {
  b6: ['B6', 'mood and calm', 'potatoes, bananas, salmon, chickpeas', 'Food first. As a supplement: up to 25 mg a day.'],
  b12: ['B12', 'energy and nerves', 'eggs, liver, raw milk, fish, beef', 'Food first. As a supplement: 25 to 250 µg a day.'],
  folate: ['Folate', 'cell repair, and ready for a baby one day', 'leafy greens, liver, avocado, lentils', 'As a supplement: 400 µg folate a day (methylfolate is gentle).'],
  b2: ['B2', 'turning food into energy', 'raw milk, eggs, almonds, mushrooms', 'Food is enough for almost everyone.'],
  mg: ['Magnesium', 'sleep, cramps and calm', 'pumpkin seeds, cacao, greens, almonds', 'As a supplement: 200 to 300 mg glycinate in the evening.'],
  zinc: ['Zinc', 'skin, immunity and ovulation', 'oysters, beef, pumpkin seeds, eggs', 'As a supplement: 10 to 15 mg with food, not above 25 mg without your doctor.'],
  se: ['Selenium', 'thyroid and cell protection', '1 or 2 Brazil nuts, eggs, fish', 'Two Brazil nuts a day is plenty. Don’t add pills on top.'],
  c: ['Vitamin C', 'skin, iron uptake, stress', 'kiwi, peppers, citrus, berries', 'Food covers it. As a supplement: up to 500 mg a day.'],
  e: ['Vitamin E', 'skin and cell protection', 'sunflower seeds, almonds, olive oil', 'Food first. Skip high-dose pills.'],
  iron: ['Iron', 'energy, hair and breath', 'red meat, liver, lentils with vitamin C', 'Only after a low ferritin test, at the dose your doctor gives.'],
  ca: ['Calcium', 'strong bones', 'raw milk, cheese, sardines with bones, sesame', 'Food first. As a supplement: up to 500 mg at a time.'],
  d: ['Vitamin D', 'bones, mood and immunity', 'daylight, eggs, oily fish', 'In winter: 1,000 IU (25 µg) a day, more only after a blood test.'],
};
export const MH_NUTRIENTS = {
  pill: ['b6', 'b12', 'folate', 'mg', 'zinc', 'se', 'c', 'e', 'b2'],
  ring: ['b6', 'b12', 'folate', 'mg', 'zinc', 'se', 'c'],
  patch: ['b6', 'b12', 'folate', 'mg', 'zinc', 'se', 'c'],
  hiud: ['iron', 'mg', 'b6', 'zinc'],
  implant: ['b6', 'b12', 'folate', 'mg', 'd'],
  shot: ['ca', 'd', 'mg', 'b12', 'folate'],
  copper: ['iron', 'c', 'zinc', 'mg'],
  off: ['folate', 'b12', 'zinc', 'mg', 'b6', 'se'],
  irregular: ['mg', 'zinc', 'd', 'folate', 'iron'],
};
export const NUTRIENT = N;
export const MH_NUT_LINE = {
  pill: 'The pill raises your need for these, so a little extra keeps you topped up.',
  ring: 'The ring carries the same hormones as the pill, so it uses the same nutrients.',
  patch: 'The patch carries the same hormones as the pill, so it uses the same nutrients.',
  hiud: 'Mostly local hormones, so few nutrients are used up. Iron and magnesium help with spotting and cramps.',
  implant: 'A steady progestin. Keep the basics full so mood and energy stay even.',
  shot: 'The shot lowers estrogen, which thins bone a little. Calcium, vitamin D and lifting protect it.',
  copper: 'Periods are often heavier with copper, so iron goes out faster. Refill it every cycle.',
  off: 'Years on hormones can leave stores low. Refilling them helps your first natural cycles.',
  irregular: 'These help your brain and ovaries talk again, whatever is behind your irregular cycle.',
};

// how it may treat her: chips she can tap today, logged as `mfx`
export const MH_FX = {
  common: [['mood', 'Low mood', '🌧️'], ['libido', 'Low desire', '💤'], ['head', 'Headache', '🤕'], ['skin', 'Breakouts', '🫧'], ['bloat', 'Bloating', '🎈'], ['spot', 'Spotting', '🩸'], ['breast', 'Tender breasts', '🍒'], ['tired', 'Tired', '🥱']],
  hiud: [['cramp', 'Cramps', '🌀']], copper: [['cramp', 'Cramps', '🌀'], ['heavy', 'Heavy flow', '🌊']], implant: [['arm', 'Sore arm', '💪']],
  off: [['hair', 'Hair shedding', '💇‍♀️'], ['mucus', 'Stretchy discharge', '💧']], irregular: [['mucus', 'Stretchy discharge', '💧'], ['hair', 'Extra hair', '🪒']],
};

// the hero line for each version
export const MH_HERO = {
  pill: 'One pill a day pauses egg release. Your own estrogen and progesterone stay low and steady.',
  hiud: 'A tiny T in your womb releases a progestin right where it works. Many women still have a cycle and ovulate.',
  implant: 'A small rod in your arm releases a steady progestin for 3 years. It pauses egg release for most.',
  shot: 'One injection every 12 weeks pauses egg release. Bleeding often fades over the first year.',
  ring: 'A soft ring releases the same hormones as the pill for 3 weeks, then a ring-free week.',
  patch: 'A patch you change every week releases the same hormones as the pill, then a patch-free week.',
  copper: 'No hormones at all. Your natural cycle keeps running, so the whole app works for you.',
  irregular: 'Your cycle moves more than most. That is information, not failure. Let’s find your pattern.',
};

// what's normal, short first, more behind a tap: { k, t, big, bigS, s, short[], more[], study? }
export const MH_TOPICS = {
  hiud: [
    { k: 'cycle', t: 'Your cycle on it', big: 'local', bigS: 'the hormone works mostly in your womb', s: 'Many still ovulate',
      short: ['The hormone works mostly in your womb, not your whole body.', 'Many women still release an egg, so PMS and a cycle can stay.'],
      more: ['The progestin thickens the mucus at the cervix and keeps the lining thin. That is how it prevents pregnancy. Your ovaries keep working for most women, especially on the lower-dose IUDs.', 'So your phases can still matter: track your mood and energy, and the app learns your rhythm even if you hardly bleed.'], },
    { k: 'bleed', t: 'Bleeding', big: '3–6 mo', bigS: 'of spotting, then it settles', s: 'Spotting first, then lighter',
      short: ['Irregular spotting is normal for the first 3 to 6 months.', 'After that, periods are usually much lighter, and some stop.'],
      more: ['No bleeding on a hormonal IUD is safe: the lining simply stays thin. It doesn’t build up anywhere.', 'Iron food on spotting days helps you not run low. Log every spotting day so you can see it fade month by month.'] },
    { k: 'strings', t: 'Check the strings', big: '1×', bigS: 'a month, after your period', s: 'A small monthly check',
      short: ['Once a month, feel for the soft threads high in your vagina.', 'Can’t feel them, or feel hard plastic? Use condoms and see your doctor.'],
      more: ['Wash your hands, squat or sit, and reach gently to your cervix. The threads feel like fishing line. They often curl up and hide; that alone is not a problem, but your doctor can check with a quick scan.'] },
    { k: 'skin', t: 'Skin and mood', big: '3 mo', bigS: 'to see how skin and mood settle', s: 'Listen to how you feel',
      short: ['The progestin can make skin oilier for some women.', 'Low mood that lasts is worth a talk with your doctor.'],
      more: ['Steady blood sugar, zinc food and a gentle skincare routine help most. If your mood drops and stays low, it isn’t in your head: a different method can feel very different.'] },
    { k: 'when', t: 'How long it lasts', big: '3–8 yrs', bigS: 'depending on the brand', s: 'Know your change date',
      short: ['Mirena lasts up to 8 years, Kyleena 5, Jaydess 3.', 'After removal, your own cycle comes back within weeks.'],
      more: ['Write down the day it went in. You can have it out any time, and you can get pregnant in your very first cycle after.'] },
  ],
  implant: [
    { k: 'bleed', t: 'Bleeding', big: '1 in 5', bigS: 'stop bleeding altogether', s: 'Hard to predict',
      short: ['Some bleed rarely, some often, some not at all.', 'The pattern in your first 3 months often tells you what comes next.'],
      more: ['Frequent or long bleeding is the most common reason women have it out. Your doctor can often settle it with a short course of tablets, so ask before you give up on it.'] },
    { k: 'mood', t: 'Mood and skin', big: '3 mo', bigS: 'to see how it suits you', s: 'Give it time, then decide',
      short: ['Mood, skin and desire can change, for better or worse.', 'Log how you feel. After 3 months you’ll see the real picture.'],
      more: ['If low mood stays, tell your doctor. Feeling flat is a real side effect, and switching method is a fair choice.'] },
    { k: 'when', t: 'How long it lasts', big: '3 yrs', bigS: 'then change it', s: 'Know your change date',
      short: ['It works for 3 years from the day it went in.', 'Once it’s out, egg release returns within weeks.'],
      more: ['Feel it under your skin now and then. If you can’t feel it any more, use condoms and see your doctor.'] },
  ],
  shot: [
    { k: 'bone', t: 'Protect your bones', big: '12 wks', bigS: 'between shots', s: 'Calcium, vitamin D, lifting',
      short: ['The shot lowers your estrogen, so bone thins a little while you use it.', 'Calcium food, daylight and strength training protect it.'],
      more: ['Most of the bone comes back after you stop. Doctors usually review the shot after 2 years. Jumping, lifting and walking all tell your bones to stay strong.'],
      study: ['Bone after the shot', '2 yrs', 'Kaunitz 2008 · Contraception', 'Bone density dropped while women used the shot and largely recovered after they stopped.'] },
    { k: 'next', t: 'Your next shot', big: '13 wks', bigS: 'latest, to stay covered', s: 'Mark the day',
      short: ['Every 12 weeks, and no later than 13.', 'Late? Use condoms and ask about a pregnancy test.'],
      more: ['Put the date in your calendar the day you get each shot. The app counts down for you when you add it below.'] },
    { k: 'after', t: 'If you stop', big: '10 mo', bigS: 'on average for fertility to return', s: 'It takes longer to wear off',
      short: ['The shot takes the longest of all methods to leave your body.', 'Periods and fertility can take up to a year to come back.'],
      more: ['If you want a baby within a year or two, talk to your doctor about a method that wears off faster.'] },
  ],
  ring: [
    { k: 'how', t: 'How to use it', big: '3 wks', bigS: 'in, then 1 week out', s: 'One ring a month',
      short: ['Put it in, leave it for 3 weeks, then take it out for a week.', 'You bleed in the ring-free week, just like a pill break.'],
      more: ['If it falls out, rinse it in cool water and put it back within 48 hours. Longer than that, check the leaflet: you may need condoms for 7 days.'] },
    { k: 'normal', t: 'What’s normal', big: '3 mo', bigS: 'for side effects to settle', s: 'The first months',
      short: ['Spotting, tender breasts and headaches often fade within 3 months.', 'More discharge is common and usually harmless.'],
      more: ['Itching, a strong smell or burning is different: that can be an infection, so see your doctor.'] },
  ],
  patch: [
    { k: 'how', t: 'How to use it', big: '1 a week', bigS: 'for 3 weeks, then a week off', s: 'Same day each week',
      short: ['Change it on the same weekday for 3 weeks, then take a week off.', 'Move it to a new clean, dry spot each time.'],
      more: ['If it comes loose for more than 48 hours, put on a new one and use condoms for 7 days. Body lotion under it stops it sticking.'] },
    { k: 'normal', t: 'What’s normal', big: '3 mo', bigS: 'for side effects to settle', s: 'The first months',
      short: ['Skin redness under the patch, tender breasts and headaches often fade.', 'The patch gives a little more estrogen than most pills.'],
      more: ['That is why clot warning signs matter a little more on the patch. Read them below and know them.'] },
  ],
  copper: [
    { k: 'cycle', t: 'Your natural cycle', big: '0', bigS: 'hormones, fully you', s: 'The whole app works for you',
      short: ['You still ovulate and have all four phases.', 'Every phase plan in the app fits you as it is.'],
      more: ['Copper stops sperm from reaching the egg. It doesn’t touch your hormones, so your energy, mood and food can follow your cycle like any natural cycle.'] },
    { k: 'flow', t: 'Heavier periods', big: '3–6 mo', bigS: 'when flow and cramps are strongest', s: 'Iron and warmth',
      short: ['Periods are often heavier and a little longer, most of all in the first months.', 'Refill iron every cycle, and keep food warm on bleed days.'],
      more: ['Soaking a pad or tampon every hour for several hours, or periods over 8 days, is worth a doctor visit and a ferritin test. Heat on your belly, magnesium food and ginger tea ease cramps.'] },
    { k: 'strings', t: 'Check the strings', big: '1×', bigS: 'a month, after your period', s: 'A small monthly check',
      short: ['Once a month, feel for the soft threads high in your vagina.', 'Can’t feel them? Use condoms and see your doctor.'],
      more: ['Copper IUDs last 5 to 10 years depending on the model. Note the day it went in.'] },
  ],
  off: [
    { k: 'first', t: 'Your first bleed', big: '2–7 days', bigS: 'after your last pill', s: 'Not a real period yet',
      short: ['The first bleed comes from the hormone drop, like a pill break.', 'Your first real period follows your first egg release.'],
      more: ['Count your cycles from your first real period, not this bleed. Log both: the app learns your own rhythm from there.'] },
    { k: 'back', t: 'Your cycle coming back', big: '3 mo', bigS: 'for most cycles to settle', s: 'Longer at first is normal',
      short: ['The first cycles are often longer or uneven.', 'Most women have a regular cycle within 3 months, nearly all within a year.'],
      more: ['Your brain and ovaries have to find each other again. Real meals, sleep and calm help them most. Clear, stretchy discharge is the first sign your egg release is back.'],
      study: ['Fertility after the pill', '3 mo', 'Girum 2018 · Contraception and Reproductive Medicine', 'In a review of 22 studies, 83% of women who stopped the pill were pregnant within 12 months, about the same as after other methods.'] },
    { k: 'skin', t: 'Skin and hair', big: '3–6 mo', bigS: 'when breakouts peak, then calm', s: 'A rebound, not forever',
      short: ['The pill kept your skin oil low. When it stops, breakouts can flare for a while.', 'Zinc food, steady blood sugar and gentle skincare help.'],
      more: ['Some women shed more hair around month 3. It grows back. Protein, iron and zinc feed it. If skin or hair keeps getting worse after 6 months, ask about PCOS.'] },
    { k: 'mood', t: 'Mood, desire and PMS', big: '2', bigS: 'sides: often brighter, sometimes PMS returns', s: 'Getting to know you again',
      short: ['Many women feel more like themselves, with more desire.', 'Your real PMS comes back too. The app helps you plan around it.'],
      more: ['Track your mood daily for the first 3 cycles. You’ll see your own pattern, maybe for the first time since your teens.'] },
    { k: 'baby', t: 'Not trying for a baby?', big: 'day 1', bigS: 'you can be fertile right away', s: 'Protect yourself from day one',
      short: ['You can release an egg in your very first cycle.', 'Use condoms or a copper IUD if you don’t want to get pregnant.'],
      more: ['Fertility returns fast after the pill, ring, patch, implant and IUD. Only the shot takes longer.'] },
  ],
  irregular: [
    { k: 'predict', t: 'How we predict yours', big: 'a range', bigS: 'not one exact day', s: 'A window, honestly',
      short: ['With a cycle that moves, we show a window, not a promise.', 'Every period you log makes the window tighter.'],
      more: ['Signs beat calendars: clear, stretchy discharge, a positive ovulation test or a small temperature rise tell you more than any date. Log them and the app moves your phases with you.'] },
    { k: 'signs', t: 'Signs of egg release', big: '3', bigS: 'signs your body gives', s: 'Read your own body',
      short: ['Clear, stretchy discharge, like raw egg white.', 'A positive LH test strip, then a small rise in morning temperature.'],
      more: ['After egg release your temperature rises by about 0.2 to 0.5 °C and stays up until your period. Your period usually comes about 12 to 14 days after egg release, whatever the length before it.'] },
    { k: 'pcos', t: 'If it’s PCOS', big: '1 in 10', bigS: 'women have PCOS', s: 'Steady blood sugar first',
      short: ['Protein with every meal, a short walk after, strength twice a week.', 'Spearmint tea and inositol have gentle research behind them.'],
      more: ['PCOS often means insulin is high, which pushes the ovaries to make more testosterone and skip egg release. Calming insulin is the strongest lever: real meals, protein first, movement after eating, enough sleep.', 'Inositol: studies used 2 g myo-inositol twice a day with folic acid for 3 to 6 months. Ask your doctor first if you take diabetes medicine.'],
      study: ['Inositol in PCOS', '3 mo', 'Unfer 2017 · Endocrine Connections', 'Across trials, myo-inositol helped restore egg release and regular cycles in many women with PCOS.'] },
    { k: 'stress', t: 'Stress and under-eating', big: '1st', bigS: 'thing your body pauses', s: 'Your brain needs to feel safe',
      short: ['Too little food, hard training or long stress can delay egg release.', 'Three real meals, gentler training and sleep bring it back.'],
      more: ['Your brain only starts a cycle when it feels fed and safe. Skipping breakfast, very low carbs or lots of cardio can all stretch your cycle.'] },
    { k: 'other', t: 'Other reasons', big: '4', bigS: 'common causes to rule out', s: 'Thyroid, prolactin, age, a baby',
      short: ['An under- or overactive thyroid, high prolactin, the years before menopause, breastfeeding.', 'A simple blood test rules most of them in or out.'],
      more: ['Cycles in the first years after your first period, and in your 40s, are naturally less regular. Very irregular cycles at any age are worth one check-up.'] },
  ],
};

// see a doctor (first list) and get help now (second): per version
const ACHES = [['Right away', 'Strong belly or chest pain, short of breath, or coughing blood'], ['Right away', 'A sudden bad headache, blurred sight or numbness'], ['Right away', 'One leg swollen, warm or painful']];
export const MH_WARN = {
  pill: [...ACHES, ['Soon', 'Migraines with flashing lights: the combined pill isn’t safe then'], ['Soon', 'Low mood that stays for 2 weeks or more']],
  ring: [...ACHES, ['Soon', 'Migraines with flashing lights'], ['Soon', 'Itching, burning or a strong smell']],
  patch: [...ACHES, ['Soon', 'Migraines with flashing lights'], ['Soon', 'Low mood that stays for 2 weeks or more']],
  hiud: [['Right away', 'Strong belly pain with fever'], ['Right away', 'A positive pregnancy test'], ['Soon', 'Can’t feel the strings, or feel hard plastic'], ['Soon', 'Pain during sex, or new strong cramps'], ['Soon', 'Low mood that stays for 2 weeks or more']],
  copper: [['Right away', 'Strong belly pain with fever'], ['Right away', 'A positive pregnancy test'], ['Soon', 'Soaking a pad every hour for several hours'], ['Soon', 'Can’t feel the strings'], ['Soon', 'Feeling dizzy or out of breath on light days']],
  implant: [['Right away', 'Numb or tingling arm, or you can’t feel the rod'], ['Soon', 'Bleeding that won’t stop'], ['Soon', 'Low mood that stays for 2 weeks or more']],
  shot: [['Right away', 'Strong belly pain'], ['Soon', 'Very heavy or long bleeding'], ['Soon', 'More than 13 weeks since your last shot'], ['Soon', 'Low mood that stays for 2 weeks or more']],
  off: [['Soon', 'No period 3 months after stopping'], ['Soon', 'Breakouts or new hair growth getting worse after 6 months'], ['Soon', 'Milky discharge from your nipples'], ['Soon', 'A positive pregnancy test']],
  irregular: [['Soon', 'Fewer than 8 periods a year'], ['Soon', 'Cycles shorter than 21 or longer than 45 days'], ['Soon', 'Bleeding between periods or after sex'], ['Soon', 'New hair on your face, chin or belly']],
};
export const MH_TESTS = {
  pill: [['Blood pressure', 'Once a year on the combined pill'], ['Ferritin, B12, folate', 'If you’re tired'], ['Vitamin D', 'In winter']],
  ring: [['Blood pressure', 'Once a year'], ['Ferritin, B12', 'If you’re tired']],
  patch: [['Blood pressure', 'Once a year'], ['Ferritin, B12', 'If you’re tired']],
  hiud: [['Ferritin', 'If you spot a lot'], ['A quick scan', 'If you can’t feel the strings']],
  copper: [['Ferritin and blood count', 'If your periods are heavy'], ['A quick scan', 'If you can’t feel the strings']],
  implant: [['Ferritin', 'If you bleed often'], ['Vitamin D, B12', 'If you’re tired']],
  shot: [['Vitamin D', 'Each winter'], ['Bone density', 'If you use it longer than 2 years']],
  off: [['TSH and prolactin', 'If no period by 3 months'], ['FSH, LH, estradiol', 'To see how your ovaries restart'], ['Testosterone, SHBG', 'If skin or hair gets worse'], ['Ferritin, B12, vitamin D', 'To refill what ran low']],
  irregular: [['TSH', 'Thyroid'], ['Prolactin', 'A hormone that can pause egg release'], ['LH, FSH, testosterone, SHBG', 'For PCOS'], ['Fasting insulin and glucose', 'For blood sugar'], ['A pelvic scan', 'To look at your ovaries']],
};

// coming off: the first 6 months, week by week: [from day, title, line]
export const OFF_STEPS = [
  [0, 'Your first bleed', 'A bleed usually comes 2 to 7 days after you stop. It is the hormone drop, not a real period yet.'],
  [8, 'Your body restarts', 'Your brain wakes your ovaries again. Real meals, sleep and calm help them find each other.'],
  [21, 'Watch for your first egg release', 'Clear, stretchy discharge means your egg release is coming back. Log it.'],
  [35, 'Your first real period', 'It usually comes 4 to 8 weeks after you stopped. Tap it in and the app maps your cycle.'],
  [60, 'Finding your rhythm', 'Cycles can run long or uneven for a while. Skin may flare: zinc food and steady blood sugar help.'],
  [90, 'Three months in', 'Most cycles have settled. No period yet? See your doctor for a simple blood test.'],
  [180, 'Fully you', 'Your own rhythm, your own PMS, your own peak days. The app now plans around the real you.'],
];
// how long fertility usually takes after each method (days), for the coming-off countdown
export const OFF_BACK = { pill: 90, ring: 90, patch: 90, hiud: 30, implant: 30, shot: 300, other: 90 };

// irregular: why it may be (her picks)
export const IRR_WHY = [['pcos', 'PCOS', '🫧'], ['thyroid', 'Thyroid', '🦋'], ['stress', 'Stress', '🌪️'], ['food', 'Eating little or training hard', '🥗'], ['off', 'Came off birth control', '💊'], ['baby', 'After a baby', '🍼'], ['peri', 'In my 40s', '🍂'], ['unsure', 'Not sure', '❓']];
