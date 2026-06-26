export const stores = [
  {
    id: 1,
    name: 'Urban Threads',
    category: 'Fashion & Apparel',
    floor: 'Ground',
    timing: '10:00 AM – 10:00 PM',
  },
  {
    id: 2,
    name: 'TechHub Electronics',
    category: 'Electronics',
    floor: '1st',
    timing: '10:00 AM – 9:30 PM',
  },
  {
    id: 3,
    name: 'FreshMart Grocery',
    category: 'Supermarket',
    floor: 'Basement',
    timing: '8:00 AM – 11:00 PM',
  },
  {
    id: 4,
    name: 'Brew & Bean Café',
    category: 'Food & Beverage',
    floor: 'Ground',
    timing: '7:00 AM – 11:00 PM',
  },
  {
    id: 5,
    name: 'FitLife Sports',
    category: 'Sportswear',
    floor: '2nd',
    timing: '10:00 AM – 9:00 PM',
  },
  {
    id: 6,
    name: 'Little Explorers',
    category: 'Toys & Games',
    floor: '2nd',
    timing: '10:00 AM – 9:00 PM',
  },
  {
    id: 7,
    name: 'Glow Beauty Studio',
    category: 'Cosmetics',
    floor: '1st',
    timing: '11:00 AM – 8:30 PM',
  },
  {
    id: 8,
    name: 'HomeCraft Furnishings',
    category: 'Home & Living',
    floor: '3rd',
    timing: '10:30 AM – 8:00 PM',
  },
  {
    id: 9,
    name: 'CineMax Multiplex',
    category: 'Entertainment',
    floor: '4th',
    timing: '10:00 AM – 12:00 AM',
  },
  {
    id: 10,
    name: 'Sparkle Jewelers',
    category: 'Jewelry',
    floor: 'Ground',
    timing: '11:00 AM – 9:00 PM',
  },
]

export const offers = [
  {
    id: 1,
    title: 'Monsoon Mega Sale',
    store: 'Urban Threads',
    discount: 'Up to 50% off',
    validUntil: '2026-07-15',
    description: 'Flat discounts on summer collection across all sections.',
  },
  {
    id: 2,
    title: 'Smartphone Fest',
    store: 'TechHub Electronics',
    discount: '₹5,000 instant cashback',
    validUntil: '2026-07-10',
    description: 'Cashback on select smartphones and accessories.',
  },
  {
    id: 3,
    title: 'Buy 2 Get 1 Free',
    store: 'Glow Beauty Studio',
    discount: 'BOGO on skincare',
    validUntil: '2026-07-20',
    description: 'Applicable on participating skincare brands.',
  },
  {
    id: 4,
    title: 'Weekend Movie Combo',
    store: 'CineMax Multiplex',
    discount: '20% off tickets + popcorn',
    validUntil: '2026-07-06',
    description: 'Valid Saturday and Sunday on matinee shows.',
  },
  {
    id: 5,
    title: 'Fitness Gear Bonanza',
    store: 'FitLife Sports',
    discount: '30% off footwear',
    validUntil: '2026-07-18',
    description: 'Discount on all running and training shoes.',
  },
]

export const events = [
  {
    id: 1,
    title: 'Live Acoustic Night',
    date: '2026-07-05',
    time: '6:00 PM – 9:00 PM',
    location: 'Central Atrium',
    description: 'Local bands performing live for shoppers and diners.',
  },
  {
    id: 2,
    title: 'Kids Fashion Show',
    date: '2026-07-12',
    time: '4:00 PM – 6:00 PM',
    location: 'Ground Floor Plaza',
    description: 'Seasonal kids wear showcase by participating retailers.',
  },
  {
    id: 3,
    title: 'Food Truck Festival',
    date: '2026-07-19',
    time: '12:00 PM – 10:00 PM',
    location: 'Parking Level P2',
    description: 'Regional cuisines from 12 curated food trucks.',
  },
  {
    id: 4,
    title: 'Yoga & Wellness Morning',
    date: '2026-07-26',
    time: '7:00 AM – 9:00 AM',
    location: 'Rooftop Garden',
    description: 'Free community yoga session with certified instructors.',
  },
]

export const footfallWeekly = [
  { day: 'Mon', count: 8420 },
  { day: 'Tue', count: 7910 },
  { day: 'Wed', count: 8650 },
  { day: 'Thu', count: 9100 },
  { day: 'Fri', count: 12450 },
  { day: 'Sat', count: 18720 },
  { day: 'Sun', count: 16380 },
]

export const revenueMonthly = [
  { month: 'Jan', revenue: 4200000 },
  { month: 'Feb', revenue: 3850000 },
  { month: 'Mar', revenue: 4510000 },
  { month: 'Apr', revenue: 4780000 },
  { month: 'May', revenue: 5120000 },
  { month: 'Jun', revenue: 5360000 },
]

export const mallKPIs = {
  totalStores: 10,
  occupancy: 92,
  todayFootfall: 9100,
  monthlyRevenue: 5360000,
}

export const tenantComplaints = [
  {
    id: 1,
    tenant: 'FreshMart Grocery',
    subject: 'AC not cooling in storage area',
    status: 'In Progress',
    submittedOn: '2026-06-22',
  },
  {
    id: 2,
    tenant: 'Brew & Bean Café',
    subject: 'Water leakage near seating zone',
    status: 'Resolved',
    submittedOn: '2026-06-18',
  },
  {
    id: 3,
    tenant: 'TechHub Electronics',
    subject: 'Delayed common area signage update',
    status: 'Open',
    submittedOn: '2026-06-24',
  },
  {
    id: 4,
    tenant: 'HomeCraft Furnishings',
    subject: 'Elevator downtime affecting deliveries',
    status: 'In Progress',
    submittedOn: '2026-06-20',
  },
  {
    id: 5,
    tenant: 'Sparkle Jewelers',
    subject: 'Parking allocation dispute for staff',
    status: 'Open',
    submittedOn: '2026-06-25',
  },
]
