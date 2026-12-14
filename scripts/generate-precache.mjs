/* global console */
import fs from 'node:fs'
import path from 'node:path'

const assetsDirectory = 'dist/assets'

const assets = fs
  .readdirSync(assetsDirectory)
  .filter((file) => {
    return fs.statSync(path.join(assetsDirectory, file)).isFile()
  })
  .map((file) => `/assets/${file}`)

const swPath = 'dist/sw.js'

let swContent = fs.readFileSync(swPath, 'utf8')

swContent = swContent.replace(
  /const BUILD_ASSETS = \[\];?/,
  `const BUILD_ASSETS = ${JSON.stringify(assets)};`
)

swContent = swContent.replace('finpers-precache-dev', `finpers-precache-${Date.now()}`)

fs.writeFileSync(swPath, swContent)

console.log('Precaching generado correctamente')
console.log(assets)
