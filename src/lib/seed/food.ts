import { createSeedRecord, buildSeedId } from './utils';

type FoodSeedRow = {
  name: string;
  price: number;
  category: string;
  tags: string[];
  notes?: string;
};

const foodRows: FoodSeedRow[] = [
  {
    name: 'EXOTIC',
    price: 17,
    category: 'Dessert',
    tags: ['dessert', 'gf'],
    notes: 'Mint and basil sponge cake with lemon curd and pistachio foam'
  },
  {
    name: 'FLOURLESS CHOCOLATE CAKE (GF)',
    price: 18,
    category: 'Dessert',
    tags: ['dessert', 'gluten-free'],
    notes: 'Raspberry sauce and vanilla ice cream'
  },
  {
    name: 'SMOKED BEET SALAD',
    price: 18,
    category: 'Salad',
    tags: ['salad'],
    notes: 'Smoked beets with arugula, goat cheese, glazed walnuts and raspberry dressing. Pan Seared Shrimp 6 | Grilled Chicken 7 | Pan Seared Atlantic Salmon 8.'
  },
  {
    name: 'WEDGE SALAD',
    price: 18,
    category: 'Salad',
    tags: ['salad'],
    notes: 'Iceberg lettuce, bacon, cherry tomato, blue cheese crumble and dressing, topped with avocado creme and chives. Pan Seared Shrimp 6 | Grilled Chicken 7 | Pan Seared Atlantic Salmon 8.'
  },
  {
    name: 'MUSHROOM RISSOTO (VG)',
    price: 21,
    category: 'Main',
    tags: ['vegan'],
    notes: 'Creamy farro, mushrooms and vegan parmesan cheese'
  },
  {
    name: 'GARLIC SHRIMP',
    price: 22,
    category: 'Seafood',
    tags: [],
    notes: 'Five whole shrimp (head and tail on) in a creamy garlic sauce, served with grilled sourdough toast.'
  },
  {
    name: 'GRILLED CHEESE (V)',
    price: 20,
    category: 'Sandwich',
    tags: ['vegetarian'],
    notes: 'Truffle cheddar, gruyère and mozzarella on grilled bread, served with tomato soup.'
  },
  {
    name: 'THE GUILD BURGER',
    price: 23,
    category: 'Burger',
    tags: [],
    notes: 'Double smash wagyu patties, topped with secret sauce, bacon jam and American cheese. Black bean patty available for substitute (V).'
  },
  {
    name: 'CAVATAPPI PASTA (V)',
    price: 22,
    category: 'Pasta',
    tags: ['vegetarian'],
    notes: 'Spicy vodka sauce, Burrata and fresh basil'
  },
  {
    name: 'SALMON ORZO',
    price: 26,
    category: 'Main',
    tags: ['ingredients-0'],
    notes: 'Crispy seared salmon, creamy orzo, Thai chili beurre blanc'
  },
  {
    name: 'STEAK FRITES',
    price: 39,
    category: 'Main',
    tags: [],
    notes: 'Flat iron steak served with truffle fries, house salad and red wine reduction.'
  },
  {
    name: 'GRILLED DOUBLE LAMB CHOP',
    price: 18,
    category: 'Main',
    tags: [],
    notes: 'Herb-marinated lamb with tzatziki, sumac and parsley.'
  },
  {
    name: 'FRIED SPANISH SAUSAGE',
    price: 20,
    category: 'Main',
    tags: [],
    notes: 'With fresh parsley'
  },
  {
    name: 'CHICKEN TENDERS',
    price: 20,
    category: 'Main',
    tags: [],
    notes: 'Two crispy chicken tenders served with smoked sambal dipping sauce.'
  },
  {
    name: 'MAC & CHEESE',
    price: 18,
    category: 'Main',
    tags: [],
    notes: 'Creamy house cheese sauce with crispy bacon and a golden cheese crust.'
  },
  {
    name: 'PATATAS BRAVAS (V)',
    price: 18,
    category: 'Side',
    tags: ['vegetarian'],
    notes: 'Crispy potatoes, spicy tomato brava sauce and garlic aioli.'
  },
  {
    name: 'TRUFFLE FRIES (V)',
    price: 16,
    category: 'Side',
    tags: ['vegetarian'],
    notes: 'Parmesan, herbs and truffle oil'
  },
  {
    name: 'HOUSE BREAD (V)',
    price: 9,
    category: 'Side',
    tags: ['vegetarian'],
    notes: 'Warm, house-baked bread served with green onion butter.'
  },
  {
    name: 'CHEESE AND CHARCUTERIE BOARD',
    price: 30,
    category: 'Board',
    tags: [],
    notes: 'Selection of artisanal cheeses and cured meats with seasonal accompaniments and crostini.'
  },
  {
    name: 'BEEF TARTARE',
    price: 39,
    category: 'Appetizer',
    tags: [],
    notes: 'Hand-cut beef with shallots, truffle capers, dijon, hot sauce and worcestershire; served with arugula, lemon wedge and toasted crostini.'
  },
  {
    name: 'MEXICAN CEVICHE (V)',
    price: 18,
    category: 'Appetizer',
    tags: ['vegetarian'],
    notes: 'Fresh white fish with cucumber, tomato, red onion, cilantro, citrus, tomato, worcestershire and soy sauce; topped with crispy habanero and served with crispy tortilla chips.'
  },
  {
    name: 'CHILLED OYSTERS',
    price: 27,
    category: 'Seafood',
    tags: [],
    notes: 'Half dozen served with mignonette sauce and lemon wedges.'
  },
  {
    name: 'BLINIS (V)',
    price: 17,
    category: 'Appetizer',
    tags: ['vegetarian'],
    notes: 'With Creme fraiche, chives, smoked salmon, capers, shaved red onion and fresh dill. Add caviar +$25.'
  },
  {
    name: 'MEZZE BOARD (VG)',
    price: 26,
    category: 'Board',
    tags: ['vegetarian', 'vegan'],
    notes: 'Baba-ghanoush and hummus served with a fresh cucumber, tomato, red onion, mint salad, alongside warm house-made pita.'
  }
] as const;

export const foodSeed = foodRows.map((record) =>
  createSeedRecord({
    id: buildSeedId('food', record.name),
    type: 'food',
    name: record.name,
    category: record.category,
    price: record.price,
    tags: record.tags,
    notes: record.notes
  })
);
