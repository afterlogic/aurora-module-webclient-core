export class UniversalStorage<S extends Storage = Storage> implements Storage {  
  private _storage: S | null

  constructor(storage: S | 'lazy' = 'lazy') {
    if (storage === 'lazy') {
      this._storage = null
    } else {
      this._storage = storage
    }
  }

  public setStorageFactory(fn: () => S) {
    this._storage = fn()

    return this
  }

  public setStorage(s: S) {
    this._storage = s

    return this
  }

  public getItem(key: string): string | null {
    return this._storage?.getItem(key) ?? null
  }

  public setItem(key: string, value: string): void {
    this._storage?.setItem(key, value)
  }

  public removeItem(key: string): void {
    this._storage?.removeItem(key)
  }

  public clear(): void {
    this._storage?.clear()
  }

  public key(index: number): string | null {
    return this._storage?.key(index) ?? null
  }

  public size(): number {
    return this._storage?.size() ?? 0
  }

  public get length(): number {
    return this._storage?.length ?? 0
  }
}
