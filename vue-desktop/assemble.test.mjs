import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getStyleImports } from './assemble.mjs'

test('ignores commented Less imports and reports active imports', async () => {
  const imports = await getStyleImports(`
    // @import "@/assets/styles/features/missing/line.less";
    /* @import "@/assets/styles/features/missing/block.less"; */
    @import (reference) "@/assets/styles/features/files/theme.less"; // @import "ignored.less";
    @import (optional) "@/assets/styles/features/missing/optional.less";
    @import url("https://example.test/stylesheet.css");
  `, 'module.less')

  assert.deepEqual(imports, [
    '@/assets/styles/features/files/theme.less',
    'https://example.test/stylesheet.css',
  ])
})
