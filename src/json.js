/**
 * Envia uma resposta HTTP no formato JSON e encerra a requisição.
 *
 * @param {import('http').ServerResponse} res - Objeto de resposta HTTP do Node.js.
 * @param {number} status - Código de status HTTP (ex.: 200, 201, 400, 500).
 * @param {unknown} body - Dados serializáveis em JSON que serão enviados no corpo da resposta.
 * @returns {void}
 * @throws {TypeError} Se `body` contiver referências circulares ou tipos não suportados por `JSON.stringify`.
 */
function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body))
}

export default json
