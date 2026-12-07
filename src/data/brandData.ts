export type MenuCategory =
  | 'All'
  | 'Beef Burgers'
  | 'Chicken'
  | 'Croissant & Specials'
  | 'Sides & Kids';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  description: string;
  ingredients: string[];
  priceJod: number | null;
  priceLabel: string;
  mealNote?: string;
  image?: string;
  imageAlt: string;
  accentLabel?: string;
}

export interface BranchLocation {
  id: string;
  name: string;
  area: string;
  landmark: string;
  hours: string;
  searchQuery: string;
}

export interface BurgerLayer {
  id: string;
  order: string;
  name: string;
  detail: string;
  tone: string;
}

export const BRAND_INFO = {
  name: '99GRILL',
  legalName: '99Grill Jordan',
  foundedYear: 2012,
  originCity: 'Amman, Jordan',
  tagline: "You're at everyone's favorite burger spot.",
  phoneDisplay: '+962 7 9729 9950',
  phoneShort: '0797299950',
  phoneHref: 'tel:+962797299950',
  email: 'info@99-grill.com',
  instagramUrl: 'https://www.instagram.com/99grill.jo/',
  instagramHandle: '@99grill.jo',
  facebookUrl: 'https://www.facebook.com/99grilljo',
  officialPortal: 'https://99-grill.com',
  talabatUrl: 'https://www.talabat.com/jordan/99-grill',
  careemUrl: 'https://food.careem.com/',
  globalMarkets: ['Jordan', 'Iraq', 'Oman', 'Morocco', 'United States'],
} as const;

export const ASSETS = {
  heroBurger: '/src/assets/images/hero_signature_burger_1796643094341.jpg',
  blackBrisket: '/src/assets/images/black_brisket_burger_1796643094305.jpg',
  swissMushroom: '/src/assets/images/swiss_mushroom_burger_1796643094588.jpg',
  shelbyBurger: '/src/assets/images/shelby_jalapeno_burger_1796643094946.jpg',
  crunchyDynamiteChicken: '/src/assets/images/crunchy_dynamite_chicken_1796643094957.jpg',
  croissantBaconJam: '/src/assets/images/croissant_bacon_jam_1796643095751.jpg',
} as const;

export const SIGNATURE_BURGERS_EXPLODED: Record<
  'smoked-beef' | 'black-brisket',
  {
    title: string;
    subtitle: string;
    priceLabel: string;
    image: string;
    layers: BurgerLayer[];
  }
