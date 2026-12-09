import { getEmailParts } from '@/commons/utils/addressUtils'
import { getNumberSetting, getRawSetting } from '@/commons/utils/settings'

export interface OpenPgpKeyInfo {
  email: string
  user: string
  armor: () => string
  isPublic: () => boolean
  pgpKey: unknown
}

type PasswordPromptHandler = (keyName: string) => Promise<string | null>

interface NativeOpenPgpKey {
  getPrimaryUser: () => { user?: { userId?: { userid?: string; name?: string } } } | null
  users?: Array<{ userId?: { userid?: string; name?: string } }>
  armor: () => string
  primaryKey: unknown
  isPrivate?: () => boolean
}

interface OpenPgpKeyring {
  load: () => Promise<void>
  getAllKeys: () => NativeOpenPgpKey[]
  store: () => Promise<void>
  publicKeys: { importKey: (armor: string) => Promise<void>; removeForId: (id: string) => void }
  privateKeys: { importKey: (armor: string) => Promise<void>; removeForId: (id: string) => void }
}

type OpenPgpLocalStoreConstructor = new (prefix: string) => unknown

const LEGACY_OPENPGP_STORAGE_PREFIX = 'openpgp-'

export class OpenPgpStorage {
  private rememberPassphrase = false
  private passwordPromptHandler: PasswordPromptHandler | null = null
  private localKeysPromise: Promise<OpenPgpKeyInfo[]> | null = null
  private keyringPromise: Promise<void> | null = null
  private keyring: OpenPgpKeyring | null = null
  private readonly passphrases = new Map<string, string>()

  public configure(options: {
    rememberPassphrase?: boolean
    passwordPromptHandler?: PasswordPromptHandler
  }): void {
    if (options.rememberPassphrase != null) {
      this.rememberPassphrase = options.rememberPassphrase
    }

    if (options.passwordPromptHandler) {
      this.passwordPromptHandler = options.passwordPromptHandler
    }
  }

  public invalidate(): void {
    this.localKeysPromise = null
    this.keyringPromise = null
    this.keyring = null
  }

  public getPassphrase(keyUser: string): string | null {
    return this.passphrases.get(keyUser) ?? null
  }

  public setPassphrase(keyUser: string, value: string): void {
    this.passphrases.set(keyUser, value)
  }

  public async resolvePassphrase(
    key: OpenPgpKeyInfo,
    passphrase?: string | null,
  ): Promise<{ passphrase: string | null; userCanceled: boolean }> {
    if (passphrase) {
      return { passphrase, userCanceled: false }
    }

    const storedPassphrase = this.getPassphrase(key.user)

    if (storedPassphrase) {
      return { passphrase: storedPassphrase, userCanceled: false }
    }

    if (!this.passwordPromptHandler) {
      return { passphrase: null, userCanceled: false }
    }

    const entered = await this.passwordPromptHandler(key.user)

    if (entered == null) {
      return { passphrase: null, userCanceled: true }
    }

    if (!this.getPassphrase(key.user) && this.rememberPassphrase) {
      this.setPassphrase(key.user, entered)
    }

    return { passphrase: entered, userCanceled: false }
  }

  public async getLocalKeys(): Promise<OpenPgpKeyInfo[]> {
    if (!this.localKeysPromise) {
      this.localKeysPromise = this.loadLocalKeys()
    }

    return this.localKeysPromise
  }

  public createKeyInfo(nativeKey: NativeOpenPgpKey): OpenPgpKeyInfo {
    const primaryUser = nativeKey.getPrimaryUser()
    const fallbackUser = nativeKey.users?.[0]
    const user =
      (primaryUser?.user?.userId?.userid ?? fallbackUser?.userId?.userid ?? '').trim()
    const emailParts = getEmailParts(user)

    return {
      email: emailParts.email || user,
      user,
      armor: () => nativeKey.armor(),
      isPublic: () => {
        if (typeof nativeKey.isPrivate === 'function') {
          return !nativeKey.isPrivate()
        }

        return true
      },
      pgpKey: nativeKey,
    }
  }

  public async readArmoredKey(armor: string): Promise<OpenPgpKeyInfo | null> {
    const openpgp = await import('openpgp')
    const parsed = await openpgp.key.readArmored(armor)

    if (parsed.err || !parsed.keys?.[0]) {
      return null
    }

    return this.createKeyInfo(parsed.keys[0] as unknown as NativeOpenPgpKey)
  }

  public async readArmoredKeysFromEntries(
    entries: Array<{ Email?: string; PublicPgpKey?: string }>,
  ): Promise<OpenPgpKeyInfo[]> {
    const keys: OpenPgpKeyInfo[] = []

    for (const entry of entries) {
      if (!entry.PublicPgpKey) {
        continue
      }

      const key = await this.readArmoredKey(entry.PublicPgpKey)

      if (key) {
        keys.push(key)
      }
    }

    return keys
  }

  public getNativeKey(key: OpenPgpKeyInfo): NativeOpenPgpKey {
    return key.pgpKey as NativeOpenPgpKey
  }

  public async cloneNativeKey(key: OpenPgpKeyInfo): Promise<NativeOpenPgpKey | null> {
    const openpgp = await import('openpgp')
    const parsed = await openpgp.key.readArmored(key.armor())

    if (parsed.err || !parsed.keys?.[0]?.primaryKey) {
      return null
    }

    return parsed.keys[0] as unknown as NativeOpenPgpKey
  }

  private getUserId(): number {
    const userId = getNumberSetting('User.Id', 0)

    if (userId > 0) {
      return userId
    }

    const authenticatedUserId = getRawSetting('AuthenticatedUserId')

    if (typeof authenticatedUserId === 'number' && authenticatedUserId > 0) {
      return authenticatedUserId
    }

    if (authenticatedUserId === true) {
      return 1
    }

    return 0
  }

