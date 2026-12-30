import { fileURLToPath, URL } from 'node:url'
import { copyFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'

import { defineConfig, loadEnv, type UserConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

import { createWebclientEntryProxyPlugin } from './vite.webclientEntryProxy'
import { assembleDesktop, getAssembledPath, getDesktopSourceRoots, writeDesktopStyles } from './assemble.mjs'

const DEFAULT_WEBCLIENT_BACKEND_PATH = '/'

/**
 * `VITE_API_PATH` already means "host-root path of the legacy webclient"
 * (see env.d.ts) and build.sh sets it for prod builds. Reuse it here so the
 * dev-server proxy can point at a differently-pathed backend (e.g. a remote
 * stand under its own subdirectory) via a single `.env.development.local`
 * variable, instead of being hardcoded. Falls back to the document root
 * (`/`) when unset, since most local stands aren't served from a subpath.
 */
function resolveWebclientBackendPath(env: Record<string, string>): string {
  const configured = process.env.VITE_API_PATH || env.VITE_API_PATH

  if (!configured) {
    return DEFAULT_WEBCLIENT_BACKEND_PATH
  }

  return configured.replace(/\/$/, '') || '/'
}

function getWebclientBackendTarget(env: Record<string, string>): string {
  const origin =
    env.VITE_WEBCLIENT_BACKEND_ORIGIN ||
    env.VITE_OAUTH_BACKEND_ORIGIN ||
    'http://localhost:8081'
  const path = resolveWebclientBackendPath(env)
  // path is '/' when the webclient lives at the origin's document root; appending
  // another '/' (as for a subpath like '/aurora-corporate-8') would turn it into
  // '//', which `new URL()` rejects as invalid.
  const pathWithTrailingSlash = path.endsWith('/') ? path : `${path}/`

  return new URL(pathWithTrailingSlash, origin).toString().replace(/\/$/, '')
}

// https://vite.dev/config/
export default defineConfig(async ({ mode }): Promise<UserConfig> => {
  const sourceRoots = getDesktopSourceRoots()
  const assembledRoot = fileURLToPath(new URL('./src', import.meta.url))
  await assembleDesktop(sourceRoots)
  const env = loadEnv(mode, process.cwd(), '')
  const webclientBackendTarget = getWebclientBackendTarget(env)
  const webclientBackendPath = resolveWebclientBackendPath(env)

  // Prefer shell-provided value from build.sh; fall back to .env, then the
  // same default the dev-server proxy target uses (`webclientBackendPath`).
  // Client code (getLegacyAppBaseUrl) reads this baked-in value to build
  // backend-facing display URLs (e.g. Mobile Apps' "Server" field), so it
  // must resolve to the same path the proxy actually targets, or those URLs
  // silently diverge from it while API calls (which go through the proxy,
  // not this constant) keep working.
  const apiPath = process.env.VITE_API_PATH || env.VITE_API_PATH || webclientBackendPath

  return {
    base: './',
    define: {
      'import.meta.env.VITE_API_PATH': JSON.stringify(apiPath),
    },
    plugins: [
      {
        name: 'aurora-desktop-sources',
        configureServer(server) {
          server.watcher.add(sourceRoots.map(([source]) => source))
          server.watcher.on('all', (event, path) => {
            const target = getAssembledPath(sourceRoots, path)
            if (!target) {
              return
            }
            if (event === 'add' || event === 'change') {
              mkdirSync(dirname(target), { recursive: true })
              copyFileSync(path, target)
            } else if (event === 'unlink') {
              rmSync(target, { force: true })
            }
            if ((event === 'add' || event === 'unlink') && path.endsWith('.less') &&
              dirname(target) === join(assembledRoot, 'modules')) {
              writeDesktopStyles()
            }
          })
        },
      },
      createWebclientEntryProxyPlugin(webclientBackendTarget),
      vue(),
      vueJsx(),
      vueDevTools(),
    ],
    resolve: {
      alias: {
        '@': assembledRoot,
        // Summernote requires jQuery 3.x UMD build; avoid Vite resolving to jQuery 4 module entry.
        jquery: 'jquery/dist/jquery.js',
      },
    },
    // Legacy normalize.css uses IE star hacks (*display, *zoom); strip them during minify.
    css: {
      lightningcss: {
        errorRecovery: true,
      },
    },
    server: {
      host: '0.0.0.0',
      proxy: {
        '/adminpanel/': {
          target: webclientBackendTarget,
          changeOrigin: true,
          secure: false,
          cookiePathRewrite: {
            [`${webclientBackendPath}/`]: '/',
            [webclientBackendPath]: '/',
          },
        },
        '/backend': {
          target: webclientBackendTarget,
          changeOrigin: true,
          // Local dev backends (e.g. corp.de) commonly serve a self-signed cert.
          secure: false,
          rewrite: (path) => path.replace(/^\/backend/, '/?/Api/'),
          cookiePathRewrite: {
            [`${webclientBackendPath}/`]: '/',
            [webclientBackendPath]: '/',
          },
        },
        '/static': {
          target: webclientBackendTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
