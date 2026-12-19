export class InvalidModulePathError extends Error {
  constructor() {
    super('Module path must not be blank.');
    this.name = 'InvalidModulePathError';
  }
}

export class ModulePath {
  readonly value: string;

  constructor(value: string) {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new InvalidModulePathError();
    }

    this.value = value;
    Object.freeze(this);
  }
}
