import fs from 'node:fs/promises'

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
