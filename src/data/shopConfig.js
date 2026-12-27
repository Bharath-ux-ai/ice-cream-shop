/**
 * Central storefront configuration for MELT & MELLOW.
 * Update contact details, hours, currency, and WhatsApp order number here.
 */
export const shopConfig = {
  brandName: 'MELT & MELLOW',
  tagline: 'Happiness, One Scoop at a Time.',
  currency: '₹',

  // Business contact details
  phone: '+91 93453 64017',
  whatsappNumber: '919345364017', // Digits only with country code for wa.me links
  email: 'hello@meltandmellow.com',
  addressLine1: '18 Pastel Lane, Creamery Square',
  addressLine2: 'Downtown · Open Daily for Scoops & Tubs',
  mapsUrl: 'https://maps.google.com/?q=Ice+Cream+Shop',
  logoImage: '/images/brand/logo.jpg',

  delivery: {
    fee: 45,
    freeAbove: 600,
  },

  promoCodes: {
    SCOOP10: { type: 'percent', value: 10, minSubtotal: 200, label: '10% Off Your Scoop Box' },
    SWEET50: { type: 'flat', value: 50, minSubtotal: 400, label: '₹50 Off Orders ₹400+' },
    FIRSTCONE: { type: 'flat', value: 40, minSubtotal: 150, label: '₹40 Free Waffle Cone Upgrade' },
  },

  paymentMethods: [
    { id: 'upi', label: 'UPI / GPay / PhonePe' },
    { id: 'cod', label: 'Cash on Pickup / Delivery' },
  ],

  hours: {
    openHour: 11, // 11:00 AM
    closeHour: 23, // 11:00 PM
    schedule: [
      { days: 'Mon – Thu', time: '11:00 AM – 10:30 PM' },
      { days: 'Fri – Sun', time: '11:00 AM – 11:30 PM' },
    ],
  },

  formats: [
    { id: 'cup', label: 'Artisanal Cup', priceDelta: 0, note: '1 generous scoop' },
    { id: 'cone', label: 'Fresh Waffle Cone', priceDelta: 40, note: 'Hand-rolled daily' },
    { id: 'tub', label: '500ml Party Tub', priceDelta: 290, note: 'Serves 4–5 scoops' },
  ],

  toppings: [
    { id: 'hot-fudge', name: 'Belgian Hot Fudge', price: 35 },
    { id: 'pistachio-crumble', name: 'Roasted Pistachio Crumble', price: 45 },
    { id: 'fresh-berries', name: 'Fresh Sliced Strawberries', price: 40 },
    { id: 'wafer-crisp', name: 'Caramelized Wafer Crisp', price: 25 },
    { id: 'choco-curls', name: 'Dark Chocolate Curls', price: 35 },
  ],

  promises: [
    { title: 'Churned Fresh Daily', text: 'Small batches spun every morning for soft velvet texture.' },
    { title: 'Real Fruit & Pods', text: 'Zero artificial flavours, synthetic syrups, or food dyes.' },
    { title: '100% Eggless Options', text: 'Pure dairy and fruit craft suitable for all guests.' },
    { title: 'Insulated Take-Home', text: 'Cold-packed tubs stay scoopable for up to 45 minutes.' },
  ],

  reviews: [
    {
      quote: 'The Roasted Pistachio and Strawberry Dream combo tastes genuinely fresh—not overly sweet like chain parlours.',
      author: 'Ananya R.',
      tag: 'Weekend Regular',
    },
    {
      quote: 'Ordered six 500ml tubs for our family dinner and every single tub arrived creamy and chilled.',
      author: 'Karthik M.',
      tag: 'Home Tub Order',
    },
    {
      quote: 'Their live waffle cone cart at our sister’s reception was the highlight of the evening.',
      author: 'Divya & Arjun',
      tag: 'Event Catering',
    },
  ],

  cateringPackages: [
    {
      id: 'mini-social',
      name: 'Mini Scoop Social',
      serves: 'Up to 35 Guests',
      price: '₹5,500',
      includes: ['Choose 3 signature flavours', 'Fresh cups, spoons & napkins', '2 hours insulated service'],
      tint: 'bg-vanilla',
    },
    {
      id: 'celebration-cart',
      name: 'Pastel Pop-Up Cart',
      serves: 'Up to 80 Guests',
      price: '₹12,000',
      includes: ['Choose 5 signature flavours', 'Hand-rolled waffle cones + 3 toppings', 'Dedicated scoop server (3 hrs)'],
      tint: 'bg-strawberry/55',
      featured: true,
    },
    {
      id: 'grand-creamery',
      name: 'Grand Creamery Bar',
      serves: '150+ Guests',
      price: 'Custom Quote',
      includes: ['All 6 flavours + custom event menu', 'Live warm waffle cone station', 'Full event team & dry-ice tubs'],
      tint: 'bg-lavender/65',
    },
  ],
}
