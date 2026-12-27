/**
 * Extended editorial & catalog data powering the dedicated Menu, Story, Catering, and Visit pages.
 */

export const partyPacks = [
  {
    id: 'pack-duo',
    name: 'Weekend Duo Box',
    badge: '2 × 500ml Tubs',
    description: 'Strawberry Dream & Belgian Chocolate 500ml tubs packed with dry-ice insulation and waffle crisps.',
    price: 830,
    savings: 'Save ₹50',
    image: '/images/flavours/strawberry-dream.webp',
    tint: 'bg-strawberry/40',
    itemsLabel: 'Strawberry Dream + Belgian Chocolate (2×500ml)',
  },
  {
    id: 'pack-family',
    name: 'Family Creamery Feast',
    badge: '4 × 500ml Tubs',
    description: 'Four crowd-pleasing 500ml tubs: Vanilla Cloud, Mango Sunshine, Belgian Chocolate & Pistachio Bliss.',
    price: 1620,
    savings: 'Save ₹150',
    image: '/images/flavours/mango-sunshine.webp',
    tint: 'bg-vanilla',
    itemsLabel: '4 Signature 500ml Party Tubs + Cones',
  },
  {
    id: 'pack-fruit-flight',
    name: 'Berry & Orchard Trio',
    badge: '3 × 500ml Tubs',
    description: '100% nut-free fruit sorbet-cream trio with Strawberry Dream, Blueberry Swirl & Alphonso Mango.',
    price: 1215,
    savings: 'Nut-Free Pack',
    image: '/images/flavours/blueberry-swirl.webp',
    tint: 'bg-lavender/55',
    itemsLabel: 'Strawberry + Blueberry + Mango (3×500ml)',
  },
]

export const craftTimeline = [
  {
    time: '06:00 AM',
    phase: '01 · Morning Dairy Delivery',
    title: 'Single-herd fresh cream arrives chilled',
    text: 'Every batch begins before sunrise with fresh, hormone-free farm cream, organic cane sugar, and zero stabilizers.',
    tint: 'bg-vanilla',
  },
  {
    time: '07:30 AM',
    phase: '02 · Steep & Roast',
    title: 'Whole pods, berries & stone-roasted nuts',
    text: 'We split Madagascar vanilla pods, simmer wild blueberry compote, and roast Sicilian pistachios in small copper pans.',
    tint: 'bg-strawberry/40',
  },
  {
    time: '09:15 AM',
    phase: '03 · Slow Batch Churn',
    title: 'Low-overrun spinning for velvet density',
    text: 'Instead of whipping air for volume, we churn slowly at low overrun so every spoonful melts luxuriously on the palate.',
    tint: 'bg-pistachio/45',
  },
  {
    time: '11:00 AM',
    phase: '04 · Parlour Doors Open',
    title: 'Hand-rolled waffle cones & cold-pack tubs',
    text: 'Cones are pressed warm on cast-iron irons to order, while take-home tubs are sealed with insulated gel sleeves.',
    tint: 'bg-lavender/50',
  },
]

export const cateringFaqs = [
  {
    q: 'How far in advance should we book the Pastel Pop-Up Cart?',
    a: 'We recommend booking at least 5–7 days ahead for weekend weddings and corporate socials. For bulk 500ml tubs (10+ tubs), even 24 hours notice on WhatsApp usually works.',
  },
  {
    q: 'How long do insulated dry-ice tubs stay scoopable?',
    a: 'Our cold-packed party tubs stay frozen and scoopable for up to 3–4 hours at indoor venues without needing a freezer plug-in.',
  },
  {
    q: 'Are all flavours eggless and safe for vegetarian guests?',
    a: 'Yes! Every single flavour at MELT & MELLOW is 100% eggless. We also clearly separate nut-free fruit & vanilla scoops from Roasted Pistachio using dedicated scoops.',
  },
  {
    q: 'Can we customize the flavour menu for our event?',
    a: 'Absolutely. Pick any combination from our 6 signature flavours, and for Grand Creamery Bar events (150+ guests) our chefs can churn a bespoke event flavour.',
  },
]

export const parlourHighlights = [
  {
    title: 'Live Waffle Cone Press',
    detail: 'Pressed fresh every 20 minutes with caramelized brown butter batter.',
    badge: 'In-Store Craft',
  },
  {
    title: 'Complimentary Tasting Flight',
    detail: 'Unsure between Pistachio Bliss and Blueberry Swirl? Try mini tasting spoons at the counter.',
    badge: 'Zero Pressure',
  },
  {
    title: '45-Min Insulated Travel Pack',
    detail: 'Every takeaway tub leaves in a thermal sleeve with gel packs so it stays velvet-smooth home.',
    badge: 'Cold-Chain Care',
  },
  {
    title: 'Direct WhatsApp Concierge',
    detail: 'Skip queues by sending your pickup order on WhatsApp and picking it up straight from the freezer counter.',
    badge: 'Express Pickup',
  },
]
