import { existsSync, readFileSync } from 'fs'
import { createRequire } from 'node:module'
import path from 'path'
import { Transform } from 'stream'
import { cacheFiles } from './cacheFiles.mjs'
import { dest, src } from 'gulp'
import * as gulpConfig from '../../gulp.config.mjs'

/**
 * The optimizers the images task can use, both optional peer dependencies resolved from the project being built:
 * sharp for JPEG and PNG, svgo for SVG. Either can be left out; an image with no optimizer for its type is copied as
 * it is. They replace gulp-imagemin, whose plugins download binaries through long-unmaintained packages.
 * @typedef {Object} module:partials~ImageOptimizers
 * @property {(Function|null)} sharp - The sharp factory, or null when it isn't installed.
 * @property {({optimize: Function}|null)} svgo - svgo, or null when it isn't installed.
 */

/**
 * Load an optional package from the project being built, or null when it isn't installed.
 * @private
 * @param {string} name
 * @param {string} projectPath
 * @returns {*}
 */
const optionalPeer = (name, projectPath) => {
  try {
    return createRequire(path.join(projectPath, 'package.json'))(name)
  } catch (error) {
    if (error.code === 'MODULE_NOT_FOUND' && error.message.includes(`'${name}'`)) {
      return null
    }
    throw error
  }
}

/**
 * Load the image optimizers the project has installed (sharp and svgo, both optional peer dependencies).
 * @memberOf module:partials
 * @param {string} [projectPath=process.cwd()] - The project directory to resolve them from.
 * @returns {module:partials~ImageOptimizers}
 */
export const loadImageOptimizers = (projectPath = process.cwd()) => ({
  sharp: optionalPeer('sharp', projectPath),
  svgo: optionalPeer('svgo', projectPath)
})

/**
 * Find an installed package the way Node does, from a directory up through each node_modules folder. Reads the
 * package.json directly, so it works whatever the package exports.
 * @private
 * @param {string} name
 * @param {string} fromDirectory
 * @returns {(string|undefined)} Its version.
 */
const findVersion = (name, fromDirectory) => {
  for (let directory = path.resolve(fromDirectory); ; directory = path.dirname(directory)) {
    const file = path.join(directory, 'node_modules', name, 'package.json')
    if (existsSync(file)) {
      return JSON.parse(readFileSync(file, 'utf8')).version
    }
    if (directory === path.dirname(directory)) {
      return undefined
    }
  }
}

/**
 * The installed versions of the optimizers, so the image cache stops using results made by older versions after an
 * upgrade (see images.cacheDir).
 * @memberOf module:partials
 * @param {string} [projectPath=process.cwd()] - The project directory they are installed in.
 * @returns {Object<string, string>} Each optimizer's version by name; one that isn't installed is left out.
 */
export const imageOptimizerVersions = (projectPath = process.cwd()) => Object.fromEntries(
  ['sharp', 'svgo'].map(name => [name, findVersion(name, projectPath)]).filter(([, version]) => version)
)

// mozjpeg's own default quality, which sharp's mozjpeg mode starts from too
const defaultJpegQuality = 75

/**
 * Optimize one image's contents by its file extension: JPEG with sharp's mozjpeg encoder at the given quality, PNG
 * losslessly at sharp's highest compression, SVG with svgo (multipass). Other types, and types whose optimizer isn't
 * installed, come back unchanged, and so does any result that isn't smaller than what went in. sharp leaves out the
 * metadata (EXIF, including any GPS position), turning the image upright first so it still shows the right way up.
 * @memberOf module:partials
 * @param {Buffer} contents
 * @param {string} extension - With or without the dot, any case: '.jpg', 'png'.
 * @param {Object} [options]
 * @param {module:partials~ImageOptimizers} [options.optimizers=loadImageOptimizers()]
 * @param {(number|false)} [options.jpegQuality=false] - 0 to 100; false for the default (75).
 * @returns {Promise<Buffer>}
 */
export const optimizeImage = async (contents, extension, { optimizers = loadImageOptimizers(), jpegQuality = false } = {}) => {
  const { sharp, svgo } = optimizers
  const type = extension.toLowerCase().replace(/^\./, '')
  let optimized = null
  if (sharp && (type === 'jpg' || type === 'jpeg')) {
    optimized = await sharp(contents).rotate().jpeg({ quality: jpegQuality || defaultJpegQuality, mozjpeg: true }).toBuffer()
  } else if (sharp && type === 'png') {
    optimized = await sharp(contents).rotate().png({ compressionLevel: 9, effort: 10 }).toBuffer()
  } else if (svgo && type === 'svg') {
    optimized = Buffer.from(svgo.optimize(contents.toString('utf8'), { multipass: true }).data)
  }
  return optimized && optimized.length < contents.length ? optimized : contents
}

/**
 * A gulp plugin (object-mode transform) that runs {@link optimizeImage} on each file passing through.
 * @memberOf module:partials
 * @param {Object} [options] - As for {@link optimizeImage}.
 * @returns {stream.Transform}
 */
export const optimizeImages = (options = {}) => new Transform({
  objectMode: true,
  transform (file, encoding, callback) {
    if (!file.isBuffer()) {
      callback(null, file)
      return
    }
    optimizeImage(file.contents, path.extname(file.path), options)
      .then(contents => {
        file.contents = contents
        callback(null, file)
      })
      .catch(error => callback(new Error(`Could not optimize ${file.relative}: ${error.message}`)))
  }
})

/**
 * Move images into the browser directory, optimizing them with sharp and svgo when the project has them installed
 * (see {@link optimizeImage}); without either, they are copied as they are.
 * @memberOf module:partials
 * @param {string|array} [imageSrc=src/images/pattern]
 * @param {string} [imageDest=dest/image/folder]
 * @param {module:partials~ImageOptimizers} [optimizers=loadImageOptimizers()]
 * @return {stream.Stream}
 */
export const imagesFor = (imageSrc = gulpConfig.get('images.from'), imageDest = gulpConfig.get('images.to'), optimizers = loadImageOptimizers()) => {
  // Gulp 5 reads files as utf8 text unless told otherwise, which corrupts binary images.
  const images = src(imageSrc, { encoding: false })
  if (!optimizers.sharp && !optimizers.svgo) {
    return images.pipe(dest(imageDest))
  }
  const jpegQuality = gulpConfig.get('images.jpegQuality')
  return images
    .pipe(
      // Only images not optimized before go through the optimizers; the rest come from the cache
      cacheFiles(
        optimizeImages({ optimizers, jpegQuality }),
        {
          directory: gulpConfig.get('images.cacheDir'),
          // Each quality gets results of its own
          name: jpegQuality ? `jpeg-quality-${jpegQuality}` : 'default',
          // A new optimizer version, or a different set of them, makes new results
          fingerprint: JSON.stringify({ optimizers: Object.keys(optimizers).filter(name => optimizers[name]), versions: imageOptimizerVersions() })
        }
      )
    )
    .pipe(dest(imageDest))
}
