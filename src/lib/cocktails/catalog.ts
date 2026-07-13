export type CocktailDetail = {
  slug: string;
  name: string;
  profile: string;
  build: string;
  service: string;
};

export const classicFavorites: CocktailDetail[] = [
  {
    slug: 'dry-martini',
    name: 'Dry Martini',
    profile: 'Spirit-forward and bone-dry with citrus oil.',
    build: 'Stir over ice, strain up, finish with lemon twist or olive.',
    service: 'Use cold glassware and do not over-dilute.'
  },
  {
    slug: 'old-fashioned-whiskey-cocktail',
    name: 'Old Fashioned Whiskey Cocktail',
    profile: 'Rich whiskey base with sugar and bitters balance.',
    build: 'Stir with ice, strain over fresh rock, orange expression.',
    service: 'Keep dilution tight for a full-bodied finish.'
  },
  {
    slug: 'manhattan-old-formula-2',
    name: 'Manhattan Cocktail - Old Formula #2',
    profile: 'Whiskey and vermouth depth with aromatic bitters lift.',
    build: 'Stir well, strain up, garnish with brandied cherry.',
    service: 'Prioritize clear ice and cold stemware.'
  },
  {
    slug: 'bijou',
    name: 'Bijou',
    profile: 'Herbal and spice-driven classic with layered sweetness.',
    build: 'Stir all spirits with ice, strain up, express lemon peel.',
    service: 'Short stir keeps structure and avoids over-dilution.'
  },
  {
    slug: 'negroni',
    name: 'Negroni',
    profile: 'Bitter, botanical, and bright orange citrus.',
    build: 'Stir equal-parts build and serve on rock with orange peel.',
    service: 'Large cube preferred for slower melt.'
  },
  {
    slug: 'french-75',
    name: 'French 75',
    profile: 'Crisp citrus gin sour lengthened with sparkling wine.',
    build: 'Shake base, strain into flute, top with sparkling wine.',
    service: 'Serve immediately to preserve effervescence.'
  },
  {
    slug: 'vesper',
    name: 'Vesper',
    profile: 'Clean, dry, and high-proof with citrus aromatics.',
    build: 'Shake hard and strain up, lemon peel expression.',
    service: 'Keep freezer-cold glassware for best texture.'
  },
  {
    slug: 'gin-fizz',
    name: 'Gin Fizz',
    profile: 'Refreshing citrus and gin with a light foamy cap.',
    build: 'Dry shake then shake with ice, strain and top with soda.',
    service: 'Short straw and quick handoff maintain lift.'
  },
  {
    slug: 'sazerac',
    name: 'Sazerac',
    profile: 'Bold rye and absinthe aroma with bitters spice.',
    build: 'Rinse chilled glass with absinthe, stir base and strain.',
    service: 'No ice in serve glass; lemon peel expression only.'
  }
];

export const guildCocktails: CocktailDetail[] = [
  {
    slug: 'improved-margarita-cocktail',
    name: 'Improved Margarita Cocktail',
    profile: 'Citrus-forward margarita with richer agave structure.',
    build: 'Shake with ice and fine strain over fresh cube.',
    service: 'Half-salt rim and fresh lime expression.'
  },
  {
    slug: 'double-take',
    name: 'Double Take',
    profile: 'Bright, modern sour profile with layered fruit notes.',
    build: 'Shake hard and strain up or on rock per spec.',
    service: 'Check sweetness target before final pour.'
  },
  {
    slug: 'revelation',
    name: 'Revelation',
    profile: 'Spirit-led with herbal depth and soft citrus edge.',
    build: 'Stir until silky and strain into coupe.',
    service: 'Lemon oil finish keeps aroma sharp.'
  },
  {
    slug: 'paloma-brava',
    name: 'Paloma Brava',
    profile: 'Tequila and grapefruit with saline snap.',
    build: 'Build over ice, quick lift stir, top with soda.',
    service: 'Tall glass and fresh grapefruit peel.'
  },
  {
    slug: 'the-guild-daiquiri',
    name: 'The Guild Daiquiri',
    profile: 'Dry, balanced, and rum-forward with crisp lime.',
    build: 'Shake and strain up into chilled coupe.',
    service: 'Serve fast while froth is still tight.'
  },
  {
    slug: 'billionaire-cocktail',
    name: 'Billionaire Cocktail',
    profile: 'Bourbon richness with citrus and bitters complexity.',
    build: 'Shake and strain up; garnish to spec.',
    service: 'Aim for dense texture with a hard shake.'
  },
  {
    slug: 'havana-style-mojito',
    name: 'Havana Style Mojito',
    profile: 'Mint, lime, and rum highball with clean finish.',
    build: 'Lightly press mint, build with crushed ice, churn and top.',
    service: 'Do not over-muddle mint to avoid bitterness.'
  },
  {
    slug: 'solana-beach',
    name: 'Solana Beach',
    profile: 'Tropical-citrus build with a dry sparkling lift.',
    build: 'Shake base and lengthen with sparkling component.',
    service: 'Garnish bright and aromatic for first impression.'
  }
];

export const pickMeUps: CocktailDetail[] = [
  {
    slug: 'bloody-bull',
    name: 'Bloody Bull',
    profile: 'Savory and peppery brunch profile with tomato depth.',
    build: 'Roll over ice, dump into tall glass, finish seasoning.',
    service: 'Taste and adjust acid-salt heat before handoff.'
  },
  {
    slug: 'espresso-martini',
    name: 'Espresso Martini',
    profile: 'Cold coffee intensity with rich crema texture.',
    build: 'Shake very hard with fresh espresso and fine strain up.',
    service: 'Immediate service preserves crema cap.'
  }
];

export function getCocktailBySlug(collection: CocktailDetail[], slug: string) {
  return collection.find((item) => item.slug === slug);
}
