import { execFileSync } from 'node:child_process'
import { readdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import ts from 'typescript'

const PROJECT_ROOT = path.resolve(import.meta.dirname, '..')
const SOURCE_ROOT = path.resolve(PROJECT_ROOT, 'src')

interface ImportRef {
  target: string
  imported: string
}

interface LocalExport {
  local: string
}

interface ReExport {
  target: string
  imported: string
}

type ExportEntry = LocalExport | ReExport

interface Position {
  line: number
  column: number
}

interface Trigger extends Position {
  description: string
}

interface ModuleInfo {
  filePath: string
  hasUseClient: boolean
  hasUseServer: boolean
  directive: Position | undefined
  directTrigger: Trigger | undefined
  imports: Map<string, ImportRef>
  exports: Map<string, ExportEntry>
  exportStars: string[]
  useArgs: Array<{ name: string } & Position>
  called: Map<string, Position>
}

function loadServerExports(): { react: Set<string>; reactDom: Set<string> } {
  const script = `process.stdout.write(JSON.stringify({react:Object.keys(require('react')),reactDom:Object.keys(require('react-dom'))}))`
  const raw = execFileSync(process.execPath, ['--conditions=react-server', '-e', script], {
    cwd: PROJECT_ROOT,
    encoding: 'utf8',
  })
  const parsed = JSON.parse(raw) as { react: string[]; reactDom: string[] }
  return { react: new Set(parsed.react), reactDom: new Set(parsed.reactDom) }
}

const SERVER_EXPORTS = loadServerExports()

function isClientReactApi(specifier: string, name: string): boolean {
  if (specifier === 'react') return !SERVER_EXPORTS.react.has(name)
  if (specifier === 'react-dom') return !SERVER_EXPORTS.reactDom.has(name)
  return false
}

async function isFile(filePath: string): Promise<boolean> {
  try {
    return (await stat(filePath)).isFile()
  } catch {
    return false
  }
}

async function listSourceFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })

  const nested = await Promise.all(
    entries.map(async (entry) => {
      const filePath = path.join(dir, entry.name)
      if (entry.isDirectory()) return listSourceFiles(filePath)
      if (!/\.(ts|tsx)$/.test(entry.name)) return []
      if (entry.name.endsWith('.css.ts') || entry.name.endsWith('.d.ts')) return []
      return [filePath]
    })
  )

  return nested.flat()
}

