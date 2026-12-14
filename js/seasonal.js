// What's in season, by climate region and month: only the months a food is harvested OUTDOORS where it grows
// (field, orchard, wild, sea). No greenhouse crops grown out of season, no fruit sold from cold storage (23 Nov 2026, her ask).
// Months are 1–12. Regions cover groups of countries with similar growing seasons.

export const COUNTRIES = [
  ['DE', 'Germany', 'central'], ['AT', 'Austria', 'central'], ['CH', 'Switzerland', 'central'], ['NL', 'Netherlands', 'central'],
  ['BE', 'Belgium', 'central'], ['DK', 'Denmark', 'north'], ['PL', 'Poland', 'central'], ['CZ', 'Czechia', 'central'],
  ['SE', 'Sweden', 'north'], ['NO', 'Norway', 'north'], ['GB', 'United Kingdom', 'north'], ['IE', 'Ireland', 'north'],
  ['FI', 'Finland', 'north'], ['FR', 'France', 'france'], ['ES', 'Spain', 'spain'], ['IT', 'Italy', 'med'], ['PT', 'Portugal', 'med'], ['GR', 'Greece', 'med'],
  ['HR', 'Croatia', 'med'], ['TR', 'Türkiye', 'med'], ['US', 'United States', 'us'], ['CA', 'Canada', 'canada'],
  ['KR', 'South Korea', 'korea'], ['AU', 'Australia', 'aus'], ['NZ', 'New Zealand', 'aus'], ['ZA', 'South Africa', 'aus'],
  // rest of Europe
  ['LU', 'Luxembourg', 'central'], ['LI', 'Liechtenstein', 'central'], ['SK', 'Slovakia', 'central'], ['HU', 'Hungary', 'central'], ['SI', 'Slovenia', 'central'],
  ['RO', 'Romania', 'central'], ['BG', 'Bulgaria', 'central'], ['RS', 'Serbia', 'central'], ['BA', 'Bosnia and Herzegovina', 'central'], ['XK', 'Kosovo', 'central'],
  ['ME', 'Montenegro', 'med'], ['MK', 'North Macedonia', 'med'], ['AL', 'Albania', 'med'], ['MT', 'Malta', 'med'], ['CY', 'Cyprus', 'med'], ['MC', 'Monaco', 'med'],
  ['AD', 'Andorra', 'med'], ['SM', 'San Marino', 'med'], ['IS', 'Iceland', 'north'], ['EE', 'Estonia', 'north'], ['LV', 'Latvia', 'north'], ['LT', 'Lithuania', 'north'],
  ['UA', 'Ukraine', 'central'], ['MD', 'Moldova', 'central'], ['BY', 'Belarus', 'central'], ['RU', 'Russia', 'north'],
  // Asia
  ['IN', 'India', 'india'], ['PK', 'Pakistan', 'india'], ['BD', 'Bangladesh', 'india'], ['NP', 'Nepal', 'india'], ['BT', 'Bhutan', 'india'], ['LK', 'Sri Lanka', 'tropical'],
  ['MV', 'Maldives', 'tropical'], ['CN', 'China', 'eastasia'], ['JP', 'Japan', 'eastasia'], ['TW', 'Taiwan', 'eastasia'], ['HK', 'Hong Kong', 'eastasia'], ['MO', 'Macau', 'eastasia'],
  ['MN', 'Mongolia', 'north'], ['TH', 'Thailand', 'tropical'], ['VN', 'Vietnam', 'tropical'], ['ID', 'Indonesia', 'tropical'], ['MY', 'Malaysia', 'tropical'],
  ['SG', 'Singapore', 'tropical'], ['PH', 'Philippines', 'tropical'], ['KH', 'Cambodia', 'tropical'], ['LA', 'Laos', 'tropical'], ['MM', 'Myanmar', 'tropical'],
  ['BN', 'Brunei', 'tropical'], ['TL', 'Timor-Leste', 'tropical'], ['KZ', 'Kazakhstan', 'central'], ['UZ', 'Uzbekistan', 'central'], ['KG', 'Kyrgyzstan', 'central'],
  ['TJ', 'Tajikistan', 'central'], ['TM', 'Turkmenistan', 'med'], ['AF', 'Afghanistan', 'med'], ['IR', 'Iran', 'med'], ['IQ', 'Iraq', 'med'], ['SA', 'Saudi Arabia', 'med'],
  ['AE', 'United Arab Emirates', 'med'], ['QA', 'Qatar', 'med'], ['KW', 'Kuwait', 'med'], ['BH', 'Bahrain', 'med'], ['OM', 'Oman', 'med'], ['YE', 'Yemen', 'med'],
  ['JO', 'Jordan', 'med'], ['LB', 'Lebanon', 'med'], ['SY', 'Syria', 'med'], ['IL', 'Israel', 'med'], ['PS', 'Palestine', 'med'], ['GE', 'Georgia', 'med'],
  ['AM', 'Armenia', 'med'], ['AZ', 'Azerbaijan', 'med'],
  // South America (and Mexico)
  ['AR', 'Argentina', 'aus'], ['CL', 'Chile', 'aus'], ['UY', 'Uruguay', 'aus'], ['BR', 'Brazil', 'tropical'], ['CO', 'Colombia', 'tropical'], ['PE', 'Peru', 'tropical'],
  ['EC', 'Ecuador', 'tropical'], ['VE', 'Venezuela', 'tropical'], ['BO', 'Bolivia', 'tropical'], ['PY', 'Paraguay', 'tropical'], ['GY', 'Guyana', 'tropical'],
  ['SR', 'Suriname', 'tropical'], ['MX', 'Mexico', 'tropical'],
].sort((a, b) => a[1].localeCompare(b[1], 'en'));

const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const r = (a, b) => (a <= b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [...r(a, 12), ...r(1, b)]);

// [name, kind, months]
const CENTRAL = [
  ['Kale', 'veg', r(11, 2)], ['Brussels sprouts', 'veg', r(10, 2)], ['Savoy & red cabbage', 'veg', r(8, 2)], ['Leeks', 'veg', r(8, 4)],
  ['Parsnips', 'veg', r(10, 3)], ['Beetroot', 'veg', r(6, 10)], ['Carrots', 'veg', r(6, 11)], ['Celeriac', 'veg', r(9, 11)],
  ['Salsify', 'veg', r(10, 3)], ["Lamb's lettuce", 'veg', r(10, 3)], ['Wild garlic', 'veg', r(3, 5)], ['Rhubarb', 'veg', r(4, 6)],
  ['Asparagus', 'veg', r(4, 6)], ['Radishes', 'veg', r(4, 10)], ['Spinach', 'veg', [3, 4, 5, 6, 9, 10, 11]], ['Lettuce', 'veg', r(5, 10)],
  ['Kohlrabi', 'veg', r(5, 10)], ['Peas', 'veg', r(6, 8)], ['Courgette', 'veg', r(6, 9)], ['Cucumber', 'veg', r(7, 9)],
  ['Tomatoes', 'veg', r(7, 10)], ['Peppers', 'veg', [8, 9]], ['Green beans', 'veg', r(7, 9)], ['Broccoli', 'veg', r(6, 10)],
  ['Cauliflower', 'veg', r(6, 10)], ['Fennel', 'veg', r(7, 10)], ['Sweetcorn', 'veg', r(8, 10)], ['Pumpkin & squash', 'veg', r(8, 10)],
  ['Baby potatoes', 'veg', r(6, 8)],
  ['Strawberries', 'fruit', [6, 7]], ['Cherries', 'fruit', r(6, 7)], ['Gooseberries & currants', 'fruit', r(6, 8)], ['Raspberries', 'fruit', r(6, 9)],
  ['Blueberries', 'fruit', r(7, 9)], ['Apricots', 'fruit', [7]], ['Plums', 'fruit', r(8, 9)], ['Blackberries', 'fruit', r(8, 9)],
  ['Elderberries', 'fruit', [8, 9]], ['Grapes', 'fruit', r(9, 10)], ['Apples', 'fruit', r(8, 10)], ['Pears', 'fruit', r(8, 10)],
  ['Quince', 'fruit', r(10, 11)], ['Walnuts', 'other', [9, 10]], ['Chestnuts', 'other', [10, 11]], ['Hazelnuts', 'other', r(9, 10)],
  ['Nettle', 'wild', r(3, 6)], ['Dandelion greens', 'wild', r(3, 5)], ['Elderflower', 'wild', r(5, 6)], ['Rosehips', 'wild', r(9, 11)],
  ['Sea buckthorn', 'wild', [8, 9]], ['Wild berries', 'wild', r(7, 8)], ['Chives', 'herb', r(3, 10)], ['Parsley', 'herb', r(4, 11)],
  ['Dill', 'herb', r(5, 9)], ['Basil', 'herb', r(6, 9)], ['Thyme & sage', 'herb', r(5, 10)], ['Horseradish', 'veg', r(10, 2)],
  ['Jerusalem artichoke', 'veg', r(10, 3)], ['Red & black radish', 'veg', r(9, 12)], ['Spring onions', 'veg', r(4, 10)],
  ['Sour cherries', 'fruit', [7]], ['Mirabelle plums', 'fruit', [8, 9]], ['Greengages', 'fruit', [8, 9]], ['Vineyard peaches', 'fruit', [8, 9]],
  ['Aronia berries', 'fruit', [8, 9]], ['Kiwi berries', 'fruit', [9, 10]], ['Wild strawberries', 'wild', [6, 7]], ['Sloes', 'wild', [10, 11]],
];
const MED = [
  ['Oranges & mandarins', 'fruit', r(11, 4)], ['Lemons', 'fruit', r(11, 5)], ['Artichokes', 'veg', r(11, 5)], ['Fennel', 'veg', r(10, 4)],
  ['Broccoli', 'veg', r(10, 4)], ['Cauliflower', 'veg', r(10, 3)], ['Chard', 'veg', r(10, 5)], ['Spinach', 'veg', r(10, 4)],
  ['Leeks', 'veg', r(10, 3)], ['Broad beans', 'veg', r(3, 5)], ['Peas', 'veg', r(3, 5)], ['Asparagus', 'veg', r(3, 5)],
  ['Strawberries', 'fruit', r(4, 6)], ['Cherries', 'fruit', r(5, 6)], ['Apricots', 'fruit', r(5, 7)], ['Peaches & nectarines', 'fruit', r(6, 9)],
  ['Melon & watermelon', 'fruit', r(6, 9)], ['Tomatoes', 'veg', r(6, 10)], ['Peppers', 'veg', r(6, 10)], ['Aubergine', 'veg', r(6, 10)],
  ['Courgette', 'veg', r(5, 9)], ['Cucumber', 'veg', r(5, 9)], ['Green beans', 'veg', r(6, 9)], ['Figs', 'fruit', r(7, 10)],
  ['Grapes', 'fruit', r(8, 10)], ['Pomegranate', 'fruit', r(9, 12)], ['Persimmon', 'fruit', r(10, 12)], ['Quince', 'fruit', r(9, 11)],
  ['Pumpkin & squash', 'veg', r(9, 11)], ['Chestnuts', 'other', [10, 11]], ['Almonds', 'other', [8, 9]],
  ['Olives', 'other', r(10, 1)], ['Wild greens', 'wild', r(1, 4)],
  ['Wild fennel', 'wild', r(2, 5)], ['Prickly pear', 'fruit', r(8, 10)], ['Basil', 'herb', r(5, 9)], ['Rosemary & oregano', 'herb', all],
  ['Mint', 'herb', r(4, 10)], ['Loquat', 'fruit', r(4, 5)], ['Plums', 'fruit', r(6, 8)],
  ['Cabbage', 'veg', r(11, 3)], ['Turnip greens', 'veg', r(11, 3)], ['Carrots', 'veg', r(11, 5)], ['Beetroot', 'veg', r(11, 4)],
  ['Cardoons', 'veg', r(11, 2)], ['Avocado', 'fruit', r(10, 4)], ['Kiwifruit', 'fruit', [11, 12]],
  ['Blood oranges', 'fruit', r(12, 3)], ['Mulberries', 'fruit', [6, 7]], ['Fresh dates', 'fruit', r(8, 11)], ['Cherimoya', 'fruit', r(10, 4)],
  ['Blackberries', 'wild', r(7, 9)],
];
const US = [
  ['Kale', 'veg', r(10, 3)], ['Brussels sprouts', 'veg', r(9, 12)], ['Cabbage', 'veg', r(10, 3)], ['Sweet potatoes', 'veg', r(9, 11)],
  ['Root vegetables', 'veg', r(9, 12)], ['Citrus', 'fruit', r(11, 4)], ['Asparagus', 'veg', r(3, 6)], ['Peas', 'veg', r(4, 6)],
  ['Rhubarb', 'veg', r(4, 6)], ['Radishes', 'veg', r(4, 6)], ['Spinach', 'veg', [3, 4, 5, 9, 10, 11]], ['Artichokes', 'veg', r(3, 5)],
  ['Strawberries', 'fruit', r(4, 6)], ['Cherries', 'fruit', r(6, 7)], ['Blueberries', 'fruit', r(6, 8)], ['Peaches & plums', 'fruit', r(6, 9)],
  ['Watermelon', 'fruit', r(6, 9)], ['Tomatoes', 'veg', r(7, 9)], ['Sweetcorn', 'veg', r(7, 9)], ['Zucchini', 'veg', r(6, 9)],
  ['Peppers', 'veg', r(7, 10)], ['Cucumbers', 'veg', r(6, 9)], ['Apples', 'fruit', r(8, 11)], ['Pears', 'fruit', r(8, 10)],
  ['Grapes', 'fruit', r(8, 10)], ['Pumpkin & winter squash', 'veg', r(9, 11)], ['Cranberries', 'fruit', r(9, 11)], ['Pecans & walnuts', 'other', r(10, 12)],
  ['Ramps (wild leeks)', 'wild', r(4, 5)], ['Fiddleheads', 'wild', r(4, 5)], ['Morels', 'wild', r(4, 5)], ['Basil', 'herb', r(6, 9)],
  ['Parsley & cilantro', 'herb', r(4, 10)], ['Raw honey', 'other', r(6, 9)],
  ['Collards & mustard greens', 'veg', r(11, 3)], ['Leeks', 'veg', r(9, 12)], ['Turnips & rutabaga', 'veg', r(10, 3)], ['Parsnips', 'veg', r(10, 3)],
  ['Carrots', 'veg', r(6, 11)], ['Beets', 'veg', r(6, 11)], ['Broccoli & cauliflower', 'veg', [5, 6, 9, 10, 11]], ['Pomegranate', 'fruit', r(9, 11)],
  ['Persimmon', 'fruit', r(10, 12)], ['Avocado', 'fruit', r(3, 9)], ['Maple syrup', 'other', r(2, 4)],
  ['Blackberries', 'fruit', r(6, 8)], ['Raspberries', 'fruit', r(6, 9)], ['Apricots', 'fruit', r(5, 7)], ['Nectarines', 'fruit', r(6, 9)],
  ['Figs', 'fruit', r(6, 10)], ['Cantaloupe & honeydew', 'fruit', r(7, 9)], ['Mulberries', 'fruit', [6, 7]], ['Kiwifruit', 'fruit', r(10, 12)],
  ['Grapefruit', 'fruit', r(12, 4)], ['Meyer lemons', 'fruit', r(12, 3)], ['Kumquats', 'fruit', r(12, 3)], ['Blood oranges', 'fruit', r(12, 3)],
  ['Fresh dates', 'fruit', r(9, 11)], ['Pawpaws', 'wild', [8, 9]], ['Huckleberries', 'wild', r(7, 9)],
];
const AUS = [
  ['Mango', 'fruit', r(11, 3)], ['Cherries', 'fruit', r(11, 1)], ['Stone fruit', 'fruit', r(12, 3)], ['Berries', 'fruit', r(11, 3)],
  ['Watermelon', 'fruit', r(11, 3)], ['Tomatoes', 'veg', r(12, 4)], ['Sweetcorn', 'veg', r(12, 3)], ['Zucchini', 'veg', r(11, 3)],
  ['Apples', 'fruit', r(2, 5)], ['Pears', 'fruit', r(2, 5)], ['Figs', 'fruit', r(2, 4)], ['Pumpkin', 'veg', r(3, 6)],
  ['Feijoa', 'fruit', r(3, 6)], ['Citrus', 'fruit', r(5, 10)], ['Kale', 'veg', r(5, 9)],
  ['Broccoli & cauliflower', 'veg', r(5, 9)], ['Root vegetables', 'veg', r(5, 9)], ['Rhubarb', 'veg', r(5, 9)], ['Brussels sprouts', 'veg', r(5, 8)],
  ['Asparagus', 'veg', r(9, 11)], ['Peas & broad beans', 'veg', r(9, 11)], ['Strawberries', 'fruit', r(10, 1)], ['Artichokes', 'veg', r(8, 10)],
  ['Avocado', 'fruit', r(9, 2)], ['Macadamias', 'other', r(3, 9)],
  ['Basil', 'herb', r(11, 3)], ['Parsley & coriander', 'herb', r(3, 11)], ['Passionfruit', 'fruit', r(12, 5)], ['Pomegranate', 'fruit', r(3, 5)],
  ['Leeks', 'veg', r(5, 9)], ['Cabbage', 'veg', r(5, 9)], ['Spinach & silverbeet', 'veg', r(5, 10)], ['Fennel', 'veg', r(5, 9)],
  ['Sweet potatoes', 'veg', r(3, 8)], ['Jerusalem artichoke', 'veg', r(5, 8)], ['Kiwifruit', 'fruit', r(4, 6)], ['Quince', 'fruit', r(3, 5)],
  ['Persimmon', 'fruit', r(3, 5)], ['Custard apple', 'fruit', r(3, 8)], ['Chestnuts', 'other', r(3, 5)],
  ['Lychees', 'fruit', r(12, 2)], ['Grapes', 'fruit', r(1, 4)], ['Rockmelon', 'fruit', r(11, 3)], ['Blood oranges', 'fruit', r(7, 9)],
  ['Nashi pears', 'fruit', r(2, 5)], ['Tamarillos', 'fruit', r(4, 8)], ['Bananas', 'fruit', all],
];
// seasonal animal foods (game seasons, fish runs, pasture peaks)
CENTRAL.push(['Venison & wild boar', 'animal', r(9, 1)], ['Goose & duck', 'animal', r(11, 12)], ['Carp', 'animal', r(9, 12)],
  ['Trout & char', 'animal', r(4, 10)], ['Matjes herring', 'animal', r(6, 7)], ['Mussels', 'animal', r(9, 3)], ['Oysters', 'animal', r(9, 4)],
  ['Spring lamb', 'animal', r(4, 6)], ['Grass-fed raw milk & butter', 'animal', r(5, 9)], ['Pasture eggs', 'animal', r(3, 9)]);
