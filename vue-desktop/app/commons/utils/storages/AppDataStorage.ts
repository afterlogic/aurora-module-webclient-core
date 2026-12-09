export class AppDataStorage implements Storage {
  constructor(private readonly _appData: Record<string, unknown>) {}

  public getItem(key: string): string | null {
    const keys = key.split(".");
    let value: any = this._appData;

    for (const k of keys) {
      if (value == null || typeof value !== "object") return null;
      value = value[k];
    }

    return value == null ? null : (value as string);
  }

  public setItem(key: string, value: string): void {
    // Not implemented for this type of storage
  }

  public removeItem(key: string): void {
    // Not implemented for this type of storage
  }

  public clear(): void {
    // Not implemented for this type of storage
  }

  public key(index: number): string | null {
    // Not implemented for this type of storage

    return null;
  }

  public size(): number {
    // Not implemented for this type of storage

    return 0;
  }

  public get length(): number {
    // Not implemented for this type of storage

    return 0;
  }
}
