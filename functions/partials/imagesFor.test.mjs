import fs from 'fs'
import * as setUp from '../test-helpers/setUp.mjs'
import os from 'os'
import path from 'path'
import sharp from 'sharp'
import zlib from 'zlib'
import { imageOptimizerVersions, imagesFor, loadImageOptimizers, optimizeImage } from './imagesFor.mjs'

setUp.setDefaults('test-images-for')
const gulpConfig = setUp.gulpConfig

const imageContents = '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n' +
  '<!-- Created with Inkscape (http://www.inkscape.org/) -->\n' +
  '\n' +
  '<svg\n' +
  '   xmlns:dc="http://purl.org/dc/elements/1.1/"\n' +
  '   xmlns:cc="http://creativecommons.org/ns#"\n' +
  '   xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"\n' +
  '   xmlns:svg="http://www.w3.org/2000/svg"\n' +
  '   xmlns="http://www.w3.org/2000/svg"\n' +
  '   xmlns:xlink="http://www.w3.org/1999/xlink"\n' +
  '   xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd"\n' +
  '   xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"\n' +
  '   id="svg2"\n' +
  '   version="1.1"\n' +
  '   inkscape:version="0.91 r13725"\n' +
  '   width="600"\n' +
  '   height="600"\n' +
  '   viewBox="0 0 600 600"\n' +
  '   sodipodi:docname="logo.svg">\n' +
  '  <metadata\n' +
  '     id="metadata8">\n' +
  '    <rdf:RDF>\n' +
  '      <cc:Work\n' +
  '         rdf:about="">\n' +
  '        <dc:format>image/svg+xml</dc:format>\n' +
  '        <dc:type\n' +
  '           rdf:resource="http://purl.org/dc/dcmitype/StillImage" />\n' +
  '        <dc:title></dc:title>\n' +
  '      </cc:Work>\n' +
  '    </rdf:RDF>\n' +
  '  </metadata>\n' +
  '  <defs\n' +
  '     id="defs6" />\n' +
  '  <sodipodi:namedview\n' +
  '     pagecolor="#ffffff"\n' +
  '     bordercolor="#666666"\n' +
  '     borderopacity="1"\n' +
  '     objecttolerance="10"\n' +
  '     gridtolerance="10"\n' +
  '     guidetolerance="10"\n' +
  '     inkscape:pageopacity="0"\n' +
  '     inkscape:pageshadow="2"\n' +
  '     inkscape:window-width="1280"\n' +
  '     inkscape:window-height="737"\n' +
  '     id="namedview4"\n' +
  '     showgrid="false"\n' +
  '     inkscape:zoom="0.39333333"\n' +
  '     inkscape:cx="300"\n' +
  '     inkscape:cy="300"\n' +
  '     inkscape:window-x="-8"\n' +
  '     inkscape:window-y="-8"\n' +
  '     inkscape:window-maximized="1"\n' +
  '     inkscape:current-layer="svg2" />\n' +
  '  <image\n' +
  '     width="600"\n' +
  '     height="600"\n' +
  '     preserveAspectRatio="none"\n' +
  '     xlink:href="data:image/png;base64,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\n' +
  'TkSuQmCC\n' +
  '"\n' +
  '     id="image10"\n' +
  '     x="0"\n' +
  '     y="0" />\n' +
  '  <path\n' +
  '     style="fill:#000000"\n' +
  '     d="M 19.039097,494.38241 C 2.0018627,482.75861 -2.8301068,468.02182 5.0071177,451.587 8.2776829,444.72855 15.162733,436.35919 20.307229,432.98839 c 8.904129,-5.83422 9.948263,-5.67522 21.727331,3.30915 28.014638,21.3678 44.091105,18.882 51.54879,-7.97059 C 99.533959,406.9008 98.83533,123.18555 92.8125,115.28305 90.196335,111.85041 81.496733,108.63382 73.125,108.00381 58.734191,106.92084 58.077731,106.30388 56.961131,92.8125 L 55.797259,78.75 l 163.053411,0 163.05342,0 2.57381,11.71845 c 2.93006,13.34047 -1.71086,18.13302 -17.64754,18.22413 C 347.54041,108.80285 345,115.82292 345,169.01786 l 0,48.48214 67.5,0 67.5,0 0,-48.1688 c 0,-41.90267 -0.89209,-48.97614 -6.85778,-54.37499 C 469.37044,111.54279 462.75847,108.75 458.44894,108.75 443.44309,108.75 438.75,104.6341 438.75,91.473791 l 0,-12.723791 80.85139,0 80.85135,0 -1.16385,14.0625 c -1.13201,13.67745 -1.60515,14.09431 -17.27948,15.22432 -13.44982,0.96964 -16.73767,2.79799 -19.87627,11.0531 -5.80185,15.26002 -2.83763,249.42009 3.25016,256.74719 2.61705,3.14985 11.47643,6.80123 19.6875,8.11425 14.52533,2.32268 14.9292,2.79386 14.9292,17.41755 l 0,15.03026 -79.6875,-1.01208 -79.6875,-1.01209 -1.1367,-13.60684 c -1.13565,-13.59401 -1.11975,-13.60939 16.875,-16.30515 9.90645,-1.4841 19.25149,-4.64227 20.76679,-7.01816 1.5153,-2.37593 2.78092,-30.05423 2.8125,-61.50735 L 480,258.75 l -67.59289,0 -67.5929,0 1.0304,60.9375 1.03039,60.9375 19.6875,3.3399 c 20.4921,3.4764 22.16576,5.78036 17.32391,23.8476 -2.25337,8.40847 -2.53065,8.4375 -80.57378,8.4375 l -78.31263,0 0,-14.95567 c 0,-14.53673 0.41823,-15.02258 14.9292,-17.34297 8.21107,-1.31302 17.07044,-4.96657 19.6875,-8.11909 3.63727,-4.38139 4.7583,-35.56081 4.7583,-132.34294 0,-69.63615 -1.23091,-127.84279 -2.73535,-129.3481 -9.73748,-9.7431 -68.9232,-8.34789 -79.15408,1.86593 -3.08612,3.08097 -4.99292,46.77065 -6.52417,149.48557 -1.45514,97.60931 -3.64592,149.67975 -6.6905,159.01994 -13.55129,41.57292 -61.40288,74.9124 -111.000242,77.33685 -22.754302,1.11229 -28.166407,0.0821 -39.231561,-7.46711 z"\n' +
  '     id="path3338"\n' +
  '     inkscape:connector-curvature="0" />\n' +
  '</svg>\n'

