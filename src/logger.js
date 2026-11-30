/**
 * Emite um registro de log estruturado com data e hora ISO 8601 no momento da chamada.
 *
 * @param {string} message - Descrição principal do evento.
 * @param {'info' | 'warn' | 'error'} level - Severidade do log.
 * @param {Record<string, unknown>} [args] - Campos extras opcionais incluídos no registro.
 */
export function logMessage(message, level, args) {
  const payload = {
    message,
    level,
    timestamp: new Date().toISOString(),
    ...(args ?? {}),
  }

  if (level === 'error') {
    console.error(payload)
    return
  }

  if (level === 'warn') {
    console.warn(payload)
    return
  }

  console.log(payload)
}

/**
 * Registra um log informativo (`level: 'info'`).
 *
 * @param {string} message - Descrição do evento.
 * @param {Record<string, unknown>} [args] - Campos extras opcionais incluídos no registro.
 */
export function logInfo(message, args) {
  logMessage(message, 'info', args)
}

/**
 * Registra um log de aviso (`level: 'warn'`).
 *
 * @param {string} message - Descrição do aviso.
 * @param {Record<string, unknown>} [args] - Campos extras opcionais incluídos no registro.
 */
export function logWarn(message, args) {
  logMessage(message, 'warn', args)
}

/**
 * Registra um log de erro (`level: 'error'`), extraindo mensagem e stack quando
 * `error` for uma instância de `Error`.
 *
 * @param {string} message - Descrição do erro ocorrido.
 * @param {unknown} error - Erro capturado ou detalhe da falha.
 * @param {Record<string, unknown>} [args] - Campos extras opcionais incluídos no registro.
 */
export function logError(message, error, args) {
  const details =
    error instanceof Error ? { error: error.message, stack: error.stack } : { error }

  logMessage(message, 'error', { ...details, ...(args ?? {}) })
}

/**
 * Objeto com os métodos de log para uso via importação padrão.
 */
const logger = {
  logInfo,
  logWarn,
  logError,
}

export default logger
