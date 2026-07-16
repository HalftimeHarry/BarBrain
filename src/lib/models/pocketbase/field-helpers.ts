export type PocketBaseField = {
  name: string;
  type: 'text' | 'editor' | 'number' | 'bool' | 'file' | 'json';
  required?: boolean;
  presentable?: boolean;
  unique?: boolean;
  options?: Record<string, unknown>;
};

type NumberFieldOptions = {
  min?: number | null;
  max?: number | null;
  noDecimal?: boolean;
};

export function textField(name: string, required = false, unique = false): PocketBaseField {
  return {
    name,
    type: 'text',
    required,
    presentable: true,
    unique,
    options: {}
  };
}

export function editorField(name: string): PocketBaseField {
  return {
    name,
    type: 'editor',
    required: false,
    presentable: true,
    unique: false,
    options: {}
  };
}

export function numberField(name: string, options?: NumberFieldOptions): PocketBaseField {
  return {
    name,
    type: 'number',
    required: false,
    presentable: true,
    unique: false,
    options: {
      min: options?.min ?? null,
      max: options?.max ?? null,
      noDecimal: options?.noDecimal ?? false
    }
  };
}

export function boolField(name: string, required = false): PocketBaseField {
  return {
    name,
    type: 'bool',
    required,
    presentable: true,
    unique: false,
    options: {}
  };
}

export function fileField(name: string): PocketBaseField {
  return {
    name,
    type: 'file',
    required: false,
    presentable: false,
    unique: false,
    options: {
      maxSelect: 1,
      maxSize: 10485760,
      mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    }
  };
}

export function jsonField(name: string): PocketBaseField {
  return {
    name,
    type: 'json',
    required: false,
    presentable: true,
    unique: false,
    options: {}
  };
}