// Build a small but real PNG so the test exercises binary data (a text-only SVG hid Gulp 5's utf8 corruption of images).
const crc32 = buffer => {
  let crc = 0xffffffff
  for (const byte of buffer) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1))
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}
const pngChunk = (type, data) => {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}
const makePng = (size = 32) => {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header.set([8, 2, 0, 0, 0], 8) // 8-bit RGB
  const rows = Buffer.alloc((size * 3 + 1) * size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size * 3; x++) {
      rows[y * (size * 3 + 1) + 1 + x] = (x * 37 + y * 91) % 256 // bytes above 0x7f exercise utf8 corruption
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', zlib.deflateSync(rows)),
    pngChunk('IEND', Buffer.alloc(0))
  ])
}

// A JPEG at quality 100 with EXIF orientation and a GPS position, encoded by sharp from a generated image
const makeJpeg = (size = 64) => {
  const pixels = Buffer.alloc(size * size * 3)
  for (let i = 0; i < pixels.length; i++) {
    pixels[i] = (i * 37 + Math.floor(i / (size * 3)) * 91) % 256
  }
  return sharp(pixels, { raw: { width: size, height: size, channels: 3 } })
    .withExif({ IFD0: { Orientation: '6' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '43/1 39/1 0/1' } })
    .jpeg({ quality: 100 })
    .toBuffer()
}

// Run imagesFor over one file and resolve with the written output
const optimize = (file, to, optimizers) => new Promise((resolve, reject) => {
  imagesFor(file, to, optimizers)
    .on('finish', () => resolve(fs.readFileSync(`${to}/${path.basename(file)}`)))
    .on('error', reject)
})

const none = { sharp: null, svgo: null }

// A fresh temp directory each test, which is also an empty image cache (see setUp's images.cacheDir)
beforeEach(() => setUp.beforeEach())

afterEach(setUp.afterEach)