async function resolveLocal(importer: string, specifier: string): Promise<string | undefined> {
  const base = path.resolve(path.dirname(importer), specifier)

  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}/index.ts`,
    `${base}/index.tsx`,
  ]) {
    if (await isFile(candidate)) return candidate
  }

  return undefined
}

async function parseModule(filePath: string): Promise<ModuleInfo> {
  const sourceText = await readFile(filePath, 'utf-8')
  const sourceFile = ts.createSourceFile(
    filePath,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  )
  const firstStatement = sourceFile.statements[0]
  const hasDirective = (name: string): boolean =>
    firstStatement !== undefined &&
    ts.isExpressionStatement(firstStatement) &&
    ts.isStringLiteral(firstStatement.expression) &&
    firstStatement.expression.text === name
  const positionOf = (node: ts.Node): Position => {
    const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile))
    return { line: line + 1, column: character + 1 }
  }
  const imports = new Map<string, ImportRef>()
  const reactBindings = new Map<string, { specifier: string; imported: string }>()
  const reactNamespaces = new Map<string, string>()
  const exports = new Map<string, ExportEntry>()
  const exportStars: string[] = []
  const useArgs: Array<{ name: string } & Position> = []
  const called = new Map<string, Position>()
  let directTrigger: Trigger | undefined

  const recordDirect = (node: ts.Node, description: string): void => {
    directTrigger ??= { ...positionOf(node), description }
  }

  const addLocalImport = async (
    localName: string,
    imported: string,
    specifier: string
  ): Promise<void> => {
    const target = await resolveLocal(filePath, specifier)
    if (target !== undefined) imports.set(localName, { target, imported })
  }

  const recordUseArgument = (node: ts.CallExpression): void => {
    const argument = node.arguments[0]
    if (argument !== undefined && ts.isIdentifier(argument)) {
      useArgs.push({ name: argument.text, ...positionOf(argument) })
    }
  }

  for (const statement of sourceFile.statements) {
    if (
      ts.isImportDeclaration(statement) &&
      statement.importClause &&
      !statement.importClause.isTypeOnly
    ) {
      const specifier = ts.isStringLiteral(statement.moduleSpecifier)
        ? statement.moduleSpecifier.text
        : ''
      const bindings = statement.importClause.namedBindings
      const isReact = specifier === 'react' || specifier === 'react-dom'
      if (isReact) {
        if (bindings && ts.isNamedImports(bindings)) {
          for (const element of bindings.elements) {
            if (element.isTypeOnly) continue
            const imported = (element.propertyName ?? element.name).text
            if (isClientReactApi(specifier, imported)) {
              recordDirect(
                element,
                `missing 'use client' directive: uses client-only React API "${imported}"`
              )
            }
            reactBindings.set(element.name.text, { specifier, imported })
          }
        }
        if (bindings && ts.isNamespaceImport(bindings)) {
          reactNamespaces.set(bindings.name.text, specifier)
        }
        if (statement.importClause.name !== undefined) {
          reactNamespaces.set(statement.importClause.name.text, specifier)
        }
      } else if (specifier.startsWith('.')) {
        if (statement.importClause.name !== undefined) {
          await addLocalImport(statement.importClause.name.text, 'default', specifier)
        }
        if (bindings && ts.isNamedImports(bindings)) {
          for (const element of bindings.elements) {
            if (element.isTypeOnly) continue
            const imported = (element.propertyName ?? element.name).text
            await addLocalImport(element.name.text, imported, specifier)
          }
        }
      }
    } else if (ts.isExportDeclaration(statement) && !statement.isTypeOnly) {
      const specifier =
        statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)
          ? statement.moduleSpecifier.text
          : undefined
      if (statement.exportClause && ts.isNamedExports(statement.exportClause)) {
        for (const element of statement.exportClause.elements) {
          if (element.isTypeOnly) continue
          const exported = element.name.text
          const local = (element.propertyName ?? element.name).text
          if (specifier === 'react' || specifier === 'react-dom') {
            if (isClientReactApi(specifier, local)) {
              recordDirect(
                element,
                `missing 'use client' directive: re-exports client-only React API "${local}"`
              )
            }
          } else if (specifier !== undefined && specifier.startsWith('.')) {
            const target = await resolveLocal(filePath, specifier)
            if (target !== undefined) exports.set(exported, { target, imported: local })
          } else {
            exports.set(exported, { local })
          }
        }
      } else if (specifier !== undefined && specifier.startsWith('.')) {
        const target = await resolveLocal(filePath, specifier)
        if (target !== undefined) exportStars.push(target)
      }
    } else if (ts.isExportAssignment(statement) && !statement.isExportEquals) {
      if (ts.isIdentifier(statement.expression)) {
        exports.set('default', { local: statement.expression.text })
      }
    } else if (ts.canHaveModifiers(statement)) {
      const modifiers = ts.getModifiers(statement) ?? []
      const isExported = modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
      if (!isExported) continue
      if (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) {
        if (statement.name !== undefined) {
          exports.set(statement.name.text, { local: statement.name.text })
        }
      } else if (ts.isVariableStatement(statement)) {
        for (const declaration of statement.declarationList.declarations) {
          if (ts.isIdentifier(declaration.name)) {
            exports.set(declaration.name.text, { local: declaration.name.text })
          }
        }
      }
    }
  }

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const localName = node.expression.text
      if (!called.has(localName)) called.set(localName, positionOf(node.expression))
      const binding = reactBindings.get(localName)
      if (binding !== undefined && binding.specifier === 'react' && binding.imported === 'use') {
        recordUseArgument(node)
      }
    }
    if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression)) {
      const specifier = reactNamespaces.get(node.expression.text)
      if (specifier !== undefined) {
        const api = node.name.text
        if (isClientReactApi(specifier, api)) {
          recordDirect(
            node.name,
            `missing 'use client' directive: uses client-only React API "${api}"`
          )
        }
        if (
          specifier === 'react' &&
          api === 'use' &&
          ts.isCallExpression(node.parent) &&
          node.parent.expression === node
        ) {
          recordUseArgument(node.parent)
        }
      }
    }
    if (
      ts.isJsxAttribute(node) &&
      node.initializer &&
      /^on[A-Z]/.test(node.name.getText(sourceFile))
    ) {
      const expression = ts.isJsxExpression(node.initializer)
        ? node.initializer.expression
        : undefined
      const isNullish =
        expression === undefined ||
        (ts.isIdentifier(expression) && expression.text === 'undefined') ||
        expression.kind === ts.SyntaxKind.NullKeyword
      if (!isNullish) {
        recordDirect(
          node.name,
          `missing 'use client' directive: renders event handler "${node.name.getText(sourceFile)}"`
        )
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)

  return {
    filePath,
    hasUseClient: hasDirective('use client'),
    hasUseServer: hasDirective('use server'),
    directive:
      firstStatement !== undefined && hasDirective('use client')
        ? positionOf(firstStatement)
        : undefined,
    directTrigger,
    imports,
    exports,
    exportStars,
    useArgs,
    called,
  }
}

function resolveExport(
  modules: Map<string, ModuleInfo>,
  filePath: string,
  name: string,
  seen = new Set<string>()
): string | undefined {
  const key = `${filePath}#${name}`
  if (seen.has(key)) return undefined
  seen.add(key)
  const info = modules.get(filePath)
  if (info === undefined) return undefined
  const entry = info.exports.get(name)
  if (entry !== undefined) {
    if ('target' in entry) return resolveExport(modules, entry.target, entry.imported, seen)
    if (entry.local === 'default') return filePath
    const imported = info.imports.get(entry.local)
    if (imported !== undefined) {
      return resolveExport(modules, imported.target, imported.imported, seen)
    }
    return filePath
  }
  for (const target of info.exportStars) {
    const found = resolveExport(modules, target, name, seen)
    if (found !== undefined) return found
  }
  return undefined
}

