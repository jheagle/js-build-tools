import * as gulpConfig from '../../gulp.config.mjs'
import { src } from 'gulp'
import { chmod, realpath, rename, rm, stat, writeFile } from 'node:fs/promises'
import { neostandardLint } from './neostandardLint.mjs'
import { Transform } from 'node:stream'

/**
 * Replace a file's contents in one step: written beside it, then renamed over it. Writing straight to the file empties
 * it first, so something reading it at that moment (tests, a watcher, a build) would get nothing.
 * @param {string} path
 * @param {Buffer} contents
 * @returns {Promise<void>}
 * @private
 */
const replaceFile = async (path, contents) => {
  // The file itself, not a link to it, which the rename would turn into a file
  const target = await realpath(path)
  const temporary = `${target}.${process.pid}.lint-tmp`
  try {
    await writeFile(temporary, contents)
    await chmod(temporary, (await stat(target)).mode)
    await rename(temporary, target)
  } catch (error) {
    await rm(temporary, { force: true })
    throw error
  }
}

/**
 * Lint the project's source (srcPath, plus any extra folders in lint.include: .js, .mjs and .cjs, plus .ts when
 * typescript.enabled) with neostandard and write the automatic fixes back in place; a file with nothing to fix isn't
 * written at all. Shared by the sourceLint (build)
 * and lint (standalone) tasks. Warns when it linted no files, so 0 errors isn't mistaken for a check that passed.
 * @memberOf module:partials
 * @param {Object} [options={}]
 * @param {boolean} [options.failOnError=false] - Fail once linting finishes if any errors could not be fixed.
 * @returns {stream.Stream}
 */
export const lintSource = ({ failOnError = false } = {}) => {
  const ts = gulpConfig.get('typescript.enabled')
  const extensions = ts ? '{js,mjs,cjs,ts}' : '{js,mjs,cjs}'
  const folders = [gulpConfig.get('srcPath'), ...[].concat(gulpConfig.get('lint.include') ?? [])]
    .map(folder => folder.replace(/\/+$/, ''))
  const patterns = folders.map(folder => `${folder}/**/*.${extensions}`)
  const linter = neostandardLint({ fix: true, ts, rules: gulpConfig.get('lint.rules') })
  // Fail only once every fixed file is written: gulp exits as soon as a task fails, so failing from the linter itself
  // could lose fixes. This last step's flush runs after the final write. Files are consumed here rather than passed
  // on, so nothing downstream has to read them.
  const written = new Transform({
    objectMode: true,
    transform: (file, enc, callback) => {
      if (!file.lintFixed) {
        callback()
        return
      }
      replaceFile(file.path, file.contents).then(() => callback(), callback)
    },
    flush: callback => {
      if (!linter.totals.files) {
        const hint = ts ? '' : ' (.ts files are only linted when typescript.enabled is on)'
        console.warn(`⚠ No files were linted: nothing to check in ${patterns.join(', ')}${hint}`)
      }
      return failOnError && linter.totals.errors
        ? callback(new Error(`neostandard found ${linter.totals.errors} lint error(s) that could not be fixed automatically.`))
        : callback()
    }
  })
  src(patterns, { base: process.cwd(), ignore: ['**/node_modules/**'] })
    .on('error', error => written.destroy(error))
    .pipe(linter)
    .pipe(written)
  // pipe() does not forward errors, and gulp only watches the returned stream, so pass any failure along.
  linter.on('error', error => written.destroy(error))
  return written
}