  private getKeyringStoragePrefix(): string {
    return `aurora_openpgp_user_${this.getUserId()}_`
  }

  private migrateLegacyKeyringStorage(): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return
    }

    const storage = window.localStorage
    const newPrefix = this.getKeyringStoragePrefix()

    if (newPrefix === LEGACY_OPENPGP_STORAGE_PREFIX) {
      return
    }

    const newPublicItem = `${newPrefix}public-keys`
    const newPrivateItem = `${newPrefix}private-keys`
    const legacyPublicItem = `${LEGACY_OPENPGP_STORAGE_PREFIX}public-keys`
    const legacyPrivateItem = `${LEGACY_OPENPGP_STORAGE_PREFIX}private-keys`

    if (!storage.getItem(newPublicItem) && storage.getItem(legacyPublicItem)) {
      storage.setItem(newPublicItem, storage.getItem(legacyPublicItem)!)
      storage.removeItem(legacyPublicItem)
    }

    if (!storage.getItem(newPrivateItem) && storage.getItem(legacyPrivateItem)) {
      storage.setItem(newPrivateItem, storage.getItem(legacyPrivateItem)!)
      storage.removeItem(legacyPrivateItem)
    }
  }

  private async ensureKeyringLoaded(): Promise<void> {
    if (!this.keyringPromise) {
      this.keyringPromise = (async () => {
        const openpgpModule = await import('openpgp')
        const openpgp = openpgpModule.default ?? openpgpModule
        const Keyring = openpgp.Keyring as unknown as {
          new (storage: unknown): OpenPgpKeyring
          localstore: OpenPgpLocalStoreConstructor
        }
        const LocalStore = Keyring.localstore

        this.migrateLegacyKeyringStorage()

        const keyring = new Keyring(new LocalStore(this.getKeyringStoragePrefix()))

        await keyring.load()
        this.keyring = keyring
      })().catch((error: unknown) => {
        this.keyringPromise = null
        this.keyring = null
        throw error
      })
    }

    await this.keyringPromise
  }

  private async loadLocalKeys(): Promise<OpenPgpKeyInfo[]> {
    await this.ensureKeyringLoaded()

    return (this.keyring?.getAllKeys() ?? [])
      .filter((key) => key?.primaryKey)
      .map((key) => this.createKeyInfo(key))
  }

  public async importArmoredKeys(armorsText: string): Promise<void> {
    const trimmed = armorsText.trim()

    if (trimmed === '') {
      throw new Error('Empty key armor')
    }

    await this.ensureKeyringLoaded()

    if (!this.keyring) {
      throw new Error('Keyring is not available')
    }

    const armorBlocks = this.splitArmoredKeys(trimmed)

    for (const [type, armor] of armorBlocks) {
      if (type === 'PRIVATE') {
        await this.keyring.privateKeys.importKey(armor)
      } else if (type === 'PUBLIC') {
        await this.keyring.publicKeys.importKey(armor)
      }
    }

    await this.keyring.store()
    this.invalidate()
  }

  public async generateKey(
    userId: string,
    password: string,
    keyLength: number,
  ): Promise<OpenPgpKeyInfo[]> {
    const openpgpModule = await import('openpgp')
    const openpgp = openpgpModule.default ?? openpgpModule
    const emailParts = getEmailParts(userId)
    const generateKey = (
      openpgp as unknown as {
        generateKey: (options: {
          userIds: Array<{ name: string; email: string }>
          numBits: number
          passphrase: string
        }) => Promise<{ privateKeyArmored: string; publicKeyArmored: string }>
      }
    ).generateKey

    const keyPair = await generateKey({
      userIds: [{ name: emailParts.name, email: emailParts.email }],
      numBits: keyLength,
      passphrase: password,
    })

    await this.ensureKeyringLoaded()

    if (!this.keyring) {
      throw new Error('Keyring is not available')
    }

    await this.keyring.privateKeys.importKey(keyPair.privateKeyArmored)
    await this.keyring.publicKeys.importKey(keyPair.publicKeyArmored)
    await this.keyring.store()

    const generatedKeys = (
      await Promise.all([
        this.readArmoredKey(keyPair.publicKeyArmored),
        this.readArmoredKey(keyPair.privateKeyArmored),
      ])
    ).filter((key): key is OpenPgpKeyInfo => key != null)

    this.invalidate()

    return generatedKeys
  }

  public async removeKey(key: OpenPgpKeyInfo): Promise<void> {
    await this.ensureKeyringLoaded()

    if (!this.keyring) {
      throw new Error('Keyring is not available')
    }

    const nativeKey = this.getNativeKey(key) as NativeOpenPgpKey & {
      getFingerprint?: () => string
    }
    const fingerprint = nativeKey.getFingerprint?.()

    if (!fingerprint) {
      throw new Error('Key fingerprint is not available')
    }

    if (key.isPublic()) {
      this.keyring.publicKeys.removeForId(fingerprint)
    } else {
      this.keyring.privateKeys.removeForId(fingerprint)
    }

    await this.keyring.store()
    this.invalidate()
  }

  private splitArmoredKeys(armor: string): Array<[string, string]> {
    const result: Array<[string, string]> = []
    const pattern =
      /-----BEGIN PGP (PRIVATE|PUBLIC) KEY BLOCK-----[\s\S]+?-----END PGP \1 KEY BLOCK-----/gi
    let match: RegExpExecArray | null
    let limit = 30

    while ((match = pattern.exec(armor)) !== null && limit > 0) {
      const type = match[1]

      if (type === 'PRIVATE' || type === 'PUBLIC') {
        result.push([type, match[0]])
      }

      limit--
    }

    return result
  }
}