MED.push(['Octopus', 'animal', r(10, 4)], ['Cuttlefish', 'animal', r(1, 5)], ['Red mullet', 'animal', r(9, 12)], ['Sardines', 'animal', r(5, 10)], ['Anchovies', 'animal', r(4, 9)], ['Bluefin tuna', 'animal', r(5, 7)], ['Spring lamb', 'animal', r(3, 5)],
  ['Mussels', 'animal', r(6, 10)], ['Fresh sheep & goat cheese', 'animal', r(3, 6)], ['Pasture eggs', 'animal', r(2, 7)], ['Wild boar', 'animal', r(10, 1)]);
US.push(['Wild salmon', 'animal', r(5, 9)], ['Halibut', 'animal', r(3, 11)], ['Oysters', 'animal', r(9, 4)], ['Venison', 'animal', r(10, 1)],
  ['Turkey', 'animal', r(11, 12)], ['Dungeness crab', 'animal', r(11, 6)], ['Grass-fed raw milk & butter', 'animal', r(5, 9)], ['Pasture eggs', 'animal', r(3, 9)]);
AUS.push(['Spring lamb', 'animal', r(9, 11)], ['Oysters', 'animal', r(5, 10)], ['Snapper', 'animal', all], ['Prawns', 'animal', r(11, 2)], ['Mussels', 'animal', r(5, 10)],
  ['Grass-fed raw milk & butter', 'animal', r(9, 1)], ['Pasture eggs', 'animal', r(9, 3)]);

// Northern Europe (UK, Ireland, Scandinavia): same produce as central Europe but spring/summer
// crops arrive about a month later, plus regional specialties.
const NORTH = CENTRAL.filter(([f]) => !['Apricots', 'Peppers', 'Sweetcorn', 'Chestnuts', 'Grapes', 'Mirabelle plums', 'Vineyard peaches', 'Kiwi berries'].includes(f)).map(([f, k, m]) => {
  const lo = Math.min(...m), wraps = m.includes(12) && m.includes(1);
  return [f, k, !wraps && lo >= 3 && lo <= 6 && m.length > 2 ? m.filter(x => x !== lo) : m];
});
NORTH.push(['Samphire', 'veg', r(6, 8)], ['Watercress', 'veg', r(4, 9)], ['Purple sprouting broccoli', 'veg', r(2, 4)], ['Damsons', 'fruit', r(8, 9)],
  ['Lingonberries', 'wild', r(8, 9)], ['Cloudberries', 'wild', r(7, 8)], ['Bilberries', 'wild', r(7, 8)], ['Mackerel', 'animal', r(6, 9)],
  ['Cod', 'animal', r(1, 4)], ['Crab & langoustine', 'animal', r(5, 10)]);

// Canada: northern US produce with a shorter season (spring/summer crops ~a month later, ending ~a month earlier),
// no warm-climate California crops, plus Canadian specialties.
const SHORT = m => { if (m.length >= 12 || (m.includes(12) && m.includes(1))) return m; const lo = Math.min(...m), hi = Math.max(...m);
  return m.length > 3 ? m.filter(x => !(lo >= 3 && lo <= 6 && x === lo) && !(hi >= 9 && hi <= 11 && x === hi)) : m; };
const CANADA = US.filter(([f]) => !['Citrus', 'Artichokes', 'Avocado', 'Pomegranate', 'Persimmon', 'Halibut', 'Figs', 'Kiwifruit', 'Grapefruit', 'Meyer lemons', 'Kumquats', 'Blood oranges', 'Fresh dates'].includes(f)).map(([f, k, m]) => [f, k, SHORT(m)]);
CANADA.push(['Saskatoon berries', 'fruit', r(7, 8)], ['Wild blueberries', 'wild', r(8, 9)], ['Haskap berries', 'fruit', r(6, 7)],
  ['Arctic char', 'animal', all], ['Atlantic lobster', 'animal', r(5, 7)], ['Pacific halibut', 'animal', r(4, 10)], ['Wild rice', 'other', r(9, 10)]);

// South Korea: four sharp seasons — cold dry winters (kimjang, Jeju citrus, winter fish), wild spring greens,
// hot humid summers, rich autumn harvest.
const KOREA = [
  ['Napa cabbage', 'veg', [5, 6, 10, 11]], ['Korean radish (mu)', 'veg', r(10, 12)], ['Spinach (sigeumchi)', 'veg', r(11, 3)], ['Spring onions', 'veg', r(3, 6)],
  ['Spring wild greens (naengi, dallae, ssuk)', 'wild', [3, 4]], ['Minari (water dropwort)', 'veg', r(2, 4)], ['Bamboo shoots', 'veg', r(4, 5)],
  ['Potatoes', 'veg', r(6, 7)], ['Cucumber', 'veg', r(6, 8)], ['Zucchini (aehobak)', 'veg', r(6, 9)], ['Perilla leaves (kkaennip)', 'herb', r(6, 9)],
  ['Peppers (gochu)', 'veg', r(7, 9)], ['Eggplant', 'veg', r(7, 9)], ['Sweetcorn', 'veg', r(7, 8)], ['Tomatoes', 'veg', r(6, 8)],
  ['Pumpkin (danhobak)', 'veg', r(7, 10)], ['Sweet potatoes (goguma)', 'veg', r(9, 11)], ['Burdock & lotus root', 'veg', r(10, 3)],
  ['Pine mushrooms (songi)', 'wild', r(9, 10)], ['Shiitake', 'veg', r(3, 5)],
  ['Strawberries', 'fruit', [5, 6]], ['Korean melon (chamoe)', 'fruit', [6, 7]], ['Green plums (maesil)', 'fruit', [6]], ['Watermelon', 'fruit', [7, 8]],
  ['Peaches', 'fruit', r(7, 9)], ['Grapes', 'fruit', r(8, 10)], ['Asian pears (bae)', 'fruit', [9, 10]], ['Apples', 'fruit', r(8, 11)],
  ['Persimmon', 'fruit', [10, 11]], ['Jujubes (daechu)', 'fruit', r(9, 10)], ['Jeju mandarins (gamgyul)', 'fruit', r(10, 1)], ['Hallabong', 'fruit', r(1, 3)],
  ['Chestnuts', 'other', [9, 10]], ['Ginseng', 'other', r(9, 11)], ['Seaweed (gim & miyeok)', 'other', r(11, 3)],
  ['Oysters', 'animal', r(11, 2)], ['Pollock & cod', 'animal', r(12, 2)], ['Mackerel', 'animal', r(9, 11)], ['Hairtail (galchi)', 'animal', r(9, 11)],
  ['Aged kimchi (mugeunji)', 'other', all], ['Soybean sprouts (kongnamul)', 'veg', all], ['Carrots', 'veg', r(11, 3)],
  ['Young chicken (boknal season)', 'animal', [7, 8]], ['Abalone (jeonbok)', 'animal', r(6, 9)], ['New-crop rice (haepssal)', 'other', r(9, 11)], ['Garaetteok (New Year rice cakes)', 'other', [1, 2]],
  ['Blue crab (kkotge)', 'animal', [4, 5, 6, 9, 10, 11]], ['Baby octopus (jjukkumi)', 'animal', r(3, 5)], ['Clams', 'animal', r(2, 5)], ['Pasture eggs', 'animal', r(3, 10)],
  ['Shine Muscat grapes', 'fruit', r(8, 10)], ['Plums (jadu)', 'fruit', [7, 8]], ['Apricots (salgu)', 'fruit', [6]], ['Mulberries (oddi)', 'fruit', [6]],
  ['Bokbunja (black raspberries)', 'fruit', [6]], ['Blueberries', 'fruit', [6, 7]], ['Figs', 'fruit', r(8, 10)], ['Kiwi (chamdarae)', 'fruit', [11, 12]],
  ['Yuja citron', 'fruit', [11, 12]], ['Cheonhyehyang & Redhyang', 'fruit', r(1, 3)], ['Melon', 'fruit', [7, 8]], ['Quince (mogwa)', 'fruit', [10, 11]],
  ['Omija berries', 'wild', [9]],
];

// Fungi: wild seasons where they grow, plus farmed ones that are fresh all year.
// Tropics (South and Southeast Asia, tropical South America): steady warmth, fruit through the year
const TROPICAL = [
  ['Mango', 'fruit', r(3, 7)], ['Papaya', 'fruit', all], ['Bananas', 'fruit', all], ['Pineapple', 'fruit', all], ['Coconut', 'fruit', all],
  ['Passion fruit', 'fruit', all], ['Guava', 'fruit', r(8, 2)], ['Avocado', 'fruit', r(5, 10)], ['Lychee', 'fruit', r(5, 7)], ['Rambutan', 'fruit', r(5, 9)],
  ['Mangosteen', 'fruit', r(5, 9)], ['Jackfruit', 'fruit', r(3, 8)], ['Dragon fruit', 'fruit', r(5, 11)], ['Starfruit', 'fruit', all], ['Limes', 'fruit', all],
  ['Tamarind', 'fruit', r(12, 4)], ['Sweet potatoes', 'veg', all], ['Cassava', 'veg', all], ['Taro', 'veg', r(8, 2)], ['Pumpkin & squash', 'veg', all],
  ['Long beans', 'veg', all], ['Okra', 'veg', all], ['Aubergine', 'veg', all], ['Water spinach', 'veg', all], ['Bitter gourd', 'veg', all],
  ['Chayote', 'veg', all], ['Corn', 'veg', r(6, 10)], ['Plantains', 'veg', all], ['Bamboo shoots', 'veg', r(5, 9)], ['Chillies', 'veg', all],
  ['Ginger & turmeric root', 'herb', all], ['Lemongrass', 'herb', all], ['Coriander', 'herb', all], ['Thai basil', 'herb', all],
  ['Cacao', 'other', r(10, 3)], ['Cashews', 'other', r(3, 5)],
  ['Longan', 'fruit', r(6, 9)], ['Durian', 'fruit', r(5, 8)], ['Soursop', 'fruit', all], ['Watermelon', 'fruit', all],
];
// India and its neighbours: cool winter, hot summer, monsoon
const INDIA = [
  ['Carrots', 'veg', r(11, 2)], ['Cauliflower', 'veg', r(11, 2)], ['Green peas', 'veg', r(11, 2)], ['Spinach (palak)', 'veg', r(11, 2)],
  ['Mustard greens (sarson)', 'veg', r(11, 2)], ['Radish (mooli)', 'veg', r(11, 2)], ['Beetroot', 'veg', r(11, 2)], ['Cabbage', 'veg', r(11, 2)],
  ['Sweet potatoes (shakarkandi)', 'veg', r(11, 2)], ['Amla (Indian gooseberry)', 'fruit', r(11, 2)], ['Oranges & kinnow', 'fruit', r(12, 2)],
  ['Guava', 'fruit', r(11, 2)], ['Strawberries', 'fruit', r(12, 3)], ['Fresh turmeric', 'herb', r(11, 2)], ['Fenugreek leaves (methi)', 'herb', r(11, 2)],
  ['Mango', 'fruit', r(4, 7)], ['Raw green mango', 'fruit', r(3, 5)], ['Jackfruit', 'fruit', r(3, 6)], ['Litchi', 'fruit', r(5, 6)],
  ['Watermelon & muskmelon', 'fruit', r(3, 6)], ['Jamun', 'fruit', r(6, 7)], ['Bottle gourd (lauki)', 'veg', r(3, 9)], ['Ridge gourd', 'veg', r(4, 9)],
  ['Bitter gourd (karela)', 'veg', r(3, 9)], ['Cucumber', 'veg', r(3, 7)], ['Okra (bhindi)', 'veg', r(4, 9)], ['Drumsticks (moringa pods)', 'veg', r(2, 5)],
  ['Corn (bhutta)', 'veg', r(7, 9)], ['Colocasia (arbi)', 'veg', r(8, 11)], ['Pumpkin', 'veg', r(8, 12)], ['Pomegranate', 'fruit', r(9, 2)],
  ['Custard apple (sitaphal)', 'fruit', r(9, 11)], ['Plums', 'fruit', r(6, 7)], ['Tender coconut', 'fruit', all], ['Bananas', 'fruit', all], ['Papaya', 'fruit', all],
  ['Mint', 'herb', r(3, 9)], ['Curry leaves', 'herb', all], ['Coriander', 'herb', r(10, 3)],
  ['Grapes', 'fruit', r(1, 4)], ['Chikoo (sapota)', 'fruit', r(11, 2)],
];
// East Asia (China, Japan, Taiwan): four clear seasons
const EASTASIA = [
  ['Napa cabbage', 'veg', r(11, 2)], ['Daikon radish', 'veg', r(11, 3)], ['Spinach', 'veg', r(11, 3)], ['Leeks & spring onions', 'veg', r(11, 3)],
  ['Lotus root', 'veg', r(10, 3)], ['Burdock root', 'veg', r(10, 3)], ['Bamboo shoots', 'veg', r(3, 5)], ['Spring wild greens', 'veg', r(3, 5)],
  ['Snow peas', 'veg', r(4, 6)], ['Broad beans', 'veg', r(4, 6)], ['Asparagus', 'veg', r(4, 6)], ['Edamame', 'veg', r(7, 9)], ['Eggplant', 'veg', r(6, 9)],
  ['Cucumber', 'veg', r(6, 8)], ['Tomatoes', 'veg', r(6, 9)], ['Bitter melon', 'veg', r(6, 9)], ['Okra', 'veg', r(7, 9)], ['Sweet potatoes', 'veg', r(9, 11)],
  ['Taro', 'veg', r(9, 12)], ['Kabocha pumpkin', 'veg', r(9, 12)], ['Chestnuts', 'other', [9, 10]], ['Ginkgo nuts', 'other', r(10, 11)],
  ['Strawberries', 'fruit', [5, 6]], ['Loquats', 'fruit', r(5, 6)], ['Cherries', 'fruit', r(5, 6)], ['Ume plums', 'fruit', [6]], ['Peaches', 'fruit', r(7, 8)],
  ['Watermelon', 'fruit', r(7, 8)], ['Grapes', 'fruit', r(8, 10)], ['Asian pears', 'fruit', r(8, 10)], ['Persimmons', 'fruit', r(10, 12)],
  ['Apples', 'fruit', r(9, 11)], ['Mandarins', 'fruit', r(11, 1)], ['Yuzu', 'fruit', r(11, 12)], ['Ginger', 'herb', all], ['Shiso', 'herb', r(6, 9)],
  ['Kiwifruit', 'fruit', r(10, 12)], ['Figs', 'fruit', r(8, 10)], ['Melons', 'fruit', r(6, 8)], ['Blueberries', 'fruit', r(6, 8)], ['Lychee', 'fruit', r(5, 7)],
  ['Bayberries (yangmei)', 'fruit', [6]], ['Plums', 'fruit', [6, 7]], ['Pomelo', 'fruit', r(9, 11)], ['Jujubes', 'fruit', [9, 10]], ['Kumquats', 'fruit', r(12, 3)],
];

