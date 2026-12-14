import type {
  Category,
  Crop,
  Lang,
  Listing,
  Unit,
  User,
  Village,
} from './types'

export const UNIT_LABEL: Record<Unit, { en: string; te: string; needsSpec?: boolean }> = {
  bundle: { en: 'bundle', te: 'కట్ట', needsSpec: true },
  kg: { en: 'kg', te: 'కిలో' },
  quintal: { en: 'quintal', te: 'క్వింటాల్' },
  tonne: { en: 'tonne', te: 'టన్ను' },
  bag: { en: 'bag', te: 'బస్తా', needsSpec: true },
  crate: { en: 'crate', te: 'క్రేట్', needsSpec: true },
  trolley: { en: 'trolley / load', te: 'ట్రాలీ / లోడ్', needsSpec: true },
  dozen: { en: 'dozen', te: 'డజన్', needsSpec: true },
  piece: { en: 'piece', te: 'పీస్' },
  jar: { en: 'jar', te: 'జార్', needsSpec: true },
  litre: { en: 'litre', te: 'లీటర్' },
}

export function unitLabel(unit: Unit, lang: Lang) {
  return UNIT_LABEL[unit][lang]
}

export const VILLAGES: Village[] = [
  { id: 'v_rudrapur', nameEn: 'Rudrapur', nameTe: 'రుద్రపురం', mandal: 'Pedakurapadu', mandalTe: 'పెడకురపాడు', district: 'Guntur', lat: 16.4755, lng: 80.3562 },
  { id: 'v_nandi', nameEn: 'Nandi', nameTe: 'నంది', mandal: 'Pedakurapadu', mandalTe: 'పెడకురపాడు', district: 'Guntur', lat: 16.4432, lng: 80.3988 },
  { id: 'v_kolluru', nameEn: 'Kolluru', nameTe: 'కొల్లూరు', mandal: 'Sattenapalli', mandalTe: 'సత్తెనపల్లి', district: 'Guntur', lat: 16.401, lng: 80.312 },
  { id: 'v_pedakurapadu', nameEn: 'Pedakurapadu', nameTe: 'పెడకురపాడు', mandal: 'Pedakurapadu', mandalTe: 'పెడకురపాడు', district: 'Guntur', lat: 16.483, lng: 80.348 },
  { id: 'v_mangalagiri', nameEn: 'Mangalagiri', nameTe: 'మంగళగిరి', mandal: 'Mangalagiri', mandalTe: 'మంగళగిరి', district: 'Guntur', lat: 16.43, lng: 80.555 },
  { id: 'v_tenali', nameEn: 'Tenali', nameTe: 'తెనాలి', mandal: 'Tenali', mandalTe: 'తెనాలి', district: 'Guntur', lat: 16.239, lng: 80.645 },
]