> = {
  'smoked-beef': {
    title: 'Smoked Beef Burger Meal',
    subtitle: 'Double-cheese smoked beef classic served with crispy golden fries & soft drink',
    priceLabel: '4.90 JOD',
    image: ASSETS.heroBurger,
    layers: [
      {
        id: 'bun-top',
        order: '01',
        name: 'Toasted Sesame Brioche Crown',
        detail: 'Lightly butter-griddled bun holding the smoky glaze without losing structure.',
        tone: '#D97706',
      },
      {
        id: 'bacon-bbq',
        order: '02',
        name: 'Smoked Beef Bacon & BBQ Glaze',
        detail: 'Crisp smoked beef bacon layered with 99Grill rich house BBQ sauce.',
        tone: '#9A3412',
      },
      {
        id: 'double-cheese',
        order: '03',
        name: 'Cheddar & Smoked Cheese',
        detail: 'Dual melt pairing sharp cheddar with deep smoked cheese over the hot patty.',
        tone: '#F59E0B',
      },
      {
        id: 'smoked-patty',
        order: '04',
        name: 'Smoked & Flame-Grilled Beef Patty',
        detail: 'Hand-prepared in-house from scratch—never pre-formed, seared to order.',
        tone: '#7C2D12',
      },
      {
        id: 'produce-99',
        order: '05',
        name: 'House 99 Sauce & Crisp Garden Base',
        detail: 'Signature 99 Sauce folded beneath fresh lettuce, tomato, onion, and pickles.',
        tone: '#EA580C',
      },
    ],
  },
  'black-brisket': {
    title: 'Black Brisket Meal',
    subtitle: 'Slow-cooked beef brisket stacked over a grilled beef patty with special black sauce',
    priceLabel: '4.95 JOD',
    image: ASSETS.blackBrisket,
    layers: [
      {
        id: 'brioche-crown',
        order: '01',
        name: 'Warm Toasted Brioche Crown',
        detail: 'Golden crust engineered to frame generous slow-cooked brisket folds.',
        tone: '#D97706',
      },
      {
        id: 'caramelized-onion',
        order: '02',
        name: 'Slow-Caramelized Onions & Black Sauce',
        detail: 'Sweet browned onions finished in 99Grill special house-crafted black sauce.',
        tone: '#451A03',
      },
      {
        id: 'brisket-150g',
        order: '03',
        name: '150g Slow-Cooked Brisket Beef Slices',
        detail: 'Tender shredded and sliced brisket stacked high for rich, smoky depth.',
        tone: '#7C2D12',
      },
      {
        id: 'cheddar-white',
        order: '04',
        name: 'Melted Cheddar & White Cheese',
        detail: 'Balanced double-cheese melt binding the brisket and seared beef patty.',
        tone: '#F59E0B',
      },
      {
        id: 'seared-beef',
        order: '05',
        name: 'Grilled Beef Patty Base',
        detail: 'In-house seasoned beef patty anchoring the brisket stack.',
        tone: '#EA580C',
      },
    ],
  },
};

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'smoked-beef-meal',
    name: 'Smoked Beef Burger Meal',
    category: 'Beef Burgers',
    description:
      'Smoked and grilled beef patty layered with smoked beef bacon, rich BBQ sauce, signature 99 sauce, cheddar, smoked cheese, lettuce, tomato, onion, and pickles.',
    ingredients: [
      'Smoked & grilled beef patty',
      'Smoked beef bacon',
      'Cheddar & smoked cheese',
      'BBQ sauce & 99 sauce',
      'Lettuce, tomato, onion & pickles',
    ],
    priceJod: 4.9,
    priceLabel: '4.90 JOD',
    mealNote: 'Meal includes crispy fries & soft drink',
    image: ASSETS.heroBurger,
    imageAlt: '99Grill Smoked Beef Burger with melted cheddar, beef bacon, and smoky BBQ glaze',
    accentLabel: 'House Signature',
  },
  {
    id: 'black-brisket-meal',
    name: 'Black Brisket Meal',
    category: 'Beef Burgers',
    description:
      'Grilled beef patty crowned with 150g slow-cooked brisket beef slices, special black sauce, caramelized onions, and melted white and cheddar cheeses.',
    ingredients: [
      'Grilled beef patty',
      '150g slow-cooked brisket beef',
      'Special black sauce',
      'Caramelized onions',
      'White & cheddar cheese',
    ],
    priceJod: 4.95,
    priceLabel: '4.95 JOD',
    mealNote: 'Meal includes crispy fries & soft drink',
    image: ASSETS.blackBrisket,
    imageAlt: '99Grill Black Brisket Burger with slow-cooked brisket and special black sauce',
    accentLabel: 'Chef Favorite',
  },
  {
    id: 'swiss-mushroom-meal',
    name: 'Swiss Mushroom Meal',
    category: 'Beef Burgers',
    description:
      'Hand-prepared grilled beef patty covered in a savory sautéed mushroom mix, grilled onions, melted mozzarella, Swiss cheese, and creamy white sauce.',
    ingredients: [
      'Grilled beef patty',
      'Sautéed mushroom mix & onions',
      'Melted mozzarella & Swiss cheese',
      'Creamy white sauce',
    ],
    priceJod: 4.9,
    priceLabel: '4.90 JOD',
    mealNote: 'Meal includes crispy fries & soft drink',
    image: ASSETS.swissMushroom,
    imageAlt: '99Grill Swiss Mushroom Burger with melted mozzarella, Swiss cheese, and mushroom sauce',
  },
  {
    id: 'shelby-burger',
    name: 'Shelby Burger',
    category: 'Beef Burgers',
    description:
      'Loaded flame-grilled beef patty stacked with crispy mozzarella sticks, melted cheddar and mozzarella, smoked turkey slices, hot jalapeños, pickles, lettuce, onions, and sweet chili sauce.',
    ingredients: [
      'Grilled beef patty',
      'Crispy mozzarella sticks',
      'Cheddar & mozzarella',
      'Turkey slices & jalapeños',
      'Sweet chili sauce',
    ],
    priceJod: null,
    priceLabel: 'Branch Pricing',
    mealNote: 'Available standalone or as a full meal',
    image: ASSETS.shelbyBurger,
    imageAlt: '99Grill Shelby Burger stacked with mozzarella sticks, jalapeños, and sweet chili glaze',
    accentLabel: 'Loaded Stack',
  },
  {
    id: 'home-burger-meal',
    name: 'Home Burger Meal',
    category: 'Beef Burgers',
    description:
      '99Grill original Amman classic: flame-grilled beef patty, melted cheddar cheese, fresh lettuce, ripe tomatoes, onions, crisp pickles, and house ketch-mayo sauce.',
    ingredients: [
      'Grilled beef patty',
      'Cheddar cheese',
      'Lettuce, tomato, onion & pickles',
      'Home ketch-mayo sauce',
    ],
    priceJod: 4.3,
    priceLabel: '4.30 JOD',
    mealNote: 'Meal includes crispy fries & soft drink',
    image: ASSETS.heroBurger,
    imageAlt: '99Grill Home Burger Meal with grilled beef patty and classic toppings',
  },
  {
    id: 'x-burger-meal',
    name: 'X Burger Meal',
    category: 'Beef Burgers',
    description:
      'Juicy grilled beef patty paired with melted white cheddar cheese, crisp lettuce, tomatoes, onions, pickles, and signature honey mustard sauce.',
    ingredients: [
      'Grilled beef patty',
      'White cheddar cheese',
      'Honey mustard sauce',
      'Lettuce, tomato, onion & pickles',
    ],
    priceJod: 4.3,
    priceLabel: '4.30 JOD',
    mealNote: 'Meal includes crispy fries & soft drink',
    image: ASSETS.blackBrisket,
    imageAlt: '99Grill X Burger with white cheddar and honey mustard sauce',
  },
  {
    id: 'cheese-mountain',
    name: 'Cheese Mountain',
    category: 'Beef Burgers',
    description:
      'Built for cheese lovers: grilled patty drowned in a melted blend of mozzarella, Swiss cheese, and smoked cheese with crisp lettuce, onions, and ranch sauce.',
    ingredients: [
      'Grilled beef patty',
      'Mozzarella, Swiss & smoked cheese',
      'Ranch sauce',
      'Lettuce & onions',
    ],
    priceJod: null,
    priceLabel: 'Branch Pricing',
    mealNote: 'Available standalone or as a full meal',
    image: ASSETS.swissMushroom,
    imageAlt: '99Grill Cheese Mountain burger overflowing with melted cheeses',
  },
  {
    id: 'crunchy-chicken-meal',
    name: 'Crunchy Chicken Meal',
    category: 'Chicken',
    description:
      'Golden crispy chicken breast fillet topped with melted cheddar cheese, crunchy pickles, fresh tomatoes, crisp lettuce, and creamy yum yum sauce.',
    ingredients: [
      'Crispy fried chicken breast',
      'Cheddar cheese',
      'Yum yum sauce',
      'Tomatoes, pickles & lettuce',
    ],
    priceJod: null,
    priceLabel: 'Branch Pricing',
    mealNote: 'Served with crispy fries & soft drink',
    image: ASSETS.crunchyDynamiteChicken,
    imageAlt: '99Grill Crunchy Chicken Meal with crispy fries and house sauce',
    accentLabel: 'Crispy Favorite',
  },
  {
    id: 'dynamite-chicken',
    name: 'Dynamite Chicken & Burger',
    category: 'Chicken',
    description:
      'Crisp golden chicken coated in 99Grill spicy, creamy dynamite sauce with pickles, cheddar cheese, and fresh iceberg lettuce.',
    ingredients: [
      'Crispy chicken fillet',
      'Spicy creamy dynamite sauce',
      'Cheddar cheese',
      'Pickles & lettuce',
    ],
    priceJod: null,
    priceLabel: 'Branch Pricing',
    mealNote: 'Available as sandwich, meal, or appetizer',
    image: ASSETS.crunchyDynamiteChicken,
    imageAlt: '99Grill Dynamite Chicken drizzled with spicy orange dynamite sauce',
  },
  {
    id: 'fire-grill-chicken',
    name: 'Fire Grill Chicken',
    category: 'Chicken',
    description:
      'Flame-grilled marinated chicken breast prepared in-house for a clean, smoky char and lighter grilled finish.',
    ingredients: [
      'Flame-grilled chicken breast',
      'In-house grill marinade',
      'Crisp garden toppings',
    ],
    priceJod: null,
    priceLabel: 'Branch Pricing',
    mealNote: 'Available as sandwich or full meal',
    image: ASSETS.crunchyDynamiteChicken,
    imageAlt: '99Grill Fire Grill Chicken sandwich',
  },
  {
    id: 'beef-bacon-jam-croissant',
    name: 'Beef Bacon Jam Croissant Burger',
    category: 'Croissant & Specials',
    description:
      'Limited specialty pairing a warm, flaky butter croissant bun with a 150g grilled beef patty, melted Emmental cheese, rich beef bacon jam, and truffle mayo.',
    ingredients: [
      '150g grilled beef patty',
      'Buttery croissant bun',
      'Beef bacon jam',
      'Melted Emmental cheese',
      'Truffle mayo',
    ],
    priceJod: null,
    priceLabel: 'Branch Pricing',
    mealNote: 'Limited Edition Specialty Line',
    image: ASSETS.croissantBaconJam,
    imageAlt: '99Grill Beef Bacon Jam Croissant Burger with melted Emmental and truffle mayo',
    accentLabel: 'Limited Edition',
  },
  {
    id: 'nutella-croissant',
    name: 'Nutella Croissant',
    category: 'Croissant & Specials',
    description:
      'Warm, flaky golden croissant generously filled with rich Nutella hazelnut spread and finished with a light dusting of powdered sugar.',
    ingredients: [
      'Flaky golden butter croissant',
      'Nutella hazelnut spread',
      'Powdered sugar finish',
    ],
    priceJod: null,
    priceLabel: 'Branch Pricing',
    mealNote: 'Sweet finish',
    image: ASSETS.croissantBaconJam,
    imageAlt: 'Warm flaky croissant specialty from 99Grill',
  },
  {
    id: 'cheese-chili-fries',
    name: 'Cheese & Chili Potato Box',
    category: 'Sides & Kids',
    description:
      'Golden crispy French fries box topped with rich melted cheese sauce and savory chili seasoning.',
    ingredients: ['Crispy golden fries', 'Melted cheese sauce', 'Savory chili'],
    priceJod: 3.25,
    priceLabel: '3.25 JOD',
    mealNote: 'Shareable side box',
    imageAlt: '99Grill Cheese and Chili Potato Box',
  },
  {
    id: 'chicken-wings-box',
    name: 'Craft Chicken Wings & Boneless Bites',
    category: 'Sides & Kids',
    description:
      '99Grill opened in 2012 specializing in professional chicken wings alongside gourmet burgers—served glazed in house sauces.',
    ingredients: ['Bone-in or boneless wings', 'Choice of house BBQ, Buffalo, or Dynamite'],
    priceJod: null,
    priceLabel: 'Branch Pricing',
    mealNote: 'Signature original since 2012',
    imageAlt: '99Grill Chicken Wings and Boneless Bites',
  },
  {
    id: 'kids-meal',
    name: 'Kids Beef or Chicken Meal',
    category: 'Sides & Kids',
    description:
      'Right-sized grilled beef or crispy chicken burger paired with golden fries and a kid-friendly drink.',
    ingredients: ['Beef or chicken patty', 'Cheddar cheese', 'Fries & juice'],
    priceJod: 2.95,
    priceLabel: '2.50 – 3.56 JOD',
    mealNote: 'Family favorite',
    imageAlt: '99Grill Kids Meal',
  },
];

