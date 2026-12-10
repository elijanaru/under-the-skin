// Sex & desire page content. Content only, no logic.
// Partner-neutral, shame-free health education. The app is not birth control.

// desire across the cycle; lvl 0..3 (0 low, 3 high)
export const DESIRE = {
  menstrual: {
    lvl: 1,
    t: 'Low and cosy',
    s: 'Hormones are at their lowest, so desire often dips, though some women feel a surprise spark.',
    try: ['Warmth and cuddles with no goal', 'A slow solo moment in a warm bath', 'An orgasm may ease cramps for some']
  },
  follicular: {
    lvl: 2,
    t: 'Waking back up',
    s: 'Rising estrogen lifts energy and curiosity, so desire often climbs a little each day.',
    try: ['Try something new, together or alone', 'Plan a playful, flirty date', 'Notice what feels good and remember it']
  },
  ovulatory: {
    lvl: 3,
    t: 'Peak spark',
    s: 'Estrogen and a little testosterone peak, so desire and confidence often feel easiest now.',
    try: ['Lean into flirting and closeness', 'Say out loud what you want', 'Most fertile days: protect if no baby is the plan']
  },
  luteal: {
    lvl: 1,
    t: 'Slower, needs warm-up',
    s: 'Progesterone rises and desire often fades toward your period. Slower is normal, not a problem.',
    try: ['More time and touch before anything else', 'Lube helps if you feel drier', 'A guilt-free no, or a yes to slow and cosy']
  }
};

// "Is this normal?" quick answers
export const SX_NORMAL = [
  {
    k: 'desire-swings', e: '🌊',
    q: 'Is it normal my desire changes every week?',
    a: 'Yes, desire rising and falling with your cycle is completely normal.',
    more: 'Estrogen and testosterone peak around ovulation, then progesterone calms things down. Low weeks are not a flaw, and you never owe anyone desire.',
    flag: 'Desire that vanishes suddenly for weeks, especially with low mood.'
  },
  {
    k: 'birth-control', e: '💊',
    q: 'Can birth control lower my sex drive?',
    a: 'Sometimes, yes. Hormonal birth control lowers desire for some women.',
    more: 'The pill can lower free testosterone and cause dryness. Many women notice no change, others notice a big one. Another method or pill can help.',
    flag: 'If it bothers you, ask your doctor about other options.'
  },
  {
    k: 'arousal-wet', e: '💧',
    q: 'Is getting wet when I’m turned on normal?',
    a: 'Yes, arousal fluid is your body’s own natural lube.',
    more: 'Clear, slippery fluid when you’re turned on is normal, and so is having very little. The amount changes with your cycle, stress and hydration.',
    flag: ''
  },
  {
    k: 'discharge', e: '🫧',
    q: 'Why does my discharge change during the month?',
    a: 'Usually it’s just your hormones at work.',
    more: 'It’s often sticky after your period, clear and stretchy like egg white near ovulation, then creamy before your period. That’s a healthy pattern.',
    flag: 'A strong smell, itch, burning, or a green, grey or cottage cheese look.'
  },
  {
    k: 'smell', e: '🌷',
    q: 'Is it normal to have a scent down there?',
    a: 'Yes, a mild natural scent is normal and shifts through the month.',
    more: 'Your vagina cleans itself, so skip perfumed washes and douching. Plain water on the outside is enough.',
    flag: 'A strong fishy smell, itching or grey discharge can mean an infection.'
  },
  {
    k: 'orgasm-touch', e: '✨',
    q: 'Can’t orgasm from penetration alone. Is that normal?',
    a: 'Yes, most women need clitoral touch to orgasm.',
    more: 'Only a minority of women orgasm from penetration alone. The clitoris is the main pleasure centre, so adding touch there is normal, not a workaround.',
    flag: ''
  },
  {
    k: 'masturbation', e: '🌸',
    q: 'Is it normal to masturbate, even in a relationship?',
    a: 'Yes, it’s healthy, common and doesn’t mean anything is missing.',
    more: 'Solo pleasure helps you learn what you like, eases stress and can help you sleep. Plenty of women in happy relationships enjoy it.',
    flag: ''
  },
  {
    k: 'period-sex', e: '🩸',
    q: 'Is it okay to have sex on my period?',
    a: 'Yes, if you both feel like it, it’s safe and normal.',
    more: 'Some women feel more sensitive, and some find it eases cramps. STIs can still pass and pregnancy is still possible, so protection still matters.',
    flag: ''
  },
  {
    k: 'cramps-orgasm', e: '🌀',
    q: 'Can an orgasm help period cramps?',
    a: 'Often, yes. Many women find it eases cramps.',
    more: 'Orgasm releases feel-good endorphins and helps the uterus relax afterwards. Solo or with a partner, both count.',
    flag: 'Cramps so strong they stop your day are worth checking for endometriosis.'
  },
  {
    k: 'pregnant-period', e: '🥚',
    q: 'Can I get pregnant on my period?',
    a: 'Yes, it’s less likely but possible.',
    more: 'Sperm can live up to five days, and in short cycles ovulation can come soon after bleeding. There is no day of the cycle you can fully count on.',
    flag: ''
  },
  {
    k: 'bleeding-after', e: '🔴',
    q: 'I bled a little after sex. Is that normal?',
    a: 'Not always. Once can be dryness or friction, but it shouldn’t keep happening.',
    more: 'A small spot after dry or rough sex can happen. Bleeding after sex that repeats needs a check, including a cervical screening.',
    flag: 'Bleeding after sex more than once, or any bleeding after menopause.'
  },
  {
    k: 'pain', e: '🌡️',
    q: 'Should sex ever hurt?',
    a: 'No. Pain during sex is common, but it’s not something to push through.',
    more: 'About 1 in 10 women have painful sex. Dryness, tight muscles and endometriosis are all treatable, and doctors hear about it every day.',
    flag: 'Pain that keeps coming back, deep pain, or a new pain.'
  },
  {
    k: 'mismatched', e: '⚖️',
    q: 'My partner wants sex more than me. Is that normal?',
    a: 'Yes, mismatched desire is one of the most common things couples face.',
    more: 'Neither of you is wrong. Desire shifts with stress, cycles and life. Talking openly and finding other ways to be close takes the pressure off.',
    flag: 'If it causes lasting distress, a sex therapist can really help.'
  },
  {
    k: 'what-counts', e: '💞',
    q: 'Does sex only count if it’s penetration?',
    a: 'No, sex is whatever feels good and wanted for the people involved.',
    more: 'Touch, closeness, solo, with a woman or with a man: it all counts. Pleasure isn’t a ladder with one finish line.',
    flag: ''
  }
];