// 14 Dec 2026 (her ask: "a lot of foods for Germany, Korea, France, Spain, USA"): fuller lists for the main countries,
// winter included. Added after NORTH and CANADA are derived, so those two stay as they were.
const setM = (L, f, m) => { const e = L.find(x => x[0] === f); if (e) e[2] = m; };
// Germany and central Europe: winter roots and leaves still dug or cut outdoors, wild greens, game, lake and sea fish, alpine cheese
setM(CENTRAL, 'Carp', r(9, 3)); setM(CENTRAL, 'Rosehips', r(9, 1)); // pond carp is sold live through the "months with an R"; rosehips soften on the bush after frost
CENTRAL.push(
  ['Parsley root', 'veg', r(9, 3)], ['Swede', 'veg', r(10, 2)], ['Chicory (Belgian endive)', 'veg', r(10, 4)], ['Sugarloaf & radicchio', 'veg', r(9, 12)],
  ['Endive & frisée', 'veg', r(8, 11)], ['Pointed cabbage', 'veg', r(5, 11)], ['Chard', 'veg', r(6, 11)], ['Rocket', 'veg', r(5, 10)],
  ['Potatoes', 'veg', r(8, 10)], ['Fresh garlic', 'veg', r(6, 7)], ['Onions', 'veg', r(7, 9)], ['Romanesco', 'veg', r(8, 11)],
  ['Celery', 'veg', r(7, 10)], ['Broad beans', 'veg', r(6, 7)], ['Purslane', 'veg', r(6, 9)], ['Turnips', 'veg', [5, 6, 10, 11, 12]],
  ['Raw sauerkraut', 'other', r(10, 3)], ['Raw honey', 'other', r(5, 8)],
  ['Winter cress', 'wild', r(11, 3)], ['Chickweed', 'wild', r(9, 5)], ['Bittercress', 'wild', r(2, 4)], ['Ground elder', 'wild', r(3, 6)],
  ['Wild sorrel', 'wild', r(4, 6)], ['Birch sap', 'wild', r(3, 4)], ['Spruce tips', 'wild', [5]], ['Linden blossom', 'wild', [6, 7]],
  ['Cornelian cherries', 'wild', [8, 9]], ['Medlars', 'fruit', [10, 11]],
  ['Alpine raw-milk cheese', 'animal', r(10, 4)], ['Fresh goat cheese', 'animal', r(3, 9)], ['Wild rabbit & hare', 'animal', r(10, 1)],
  ['Pheasant & wild duck', 'animal', r(10, 1)], ['Pike & zander', 'animal', r(6, 1)], ['Lake whitefish', 'animal', r(1, 9)], ['Cod', 'animal', r(11, 3)],
  ['Sprats', 'animal', r(10, 3)], ['Baltic spring herring', 'animal', r(2, 4)], ['Smelt', 'animal', r(2, 4)], ['Plaice', 'animal', r(5, 9)],
  ['North Sea brown shrimp', 'animal', r(4, 11)]);

// France: the central list a few weeks earlier in spring (milder west and south), the Baltic fish left out,
// plus the Atlantic and Mediterranean coasts, Provence and Corsica fruit and French winter specialties.
const FR_SKIP = ['Matjes herring', 'Sprats', 'Baltic spring herring', 'Smelt'];
const FR_TIME = { Mussels: r(7, 2), Tomatoes: r(6, 10), Peppers: r(7, 9), Apricots: r(6, 8), 'Gooseberries & currants': r(6, 8), Raspberries: r(6, 9), 'Linden blossom': [6, 7] };
const EARLY = m => { if (m.length >= 12 || (m.includes(12) && m.includes(1))) return m; const lo = Math.min(...m); return lo >= 4 && lo <= 6 ? [lo - 1, ...m] : m; };
const FRANCE = CENTRAL.filter(([f]) => !FR_SKIP.includes(f)).map(([f, k, m]) => [f, k, FR_TIME[f] || EARLY(m)]);
FRANCE.push(
  ['Artichokes', 'veg', r(4, 10)], ['Aubergine', 'veg', r(7, 9)], ['Cardoons', 'veg', r(11, 1)], ['Crosnes', 'veg', r(11, 3)],
  ['Coco de Paimpol beans', 'veg', r(7, 10)], ['Samphire', 'veg', r(6, 8)], ['Wild asparagus', 'wild', r(3, 5)],
  ['Melon', 'fruit', r(6, 9)], ['Peaches & nectarines', 'fruit', r(6, 9)], ['Figs', 'fruit', r(8, 10)], ['Persimmon', 'fruit', r(10, 12)],
  ['Kiwifruit', 'fruit', [10, 11]], ['Corsican clementines', 'fruit', r(11, 1)], ['Menton lemons', 'fruit', r(12, 3)],
  ['Olives', 'other', r(10, 12)], ['Almonds', 'other', [8, 9]],
  ['Scallops', 'animal', r(10, 5)], ['Sea urchins', 'animal', r(11, 3)], ['Spider crab', 'animal', r(4, 7)], ['Crab & langoustine', 'animal', r(4, 9)],
  ['Sardines', 'animal', r(5, 10)], ['Mackerel', 'animal', r(4, 9)], ['Sea bass', 'animal', r(4, 12)], ['Salt-marsh lamb', 'animal', r(7, 1)],
  ["Mont d'Or cheese", 'animal', r(9, 4)]);

// Spain: the Mediterranean list plus Galician and Cantabrian seafood, Catalan calçots, Andalusian wild greens,
// northern orchards, Valencian tiger nuts, La Mancha saffron and Canary Island bananas.
const SPAIN = [...MED,
  ['Calçots', 'veg', r(11, 4)], ['Green garlic', 'veg', r(1, 4)], ['Padrón peppers', 'veg', r(6, 10)], ['Piquillo peppers', 'veg', r(9, 11)],
  ['Lettuce', 'veg', r(10, 5)], ['Endive & frisée', 'veg', r(10, 3)], ['Purslane', 'veg', r(6, 9)], ['Baby potatoes', 'veg', r(4, 6)],
  ['Potatoes', 'veg', r(7, 10)], ['Sweet potatoes', 'veg', r(9, 12)], ['Wild asparagus', 'wild', r(2, 5)], ['Golden thistle (tagarninas)', 'wild', r(1, 4)],
  ['Flat peaches', 'fruit', r(6, 8)], ['Brevas (early figs)', 'fruit', [6, 7]], ['Apples', 'fruit', r(8, 11)], ['Pears', 'fruit', r(8, 10)],
  ['Mango', 'fruit', r(8, 11)], ['Bananas', 'fruit', all], ['Hazelnuts', 'other', [8, 9]], ['Walnuts', 'other', [9, 10]],
  ['Tiger nuts (chufa)', 'other', r(11, 1)], ['Saffron', 'herb', [10, 11]], ['Raw honey', 'other', r(4, 9)],
  ['Albacore tuna', 'animal', r(6, 10)], ['Mackerel', 'animal', r(2, 5)], ['Clams', 'animal', r(10, 4)], ['Percebes (barnacles)', 'animal', r(10, 4)],
  ['Spider crab', 'animal', r(12, 5)], ['Sea urchins', 'animal', r(11, 3)], ['Squid', 'animal', r(10, 3)], ['Prawns', 'animal', r(4, 10)],
  ['Iberian pork (montanera)', 'animal', r(12, 3)], ['Wild rabbit & partridge', 'animal', r(10, 1)]];

// United States: Florida and California winter citrus and berries, Gulf, Atlantic, Pacific and Alaska seafood,
// Southern summer crops, spring wild greens and autumn game.
setM(US, 'Avocado', r(2, 9)); // California Hass is picked from February
US.push(
  ['Satsumas', 'fruit', r(11, 1)], ['Florida strawberries', 'fruit', r(12, 3)], ['Pomelo', 'fruit', r(12, 3)], ['Cherimoya', 'fruit', r(12, 4)],
  ['Mango', 'fruit', r(6, 8)], ['Lychee', 'fruit', [6, 7]], ['Muscadines', 'fruit', r(8, 10)], ['Asian pears', 'fruit', r(8, 10)],
  ['Quince', 'fruit', r(9, 11)], ['Elderberries', 'fruit', [8, 9]],
  ['Sunchokes', 'veg', r(10, 3)], ['Fennel', 'veg', r(10, 4)], ['Green garlic', 'veg', r(3, 5)], ['Vidalia onions', 'veg', r(4, 6)],
  ['Fava beans', 'veg', r(4, 6)], ['Garlic scapes', 'veg', r(5, 6)], ['Lettuce', 'veg', r(4, 10)], ['Arugula', 'veg', r(4, 10)],
  ['Chard', 'veg', r(5, 11)], ['Green beans', 'veg', r(6, 9)], ['Eggplant', 'veg', r(7, 9)], ['Okra', 'veg', r(6, 9)],
  ['Field peas (black-eyed)', 'veg', r(7, 9)], ['Tomatillos', 'veg', r(7, 9)], ['Hatch green chiles', 'veg', r(8, 9)],
  ['Nettle', 'wild', r(3, 5)], ['Dandelion greens', 'wild', r(3, 5)], ['Wild rice', 'other', r(9, 10)],
  ['Stone crab', 'animal', r(10, 5)], ['Bay scallops', 'animal', r(11, 3)], ['Florida spiny lobster', 'animal', r(8, 3)], ['Snow crab', 'animal', r(1, 4)],
  ['Crawfish', 'animal', r(1, 6)], ['Shad', 'animal', r(3, 5)], ['Sablefish (black cod)', 'animal', r(3, 11)], ['Striped bass', 'animal', [4, 5, 6, 9, 10, 11]],
  ['Soft-shell crabs', 'animal', r(5, 7)], ['Spot prawns', 'animal', r(5, 7)], ['Blue crabs', 'animal', r(5, 10)], ['Clams', 'animal', r(5, 10)],
  ['Maine lobster', 'animal', r(6, 11)], ['Bluefish', 'animal', r(6, 10)], ['Albacore tuna', 'animal', r(7, 10)], ['Gulf shrimp', 'animal', r(8, 12)],
  ['Alaska king crab', 'animal', r(10, 12)], ['Spring lamb', 'animal', r(4, 6)], ['Fresh goat cheese', 'animal', r(3, 9)],
  ['Grass-finished beef', 'animal', r(9, 11)], ['Pheasant & wild duck', 'animal', r(10, 1)], ['Wild rabbit & hare', 'animal', r(10, 2)]);

// South Korea: winter sea (gwamegi, cockles, daege, monkfish, maesaengi), Jeju and Haenam winter fields,
// spring mountain namul, summer boyang fish and namul, autumn fish runs, roots and nuts.
setM(KOREA, 'Korean radish (mu)', r(10, 3)); setM(KOREA, 'Napa cabbage', [5, 6, 10, 11, 12]); // Jeju winter radish, southern kimjang into December
setM(KOREA, 'Hallabong', r(12, 3)); setM(KOREA, 'Cheonhyehyang & Redhyang', r(12, 3)); // Jeju harvest starts in December
KOREA.push(
  ['Bomdong (winter cabbage)', 'veg', r(12, 3)], ['Korean leeks (daepa)', 'veg', r(10, 3)], ['Korean yam (ma)', 'veg', r(10, 3)],
  ['Bellflower root (doraji)', 'veg', [3, 4, 10, 11]], ['Deodeok root', 'veg', [3, 4, 10, 11]], ['Chamnamul', 'veg', r(3, 5)],
  ['Crown daisy (ssukgat)', 'veg', [3, 4, 5, 10, 11]], ['Chwinamul (aster greens)', 'veg', r(4, 5)], ['Asparagus', 'veg', r(4, 6)],
  ['Lettuce (sangchu)', 'veg', r(4, 10)], ['Garlic scapes (maneuljong)', 'veg', r(5, 6)], ['Onions (yangpa)', 'veg', r(5, 6)],
  ['New garlic (haetmaneul)', 'veg', r(5, 6)], ['Amaranth greens (bireum)', 'veg', r(6, 8)], ['Sweet potato stems (goguma julgi)', 'veg', r(7, 9)],
  ['Bitter melon (yeoju)', 'veg', r(7, 9)], ['Taro (toran)', 'veg', r(9, 10)], ['Garlic chives (buchu)', 'herb', r(3, 9)],
  ['Dureup (angelica tree shoots)', 'wild', r(4, 5)], ['Myeongi (wild garlic leaves)', 'wild', r(4, 5)], ['Gondeure (thistle greens)', 'wild', r(5, 6)],
  ['Dandelion greens', 'wild', r(3, 5)], ['Dried persimmons (gotgam)', 'fruit', r(12, 2)],
  ['Green laver (maesaengi)', 'other', r(12, 2)], ['Pine nuts (jat)', 'other', [9, 10]], ['Walnuts', 'other', [9, 10]], ['Ginkgo nuts', 'other', [10, 11]],
  ['Perilla seeds (deulkkae)', 'other', [10, 11]], ['Red beans (pat)', 'other', [10, 11]],
  ['Gwamegi (sea-air dried saury)', 'animal', r(11, 2)], ['Yellowtail (bangeo)', 'animal', r(11, 2)], ['Cockles (kkomak)', 'animal', r(11, 3)],
  ['Sea cucumber (haesam)', 'animal', r(11, 3)], ['Monkfish (agwi)', 'animal', r(12, 2)], ['Snow crab (daege)', 'animal', r(12, 4)],
  ['Scallops', 'animal', r(12, 3)], ['Mussels', 'animal', r(12, 3)], ['Spanish mackerel (samchi)', 'animal', r(10, 2)],
  ['Anchovies', 'animal', r(3, 6)], ['Yellow croaker (jogi)', 'animal', r(3, 5)], ['Red sea bream (chamdom)', 'animal', r(3, 5)],
  ['Sea squirt (meongge)', 'animal', r(4, 7)], ['Brown croaker (minmeo)', 'animal', r(6, 8)], ['Squid (ojingeo)', 'animal', r(6, 10)],
  ['Pacific saury (kkongchi)', 'animal', r(9, 11)], ['Gizzard shad (jeoneo)', 'animal', r(9, 10)], ['Long-arm octopus (nakji)', 'animal', r(9, 11)],
  ['Big prawns (daeha)', 'animal', r(9, 11)]);