export const AMMAN_BRANCHES: BranchLocation[] = [
  {
    id: 'abdoun',
    name: 'Abdoun Flagship',
    area: 'Abdoun',
    landmark: 'Cairo Street, near Abdoun Circle',
    hours: 'Daily · 12:00 PM – 4:00 AM',
    searchQuery: '99 Grill Abdoun Amman Jordan',
  },
  {
    id: '7th-circle',
    name: '7th Circle',
    area: 'Al-Jandaweel / 7th Circle',
    landmark: "Ibn Muda'a Street, behind Safeway near Arab Bank",
    hours: 'Daily · 12:00 PM – 1:00 AM (Late Thu/Fri)',
    searchQuery: '99 Grill 7th Circle Amman Jordan',
  },
  {
    id: 'mecca-street',
    name: 'Mecca Street',
    area: 'Mecca Street',
    landmark: 'Al-Dawood Complex, Mecca Street',
    hours: 'Daily · 12:00 PM – 1:00 AM (Late Thu/Fri)',
    searchQuery: '99 Grill Mecca Street Amman Jordan',
  },
  {
    id: 'marj-al-hamam',
    name: 'Marj Al-Hamam',
    area: 'Marj Al-Hamam',
    landmark: 'Al-Jundi Circle, Kitab Complex',
    hours: 'Daily · 12:00 PM – 1:00 AM (Late Thu/Fri)',
    searchQuery: '99 Grill Marj Al Hamam Amman Jordan',
  },
  {
    id: '5b-mall',
    name: '5B Mall',
    area: 'Al-Muqabalayn',
    landmark: 'Al-Quds Street, 5B Mall',
    hours: 'Daily · 12:00 PM – 1:00 AM',
    searchQuery: '99 Grill 5B Mall Amman Jordan',
  },
];