// solo / masturbation
export const SX_SOLO = {
  lead: 'Solo pleasure is normal, healthy and the best way to learn your own body, single or not.',
  why: [
    ['😌', 'Less stress', 'An orgasm releases feel-good hormones that help your nervous system settle.'],
    ['🌙', 'Better sleep', 'Many women fall asleep faster afterwards, thanks to the relaxed afterglow.'],
    ['🌀', 'Softer cramps', 'It can ease period cramps by helping the uterus relax.'],
    ['🗺️', 'Know yourself', 'What you learn alone makes it easier to say what you like with a partner.']
  ],
  tips: [
    'Clean hands and clean toys, before and after.',
    'A water-based lube helps if things feel dry.',
    'Take your time, there’s no finish line to rush to.',
    'Notice how it feels in different phases of your cycle.',
    'Phone on silent, door closed, full permission to relax.'
  ],
  myths: [
    ['It’s only for single people.', 'Many women in happy relationships enjoy it too.'],
    ['Doing it often is harmful.', 'It’s harmless unless it gets in the way of your life or leaves you sore.'],
    ['It spoils sex with a partner.', 'Knowing your body usually makes shared sex better.']
  ]
};

// make sex better
export const SX_BETTER = [
  ['💧', 'Lube is a friend', 'A little lube makes almost everything more comfortable.',
    'Dryness is common with stress, the pill or the days before your period. Water-based lube works with condoms and toys.'],
  ['⏳', 'More warm-up time', 'Your body often needs more time and touch to feel ready than you think.',
    'Arousal helps the vagina relax, lengthen and get wet, which makes things comfortable. Rushing is the most common reason sex feels meh.'],
  ['🌱', 'Desire can come second', 'For many women, wanting it starts after closeness begins, not before.',
    'This is called responsive desire, and it’s just as normal as the sudden kind. Waiting to feel in the mood first can mean waiting a long time.'],
  ['🧠', 'Body and mind can lag', 'Your body can react before your mind is turned on, or the other way round.',
    'Wetness doesn’t always mean desire, and desire doesn’t always bring wetness. What you feel and say counts, not your body alone.'],
  ['🌸', 'Pelvic floor love', 'Gentle pelvic floor exercises can make sensation and orgasms stronger.',
    'Squeeze as if stopping a pee, hold for a few seconds, then fully let go. Relaxing matters as much as squeezing, especially if sex feels tight.'],
  ['💬', 'Talk about it', 'Saying what feels good is the fastest way to better sex.',
    'Try it outside the bedroom first, when there’s no pressure. A simple “more of that” or “slower” goes a long way.'],
  ['📅', 'Time it with your cycle', 'Plan closeness for the days you naturally feel more spark.',
    'Desire often peaks around ovulation and dips before your period. On low days, slow and cosy can be more than enough.'],
  ['😴', 'Sleep and stress', 'A tired, stressed body rarely feels much desire, and that’s just biology.',
    'One study found each extra hour of sleep raised next-day desire. Lowering stress often helps more than any trick.']
];

