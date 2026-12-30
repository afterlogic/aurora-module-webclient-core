type SourceRoot = [source: string, destination: string, module: string]

export function getDesktopSourceRoots(): SourceRoot[]
export function assembleDesktop(roots?: SourceRoot[]): Promise<void>
export function getAssembledPath(roots: SourceRoot[], path: string): string | undefined
export function writeDesktopStyles(): void
export function getStyleImports(style: string, filename: string): Promise<string[]>
