import http from 'node:http'
import logger from './logger.js'
import json from './json.js'
import { directoryExists } from './file.js'
import { mkdir, unlink, rename } from 'node:fs/promises'
import { createWriteStream } from 'node:fs'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
import loadStaticFiles from './load-static-files.js'

const ALLOWED_EXTENSIONS = new Set(['.mp3', '.m4a'])

const UPLOAD_DIR = process.env.UPLOAD_DIR
if (!UPLOAD_DIR) {
  throw new Error('UPLOAD_DIR não foi definido.')
}

const server = http.createServer(async (req, res) => {
  try {
    const staticSent = await loadStaticFiles(req, res)
    if (staticSent) return

    if (req?.url === '/upload' && req?.method === 'POST') {
      if (!(await directoryExists(UPLOAD_DIR))) {
        throw new Error('Diretório de uploads não foi criado.')
      }

      const contentLength = Number(req.headers['content-length'])
      const fileNotSent =
        req.headers['content-length'] !== undefined &&
        (!Number.isFinite(contentLength) || contentLength <= 0)
      if (fileNotSent) {
        json(res, 400, { error: 'Arquivo não enviado.' })
        return
      }

      const filename = req.headers['x-filename']
      if (!filename || typeof filename !== 'string') {
        json(res, 400, {
          error: 'Header x-filename não foi definido.',
        })
        return
      }

      const fileExtension = path.extname(filename)
      if (!ALLOWED_EXTENSIONS.has(fileExtension)) {
        json(res, 400, {
          error: 'Arquivo não suportado.',
          allowedFiles: [...ALLOWED_EXTENSIONS].join(', '),
        })
        return
      }

      const tmpFileName = `${new Date().toISOString()}-${filename}`
      const tmpUploadDir = path.join(UPLOAD_DIR, tmpFileName)
      const safeFilename = path.basename(filename)
      const finalUploadDir = path.join(UPLOAD_DIR, safeFilename)

      const writeStream = createWriteStream(tmpUploadDir)
      try {
        await pipeline(req, writeStream)
        await rename(tmpUploadDir, finalUploadDir)

        json(res, 200, { ok: true })
      } catch (error) {
        await unlink(tmpUploadDir).catch(() => {})
        throw error
      }
      return
    }

    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
    res.end('Rota não encontrada')
  } catch (error) {
    logger.logError('Erro inesperado', error, { url: req?.url })
    json(res, 500, { error: 'Erro interno do servidor.' })
  }
})

server.listen(3000, async () => {
  if (!(await directoryExists(UPLOAD_DIR))) {
    await mkdir(UPLOAD_DIR, { recursive: true })
  }

  logger.logInfo('Server running')
})