export const CATEGORIES: Category[] = [
  { id: 'fodder', nameEn: 'Green gaddi', nameTe: 'పచ్చి గడ్డి', img: '/crops/gaddi.jpg', noteEn: 'Fresh fodder for cattle', noteTe: 'పశువులకు పచ్చి గడ్డి' },
  { id: 'grains', nameEn: 'Grains', nameTe: 'ధాన్యాలు', img: '/crops/paddy.jpg', noteEn: 'Paddy, rice, wheat', noteTe: 'వరి, బియ్యం, గోధుమ' },
  { id: 'maize', nameEn: 'Maize & millets', nameTe: 'మొక్కజొన్న & చిరుధాన్యాలు', img: '/crops/maize.jpg', noteEn: 'Maize, bajra, millets', noteTe: 'మొక్కజొన్న, సజ్జ, చిరుధాన్యాలు' },
  { id: 'oilseeds', nameEn: 'Oilseeds', nameTe: 'నూనె గింజలు', img: '/crops/groundnut.jpg', noteEn: 'Groundnut, sesame', noteTe: 'వేరుశెనగ, నువ్వులు' },
  { id: 'pulses', nameEn: 'Pulses', nameTe: 'పప్పు ధాన్యాలు', img: '/crops/pulses.jpg', noteEn: 'Red gram, green gram', noteTe: 'కంది, పెసర' },
  { id: 'vegetables', nameEn: 'Vegetables', nameTe: 'కూరగాయలు', img: '/crops/vegetables.jpg', noteEn: 'Tomato, onion, chilli', noteTe: 'టమాటా, ఉల్లి, మిరప' },
  { id: 'fruits', nameEn: 'Fruits', nameTe: 'పండ్లు', img: '/crops/fruits.jpg', noteEn: 'Banana, mango, papaya', noteTe: 'అరటి, మామిడి, బొప్పాయి' },
  { id: 'dryfodder', nameEn: 'Dry fodder', nameTe: 'ఎండు గడ్డి', img: '/crops/dryfodder.jpg', noteEn: 'Straw, hay, stover', noteTe: 'గడ్డి, ఎండు గడ్డి' },
  { id: 'commercial', nameEn: 'Commercial crops', nameTe: 'వాణిజ్య పంటలు', img: '/crops/chilli.jpg', noteEn: 'Dry chilli, cotton', noteTe: 'ఎండుమిరప, పత్తి' },
  { id: 'flowers', nameEn: 'Flowers', nameTe: 'పూలు', img: '/crops/flowers.jpg', noteEn: 'Marigold, jasmine', noteTe: 'బంతి, మల్లె' },
  { id: 'pickles', nameEn: 'Pickles', nameTe: 'పచ్చళ్లు', img: '/crops/pickles.jpg', noteEn: 'Mango, lemon, gongura', noteTe: 'మామిడి, నిమ్మ, గోంగూర' },
  { id: 'organic', nameEn: 'Organic inputs', nameTe: 'సేంద్రియ ఎరువులు', img: '/crops/fertilizer.jpg', noteEn: 'Compost, cow dung, neem', noteTe: 'కంపోస్ట్, ఆవు పేడ, వేప' },
]

