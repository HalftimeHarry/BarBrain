import { boolField, editorField, fileField, jsonField, numberField, textField } from './field-helpers';
import { PocketBaseCollectionDefinition } from './base-collection';
import { UsersAuthCollectionDefinition } from './auth-collection';
import {
  userProfileInputSchema,
  barInputSchema,
  barToolInputSchema,
  beerInputSchema,
  cocktailInputSchema,
  condimentInputSchema,
  dessertInputSchema,
  foodInputSchema,
  importJobInputSchema,
  spiritInputSchema,
  wineInputSchema
} from './schemas';

class BarsCollectionDefinition extends PocketBaseCollectionDefinition<typeof barInputSchema> {
  readonly name = 'bars';
  readonly inputSchema = barInputSchema;

  protected buildFields() {
    return [
      textField('name', true, true),
      textField('slug', true, true),
      textField('city'),
      textField('timezone'),
      editorField('notes'),
      boolField('active', true)
    ];
  }
}

class UserProfileCollectionDefinition extends PocketBaseCollectionDefinition<typeof userProfileInputSchema> {
  readonly name = 'user_profile';
  readonly inputSchema = userProfileInputSchema;

  readonly listRule = 'userId = @request.auth.id || @request.auth.role = "owner" || @request.auth.role = "admin"';
  readonly viewRule = 'userId = @request.auth.id || @request.auth.role = "owner" || @request.auth.role = "admin"';
  readonly createRule = '@request.auth.id != ""';
  readonly updateRule = 'userId = @request.auth.id || @request.auth.role = "owner" || @request.auth.role = "admin"';
  readonly deleteRule = '@request.auth.role = "owner" || @request.auth.role = "admin"';

  protected buildFields() {
    return [
      textField('userId', true, true),
      textField('name', true),
      textField('role', true),
      boolField('canAccessImport', true),
      textField('dashboardView'),
      jsonField('dashboardCustomSelection'),
      textField('plan'),
      textField('billingStatus')
    ];
  }
}

class SpiritsCollectionDefinition extends PocketBaseCollectionDefinition<typeof spiritInputSchema> {
  readonly name = 'spirits';
  readonly inputSchema = spiritInputSchema;

  protected buildFields() {
    return [
      textField('name', true),
      textField('slug', true, true),
      numberField('price'),
      numberField('par', { min: 2, noDecimal: true }),
      textField('brand'),
      textField('category'),
      numberField('proof'),
      numberField('abv'),
      textField('origin'),
      textField('barcode', false, true),
      fileField('image'),
      editorField('notes'),
      jsonField('tags')
    ];
  }
}

class CocktailsCollectionDefinition extends PocketBaseCollectionDefinition<typeof cocktailInputSchema> {
  readonly name = 'cocktails';
  readonly inputSchema = cocktailInputSchema;

  protected buildFields() {
    return [
      textField('name', true),
      textField('slug', true, true),
      numberField('price'),
      numberField('par', { min: 2, noDecimal: true }),
      textField('baseSpirit'),
      textField('category'),
      textField('glassware'),
      textField('garnish'),
      jsonField('ingredients'),
      editorField('method'),
      fileField('image'),
      editorField('notes'),
      jsonField('tags')
    ];
  }
}

class BeerCollectionDefinition extends PocketBaseCollectionDefinition<typeof beerInputSchema> {
  readonly name = 'beer';
  readonly inputSchema = beerInputSchema;

  protected buildFields() {
    return [
      textField('name', true),
      textField('slug', true, true),
      numberField('price'),
      numberField('par', { min: 2, noDecimal: true }),
      textField('brewery'),
      textField('style'),
      numberField('abv'),
      numberField('ibu'),
      textField('packageType'),
      fileField('image'),
      editorField('notes'),
      jsonField('tags')
    ];
  }
}

class WineCollectionDefinition extends PocketBaseCollectionDefinition<typeof wineInputSchema> {
  readonly name = 'wine';
  readonly inputSchema = wineInputSchema;

  protected buildFields() {
    return [
      textField('name', true),
      textField('slug', true, true),
      numberField('price'),
      numberField('par', { min: 2, noDecimal: true }),
      textField('producer'),
      textField('varietal'),
      textField('region'),
      numberField('vintage'),
      numberField('abv'),
      fileField('image'),
      editorField('notes'),
      jsonField('tags')
    ];
  }
}

class FoodCollectionDefinition extends PocketBaseCollectionDefinition<typeof foodInputSchema> {
  readonly name = 'food';
  readonly inputSchema = foodInputSchema;

  protected buildFields() {
    return [
      textField('name', true),
      textField('slug', true, true),
      textField('course'),
      jsonField('allergens'),
      editorField('pairingNotes'),
      fileField('image'),
      editorField('notes'),
      jsonField('tags')
    ];
  }
}

class DessertsCollectionDefinition extends PocketBaseCollectionDefinition<typeof dessertInputSchema> {
  readonly name = 'desserts';
  readonly inputSchema = dessertInputSchema;

  protected buildFields() {
    return [
      textField('name', true),
      textField('slug', true, true),
      textField('style'),
      jsonField('allergens'),
      editorField('pairingNotes'),
      fileField('image'),
      editorField('notes'),
      jsonField('tags')
    ];
  }
}

class BarToolsCollectionDefinition extends PocketBaseCollectionDefinition<typeof barToolInputSchema> {
  readonly name = 'bar_tools';
  readonly inputSchema = barToolInputSchema;

  protected buildFields() {
    return [
      textField('name', true),
      textField('slug', true, true),
      textField('category'),
      textField('subcategory'),
      fileField('image'),
      editorField('notes'),
      jsonField('tags')
    ];
  }
}

class CondimentsCollectionDefinition extends PocketBaseCollectionDefinition<typeof condimentInputSchema> {
  readonly name = 'condiments';
  readonly inputSchema = condimentInputSchema;

  protected buildFields() {
    return [
      textField('name', true),
      textField('slug', true, true),
      textField('category'),
      textField('subcategory'),
      fileField('image'),
      editorField('notes'),
      jsonField('tags')
    ];
  }
}

class ImportJobsCollectionDefinition extends PocketBaseCollectionDefinition<typeof importJobInputSchema> {
  readonly name = 'import_jobs';
  readonly inputSchema = importJobInputSchema;

  protected buildFields() {
    return [
      textField('fileName', true),
      textField('sourceType', true),
      textField('status', true),
      editorField('summary'),
      jsonField('unmatchedFiles'),
      textField('processedAt'),
      editorField('errorReport')
    ];
  }
}

export const pocketBaseCollections = [
  new UsersAuthCollectionDefinition(),
  new UserProfileCollectionDefinition(),
  new BarsCollectionDefinition(),
  new SpiritsCollectionDefinition(),
  new CocktailsCollectionDefinition(),
  new BeerCollectionDefinition(),
  new WineCollectionDefinition(),
  new FoodCollectionDefinition(),
  new DessertsCollectionDefinition(),
  new BarToolsCollectionDefinition(),
  new CondimentsCollectionDefinition(),
  new ImportJobsCollectionDefinition()
];
