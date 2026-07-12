import { createSeedRecord, buildSeedId } from './utils';

type CocktailSeedRow = {
  name: string;
  price: number;
  category: string;
  tags: string[];
  notes?: string;
};

const cocktailRows: CocktailSeedRow[] = [
  {
    name: 'Dry Martini',
    price: 18,
    category: 'Classic American Bar Favorites',
    tags: ['classic'],
    notes: 'Frozen Fords London Dry Gin or Kettle One Vodka made to your liking and served ice cold with your choice of garnish.'
  },
  {
    name: 'Old Fashioned Whiskey Cocktail',
    price: 18,
    category: 'Classic American Bar Favorites',
    tags: ['classic'],
    notes: 'Blend of Bonded Rye and Bourbon Whiskeys, stirred with sugars and bitters, served traditionally over a large rock.'
  },
  {
    name: 'Manhattan Cocktail - Old Formula #2',
    price: 18,
    category: 'Classic American Bar Favorites',
    tags: ['classic'],
    notes: 'Original recipe from 1882, Rittenhouse Straight Rye Whiskey stirred with Italian Vermouth and dashes of Orange Curaçao. Finished with Aromatic Bitters and Lemon Oils.'
  },
  {
    name: 'Bijou',
    price: 18,
    category: 'Classic American Bar Favorites',
    tags: ['classic'],
    notes: 'Fords London Dry Gin stirred with Bianco Vermouth, Green Chartreuse and Orange and Castilian Bitters.'
  },
  {
    name: 'Negroni',
    price: 18,
    category: 'Classic American Bar Favorites',
    tags: ['classic'],
    notes: 'Fords London Dry Gin stirred with Italian Vermouth and Campari. Served over a Big Rock.'
  },
  {
    name: 'French 75',
    price: 18,
    category: 'Classic American Bar Favorites',
    tags: ['classic'],
    notes: 'Tanqueray London Dry Gin shaken with Lemon Juice, Fig Leaf Syrup and finished with Champagne.'
  },
  {
    name: 'Vesper',
    price: 18,
    category: 'Classic American Bar Favorites',
    tags: ['classic'],
    notes: 'London Dry Gin and Vodka shaken hard with Cocchi Americano served with dashes of Fino Sherry, Forbidden Bitters and Lemon Oils.'
  },
  {
    name: 'Gin Fizz',
    price: 18,
    category: 'Classic American Bar Favorites',
    tags: ['classic'],
    notes: 'Hayman’s Navy Strength Gin shaken with Lemon Juice, Blue Fig Leaf Syrup, dashes of Fino Sherry and Egg Whites. Finished with Club Soda & Home-Made Absinthe Bitters.'
  },
  {
    name: 'Sazerac',
    price: 18,
    category: 'Classic American Bar Favorites',
    tags: ['classic'],
    notes: 'Original Recipe from 1806, Knob Creek Bourbon or Pierre Ferrand 1840 Cognac stirred ice cold with sugars and Peychaud Bitters. Served neat with an Absinthe rinse.'
  },
  {
    name: 'Improved Margarita Cocktail',
    price: 18,
    category: 'The Guild Bar Cocktails',
    tags: ['house'],
    notes: 'Blend of regular and overproof Blanco Tequilas shaken hard with Cointreau, Agave and a blend of fresh Lime, Lemon and Grapefruit Juices. Spice & Salt Optional.'
  },
  {
    name: 'Double Take',
    price: 18,
    category: 'The Guild Bar Cocktails',
    tags: ['house'],
    notes: 'Butterfly pea flower infused Vida Mezcal layered over a Clarified Elderflower, Passionfruit and Amaro cordial.'
  },
  {
    name: 'Revelation',
    price: 18,
    category: 'The Guild Bar Cocktails',
    tags: ['house'],
    notes: 'Charbay Blood Orange and Mandarin Vodka shaken hard with Amaro Montenegro, Lemon Juice, Fig Leaf Syrup and Peychaud Bitters.'
  },
  {
    name: 'Paloma Brava',
    price: 18,
    category: 'The Guild Bar Cocktails',
    tags: ['house'],
    notes: 'Cimarron Reposado Tequila, Home-Made Grapefruit Cordial, White Pepper, Star Anise, Lime Juice and Celery Bitters. Served with an Obsidian Salt & Tajin Rim and topped off with Grapefruit Soda.'
  },
  {
    name: 'The Guild Daiquiri',
    price: 18,
    category: 'The Guild Bar Cocktails',
    tags: ['house'],
    notes: 'Blend of Planteray Light and Pelacañas Jalisco Rums stirred ice cold with clarified lime juice, passion fruit syrup and hints of Green Chartreuse.'
  },
  {
    name: 'Billionaire Cocktail',
    price: 18,
    category: 'The Guild Bar Cocktails',
    tags: ['house'],
    notes: 'Bakers 107 Bourbon Whiskey shaken hard with Home-Made Grenadine, Lemon Juice and Dashes of Home-Made Absinthe Bitters.'
  },
  {
    name: 'Havana Style Mojito',
    price: 18,
    category: 'The Guild Bar Cocktails',
    tags: ['house'],
    notes: 'Carta Blanca Style Rum mixed with gently pressed fresh mint, fresh lime juice, club soda and bitters.'
  },
  {
    name: 'Solana Beach',
    price: 18,
    category: 'The Guild Bar Cocktails',
    tags: ['house'],
    notes: 'Hendricks Gin shaken with Chareau Aloe Liqueur, Lemon Juice & Home-Made Strawberry-Basil cordial. Served with Campari Dust.'
  },
  {
    name: 'Bloody Bull',
    price: 18,
    category: 'The Guild Bar Cocktails',
    tags: ['house'],
    notes: 'Haku Vodka or Arette Reposado Tequila rolled with Tomato juice and Beef Broth, Horseradish, Celery Salt, Spice and Sprinkles of Spice rub.'
  },
  {
    name: 'Espresso Martini',
    price: 18,
    category: 'The Guild Bar Cocktails',
    tags: ['house'],
    notes: 'House Vanilla Infused Vodka or Cimarron Reposado Tequila shaken with Charbay Espresso Cocktail, Intelligentsia Espresso and Mole Bitters.'
  },
  {
    name: 'False Promise',
    price: 15,
    category: 'Zero Proof',
    tags: ['na'],
    notes: 'Home-Made Jasmine Tea Extract built tall with Coconut water, Fresh Lime Juice and finished with Ginger Beer.'
  },
  {
    name: 'Clean Sheet',
    price: 15,
    category: 'Pick Me Ups',
    tags: ['na'],
    notes: 'Home-Made Chamomile-Thyme Tincture, Fresh Lemon Juice, Agave and topped off with Elderflower Tonic.'
  }
] as const;

export const cocktailsSeed = cocktailRows.map((record) =>
  createSeedRecord({
    id: buildSeedId('cocktail', record.name),
    type: 'cocktail',
    name: record.name,
    category: record.category,
    price: record.price,
    tags: record.tags,
    notes: record.notes
  })
);
