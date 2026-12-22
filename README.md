# [js-build-tools](https://www.npmjs.com/package/js-build-tools)

[![tests](https://github.com/jheagle/js-build-tools/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/jheagle/js-build-tools/actions/workflows/tests.yml)

Centralize the build process for Node.js, JS and TypeScript projects into a single tool suite.

### Goals

Using this tool suite, you can:

* Parse TypeScript into JS distribution files
* Create formatted distribution files to be used in a node / commonjs environment.
* Bundle your distribution files to be used in a browser environment.
* Run tests and watch for changes.
* Generate jsdoc readme files.
* Generate real HTML documentation straight from your source - TypeDoc for a TypeScript project (a module for
  each of your folders), or jsdoc with a modern theme for a plain JavaScript one.
* Copy files (a bundle, or anything else) to another location, on demand.

## Installation

In your project's root directory, run: `npm install --save-dev gulp js-build-tools`
(or `yarn add --dev gulp js-build-tools` if you use Yarn).

It is recommended to install gulp with the `-g` flag, so that you can run it with `gulp` instead
of `node_modules/.bin/gulp`.

## Configuration

In your project's root directory, create a `build-tools.config.json` file. Every setting is optional: leave out any
you don't change, and it keeps the default shown here (with no file at all, every setting is its default). Set only
what your project needs, for example `{ "browser": { "name": "my-package" } }`. New settings are always added with a
default that keeps the build doing what it did, so an existing config never needs changing to upgrade.

```json
{
  "browser": {
    // 'true' to generate browser bundled files; 'false' for node environment only
    "enabled": true,
    // The name to use for the browser-bundled output file (.js will be appended).
    "name": "default",
    // The search pattern used for retrieving compiled distribution files.
    "from": "dist/**/*.js",
    // Module names or file paths which resolve to an empty object ({}) in the bundle instead of their real contents.
    "ignore": [],
    // Module names or file paths left out of the bundle entirely (requiring one at runtime throws, unless something
    // else provides it, for example a script tag which loads it separately).
    "exclude": [],
    // Additional bundles to produce alongside the primary one above (see 'Configure additional browser bundles').
    "bundles": [],
    // The output directory for browser-bundled files.
    "to": "browser"
  },
  // The paths for directories to delete before build.
  "cleanPaths": [
    "dist",
    "browser"
  ],
  // Files to copy elsewhere, only when you run the copyFiles task (see 'Configure copy files').
  "copyFiles": [],
  "dist": {
    // Name of the entry the distribution file.
    "main": "dist/main",
    // The search pattern used for gathering source files for distribution.
    "from": "src/**/!(*.test).js",
    // The output directory for the distribution files.
    "to": "dist"
  },
  "docs": {
    // jsdoc with clean-jsdoc-theme 5.x only: the path the documentation is served from (see 'Configure HTML
    // documentation').
    "basePath": false,
    // HTML added to every page of the documentation just before </body>, false for none.
    "bodyHtml": false,
    // Toggle generating the HTML documentation from the source (see 'Configure HTML documentation').
    // Independent of readme.enabled: turn on either, both, or neither.
    "enabled": false,
    // The directory holding the source, each folder in it becomes a module of the documentation.
    "from": "src",
    // TypeDoc only: the git revision the "Defined in" source links point to, false for the current commit.
    "gitRevision": false,
    // HTML added to every page of the documentation just before </head>, false for none.
    "headHtml": false,
    // Generate the documentation as part of build; false to only generate it with the docs task.
    "inBuild": true,
    // The markdown file used as the front page of the documentation.
    "index": "MAIN.md",
    // How much TypeDoc reports: Verbose, Info, Warn, Error or None.
    "logLevel": "Warn",
    // 'typedoc' or 'jsdoc', false to infer it from typescript.enabled.
    "method": false,
    // jsdoc only: the theme package to render with.
    "theme": "clean-jsdoc-theme",
    // The name of the documentation, defaults to the name in your package.json.
    "title": "",
    // The directory to generate the documentation in (it is cleared first).
    "to": "docs",
    // TypeDoc only: the tsconfig file to read the source with, false to use the one of 'typescript.config'.
    "tsconfig": false
  },
  "fonts": {
    // Toggle copy directory of fonts on
    "enabled": false,
    // Path to search for fonts
    "from": "src/fonts/**/*",
    // Path to output fonts
    "to": "browser/fonts"
  },
  "images": {
    // Where optimized images are cached between runs (an unchanged image isn't optimized again)
    "cacheDir": "node_modules/.cache/js-build-tools/images",
    // Toggle image minify and copy process
    "enabled": false,
    // Path to search for images
    "from": "src/img/**/*.+(png|jpg|jpeg|gif|svg)",
    // The JPEG quality (0 to 100) to compress to, false keeps mozjpeg's own default (75)
    "jpegQuality": false,
    // Path to output images
    "to": "browser/img"
  },
  "lint": {
    // Extra folders to lint alongside srcPath, e.g. ["scripts"] (see 'Lint folders outside srcPath').
    "include": [],
    // Rule overrides on top of the shared lint config (see 'Configure lint rule overrides').
    "rules": {}
  },
  "readme": {
    // Generate the readme from the jsdoc comments (see 'Generate the readme'). False (the default) keeps a
    // hand-written readme (or none): neither build nor the readme task writes it.
    "enabled": false,
    // The file which will be pre-fixed to your README.md output. When it doesn't exist, the readme holds only the
    // generated documentation.
    "template": "MAIN.md",
    // Options for formatting the output readme.
    "options": "utf8",
    // The name of the output documentation markdown file.
    "file": "README.md",
    // Location of files to use for compiling documentation into the readme.
    "from": [
      "src/**/!(*.test).js"
    ],
    // Additional .mjs files to document alongside 'from' (see 'Configure including ESM files in the generated
    // readme'). Empty by default: a project that never sets this gets exactly the readme it always did.
    "fromEsm": [],
    // The directory to output the readme file in.
    "to": "./"
  },
  // Base directory of the project.
  "rootPath": "./",
  "sass": {
    // Toggle SASS to CSS process on.
    "enabled": false,
    // The pattern for finding all sass files.
    "from": "sass/**/*.+(scss|sass)",
    // The directory were sass files will be stored.
    "path": "sass",
    // The destination path for where generated CSS (from SASS files) should go.
    "to": "browser/css"
  },
  // The directory where your source files are stored (the files you manually created).
  "srcPath": "src",
  "test": {
    // Additional flags for programmatically running Jest Cli.
    "options": null,
    // The directory where Jest test files are stored.
    // By default, stored as *.test.js adjacent to the files they are testing.
    "path": [
      "src"
    ],
    // The search pattern for watching files for changes.
    "watch": "src/**/*.js"
  },
  "typescript": {
    // The path the tsconfig file for running typescript or false if no ts file given.
    "config": false,
    // Toggle usage of typescript parsing.
    "enabled": false,
    // Pattern for finding the TypeScript files.
    "from": "src/**/*.ts",
    // Directory where parsed typescript files go.
    "to": "dist"
  }
}
```

### Create your local gulpfile.js

In your project's root directory, create a `gulpfile.js` file, in here you can require any of the functions you need.
For example:

#### Common JS

```js
// Your local gulpfile.js
const {
  build,
  defaultCmd,
  docs,
  partials,
  readme,
  sass,
  testFull,
  testQuick,
  typescript,
  watchFull,
  watchTest
} = require('js-build-tools/gulpfile.base.js')

// Everything you export will be created as a gulp task.
// You can build your own tasks here as well by using some of the functions `js-build-tools/functions`.
// You can list your available tasks by running `gulp --tasks`.
exports.build = build
exports.default = defaultCmd
exports.docs = docs
exports.readme = readme
exports.sass = sass
exports.testFull = testFull
exports.testQuick = testQuick
exports.watchFull = watchFull
exports.watchTest = watchTest
```

#### ES Module

```js
// Your local gulpfile.mjs
// Everything you export will be created as a gulp task.
export {
  build,
  defaultCmd,
  docs,
  partials,
  readme,
  sass,
  testFull,
  testQuick,
  typescript,
  watchFull,
  watchTest
} from 'js-build-tools/gulpfile.base.mjs'

// You can build your own tasks here as well by using some of the functions `js-build-tools/functions`.
// You can list your available tasks by running `gulp --tasks`.

```

Verify your tasks are available by running `gulp --tasks`.

### Configure Babel

Depending on how you wrote your test files, Jest may require some Babel configuration.
Create a `babel.config.js` file in the root directory of your project.
You can then use the recommended configuration by requiring the `babel.config.js` file into your own configuration file.
Example:

```js
const babelConfig = require('js-build-tools/babel.config')
// You may add additional configuration here, for example a plugin your project installs itself:
// babelConfig.plugins.push(require.resolve('@babel/plugin-proposal-throw-expressions'))
module.exports = babelConfig
```

### Configure ES Modules (.mjs)

It is not recommended to use `"type": "module"` in the `package.json` to enable ES Modules.
This is because some dependencies still rely on common JS syntax (ex: babel, jest, jsdoc).
So, to use ES Modules, you can use the `.mjs` extension on your files instead.
There are different downsides to using the `.mjs` extension to consider.
The `jsdoc` generation can only read `.js` files, and the provided test runner `Jest` will need to be configured.
Update the test config as follows:

```json
{
  "dist": {
    // Use .mjs files for from and main
    "main": "src/main.mjs",
    "from": "src/**/!(*.test).mjs",
    "to": "dist"
  },
  "readme": {
    "enabled": true,
    "template": "MAIN.md",
    "options": "utf8",
    "file": "README.md",
    "from": [
      // Use the dist directory files to generate the jsdocs - dist is always .js regardless of source
      // extension, since Babel compiles .mjs source down to it, so this is enough on its own. If you instead
      // have a handful of standalone .mjs files that never go through the normal dist compile (for example a
      // config file read directly by the build itself), see 'Configure including ESM files in the generated
      // readme' for readme.fromEsm instead - a lighter option than switching your whole project's dist/test
      // config over to .mjs just to document a few files.
      "dist/!(*.test).js"
    ],
    "to": "./"
  },
  "test": {
    "options": {
      // The below helps to find the .mjs files (rather than default .js files)
      "testMatch": [
        "**/?(*.)+(spec|test).mjs?(x)"
      ]
    },
    "path": "functions",
    // Include watching for .mjs files
    "watch": "functions/**/*.[cm]?[jt]s"
  }
}
```

There is an additional file you need to get Jest working, add a `jest.config.js` file.
While we have already added these configurations above in the "options",
there seems to be a bug where the "transform" does not work in that context. Add the following to your `jest.config.js`:

```js
module.exports = {
  // The transform will instruct jest to run the files through babel so it can interpret them
  transform: {
    '^.+\\.[cm]?[jt]sx?$': 'babel-jest'
  }
}
```

### Configure HTML JS Documentation, full manual control (optional, advanced)

For most projects, `docs.enabled` with `docs.method: 'jsdoc'` (see 'Configure HTML documentation' below) is the
simpler path - no `.jsdoc.conf.js` file to maintain by hand, wired straight into `gulp build`/`gulp docs`. This
section is for when you want full, direct control over jsdoc's own config instead (a plugin or option this
project's own generated config does not expose, for example).

Create a `.jsdoc.conf.js` file and add the following:

```js
const jsDocBase = require('js-build-tools/jsdoc.base')
/* You will get a jsdoc config object with the following:
 * {
 *    plugins: ['plugins/markdown'],
 *    source: {
 *      include: [your configured distPath],
 *      includePattern: '.+\\.js(doc|x)?$',
 *      excludePattern: '((^|\\/|\\\\)_|.+\\.test\\..*)'
 *    }
 *  }
 * You can manipulate the properties before returning in module.exports.
 * This searches the defined 'distPath' for building the HTML JS Documentation
 */
module.exports = jsDocBase
```

### Configure what the browser bundle leaves out (optional)

A dependency can be reached from your code without being needed in the browser, and bundling it can add a lot of size.
Two settings in `browser` handle this, both take module names or file paths (bundles are built with esbuild; `ignore`
matches what browserify's `b.ignore(file)` did: a module name, which also covers every file inside that package, or a
file path with its extension starting with `./` or `/`; `exclude` is esbuild's `external`):

```json
{
  "browser": {
    // Resolves to an empty object ({}) in the bundle instead of the real module. This suits a dependency which is only
    // reached because it is the default value of an option you always override with your own (for example a selector
    // engine's default DOM adapter). Anything only that module requires is left out too. Your code must never actually
    // use the real module, so keep overriding that option.
    "ignore": ["some-default-adapter"],
    // Left out of the bundle entirely. Requiring it at runtime throws unless something else provides it, for example a
    // script tag which loads it separately, so this suits a large library which the page already loads.
    "exclude": ["a-library-the-page-loads"]
  }
}
```

### How the browser bundle is built

With esbuild since 6.9.0 (browserify before):

* The bundle is a plain script: `<script src="browser/my-package.js">` defines a global named after `browser.name`,
  camel-cased (`my-package` becomes `window.myPackage`), and `require()` of the file returns the same value. AMD
  loaders are no longer supported.
* Node built-ins: `path` and `process` get browser stand-ins; any other built-in (`fs`, `child_process`, ...) becomes
  an empty object, unless your project installs a package of the same name (for example `events`).
* Your `dist` files are read as CommonJS even when your package.json says `"type": "module"`, because the dist step
  always compiles them to CommonJS.

### Configure additional browser bundles (optional)

By default a project produces exactly one browser bundle, from `dist.main`/`browser.name`/`browser.ignore`/
`browser.exclude` above. `browser.bundles` adds more bundles alongside it - for example a render-only variant built
from a different entry point than the full bundle. Each entry only needs to specify what's actually different about
that bundle; anything left out falls back to the primary bundle's own value:

```json
{
  "browser": {
    "bundles": [
      {
        // Required, and must be unique among all of a project's bundles: the name for this bundle's own output file
        // and standalone export.
        "name": "render-only",
        // This bundle's own entry point. Falls back to dist.main when omitted.
        "main": "dist/renderOnly.js",
        // This bundle's own ignore list. Falls back to browser.ignore when omitted.
        "ignore": [],
        // This bundle's own exclude list. Falls back to browser.exclude when omitted.
        "exclude": []
      }
    ]
  }
}
```

For the `gulpConfig` module's own `get`/`set` functions (read or override a resolved configuration value from your
own code, by the same dot-notation path a setting has in the JSON above), see the generated reference below.

### Generate the readme (optional)

The readme and the HTML documentation (see 'Configure HTML documentation') are separate settings, both off by
default: turn on either, both, or neither. With `readme.enabled` on, `gulp build` (and `gulp readme` on its own)
writes `readme.file` from the template (`readme.template`, usually `MAIN.md`) followed by markdown generated from the
jsdoc comments of the files `readme.from` matches. With it off, your `README.md` is your own: neither command touches
it, and `gulp readme` says so instead.

```json
{
  "readme": {
    "enabled": true
  }
}
```

Before 9.0.0 the readme was on by default, and `docs.enabled` turned it off in `gulp build` (but not in `gulp
readme`). A project which relied on that default now sets `readme.enabled` to `true`; a project with `docs.enabled`
on and a hand-written readme needs no change.

### Configure including ESM files in the generated readme (optional)

The readme generator (`jsdoc-to-markdown`) only recognizes `.js` files, even though it parses real ESM `import`/
`export` syntax just fine once it reads one - the file extension is the only thing it filters on, not the content.
`readme.fromEsm` names `.mjs` files to document anyway: each one is read, rewritten (every top-level `export const`/
`export function`/`export class` becomes a plain declaration plus a trailing `module.exports = { ... }` - the same
shape `jsdoc-to-markdown` already documents cleanly, since that rewrite is exactly what this project's own
`gulp.config.mjs` needs it for) and written to a temp `.js` file outside your project entirely, which is cleaned up
again once the readme generator has read it. Other export forms (`export default`, re-exports, `export { a, b }`
lists) are left untouched in whatever way `jsdoc-to-markdown` already handles ESM - restructure a file to use named
exports if you want it documented this cleanly:

```json
{
  "readme": {
    "fromEsm": ["src/myEsmOnlyModule.mjs"]
  }
}
```

### Configure copy files (optional)

Copy files (a bundle, or anything else) to another location - any number of entries, each independent. Unlike
every other task here, this is never run automatically as part of `gulp build` - what this copies is often the
live, publicly-reachable version of something, so publishing it should be a deliberate step your own script
opts into, not a side effect of a routine local build.

Add the following to the exports in your `build-tools.config.json`:

```json
{
  "copyFiles": [
    {
      // The glob pattern(s) of files to copy
      "from": "browser/**/*.js",
      // The directory to copy them into
      "to": "../my-other-project/vendor",
      // Optional - preserves this glob's own subdirectory structure in the destination, instead of flattening it
      "base": "browser"
    }
  ]
}
```

If you also export `copyFiles` from your gulpfile you can run it on its own with `gulp copyFiles`, and can then
add your own script for it, for example `"publish:bundle": "gulp copyFiles"`.

### Configure move fonts (optional)

Be able to copy a source directory of fonts into the distribution path.

Add the following to the exports in your `build-tools.config.json`:

```json
{
  "fonts": {
    // Enable fonts process
    "enabled": false,
    // Search pattern to find your font files
    "from": "src/fonts/**/*",
    // Output directory for your font files
    "to": "browser/fonts"
  }
}
```

### Configure move and minify images (optional)

Be able to copy and reduce the file size of images into an output path.

The optimizers are optional peer dependencies: install [sharp](https://sharp.pixelplumbing.com/) for JPEG and PNG and
[svgo](https://svgo.dev/) for SVG (`npm install --save-dev sharp svgo`). JPEGs are re-encoded with mozjpeg, PNGs
compressed losslessly, SVGs minified; sharp also drops metadata (EXIF, including any GPS position), turning photos
upright first. Without an optimizer an image is copied as it is, and other types (GIF, WebP) are always copied.

Add the following to the exports in your `build-tools.config.json`:

```json
{
  "images": {
    // Where optimized images are cached between runs, so an image that hasn't changed isn't optimized again. Inside
    // node_modules by default, so it's never committed; delete the folder to start over
    "cacheDir": "node_modules/.cache/js-build-tools/images",
    // Enable image process
    "enabled": false,
    // Search pattern to find your images
    "from": "src/img/**/*.+(png|jpg|jpeg|gif|svg)",
    // The JPEG quality (0 to 100) to compress to. Left false, sharp's mozjpeg mode uses 75, which can
    // visibly band smooth gradients in photos; 85 is usually indistinguishable from the original
    "jpegQuality": false,
    // Output directory for your images files
    "to": "browser/img"
  }
}
```

### Configure SASS (optional)

SASS support is built-in, this enables conversion of SASS files to CSS for web projects.

Add the following to the exports in your `build-tools.config.json`:

```json
{
  "sass": {
    // Enable SASS process
    "enabled": false,
    // Search pattern to find your SASS files (the below would be files ending in .scss or .sass in a directory called 'sass')
    "from": "sass/**/*.+(scss|sass)",
    // Optional but nice to add (future support), add the directory where your sass files exist
    "path": "sass",
    // Output directory for your compiled css files, recommend css directory within your browser output directory
    "to": "browser/css"
  }
}
```

### Configure TypeScript (optional)

Create a `tsconfig.json` file in your project root with the following:

```json
{
  "include": ["src/**/*.ts"],
  "exclude": ["src/**/*.test.*"],
  "compilerOptions": {
    "strict": true,
    "target": "es2020",
    "module": "commonjs",
    "moduleResolution": "node10",
    "ignoreDeprecations": "6.0",
    "skipLibCheck": true,
    "esModuleInterop": true,
    "declaration": true,
    "types": []
  }
}
```

The pattern for `"include"` should match your .ts files (and leave out the tests, which can stay `.test.js` files).
The actual pattern used to compile comes from `build-tools.config.json` as the `'typescript.from'` setting.
To create the ts declaration files, you must add the `"declaration": true`. The `typescript` package is an optional peer
dependency, install it in your project with `npm install --save-dev typescript` (versions 5.0 up to, but not including,
7 are supported). When you write relative imports, leave the `.js` extension off (`import a from './a'`), because
they stop resolving once the target is a `.ts` file. The compile only builds `.ts` files while `typescript.enabled` is
on, so convert a whole library at once.

Add the following to the exports in your `build-tools.config.json`:

```json
{
  "readme": {
    // Generate the readme (off by default, see 'Generate the readme').
    "enabled": true,
    // Location of files to use for compiling documentation into the readme.
    "from": "dist/**/!(*.min).js"
  },
  "typescript": {
    // The path the tsconfig file for running typescript or false if no ts file given.
    "config": "tsconfig.json",
    // Toggle usage of typescript parsing
    "enabled": true,
    // Pattern for finding the TypeScript files
    "from": "src/**/*.ts",
    // Directory where parsed typescript files go
    "to": "dist"
  }
}
```

The `js-to-markdown` only works on .js files, so we run the readme search on the built dist files. Also, we want to
register the tsconfig.json we created earlier and will alter the processes to build for TypeScript.

The shared `babel.config.js` (see 'Configure Babel') already includes `@babel/preset-typescript`, so Jest and the
dist task compile `.ts` files with no extra configuration. (Before 8.0.0 projects added it themselves with
`babelConfig.presets.push('@babel/preset-typescript')`; remove that line: keeping it fails the build, with
"Duplicate plugin/preset detected" or a not-found error, depending on where npm installed the preset.)

### Configure HTML documentation (optional)

`jsdoc-to-markdown` (the readme generator) only reads `.js` files, so the types in your `.ts` files (and the
comments on them) never reach the readme it generates, and even for a plain JavaScript project a single
markdown readme is a thinner result than a real browsable site. Instead, `docs.enabled` generates real HTML
documentation straight from your source, with either engine:

* **TypeDoc** (for a TypeScript project) - every folder in your source directory becomes a module of the
  documentation, the default export of each file (one function per file) is listed under the name of the file,
  and everything else a file exports (for example the types in a `types.ts`) is listed as it is. Index files,
  tests and declaration files are left out. A file which sits directly in the source directory, beside the
  folders, is a module of its own (unless it is `index` or `main`). The first comment of a folder's `index.ts`
  (or the header comment of such a file) describes its module. The comments on your code are the documentation,
  and the types come from the code itself, so `@module`, `@memberOf`, `@typedef` and the `{Type}` of `@param`
  are not needed. `typedoc` is an optional peer dependency (like `typescript`), install it in your project with
  `npm install --save-dev typedoc` (this needs a `typescript` version it supports).
* **jsdoc** (for a plain JavaScript project, where TypeDoc has no real types to read) - scans your source
  (`.js`, `.mjs` and `.cjs` files, leaving out tests and minified `.min.js` copies) recursively with jsdoc itself, rendered with a modern theme (`clean-jsdoc-theme` by default, used instead of
  jsdoc's own classic default template) instead of the manual `.jsdoc.conf.js` setup described further below.
  `jsdoc` and whichever theme you configure are optional peer dependencies, install them with
  `npm install --save-dev jsdoc clean-jsdoc-theme` (or your own chosen theme package).

Turn it on with `"docs": { "enabled": true }` in your `build-tools.config.json`. These are the settings, with their
defaults (all optional, set only the ones you change):

```json
{
  "docs": {
    // jsdoc with clean-jsdoc-theme 5.x only: the path the documentation is served from, such as
    // "/projects/my-lib/docs/". The theme's links start at the site root, so documentation served below it needs
    // this. Left false, it is served from the site root
    "basePath": false,
    // HTML added to every page just before </body>, with either engine: for example the analytics script the rest of
    // your site has (see below). False adds nothing
    "bodyHtml": false,
    // Generate the documentation from the source
    "enabled": false,
    // The directory holding the source, each folder in it becomes a module (TypeDoc) or is scanned recursively (jsdoc).
    // jsdoc also takes a list of directories and files, for example ["functions", "gulpfile.base.mjs"]
    "from": "src",
    // TypeDoc only: the git revision the "Defined in" source links point to. Left false, TypeDoc uses the current
    // commit, so every commit changes every page; a branch name such as "main" keeps them the same until the
    // documentation itself changes
    "gitRevision": false,
    // HTML added to every page just before </head>, with either engine. False adds nothing
    "headHtml": false,
    // Generate the documentation as part of build (the default). Set it to false to only generate it when you run
    // the docs task yourself (see below)
    "inBuild": true,
    // The markdown file used as the front page of the documentation (a short overview of your project)
    "index": "MAIN.md",
    // 'typedoc' or 'jsdoc'. Left out (or false), it's inferred from typescript.enabled - 'typedoc' when your
    // project is TypeScript, 'jsdoc' when it is not - so most projects never need to set this at all. Set it
    // explicitly to override that inference either way.
    "method": false,
    // Only meaningful when method is (or resolves to) 'jsdoc' - the theme package to render with. TypeDoc
    // always keeps its own default regardless of this setting.
    "theme": "clean-jsdoc-theme",
    // The name of the documentation (TypeDoc's title, the theme's title for jsdoc), defaults to the package name
    "title": "",
    // Where the HTML is generated (the directory is cleared first)
    "to": "docs"
  }
}
```

`docs.headHtml` and `docs.bodyHtml` go into every page either engine generates, after it has generated them, so
documentation published into a website can carry what the site's own pages do. For example, to count visits to the
documentation with the site's GoatCounter:

```json
{
  "docs": {
    "enabled": true,
    "bodyHtml": "<script data-goatcounter=\"https://example.goatcounter.com/count\" async src=\"//gc.zgo.at/count.js\"></script>"
  }
}
```

While `docs.enabled` is on, `gulp build` generates the documentation. It leaves your `README.md` alone unless you
also turn on `readme.enabled` (see 'Generate the readme'), so the readme can stay hand-written (a short overview which
links to the documentation). If you also export `docs` from your gulpfile you can run it on its own with `gulp docs`,
and can then add the script `"docs": "gulp docs"`.

To make generating the documentation a deliberate step instead, set `docs.inBuild` to `false`: `gulp build` then
skips the documentation, and `gulp docs` is the only thing that writes to `docs.to`. This
suits a `docs.to` which points into another repository (a website, say): a build on a work-in-progress branch no
longer rewrites the published documentation, which you regenerate when you release instead. For example with
release-it, in `.release-it.json`:

```json
{
  "hooks": {
    "after:bump": "npm run docs"
  }
}
```

### Browser automation (optional)

Unlike the rest of this file, this isn't a `build-tools.config.json`-driven feature with its own task - it's a pair
of plain functions (`partials.loadPlaywright`/`partials.launchBrowser` and `partials.serveStatic`) for whatever your
own script needs a real browser for: verifying a page that only works correctly in a real browser (for example one
using `<script type="module">`, which no DOM-simulation library executes at all), or taking a real screenshot.

`playwright` is an optional peer dependency, install it in your project with `npm install --save-dev playwright`,
then fetch a real browser binary once per machine (not per project) with `npx playwright install chromium` - if
that fails with "Playwright does not support chromium on <your distro>", your OS is too old for the current
release; either upgrade it or pin an older `playwright` version known to still support it (confirmed: `1.62.1`
is the newest release that still installs and runs real headless Chromium on Ubuntu 20.04).

```js
const { launchBrowser, serveStatic } = require('js-build-tools').partials

const { server, url } = await serveStatic('browser') // serves ./browser/ over a real local HTTP server
const browser = await launchBrowser()
const page = await browser.newPage()
await page.goto(`${url}/index.html`)
await page.screenshot({ path: 'homepage.png' }) // a real screenshot, to actually look at
await browser.close()
server.close()
```

`serveStatic` exists because a page loaded directly from a `file://` path resolves any root-relative asset path
(`/browser/...`) against the filesystem root instead of the page's own directory - serving it over real HTTP avoids
that entirely, and is also the right fix for the exact same problem in a jsdom-based test.

A directory's own path (`/`, `/docs/`) serves its `index.html`, and nothing outside the served directory is ever
served (403 for a path like `/../x`).

Three more helpers cover what page scripts keep needing:

```js
const { clickLabel, trackMutations, watchPage } = require('js-build-tools').partials

const problems = watchPage(page, { ignore: [/goatcounter/] }) // uncaught errors, console errors, failed requests,
await page.goto(`${url}/index.html`)                          // HTTP 4xx/5xx: read the array whenever you like

await clickLabel(page, 'Start Game')                 // a visible button or input button by its text or value; fails at
await clickLabel(page, 'Ready', { inPage: true })    // once naming the visible ones; inPage clicks in one step, for a
                                                     // page that replaces its elements while you click
const mutations = await trackMutations(page)         // count what an action changes in the page
await clickLabel(page, 'Randomise')
console.log(await mutations.read())                  // { added, removed, attributes, text } since the last read
```

### Lint folders outside srcPath (optional)

`sourceLint` (in `build`) and `lint` cover `srcPath` only. Hand-written code elsewhere, such as helper scripts in
`scripts/`, is never linted unless you list its folder in `lint.include`:

```json
{
  "lint": {
    // Linted (and fixed in place) with the same rules as srcPath.
    "include": ["scripts"]
  }
}
```

Empty by default, so a project that never sets this lints `srcPath` only, as before. `node_modules` folders are
always skipped (in `srcPath` too). List only hand-written code: a folder that holds generated output (`dist`,
`browser`, or the project root `.`) would have that output linted and rewritten.

When no files match at all, both tasks warn that nothing was linted. `.ts` files only count while `typescript.enabled` is on.

### Configure lint rule overrides (optional)

`sourceLint` lints your real source directly (not the compiled dist/browser output) with
[neostandard](https://github.com/neostandard/neostandard). Occasionally a rule is wrong for your project
specifically, rather than something to fix in your code - for example a test which deliberately contains a string
of literal `${...}` text (simulating another module's real source, not a mistaken non-template string), which
trips neostandard's `no-template-curly-in-string` rule as a false positive. `lint.rules` layers ESLint rule
overrides on top of neostandard's own rules, scoped to the same files neostandard itself lints:

```json
{
  "lint": {
    // ESLint rule overrides, keyed and valued exactly as ESLint's own "rules" object.
    "rules": {
      "no-template-curly-in-string": "off"
    }
  }
}
```

Empty by default, so a project that never sets this gets exactly neostandard's own rules, unchanged. Prefer fixing
the actual code (or, for one specific line, an `eslint-disable-next-line` comment) over this when the finding is
real - reach for `lint.rules` only when the rule itself doesn't fit your project.

### Configure Scripts

In your `package.json` file, add the following scripts:

```json
{
  "scripts": {
    "build": "gulp build",
    "dev": "gulp",
    "docs": "gulp docs",
    "publish:bundle": "gulp copyFiles",
    "readme": "gulp readme",
    "sass": "gulp sass",
    "test": "gulp testFull",
    "test:quick": "gulp testQuick",
    "watch": "gulp watchFull",
    "watch:test": "gulp watchTest"
  }
}
```

## Usage

Run any of the above commands with `gulp` or `npm run`.

## Modules

<dl>
<dt><a href="#module_js-build-tools">js-build-tools</a></dt>
<dd><p>Export these functions to your own project to customize your build pipeline.</p>
</dd>
<dt><a href="#module_gulpConfig">gulpConfig</a></dt>
<dd><p>Modify these configurations to match your project specifications.</p>
</dd>
</dl>

<a name="module_js-build-tools"></a>

## js-build-tools
Export these functions to your own project to customize your build pipeline.

**Version**: 3.0.0  
**Author**: Joshua Heagle <joshuaheagle@gmail.com>  

* [js-build-tools](#module_js-build-tools)
    * [.typeScript](#module_js-build-tools.typeScript) ⇒ <code>function</code>
    * [.typeDocs](#module_js-build-tools.typeDocs) ⇒ <code>function</code>
    * [.jsdocDocs](#module_js-build-tools.jsdocDocs) ⇒ <code>function</code>
    * [.watchTest()](#module_js-build-tools.watchTest) ⇒ <code>\*</code>
    * [.watchFull()](#module_js-build-tools.watchFull) ⇒ <code>FSWatcher</code>
    * [.testQuick()](#module_js-build-tools.testQuick) ⇒ <code>Promise.&lt;Object&gt;</code>
    * [.testFull()](#module_js-build-tools.testFull) ⇒ <code>Promise.&lt;Object&gt;</code>
    * [.sourceLint()](#module_js-build-tools.sourceLint) ⇒ <code>\*</code>
    * [.lint()](#module_js-build-tools.lint) ⇒ <code>\*</code>
    * [.images()](#module_js-build-tools.images) ⇒ <code>stream.Stream</code>
    * [.docs([done])](#module_js-build-tools.docs) ⇒ <code>\*</code>
    * [.distMinify()](#module_js-build-tools.distMinify) ⇒ <code>\*</code>
    * [.dist()](#module_js-build-tools.dist) ⇒ <code>\*</code>
    * [.defaultCmd([done])](#module_js-build-tools.defaultCmd) ⇒ <code>stream.Stream</code>
    * [.copyFonts()](#module_js-build-tools.copyFonts) ⇒ <code>stream.Stream</code>
    * [.copyFiles()](#module_js-build-tools.copyFiles) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.compileReadme([done])](#module_js-build-tools.compileReadme) ⇒ <code>\*</code>
    * [.bundleMinify()](#module_js-build-tools.bundleMinify) ⇒ <code>\*</code>
    * [.bundle()](#module_js-build-tools.bundle) ⇒ <code>stream.Stream</code>
    * [.build()](#module_js-build-tools.build) ⇒ <code>stream.Stream</code>

<a name="module_js-build-tools.typeScript"></a>

### js-build-tools.typeScript ⇒ <code>function</code>
Simplified typescript task using tsFor.

**Kind**: static constant of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.typeDocs"></a>

### js-build-tools.typeDocs ⇒ <code>function</code>
Generate the HTML documentation of a TypeScript project from its source, with the modules mirroring the source
folders. Turn it on with docs.enabled, see [typeDocsFor](#module_partials.typeDocsFor).

**Kind**: static constant of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.jsdocDocs"></a>

### js-build-tools.jsdocDocs ⇒ <code>function</code>
Generate the HTML documentation of a plain-JavaScript project from its source, with a modern jsdoc theme
instead of jsdoc's own classic default. Turn it on with docs.enabled and docs.method: 'jsdoc' (the default
when typescript.enabled is off), see [module:partials.jsdocDocsFor](module:partials.jsdocDocsFor).

**Kind**: static constant of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.watchTest"></a>

### js-build-tools.watchTest() ⇒ <code>\*</code>
Watch for changes and run the tests.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.watchFull"></a>

### js-build-tools.watchFull() ⇒ <code>FSWatcher</code>
Watch for changes and run the distribution for the changed files, then bundle and test the changed files.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.testQuick"></a>

### js-build-tools.testQuick() ⇒ <code>Promise.&lt;Object&gt;</code>
Run the Jest tests for files which have been modified (based on git status).
Configure where tests are located by using 'testPath'.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
**Returns**: <code>Promise.&lt;Object&gt;</code> - Jest's aggregated results, when every test passed; rejects when any failed.  
<a name="module_js-build-tools.testFull"></a>

### js-build-tools.testFull() ⇒ <code>Promise.&lt;Object&gt;</code>
Run all tests with jest.
Configure where tests are located by using 'testPath'.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
**Returns**: <code>Promise.&lt;Object&gt;</code> - Jest's aggregated results, when every test passed; rejects when any failed.  
<a name="module_js-build-tools.sourceLint"></a>

### js-build-tools.sourceLint() ⇒ <code>\*</code>
Applies neostandard linting (js-build-tools' chosen style) to the real, hand-written source - not the compiled
dist/browser output, which is generated and so was never going to pass a hand-authored-code style check (every
compiler/bundler emits its own boilerplate - import aliasing, interop headers - that only looks like a style
violation). Includes test files: there is no reason to hold tests to a lower style bar than the rest of the
source. Folders outside srcPath (for example scripts) are linted too when listed in lint.include. When
typescript.enabled, the real TypeScript source is linted too, with type-aware rules. Runs as part of `build`, where
remaining errors are reported but never fail it.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.lint"></a>

### js-build-tools.lint() ⇒ <code>\*</code>
The standalone lint command (`gulp lint`, or `npm run lint`): the same linting and fixing as sourceLint, but it
fails (exits non-zero) when any errors remain that neostandard could not fix automatically.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.images"></a>

### js-build-tools.images() ⇒ <code>stream.Stream</code>
Move and optimize the images into the browser folder using configured settings.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.docs"></a>

### js-build-tools.docs([done]) ⇒ <code>\*</code>
Generate the HTML documentation with whichever engine docs.method (or its typescript.enabled-based default)
resolves to - see [resolveDocsMethod](#module_partials.resolveDocsMethod). The standalone counterpart to build's own
internal branching, for running `gulp docs` directly instead of as part of a full build.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  

| Param | Type | Default |
| --- | --- | --- |
| [done] | <code>function</code> | <code></code> | 

<a name="module_js-build-tools.distMinify"></a>

### js-build-tools.distMinify() ⇒ <code>\*</code>
Creates minified versions of the dist files.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.dist"></a>

### js-build-tools.dist() ⇒ <code>\*</code>
Simplified distribution tasks which will use arguments from distFor.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.defaultCmd"></a>

### js-build-tools.defaultCmd([done]) ⇒ <code>stream.Stream</code>
Recommended as the default task, runs the simple dist and bundle tasks.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  

| Param | Type | Default |
| --- | --- | --- |
| [done] | <code>function</code> | <code></code> | 

<a name="module_js-build-tools.copyFonts"></a>

### js-build-tools.copyFonts() ⇒ <code>stream.Stream</code>
Move the font files into the browser directory.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.copyFiles"></a>

### js-build-tools.copyFiles() ⇒ <code>Promise.&lt;void&gt;</code>
Copy files from one place to another - any number of { from, to, base? } entries, configured via copyFiles.
A project with no copyFiles entries gets a task that does nothing. Meant to be run explicitly (its own script,
e.g. `gulp copyFiles`), not folded into the default build - a bundle (or any other file this copies) is often
the live, publicly-reachable version of something, so publishing it elsewhere should be a deliberate step, not
a side effect of every routine local build.

Reuses copyFor (already shared with copyFonts) rather than a fresh src()/dest() pair - that keeps its existing
encoding: false fix (Gulp 5's default utf8 handling corrupts binary files such as fonts or a minified bundle)
instead of silently losing it in a parallel implementation.

Each entry runs as its own independent copyFor(), awaited via Promise.all rather than merged into one combined
stream (the pattern bundle.mjs used before esbuild) - that pattern assumes every merged stream ends up at the
same shared destination; here, each entry can have a genuinely different one, and merging streams that each
already terminate at their own separate dest() hit a real "write after end" error in practice.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.compileReadme"></a>

### js-build-tools.compileReadme([done]) ⇒ <code>\*</code>
Generate the README.md file based off of the template, then append the generated documentation. Does nothing when
readme.enabled is off (the default), so a project can keep a hand-written readme (or none). Also does nothing,
with a warning, when no file matches readme.from or readme.fromEsm (a TypeScript project's src has no .js files,
say): writing the template and then failing to document anything would leave a broken readme behind.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  

| Param | Type | Default |
| --- | --- | --- |
| [done] | <code>function</code> | <code></code> | 

<a name="module_js-build-tools.bundleMinify"></a>

### js-build-tools.bundleMinify() ⇒ <code>\*</code>
Creates the minified file for every bundle (the primary bundle, plus any additional ones from
browser.bundles). The minify step itself never varies per bundle, so this is one shared
src()/dest() pipeline (inside minifyFor) fed every bundle's filename at once, rather than one
pipeline per bundle - gulp's src() accepts an array of paths natively.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.bundle"></a>

### js-build-tools.bundle() ⇒ <code>stream.Stream</code>
Starting at each bundle's own entry point (dist.main for the primary bundle, or its own
override from browser.bundles), bundle all the reachable files into a single file per bundle and
store them in the specified output directory. A project with no browser.bundles entries gets
exactly the one bundle it always did; each additional entry produces its own separate bundle
(for example, a render-only variant built from a different entry point than the full bundle).

Bundling is done by esbuild (replacing browserify since 6.9.0), as an IIFE. A bundle's name does
double duty: it names the output file (name.js) and is also the name its exports are exposed
under - as a global when loaded with a bare `<script>` tag (camel-cased the way browserify's
`standalone` option did, so `matrix-dom` is `window.matrixDom`), or as the module when required
via CommonJS. AMD loaders are no longer supported.

Two escape hatches from browser.config.json keep an unwanted dependency (or a dependency's dependency) out of the
bundle: 'ignore' replaces it with an empty object (safe when your code never actually calls into it - for example
a library's default option value you always override with your own) and 'exclude' leaves it out entirely (your
code must not require it, or provide it another way, such as a separate script tag).

Node built-ins: `path` and `process` get browser stand-ins, any other built-in resolves to a package of the same
name if the project installs one, otherwise to an empty object.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_js-build-tools.build"></a>

### js-build-tools.build() ⇒ <code>stream.Stream</code>
Runs several processes to build and validate the project.
Cleans and lints the source, distributes and minifies, bundles and minifies, creates the readme, then runs the
tests.

**Kind**: static method of [<code>js-build-tools</code>](#module_js-build-tools)  
<a name="module_gulpConfig"></a>

## gulpConfig
Modify these configurations to match your project specifications.

**Version**: 3.0.0  
**Author**: Joshua Heagle <joshuaheagle@gmail.com>  

* [gulpConfig](#module_gulpConfig)
    * _static_
        * [.get(path, defaultValue)](#module_gulpConfig.get) ⇒ <code>\*</code> \| <code>null</code>
        * [.set(path, value)](#module_gulpConfig.set) ⇒ <code>\*</code>
    * _inner_
        * [~ArrayableSetting](#module_gulpConfig..ArrayableSetting) : <code>Array.&lt;string&gt;</code> \| <code>string</code>
        * [~BooleanSetting](#module_gulpConfig..BooleanSetting) : <code>boolean</code>
        * [~FlagNumberSetting](#module_gulpConfig..FlagNumberSetting) : <code>false</code> \| <code>number</code>
        * [~FlagStringSetting](#module_gulpConfig..FlagStringSetting) : <code>false</code> \| <code>StringSetting</code>
        * [~FlagsSetting](#module_gulpConfig..FlagsSetting) : <code>Object.&lt;string, BooleanSetting&gt;</code>
        * [~JestTestFlags](#module_gulpConfig..JestTestFlags) : <code>FlagsSetting</code>
        * [~StringSetting](#module_gulpConfig..StringSetting) : <code>string</code>
        * [~Setting](#module_gulpConfig..Setting) : <code>ArrayableSetting</code> \| <code>BooleanSetting</code> \| <code>FlagNumberSetting</code> \| <code>FlagsSetting</code> \| <code>StringSetting</code>
        * [~CopyFilesEntry](#module_gulpConfig..CopyFilesEntry) : <code>Object</code>
        * [~BrowserConfig](#module_gulpConfig..BrowserConfig) : <code>Object.&lt;string, Setting&gt;</code>
        * [~AdditionalBundleConfig](#module_gulpConfig..AdditionalBundleConfig) : <code>Object.&lt;string, Setting&gt;</code>
        * [~DistConfig](#module_gulpConfig..DistConfig) : <code>Object.&lt;string, Setting&gt;</code>
        * [~FontConfig](#module_gulpConfig..FontConfig) : <code>Object.&lt;string, Setting&gt;</code>
        * [~ImageConfig](#module_gulpConfig..ImageConfig) : <code>Object.&lt;string, Setting&gt;</code>
        * [~LintConfig](#module_gulpConfig..LintConfig) : <code>Object.&lt;string, Setting&gt;</code>
        * [~ReadmeConfig](#module_gulpConfig..ReadmeConfig) : <code>Object.&lt;string, Setting&gt;</code>
        * [~DocsConfig](#module_gulpConfig..DocsConfig) : <code>Object.&lt;string, Setting&gt;</code>
        * [~SassConfig](#module_gulpConfig..SassConfig) : <code>Object.&lt;string, Setting&gt;</code>
        * [~TestConfig](#module_gulpConfig..TestConfig) : <code>Object.&lt;string, Setting&gt;</code>
        * [~TsConfig](#module_gulpConfig..TsConfig) : <code>Object.&lt;string, Setting&gt;</code>
        * [~Configurations](#module_gulpConfig..Configurations) : <code>Object.&lt;string, Setting&gt;</code>

<a name="module_gulpConfig.get"></a>

### gulpConfig.get(path, defaultValue) ⇒ <code>\*</code> \| <code>null</code>
Retrieve a value from the configurations, default may be returned.

**Kind**: static method of [<code>gulpConfig</code>](#module_gulpConfig)  

| Param | Type | Default |
| --- | --- | --- |
| path | <code>string</code> \| <code>null</code> | <code>null</code> | 
| defaultValue | <code>\*</code> | <code></code> | 

<a name="module_gulpConfig.set"></a>

### gulpConfig.set(path, value) ⇒ <code>\*</code>
Specify a value for the configurations to use.

**Kind**: static method of [<code>gulpConfig</code>](#module_gulpConfig)  

| Param |
| --- |
| path | 
| value | 

<a name="module_gulpConfig..ArrayableSetting"></a>

### gulpConfig~ArrayableSetting : <code>Array.&lt;string&gt;</code> \| <code>string</code>
A setting that may be an array of strings or a string only.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
<a name="module_gulpConfig..BooleanSetting"></a>

### gulpConfig~BooleanSetting : <code>boolean</code>
A setting that may be true or false.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
<a name="module_gulpConfig..FlagNumberSetting"></a>

### gulpConfig~FlagNumberSetting : <code>false</code> \| <code>number</code>
A setting that may be flag 'false' or provide a number

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
<a name="module_gulpConfig..FlagStringSetting"></a>

### gulpConfig~FlagStringSetting : <code>false</code> \| <code>StringSetting</code>
A setting that may be flag 'false' or provide a StringSetting

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
<a name="module_gulpConfig..FlagsSetting"></a>

### gulpConfig~FlagsSetting : <code>Object.&lt;string, BooleanSetting&gt;</code>
An object of boolean settings used as flags.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
<a name="module_gulpConfig..JestTestFlags"></a>

### gulpConfig~JestTestFlags : <code>FlagsSetting</code>
Configure cli options for running Jest.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type |
| --- | --- |
| clearCache | <code>BooleanSetting</code> | 
| debug | <code>BooleanSetting</code> | 
| ignoreProjects: | <code>BooleanSetting</code> | 
| json | <code>BooleanSetting</code> | 
| selectProjects | <code>BooleanSetting</code> | 
| showConfig | <code>BooleanSetting</code> | 
| useStderr | <code>BooleanSetting</code> | 
| watch | <code>BooleanSetting</code> | 
| watchAll | <code>BooleanSetting</code> | 

<a name="module_gulpConfig..StringSetting"></a>

### gulpConfig~StringSetting : <code>string</code>
A setting that may only be a string.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
<a name="module_gulpConfig..Setting"></a>

### gulpConfig~Setting : <code>ArrayableSetting</code> \| <code>BooleanSetting</code> \| <code>FlagNumberSetting</code> \| <code>FlagsSetting</code> \| <code>StringSetting</code>
Any single configuration option is a Setting.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
<a name="module_gulpConfig..CopyFilesEntry"></a>

### gulpConfig~CopyFilesEntry : <code>Object</code>
One copy-files entry: a glob (or array of globs) to copy, and where to copy it.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| from | <code>ArrayableSetting</code> | The glob pattern(s) of files to copy. |
| to | <code>StringSetting</code> | The directory to copy them into. |
| base | <code>FlagStringSetting</code> | Optional base for gulp's own src(pattern, {base}), to preserve a glob's own subdirectory structure in the destination instead of flattening it. false (the default) uses gulp's own default base behaviour. |

<a name="module_gulpConfig..BrowserConfig"></a>

### gulpConfig~BrowserConfig : <code>Object.&lt;string, Setting&gt;</code>
Configurations for building the browser files.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| enabled | <code>BooleanSetting</code> | 'true' to generate browser bundled files; 'false' for node environment only |
| from | <code>StringSetting</code> | The search pattern used for retrieving compiled distribution files. |
| name | <code>StringSetting</code> | The name to use for the browser-bundled output file (.js will be appended). |
| to | <code>StringSetting</code> | The output directory for browser-bundled files. |
| ignore | <code>ArrayableSetting</code> | Module names or file paths which resolve to an empty object ({}) in the bundle instead of their real contents. For a dependency which is only reached because it is the default value of an option you always override (for example a selector engine's default DOM adapter, when you always pass your own), this keeps it (and anything only it requires) out of the bundle, as long as your code never actually reaches the real module by not overriding that option. Matches browserify's b.ignore(file): a module name (also any file inside that package), or a file path with its extension, starting with './' or '/'. |
| exclude | <code>ArrayableSetting</code> | Module names or file paths left out of the bundle entirely; requiring one at runtime throws unless something else provides it (for example a script tag loading it separately). Passed to esbuild's `external` (a module name also covers its subpaths, such as `name/lib/file`). |
| bundles | [<code>Array.&lt;AdditionalBundleConfig&gt;</code>](#module_gulpConfig..AdditionalBundleConfig) | Additional bundles to produce alongside the primary one (name/dist.main/ignore/exclude above) - for example a render-only variant built from a different entry point than the full bundle. Empty by default: a project that never sets this gets exactly the one bundle it always did. |

<a name="module_gulpConfig..AdditionalBundleConfig"></a>

### gulpConfig~AdditionalBundleConfig : <code>Object.&lt;string, Setting&gt;</code>
One additional bundle - everything but `name` falls back to the primary bundle's own value when omitted, so an
additional bundle only has to specify what's actually different about it.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| name | <code>StringSetting</code> | The name for this bundle's output file and standalone export - must be unique among all of a project's bundles. |
| [main] | <code>StringSetting</code> | This bundle's own entry point. Falls back to dist.main when omitted. |
| [ignore] | <code>ArrayableSetting</code> | This bundle's own ignore list. Falls back to browser.ignore when omitted. |
| [exclude] | <code>ArrayableSetting</code> | This bundle's own exclude list. Falls back to browser.exclude when omitted. |

<a name="module_gulpConfig..DistConfig"></a>

### gulpConfig~DistConfig : <code>Object.&lt;string, Setting&gt;</code>
Configurations for building the node distribution files.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| from | <code>StringSetting</code> | The search pattern used for gathering source files for distribution. |
| main | <code>StringSetting</code> | Name of the entry the distribution file. |
| to | <code>StringSetting</code> | The output directory for the distribution files. |

<a name="module_gulpConfig..FontConfig"></a>

### gulpConfig~FontConfig : <code>Object.&lt;string, Setting&gt;</code>
Configurations for copying the font files.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| enabled | <code>BooleanSetting</code> | Toggle copy directory of fonts on. |
| from | <code>StringSetting</code> | Path to search for fonts. |
| to | <code>StringSetting</code> | Path to output fonts. |

<a name="module_gulpConfig..ImageConfig"></a>

### gulpConfig~ImageConfig : <code>Object.&lt;string, Setting&gt;</code>
Configurations to minify and copy the images.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| cacheDir | <code>StringSetting</code> | Where optimized images are cached between runs, so an image that hasn't changed isn't optimized again. An upgrade of sharp or svgo or other settings starts new results. Inside node_modules by default, so it's never committed; old entries aren't pruned, so delete it now and then to start over. |
| enabled | <code>BooleanSetting</code> | Toggle image minify and copy process. Optimizing needs sharp (JPEG, PNG) and/or svgo (SVG) installed in the project; without them the images are copied as they are. |
| from | <code>StringSetting</code> | Path to search for images. |
| jpegQuality | <code>FlagNumberSetting</code> | The JPEG quality (0 to 100) sharp's mozjpeg encoder compresses to. False (the default) uses 75. Raise it (85 is usually indistinguishable from the original) when 75 visibly bands smooth gradients. |
| to | <code>StringSetting</code> | Path to output images. |

<a name="module_gulpConfig..LintConfig"></a>

### gulpConfig~LintConfig : <code>Object.&lt;string, Setting&gt;</code>
Configurations for linting (see [neostandardLint](#module_partials.neostandardLint)).

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| include | <code>ArrayableSetting</code> | Extra folders to lint alongside srcPath, for hand-written code that lives outside it (for example `scripts`). Linted with the same rules, and fixed in place, like srcPath. Empty by default: a project that never sets this lints srcPath only, as before. |
| rules | <code>Object.&lt;string, \*&gt;</code> | ESLint rule overrides layered on top of neostandard's own config, scoped to the same files neostandard itself lints. For a rule that is wrong for your project specifically (for example a test fixture that deliberately contains text neostandard mistakes for a real syntax problem), rather than something to fix in your code. Empty by default: a project that never sets this gets exactly neostandard's own rules, unchanged. Keyed and valued exactly as ESLint's own `rules` object - see https://eslint.org/docs/latest/use/configure/rules. |

<a name="module_gulpConfig..ReadmeConfig"></a>

### gulpConfig~ReadmeConfig : <code>Object.&lt;string, Setting&gt;</code>
Configurations to compile and generate the Readme file.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| enabled | <code>BooleanSetting</code> | Generate the readme from the jsdoc comments, in build and in the readme task. False (the default) keeps a hand-written readme, or none. Independent of docs.enabled: turn on either, both, or neither. |
| file | <code>StringSetting</code> | The name of the output documentation markdown file. |
| from | <code>StringSetting</code> | Location of files to use for compiling documentation into the readme. |
| fromEsm | <code>ArrayableSetting</code> | Additional `.mjs` files to document alongside `from`, converted on the fly since the readme generator only recognizes `.js` files - see 'Configure including ESM files in the generated readme'. Empty by default: a project that never sets this gets exactly the readme it always did. |
| options | <code>ArrayableSetting</code> | Options for formatting the output readme. |
| template | <code>StringSetting</code> | The file which will be pre-fixed to your README.md output. When it doesn't exist, the readme holds only the generated documentation. |
| to | <code>StringSetting</code> | The directory to output the readme file in. |

<a name="module_gulpConfig..DocsConfig"></a>

### gulpConfig~DocsConfig : <code>Object.&lt;string, Setting&gt;</code>
Configurations for generating the HTML documentation of a project's own source, with either TypeDoc (real
TypeScript types) or jsdoc (a modern theme over jsdoc's own classic default) - see docs.method.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| basePath | <code>FlagStringSetting</code> | The path the documentation is served from, such as '/projects/my-lib/docs/' (jsdoc with clean-jsdoc-theme 5.x only). The theme's links start at the site root, so documentation served below it needs this. False (the default) serves it from the site root. |
| bodyHtml | <code>FlagStringSetting</code> | HTML added to every page of the documentation just before `</body>`, with either engine, for example the analytics script the rest of the site has. False (the default) adds nothing. |
| enabled | <code>BooleanSetting</code> | Toggle generating the documentation from the source. Independent of readme.enabled: turn on either, both, or neither. |
| from | <code>ArrayableSetting</code> | The directory holding the source, each folder in it becomes a module (TypeDoc) or is scanned recursively (jsdoc). jsdoc also takes a list of directories and files. |
| gitRevision | <code>FlagStringSetting</code> | The git revision TypeDoc's "Defined in" source links point to (TypeDoc only). False (the default) is TypeDoc's own: the current commit, which changes every page on every commit. A branch name such as 'main' keeps the pages unchanged until the documentation itself changes; '{branch}' is the branch being built. |
| headHtml | <code>FlagStringSetting</code> | HTML added to every page of the documentation just before `</head>`, with either engine. False (the default) adds nothing. |
| inBuild | <code>BooleanSetting</code> | Generate the documentation as part of build (the default). Turn it off to only generate it when you run the docs task yourself (gulp docs), for example when docs.to points into another repository and you only want to publish the documentation of a release. |
| index | <code>StringSetting</code> | The markdown file used as the front page of the documentation. |
| logLevel | <code>StringSetting</code> | How much TypeDoc reports: Verbose, Info, Warn, Error or None. Not used by jsdoc. |
| method | <code>FlagStringSetting</code> | 'typedoc' or 'jsdoc'. False (the default) infers it from typescript.enabled - 'typedoc' when on, 'jsdoc' when off - so an existing TypeScript project's config needs no change to keep working exactly as it already does; set this explicitly to override that inference either way. |
| theme | <code>StringSetting</code> | The jsdoc theme package to use (only meaningful when method is 'jsdoc' - TypeDoc keeps its own default regardless). Defaults to 'clean-jsdoc-theme'. |
| title | <code>StringSetting</code> | The name of the documentation, defaults to the name in the package.json. |
| to | <code>StringSetting</code> | The directory to generate the documentation in (it is cleared first). |
| tsconfig | <code>FlagStringSetting</code> | The tsconfig file to read the source with (TypeDoc only), defaults to the one of typescript.config. |

<a name="module_gulpConfig..SassConfig"></a>

### gulpConfig~SassConfig : <code>Object.&lt;string, Setting&gt;</code>
Configurations to compile and copy the sass files into css.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| enabled | <code>BooleanSetting</code> | Toggle SASS to CSS process on. |
| from | <code>StringSetting</code> | The pattern for finding all sass files. |
| path | <code>StringSetting</code> | The directory were sass files will be stored. |
| to | <code>StringSetting</code> | The destination path for where generated CSS (from SASS files) should go. |

<a name="module_gulpConfig..TestConfig"></a>

### gulpConfig~TestConfig : <code>Object.&lt;string, Setting&gt;</code>
Configurations for running the test suite.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| options | <code>JestTestFlags</code> | Additional flags for programmatically running Jest Cli. |
| path | <code>ArrayableSetting</code> | The directory where Jest test files are stored. By default, stored as *.test.js adjacent to the files they are testing. |
| watch | <code>ArrayableSetting</code> | The search pattern for watching files for changes. |

<a name="module_gulpConfig..TsConfig"></a>

### gulpConfig~TsConfig : <code>Object.&lt;string, Setting&gt;</code>
Configurations for compiling typescript into JS files.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| config | <code>FlagStringSetting</code> | The path the tsconfig file for running typescript or false if no ts file given. |
| enabled | <code>BooleanSetting</code> | Toggle usage of typescript parsing. |
| from | <code>StringSetting</code> | Pattern for finding the TypeScript files. |
| to | <code>StringSetting</code> | Directory where parsed typescript files go. |

<a name="module_gulpConfig..Configurations"></a>

### gulpConfig~Configurations : <code>Object.&lt;string, Setting&gt;</code>
A set of Configurations options defined by Settings.

**Kind**: inner typedef of [<code>gulpConfig</code>](#module_gulpConfig)  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| browser | <code>BrowserConfig</code> | Browser bundling configuration group. |
| cleanPaths | <code>ArrayableSetting</code> | The paths for directories to delete before build. |
| copyFiles | <code>Array.&lt;CopyFilesEntry&gt;</code> | Files to copy elsewhere, run via the copyFiles task - never automatically as part of build, since what this copies is often the live, publicly-reachable version of something (e.g. a bundle), and publishing it should be a deliberate step. |
| dist | <code>DistConfig</code> | Distribution file generation configuration group. |
| docs | <code>DocsConfig</code> | Generate the documentation of a TypeScript project configuration group. |
| fonts | <code>FontConfig</code> | Fonts copy configuration group. |
| images | <code>ImageConfig</code> | Minify and copy the images configuration. |
| lint | <code>LintConfig</code> | Linting configuration group. |
| readme | <code>ReadmeConfig</code> | Build readme files configuration. |
| rootPath | <code>StringSetting</code> | Base directory of the project. |
| sass | <code>SassConfig</code> | Compile CSS from SASS configuration. |
| srcPath | <code>StringSetting</code> | The directory where your source files are stored (the files you manually created). |
| test | <code>TestConfig</code> | Run test suite configuration. |
| typescript | <code>TsConfig</code> | Compile from typescript configuration. |

