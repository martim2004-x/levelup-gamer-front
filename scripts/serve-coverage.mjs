// servidor estatico de cobertura
// uso: npm run coverage:open
//      npm run coverage:serve
//      node scripts/serve-coverage.mjs
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = resolve(fileURLToPath(new URL('../coverage', import.meta.url)))
const indice = join(raiz, 'index.html')

if (!existsSync(indice)) {
  console.error('No se encontró coverage/index.html. Ejecuta primero: npm run coverage')
  process.exit(1)
}

const argumentos = process.argv.slice(2)
const posicionPuerto = argumentos.indexOf('--port')
const puerto = Number(posicionPuerto >= 0 ? argumentos[posicionPuerto + 1] : process.env.PORT || 4173)
const abrirNavegador = !argumentos.includes('--no-open')

const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.map': 'application/json; charset=utf-8',
}

function abrir(url) {
  if (process.platform === 'win32') {
    const proceso = spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' })
    proceso.on('error', () => {})
    proceso.unref()
    return
  }
  const comando = process.platform === 'darwin' ? 'open' : 'xdg-open'
  const proceso = spawn(comando, [url], { detached: true, stdio: 'ignore' })
  proceso.on('error', () => {})
  proceso.unref()
}

const servidor = createServer((solicitud, respuesta) => {
  let rutaArchivo
  try {
    const rutaUrl = decodeURIComponent((solicitud.url || '/').split('?')[0])
    rutaArchivo = resolve(join(raiz, rutaUrl === '/' ? 'index.html' : rutaUrl))
  } catch {
    respuesta.writeHead(400).end('Solicitud inválida')
    return
  }

  // evita salir de coverage/
  if (rutaArchivo !== raiz && !rutaArchivo.startsWith(raiz + sep)) {
    respuesta.writeHead(403).end('Acceso denegado')
    return
  }

  try {
    if (statSync(rutaArchivo).isDirectory()) rutaArchivo = join(rutaArchivo, 'index.html')
    if (!existsSync(rutaArchivo)) {
      respuesta.writeHead(404).end('No encontrado')
      return
    }
  } catch {
    respuesta.writeHead(404).end('No encontrado')
    return
  }

  respuesta.writeHead(200, {
    'Content-Type': tipos[extname(rutaArchivo).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  })
  createReadStream(rutaArchivo).pipe(respuesta)
})

servidor.listen(puerto, () => {
  const url = `http://localhost:${puerto}/`
  console.log(`Informe de cobertura disponible en: ${url}`)
  console.log('Presiona Ctrl+C para detener el servidor.')
  if (abrirNavegador) abrir(url)
})
