import { cpSync, existsSync, lstatSync, readdirSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const project = dirname(fileURLToPath(import.meta.url))
const modules = resolve(project, '../..')
const assembled = join(project, 'src')

function getMissingModules() {
  const required = JSON.parse(readFileSync(join(project, 'required-modules.json'), 'utf8'))
  return required.filter((module) => !existsSync(join(modules, module, 'vue-desktop', 'features')))
}

export function getDesktopSourceRoots() {
  const roots = [[join(project, 'app'), assembled]]
  for (const module of readdirSync(modules).sort()) {
    const root = join(modules, module, 'vue-desktop')
    for (const [kind, destination] of [
      ['features', 'features'],
      ['styles', 'assets/styles/features'],
    ]) {
      const source = join(root, kind)
      if (existsSync(source)) {
        roots.push([source, join(assembled, destination)])
      }
    }
  }
  return roots
}

export function assembleDesktop(roots = getDesktopSourceRoots()) {
  const missing = getMissingModules()
  if (missing.length > 0) {
    throw new Error(`Missing desktop sources for Aurora modules: ${missing.join(', ')}`)
  }
  if (existsSync(assembled)) {
    if (lstatSync(assembled).isSymbolicLink() || realpathSync(assembled) !== join(realpathSync(project), 'src')) {
      throw new Error('Desktop build directory must be a local directory')
    }
    rmSync(assembled, { recursive: true })
  }
  for (const [source, destination] of roots) {
    cpSync(source, destination, { recursive: true, force: false, errorOnExist: true })
  }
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

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const missing = getMissingModules()
    if (missing.length > 0) {
      console.log(`Desktop build skipped; missing module sources: ${missing.join(', ')}`)
      process.exitCode = 1
    }
  } else {
    assembleDesktop()
  }
}
