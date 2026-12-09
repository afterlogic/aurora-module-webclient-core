import http from 'node:http'
import https from 'node:https'
import { URL } from 'node:url'

import type { Plugin, ViteDevServer } from 'vite'

const LEGACY_ENTRY_ROUTE =
  /^\/?\?\/?(download-file|upload|file-cache|mail-attachment|mail-attachments-cookieless|transfer-mail|calendar-download|oauth|editor|assetlinks)(?:\/|=|$|\?|&)/i
/** Public list links stay on the Vite SPA; only downloads go to PHP. */
const FILES_PUB_LIST_ROUTE = /^\/?\?\/?files-pub\/[^/?#]+\/list(?:\/|$|\?)/i
const FILES_PUB_DOWNLOAD_ROUTE =
  /^\/?\?\/?files-pub\/[^/?#]+(?:\/?$|\/download(?:\/|$|\?))/i
/** Public calendar view is handled by the Vue SPA (`appEntry`), not PHP. */
const CALENDAR_PUB_ROUTE = /^\/?\?calendar-pub=/i

function shouldProxyLegacyEntry(url: string): boolean {
  if (CALENDAR_PUB_ROUTE.test(url) || FILES_PUB_LIST_ROUTE.test(url)) {
    return false
  }

  if (LEGACY_ENTRY_ROUTE.test(url)) {
    return true
  }

  return FILES_PUB_DOWNLOAD_ROUTE.test(url)
}

function proxyLegacyEntryRequest(
  req: http.IncomingMessage,
  res: http.ServerResponse,
  backendBase: URL,
  logger: ViteDevServer['config']['logger'],
): void {
  const incomingUrl = req.url ?? '/'
  const targetPath = `${backendBase.pathname.replace(/\/$/, '')}${incomingUrl}`
  const transport = backendBase.protocol === 'https:' ? https : http

  const headers = { ...req.headers, host: backendBase.host }

  const proxyReq = transport.request(
    {
      hostname: backendBase.hostname,
      port: backendBase.port,
      path: targetPath,
      method: req.method,
      headers,
    },
    (proxyRes) => {
      const responseHeaders = { ...proxyRes.headers }

      // Rewrite Set-Cookie Path so the session works on the Vite dev origin.
      const setCookie = responseHeaders['set-cookie']
      if (setCookie !== undefined) {
        const backendPath = backendBase.pathname.replace(/\/$/, '')
        responseHeaders['set-cookie'] = setCookie.map((cookie) =>
          cookie
            .replace(`Path=${backendPath}/`, 'Path=/')
            .replace(`Path=${backendPath}`, 'Path=/'),
        )
      }

      res.writeHead(proxyRes.statusCode ?? 502, responseHeaders)
      proxyRes.pipe(res)
    },
  )

  proxyReq.on('error', (error) => {
    logger.error(`webclient entry proxy error: ${error.message}`)
    if (!res.headersSent) {
      res.statusCode = 502
      res.end('Bad Gateway')
    }
  })

  req.pipe(proxyReq)
}

export function createWebclientEntryProxyPlugin(backendTarget: string): Plugin {
  const backendBase = new URL(backendTarget.endsWith('/') ? backendTarget : `${backendTarget}/`)

  return {
    name: 'webclient-entry-proxy',
    configureServer: {
      order: 'pre',
      handler(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url ?? ''

          if (!shouldProxyLegacyEntry(url)) {
            next()
            return
          }

          proxyLegacyEntryRequest(req, res, backendBase, server.config.logger)
        })
      },
    },
  }
}