// pain during sex
export const SX_PAIN = {
  lead: 'Pain during sex is common, about 1 in 10 women feel it, and doctors hear about it every day. It’s a signal to pause and get help, not something to push through.',
  causes: [
    ['Dryness', 'Too little warm-up, the pill, breastfeeding or perimenopause can leave tissue dry and sore.'],
    ['Muscle tension', 'Tight pelvic floor muscles or vaginismus can make entry hurt. A pelvic floor physio can help a lot.'],
    ['Endometriosis', 'Deep pain, especially around your period, can be a sign. It’s common and too often missed.'],
    ['Infection', 'Thrush, BV or an STI can make sex sting or burn. Most are easy to treat.'],
    ['Position or depth', 'Some angles press on the cervix or ovaries. Changing position or going slower often fixes it.']
  ],
  see: [
    'Pain that keeps coming back, or a new pain you never had before',
    'Bleeding after sex, especially more than once',
    'Discharge that smells, itches or changes colour',
    'Deep pain that lingers after sex, or pain with a fever'
  ]
};

// period sex
export const SX_PERIOD = [
  ['🩸', 'Safe and normal', 'Fine if you both want it. Take out a tampon or cup first, a dark towel helps.'],
  ['🌀', 'May ease cramps', 'Orgasm can relax your uterus and release endorphins, so some women cramp less.'],
  ['🛡️', 'Still protect', 'You can still get pregnant or pass an STI on your period, so protection still matters.'],
  ['🤍', 'Totally optional', 'Wanting a cosy cuddle instead is just as valid. Your body, your call.']
];

// staying safe
export const SX_SAFE = [
  ['📅', 'Not birth control', 'This app isn’t birth control. Sperm lives up to 5 days, so no day of your cycle is risk-free.'],
  ['🧪', 'Get tested', 'STI tests are quick, normal and smart with every new partner, whoever they are.'],
  ['🤝', 'Consent, always', 'Yes can become no at any moment, for you or your partner. Stopping is always okay.'],
  ['🎈', 'Condoms and lube', 'Use water- or silicone-based lube with condoms. Oil-based lube can break latex.']
];

// one line per age group
export const SX_AGE = {
  '16-19': 'Curiosity is normal and there’s no rush. Learn your body, and only do what feels right and wanted.',
  '20-29': 'Desire often follows your cycle clearly now. Stress, sleep and birth control can blur the pattern.',
  '30-39': 'Many women feel more confident and know what they like. Kids, work and sleep matter more than age.',
  '40-44': 'Cycles may start to shift and dryness can begin. Lube and more warm-up time help a lot.',
  '45+': 'Perimenopause can lower desire and bring dryness. Both are treatable, so ask your doctor. Pleasure has no age limit.'
};

// when birth control is hormonal
export const SX_BC = [
  'Hormonal birth control can lower desire or cause dryness for some women, while others feel no change.',
  'If it bothers you, ask your doctor about another pill or a non-hormonal option. Lube helps meanwhile.'
];

// tiny myth busters
export const SX_MYTHS = [
  ['Low desire means something’s wrong with you.', 'Desire naturally rises and falls with your cycle.'],
  ['Real sex means penetration.', 'Sex is whatever feels good and wanted, with anyone or solo.'],
  ['Period sex is unhealthy.', 'It’s safe, and an orgasm may even ease cramps.'],
  ['Some days you just can’t get pregnant.', 'Sperm lives up to 5 days. No day is guaranteed.']
];