export const CROPS: Crop[] = [
  // Green fodder
  { id: 'gaddi', categoryId: 'fodder', nameEn: 'Green gaddi', nameTe: 'పచ్చి గడ్డి', aliases: ['gaddi', 'grass'], units: ['bundle', 'kg', 'tonne', 'trolley'], priceHint: 80, priceUnit: 'bundle' },
  { id: 'napier', categoryId: 'fodder', nameEn: 'Napier grass', nameTe: 'నేపియర్ గడ్డి', aliases: ['napier'], units: ['bundle', 'kg', 'tonne'], priceHint: 90, priceUnit: 'bundle' },
  { id: 'fodder-maize', categoryId: 'fodder', nameEn: 'Fodder maize', nameTe: 'గడ్డి మొక్కజొన్న', aliases: ['fodder maize'], units: ['bundle', 'kg', 'tonne'], priceHint: 70, priceUnit: 'bundle' },
  { id: 'silage', categoryId: 'fodder', nameEn: 'Silage', nameTe: 'సైలేజ్', aliases: ['silage'], units: ['tonne', 'trolley'], priceHint: 2500, priceUnit: 'tonne' },
  { id: 'endu-gaddi', categoryId: 'fodder', nameEn: 'Dry gaddi', nameTe: 'ఎండు గడ్డి', aliases: ['endu gaddi', 'dry grass'], units: ['bundle', 'kg', 'tonne', 'trolley'], priceHint: 50, priceUnit: 'bundle' },
  { id: 'groundnut-gaddi', categoryId: 'fodder', nameEn: 'Groundnut gaddi', nameTe: 'వేరుశెనగ గడ్డి', aliases: ['verusenaga gaddi', 'groundnut haulms'], units: ['bundle', 'tonne'], priceHint: 40, priceUnit: 'bundle' },
  // Grains
  { id: 'paddy', categoryId: 'grains', nameEn: 'Paddy', nameTe: 'వరి', aliases: ['vari', 'paddy'], units: ['kg', 'quintal', 'tonne', 'bag'], priceHint: 2200, priceUnit: 'quintal' },
  { id: 'rice', categoryId: 'grains', nameEn: 'Rice', nameTe: 'బియ్యం', aliases: ['rice', 'biyyam'], units: ['kg', 'quintal', 'bag'], priceHint: 4800, priceUnit: 'quintal' },
  { id: 'wheat', categoryId: 'grains', nameEn: 'Wheat', nameTe: 'గోధుమ', aliases: ['wheat'], units: ['kg', 'quintal', 'bag'], priceHint: 2600, priceUnit: 'quintal' },
  { id: 'jowar', categoryId: 'grains', nameEn: 'Jowar', nameTe: 'జొన్న', aliases: ['jowar'], units: ['kg', 'quintal', 'bag'], priceHint: 2800, priceUnit: 'quintal' },
  { id: 'ragi', categoryId: 'grains', nameEn: 'Ragi', nameTe: 'రాగి', aliases: ['ragi'], units: ['kg', 'quintal', 'bag'], priceHint: 3200, priceUnit: 'quintal' },
  // Maize & millets
  { id: 'maize', categoryId: 'maize', nameEn: 'Maize', nameTe: 'మొక్కజొన్న', aliases: ['mokkajonna', 'corn'], units: ['kg', 'quintal', 'bag', 'tonne'], priceHint: 2100, priceUnit: 'quintal' },
  { id: 'bajra', categoryId: 'maize', nameEn: 'Bajra', nameTe: 'సజ్జ', aliases: ['bajra', 'sajja'], units: ['kg', 'quintal', 'bag'], priceHint: 2400, priceUnit: 'quintal' },
  { id: 'millet', categoryId: 'maize', nameEn: 'Little millet', nameTe: 'సామలు', aliases: ['samalu', 'millet'], units: ['kg', 'quintal', 'bag'], priceHint: 3800, priceUnit: 'quintal' },
  // Oilseeds
  { id: 'groundnut', categoryId: 'oilseeds', nameEn: 'Groundnut', nameTe: 'వేరుశెనగ', aliases: ['verusenaga', 'peanut'], units: ['kg', 'quintal', 'bag'], priceHint: 6800, priceUnit: 'quintal' },
  { id: 'sesame', categoryId: 'oilseeds', nameEn: 'Sesame', nameTe: 'నువ్వులు', aliases: ['nuvvulu'], units: ['kg', 'quintal', 'bag'], priceHint: 9500, priceUnit: 'quintal' },
  { id: 'sunflower', categoryId: 'oilseeds', nameEn: 'Sunflower seed', nameTe: 'పొద్దుతిరుగుడు', aliases: ['sunflower'], units: ['kg', 'quintal', 'bag'], priceHint: 5200, priceUnit: 'quintal' },
  { id: 'soybean', categoryId: 'oilseeds', nameEn: 'Soybean', nameTe: 'సోయా', aliases: ['soybean'], units: ['kg', 'quintal', 'bag'], priceHint: 4600, priceUnit: 'quintal' },
  // Pulses
  { id: 'redgram', categoryId: 'pulses', nameEn: 'Red gram', nameTe: 'కంది', aliases: ['kandi', 'toor dal'], units: ['kg', 'quintal', 'bag'], priceHint: 9500, priceUnit: 'quintal' },
  { id: 'greengram', categoryId: 'pulses', nameEn: 'Green gram', nameTe: 'పెసర', aliases: ['pesara', 'moong'], units: ['kg', 'quintal', 'bag'], priceHint: 7200, priceUnit: 'quintal' },
  { id: 'blackgram', categoryId: 'pulses', nameEn: 'Black gram', nameTe: 'మినుము', aliases: ['minumulu', 'urad'], units: ['kg', 'quintal', 'bag'], priceHint: 7800, priceUnit: 'quintal' },
  { id: 'bengalgram', categoryId: 'pulses', nameEn: 'Bengal gram', nameTe: 'శనగ', aliases: ['senagalu', 'chana'], units: ['kg', 'quintal', 'bag'], priceHint: 6200, priceUnit: 'quintal' },
  // Vegetables
  { id: 'tomato', categoryId: 'vegetables', nameEn: 'Tomato', nameTe: 'టమాటా', aliases: ['tomato'], units: ['kg', 'crate', 'bag'], priceHint: 350, priceUnit: 'crate' },
  { id: 'onion', categoryId: 'vegetables', nameEn: 'Onion', nameTe: 'ఉల్లి', aliases: ['onion', 'ulli'], units: ['kg', 'bag'], priceHint: 1200, priceUnit: 'bag' },
  { id: 'chilli-green', categoryId: 'vegetables', nameEn: 'Green chilli', nameTe: 'పచ్చి మిరప', aliases: ['chilli'], units: ['kg', 'crate'], priceHint: 45, priceUnit: 'kg' },
  { id: 'brinjal', categoryId: 'vegetables', nameEn: 'Brinjal', nameTe: 'వంకాయ', aliases: ['brinjal', 'vankaya'], units: ['kg', 'crate'], priceHint: 30, priceUnit: 'kg' },
  { id: 'okra', categoryId: 'vegetables', nameEn: 'Okra', nameTe: 'బెండకాయ', aliases: ['okra', 'bendakaya'], units: ['kg', 'crate'], priceHint: 40, priceUnit: 'kg' },
  { id: 'potato', categoryId: 'vegetables', nameEn: 'Potato', nameTe: 'బంగాళదుంప', aliases: ['potato'], units: ['kg', 'bag'], priceHint: 28, priceUnit: 'kg' },
  { id: 'cabbage', categoryId: 'vegetables', nameEn: 'Cabbage', nameTe: 'క్యాబేజీ', aliases: ['cabbage'], units: ['kg', 'bag'], priceHint: 25, priceUnit: 'kg' },
  { id: 'carrot', categoryId: 'vegetables', nameEn: 'Carrot', nameTe: 'క్యారెట్', aliases: ['carrot'], units: ['kg', 'bag'], priceHint: 40, priceUnit: 'kg' },
  { id: 'beans', categoryId: 'vegetables', nameEn: 'Beans', nameTe: 'చిక్కుడుకాయ', aliases: ['beans', 'chikkudukaya'], units: ['kg'], priceHint: 60, priceUnit: 'kg' },
  { id: 'cucumber', categoryId: 'vegetables', nameEn: 'Cucumber', nameTe: 'దోసకాయ', aliases: ['cucumber', 'dosakaya'], units: ['kg'], priceHint: 30, priceUnit: 'kg' },
  { id: 'drumstick', categoryId: 'vegetables', nameEn: 'Drumstick', nameTe: 'మునగకాయ', aliases: ['drumstick', 'munagakaya'], units: ['kg', 'bundle'], priceHint: 80, priceUnit: 'kg' },
  // Fruits
  { id: 'banana', categoryId: 'fruits', nameEn: 'Banana', nameTe: 'అరటి', aliases: ['banana', 'arati'], units: ['kg', 'dozen', 'piece'], priceHint: 60, priceUnit: 'dozen' },
  { id: 'mango', categoryId: 'fruits', nameEn: 'Mango', nameTe: 'మామిడి', aliases: ['mango', 'mamidi'], units: ['kg', 'crate', 'piece'], priceHint: 70, priceUnit: 'kg' },
  { id: 'papaya', categoryId: 'fruits', nameEn: 'Papaya', nameTe: 'బొప్పాయి', aliases: ['papaya', 'bobbaya'], units: ['kg', 'piece'], priceHint: 25, priceUnit: 'kg' },
  { id: 'guava', categoryId: 'fruits', nameEn: 'Guava', nameTe: 'జామ', aliases: ['guava', 'jama'], units: ['kg', 'crate'], priceHint: 45, priceUnit: 'kg' },
  { id: 'watermelon', categoryId: 'fruits', nameEn: 'Watermelon', nameTe: 'పుచ్చకాయ', aliases: ['watermelon', 'puchakaya'], units: ['kg', 'piece'], priceHint: 80, priceUnit: 'piece' },
  { id: 'apple', categoryId: 'fruits', nameEn: 'Apple', nameTe: 'యాపిల్', aliases: ['apple'], units: ['kg', 'crate', 'piece'], priceHint: 180, priceUnit: 'kg' },
  { id: 'pineapple', categoryId: 'fruits', nameEn: 'Pineapple', nameTe: 'అనాస', aliases: ['pineapple'], units: ['kg', 'piece'], priceHint: 40, priceUnit: 'kg' },
  { id: 'pomegranate', categoryId: 'fruits', nameEn: 'Pomegranate', nameTe: 'దానిమ్మ', aliases: ['pomegranate', 'danimma'], units: ['kg', 'crate', 'bag'], priceHint: 120, priceUnit: 'kg' },
  { id: 'sweet-lime', categoryId: 'fruits', nameEn: 'Sweet lime', nameTe: 'బత్తాయి', aliases: ['battayi', 'mosambi'], units: ['kg', 'bag'], priceHint: 60, priceUnit: 'kg' },
  // Dry fodder
  { id: 'paddy-straw', categoryId: 'dryfodder', nameEn: 'Paddy straw', nameTe: 'వరి గడ్డి', aliases: ['vari gaddi', 'straw'], units: ['bundle', 'kg', 'tonne', 'trolley'], priceHint: 45, priceUnit: 'bundle' },
  { id: 'hay', categoryId: 'dryfodder', nameEn: 'Hay', nameTe: 'ఎండు గడ్డి', aliases: ['hay'], units: ['bundle', 'kg', 'tonne'], priceHint: 50, priceUnit: 'bundle' },
  { id: 'maize-stover', categoryId: 'dryfodder', nameEn: 'Maize stover', nameTe: 'మొక్కజొన్న కాడలు', aliases: ['stover'], units: ['bundle', 'tonne', 'trolley'], priceHint: 40, priceUnit: 'bundle' },
  { id: 'haulms', categoryId: 'dryfodder', nameEn: 'Groundnut haulms', nameTe: 'వేరుశెనగ పొట్టు', aliases: ['haulms'], units: ['bundle', 'tonne'], priceHint: 35, priceUnit: 'bundle' },
  // Commercial
  { id: 'dry-chilli', categoryId: 'commercial', nameEn: 'Dry chilli', nameTe: 'ఎండు మిరప', aliases: ['dry chilli', 'mirchi'], units: ['kg', 'quintal', 'bag'], priceHint: 18000, priceUnit: 'quintal' },
  { id: 'cotton', categoryId: 'commercial', nameEn: 'Cotton', nameTe: 'పత్తి', aliases: ['cotton', 'patthi'], units: ['kg', 'quintal', 'tonne'], priceHint: 7500, priceUnit: 'quintal' },
  { id: 'turmeric', categoryId: 'commercial', nameEn: 'Turmeric', nameTe: 'పసుపు', aliases: ['turmeric', 'pasupu'], units: ['kg', 'quintal', 'bag'], priceHint: 14000, priceUnit: 'quintal' },
  { id: 'sugarcane', categoryId: 'commercial', nameEn: 'Sugarcane', nameTe: 'చెరకు', aliases: ['sugarcane', 'cheraku'], units: ['tonne', 'bundle'], priceHint: 3200, priceUnit: 'tonne' },
  // Flowers
  { id: 'marigold', categoryId: 'flowers', nameEn: 'Marigold', nameTe: 'బంతి', aliases: ['marigold', 'banti'], units: ['kg', 'bundle'], priceHint: 120, priceUnit: 'kg' },
  { id: 'jasmine', categoryId: 'flowers', nameEn: 'Jasmine', nameTe: 'మల్లె', aliases: ['jasmine', 'malle'], units: ['kg', 'bundle'], priceHint: 400, priceUnit: 'kg' },
  { id: 'rose', categoryId: 'flowers', nameEn: 'Rose', nameTe: 'గులాబీ', aliases: ['rose', 'gulabi'], units: ['kg', 'bundle', 'piece'], priceHint: 300, priceUnit: 'kg' },
  // Pickles
  { id: 'mango-pickle', categoryId: 'pickles', nameEn: 'Mango pickle', nameTe: 'మామిడి ఆవకాయ', aliases: ['avakaya', 'mango pickle'], units: ['kg', 'jar'], priceHint: 420, priceUnit: 'kg' },
  { id: 'lemon-pickle', categoryId: 'pickles', nameEn: 'Lemon pickle', nameTe: 'నిమ్మకాయ పచ్చడి', aliases: ['nimmakaya', 'lemon pickle'], units: ['kg', 'jar'], priceHint: 380, priceUnit: 'kg' },
  { id: 'gongura-pickle', categoryId: 'pickles', nameEn: 'Gongura pickle', nameTe: 'గోంగూర పచ్చడి', aliases: ['gongura', 'sorrel pickle'], units: ['kg', 'jar'], priceHint: 400, priceUnit: 'kg' },
  { id: 'tomato-pickle', categoryId: 'pickles', nameEn: 'Tomato pickle', nameTe: 'టమాటో పచ్చడి', aliases: ['tomato pickle'], units: ['kg', 'jar'], priceHint: 320, priceUnit: 'kg' },
  { id: 'garlic-pickle', categoryId: 'pickles', nameEn: 'Garlic pickle', nameTe: 'వెల్లుల్లి పచ్చడి', aliases: ['vellulli', 'garlic pickle'], units: ['kg', 'jar'], priceHint: 450, priceUnit: 'kg' },
  { id: 'mixed-pickle', categoryId: 'pickles', nameEn: 'Mixed pickle', nameTe: 'మిక్స్ పచ్చడి', aliases: ['mixed pickle'], units: ['kg', 'jar'], priceHint: 400, priceUnit: 'kg' },
  // Organic inputs
  { id: 'vermicompost', categoryId: 'organic', nameEn: 'Vermicompost', nameTe: 'వర్మీ కంపోస్ట్', aliases: ['vermicompost', 'compost'], units: ['bag', 'kg', 'tonne'], priceHint: 400, priceUnit: 'bag' },
  { id: 'cow-dung', categoryId: 'organic', nameEn: 'Cow dung', nameTe: 'ఆవు పేడ', aliases: ['cow dung', 'petti'], units: ['trolley', 'bag', 'kg'], priceHint: 1500, priceUnit: 'trolley' },
  { id: 'goat-manure', categoryId: 'organic', nameEn: 'Goat manure', nameTe: 'మేక పేడ', aliases: ['goat manure'], units: ['bag', 'kg'], priceHint: 300, priceUnit: 'bag' },
  { id: 'neem-cake', categoryId: 'organic', nameEn: 'Neem cake', nameTe: 'వేప పిండి', aliases: ['neem cake', 'vepa pindi'], units: ['bag', 'kg'], priceHint: 1200, priceUnit: 'bag' },
  { id: 'neem-oil', categoryId: 'organic', nameEn: 'Neem oil', nameTe: 'వేప నూనె', aliases: ['neem oil'], units: ['litre', 'jar'], priceHint: 350, priceUnit: 'litre' },
  { id: 'cow-urine', categoryId: 'organic', nameEn: 'Cow urine', nameTe: 'ఆవు మూత్రం', aliases: ['cow urine', 'gomutra'], units: ['litre', 'jar'], priceHint: 60, priceUnit: 'litre' },
  { id: 'bio-fertilizer', categoryId: 'organic', nameEn: 'Bio fertilizer', nameTe: 'జీవ ఎరువులు', aliases: ['bio fertilizer', 'jeeva eruvulu'], units: ['kg', 'bag', 'litre'], priceHint: 250, priceUnit: 'kg' },
]