function resolveLocalBinding(
  modules: Map<string, ModuleInfo>,
  filePath: string,
  localName: string
): string | undefined {
  const info = modules.get(filePath)
  if (info === undefined) return undefined
  const imported = info.imports.get(localName)
  if (imported !== undefined) return resolveExport(modules, imported.target, imported.imported)
  return resolveExport(modules, filePath, localName)
}

async function findDirectiveViolations(): Promise<string[]> {
  const files = await listSourceFiles(SOURCE_ROOT)
  const modules = new Map(
    await Promise.all(
      files.map(async (filePath) => [filePath, await parseModule(filePath)] as const)
    )
  )
  const resolvedImports = new Map(
    await Promise.all(
      files.map(async (filePath) => {
        const info = modules.get(filePath)
        const resolved = new Map<string, string | undefined>()
        if (info !== undefined) {
          for (const localName of info.imports.keys()) {
            resolved.set(localName, resolveLocalBinding(modules, filePath, localName))
          }
        }
        return [filePath, resolved] as const
      })
    )
  )
  const client = new Map<string, Trigger>()
  for (const filePath of files) {
    const trigger = modules.get(filePath)?.directTrigger
    if (trigger !== undefined) client.set(filePath, trigger)
  }

  let changed = true
  while (changed) {
    changed = false
    for (const filePath of files) {
      if (client.has(filePath)) continue
      const info = modules.get(filePath)
      const targetImports = resolvedImports.get(filePath)
      if (info === undefined || targetImports === undefined) continue

      let trigger: Trigger | undefined
      for (const [name, position] of info.called) {
        const target = targetImports.get(name)
        if (target !== undefined && client.has(target)) {
          trigger = {
            ...position,
            description: `missing 'use client' directive: calls "${name}", which reaches client-only React APIs`,
          }
          break
        }
      }
      if (trigger === undefined) {
        for (const argument of info.useArgs) {
          const target = targetImports.get(argument.name)
          if (target !== undefined && client.has(target)) {
            trigger = {
              line: argument.line,
              column: argument.column,
              description: `missing 'use client' directive: reads context "${argument.name}" with use()`,
            }
            break
          }
        }
      }
      if (trigger !== undefined) {
        client.set(filePath, trigger)
        changed = true
      }
    }
  }

  const violations: string[] = []
  for (const info of modules.values()) {
    const trigger = client.get(info.filePath)
    if (trigger !== undefined && !info.hasUseClient && !info.hasUseServer) {
      violations.push(`${info.filePath}:${trigger.line}:${trigger.column} ${trigger.description}`)
    } else if (trigger === undefined && info.hasUseClient && info.directive !== undefined) {
      violations.push(
        `${info.filePath}:${info.directive.line}:${info.directive.column} unnecessary 'use client' directive: module reaches no client-only React API`
      )
    }
  }
  return violations.toSorted()
}

let cachedViolations: Promise<string[]> | undefined

function violationsByFile(): Promise<string[]> {
  cachedViolations ??= findDirectiveViolations()
  return cachedViolations
}

export async function checkUseClient(filePath: string): Promise<string[] | undefined> {
  const fileExtension = path.extname(filePath).toLowerCase()
  if (fileExtension !== '.ts' && fileExtension !== '.tsx') return
  if (!(await isFile(filePath))) return

  const violations = await violationsByFile()
  return violations.filter((violation) => violation.startsWith(`${filePath}:`))
}

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const filePath = args[0] ? path.resolve(args[0]) : undefined

  const files = filePath !== undefined ? [filePath] : await listSourceFiles(SOURCE_ROOT)

  const violations = (await Promise.all(files.map((filePath) => checkUseClient(filePath)))).flatMap(
    (result) => result ?? []
  )

  if (violations.length === 0) return

  // eslint-disable-next-line no-console
  console.error(violations.join('\n'))

  process.exit(1)
}

if (import.meta.main) {
  await main()
}
