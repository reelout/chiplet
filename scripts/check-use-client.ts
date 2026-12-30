import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { readdir, readFile, realpath, stat } from 'node:fs/promises'
import path from 'node:path'
import ts from 'typescript'

const PROJECT_ROOT = realpathSync(path.resolve(import.meta.dirname, '..'))
const SOURCE_ROOT = path.resolve(PROJECT_ROOT, 'src')
const REACT_SPECIFIERS = ['react', 'react-dom', 'react-dom/client']

interface LocalImportBinding {
  target: string
  imported: string
}

interface ReactBinding {
  specifier: string
  imported: string
}

interface Position {
  line: number
  column: number
}

interface Trigger extends Position {
  description: string
}

interface CallTarget extends Position {
  kind: 'identifier' | 'member'
  object: string | undefined
  name: string
}

interface CallSite {
  target: CallTarget
  argument: CallTarget | undefined
}

interface ContextCandidate {
  localName: string
  target: CallTarget
}

interface DestructuringCandidate extends Position {
  localName: string
  sourceName: string
  propertyName: string
  isRest: boolean
}

type ExportEntry =
  | { kind: 'local'; local: string }
  | { kind: 'self' }
  | { kind: 'reexport'; target: string; imported: string }
  | { kind: 'react'; specifier: string; imported: string }
  | { kind: 'namespace'; target: string }

type ResolvedBinding =
  | { kind: 'module'; filePath: string; exportName: string }
  | { kind: 'react'; specifier: string; api: string }
  | { kind: 'reactNamespace'; specifier: string }
  | { kind: 'namespace'; filePath: string }

interface ModuleInfo {
  filePath: string
  hasUseClient: boolean
  directive: Position | undefined
  directTrigger: Trigger | undefined
  imports: Map<string, LocalImportBinding>
  reactBindings: Map<string, ReactBinding>
  reactNamespaces: Map<string, string>
  exports: Map<string, ExportEntry>
  exportPositions: Map<string, Position>
  localBindings: Map<string, ResolvedBinding>
  defaultExpressionTarget: CallTarget | undefined
  exportStars: string[]
  exportStarPositions: Map<string, Position>
  reactExportStars: string[]
  reactExportStarPositions: Map<string, Position>
  contexts: Set<string>
  contextCandidates: ContextCandidate[]
  destructuringCandidates: DestructuringCandidate[]
  calls: CallSite[]
  references: CallTarget[]
}

interface ReactExportSurface {
  server: Set<string>
  client: Set<string>
}

function loadReactExports(conditions: string[]): Map<string, Set<string>> {
  const script = `const result={};for(const specifier of ${JSON.stringify(REACT_SPECIFIERS)}){try{result[specifier]=Object.keys(require(specifier))}catch{result[specifier]=[]}}process.stdout.write(JSON.stringify(result))`
  const raw = execFileSync(process.execPath, [...conditions, '-e', script], {
    cwd: PROJECT_ROOT,
    encoding: 'utf8',
  })
  const parsed = JSON.parse(raw) as Record<string, string[]>
  return new Map(Object.entries(parsed).map(([specifier, names]) => [specifier, new Set(names)]))
}

function loadReactExportSurfaces(): Map<string, ReactExportSurface> {
  const server = loadReactExports(['--conditions=react-server'])
  const client = loadReactExports([])
  return new Map(
    REACT_SPECIFIERS.map((specifier) => [
      specifier,
      {
        server: server.get(specifier) ?? new Set<string>(),
        client: client.get(specifier) ?? new Set<string>(),
      },
    ])
  )
}

const REACT_EXPORT_SURFACES = loadReactExportSurfaces()

function isReactSpecifier(specifier: string): boolean {
  return REACT_EXPORT_SURFACES.has(specifier)
}

function isClientReactApi(specifier: string, api: string): boolean {
  const surface = REACT_EXPORT_SURFACES.get(specifier)
  if (surface === undefined) return false
  return !surface.server.has(api) && surface.client.has(api)
}

async function isFile(filePath: string): Promise<boolean> {
  try {
    return (await stat(filePath)).isFile()
  } catch {
    return false
  }
}