// Mushrooms: farmed ones all year, wild ones in their own short season. Always cooked; wild ones from a market or a trained forager.
const FARMED = [['Oyster mushrooms', 'fungi', all], ['Shiitake', 'fungi', all], ['Button mushrooms', 'fungi', all], ['King oyster mushrooms', 'fungi', all], ['Lion’s mane', 'fungi', all]];
const FUNGI = {
  central: [...FARMED, ['Porcini', 'fungi', r(8, 10)], ['Chanterelles', 'fungi', r(7, 10)], ['Morels', 'fungi', [4, 5]], ['Hedgehog mushrooms', 'fungi', r(8, 11)], ['Black trumpets', 'fungi', r(8, 11)], ['Wood blewits', 'fungi', r(10, 12)], ['Maitake (hen of the woods)', 'fungi', [9, 10]], ['Enoki', 'fungi', r(11, 3)]],
  north: [...FARMED, ['Porcini', 'fungi', r(8, 10)], ['Chanterelles', 'fungi', r(7, 10)], ['Hedgehog mushrooms', 'fungi', r(8, 11)], ['Black trumpets', 'fungi', r(8, 11)], ['Wood blewits', 'fungi', r(10, 12)], ['Morels', 'fungi', [5]]],
  med: [...FARMED, ['Porcini', 'fungi', r(9, 11)], ['Morels', 'fungi', [3, 4]], ['Chanterelles', 'fungi', r(9, 11)], ['Saffron milk caps', 'fungi', r(10, 12)], ['Black trumpets', 'fungi', r(10, 12)], ['Hedgehog mushrooms', 'fungi', r(10, 12)]],
  us: [...FARMED, ['Chanterelles', 'fungi', r(7, 10)], ['Maitake (hen of the woods)', 'fungi', [9, 10]], ['Morels', 'fungi', [4, 5]], ['Porcini', 'fungi', r(8, 10)], ['Hedgehog mushrooms', 'fungi', r(9, 11)], ['Black trumpets', 'fungi', r(7, 9)], ['Enoki', 'fungi', all]],
  canada: [...FARMED, ['Morels', 'fungi', [5, 6]], ['Chanterelles', 'fungi', r(7, 9)], ['Porcini', 'fungi', r(8, 9)], ['Hedgehog mushrooms', 'fungi', r(8, 10)], ['Enoki', 'fungi', all]],
  korea: [['Oyster mushrooms (neutari)', 'fungi', all], ['Enoki (paengi)', 'fungi', all], ['King oyster (saesongi)', 'fungi', all], ['Lion’s mane', 'fungi', all], ['Maitake (hen of the woods)', 'fungi', all]],
  aus: [...FARMED, ['Enoki', 'fungi', all], ['Saffron milk caps', 'fungi', r(3, 6)], ['Slippery jacks', 'fungi', r(3, 6)], ['Porcini', 'fungi', r(3, 5)]],
  tropical: [...FARMED, ['Straw mushrooms', 'fungi', all], ['Enoki', 'fungi', all]],
  india: [...FARMED, ['Straw mushrooms', 'fungi', r(6, 9)], ['Morels', 'fungi', r(3, 5)]],
  eastasia: [['Shiitake', 'fungi', all], ['Enoki', 'fungi', all], ['Oyster mushrooms', 'fungi', all], ['King oyster mushrooms', 'fungi', all], ['Maitake (hen of the woods)', 'fungi', all], ['Lion’s mane', 'fungi', all], ['Matsutake', 'fungi', [9, 10]]],
};
FUNGI.central.push(['Wood ear mushrooms', 'fungi', r(10, 4)]); // jelly ear fruits on elder through the cold months
FUNGI.france = [...FUNGI.central, ['Black truffles', 'fungi', r(12, 2)]];
FUNGI.spain = [...FUNGI.med, ['Black truffles', 'fungi', r(12, 2)]]; // Teruel and Soria truffle grounds
FUNGI.us.push(['Yellowfoot chanterelles', 'fungi', r(11, 2)]); // Pacific Northwest winter chanterelle
// A real photo per mushroom (Wikimedia Commons): [file in images/fungi, author, licence, source page]
const WM = 'https://commons.wikimedia.org/wiki/File:';
export const FUNGI_PIC = [
  // king oyster first, or "King oyster mushrooms" matches the plain oyster mushroom photo
  [/king oyster/i, 'king-oyster', 'Diego Delso', 'CC BY-SA 3.0', WM + 'Seta_de_cardo_(Pleurotus_eryngii),_2012-10-03,_DD_01.JPG'],
  [/oyster mushrooms|neutari/i, 'oyster', 'Jean-Pol Grandmont', 'CC BY 3.0', WM + 'Pleurotus_ostreatus_JPG7.jpg'],
  [/shiitake/i, 'shiitake', 'frankenstoen', 'CC BY 2.0', WM + 'Shiitakegrowing.jpg'],
  [/button/i, 'button', 'Chris 73', 'CC BY-SA 3.0', WM + 'ChampignonMushroom.jpg'],
  [/lion/i, 'lions-mane', 'Alison Northup', 'CC BY 4.0', WM + 'Lion%27s-mane_mushroom_imported_from_iNaturalist_photo_29576097_on_21_March_2024.jpg'],
  [/porcini/i, 'porcini', 'ReddishClover', 'CC BY-SA 4.0', WM + 'Boletus_edulis_IT.jpg'],
  [/chanterelle/i, 'chanterelle', 'Wikimedia Commons', 'CC BY-SA 3.0', WM + 'Chanterelle_Cantharellus_cibarius.jpg'],
  [/morel/i, 'morel', 'Beentree', 'CC BY-SA 4.0', WM + 'Morchella_conica_1_beentree.jpg'],
  [/maitake/i, 'maitake', 'Lukas from London', 'CC BY-SA 2.0', WM + 'Grifola_frondosa_(29715305790).jpg'],
  [/enoki/i, 'enoki', 'frankenstoen', 'CC BY-SA 2.0', WM + 'Flammulina_velutipes_(Enokitake,_winter_mushroom).jpg'],
  [/black trumpet/i, 'black-trumpet', 'Jean-Pol Grandmont', 'CC BY 3.0', WM + 'Craterellus_cornucopioides_JPG1.jpg'],
  [/hedgehog/i, 'hedgehog', 'D J Kelly', 'Public domain', WM + 'Hedgehog_fungi2.jpg'],
  [/blewit/i, 'blewit', 'Jimmie Veitch', 'CC BY-SA 3.0', WM + 'Clitocybe_nuda_(Fr.)_H.E._Bigelow_%26_A.H._Sm_267650.jpg'],
  [/matsutake|songi/i, 'matsutake', 'Tomomarusan', 'CC BY 2.5', WM + 'Matsutake.jpg'],
  [/milk cap/i, 'milk-cap', 'Wikimedia Commons', 'CC BY-SA 3.0', WM + 'Lactarius_deliciosus.jpg'],
  [/straw mushroom/i, 'straw', 'Chong Fat', 'Public domain', WM + 'StrawMushroom.jpg'],
  [/slippery jack/i, 'slippery-jack', 'Walt Sturgeon', 'CC BY-SA 3.0', WM + 'Suillus_luteus_475376.jpg'],
];
export const fungiPic = f => FUNGI_PIC.find(([re]) => re.test(f)) || null;
const DATA = Object.fromEntries(Object.entries({ central: CENTRAL, france: FRANCE, north: NORTH, med: MED, spain: SPAIN, us: US, canada: CANADA, korea: KOREA, aus: AUS, tropical: TROPICAL, india: INDIA, eastasia: EASTASIA }).map(([k, v]) => [k, [...v, ...FUNGI[k]]]));
const FUNGUS = /mushroom|truffle|chanterelle|shiitake|morel|porcini|songi|enoki|maitake|matsutake|slippery jack|lion’s mane|black trumpet|blewit|milk cap|saesongi/i;

// TCM season for the month (southern regions are shifted by 6 months).
const SEASON_N = { 12: 'Winter', 1: 'Winter', 2: 'Winter', 3: 'Spring', 4: 'Spring', 5: 'Spring', 6: 'Summer', 7: 'Summer', 8: 'Late summer', 9: 'Autumn', 10: 'Autumn', 11: 'Autumn' };
export const SEASON_TCM = {
  Winter: { el: 'Water', han: '水', note: 'Season of the Kidney: warm, slow-cooked roots, broths and dark foods. Rest and store energy.',
    emotion: ['Wisdom & willpower', 'Fear'], sleep: 'Go to bed early and rise with the light. Winter is for storing energy.',
    tea: 'Ginger, cinnamon, or chai with warm raw milk', ritual: { t: 'Kidney warming', steps: ['Soak your feet in hot water with ginger for 15 minutes.', 'Rub your lower back with warm palms until it glows.', 'Eat one warm, slow-cooked meal with bone broth.'] } },
  Spring: { el: 'Wood', han: '木', note: 'Season of the Liver: fresh greens and wild herbs to move energy after winter.',
    emotion: ['Kindness & vision', 'Anger & frustration'], sleep: 'Rise a little earlier and take a brisk morning walk outside.',
    tea: 'Nettle, fresh mint or green tea', ritual: { t: 'Liver awakening', steps: ['Start the day with warm lemon water.', 'Stretch your sides and twist gently for 5 minutes.', 'Eat a handful of fresh spring greens or wild herbs.'] } },
  Summer: { el: 'Fire', han: '火', note: 'Season of the Heart: light, colourful, cooling fruit and raw vegetables.',
    emotion: ['Joy & connection', 'Restlessness'], sleep: 'Later nights are natural. Rest in the hottest part of the day.',
    tea: 'Peppermint, hibiscus or green tea', ritual: { t: 'Heart opening', steps: ['Eat a fruit breakfast outdoors in the morning light.', 'Dance or laugh with someone you love.', 'End the day with a cool foot bath and slow breathing.'] } },
  'Late summer': { el: 'Earth', han: '土', note: 'Season of the Spleen: sweet, golden, grounding foods. Corn, squash, ripe fruit.',
    emotion: ['Care & stability', 'Worry & overthinking'], sleep: 'Keep regular meal and sleep times. Routine steadies the Spleen.',
    tea: 'Chamomile, fennel or ginger', ritual: { t: 'Grounding', steps: ['Walk barefoot on grass or earth for 10 minutes.', 'Eat warm, golden food at regular times.', 'Write down your worries, then close the notebook.'] } },
  Autumn: { el: 'Metal', han: '金', note: 'Season of the Lung: pears, roots and pungent warming spices to protect and moisten.',
    emotion: ['Clarity & letting go', 'Grief'], sleep: 'Sleep early, rise early. Protect your breath from cold wind.',
    tea: 'Ginger with raw honey, cinnamon, rooibos or chai', ritual: { t: 'Letting go', steps: ['Take 10 deep breaths in fresh air every morning.', 'Declutter one drawer, closet or inbox.', 'Gently stew a pear with ginger and eat it warm.'] } },
};

// France and Spain have their own food lists; everywhere else in the app (dishes, world kitchen) they still count as central and med
const PARENT = { france: 'central', spain: 'med' };
const listRegion = code => (COUNTRIES.find(c => c[0] === code) || ['DE', 'Germany', 'central'])[2];
export function countryRegion(code) { const x = listRegion(code); return PARENT[x] || x; }
export function guessCountry() {
  const l = (navigator.language || 'de-DE').split('-');
  const code = (l[1] || '').toUpperCase();
  if (COUNTRIES.some(c => c[0] === code)) return code;
  return { de: 'DE', en: 'GB', fr: 'FR', es: 'ES', it: 'IT', nl: 'NL', pt: 'PT', el: 'GR', pl: 'PL', sv: 'SE', da: 'DK', nb: 'NO', tr: 'TR', cs: 'CZ', ko: 'KR', hi: 'IN', ja: 'JP', zh: 'CN', th: 'TH', vi: 'VN', id: 'ID', ms: 'MY', ar: 'AE', he: 'IL', ru: 'RU', uk: 'UA', hu: 'HU', ro: 'RO', bg: 'BG', sk: 'SK', sl: 'SI', hr: 'HR', sr: 'RS', et: 'EE', lv: 'LV', lt: 'LT', is: 'IS', fi: 'FI' }[l[0]] || 'DE';
}
export function seasonal(code, month) {
  const region = listRegion(code);
  const seen = new Set(); // a food listed twice in one region (Morels in the US) shows once
  return DATA[region].filter(([f, , m]) => m.includes(month) && !seen.has(f) && seen.add(f)).map(([f, kind]) => ({ f, kind: FUNGUS.test(f) ? 'fungi' : kind, ...foodInfo(f, kind) }));
}
export function seasonName(code, month) {
  const m = countryRegion(code) === 'aus' ? ((month + 5) % 12) + 1 : month;
  return SEASON_N[m];
}