export const GALLERY_PLATES = [
  {
    id: 'plate-smoked',
    title: 'Smoked Beef Burger',
    subtitle: 'Smoked beef bacon, double cheddar & BBQ glaze',
    image: ASSETS.heroBurger,
    aspect: 'landscape' as const,
  },
  {
    id: 'plate-brisket',
    title: 'Black Brisket',
    subtitle: '150g slow-cooked brisket & house black sauce',
    image: ASSETS.blackBrisket,
    aspect: 'portrait' as const,
  },
  {
    id: 'plate-mushroom',
    title: 'Swiss Mushroom',
    subtitle: 'Sautéed mushrooms, Swiss cheese & creamy white sauce',
    image: ASSETS.swissMushroom,
    aspect: 'portrait' as const,
  },
  {
    id: 'plate-shelby',
    title: 'Shelby Burger',
    subtitle: 'Mozzarella sticks, jalapeños & sweet chili heat',
    image: ASSETS.shelbyBurger,
    aspect: 'portrait' as const,
  },
  {
    id: 'plate-dynamite',
    title: 'Dynamite & Crunchy Chicken',
    subtitle: 'Golden fried breast & signature dynamite glaze',
    image: ASSETS.crunchyDynamiteChicken,
    aspect: 'portrait' as const,
  },
  {
    id: 'plate-croissant',
    title: 'Beef Bacon Jam Croissant',
    subtitle: 'Flaky pastry, Emmental cheese & truffle mayo',
    image: ASSETS.croissantBaconJam,
    aspect: 'portrait' as const,
  },
];