describe('imagesFor', () => {
  test('optimizes an SVG with svgo and moves it', async () => {
    const imagesFile = `${gulpConfig.get('srcPath')}/imageToCopy.svg`
    fs.writeFileSync(imagesFile, imageContents)
    const moved = (await optimize(imagesFile, gulpConfig.get('browser.to'))).toString()
    expect(moved.length).toBeLessThan(imageContents.length)
    expect(moved.startsWith('<svg')).toBe(true)
    // Editor metadata goes, the drawing stays
    expect(moved).not.toMatch(/inkscape|sodipodi|<metadata/)
    expect(moved).toMatch(/<path [^>]*d="M19\.04 494\.382/)
  })

  test('keeps binary images intact - Gulp 5 would otherwise decode them as utf8 text and corrupt or drop them', async () => {
    const pngFile = `${gulpConfig.get('srcPath')}/binary.png`
    const original = makePng()
    fs.writeFileSync(pngFile, original)
    const optimized = await optimize(pngFile, gulpConfig.get('browser.to'))
    // Still a real PNG of the same size, and never bigger than what went in
    expect(optimized.subarray(0, 8).equals(original.subarray(0, 8))).toBe(true)
    expect(await sharp(optimized).metadata()).toMatchObject({ format: 'png', width: 32, height: 32 })
    expect(optimized.length).toBeLessThanOrEqual(original.length)
  })

  test('without sharp or svgo, copies the images as they are', async () => {
    const pngFile = `${gulpConfig.get('srcPath')}/copied.png`
    const svgFile = `${gulpConfig.get('srcPath')}/copied.svg`
    fs.writeFileSync(pngFile, makePng())
    fs.writeFileSync(svgFile, imageContents)
    const browserPath = gulpConfig.get('browser.to')
    expect((await optimize(pngFile, browserPath, none)).equals(makePng())).toBe(true)
    expect((await optimize(svgFile, browserPath, none)).toString()).toEqual(imageContents)
    expect(fs.existsSync(gulpConfig.get('images.cacheDir'))).toBe(false)
  })
})

describe('optimizeImage', () => {
  test('a JPEG goes upright, loses its metadata (GPS included) and gets smaller', async () => {
    const original = await makeJpeg()
    const optimized = await optimizeImage(original, '.JPG')
    expect(optimized.length).toBeLessThan(original.length)
    const metadata = await sharp(optimized).metadata()
    expect(metadata).toMatchObject({ format: 'jpeg', width: 64, height: 64 })
    expect(metadata.exif).toBeUndefined()
    expect(metadata.orientation).toBeUndefined()
  })

  test('other types, and types without their optimizer, come back unchanged', async () => {
    const gif = Buffer.from('GIF89a not really')
    expect(await optimizeImage(gif, 'gif')).toBe(gif)
    const png = makePng()
    expect(await optimizeImage(png, 'png', { optimizers: { sharp: null, svgo: loadImageOptimizers().svgo } })).toBe(png)
    const svg = Buffer.from(imageContents)
    expect(await optimizeImage(svg, 'svg', { optimizers: { sharp: loadImageOptimizers().sharp, svgo: null } })).toBe(svg)
  })

  test('keeps the original when the result isn\'t smaller', async () => {
    const tiny = Buffer.from('<svg/>')
    expect(await optimizeImage(tiny, 'svg')).toBe(tiny)
  })
})

describe('images.cacheDir', () => {
  test('a second run takes the optimized image from the cache in images.cacheDir', async () => {
    const imagesFile = `${gulpConfig.get('srcPath')}/cached.svg`
    fs.writeFileSync(imagesFile, imageContents)
    const browserPath = gulpConfig.get('browser.to')
    const first = (await optimize(imagesFile, browserPath)).toString()
    expect(first.length).toBeLessThan(imageContents.length)
    const cacheDir = path.join(gulpConfig.get('images.cacheDir'), 'default')
    const entries = fs.readdirSync(cacheDir)
    expect(entries).toHaveLength(1)
    // Change the cached result: the second run can only produce this by reading the cache instead of svgo
    fs.writeFileSync(path.join(cacheDir, entries[0]), '<svg>from the cache</svg>')
    expect((await optimize(imagesFile, browserPath)).toString()).toEqual('<svg>from the cache</svg>')
  })

  test('the cache key includes the installed optimizers\' versions', () => {
    const versions = imageOptimizerVersions()
    expect(Object.keys(versions).sort()).toEqual(['sharp', 'svgo'])
    expect(versions.sharp).toMatch(/^\d+\.\d+\.\d+/)
  })

  test('no optimizers to find gives no versions', () => {
    expect(imageOptimizerVersions(os.tmpdir())).toEqual({})
  })
})

describe('images.jpegQuality', () => {
  test('compresses JPEGs to the configured quality, never reusing another quality\'s cached result', async () => {
    const jpegFile = `${gulpConfig.get('srcPath')}/photo.jpg`
    fs.writeFileSync(jpegFile, await makeJpeg())
    const browserPath = gulpConfig.get('browser.to')
    try {
      const atDefault = await optimize(jpegFile, `${browserPath}/default`)
      gulpConfig.set('images.jpegQuality', 95)
      const at95 = await optimize(jpegFile, `${browserPath}/q95`)
      // Both still JPEGs (start-of-image marker)
      expect(atDefault.subarray(0, 2).equals(Buffer.from([0xff, 0xd8]))).toBe(true)
      expect(at95.subarray(0, 2).equals(Buffer.from([0xff, 0xd8]))).toBe(true)
      // Same input, so a shared cache entry would make these identical: 95 keeps more detail than the default 75
      expect(at95.equals(atDefault)).toBe(false)
      expect(at95.length).toBeGreaterThan(atDefault.length)
    } finally {
      gulpConfig.set('images.jpegQuality', false)
    }
  }, 30000)
})

describe('loadImageOptimizers', () => {
  test('loads sharp and svgo from the project directory', () => {
    const { sharp: loadedSharp, svgo } = loadImageOptimizers()
    expect(typeof loadedSharp).toBe('function')
    expect(typeof svgo.optimize).toBe('function')
  })

  test('gives null for each one the project doesn\'t have', () => {
    const emptyProject = fs.mkdtempSync(`${os.tmpdir()}/no-optimizers-`)
    try {
      expect(loadImageOptimizers(emptyProject)).toEqual(none)
    } finally {
      fs.rmSync(emptyProject, { recursive: true })
    }
  })
})
