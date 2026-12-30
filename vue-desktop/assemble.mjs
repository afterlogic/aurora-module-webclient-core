import { cpSync, existsSync, lstatSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import less from 'less'
import ts from 'typescript'
import { parse } from 'vue/compiler-sfc'

const project = dirname(fileURLToPath(import.meta.url))
const modules = resolve(project, '../..')
const assembled = join(project, 'src')

export function getDesktopSourceRoots() {
  const roots = [[join(project, 'app'), assembled, 'CoreWebclient']]
  for (const module of readdirSync(modules).sort()) {
    const root = join(modules, module, 'vue-desktop')
    for (const [kind, destination] of [
      ['features', 'features'],
      ['styles', 'assets/styles/features'],
      ['entry', 'modules'],
    ]) {
      const source = join(root, kind)
      if (existsSync(source)) {
        roots.push([source, join(assembled, destination), module])
      }
    }
  }
  return roots
}

export async function assembleDesktop(roots = getDesktopSourceRoots()) {
  await validateModuleImports(roots)
  if (existsSync(assembled)) {
    if (lstatSync(assembled).isSymbolicLink() || realpathSync(assembled) !== join(realpathSync(project), 'src')) {
      throw new Error('Desktop build directory must be a local directory')
    }
    rmSync(assembled, { recursive: true })
  }
  for (const [source, destination] of roots) {
    cpSync(source, destination, { recursive: true, force: false, errorOnExist: true })
  }
  writeDesktopStyles()
}

export function getAssembledPath(roots, path) {
  for (const [source, destination] of roots) {
    const name = relative(source, path)
    if (name && !isAbsolute(name) && name !== '..' && !name.startsWith('..' + sep)) {
      return join(destination, name)
    }
  }
  return undefined
}

export function writeDesktopStyles() {
  const entries = join(assembled, 'modules')
  const styles = existsSync(entries)
    ? readdirSync(entries).filter((name) => name.endsWith('.less')).sort()
    : []
  // Use one Less compilation so the module styles share the core theme and cascade.
  const imports = styles.map((name) => '@import "../../modules/' + name + '";')
  writeFileSync(join(assembled, 'assets/styles/module-styles.less'), imports.join('\n') + '\n')
}

function* listFiles(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name)
    if (entry.isDirectory()) {
      if (entry.name !== '__tests__') {
        yield* listFiles(file)
      }
    } else {
      yield file
    }
  }
}

function* getLessImportPaths({ rules = [] }) {
  for (const rule of rules) {
    if (rule.type === 'Import' && !rule.options.isPlugin && !rule.options.optional) {
      yield rule.getPath()
    }
    yield* getLessImportPaths(rule)
  }
}

export async function getStyleImports(style, filename) {
  if (!style.includes('@import')) {
    return []
  }
  const tree = await less.parse(style, { filename, processImports: false })
  return [...getLessImportPaths(tree)]
}

async function getModuleImports(file) {
  const extension = extname(file)
  if (!['.ts', '.tsx', '.js', '.jsx', '.vue', '.less', '.css'].includes(extension)) {
    return []
  }

  const source = readFileSync(file, 'utf8')
  const descriptor = extension === '.vue' ? parse(source, { filename: file }).descriptor : undefined
  const isStyle = extension === '.less' || extension === '.css'
  const scripts = descriptor
    ? [descriptor.script?.content, descriptor.scriptSetup?.content].filter(Boolean)
    : isStyle ? [] : [source]
  const styles = descriptor
    ? descriptor.styles.map(({ content }) => content)
    : isStyle ? [source] : []
  const imports = scripts.flatMap((script) => ts.preProcessFile(script, true, true).importedFiles
    .map(({ fileName }) => fileName))
  for (const style of styles) {
    imports.push(...await getStyleImports(style, file))
  }
  return imports.filter((name) => name.startsWith('@/features/') ||
    name.startsWith('@/assets/styles/features/'))
}

async function validateModuleImports(roots) {
  const files = new Map()
  for (const [source, destination, module] of roots) {
    for (const file of listFiles(source)) {
      files.set(join(destination, relative(source, file)), { file, module })
    }
  }

  const extensions = ['.ts', '.tsx', '.js', '.jsx', '.d.ts']
  const missing = new Map()
  for (const { file, module } of files.values()) {
    for (const specifier of await getModuleImports(file)) {
      const target = join(assembled, specifier.slice(2))
      const candidates = [
        target,
        ...extensions.map((extension) => target + extension),
        ...extensions.map((extension) => join(target, 'index' + extension)),
      ]
      if (!candidates.some((candidate) => files.has(candidate))) {
        const key = module + ': ' + specifier
        if (!missing.has(key)) {
          missing.set(key, module + ' imports missing desktop source ' + specifier +
            ' (' + relative(modules, file).split(sep).join('/') + ')')
        }
      }
    }
  }

  if (missing.size > 0) {
    throw new Error('Missing Next module dependencies:\n' + [...missing.values()].join('\n'))
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await assembleDesktop()
}
