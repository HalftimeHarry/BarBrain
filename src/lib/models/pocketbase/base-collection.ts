import type { ZodTypeAny } from 'zod';
import { z } from 'zod';

import type { PocketBaseField } from './field-helpers';

export type PocketBaseCollectionPayload = {
  name: string;
  type: 'base';
  system: boolean;
  listRule: string | null;
  viewRule: string | null;
  createRule: string | null;
  updateRule: string | null;
  deleteRule: string | null;
  fields: PocketBaseField[];
};

export abstract class PocketBaseCollectionDefinition<TInput extends ZodTypeAny> {
  abstract readonly name: string;
  abstract readonly inputSchema: TInput;

  readonly type = 'base' as const;
  readonly system = false;
  readonly listRule: string | null = null;
  readonly viewRule: string | null = null;
  readonly createRule: string | null = null;
  readonly updateRule: string | null = null;
  readonly deleteRule: string | null = null;

  protected abstract buildFields(): PocketBaseField[];

  toPayload(): PocketBaseCollectionPayload {
    return {
      name: this.name,
      type: this.type,
      system: this.system,
      listRule: this.listRule,
      viewRule: this.viewRule,
      createRule: this.createRule,
      updateRule: this.updateRule,
      deleteRule: this.deleteRule,
      fields: this.buildFields()
    };
  }

  parseInput(input: unknown): z.infer<TInput> {
    return this.inputSchema.parse(input);
  }
}