// Per-food details: TCM thermal nature, key nutrients, best cycle phases.
// nature: warm | neutral | cool. Phases: m=menstrual f=follicular o=ovulatory l=luteal.
const I = (nature, nut, ph) => ({ nature, nut, ph: ph.split('').map(c => ({ m: 'menstrual', f: 'follicular', o: 'ovulatory', l: 'luteal' })[c]) });
export const FOOD_INFO = {
  'oyster mushrooms': I('warm', ['B vitamins', 'Beta-glucans', 'Iron'], 'mf'), 'button mushrooms': I('cool', ['Selenium', 'B vitamins', 'Potassium'], 'fo'),
  'king oyster mushrooms': I('neutral', ['Ergothioneine', 'B vitamins', 'Fibre'], 'fl'), 'king oyster (saesongi)': I('neutral', ['Ergothioneine', 'B vitamins', 'Fibre'], 'fl'),
  'lion’s mane': I('neutral', ['Beta-glucans', 'B vitamins'], 'l'), 'enoki': I('cool', ['B vitamins', 'Fibre'], 'fo'),
  'black trumpets': I('neutral', ['Iron', 'Vitamin D', 'B vitamins'], 'm'), 'hedgehog mushrooms': I('neutral', ['Vitamin D', 'Potassium'], 'ml'),
  'wood blewits': I('neutral', ['B vitamins', 'Potassium'], 'l'), 'matsutake': I('neutral', ['Vitamin D', 'Selenium'], 'f'),
  'saffron milk caps': I('neutral', ['Vitamin D', 'Fibre'], 'l'), 'straw mushrooms': I('cool', ['Protein', 'Vitamin C'], 'o'),
  'aged kimchi (mugeunji)': I('warm', ['Probiotics', 'Vitamin C'], 'fol'), 'soybean sprouts (kongnamul)': I('cool', ['Vitamin C', 'Folate', 'Fibre'], 'fo'),
  'young chicken (boknal season)': I('warm', ['Protein', 'Collagen', 'B vitamins'], 'ml'), 'abalone (jeonbok)': I('neutral', ['Iron', 'Zinc', 'Protein'], 'm'),
  'new-crop rice (haepssal)': I('neutral', ['Complex carbs', 'B vitamins'], 'l'), 'garaetteok (new year rice cakes)': I('neutral', ['Complex carbs'], 'm'),
  'napa cabbage': I('cool', ['Vitamin C', 'Folate', 'Fibre'], 'fo'), 'korean radish (mu)': I('cool', ['Vitamin C', 'Digestive enzymes'], 'ol'),
  'spinach (sigeumchi)': I('cool', ['Iron', 'Magnesium', 'Folate'], 'ml'), 'spring wild greens (naengi, dallae, ssuk)': I('warm', ['Iron', 'Vitamin C', 'Folate'], 'mf'),
  'minari (water dropwort)': I('cool', ['Vitamin C', 'Potassium'], 'f'), 'bamboo shoots': I('cool', ['Fibre', 'Potassium'], 'o'),
  'potatoes': I('neutral', ['Potassium', 'Vitamin C', 'Complex carbs'], 'l'), 'zucchini (aehobak)': I('cool', ['Potassium', 'Water'], 'o'),
  'perilla leaves (kkaennip)': I('warm', ['Omega-3', 'Calcium', 'Iron'], 'mf'), 'peppers (gochu)': I('warm', ['Vitamin C', 'Capsaicin'], 'mo'),
  'eggplant': I('cool', ['Fibre', 'Antioxidants'], 'o'), 'pumpkin (danhobak)': I('warm', ['Beta-carotene', 'Magnesium'], 'lm'),
  'sweet potatoes (goguma)': I('neutral', ['Beta-carotene', 'Complex carbs', 'Vitamin B6'], 'l'), 'burdock & lotus root': I('neutral', ['Inulin', 'Iron', 'Vitamin C'], 'ml'),
  'pine mushrooms (songi)': I('neutral', ['Vitamin D', 'Selenium'], 'f'), 'shiitake': I('neutral', ['Vitamin D', 'B vitamins'], 'f'),
  'korean melon (chamoe)': I('cool', ['Vitamin C', 'Water', 'Potassium'], 'o'), 'green plums (maesil)': I('neutral', ['Organic acids', 'Vitamin C'], 'f'),
  'peaches': I('warm', ['Vitamin C', 'Fibre'], 'fo'), 'asian pears (bae)': I('cool', ['Fibre', 'Water', 'Potassium'], 'l'),
  'jujubes (daechu)': I('warm', ['Iron', 'Vitamin C', 'Fibre'], 'ml'), 'jeju mandarins (gamgyul)': I('cool', ['Vitamin C', 'Folate'], 'f'),
  'hallabong': I('cool', ['Vitamin C', 'Folate'], 'f'), 'ginseng': I('warm', ['Ginsenosides'], 'm'), 'seaweed (gim & miyeok)': I('cool', ['Iodine', 'Iron', 'Calcium'], 'ml'),
  'pollock & cod': I('neutral', ['Protein', 'Iodine', 'Vitamin B12'], 'ml'), 'hairtail (galchi)': I('warm', ['Omega-3', 'Protein'], 'fl'),
  'blue crab (kkotge)': I('cool', ['Zinc', 'Selenium', 'Vitamin B12'], 'fo'), 'baby octopus (jjukkumi)': I('neutral', ['Iron', 'Taurine', 'B12'], 'm'),
  'clams': I('cool', ['Iron', 'Vitamin B12', 'Zinc'], 'm'),
  'turnip greens': I('warm', ['Calcium', 'Folate', 'Vitamin K'], 'mf'), 'cardoons': I('cool', ['Fibre', 'Magnesium', 'Folate'], 'l'),
  'octopus': I('neutral', ['Iron', 'Vitamin B12', 'Selenium'], 'm'), 'cuttlefish': I('neutral', ['Iron', 'Vitamin B12', 'Copper'], 'mf'),
  'red mullet': I('neutral', ['Omega-3', 'Vitamin D', 'Iodine'], 'fo'),
  'saskatoon berries': I('neutral', ['Iron', 'Manganese', 'Fibre'], 'mf'), 'wild blueberries': I('cool', ['Antioxidants', 'Vitamin C'], 'fo'),
  'haskap berries': I('cool', ['Vitamin C', 'Antioxidants'], 'f'), 'arctic char': I('warm', ['Omega-3', 'Vitamin D', 'Protein'], 'ml'),
  'atlantic lobster': I('warm', ['Zinc', 'Selenium', 'Copper'], 'fo'), 'pacific halibut': I('neutral', ['Protein', 'Selenium', 'Vitamin D'], 'ml'),
  'wild rice': I('neutral', ['Magnesium', 'Zinc', 'Fibre'], 'l'), 'snapper': I('neutral', ['Protein', 'Selenium', 'Omega-3'], 'ml'),
  'prawns': I('warm', ['Zinc', 'Iodine', 'Selenium'], 'fo'), 'feijoa': I('cool', ['Vitamin C', 'Fibre', 'Folate'], 'f'),
  'collards & mustard greens': I('warm', ['Calcium', 'Vitamin K', 'Folate'], 'mfl'), 'turnips & rutabaga': I('neutral', ['Vitamin C', 'Fibre'], 'l'),
  'beets': I('neutral', ['Folate', 'Manganese', 'Nitrates'], 'm'), 'broccoli & cauliflower': I('neutral', ['Sulforaphane', 'Vitamin C'], 'fol'),
  'persimmon': I('cool', ['Vitamin A', 'Fibre', 'Manganese'], 'l'), 'avocado': I('neutral', ['Healthy fats', 'Potassium', 'Vitamin E'], 'ol'),
  'maple syrup': I('warm', ['Manganese', 'Zinc'], 'm'), 'dungeness crab': I('cool', ['Zinc', 'Vitamin B12', 'Selenium'], 'fo'),
  'spinach & silverbeet': I('cool', ['Iron', 'Magnesium', 'Folate'], 'ml'), 'sweet potatoes': I('neutral', ['Beta-carotene', 'Complex carbs', 'Vitamin B6'], 'l'),
  'kiwifruit': I('cool', ['Vitamin C', 'Fibre'], 'f'), 'custard apple': I('neutral', ['Vitamin C', 'Vitamin B6', 'Magnesium'], 'l'),
  'mussels': I('warm', ['Iron', 'Vitamin B12', 'Omega-3'], 'm'),
  'kale': I('neutral', ['Calcium', 'Vitamin K', 'Iron'], 'mfo'), 'brussels sprouts': I('neutral', ['Fibre', 'Vitamin C', 'Sulforaphane'], 'ol'),
  'savoy & red cabbage': I('neutral', ['Vitamin C', 'Fibre'], 'ol'), 'cabbage': I('neutral', ['Vitamin C', 'Fibre'], 'ol'), 'leeks': I('warm', ['Prebiotic fibre', 'Folate'], 'ml'),
  'parsnips': I('warm', ['Complex carbs', 'Folate', 'Potassium'], 'l'), 'beetroot': I('neutral', ['Folate', 'Manganese', 'Nitrates'], 'm'), 'carrots': I('neutral', ['Beta-carotene', 'Fibre'], 'fl'),
  'celeriac': I('neutral', ['Vitamin K', 'Potassium'], 'l'), 'salsify': I('neutral', ['Inulin', 'Iron'], 'm'), "lamb's lettuce": I('cool', ['Iron', 'Vitamin C', 'Folate'], 'f'),
  'wild garlic': I('warm', ['Vitamin C', 'Allicin'], 'f'), 'rhubarb': I('cool', ['Calcium', 'Vitamin K'], 'f'), 'asparagus': I('cool', ['Folate', 'Prebiotic fibre'], 'fo'),
  'radishes': I('cool', ['Vitamin C'], 'ol'), 'spinach': I('cool', ['Iron', 'Magnesium', 'Folate'], 'ml'), 'lettuce': I('cool', ['Folate', 'Water'], 'o'),
  'kohlrabi': I('neutral', ['Vitamin C', 'Fibre'], 'fo'), 'peas': I('neutral', ['Protein', 'Fibre', 'Zinc'], 'f'), 'courgette': I('cool', ['Potassium', 'Water'], 'o'), 'zucchini': I('cool', ['Potassium', 'Water'], 'o'),
  'cucumber': I('cool', ['Water', 'Potassium'], 'o'), 'cucumbers': I('cool', ['Water', 'Potassium'], 'o'), 'tomatoes': I('cool', ['Lycopene', 'Vitamin C'], 'o'),
  'peppers': I('neutral', ['Vitamin C', 'Antioxidants'], 'mo'), 'green beans': I('neutral', ['Fibre', 'Folate'], 'f'), 'broccoli': I('neutral', ['Sulforaphane', 'Vitamin C', 'Calcium'], 'fo'),
  'cauliflower': I('neutral', ['Vitamin C', 'Choline'], 'o'), 'fennel': I('warm', ['Fibre', 'Potassium'], 'l'), 'sweetcorn': I('neutral', ['Fibre', 'B vitamins'], 'f'),
  'pumpkin & squash': I('warm', ['Beta-carotene', 'Magnesium'], 'lm'), 'pumpkin': I('warm', ['Beta-carotene', 'Magnesium'], 'lm'), 'pumpkin & winter squash': I('warm', ['Beta-carotene', 'Magnesium'], 'lm'),
  'baby potatoes': I('neutral', ['Potassium', 'Vitamin B6'], 'l'), 'mushrooms & chanterelles': I('neutral', ['Vitamin D', 'B vitamins'], 'mf'), 'mushrooms': I('neutral', ['Vitamin D', 'B vitamins'], 'mf'),
  'strawberries': I('cool', ['Vitamin C', 'Folate'], 'fo'), 'cherries': I('warm', ['Melatonin', 'Antioxidants', 'Potassium'], 'ml'), 'gooseberries & currants': I('cool', ['Vitamin C'], 'f'),
  'raspberries': I('neutral', ['Fibre', 'Vitamin C'], 'o'), 'blueberries': I('neutral', ['Antioxidants', 'Fibre'], 'fo'), 'apricots': I('warm', ['Beta-carotene', 'Potassium'], 'm'),
  'plums': I('cool', ['Fibre', 'Antioxidants'], 'l'), 'blackberries': I('neutral', ['Fibre', 'Vitamin C'], 'o'), 'elderberries': I('neutral', ['Vitamin C', 'Antioxidants'], 'm'),
  'grapes': I('neutral', ['Antioxidants', 'Potassium'], 'f'), 'apples': I('cool', ['Fibre', 'Pectin'], 'fol'), 'pears': I('cool', ['Fibre', 'Potassium'], 'l'),
  'quince': I('warm', ['Fibre', 'Vitamin C'], 'm'), 'walnuts': I('warm', ['Omega-3', 'Magnesium'], 'mo'), 'chestnuts': I('warm', ['Complex carbs', 'Potassium'], 'ml'),
  'hazelnuts': I('neutral', ['Vitamin E', 'Magnesium'], 'f'), 'nettle': I('cool', ['Iron', 'Calcium', 'Magnesium'], 'mf'), 'dandelion greens': I('cool', ['Calcium', 'Vitamin K'], 'f'),
  'elderflower': I('cool', ['Flavonoids'], 'o'), 'rosehips': I('neutral', ['Vitamin C'], 'm'), 'sea buckthorn': I('neutral', ['Vitamin C', 'Omega-7'], 'fm'),
  'wild berries': I('neutral', ['Antioxidants', 'Vitamin C'], 'o'), 'chives': I('warm', ['Vitamin K'], 'f'), 'parsley': I('neutral', ['Vitamin C', 'Iron', 'Vitamin K'], 'm'),
  'dill': I('warm', ['Calcium'], 'l'), 'basil': I('warm', ['Vitamin K', 'Antioxidants'], 'o'), 'thyme & sage': I('warm', ['Antioxidants'], 'm'),
  'horseradish': I('warm', ['Vitamin C', 'Glucosinolates'], 'm'), 'jerusalem artichoke': I('neutral', ['Inulin', 'Iron'], 'm'), 'red & black radish': I('cool', ['Vitamin C'], 'l'),
  'spring onions': I('warm', ['Vitamin K'], 'f'), 'oranges & mandarins': I('cool', ['Vitamin C', 'Folate'], 'f'), 'lemons': I('cool', ['Vitamin C'], 'm'),
  'artichokes': I('neutral', ['Fibre', 'Folate'], 'o'), 'chard': I('cool', ['Magnesium', 'Iron', 'Vitamin K'], 'ml'), 'broad beans': I('neutral', ['Protein', 'Folate', 'Iron'], 'f'),
  'peaches & nectarines': I('warm', ['Vitamin C', 'Beta-carotene'], 'o'), 'peaches & plums': I('warm', ['Vitamin C', 'Beta-carotene'], 'o'), 'melon & watermelon': I('cool', ['Water', 'Potassium'], 'o'),
  'watermelon': I('cool', ['Water', 'Potassium'], 'o'), 'aubergine': I('cool', ['Fibre', 'Antioxidants'], 'o'), 'figs': I('neutral', ['Calcium', 'Fibre'], 'l'),
  'pomegranate': I('warm', ['Antioxidants', 'Vitamin C'], 'mo'), 'persimmon': I('cool', ['Beta-carotene', 'Fibre'], 'l'), 'almonds': I('neutral', ['Magnesium', 'Calcium', 'Vitamin E'], 'l'),
  'olives': I('neutral', ['Healthy fats', 'Vitamin E'], 'f'), 'wild greens': I('cool', ['Calcium', 'Iron'], 'f'), 'wild fennel': I('warm', ['Fibre'], 'l'),
  'prickly pear': I('cool', ['Magnesium', 'Vitamin C'], 'o'), 'rosemary & oregano': I('warm', ['Antioxidants'], 'm'), 'mint': I('cool', ['Menthol'], 'l'),
  'loquat': I('cool', ['Beta-carotene'], 'o'), 'sweet potatoes': I('neutral', ['Beta-carotene', 'Vitamin B6', 'Complex carbs'], 'lm'), 'root vegetables': I('warm', ['Complex carbs', 'Potassium'], 'lm'),
  'citrus': I('cool', ['Vitamin C', 'Folate'], 'f'), 'rhubarb ': I('cool', ['Calcium'], 'f'), 'cranberries': I('neutral', ['Vitamin C', 'Proanthocyanidins'], 'f'),
  'pecans & walnuts': I('warm', ['Omega-3', 'Magnesium', 'Zinc'], 'ml'), 'ramps (wild leeks)': I('warm', ['Vitamin C', 'Iron'], 'f'), 'fiddleheads': I('neutral', ['Omega-3', 'Iron'], 'f'),
  'morels': I('neutral', ['Vitamin D', 'Iron'], 'm'), 'oyster & shiitake mushrooms': I('neutral', ['Vitamin D', 'B vitamins', 'Fibre'], 'mf'), 'porcini': I('neutral', ['Vitamin D', 'Protein', 'Selenium'], 'ml'), 'chanterelles': I('neutral', ['Vitamin D', 'Iron'], 'mf'), 'maitake (hen of the woods)': I('neutral', ['Vitamin D', 'Beta-glucans'], 'fl'), 'oyster mushrooms (neutari)': I('neutral', ['Vitamin D', 'B vitamins'], 'mf'), 'enoki (paengi)': I('cool', ['B vitamins', 'Fibre'], 'fo'), 'pine mushrooms (saffron milk caps)': I('neutral', ['Vitamin D', 'Fibre'], 'l'), 'slippery jacks': I('neutral', ['Vitamin D', 'Fibre'], 'l'), 'parsley & cilantro': I('neutral', ['Vitamin C', 'Iron'], 'm'), 'parsley & coriander': I('neutral', ['Vitamin C', 'Iron'], 'm'),
  'raw honey': I('neutral', ['Enzymes', 'Antioxidants'], 'mfol'), 'mango': I('cool', ['Vitamin C', 'Beta-carotene'], 'o'), 'stone fruit': I('warm', ['Vitamin C', 'Beta-carotene'], 'o'),
  'berries': I('neutral', ['Antioxidants', 'Fibre'], 'fo'), 'feijoa': I('neutral', ['Vitamin C', 'Fibre'], 'f'), 'broccoli & cauliflower': I('neutral', ['Sulforaphane', 'Vitamin C'], 'fo'),
  'peas & broad beans': I('neutral', ['Protein', 'Folate'], 'f'), 'avocado': I('neutral', ['Healthy fats', 'Potassium', 'Folate'], 'fl'), 'macadamias': I('neutral', ['Healthy fats', 'Magnesium'], 'l'),
  'passionfruit': I('cool', ['Fibre', 'Vitamin C'], 'o'),
  'venison & wild boar': I('warm', ['Heme iron', 'Zinc', 'B12'], 'ml'), 'venison': I('warm', ['Heme iron', 'Zinc', 'B12'], 'ml'), 'wild boar': I('warm', ['Heme iron', 'Zinc'], 'ml'),
  'goose & duck': I('neutral', ['Iron', 'Healthy fats'], 'm'), 'carp': I('neutral', ['Protein', 'Vitamin D'], 'l'), 'trout & char': I('warm', ['Omega-3', 'Vitamin D'], 'fo'),
  'matjes herring': I('neutral', ['Omega-3', 'Vitamin D', 'B12'], 'fo'), 'mussels': I('warm', ['Iron', 'B12', 'Zinc'], 'm'), 'oysters': I('cool', ['Zinc', 'B12', 'Iron'], 'fo'),
  'spring lamb': I('warm', ['Heme iron', 'Zinc', 'B12'], 'ml'), 'grass-fed raw milk & butter': I('neutral', ['Calcium', 'Vitamin A', 'K2'], 'lf'), 'pasture eggs': I('neutral', ['Choline', 'Vitamin D', 'Protein'], 'mfol'),
  'sardines': I('neutral', ['Omega-3', 'Calcium', 'Vitamin D'], 'ol'), 'anchovies': I('warm', ['Omega-3', 'Calcium'], 'o'), 'bluefin tuna': I('neutral', ['Omega-3', 'Selenium'], 'o'),
  'fresh sheep & goat cheese': I('neutral', ['Calcium', 'Protein'], 'l'), 'wild salmon': I('warm', ['Omega-3', 'Vitamin D', 'Astaxanthin'], 'mfol'), 'halibut': I('neutral', ['Protein', 'Selenium'], 'f'),
  'turkey': I('neutral', ['Vitamin B6', 'Tryptophan'], 'l'),
  'samphire': I('cool', ['Iodine', 'Minerals'], 'o'), 'watercress': I('cool', ['Vitamin K', 'Calcium', 'Iron'], 'f'), 'purple sprouting broccoli': I('neutral', ['Sulforaphane', 'Vitamin C'], 'f'),
  'damsons': I('cool', ['Antioxidants', 'Fibre'], 'l'), 'lingonberries': I('neutral', ['Vitamin C', 'Antioxidants'], 'f'), 'cloudberries': I('neutral', ['Vitamin C', 'Vitamin E'], 'o'),
  'bilberries': I('neutral', ['Anthocyanins', 'Vitamin C'], 'fo'), 'mackerel': I('warm', ['Omega-3', 'Vitamin D', 'B12'], 'mfol'), 'cod': I('neutral', ['Protein', 'Iodine'], 'f'),
  'crab & langoustine': I('cool', ['Zinc', 'Iodine'], 'o'),
  'sour cherries': I('warm', ['Melatonin', 'Anthocyanins'], 'ml'), 'mirabelle plums': I('neutral', ['Vitamin A', 'Fibre'], 'fl'), 'greengages': I('neutral', ['Vitamin C', 'Fibre'], 'fo'),
  'vineyard peaches': I('warm', ['Vitamin C', 'Polyphenols'], 'fo'), 'aronia berries': I('cool', ['Anthocyanins', 'Vitamin K'], 'ml'), 'kiwi berries': I('cool', ['Vitamin C', 'Fibre'], 'fo'),
  'wild strawberries': I('cool', ['Vitamin C', 'Folate'], 'fo'), 'sloes': I('neutral', ['Polyphenols', 'Vitamin C'], 'l'), 'blood oranges': I('cool', ['Vitamin C', 'Anthocyanins'], 'mf'),
  'mulberries': I('cool', ['Iron', 'Vitamin C'], 'mf'), 'mulberries (oddi)': I('cool', ['Iron', 'Vitamin C'], 'mf'), 'fresh dates': I('warm', ['Potassium', 'Magnesium', 'Natural sugar'], 'ml'),
  'cherimoya': I('cool', ['Vitamin B6', 'Vitamin C'], 'l'), 'nectarines': I('warm', ['Vitamin C', 'Beta-carotene'], 'fo'),   'cantaloupe & honeydew': I('cool', ['Vitamin C', 'Water', 'Potassium'], 'o'), 'grapefruit': I('cool', ['Vitamin C', 'Lycopene'], 'fo'),
  'meyer lemons': I('cool', ['Vitamin C'], 'fo'), 'kumquats': I('warm', ['Vitamin C', 'Fibre'], 'fl'), 'pawpaws': I('neutral', ['Vitamin C', 'Magnesium'], 'l'),
  'huckleberries': I('neutral', ['Anthocyanins', 'Vitamin C'], 'fo'), 'lychees': I('warm', ['Vitamin C', 'Copper'], 'fo'), 'lychee': I('warm', ['Vitamin C', 'Copper'], 'fo'),
  'rockmelon': I('cool', ['Vitamin C', 'Beta-carotene'], 'o'), 'nashi pears': I('cool', ['Fibre', 'Water'], 'o'), 'tamarillos': I('neutral', ['Vitamin C', 'Vitamin A'], 'fl'),
  'shine muscat grapes': I('neutral', ['Polyphenols', 'Potassium'], 'fo'), 'plums (jadu)': I('neutral', ['Vitamin C', 'Fibre'], 'fl'), 'apricots (salgu)': I('neutral', ['Beta-carotene', 'Iron'], 'mf'),
  'bokbunja (black raspberries)': I('warm', ['Ellagic acid', 'Anthocyanins'], 'mf'), 'kiwi (chamdarae)': I('cool', ['Vitamin C', 'Fibre'], 'fo'), 'yuja citron': I('warm', ['Vitamin C', 'Hesperidin'], 'ml'),
  'cheonhyehyang & redhyang': I('cool', ['Vitamin C', 'Folate'], 'fo'), 'melon': I('cool', ['Vitamin C', 'Water'], 'o'), 'melons': I('cool', ['Vitamin C', 'Water'], 'o'),
  'quince (mogwa)': I('warm', ['Pectin', 'Vitamin C'], 'ml'), 'omija berries': I('warm', ['Lignans', 'Vitamin C'], 'fl'), 'longan': I('warm', ['Vitamin C', 'Iron'], 'ml'),
  'durian': I('warm', ['B vitamins', 'Potassium', 'Healthy fats'], 'l'), 'soursop': I('cool', ['Vitamin C', 'Fibre'], 'o'), 'chikoo (sapota)': I('warm', ['Iron', 'Fibre'], 'ml'),
  'bayberries (yangmei)': I('warm', ['Vitamin C', 'Anthocyanins'], 'fo'), 'pomelo': I('cool', ['Vitamin C', 'Fibre'], 'fo'), 'jujubes': I('warm', ['Vitamin C', 'Iron'], 'ml'),
    'bananas': I('cool', ['Potassium', 'Vitamin B6'], 'ml'), 'snapper': I('neutral', ['Protein', 'Selenium'], 'f'), 'prawns': I('warm', ['Zinc', 'Iodine'], 'o'),
};
// 14 Dec 2026: the foods added for Germany, France, Spain, the US and Korea
Object.assign(FOOD_INFO, {
  // central Europe
  'parsley root': I('warm', ['Vitamin C', 'Potassium', 'Folate'], 'ml'), 'swede': I('neutral', ['Vitamin C', 'Potassium', 'Fibre'], 'l'),
  'chicory (belgian endive)': I('cool', ['Inulin', 'Folate'], 'fl'), 'sugarloaf & radicchio': I('cool', ['Vitamin K', 'Antioxidants'], 'fl'),
  'endive & frisée': I('cool', ['Folate', 'Vitamin K'], 'fo'), 'pointed cabbage': I('neutral', ['Vitamin C', 'Vitamin K', 'Fibre'], 'fo'),
  'rocket': I('cool', ['Vitamin K', 'Calcium', 'Nitrates'], 'fo'),
  'fresh garlic': I('warm', ['Allicin', 'Manganese'], 'mf'), 'onions': I('warm', ['Quercetin', 'Prebiotic fibre'], 'fl'),
  'romanesco': I('neutral', ['Sulforaphane', 'Vitamin C'], 'fo'), 'celery': I('cool', ['Potassium', 'Vitamin K'], 'ol'),
  'purslane': I('cool', ['Omega-3', 'Magnesium', 'Vitamin C'], 'ol'), 'turnips': I('neutral', ['Vitamin C', 'Fibre'], 'l'),
  'raw sauerkraut': I('neutral', ['Probiotics', 'Vitamin C'], 'fol'), 'winter cress': I('warm', ['Vitamin C', 'Glucosinolates'], 'f'),
  'chickweed': I('cool', ['Vitamin C', 'Iron', 'Magnesium'], 'f'), 'bittercress': I('warm', ['Vitamin C', 'Calcium'], 'f'),
  'ground elder': I('cool', ['Vitamin C', 'Potassium', 'Iron'], 'f'), 'wild sorrel': I('cool', ['Vitamin C', 'Iron'], 'fo'),
  'birch sap': I('cool', ['Manganese', 'Potassium'], 'f'), 'spruce tips': I('warm', ['Vitamin C'], 'f'), 'linden blossom': I('cool', ['Flavonoids'], 'l'),
  'cornelian cherries': I('warm', ['Vitamin C', 'Anthocyanins'], 'ml'), 'medlars': I('neutral', ['Fibre', 'Potassium'], 'l'),
  'alpine raw-milk cheese': I('neutral', ['Calcium', 'K2', 'Protein'], 'lf'), 'fresh goat cheese': I('neutral', ['Calcium', 'Protein'], 'fo'),
  'wild rabbit & hare': I('neutral', ['Protein', 'Iron', 'B12'], 'ml'), 'pheasant & wild duck': I('warm', ['Heme iron', 'Protein', 'B12'], 'ml'),
  'pike & zander': I('neutral', ['Protein', 'Selenium', 'Vitamin D'], 'fl'), 'lake whitefish': I('neutral', ['Omega-3', 'Protein', 'Vitamin D'], 'fo'),
  'sprats': I('warm', ['Omega-3', 'Calcium', 'Vitamin D'], 'ml'), 'baltic spring herring': I('neutral', ['Omega-3', 'Vitamin D', 'B12'], 'fo'),
  'smelt': I('neutral', ['Calcium', 'Omega-3'], 'f'), 'plaice': I('neutral', ['Protein', 'Iodine', 'Selenium'], 'fo'),
  'north sea brown shrimp': I('warm', ['Zinc', 'Iodine', 'Selenium'], 'fo'), 'wood ear mushrooms': I('neutral', ['Iron', 'Fibre'], 'm'),
  // France
  'crosnes': I('neutral', ['Inulin', 'Potassium'], 'l'), 'coco de paimpol beans': I('neutral', ['Protein', 'Folate', 'Fibre'], 'fl'),
  'wild asparagus': I('cool', ['Folate', 'Vitamin K'], 'fo'), 'corsican clementines': I('cool', ['Vitamin C', 'Folate'], 'f'),
  'menton lemons': I('cool', ['Vitamin C', 'Flavonoids'], 'f'), 'scallops': I('neutral', ['Zinc', 'B12', 'Selenium'], 'fo'),
  'sea urchins': I('cool', ['Zinc', 'Iodine', 'Omega-3'], 'fo'), 'spider crab': I('cool', ['Zinc', 'B12', 'Selenium'], 'fo'),
  'sea bass': I('neutral', ['Omega-3', 'Protein', 'Selenium'], 'fl'), 'salt-marsh lamb': I('warm', ['Heme iron', 'Zinc', 'B12'], 'ml'),
  "mont d'or cheese": I('warm', ['Calcium', 'Protein'], 'l'), 'black truffles': I('neutral', ['Fibre', 'Antioxidants'], 'l'),
  // Spain
  'calçots': I('warm', ['Quercetin', 'Prebiotic fibre'], 'fl'), 'green garlic': I('warm', ['Allicin', 'Vitamin C'], 'mf'),
  'padrón peppers': I('warm', ['Vitamin C', 'Vitamin B6'], 'o'), 'piquillo peppers': I('neutral', ['Vitamin C', 'Beta-carotene'], 'fo'),
  'golden thistle (tagarninas)': I('cool', ['Fibre', 'Iron'], 'f'), 'flat peaches': I('warm', ['Vitamin C', 'Beta-carotene'], 'o'),
  'brevas (early figs)': I('neutral', ['Calcium', 'Fibre', 'Potassium'], 'l'), 'tiger nuts (chufa)': I('neutral', ['Resistant starch', 'Magnesium', 'Vitamin E'], 'l'),
  'saffron': I('neutral', ['Crocin', 'Antioxidants'], 'l'), 'albacore tuna': I('neutral', ['Omega-3', 'Selenium', 'Protein'], 'fo'),
  'percebes (barnacles)': I('cool', ['Zinc', 'Iodine', 'Protein'], 'fo'), 'squid': I('neutral', ['B12', 'Copper', 'Protein'], 'mf'),
  'iberian pork (montanera)': I('neutral', ['Healthy fats', 'Vitamin B1', 'Zinc'], 'ml'), 'wild rabbit & partridge': I('neutral', ['Protein', 'Iron', 'B12'], 'ml'),
  // United States
  'satsumas': I('cool', ['Vitamin C', 'Folate'], 'f'), 'florida strawberries': I('cool', ['Vitamin C', 'Folate'], 'fo'),
  'muscadines': I('neutral', ['Resveratrol', 'Fibre'], 'fo'), 'asian pears': I('cool', ['Fibre', 'Water', 'Potassium'], 'l'),
  'sunchokes': I('neutral', ['Inulin', 'Iron'], 'm'), 'vidalia onions': I('warm', ['Quercetin', 'Prebiotic fibre'], 'f'),
  'fava beans': I('neutral', ['Protein', 'Folate', 'Iron'], 'f'), 'garlic scapes': I('warm', ['Allicin', 'Vitamin C'], 'f'),
  'arugula': I('cool', ['Vitamin K', 'Calcium', 'Nitrates'], 'fo'), 'okra': I('cool', ['Fibre', 'Folate', 'Magnesium'], 'o'),
  'field peas (black-eyed)': I('neutral', ['Protein', 'Folate', 'Iron'], 'fl'), 'tomatillos': I('cool', ['Vitamin C', 'Fibre'], 'o'),
  'hatch green chiles': I('warm', ['Vitamin C', 'Capsaicin'], 'mo'), 'yellowfoot chanterelles': I('neutral', ['Vitamin D', 'Iron'], 'mf'),
  'stone crab': I('cool', ['Zinc', 'B12', 'Protein'], 'fo'), 'bay scallops': I('neutral', ['Zinc', 'B12', 'Selenium'], 'fo'),
  'florida spiny lobster': I('warm', ['Zinc', 'Selenium', 'Copper'], 'fo'), 'snow crab': I('cool', ['Zinc', 'B12', 'Selenium'], 'fo'),
  'crawfish': I('warm', ['Protein', 'B12', 'Zinc'], 'fl'), 'shad': I('warm', ['Omega-3', 'Vitamin D', 'B12'], 'mf'),
  'sablefish (black cod)': I('warm', ['Omega-3', 'Vitamin D'], 'ml'), 'striped bass': I('neutral', ['Omega-3', 'Selenium', 'Protein'], 'fo'),
  'soft-shell crabs': I('cool', ['Calcium', 'Zinc', 'B12'], 'fo'), 'spot prawns': I('warm', ['Zinc', 'Iodine', 'Selenium'], 'fo'),
  'blue crabs': I('cool', ['Zinc', 'B12', 'Selenium'], 'fo'), 'maine lobster': I('warm', ['Zinc', 'Selenium', 'Copper'], 'fo'),
  'bluefish': I('warm', ['Omega-3', 'Vitamin D', 'B12'], 'ml'), 'gulf shrimp': I('warm', ['Iodine', 'Selenium', 'Protein'], 'fo'),
  'alaska king crab': I('cool', ['Zinc', 'B12', 'Selenium'], 'fo'), 'grass-finished beef': I('warm', ['Heme iron', 'Zinc', 'B12'], 'ml'),
  // South Korea
  'bomdong (winter cabbage)': I('neutral', ['Vitamin C', 'Calcium', 'Folate'], 'fo'), 'korean leeks (daepa)': I('warm', ['Vitamin K', 'Allicin'], 'm'),
  'korean yam (ma)': I('neutral', ['Potassium', 'Complex carbs', 'Fibre'], 'ml'), 'bellflower root (doraji)': I('neutral', ['Inulin', 'Fibre'], 'l'),
  'deodeok root': I('neutral', ['Fibre', 'Calcium'], 'l'), 'chamnamul': I('cool', ['Beta-carotene', 'Calcium', 'Vitamin C'], 'f'),
  'crown daisy (ssukgat)': I('cool', ['Beta-carotene', 'Calcium', 'Iron'], 'fl'), 'chwinamul (aster greens)': I('cool', ['Beta-carotene', 'Potassium', 'Calcium'], 'f'),
  'lettuce (sangchu)': I('cool', ['Folate', 'Vitamin K'], 'o'), 'garlic scapes (maneuljong)': I('warm', ['Allicin', 'Vitamin C'], 'f'),
  'onions (yangpa)': I('warm', ['Quercetin', 'Prebiotic fibre'], 'fl'), 'new garlic (haetmaneul)': I('warm', ['Allicin', 'Manganese'], 'mf'),
  'amaranth greens (bireum)': I('cool', ['Calcium', 'Iron', 'Vitamin C'], 'mo'), 'sweet potato stems (goguma julgi)': I('neutral', ['Fibre', 'Calcium'], 'o'),
  'bitter melon (yeoju)': I('cool', ['Vitamin C', 'Folate'], 'o'), 'taro (toran)': I('neutral', ['Potassium', 'Fibre'], 'l'),
  'garlic chives (buchu)': I('warm', ['Vitamin K', 'Beta-carotene'], 'm'), 'dureup (angelica tree shoots)': I('warm', ['Saponins', 'Vitamin C'], 'f'),
  'myeongi (wild garlic leaves)': I('warm', ['Allicin', 'Vitamin C'], 'f'), 'gondeure (thistle greens)': I('neutral', ['Fibre', 'Calcium', 'Beta-carotene'], 'l'),
  'dried persimmons (gotgam)': I('cool', ['Fibre', 'Beta-carotene', 'Potassium'], 'l'), 'green laver (maesaengi)': I('cool', ['Iron', 'Iodine', 'Calcium'], 'ml'),
  'pine nuts (jat)': I('warm', ['Zinc', 'Magnesium', 'Vitamin E'], 'l'), 'ginkgo nuts': I('neutral', ['Complex carbs', 'Vitamin B6'], 'l'),
  'perilla seeds (deulkkae)': I('warm', ['Omega-3', 'Calcium'], 'ml'), 'red beans (pat)': I('neutral', ['Potassium', 'Folate', 'Fibre'], 'l'),
  'gwamegi (sea-air dried saury)': I('warm', ['Omega-3', 'Vitamin D', 'Protein'], 'ml'), 'yellowtail (bangeo)': I('warm', ['Omega-3', 'Vitamin D', 'Protein'], 'fo'),
  'cockles (kkomak)': I('warm', ['Iron', 'B12', 'Zinc'], 'm'), 'sea cucumber (haesam)': I('warm', ['Collagen', 'Protein', 'Iron'], 'm'),
  'monkfish (agwi)': I('neutral', ['Protein', 'Collagen', 'Selenium'], 'ml'), 'snow crab (daege)': I('cool', ['Zinc', 'B12', 'Selenium'], 'fo'),
  'spanish mackerel (samchi)': I('warm', ['Omega-3', 'Vitamin D'], 'ml'), 'yellow croaker (jogi)': I('neutral', ['Protein', 'B12'], 'ml'),
  'red sea bream (chamdom)': I('neutral', ['Protein', 'Omega-3', 'Selenium'], 'fo'), 'sea squirt (meongge)': I('cool', ['Iron', 'Zinc'], 'fo'),
  'brown croaker (minmeo)': I('neutral', ['Protein', 'Collagen'], 'ml'), 'squid (ojingeo)': I('neutral', ['Taurine', 'B12', 'Copper'], 'mf'),
  'pacific saury (kkongchi)': I('warm', ['Omega-3', 'Vitamin D', 'B12'], 'ml'), 'gizzard shad (jeoneo)': I('warm', ['Omega-3', 'Calcium'], 'l'),
  'long-arm octopus (nakji)': I('neutral', ['Taurine', 'Iron', 'B12'], 'm'), 'big prawns (daeha)': I('warm', ['Zinc', 'Iodine', 'Protein'], 'fo'),
});
export function foodInfo(name, kind) {
  return FOOD_INFO[name.toLowerCase()] || { nature: kind === 'fruit' ? 'cool' : kind === 'herb' ? 'warm' : 'neutral', nut: [], ph: [] };
}

