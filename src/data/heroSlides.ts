export interface HeroSlideSize {
  label: string;
  productPrice: string;
  mealPrice: string;
}

export interface HeroSlide {
  id: string;
  indexLabel: string;
  name: string;
  nameAr: string;
  category: string;
  description: string;
  sizes: HeroSlideSize[];
  extraNote?: string;
  centerImage: string;
  leftImage: string;
  rightImage: string;
  centerAlt: string;
  accentHex: string;
  accentGlow: string;
}

/**
 * Single authoritative source of truth for the homepage hero burger slider.
 * All product names, categories, ingredients, sizes, and JOD prices match
 * the official 99GRILL Jordan menu (server/seedData.ts).
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'smoked-beef',
    indexLabel: '01',
    name: 'Smoked Beef',
    nameAr: 'سموكد بيف',
    category: 'Beef Burgers',
    description:
      'Beef bacon, BBQ sauce, 99 sauce, tomato, cheddar cheese, smoked cheese, lettuce, caramelized onion, and pickles.',
    sizes: [
      {label: '150gm', productPrice: '4.20 JD', mealPrice: '5.90 JD'},
      {label: '200gm', productPrice: '5.20 JD', mealPrice: '6.90 JD'},
      {label: '300gm', productPrice: '5.85 JD', mealPrice: '7.55 JD'},
    ],
    extraNote: 'Meal includes fries & soft drink',
    centerImage: '/assets/hero/smoked-beef.png',
    leftImage: '/assets/hero/black-brisket.png',
    rightImage: '/assets/hero/shelby-burger.png',
    centerAlt:
      '99GRILL Smoked Beef Burger with beef bacon, BBQ glaze, 99 sauce, cheddar, and smoked cheese',
    accentHex: '#DC2626',
    accentGlow: 'rgba(220, 38, 38, 0.28)',
  },
  {
    id: 'black-brisket',
    indexLabel: '02',
    name: 'Black Brisket',
    nameAr: 'بلاك بريسكيت',
    category: 'Beef Burgers',
    description:
      'Slow-cooked beef brisket slices, house black sauce, caramelized onion, and melted white cheddar cheese.',
    sizes: [
      {label: '150gm', productPrice: '4.50 JD', mealPrice: '6.20 JD'},
      {label: '200gm', productPrice: '5.50 JD', mealPrice: '7.20 JD'},
      {label: '300gm', productPrice: '6.20 JD', mealPrice: '7.90 JD'},
    ],
    extraNote: 'Meal includes fries & soft drink',
    centerImage: '/assets/hero/black-brisket.png',
    leftImage: '/assets/hero/b-51-burger.png',
    rightImage: '/assets/hero/smoked-beef.png',
    centerAlt:
      '99GRILL Black Brisket Burger with slow-cooked brisket slices, white cheddar, and house black sauce',
    accentHex: '#EA580C',
    accentGlow: 'rgba(234, 88, 12, 0.28)',
  },
  {
    id: 'shelby-burger',
    indexLabel: '03',
    name: 'Shelby Burger',
    nameAr: 'شيلبي برجر',
    category: 'Beef Burgers',
    description:
      'Turkey, beef bacon, lettuce, caramelized onion, pickles, jalapeño, cheddar cheese, mozzarella sticks, and sweet chili.',
    sizes: [
      {label: '150gm', productPrice: '4.55 JD', mealPrice: '6.25 JD'},
      {label: '200gm', productPrice: '5.55 JD', mealPrice: '7.25 JD'},
      {label: '300gm', productPrice: '6.30 JD', mealPrice: '8.00 JD'},
    ],
    extraNote: 'Meal includes fries & soft drink',
    centerImage: '/assets/hero/shelby-burger.png',
    leftImage: '/assets/hero/b-51-burger.png',
    rightImage: '/assets/hero/black-brisket.png',
    centerAlt:
      '99GRILL Shelby Burger stacked with mozzarella sticks, jalapeños, turkey, beef bacon, and sweet chili sauce',
    accentHex: '#DC2626',
    accentGlow: 'rgba(220, 38, 38, 0.26)',
  },
  {
    id: 'dynamite-chicken',
    indexLabel: '04',
    name: 'Dynamite Chicken',
    nameAr: 'دايناميت تشيكن',
    category: 'Chicken Burgers',
    description:
      'Crispy chicken breast fillet, tomato, pickles, cheddar cheese, lettuce, jalapeño, and signature dynamite sauce.',
    sizes: [
      {label: 'Single', productPrice: '4.05 JD', mealPrice: '5.75 JD'},
      {label: 'Double', productPrice: '5.10 JD', mealPrice: '6.80 JD'},
    ],
    extraNote: 'Make it Triple +1.50 JD · Meal includes fries & soft drink',
    centerImage: '/assets/hero/dynamite-chicken.png',
    leftImage: '/assets/hero/crunchy-chicken.png',
    rightImage: '/assets/hero/pavillion-burger.png',
    centerAlt:
      '99GRILL Dynamite Chicken Burger with crispy chicken fillet, jalapeños, cheddar cheese, and dynamite sauce',
    accentHex: '#EA580C',
    accentGlow: 'rgba(234, 88, 12, 0.28)',
  },
];
