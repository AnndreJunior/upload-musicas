import path from 'node:path'
import { createReadStream } from 'node:fs'
import { fileExists } from './file.js'

const PUBLIC_DIR = path.join(process.cwd(), 'public')

const mimeLookup = {
  '.js': 'application/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
}

/**
 * Carrega arquivos estáticos armazenados em `public`, como arquivos html, css, js...
 *
 * @param {import('http').IncomingMessage} req - objeto da requisição
 * @param {import('http').ServerResponse} res - objeto de resposta do servidor
 * @returns {Promise<boolean>} `true` se os arquivos estáticos foram encontrados, caso contrário `false`
 */
export default async function loadStaticFiles(req, res) {
  if (req.method === 'GET') {
    const fileUrl = req.url === '/' ? 'index.html' : req.url

    const filePath = path.join(PUBLIC_DIR, fileUrl)
    const fileExt = path.extname(fileUrl)
    const mimeType = mimeLookup[fileExt]

    if (!mimeType || !Object.hasOwn(mimeLookup, fileExt)) {
      return false
    }

    if (!(await fileExists(filePath))) {
      return false
    }

    res.writeHead(200, { 'Content-Type': mimeType })
    createReadStream(filePath).pipe(res)
    return true
  }
}
