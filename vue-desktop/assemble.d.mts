type SourceRoot = [source: string, destination: string]

export function getDesktopSourceRoots(): SourceRoot[]
export function assembleDesktop(roots?: SourceRoot[]): void
export function getAssembledPath(roots: SourceRoot[], path: string): string | undefined
