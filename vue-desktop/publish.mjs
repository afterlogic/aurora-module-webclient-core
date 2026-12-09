import { copyFileSync, cpSync, mkdirSync, readdirSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('./dist/', import.meta.url))
const target = fileURLToPath(new URL('../../../static/vue-desktop/', import.meta.url))
mkdirSync(target, { recursive: true })

// Keep previously published hashed assets available to clients with an open tab.
for (const name of readdirSync(dist)) {
  if (name !== 'index.html') {
    cpSync(join(dist, name), join(target, name), { recursive: true })
  }
}
const index = join(target, 'index.html')
const temporaryIndex = join(target, `index.${process.pid}.tmp`)
copyFileSync(join(dist, 'index.html'), temporaryIndex)
renameSync(temporaryIndex, index)