async function canonicalPath(filePath: string): Promise<string> {
  const resolved = path.resolve(filePath)
  try {
    return await realpath(resolved)
  } catch {
    return resolved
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

function collectBindingNames(name: ts.BindingName): string[] {
  if (ts.isIdentifier(name)) return [name.text]
  return name.elements.flatMap((element) => {
    if (ts.isOmittedExpression(element)) return []
    return collectBindingNames(element.name)
  })
}

function propertyNameText(name: ts.PropertyName): string | undefined {
  if (
    ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNoSubstitutionTemplateLiteral(name)
  ) {
    return name.text
  }
  if (ts.isComputedPropertyName(name) && ts.isStringLiteralLike(name.expression)) {
    return name.expression.text
  }
  return undefined
}

function unwrapExpression(expression: ts.Expression): ts.Expression {
  let current = expression
  while (
    ts.isParenthesizedExpression(current) ||
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isNonNullExpression(current) ||
    ts.isTypeAssertionExpression(current)
  ) {
    current = current.expression
  }
  return current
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
  const callTargetOf = (expression: ts.Expression): CallTarget | undefined => {
    if (ts.isIdentifier(expression)) {
      return {
        kind: 'identifier',
        object: undefined,
        name: expression.text,
        ...positionOf(expression),
      }
    }
    if (ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.expression)) {
      return {
        kind: 'member',
        object: expression.expression.text,
        name: expression.name.text,
        ...positionOf(expression.name),
      }
    }
    if (
      ts.isElementAccessExpression(expression) &&
      ts.isIdentifier(expression.expression) &&
      ts.isStringLiteralLike(expression.argumentExpression)
    ) {
      return {
        kind: 'member',
        object: expression.expression.text,
        name: expression.argumentExpression.text,
        ...positionOf(expression.argumentExpression),
      }
    }
    return undefined
  }
  const imports = new Map<string, LocalImportBinding>()
  const reactBindings = new Map<string, ReactBinding>()
  const reactNamespaces = new Map<string, string>()
  const exports = new Map<string, ExportEntry>()
  const exportPositions = new Map<string, Position>()
  const localBindings = new Map<string, ResolvedBinding>()
  let defaultExpressionTarget: CallTarget | undefined
  const exportStars: string[] = []
  const exportStarPositions = new Map<string, Position>()
  const reactExportStars: string[] = []
  const reactExportStarPositions = new Map<string, Position>()
  const contexts = new Set<string>()
  const contextCandidates: ContextCandidate[] = []
  const destructuringCandidates: DestructuringCandidate[] = []
  const calls: CallSite[] = []
  const references: CallTarget[] = []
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
      if (isReactSpecifier(specifier)) {
        if (bindings && ts.isNamedImports(bindings)) {
          for (const element of bindings.elements) {
            if (element.isTypeOnly) continue
            const imported = (element.propertyName ?? element.name).text
            if (imported === 'default') {
              reactNamespaces.set(element.name.text, specifier)
              continue
            }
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
        if (bindings && ts.isNamespaceImport(bindings)) {
          await addLocalImport(bindings.name.text, '*', specifier)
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
          exportPositions.set(exported, positionOf(element))
          if (specifier !== undefined && isReactSpecifier(specifier)) {
            if (local === 'default') {
              exports.set(exported, { kind: 'react', specifier, imported: '*' })
            } else {
              if (isClientReactApi(specifier, local)) {
                recordDirect(
                  element,
                  `missing 'use client' directive: re-exports client-only React API "${local}"`
                )
              }
              exports.set(exported, { kind: 'react', specifier, imported: local })
            }
          } else if (specifier !== undefined && specifier.startsWith('.')) {
            const target = await resolveLocal(filePath, specifier)
            if (target !== undefined) {
              exports.set(exported, { kind: 'reexport', target, imported: local })
            }
          } else if (specifier === undefined) {
            exports.set(exported, { kind: 'local', local })
          }
        }
      } else if (statement.exportClause && ts.isNamespaceExport(statement.exportClause)) {
        if (specifier !== undefined) {
          if (isReactSpecifier(specifier)) {
            exports.set(statement.exportClause.name.text, {
              kind: 'react',
              specifier,
              imported: '*',
            })
          } else if (specifier.startsWith('.')) {
            const target = await resolveLocal(filePath, specifier)
            if (target !== undefined) {
              exports.set(statement.exportClause.name.text, { kind: 'namespace', target })
            }
          }
        }
      } else if (specifier !== undefined) {
        if (isReactSpecifier(specifier)) {
          reactExportStars.push(specifier)
          reactExportStarPositions.set(
            specifier,
            positionOf(statement.moduleSpecifier ?? statement)
          )
        } else if (specifier.startsWith('.')) {
          const target = await resolveLocal(filePath, specifier)
          if (target !== undefined) {
            exportStars.push(target)
            exportStarPositions.set(target, positionOf(statement.moduleSpecifier ?? statement))
          }
        }
      }
    } else if (ts.isExportAssignment(statement) && !statement.isExportEquals) {
      const expression = unwrapExpression(statement.expression)
      if (ts.isIdentifier(expression)) {
        exports.set('default', { kind: 'local', local: expression.text })
        exportPositions.set('default', positionOf(expression))
      } else {
        exports.set('default', { kind: 'self' })
        exportPositions.set('default', positionOf(expression))
        if (ts.isCallExpression(expression)) {
          const target = callTargetOf(expression.expression)
          if (target !== undefined) contextCandidates.push({ localName: 'default', target })
        } else {
          const target = callTargetOf(expression)
          if (target?.kind === 'member' && target.object !== undefined) {
            const specifier = reactNamespaces.get(target.object)
            if (specifier !== undefined) {
              exports.set(
                'default',
                target.name === 'default'
                  ? { kind: 'react', specifier, imported: '*' }
                  : { kind: 'react', specifier, imported: target.name }
              )
            } else {
              defaultExpressionTarget = target
            }
          }
        }
      }
    } else if (ts.isVariableStatement(statement)) {
      const modifiers = ts.getModifiers(statement) ?? []
      const isExported = modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
      for (const declaration of statement.declarationList.declarations) {
        if (declaration.initializer !== undefined && ts.isIdentifier(declaration.name)) {
          const initializer = unwrapExpression(declaration.initializer)
          if (ts.isCallExpression(initializer)) {
            const target = callTargetOf(initializer.expression)
            if (target !== undefined) {
              contextCandidates.push({ localName: declaration.name.text, target })
            }
          }
        }
        if (isExported) {
          for (const name of collectBindingNames(declaration.name)) {
            exports.set(name, { kind: 'local', local: name })
          }
        }
      }
    } else if (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) {
      const modifiers = ts.getModifiers(statement) ?? []
      const isExported = modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
      const isDefault = modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword)
      if (isDefault) {
        exports.set(
          'default',
          statement.name !== undefined
            ? { kind: 'local', local: statement.name.text }
            : { kind: 'self' }
        )
      } else if (isExported && statement.name !== undefined) {
        exports.set(statement.name.text, { kind: 'local', local: statement.name.text })
      }
    }
  }

  const isNullishExpression = (expression: ts.Expression): boolean =>
    (ts.isIdentifier(expression) && expression.text === 'undefined') ||
    expression.kind === ts.SyntaxKind.NullKeyword

  const isReferenceIdentifier = (node: ts.Identifier): boolean => {
    if (ts.isPartOfTypeNode(node)) return false
    const parent = node.parent
    if (parent === undefined) return false
    if (ts.isTypeNode(parent)) return false
    if (
      ts.isImportDeclaration(parent) ||
      ts.isImportClause(parent) ||
      ts.isImportSpecifier(parent) ||
      ts.isNamespaceImport(parent) ||
      ts.isExportDeclaration(parent) ||
      ts.isExportSpecifier(parent) ||
      ts.isNamespaceExport(parent)
    ) {
      return false
    }
    if (ts.isVariableDeclaration(parent) && parent.name === node) return false
    if (ts.isBindingElement(parent) && (parent.name === node || parent.propertyName === node)) {
      return false
    }
    if (ts.isParameter(parent) && parent.name === node) return false
    if (ts.isFunctionDeclaration(parent) && parent.name === node) return false
    if (ts.isFunctionExpression(parent) && parent.name === node) return false
    if (ts.isClassDeclaration(parent) && parent.name === node) return false
    if (ts.isClassExpression(parent) && parent.name === node) return false
    if (ts.isPropertyAccessExpression(parent) && parent.name === node) return false
    if (ts.isQualifiedName(parent)) return false
    if (ts.isPropertyAssignment(parent) && parent.name === node) return false
    if (ts.isPropertySignature(parent) && parent.name === node) return false
    if (ts.isPropertyDeclaration(parent) && parent.name === node) return false
    if (ts.isMethodSignature(parent) && parent.name === node) return false
    if (ts.isMethodDeclaration(parent) && parent.name === node) return false
    if (ts.isGetAccessorDeclaration(parent) && parent.name === node) return false
    if (ts.isSetAccessorDeclaration(parent) && parent.name === node) return false
    if (ts.isEnumMember(parent) && parent.name === node) return false
    if (ts.isJsxAttribute(parent) && parent.name === node) return false
    if (
      ts.isJsxOpeningElement(parent) ||
      ts.isJsxSelfClosingElement(parent) ||
      ts.isJsxClosingElement(parent)
    ) {
      return false
    }
    if (
      ts.isLabeledStatement(parent) ||
      ts.isBreakStatement(parent) ||
      ts.isContinueStatement(parent)
    ) {
      return false
    }
    if (ts.isCallExpression(parent) && parent.expression === node) return false
    return true
  }

  const isEventHandlerKey = (name: string): boolean => /^on[A-Z]/.test(name)

  const visit = (node: ts.Node): void => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isObjectBindingPattern(node.name) &&
      node.initializer !== undefined
    ) {
      const initializer = unwrapExpression(node.initializer)
      if (ts.isIdentifier(initializer)) {
        for (const element of node.name.elements) {
          if (!ts.isIdentifier(element.name)) continue
          if (element.dotDotDotToken !== undefined) {
            destructuringCandidates.push({
              localName: element.name.text,
              sourceName: initializer.text,
              propertyName: '*',
              isRest: true,
              ...positionOf(element.name),
            })
            continue
          }
          const propertyName = element.propertyName
          const importedName =
            propertyName === undefined
              ? element.name.text
              : ts.isIdentifier(propertyName) || ts.isStringLiteralLike(propertyName)
                ? propertyName.text
                : undefined
          if (importedName === undefined) continue
          destructuringCandidates.push({
            localName: element.name.text,
            sourceName: initializer.text,
            propertyName: importedName,
            isRest: false,
            ...positionOf(element),
          })
        }
      }
    }
    if (ts.isCallExpression(node)) {
      const target = callTargetOf(node.expression)
      if (target !== undefined) {
        const firstArgument = node.arguments[0]
        calls.push({
          target,
          argument: firstArgument !== undefined ? callTargetOf(firstArgument) : undefined,
        })
      }
    }
    if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression)) {
      const specifier = reactNamespaces.get(node.expression.text)
      if (specifier !== undefined && isClientReactApi(specifier, node.name.text)) {
        recordDirect(
          node.name,
          `missing 'use client' directive: uses client-only React API "${node.name.text}"`
        )
      }
      references.push({
        kind: 'member',
        object: node.expression.text,
        name: node.name.text,
        ...positionOf(node.name),
      })
    }
    if (
      ts.isElementAccessExpression(node) &&
      ts.isIdentifier(node.expression) &&
      ts.isStringLiteralLike(node.argumentExpression)
    ) {
      const specifier = reactNamespaces.get(node.expression.text)
      const api = node.argumentExpression.text
      if (specifier !== undefined && isClientReactApi(specifier, api)) {
        recordDirect(
          node.argumentExpression,
          `missing 'use client' directive: uses client-only React API "${api}"`
        )
      }
      references.push({
        kind: 'member',
        object: node.expression.text,
        name: api,
        ...positionOf(node.argumentExpression),
      })
    }
    if (ts.isIdentifier(node) && ts.isExpression(node) && isReferenceIdentifier(node)) {
      references.push({
        kind: 'identifier',
        object: undefined,
        name: node.text,
        ...positionOf(node),
      })
    }
    if (ts.isJsxAttribute(node) && isEventHandlerKey(node.name.getText(sourceFile))) {
      const initializer = node.initializer
      const isNullish =
        initializer !== undefined &&
        ts.isJsxExpression(initializer) &&
        (initializer.expression === undefined || isNullishExpression(initializer.expression))
      if (!isNullish) {
        recordDirect(
          node.name,
          `missing 'use client' directive: renders event handler "${node.name.getText(sourceFile)}"`
        )
      }
    }
    if (ts.isJsxSpreadAttribute(node) && ts.isObjectLiteralExpression(node.expression)) {
      for (const property of node.expression.properties) {
        if (
          ts.isPropertyAssignment(property) ||
          ts.isShorthandPropertyAssignment(property) ||
          ts.isMethodDeclaration(property) ||
          ts.isGetAccessorDeclaration(property) ||
          ts.isSetAccessorDeclaration(property)
        ) {
          const name = propertyNameText(property.name)
          if (name === undefined || !isEventHandlerKey(name)) continue
          if (ts.isPropertyAssignment(property) && isNullishExpression(property.initializer)) {
            continue
          }
          recordDirect(
            property.name,
            `missing 'use client' directive: renders event handler "${name}"`
          )
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)

  return {
    filePath,
    hasUseClient: hasDirective('use client'),
    directive:
      firstStatement !== undefined && hasDirective('use client')
        ? positionOf(firstStatement)
        : undefined,
    directTrigger,
    imports,
    reactBindings,
    reactNamespaces,
    exports,
    exportPositions,
    localBindings,
    defaultExpressionTarget,
    exportStars,
    exportStarPositions,
    reactExportStars,
    reactExportStarPositions,
    contexts,
    contextCandidates,
    destructuringCandidates,
    calls,
    references,
  }
}

async function loadModules(rootFiles: string[]): Promise<Map<string, ModuleInfo>> {
  const modules = new Map<string, ModuleInfo>()
  let pending = new Set(rootFiles)

  while (pending.size > 0) {
    const batch = [...pending]
    const batchSet = new Set(batch)
    pending = new Set()
    const parsed = await Promise.all(
      batch.map(async (filePath) => [filePath, await parseModule(filePath)] as const)
    )
    for (const [filePath, info] of parsed) {
      if (modules.has(filePath)) continue
      modules.set(filePath, info)
      const dependencies = new Set<string>()
      for (const imported of info.imports.values()) dependencies.add(imported.target)
      for (const target of info.exportStars) dependencies.add(target)
      for (const entry of info.exports.values()) {
        if (entry.kind === 'reexport' || entry.kind === 'namespace') {
          dependencies.add(entry.target)
        }
      }
      for (const dependency of dependencies) {
        if (!modules.has(dependency) && !batchSet.has(dependency)) pending.add(dependency)
      }
    }
  }

  return modules
}

function resolveExport(
  modules: Map<string, ModuleInfo>,
  filePath: string,
  name: string,
  seen = new Set<string>()
): ResolvedBinding | undefined {
  const key = `${filePath}#${name}`
  if (seen.has(key)) return undefined
  seen.add(key)
  const info = modules.get(filePath)
  if (info === undefined) return undefined
  const entry = info.exports.get(name)
  if (entry !== undefined) {
    switch (entry.kind) {
      case 'local': {
        const imported = info.imports.get(entry.local)
        if (imported !== undefined) {
          if (imported.imported === '*') {
            return { kind: 'namespace', filePath: imported.target }
          }
          return resolveExport(modules, imported.target, imported.imported, seen)
        }
        const reactBinding = info.reactBindings.get(entry.local)
        if (reactBinding !== undefined) {
          return { kind: 'react', specifier: reactBinding.specifier, api: reactBinding.imported }
        }
        const reactSpecifier = info.reactNamespaces.get(entry.local)
        if (reactSpecifier !== undefined) {
          return { kind: 'reactNamespace', specifier: reactSpecifier }
        }
        const localBinding = info.localBindings.get(entry.local)
        if (localBinding !== undefined) return localBinding
        return { kind: 'module', filePath, exportName: entry.local }
      }
      case 'self': {
        const localBinding = info.localBindings.get('default')
        if (localBinding !== undefined) return localBinding
        return { kind: 'module', filePath, exportName: name }
      }
      case 'reexport': {
        if (entry.imported === '*') return { kind: 'namespace', filePath: entry.target }
        return resolveExport(modules, entry.target, entry.imported, seen)
      }
      case 'react': {
        if (entry.imported === '*') return { kind: 'reactNamespace', specifier: entry.specifier }
        return { kind: 'react', specifier: entry.specifier, api: entry.imported }
      }
      case 'namespace':
        return { kind: 'namespace', filePath: entry.target }
    }
  }
  for (const target of info.exportStars) {
    const found = resolveExport(modules, target, name, seen)
    if (found !== undefined) return found
  }
  for (const specifier of info.reactExportStars) {
    const surface = REACT_EXPORT_SURFACES.get(specifier)
    if (surface !== undefined && (surface.server.has(name) || surface.client.has(name))) {
      return { kind: 'react', specifier, api: name }
    }
  }
  return undefined
}

function resolveCallTarget(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>,
  target: CallTarget
): ResolvedBinding | undefined {
  if (target.kind === 'identifier') {
    const reactBinding = info.reactBindings.get(target.name)
    if (reactBinding !== undefined) {
      return { kind: 'react', specifier: reactBinding.specifier, api: reactBinding.imported }
    }
    return bindings.get(target.name)
  }
  if (target.object === undefined) return undefined
  const reactSpecifier = info.reactNamespaces.get(target.object)
  if (reactSpecifier !== undefined) {
    return { kind: 'react', specifier: reactSpecifier, api: target.name }
  }
  const binding = bindings.get(target.object)
  if (binding?.kind === 'namespace') {
    return resolveExport(modules, binding.filePath, target.name)
  }
  if (binding?.kind === 'reactNamespace') {
    return { kind: 'react', specifier: binding.specifier, api: target.name }
  }
  return undefined
}

function isContextBinding(modules: Map<string, ModuleInfo>, binding: ResolvedBinding): boolean {
  if (binding.kind !== 'module') return false
  const info = modules.get(binding.filePath)
  return info !== undefined && info.contexts.has(binding.exportName)
}

function displayTarget(target: CallTarget): string {
  return target.object !== undefined ? `${target.object}.${target.name}` : target.name
}

function getClientReactApiExports(
  modules: Map<string, ModuleInfo>,
  filePath: string,
  seen = new Set<string>()
): Map<string, string> {
  const result = new Map<string, string>()
  if (seen.has(filePath)) return result
  seen.add(filePath)
  const info = modules.get(filePath)
  if (info === undefined) return result
  for (const exportedName of info.exports.keys()) {
    if (exportedName === 'default') continue
    const resolved = resolveExport(modules, filePath, exportedName)
    if (resolved?.kind === 'react' && isClientReactApi(resolved.specifier, resolved.api)) {
      result.set(exportedName, resolved.api)
    }
  }
  for (const target of info.exportStars) {
    const inherited = getClientReactApiExports(modules, target, seen)
    for (const [name, api] of inherited) {
      if (!info.exports.has(name) && !result.has(name)) result.set(name, api)
    }
  }
  for (const specifier of info.reactExportStars) {
    const surface = REACT_EXPORT_SURFACES.get(specifier)
    if (surface === undefined) continue
    for (const api of surface.client) {
      if (surface.server.has(api)) continue
      if (!info.exports.has(api) && !result.has(api)) result.set(api, api)
    }
  }
  return result
}

function findExportTrigger(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo
): Trigger | undefined {
  for (const [exportedName, position] of info.exportPositions) {
    const resolved = resolveExport(modules, info.filePath, exportedName)
    if (resolved?.kind === 'react' && isClientReactApi(resolved.specifier, resolved.api)) {
      return {
        ...position,
        description: `missing 'use client' directive: re-exports client-only React API "${resolved.api}"`,
      }
    }
  }
  for (const [target, position] of info.exportStarPositions) {
    const exposed = getClientReactApiExports(modules, target)
    const clientExport = [...exposed].find(([name]) => !info.exports.has(name))
    if (clientExport !== undefined) {
      return {
        ...position,
        description: `missing 'use client' directive: re-exports client-only React API "${clientExport[1]}"`,
      }
    }
  }
  for (const [specifier, position] of info.reactExportStarPositions) {
    const surface = REACT_EXPORT_SURFACES.get(specifier)
    if (surface === undefined) continue
    const clientApi = [...surface.client].find(
      (api) => !surface.server.has(api) && !info.exports.has(api)
    )
    if (clientApi !== undefined) {
      return {
        ...position,
        description: `missing 'use client' directive: re-exports client-only React APIs from "${specifier}"`,
      }
    }
  }
  return undefined
}

function findReferenceTrigger(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>
): Trigger | undefined {
  for (const reference of info.references) {
    const resolved = resolveCallTarget(modules, info, bindings, reference)
    if (resolved?.kind === 'react' && isClientReactApi(resolved.specifier, resolved.api)) {
      return {
        ...reference,
        description: `missing 'use client' directive: uses client-only React API "${resolved.api}"`,
      }
    }
  }
  return undefined
}

function findTransitiveTrigger(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>,
  client: Map<string, Trigger>
): Trigger | undefined {
  for (const call of info.calls) {
    const resolved = resolveCallTarget(modules, info, bindings, call.target)
    if (resolved === undefined) continue
    if (resolved.kind === 'react') {
      if (isClientReactApi(resolved.specifier, resolved.api)) {
        return {
          line: call.target.line,
          column: call.target.column,
          description: `missing 'use client' directive: uses client-only React API "${resolved.api}"`,
        }
      }
      if (resolved.specifier === 'react' && resolved.api === 'use' && call.argument !== undefined) {
        const argument = resolveCallTarget(modules, info, bindings, call.argument)
        if (argument !== undefined && isContextBinding(modules, argument)) {
          return {
            line: call.argument.line,
            column: call.argument.column,
            description: `missing 'use client' directive: reads context "${displayTarget(call.argument)}" with use()`,
          }
        }
      }
      continue
    }
    if (
      (resolved.kind === 'module' || resolved.kind === 'namespace') &&
      client.has(resolved.filePath)
    ) {
      return {
        line: call.target.line,
        column: call.target.column,
        description: `missing 'use client' directive: calls "${displayTarget(call.target)}", which reaches client-only React APIs`,
      }
    }
  }
  return undefined
}

function bindingKey(binding: ResolvedBinding): string {
  switch (binding.kind) {
    case 'module':
      return `module:${binding.filePath}#${binding.exportName}`
    case 'react':
      return `react:${binding.specifier}#${binding.api}`
    case 'reactNamespace':
      return `reactNamespace:${binding.specifier}`
    case 'namespace':
      return `namespace:${binding.filePath}`
  }
}

function bindingsEqual(
  left: Map<string, ResolvedBinding>,
  right: Map<string, ResolvedBinding>
): boolean {
  if (left.size !== right.size) return false
  for (const [name, binding] of left) {
    const other = right.get(name)
    if (other === undefined || bindingKey(other) !== bindingKey(binding)) return false
  }
  return true
}

function buildResolvedImports(
  modules: Map<string, ModuleInfo>
): Map<string, Map<string, ResolvedBinding>> {
  const resolvedImports = new Map<string, Map<string, ResolvedBinding>>()
  for (const info of modules.values()) {
    const bindings = new Map<string, ResolvedBinding>()
    for (const [localName, imported] of info.imports) {
      if (imported.imported === '*') {
        bindings.set(localName, { kind: 'namespace', filePath: imported.target })
        continue
      }
      const resolved = resolveExport(modules, imported.target, imported.imported)
      if (resolved !== undefined) bindings.set(localName, resolved)
    }
    for (const [localName, binding] of info.localBindings) bindings.set(localName, binding)
    resolvedImports.set(info.filePath, bindings)
  }
  return resolvedImports
}

async function analyzeFilePaths(filePaths: string[]): Promise<string[]> {
  const modules = await loadModules(filePaths)
  let resolvedImports = buildResolvedImports(modules)
  const destructuringBindings = new Map<string, ResolvedBinding>()
  const defaultExportBindings = new Map<string, ResolvedBinding>()
  let derivedChanged = true
  let iterations = 0
  while (derivedChanged && iterations < 100) {
    derivedChanged = false
    iterations++
    for (const info of modules.values()) {
      const bindings = resolvedImports.get(info.filePath)
      if (bindings === undefined) continue
      for (const candidate of info.destructuringCandidates) {
        const directSpecifier = info.reactNamespaces.get(candidate.sourceName)
        let resolved: ResolvedBinding | undefined
        if (directSpecifier !== undefined) {
          resolved = candidate.isRest
            ? { kind: 'reactNamespace', specifier: directSpecifier }
            : candidate.propertyName === 'default'
              ? { kind: 'reactNamespace', specifier: directSpecifier }
              : { kind: 'react', specifier: directSpecifier, api: candidate.propertyName }
        } else {
          const source = bindings.get(candidate.sourceName)
          if (source?.kind === 'reactNamespace') {
            resolved = candidate.isRest
              ? source
              : candidate.propertyName === 'default'
                ? source
                : { kind: 'react', specifier: source.specifier, api: candidate.propertyName }
          } else if (source?.kind === 'namespace') {
            resolved = candidate.isRest
              ? source
              : resolveExport(modules, source.filePath, candidate.propertyName)
          }
        }
        if (resolved === undefined) continue
        if (resolved.kind === 'react' && isClientReactApi(resolved.specifier, resolved.api)) {
          info.directTrigger ??= {
            line: candidate.line,
            column: candidate.column,
            description: `missing 'use client' directive: uses client-only React API "${resolved.api}"`,
          }
        }
        const key = `${info.filePath}:${candidate.line}:${candidate.column}:${candidate.localName}`
        const previous = destructuringBindings.get(key)
        if (previous === undefined || bindingKey(previous) !== bindingKey(resolved)) {
          destructuringBindings.set(key, resolved)
          derivedChanged = true
        }
      }
      if (info.defaultExpressionTarget !== undefined) {
        const resolved = resolveCallTarget(modules, info, bindings, info.defaultExpressionTarget)
        if (resolved !== undefined) {
          const previous = defaultExportBindings.get(info.filePath)
          if (previous === undefined || bindingKey(previous) !== bindingKey(resolved)) {
            defaultExportBindings.set(info.filePath, resolved)
            derivedChanged = true
          }
        }
      }
    }
    let localBindingsChanged = false
    for (const info of modules.values()) {
      const next = new Map<string, ResolvedBinding>()
      for (const candidate of info.destructuringCandidates) {
        const key = `${info.filePath}:${candidate.line}:${candidate.column}:${candidate.localName}`
        const resolved = destructuringBindings.get(key)
        if (resolved !== undefined && !next.has(candidate.localName)) {
          next.set(candidate.localName, resolved)
        }
      }
      const defaultResolved = defaultExportBindings.get(info.filePath)
      if (defaultResolved !== undefined) next.set('default', defaultResolved)
      if (!bindingsEqual(next, info.localBindings)) {
        info.localBindings.clear()
        for (const [name, binding] of next) info.localBindings.set(name, binding)
        localBindingsChanged = true
      }
    }
    if (derivedChanged || localBindingsChanged) {
      resolvedImports = buildResolvedImports(modules)
      derivedChanged = true
    } else {
      derivedChanged = false
    }
  }
  for (const info of modules.values()) {
    const bindings = resolvedImports.get(info.filePath)
    if (bindings === undefined) continue
    for (const candidate of info.contextCandidates) {
      const resolved = resolveCallTarget(modules, info, bindings, candidate.target)
      if (
        resolved?.kind === 'react' &&
        resolved.specifier === 'react' &&
        resolved.api === 'createContext'
      ) {
        info.contexts.add(candidate.localName)
      }
    }
  }
  const client = new Map<string, Trigger>()
  for (const info of modules.values()) {
    if (info.directTrigger !== undefined) {
      client.set(info.filePath, info.directTrigger)
      continue
    }
    const exportTrigger = findExportTrigger(modules, info)
    if (exportTrigger !== undefined) client.set(info.filePath, exportTrigger)
  }

  let changed = true
  while (changed) {
    changed = false
    for (const info of modules.values()) {
      if (client.has(info.filePath)) continue
      const bindings = resolvedImports.get(info.filePath)
      if (bindings === undefined) continue
      const trigger =
        findTransitiveTrigger(modules, info, bindings, client) ??
        findReferenceTrigger(modules, info, bindings)
      if (trigger !== undefined) {
        client.set(info.filePath, trigger)
        changed = true
      }
    }
  }

  const violations: string[] = []
  for (const info of modules.values()) {
    const trigger = client.get(info.filePath)
    if (trigger !== undefined && !info.hasUseClient) {
      violations.push(`${info.filePath}:${trigger.line}:${trigger.column} ${trigger.description}`)
    } else if (trigger === undefined && info.hasUseClient && info.directive !== undefined) {
      violations.push(
        `${info.filePath}:${info.directive.line}:${info.directive.column} unnecessary 'use client' directive: module reaches no client-only React API`
      )
    }
  }
  return violations.toSorted()
}

export async function checkUseClient(filePath: string): Promise<string[] | undefined> {
  const absolute = await canonicalPath(filePath)
  const fileExtension = path.extname(absolute).toLowerCase()
  if (fileExtension !== '.ts' && fileExtension !== '.tsx') return
  if (!(await isFile(absolute))) return

  const violations = await analyzeFilePaths([absolute])
  return violations.filter((violation) => violation.startsWith(`${absolute}:`))
}

function fail(message: string): never {
  process.stderr.write(`${message}\n`)
  process.exit(1)
}

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  if (args.length > 1) fail('usage: tsx scripts/check-use-client.ts [file]')

  const argument = args[0]
  let violations: string[]
  if (argument === undefined) {
    violations = await analyzeFilePaths(await listSourceFiles(SOURCE_ROOT))
  } else {
    const filePath = await canonicalPath(argument)
    const fileExtension = path.extname(filePath).toLowerCase()
    if (fileExtension !== '.ts' && fileExtension !== '.tsx') {
      fail(`not a TypeScript file: ${argument}`)
    }
    if (!(await isFile(filePath))) fail(`not a file: ${argument}`)
    violations = (await checkUseClient(filePath)) ?? []
  }

  if (violations.length === 0) return

  process.stderr.write(`${violations.join('\n')}\n`)
  process.exit(1)
}

if (import.meta.main) {
  await main()
}
