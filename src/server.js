import http from 'node:http'
import logger from './logger.js'

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/plain' })
  res.end('Hello World!')
})

server.listen(3000, () => logger.logInfo('Server running'))