export const VILLAGE_BY_ID = Object.fromEntries(VILLAGES.map((v) => [v.id, v]))

export function villageName(v: Village | undefined, lang: Lang) {
  if (!v) return ''
  return lang === 'te' ? v.nameTe : v.nameEn
}

export function villageLabel(v: Village | undefined, lang: Lang) {
  if (!v) return ''
  return lang === 'te' ? `${v.nameTe} · ${v.mandalTe} మండలం` : `${v.nameEn} · ${v.mandal} mandal`
}

export const DEMO_PASSWORD = 'demo1234'

const now = () => new Date()
const hoursAgo = (h: number) => new Date(now().getTime() - h * 3600 * 1000).toISOString()
const daysAgo = (d: number) => new Date(now().getTime() - d * 86400 * 1000).toISOString()

export const SEED_USERS: User[] = [
  {
    id: 'u_ramu', name: 'Ramu Naidu', phone: '9800000021', password: DEMO_PASSWORD,
    villageId: 'v_rudrapur', roles: ['BUYER', 'SELLER'], activeRole: 'SELLER',
    phoneVerified: true, sellerStatus: 'VERIFIED', rating: 4.8, deals: 34, createdAt: daysAgo(120),
  },
  {
    id: 'u_lakshmi', name: 'Lakshmi Devi', phone: '9900000007', password: DEMO_PASSWORD,
    villageId: 'v_nandi', roles: ['BUYER', 'SELLER'], activeRole: 'SELLER',
    phoneVerified: true, sellerStatus: 'VERIFIED', rating: 4.6, deals: 21, createdAt: daysAgo(90),
  },
  {
    id: 'u_venkat', name: 'Venkat Rao', phone: '9700000033', password: DEMO_PASSWORD,
    villageId: 'v_kolluru', roles: ['BUYER', 'SELLER'], activeRole: 'SELLER',
    phoneVerified: true, sellerStatus: 'VERIFIED', rating: 4.4, deals: 12, createdAt: daysAgo(60),
  },
  {
    id: 'u_suresh', name: 'Suresh Kumar', phone: '9000000055', password: DEMO_PASSWORD,
    villageId: 'v_rudrapur', roles: ['BUYER'], activeRole: 'BUYER',
    phoneVerified: true, sellerStatus: 'NONE', rating: 0, deals: 0, createdAt: daysAgo(20),
  },
  {
    id: 'u_admin', name: 'Pilot Admin', phone: '9000000000', password: DEMO_PASSWORD,
    villageId: 'v_rudrapur', roles: ['ADMIN'], activeRole: 'ADMIN',
    phoneVerified: true, sellerStatus: 'NONE', rating: 0, deals: 0, createdAt: daysAgo(120),
  },
]