// Seasonal dish ideas. `keys` = seasonal foods the dish is built on (each entry: alternatives as regex);
// `extra` = pantry staples. Built on natural whole food: raw-first, warm when the body needs it,
// no oats, no tofu, few grains, raw dairy welcome.
const D = (name, warm, keys, extra, how) => ({ name, warm, keys, extra, how });
const K = (...a) => ({ ...D(...a), region: 'korea' });
export const SEASON_DISHES = [
  D('Roasted Root Bowl with Herb Butter', true, ['parsnip', 'carrot', 'beetroot', 'celeriac|jerusalem'], ['Butter or ghee', 'Thyme', 'Walnuts', 'Sea salt'], 'Roast the roots at 200 °C for 35 minutes, toss with melted herb butter and toasted walnuts.'),
  D('Kale, Leek & Bone Broth Soup', true, ['kale|cabbage', 'leek', 'carrot'], ['Bone broth', 'Garlic', 'Pasture egg'], 'Soften leeks in butter, add carrots and broth, simmer 15 minutes, stir in kale and finish with a soft egg.'),
  D('Pumpkin & Ginger Soup with Raw Cream', true, ['pumpkin|squash'], ['Fresh ginger', 'Bone broth', 'Raw cream', 'Pumpkin seeds'], 'Simmer pumpkin with ginger in broth until soft, blend, swirl in raw cream and top with seeds.'),
  D('Baked Apples & Pears with Walnuts', true, ['apple', 'pear|quince'], ['Walnuts', 'Cinnamon', 'Raw honey', 'Raw cream'], 'Bake the fruit with walnuts and cinnamon at 180 °C for 25 minutes; drizzle with raw honey and cream.'),
  D('Butter-Roasted Brussels Sprouts & Chestnuts', true, ['brussels', 'chestnut'], ['Butter', 'Sea salt', 'Lemon'], 'Halve the sprouts, roast with chestnuts and butter until golden and crisp-edged.'),
  D('Warm Spiced Plums with Raw Cream', true, ['plum'], ['Cinnamon', 'Star anise', 'Raw cream'], 'Gently stew halved plums with spices for 10 minutes, serve warm with cold raw cream.'),
  D('Beef & Root Winter Stew', true, ['beetroot|parsnip', 'carrot', 'celeriac|leek'], ['Grass-fed beef', 'Bone broth', 'Bay leaf'], 'Brown the beef, add roots and broth, cover and simmer low for 90 minutes.'),
  D('Asparagus with Soft Eggs & Wild Garlic Butter', true, ['asparagus', 'wild garlic|chive|spring onion'], ['Pasture eggs', 'Butter'], 'Steam asparagus 4 minutes, top with soft-boiled eggs and melted wild-garlic butter.'),
  D('Spring Nettle & Wild Greens Soup', true, ['nettle|wild greens|dandelion', 'spinach|chard'], ['Bone broth', 'Spring onion', 'Raw cream'], 'Wilt the greens in hot broth (gloves for nettles!), blend and finish with raw cream.'),
  D('Warm Rhubarb & Strawberry Compote', true, ['rhubarb', 'strawberr'], ['Raw honey', 'Vanilla', 'Raw yoghurt'], 'Simmer rhubarb with honey for 8 minutes, fold in strawberries, spoon over yoghurt.'),
  D('Summer Vegetable Stew', true, ['courgette|zucchini', 'tomato', 'pepper|aubergine'], ['Olive oil', 'Garlic', 'Basil'], 'Slowly stew the vegetables in olive oil and garlic for 30 minutes; finish with basil.'),
  D('Mushroom & Leek Ragout with Egg', true, ['mushroom|morel', 'leek|spring onion'], ['Butter', 'Thyme', 'Pasture egg'], 'Brown mushrooms in butter, add leeks and thyme, top with a fried egg.'),
  D('Braised Fish with Fennel & Citrus', true, ['fennel|wild fennel', 'orange|citrus|lemon'], ['Wild white fish', 'Olive oil', 'Olives'], 'Braise sliced fennel with citrus juice, nestle the fish on top and cook covered 10 minutes.'),
  D('Sweet Potato & Cranberry Bake', true, ['sweet potato', 'cranberr'], ['Butter', 'Cinnamon', 'Pecans'], 'Roast sweet potato wedges, add cranberries and pecans for the last 10 minutes.'),
  D('Shaved Fennel, Apple & Walnut Salad', false, ['fennel', 'apple', 'walnut|hazelnut'], ['Lemon', 'Olive oil', 'Raw cheese'], 'Shave fennel and apple thinly, toss with lemon, oil and nuts.'),
  D('Kohlrabi & Radish Slaw with Kefir Dill', false, ['kohlrabi', 'radish', 'dill|chive'], ['Kefir', 'Lemon', 'Sea salt'], 'Julienne kohlrabi and radish, dress with kefir, lemon and herbs.'),
  D('Berry & Raw Milk Bowl', false, ['strawberr|raspberr|blueberr|^berries|blackberr|wild berr'], ['Raw milk or kefir', 'Chia', 'Raw honey'], 'Blend half the berries with raw milk, pour over chia, top with whole berries.'),
  D('Tomato, Cucumber & Basil Salad', false, ['tomato', 'cucumber', 'basil|mint'], ['Olive oil', 'Sea salt', 'Raw cheese'], 'Chop, salt, dress with good olive oil. Summer in a bowl.'),
  D('Raw Carrot & Beet Salad', false, ['carrot', 'beetroot'], ['Lemon', 'Pumpkin seeds', 'Olive oil'], 'Grate both, dress with lemon and oil, finish with pumpkin seeds.'),
  D("Lamb's Lettuce, Pear & Hazelnut Salad", false, ["lamb's lettuce|spinach|lettuce", 'pear|apple', 'hazelnut|walnut'], ['Raw cheese', 'Apple cider vinegar', 'Olive oil'], 'Toss leaves with sliced pear, toasted nuts and crumbled raw cheese.'),
  D('Peaches with Raw Cream & Mint', false, ['peach|apricot|stone fruit', 'mint|basil'], ['Raw cream', 'Raw honey'], 'Slice ripe fruit, spoon over raw cream, scatter mint and a drizzle of honey.'),
  D('Watermelon, Cucumber & Mint', false, ['watermelon|melon', 'cucumber', 'mint'], ['Lime', 'Sea salt'], 'Cube, squeeze lime, pinch of salt. Instantly hydrating.'),
  D('Citrus & Pomegranate Salad', false, ['orange|citrus|mandarin', 'pomegranate'], ['Mint', 'Olive oil', 'Almonds'], 'Slice citrus into rounds, scatter pomegranate, mint and almonds.'),
  D('Spinach, Strawberry & Asparagus Salad', false, ['spinach|lettuce', 'strawberr', 'asparagus'], ['Lemon', 'Olive oil', 'Raw cheese'], 'Shave raw asparagus, toss with leaves and halved strawberries.'),
  D('Cherries & Raw Yoghurt Bowl', false, ['cherr'], ['Raw yoghurt or kefir', 'Almonds', 'Raw cacao nibs'], 'Pit cherries, layer with yoghurt, almonds and cacao nibs.'),
  D('Courgette Ribbons with Basil & Lemon', false, ['courgette|zucchini', 'basil|mint'], ['Lemon', 'Olive oil', 'Pumpkin seeds'], 'Peel courgette into ribbons, dress with lemon, oil, herbs and seeds.'),
  D('Figs with Raw Honey & Walnuts', false, ['fig', 'walnut|almond|hazelnut|macadamia'], ['Raw honey', 'Raw cream'], 'Quarter the figs, drizzle honey, add nuts and a spoon of cream.'),
  D('Mango & Avocado Salad', false, ['mango', 'avocado'], ['Lime', 'Coriander', 'Chili'], 'Cube both, squeeze lime, add herbs and a little chili.'),
  D('Artichokes with Lemon Butter', true, ['artichoke', 'lemon|orange'], ['Butter', 'Garlic', 'Sea salt'], 'Steam whole artichokes 30 minutes; dip the leaves in warm lemon-garlic butter.'),
  D('Orange, Fennel & Olive Salad', false, ['orange|citrus|mandarin', 'fennel|wild fennel'], ['Olives', 'Olive oil', 'Mint'], 'Slice oranges and fennel thinly, add olives and a glug of good oil.'),
  D('Warm Chard with Garlic & Lemon', true, ['chard|spinach|wild greens|turnip green', 'lemon|orange'], ['Olive oil', 'Garlic', 'Pine nuts'], 'Sauté greens with garlic for 3 minutes, finish with lemon and toasted pine nuts.'),
  D('Venison & Root Vegetable Stew', true, ['venison|wild boar', 'carrot|parsnip|celeriac|root'], ['Bone broth', 'Juniper', 'Red cabbage'], 'Brown the meat, add roots, broth and juniper; braise covered for 2 hours.'),
  D('Mussels in Garlic Broth', true, ['mussels'], ['Bone broth', 'Garlic', 'Parsley', 'Butter'], 'Steam mussels in garlicky broth with butter for 5 minutes until they open; finish with parsley.'),
  D('Matjes with Apple & Onion', false, ['matjes|herring', 'apple'], ['Red onion', 'Raw cream or kefir', 'Dill'], 'Slice apple and onion, fold into soured raw cream with dill, serve with the herring.'),
  D('Oysters with Lemon', false, ['oyster'], ['Lemon', 'Black pepper'], 'Shuck, squeeze lemon, eat fresh. The richest food source of zinc.'),
  D('Spring Lamb with Wild Herbs', true, ['spring lamb', 'wild garlic|parsley|thyme|rosemary|mint|chive'], ['Butter', 'Garlic', 'Lemon'], 'Roast the lamb with herbs and garlic; rest, then slice with a herb butter.'),
  D('Grilled Sardines with Lemon & Herbs', true, ['sardine|anchov', 'lemon|parsley|rosemary|basil'], ['Olive oil', 'Sea salt'], 'Grill whole sardines 2–3 minutes per side; finish with lemon, herbs and good oil.'),
  D('Wild Salmon with Summer Greens', true, ['salmon', 'zucchini|courgette|peas|spinach|asparagus'], ['Butter', 'Lemon', 'Dill'], 'Pan-sear the salmon in butter, serve on lightly wilted seasonal greens.'),
  D('Pan-Fried Mackerel with Dill Butter', true, ['mackerel', 'dill|chive|parsley'], ['Butter', 'Lemon', 'Baby potatoes'], 'Fry the mackerel skin-side down until crisp, spoon over melted dill butter.'),
  D('Wild Berries with Raw Cream', false, ['bilberr|cloudberr|lingonberr|wild berr'], ['Raw cream', 'Raw honey'], 'A bowl of just-picked berries, cold raw cream and a thread of honey.'),
  D('Braised Collards with Bone Broth', true, ['collard|kale|cabbage'], ['Bone broth', 'Pastured bacon', 'Garlic', 'Apple cider vinegar'], 'Crisp the bacon, add garlic and greens, pour in broth and braise 20 minutes; finish with a splash of vinegar.'),
  D('Roasted Turnips & Carrots with Maple Butter', true, ['turnip|parsnip|root', 'carrot|beet'], ['Butter', 'Maple syrup or raw honey', 'Thyme'], 'Roast the roots at 200 °C for 30 minutes, toss in melted butter with a little maple and thyme.'),
  D('Crab with Warm Lemon Butter', true, ['crab'], ['Butter', 'Lemon', 'Parsley'], 'Steam the crab 12–15 minutes, crack, and dip in melted lemon-parsley butter.'),
  D('Winter Citrus & Avocado Salad', false, ['citrus|orange|mandarin', 'avocado'], ['Olive oil', 'Sea salt', 'Mint'], 'Slice citrus into rounds, fan out avocado, salt, oil and mint.'),
  D('Persimmon & Pomegranate with Raw Yoghurt', false, ['persimmon', 'pomegranate'], ['Raw yoghurt or kefir', 'Raw honey'], 'Slice ripe persimmon, scatter pomegranate seeds, spoon over yoghurt.'),
  D('Leek & Silverbeet Soup with Raw Cream', true, ['leek', 'spinach|silverbeet|chard'], ['Bone broth', 'Butter', 'Raw cream', 'Nutmeg'], 'Soften leeks in butter, add broth and greens, simmer 10 minutes, blend and swirl in raw cream.'),
  D('Kiwi & Mandarin Bowl with Kefir', false, ['kiwi', 'citrus|mandarin'], ['Raw kefir', 'Raw honey', 'Pumpkin seeds'], 'Slice the fruit over cold kefir, drizzle honey, sprinkle seeds.'),
  D('Sweet Potato, Leek & Fennel Bake', true, ['sweet potato', 'fennel|leek'], ['Butter', 'Raw cheese', 'Thyme'], 'Layer thin slices in a buttered dish, top with raw cheese, bake 40 minutes at 190 °C.'),
  D('Custard Apple with Raw Cream', false, ['custard apple'], ['Raw cream', 'Lime'], 'Halve, scoop the creamy flesh (spit out the seeds), add a squeeze of lime and raw cream.'),
  D('Chestnut & Mushroom Soup', true, ['chestnut', 'mushroom'], ['Bone broth', 'Butter', 'Thyme', 'Raw cream'], 'Brown mushrooms in butter, add peeled chestnuts and broth, simmer 20 minutes, blend smooth.'),
  D('Wild Garlic & Nettle Soup', true, ['wild garlic', 'nettle'], ['Bone broth', 'Butter', 'Raw cream'], 'Wilt nettle tips (gloves!) and wild garlic in hot broth for 3 minutes, blend, finish with cream.'),
  D('Purple Sprouting Broccoli with Soft Eggs', true, ['purple sprouting'], ['Pasture eggs', 'Butter', 'Lemon'], 'Steam the spears 4 minutes, top with soft-boiled eggs, brown butter and lemon.'),
  D('Whole Baked Snapper with Lemon & Herbs', true, ['snapper', 'lemon|citrus|parsley|coriander|basil'], ['Butter', 'Garlic', 'Sea salt'], 'Stuff the fish with lemon and herbs, bake at 200 °C for 20–25 minutes, spoon over the buttery juices.'),
  D('Garlic Butter Prawns', true, ['prawn'], ['Butter', 'Garlic', 'Chili', 'Lemon'], 'Sizzle garlic in butter, add prawns for 2 minutes per side until pink, finish with lemon.'),
  D('Feijoa & Passionfruit with Kefir', false, ['feijoa', 'passionfruit'], ['Raw kefir', 'Raw honey'], 'Scoop feijoa and passionfruit over cold kefir, a thread of honey on top.'),
  D('Pan-Seared Arctic Char with Wild Rice', true, ['arctic char|halibut', 'wild rice|leek|carrot'], ['Butter', 'Dill', 'Lemon'], 'Sear the fish skin-side down in butter until crisp; serve over buttered wild rice or soft leeks.'),
  D('Lobster with Brown Butter', true, ['lobster'], ['Butter', 'Lemon', 'Chives'], 'Boil the lobster 8–10 minutes, crack, dip in nutty brown butter with lemon.'),
  D('Saskatoon & Wild Blueberry Bowl', false, ['saskatoon|wild blueberr|haskap|blueberr'], ['Raw cream or kefir', 'Raw honey', 'Pumpkin seeds'], 'Heap the berries in a bowl, pour over cold raw cream, honey and seeds.'),
  D('Octopus with Lemon, Olive Oil & Paprika', true, ['octopus', 'lemon|orange|parsley'], ['Olive oil', 'Smoked paprika', 'Sea salt'], 'Simmer the octopus gently for 50 minutes until tender, slice, dress warm with oil, lemon and paprika.'),
  D('Cuttlefish with Spring Peas', true, ['cuttlefish', 'peas|broad beans'], ['Olive oil', 'Garlic', 'Mint'], 'Sauté cuttlefish strips in olive oil and garlic, add peas and a splash of water, cook 10 minutes, finish with mint.'),
  D('Pan-Fried Red Mullet with Fennel', true, ['red mullet', 'fennel|lemon|orange'], ['Olive oil', 'Sea salt'], 'Fry the fillets skin-side down 3 minutes until crisp; serve on thinly sliced fennel with citrus.'),
  D('Slow-Braised Cardoons with Butter & Lemon', true, ['cardoon', 'lemon|orange'], ['Butter', 'Bone broth', 'Raw cheese'], 'Peel and cut the cardoons, braise in broth 40 minutes until tender, finish with butter, lemon and grated raw cheese.'),
  D('Radishes with Butter & Sea Salt', false, ['^radish|red & black radish'], ['Raw butter', 'Flaky sea salt', 'Chives'], 'Dip crisp radishes in soft raw butter, then in salt. The classic French spring snack.'),
  D('Herb Omelette with Spring Onions', true, ['spring onion|chive|wild garlic', 'parsley|dill|chive|spinach'], ['Pasture eggs', 'Butter', 'Raw cheese'], 'Whisk eggs with chopped herbs, cook gently in butter, fold over grated raw cheese.'),
  D('Watercress, Egg & Radish Salad', false, ['watercress', '^radish|red & black radish'], ['Pasture eggs', 'Olive oil', 'Lemon'], 'Toss peppery watercress with sliced radish, halved soft eggs, oil and lemon.'),
  D('Trout with Wild Garlic Butter', true, ['trout', 'wild garlic|chive|parsley|dill'], ['Butter', 'Lemon', 'Sea salt'], 'Pan-fry the trout in butter 3–4 minutes a side, spoon over melted herb butter and lemon.'),
  D('Gazpacho', false, ['tomato', 'cucumber', 'pepper'], ['Olive oil', 'Garlic', 'Sherry vinegar', 'Sea salt'], 'Blend ripe tomatoes, cucumber, pepper and garlic with oil and vinegar until silky; chill. No bread needed.'),
  D('Grilled Aubergine with Raw Yoghurt & Mint', true, ['aubergine', 'mint|basil'], ['Raw yoghurt', 'Olive oil', 'Garlic'], 'Grill thick aubergine slices until soft and charred, top with garlicky yoghurt and torn mint.'),
  D('Melon with Raw Cheese & Mint', false, ['melon', 'mint|basil'], ['Raw sheep cheese', 'Black pepper', 'Olive oil'], 'Slice ripe melon, crumble over raw cheese, scatter mint and a crack of pepper.'),
  D('Broad Beans with Fresh Goat Cheese & Mint', false, ['broad beans|peas', 'goat cheese|mint'], ['Lemon', 'Olive oil'], 'Pop young beans from their skins, toss with crumbled fresh cheese, mint, lemon and oil.'),
  D('Sautéed Courgette with Garlic & Basil', true, ['zucchini|courgette', 'basil|parsley|mint'], ['Butter or olive oil', 'Garlic', 'Raw cheese'], 'Slice and sauté in butter with garlic 5 minutes until golden, finish with torn basil and grated raw cheese.'),
  D('Summer Shakshuka', true, ['tomato', 'pepper|zucchini|courgette|basil'], ['Pasture eggs', 'Olive oil', 'Cumin', 'Raw yoghurt'], 'Stew tomatoes and peppers with cumin 15 minutes, crack in eggs, cover until just set; spoon over yoghurt.'),
  D('Sweetcorn with Herb Butter', true, ['sweetcorn'], ['Butter', 'Chives or basil', 'Sea salt'], 'Boil or grill the cobs 6–8 minutes, roll in soft herb butter and salt.'),
  D('Ginger-Poached Stone Fruit', true, ['stone fruit|peach|apricot|plum|cherr'], ['Fresh ginger', 'Cinnamon', 'Raw honey', 'Raw cream'], 'Poach halved fruit with ginger and cinnamon 8 minutes. Warming for your period, sweet for summer.'),
  D('Warm Pea & Mint Soup', true, ['peas', 'mint|basil|parsley'], ['Bone broth', 'Butter', 'Raw cream'], 'Simmer peas in broth 5 minutes, blend with mint and butter, swirl in raw cream.'),
  // ---- Korean kitchen (shown first when the country is South Korea) ----
  K('Soegogi-muguk (Beef & Radish Soup)', true, ['korean radish'], ['Beef brisket', 'Garlic', 'Sesame oil', 'Soup soy sauce'], 'Sauté thin beef slices in sesame oil, add sliced mu and water, simmer 20 minutes until the radish turns clear.'),
  K('Geotjeori (Fresh Kimchi)', false, ['napa cabbage', 'korean radish|spring onion'], ['Gochugaru', 'Garlic', 'Fish sauce', 'Asian pear'], 'Toss salted cabbage with chili, garlic, fish sauce and grated pear. Eaten fresh, the way it’s made at kimjang.'),
  K('Sigeumchi-namul (Spinach Namul)', true, ['spinach'], ['Sesame oil', 'Garlic', 'Toasted sesame', 'Soup soy sauce'], 'Blanch the spinach 30 seconds, squeeze, season with sesame oil, garlic and sesame.'),
  K('Bom-namul (Spring Greens Namul)', true, ['spring wild greens|minari'], ['Doenjang or gochujang', 'Sesame oil', 'Garlic'], 'Blanch naengi, dallae or minari briefly and season. Korea’s first taste of spring.'),
  K('Ssukguk (Mugwort Soup)', true, ['spring wild greens|ssuk', 'clams'], ['Doenjang', 'Anchovy broth', 'Garlic'], 'Dissolve doenjang in anchovy broth, add clams, then fresh mugwort for the last minute.'),
  K('Oi-muchim (Spicy Cucumber Salad)', false, ['cucumber'], ['Gochugaru', 'Vinegar', 'Garlic', 'Sesame'], 'Slice cucumber, salt briefly, toss with chili flakes, vinegar, garlic and sesame.'),
  K('Hobak-bokkeum (Stir-Fried Zucchini)', true, ['zucchini|aehobak'], ['Saeujeot (salted shrimp)', 'Garlic', 'Sesame oil'], 'Sauté half-moons of aehobak with garlic and salted shrimp until just soft.'),
  K('Godeungeo-gui (Grilled Mackerel)', true, ['mackerel'], ['Coarse sea salt', 'Lemon'], 'Salt the mackerel, grill skin-side first until crisp. Autumn mackerel is the fattest.'),
  K('Galchi-jorim (Braised Hairtail)', true, ['hairtail'], ['Korean radish', 'Gochugaru', 'Garlic', 'Soy sauce'], 'Layer radish and hairtail in a pot, pour over spicy sauce and simmer 20 minutes.'),
  K('Songi-gui (Grilled Pine Mushrooms)', true, ['pine mushroom|shiitake'], ['Sesame oil', 'Sea salt'], 'Tear the mushrooms, grill briefly and dip in sesame oil and salt. A short autumn luxury.'),
  K('Baesuk (Steamed Pear with Jujube & Ginger)', true, ['asian pear', 'jujube'], ['Fresh ginger', 'Honey', 'Black peppercorns'], 'Steam a hollowed pear filled with jujubes, ginger and honey 30 minutes. The classic Korean throat soother.'),
  K('Dongtae-jjigae (Pollock Stew)', true, ['pollock', 'korean radish'], ['Gochugaru', 'Garlic', 'Anchovy broth', 'Pasture egg'], 'Simmer radish in spicy broth, add pollock for 10 minutes and crack in an egg at the end.'),
  K('Gun-goguma (Roasted Sweet Potatoes)', true, ['sweet potato'], ['Kimchi on the side'], 'Roast whole sweet potatoes until caramelised. The Korean winter street snack, eaten with cold kimchi.'),
  K('Daechu-cha (Jujube Tea)', true, ['jujube'], ['Fresh ginger', 'Cinnamon', 'Honey', 'Pine nuts'], 'Simmer jujubes and ginger 1 hour until deep red and sweet; float a few pine nuts on top.'),
  K('Jjukkumi-bokkeum (Spicy Baby Octopus)', true, ['baby octopus'], ['Gochujang', 'Garlic', 'Spring onion', 'Sesame oil'], 'Stir-fry spring baby octopus with spicy gochujang sauce, garlic and spring onion.'),
  K('Subak-hwachae (Watermelon Punch)', false, ['watermelon'], ['Milk', 'Honey', 'Mint'], 'Scoop watermelon into a big bowl, pour over cold milk and honey. Korea’s summer party bowl.'),
  K('Miyeokguk (Seaweed Soup)', true, ['seaweed'], ['Beef brisket', 'Garlic', 'Sesame oil', 'Soup soy sauce'], 'Sauté soaked miyeok with beef in sesame oil, add water and simmer. Eaten on birthdays and after giving birth, rich in iron and iodine.'),
  K('Ueong-jorim (Braised Burdock)', true, ['burdock'], ['Soy sauce', 'Rice syrup or honey', 'Sesame'], 'Braise thin burdock and lotus root slices in soy and syrup until glossy.'),
  K('Bibimbap', true, ['spinach|bean sprouts|zucchini|spring wild greens|minari|cucumber'], ['Rice', 'Beef', 'Fried egg', 'Gochujang', 'Sesame oil'], 'Top warm rice with seasoned namul, beef and a fried egg; mix in gochujang and sesame oil.'),
  K('Kimchi-jjigae (Kimchi Stew)', true, ['aged kimchi'], ['Pork belly', 'Garlic', 'Spring onion', 'Shiitake'], 'Fry pork with sour kimchi, add water and simmer 20 minutes; a handful of shiitake at the end.'),
  K('Doenjang-jjigae (Soybean Paste Stew)', true, ['zucchini|korean radish|potatoes|shiitake'], ['Doenjang', 'Anchovy broth', 'Peppers', 'Spring onion'], 'Dissolve doenjang in anchovy broth, simmer the vegetables, add chili and spring onion.'),
  K('Bulgogi', true, ['asian pear|spring onion|shiitake'], ['Thin-sliced beef', 'Soy sauce', 'Garlic', 'Lettuce for wraps'], 'Marinate beef in soy, garlic and grated pear for an hour, sear hot, wrap in lettuce.'),
  K('Galbi-jjim (Braised Short Ribs)', true, ['korean radish|chestnut', 'jujube|chestnut|shiitake'], ['Beef short ribs', 'Soy sauce', 'Asian pear', 'Garlic'], 'Braise the ribs with radish, chestnuts and jujubes for 2 hours. The Chuseok feast dish.'),
  K('Samgyetang (Ginseng Chicken Soup)', true, ['young chicken|ginseng'], ['Sticky rice', 'Ginseng', 'Jujubes', 'Garlic'], 'Stuff a small chicken with sticky rice, ginseng, jujubes and garlic; simmer 1 hour. Eaten on the hottest days of summer.'),
  K('Mul-naengmyeon (Cold Buckwheat Noodles)', false, ['cucumber|korean radish|asian pear'], ['Buckwheat noodles', 'Beef broth', 'Boiled egg', 'Mustard & vinegar'], 'Serve chewy noodles in icy beef broth with cucumber, pear and egg. The summer classic.'),
  K('Kongguksu (Cold Soy Milk Noodles)', false, ['cucumber', 'tomato'], ['Soy milk', 'Wheat noodles', 'Sesame', 'Sea salt'], 'Blend soaked soybeans with sesame into a creamy cold broth; pour over noodles with cucumber and tomato.'),
  K('Gimbap', false, ['spinach|cucumber|carrot'], ['Rice', 'Gim (seaweed)', 'Egg', 'Pickled radish', 'Sesame oil'], 'Roll seasoned rice, spinach, egg and pickled radish in gim; brush with sesame oil and slice.'),
  K('Japchae (Glass Noodles)', true, ['spinach|shiitake|peppers|carrot'], ['Sweet potato noodles', 'Beef', 'Soy sauce', 'Sesame oil'], 'Toss glass noodles with stir-fried vegetables, beef, soy and sesame oil.'),
  K('Haemul-pajeon (Seafood Pancake)', true, ['spring onion', 'clams|baby octopus|blue crab|oyster'], ['Flour or rice flour', 'Egg', 'Soy-vinegar dip'], 'Lay long spring onions in batter with seafood, fry until crisp. A rainy-day favourite.'),
  K('Kimchi-bokkeumbap (Kimchi Fried Rice)', true, ['aged kimchi'], ['Rice', 'Fried egg', 'Butter', 'Gim'], 'Fry chopped kimchi in butter, add rice, top with a runny fried egg and crumbled gim.'),
  K('Hobakjuk (Pumpkin Porridge)', true, ['pumpkin'], ['Sweet rice flour', 'Honey', 'Sea salt'], 'Simmer pumpkin until soft, blend and thicken with a little sweet rice flour. Gentle and warming.'),
  K('Jeonbokjuk (Abalone Porridge)', true, ['abalone'], ['Rice', 'Sesame oil', 'Soup soy sauce'], 'Sauté sliced abalone and rice in sesame oil, simmer to a silky porridge. Restorative after illness or your period.'),
  K('Tteokguk (New Year Rice Cake Soup)', true, ['garaetteok'], ['Beef broth', 'Egg ribbons', 'Gim', 'Spring onion'], 'Simmer sliced rice cakes in beef broth, top with egg ribbons and gim. Eaten on Seollal to turn a year older.'),
  K('Songpyeon (Chuseok Rice Cakes)', true, ['new-crop rice', 'chestnut|jujube'], ['Rice flour', 'Sesame & honey filling', 'Pine needles'], 'Shape half-moons of new-rice dough around sesame-honey or chestnut filling, steam on pine needles.'),
  K('Bossam (Pork Wraps with Kimjang Kimchi)', true, ['napa cabbage', 'korean radish'], ['Pork belly', 'Doenjang', 'Garlic', 'Ssamjang'], 'Boil pork belly with doenjang, slice and wrap in cabbage leaves with spicy radish salad.'),
  K('Patbingsu (Shaved Ice)', false, ['strawberr|peach|watermelon|korean melon'], ['Milk ice', 'Sweet red beans', 'Injeolmi'], 'Shave frozen milk into snow, top with red beans, fruit and rice-cake cubes.'),
  K('Kongnamul-guk (Bean Sprout Soup)', true, ['bean sprouts'], ['Anchovy broth', 'Garlic', 'Spring onion', 'Gochugaru'], 'Simmer sprouts in anchovy broth with garlic. Clean, light and soothing.'),
  K('Gyeran-jjim (Steamed Egg)', true, ['pasture eggs'], ['Anchovy broth', 'Spring onion', 'Sesame oil'], 'Whisk eggs with broth, steam in a clay pot until puffed and silky.'),
  K('Haemul-tang (Spicy Seafood Stew)', true, ['clams|oyster', 'peppers|spring onion'], ['Gochugaru', 'Pasture egg', 'Garlic', 'Anchovy broth'], 'Bubble clams in spicy broth with garlic and chili, crack an egg on top and serve when the shells open.'),
  K('Gamja-jeon (Potato Pancakes)', true, ['potatoes'], ['Sea salt', 'Soy-vinegar dip'], 'Grate potatoes, drain, fry thin crispy pancakes in a little oil.'),
  D('Grapes, Raw Cheese & Walnuts', false, ['grape', 'walnut|hazelnut'], ['Raw cheese'], 'A simple autumn plate. Perfect afternoon snack.'),
];
// Dishes that belong to a region's own kitchen (region tag) are shown first there.
export function dishesFor(items, region) {
  const names = items.map(i => i.f.toLowerCase());
  const has = alt => names.some(n => new RegExp(alt).test(n));
  return SEASON_DISHES.map(d => {
    const hit = d.keys.filter(has);
    return { ...d, hit, local: !!region && d.region === region, score: hit.length / d.keys.length, used: items.filter(i => d.keys.some(k => new RegExp(k).test(i.f.toLowerCase()))) };
  }).filter(d => d.score >= .66 && has(d.keys[0]) && (!d.region || d.region === region)).sort((a, b) => (b.local - a.local) || (b.score - a.score)); // main ingredient must be in season
}

// Whole-year view: every food of the region with its in-season months.
export function yearTable(code) {
  return DATA[listRegion(code)].map(([f, kind, m]) => ({ f, kind, months: m, ...foodInfo(f, kind) }));
}

const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// "Sep – Mar" style label for a (possibly wrapping) list of months.
export function monthRange(months) {
  if (months.length >= 12) return 'All year';
  const set = new Set(months);
  let start = months.find(m => !set.has(m === 1 ? 12 : m - 1)) ?? months[0];
  let end = start; while (set.has(end === 12 ? 1 : end + 1) && (end === 12 ? 1 : end + 1) !== start) end = end === 12 ? 1 : end + 1;
  return start === end ? MN[start - 1] : `${MN[start - 1]} – ${MN[end - 1]}`;
}
export function nextSeasonStart(months, from) {
  for (let k = 1; k <= 12; k++) { const m = ((from - 1 + k) % 12) + 1; if (months.includes(m)) return MN[m - 1]; }
  return null;
}
