import { flavours } from '../../data/flavours.js'
import { shopConfig } from '../../data/shopConfig.js'
import { BASE_LAYOUT } from '../../data/scoopBuilderConfig.js'

const RATING_BY_FLAVOUR = {
  'strawberry-dream': 4.8,
  'belgian-chocolate': 4.9,
  'vanilla-cloud': 4.7,
  'pistachio-bliss': 4.8,
  'blueberry-swirl': 4.7,
  'mango-sunshine': 4.9,
}

const DESCRIPTION_BY_FLAVOUR = {
  'strawberry-dream':
    'Hand-churned every morning using sun-ripened strawberries and velvety cream. Naturally bright, softly sweet, and eggless for an effortlessly silky finish.',
  'belgian-chocolate':
    'Rich 70% dark Belgian couverture melted into slow-spun dairy cream with satin fudge ribbons. Deep cocoa warmth balanced without cloying sugar.',
  'vanilla-cloud':
    'Infused with whole Madagascar bourbon vanilla pods Steeped overnight in sweet farm cream for an airy, cloud-soft scoop with warm caramel speckles.',
  'pistachio-bliss':
    'Stone-ground roasted pistachios folded with a pinch of sea salt into delicate pale-green gelato. Nutty, aromatic, and velvety smooth.',
  'blueberry-swirl':
    'Simmered wild blueberry compote marbled lazily through lavender-kissed sweet cream for bright jammy bursts in every bite.',
  'mango-sunshine':
    'Churned from sweet Ratnagiri Alphonso mango puree with a hint of garden mint—sun-drenched tropical fruit in its creamiest form.',
}

export const MOBILE_CATEGORIES = [
  {
    id: 'all',
    label: 'All',
    thumbnail: '/images/flavours/strawberry-dream.webp',
    defaultFormat: 'cup',
  },
  {
    id: 'cones',
    label: 'Cones',
    thumbnail: '/images/containers/cone-front.webp',
    contain: true,
    defaultFormat: 'cone',
  },
  {
    id: 'scoops',
    label: 'Scoops',
    thumbnail: '/images/scoops/strawberry.webp',
    contain: true,
    defaultFormat: 'cup',
  },
  {
    id: 'fruit',
    label: 'Fruit',
    thumbnail: '/images/flavours/mango-sunshine.webp',
    defaultFormat: 'cup',
  },
  {
    id: 'chocolate-nut',
    label: 'Cocoa',
    thumbnail: '/images/flavours/belgian-chocolate.webp',
    defaultFormat: 'cup',
  },
  {
    id: 'tubs',
    label: 'Tubs',
    thumbnail: '/images/containers/tub-front.webp',
    contain: true,
    defaultFormat: 'tub',
  },
]

export const mobileProducts = flavours.map((f) => ({
  ...f,
  rating: RATING_BY_FLAVOUR[f.id] || 4.8,
  longDescription: DESCRIPTION_BY_FLAVOUR[f.id] || f.note,
  cupLayout: BASE_LAYOUT.cup,
}))

export function formatMobilePrice(amount) {
  const num = Number(amount) || 0
  return `${shopConfig.currency}${num.toFixed(2)}`
}

export function getGreetingText() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

export const SWEET_DISCOUNT_THRESHOLD = 350
export const SWEET_DISCOUNT_AMOUNT = 50
