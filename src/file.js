import { createWriteStream } from 'node:fs'
import fs, { rename, unlink } from 'node:fs/promises'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'

const UPLOAD_DIR = process.env.UPLOAD_DIR

/**
 * Verifica se um caminho existe e corresponde a um diretório.
 *
 * @param {string} dir - Caminho do diretório a ser verificado.
 * @returns {Promise<boolean>} `true` se o caminho existir e for um diretório, `false` se não existir (`ENOENT`).
 * @throws {Error} Propaga erros de sistema de arquivos diferentes de `ENOENT` (ex.: `EACCES`).
 */
export async function directoryExists(dir) {
  try {
    const info = await fs.stat(dir)
    return info.isDirectory()
  } catch (error) {
    if (error.code === 'ENOENT') {
      return false
    }
    throw error
  }
}

/**
 * Verifica se um arquivo existe.
 *
 * @param {string} dir - Caminho do arquivo a ser verificado.
 * @returns {Promise<boolean>} `true` se o caminho arquivo, `false` se não existir (`ENOENT`).
 * @throws {Error} Propaga erros de sistema de arquivos diferentes de `ENOENT` (ex.: `EACCES`).
 */
export async function fileExists(dir) {
  try {
    const info = await fs.stat(dir)
    return info.isFile()
  } catch (error) {
    if (error.code === 'ENOENT') {
      return false
    }
    throw error
  }
}

/**
 * Faz o upload de um stream legível para um arquivo temporário dentro de `UPLOAD_DIR`
 * e o move atomicamente para o destino final após a conclusão do fluxo.
 *
 * @param {string} filename - Nome do arquivo de destino (será sanitizado com `path.basename` para evitar path traversal).
 * @param {import('node:stream').Readable} stream - Stream de leitura contendo os dados do arquivo enviado.
 * @returns {Promise<void>} Resolve quando o arquivo é gravado e movido para o caminho final com sucesso.
 * @throws {Error} Lança erro se `UPLOAD_DIR` não estiver definido, se houver falha no `pipeline` de escrita ou no `rename`.
 */
export async function uploadStream(filename, stream) {
  if (!UPLOAD_DIR) {
    throw new Error('UPLOAD_DIR não foi definido.')
  }

  if (!(await directoryExists(UPLOAD_DIR))) {
    throw new Error('Diretório para uploads não foi criado.')
  }

  const tmpFileName = `${new Date().toISOString()}-${filename}`
  const tmpUploadDir = path.join(UPLOAD_DIR, tmpFileName)
  const safeFilename = path.basename(filename)
  const finalUploadDir = path.join(UPLOAD_DIR, safeFilename)

  const writeStream = createWriteStream(tmpUploadDir)

  try {
    await pipeline(stream, writeStream)
    await rename(tmpUploadDir, finalUploadDir)
  } catch (err) {
    await unlink(tmpFileName).catch(() => {})
    throw err
  }
}
