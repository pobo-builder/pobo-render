export const SUPPORTED_VERSIONS: readonly number[] = [1]

export class PoboUnsupportedVersionError extends Error {
  constructor(public readonly version: number) {
    super('Unsupported Pobo content version ' + String(version) + ', supported: ' + SUPPORTED_VERSIONS.join(', '))
    this.name = 'PoboUnsupportedVersionError'
  }
}

export const isSupportedVersion = (version: number): boolean => SUPPORTED_VERSIONS.includes(version)

export const assertSupportedVersion = (version: number): void => {
  if (!isSupportedVersion(version)) {
    throw new PoboUnsupportedVersionError(version)
  }
}
