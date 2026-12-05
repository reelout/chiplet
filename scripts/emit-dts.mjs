import { cpSync, globSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const configPath = ts.findConfigFile(
  process.cwd(),
  ts.sys.fileExists,
  'tsconfig.json'
)

if (configPath === undefined) {
  throw new Error('No tsconfig.json found.')
}

const host = {
  ...ts.sys,
  onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
    throw new Error(
      ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')
    )
  },
}

const parsed = ts.getParsedCommandLineOfConfigFile(configPath, {}, host)

if (parsed === undefined) {
  throw new Error('Failed to parse tsconfig.json.')
}

// Mirror the rollup input so every emitted module in 'dist' gets a sibling
// declaration file. The single tsconfig.json provides every compiler option;
// only the emission flags are overridden here, which keeps the repo free of
// a second 'tsconfig.build.json'.
const fileNames = globSync('./src/**/*.{ts,tsx}', { exclude: ['**/*.d.ts'] })

const options = {
  ...parsed.options,
  declaration: true,
  declarationMap: true,
  emitDeclarationOnly: true,
  incremental: false,
  noEmit: false,
  outDir: path.resolve('dist'),
  rootDir: path.resolve('src'),
}

const program = ts.createProgram(
  fileNames,
  options,
  ts.createCompilerHost(options)
)

const report = (diagnostics) => {
  for (const diagnostic of diagnostics) {
    const message = ts.flattenDiagnosticMessageText(
      diagnostic.messageText,
      '\n'
    )

    if (diagnostic.file !== undefined && diagnostic.start !== undefined) {
      const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(
        diagnostic.start
      )

      process.stderr.write(
        `${diagnostic.file.fileName}:${line + 1}:${character + 1} - ${message}\n`
      )
    } else {
      process.stderr.write(`${message}\n`)
    }
  }
}

const preEmitDiagnostics = [
  ...parsed.errors,
  ...ts.getPreEmitDiagnostics(program),
]

report(preEmitDiagnostics)

if (preEmitDiagnostics.length > 0) {
  process.exitCode = 1

  throw new Error('Type-checking failed; no declarations were emitted.')
}

// The 'true' argument restricts the emission to declaration files, so no
// JavaScript is written even for the compiled 'positioning.css.ts' module.
const result = program.emit(undefined, undefined, undefined, true)

report(result.diagnostics)

if (result.emitSkipped || result.diagnostics.length > 0) {
  process.exitCode = 1

  throw new Error('Emitting declarations failed.')
}

// Declaration inputs such as 'src/types/svg.d.ts' are not re-emitted by
// 'tsc'. They are copied verbatim so the emitted tree stays self-contained
// should emitted declarations ever reference them by path. The
// development-only 'src/vite-env.d.ts' stays out of 'dist'.
for (const file of globSync('./src/**/*.d.ts', {
  exclude: ['**/vite-env.d.ts'],
})) {
  const destination = path.join('dist', path.relative('src', file))

  mkdirSync(path.dirname(destination), { recursive: true })
  cpSync(file, destination)
}

process.stdout.write(
  `Emitted declarations for ${fileNames.length} modules into 'dist'.\n`
)