const mk = (
  id: string, sellerId: string, cropId: string, villageId: string,
  qty: number, unit: Unit, unitSpecKg: number | undefined, price: number,
  photo: string, confirmedHoursAgo: number, extra: Partial<Listing> = {},
): Listing => ({
  id, sellerId, cropId, qty, reservedQty: 0, unit, unitSpecKg, price,
  negotiable: true, photos: [photo], villageId,
  landmark: 'Near the village water tank',
  harvestDate: daysAgo(1 + (confirmedHoursAgo % 3)),
  stockConfirmedAt: hoursAgo(confirmedHoursAgo),
  status: 'ACTIVE',
  delivery: { enabled: false, maxKm: 10, fee: 300, villages: [] },
  loading: 'INCLUDED',
  createdAt: hoursAgo(confirmedHoursAgo + 2),
  ...extra,
})

export const SEED_LISTINGS: Listing[] = [
  mk('l_gaddi_ramu', 'u_ramu', 'gaddi', 'v_rudrapur', 60, 'bundle', 12, 80, '/crops/gaddi.jpg', 2, {
    delivery: { enabled: true, maxKm: 10, fee: 300, villages: ['v_rudrapur', 'v_nandi'] },
    landmark: 'Rudrapur main road, near the borewell',
  }),
  mk('l_gaddi_lakshmi', 'u_lakshmi', 'gaddi', 'v_nandi', 35, 'bundle', 14, 75, '/crops/gaddi.jpg', 24, {
    delivery: { enabled: true, maxKm: 8, fee: 0, villages: ['v_nandi', 'v_rudrapur'] },
  }),
  mk('l_gaddi_venkat', 'u_venkat', 'gaddi', 'v_kolluru', 120, 'bundle', 10, 85, '/crops/gaddi.jpg', 3),
  mk('l_napier_lakshmi', 'u_lakshmi', 'napier', 'v_nandi', 150, 'bundle', 15, 90, '/crops/gaddi.jpg', 5),
  mk('l_paddy_ramu', 'u_ramu', 'paddy', 'v_rudrapur', 40, 'quintal', undefined, 2200, '/crops/paddy.jpg', 1),
  mk('l_maize_lakshmi', 'u_lakshmi', 'maize', 'v_nandi', 25, 'quintal', undefined, 2100, '/crops/maize.jpg', 4, {
    delivery: { enabled: true, maxKm: 12, fee: 250, villages: ['v_nandi'] },
  }),
  mk('l_groundnut_venkat', 'u_venkat', 'groundnut', 'v_kolluru', 15, 'quintal', undefined, 6800, '/crops/groundnut.jpg', 6),
  mk('l_tomato_lakshmi', 'u_lakshmi', 'tomato', 'v_nandi', 30, 'crate', 20, 350, '/crops/vegetables.jpg', 0.5, {
    delivery: { enabled: true, maxKm: 9, fee: 0, villages: ['v_nandi', 'v_rudrapur'] },
  }),
  mk('l_onion_ramu', 'u_ramu', 'onion', 'v_rudrapur', 20, 'bag', 50, 1200, '/crops/vegetables.jpg', 2),
  mk('l_banana_venkat', 'u_venkat', 'banana', 'v_kolluru', 15, 'dozen', 12, 60, '/crops/fruits.jpg', 8),
  mk('l_straw_ramu', 'u_ramu', 'paddy-straw', 'v_rudrapur', 300, 'bundle', 8, 45, '/crops/dryfodder.jpg', 20, {
    delivery: { enabled: true, maxKm: 6, fee: 200, villages: ['v_rudrapur'] },
  }),
  mk('l_chilli_lakshmi', 'u_lakshmi', 'dry-chilli', 'v_nandi', 10, 'quintal', undefined, 18000, '/crops/chilli.jpg', 3),
  mk('l_marigold_venkat', 'u_venkat', 'marigold', 'v_kolluru', 20, 'kg', undefined, 120, '/crops/flowers.jpg', 2),
  mk('l_redgram_ramu', 'u_ramu', 'redgram', 'v_rudrapur', 8, 'quintal', undefined, 9500, '/crops/pulses.jpg', 5),
  mk('l_silage_venkat', 'u_venkat', 'silage', 'v_kolluru', 40, 'trolley', 800, 2500, '/crops/gaddi.jpg', 26),
  mk('l_mango_lakshmi', 'u_lakshmi', 'mango', 'v_nandi', 12, 'crate', 18, 2600, '/crops/fruits.jpg', 9, {
    delivery: { enabled: true, maxKm: 15, fee: 400, villages: ['v_nandi'] },
  }),
  mk('l_brinjal_ramu', 'u_ramu', 'brinjal', 'v_rudrapur', 80, 'kg', undefined, 30, '/crops/vegetables.jpg', 1),
  mk('l_vermicompost_ramu', 'u_ramu', 'vermicompost', 'v_rudrapur', 40, 'bag', 50, 400, '/crops/fertilizer.jpg', 2, {
    delivery: { enabled: true, maxKm: 15, fee: 350, villages: ['v_rudrapur', 'v_nandi'] },
  }),
  mk('l_cowdung_venkat', 'u_venkat', 'cow-dung', 'v_kolluru', 6, 'trolley', 800, 1500, '/crops/fertilizer.jpg', 5),
  mk('l_neemcake_lakshmi', 'u_lakshmi', 'neem-cake', 'v_nandi', 25, 'bag', 40, 1200, '/crops/fertilizer.jpg', 7),
  mk('l_mangopickle_lakshmi', 'u_lakshmi', 'mango-pickle', 'v_nandi', 30, 'kg', undefined, 420, '/crops/pickles.jpg', 3, {
    delivery: { enabled: true, maxKm: 12, fee: 0, villages: ['v_nandi', 'v_rudrapur'] },
  }),
  mk('l_gongura_ramu', 'u_ramu', 'gongura-pickle', 'v_rudrapur', 18, 'kg', undefined, 400, '/crops/pickles.jpg', 4),
  mk('l_apple_venkat', 'u_venkat', 'apple', 'v_kolluru', 20, 'crate', 20, 3400, '/crops/apple.jpg', 6),
  mk('l_pineapple_venkat', 'u_venkat', 'pineapple', 'v_kolluru', 60, 'kg', undefined, 40, '/crops/pineapple.jpg', 3),
  mk('l_groundnutgaddi_ramu', 'u_ramu', 'groundnut-gaddi', 'v_rudrapur', 90, 'bundle', 10, 40, '/crops/dryfodder.jpg', 2),
  mk('l_cabbage_lakshmi', 'u_lakshmi', 'cabbage', 'v_nandi', 70, 'kg', undefined, 25, '/crops/vegetables.jpg', 1),
]
