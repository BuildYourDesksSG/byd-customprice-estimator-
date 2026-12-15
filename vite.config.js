import { readFileSync } from 'node:fs'
import { URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// Keep these small originals in the app bundle because standalone requests
// for them failed on the quote domain. Read from the same files on each build.
function inlineEstimatorImages() {
  const paths = [
    'images/swatches/mdf-amber-cherry.jpg',
    'images/swatches/mdf-carbon-black.jpg',
    'images/accessories/sliding-socket.jpg',
    'images/accessories/riser-small.jpg',
    'images/accessories/warranty.png',
  ]
  const images = paths.map(path => {
    const data = readFileSync(new URL('./public/' + path, import.meta.url))
    const mime = path.endsWith('.png') ? 'image/png' : 'image/jpeg'
    return [path, 'data:' + mime + ';base64,' + data.toString('base64')]
  })
  return {
    name: 'inline-estimator-images',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('/src/') || !/\.jsx?$/.test(id)) return
      let result = code
      for (const [path, uri] of images) result = result.replaceAll(path, uri)
      if (result !== code) return { code: result, map: null }
    },
  }
}

// base: './' makes built asset links relative, so the app works whether it's
// served from a domain root (Cloudflare / custom domain) or a GitHub Pages
// project subpath like /byd-price-estimatorz/.
export default defineConfig({
  base: './',
  plugins: [inlineEstimatorImages(), react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    globals: true,
  },
})
