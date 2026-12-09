declare module 'openpgp' {
  interface OpenPgpKeyId {
    toHex: () => string
  }

  interface OpenPgpMessage {
    getEncryptionKeyIds: () => OpenPgpKeyId[]
    getText: () => string
  }

  interface OpenPgpCleartextMessage {
    getText: () => string
  }

  interface OpenPgpSignature {
    verified: Promise<boolean>
    keyid: OpenPgpKeyId
  }

  interface OpenPgpDecryptResult {
    data: string | ReadableStream<Uint8Array>
    signatures: OpenPgpSignature[]
  }

  interface OpenPgpVerifyResult {
    signatures: OpenPgpSignature[]
  }

  interface OpenPgpKeyring {
    load: () => Promise<void>
    getAllKeys: () => Array<Record<string, unknown>>
  }

  interface OpenPgpKeyringConstructor {
    new (storage: unknown): OpenPgpKeyring
    localstore: (prefix: string) => unknown
  }

  const openpgp: {
    Keyring: OpenPgpKeyringConstructor
    message: {
      fromText: (text: string) => unknown
      fromBinary: (data: Uint8Array) => unknown
      readArmored: (armor: string) => Promise<OpenPgpMessage>
    }
    cleartext: {
      fromText: (text: string) => unknown
      readArmored: (armor: string) => Promise<OpenPgpCleartextMessage>
    }
    key: {
      readArmored: (armor: string) => Promise<{
        err?: unknown
        keys?: Array<Record<string, unknown>>
      }>
    }
    encrypt: (options: Record<string, unknown>) => Promise<{ data: string }>
    sign: (options: Record<string, unknown>) => Promise<{ data: string }>
    decrypt: (options: Record<string, unknown>) => Promise<OpenPgpDecryptResult>
    verify: (options: Record<string, unknown>) => Promise<OpenPgpVerifyResult>
    stream: {
      readToEnd: (stream: ReadableStream<Uint8Array> | string) => Promise<string>
    }
  }

  export = openpgp
}
