import { execFile } from 'node:child_process'
import { readdir, readFile, realpath, stat } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { promisify } from 'node:util'
import ts from 'typescript'

const execFileAsync = promisify(execFile)
const requireFromScript = createRequire(import.meta.url)
let PROJECT_ROOT = path.resolve(import.meta.dirname, '..')
const SOURCE_ROOT = path.resolve(PROJECT_ROOT, 'src')
const REACT_SPECIFIERS = ['react', 'react-dom', 'react-dom/client']
const BROWSER_GLOBALS = new Set([
  'window',
  'self',
  'document',
  'localStorage',
  'sessionStorage',
  'navigator',
  'location',
  'history',
  'ResizeObserver',
  'IntersectionObserver',
  'MutationObserver',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'matchMedia',
  'getComputedStyle',
  'CustomEvent',
  'Worker',
  'WebSocket',
  'XMLHttpRequest',
])

interface PackageJsonShape {
  imports?: Record<string, unknown>
}

function collectImportTargets(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) {
    return value.flatMap((entry) => collectImportTargets(entry))
  }
  if (value !== null && typeof value === 'object') {
    return Object.values(value).flatMap((entry) => collectImportTargets(entry))
  }
  return []
}

async function loadSelfImportPatterns(): Promise<[string, string[]][]> {
  const packageJson = JSON.parse(
    await readFile(path.join(PROJECT_ROOT, 'package.json'), 'utf8')
  ) as PackageJsonShape
  const imports = packageJson.imports
  if (imports === undefined) return []
  return Object.entries(imports).map(([pattern, targets]) => [
    pattern,
    collectImportTargets(targets).filter((target) => target.startsWith('./')),
  ])
}

let SELF_IMPORT_PATTERNS: [string, string[]][] | undefined
async function ensureSelfImportPatterns(): Promise<void> {
  if (SELF_IMPORT_PATTERNS !== undefined) return
  SELF_IMPORT_PATTERNS = await loadSelfImportPatterns()
}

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
  kind: 'identifier' | 'member' | 'chain'
  object: string | undefined
  name: string
  scopeId: number
  owners: string[] | undefined
  jsxTag?: boolean
  taintableReference?: boolean
}

interface CallSite {
  target: CallTarget
  argument: CallTarget | undefined
}

interface SpreadCall {
  target: CallTarget
  tagTarget: CallTarget | undefined
  expressionStart: number
}

interface FunctionPropCandidate extends Position {
  target: CallTarget
  name: string
  valueStart: number
}

interface JsxHandlerCandidate extends Position {
  name: string
  valueStart: number | undefined
  tagTarget: CallTarget | undefined
  owners: string[] | undefined
  elementStart: number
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
  scopeId: number
  sourceScopeId: number
  valueStart: number
  owners: string[] | undefined
  resolved: ResolvedBinding | undefined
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

type ScopeBinding =
  | { kind: 'module' }
  | {
      kind: 'local'
      valueStart?: number
      aliasName?: string
      aliasRoot?: string
      aliasScopeId?: number
    }
  | { kind: 'destructuring'; candidate: DestructuringCandidate }

interface ScopeInfo {
  parentId: number | undefined
  functionScope: boolean
  bindings: Map<string, ScopeBinding>
}

interface ModuleInfo {
  filePath: string
  sourceText: string
  hasUseClient: boolean
  hasNonReactClientSignal: boolean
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
  externalExports: Set<string>
  hasExternalExportStar: boolean
  reactExportStars: string[]
  reactExportStarPositions: Map<string, Position>
  contexts: Set<string>
  contextCandidates: ContextCandidate[]
  destructuringCandidates: DestructuringCandidate[]
  calls: CallSite[]
  references: CallTarget[]
  spreadCalls: SpreadCall[]
  functionPropCandidates: FunctionPropCandidate[]
  jsxHandlerCandidates: JsxHandlerCandidate[]
  functionStarts: Map<string, number>
  typeOnlyDependencies: Set<string>
  rootScopeId: number
  scopes: Map<number, ScopeInfo>
}

interface ReactExportSurface {
  server: Set<string>
  client: Set<string>
}

interface ReactExportLoadResult {
  exports: Record<string, string[]>
  errors: Record<string, string>
}

function isExpectedReactServerUnsupported(
  specifier: string,
  conditions: string[],
  error: string
): boolean {
  return (
    conditions.includes('--conditions=react-server') &&
    specifier === 'react-dom/client' &&
    /not supported in React Server Components/i.test(error)
  )
}

async function loadReactExports(conditions: string[]): Promise<Map<string, Set<string>>> {
  const script = `const result={};const errors={};for(const specifier of ${JSON.stringify(REACT_SPECIFIERS)}){try{result[specifier]=Object.keys(require(specifier))}catch(error){result[specifier]=[];errors[specifier]=error instanceof Error?error.message:String(error)}}process.stdout.write(JSON.stringify({exports:result,errors}))`
  const { stdout } = await execFileAsync(process.execPath, [...conditions, '-e', script], {
    cwd: PROJECT_ROOT,
    encoding: 'utf8',
  })
  const parsed = JSON.parse(stdout) as ReactExportLoadResult
  const conditionLabel = conditions.length > 0 ? conditions.join(' ') : 'default conditions'
  return new Map(
    REACT_SPECIFIERS.map((specifier) => {
      const names = parsed.exports[specifier] ?? []
      const error = parsed.errors[specifier]
      if (error !== undefined) {
        if (isExpectedReactServerUnsupported(specifier, conditions, error)) {
          return [specifier, new Set<string>()]
        }
        throw new Error(`failed to load "${specifier}" exports (${conditionLabel}): ${error}`)
      }
      if (names.length === 0) {
        throw new Error(
          `failed to load "${specifier}" exports (${conditionLabel}): no exports found`
        )
      }
      return [specifier, new Set(names)]
    })
  )
}

async function loadReactExportSurfaces(): Promise<Map<string, ReactExportSurface>> {
  const server = await loadReactExports(['--conditions=react-server'])
  const client = await loadReactExports([])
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

let REACT_EXPORT_SURFACES: Map<string, ReactExportSurface> | undefined
let reactExportSurfacesPromise: Promise<Map<string, ReactExportSurface>> | undefined
async function ensureReactExportSurfaces(): Promise<void> {
  if (REACT_EXPORT_SURFACES !== undefined) return
  reactExportSurfacesPromise ??= loadReactExportSurfaces()
  try {
    REACT_EXPORT_SURFACES = await reactExportSurfacesPromise
  } catch (error) {
    reactExportSurfacesPromise = undefined
    throw error
  }
}

function isReactSpecifier(specifier: string): boolean {
  return REACT_EXPORT_SURFACES?.has(specifier) ?? false
}

function isClientReactApi(specifier: string, api: string): boolean {
  const surface = REACT_EXPORT_SURFACES?.get(specifier)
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

function isAnalyzedSourceFile(filePath: string): boolean {
  const lower = filePath.toLowerCase()
  if (!lower.endsWith('.ts') && !lower.endsWith('.tsx')) return false
  return !lower.endsWith('.css.ts') && !lower.endsWith('.d.ts')
}

function importHasRuntimeBinding(statement: ts.ImportDeclaration): boolean {
  const importClause = statement.importClause
  if (importClause === undefined) return true
  if (importClause.isTypeOnly) return false
  if (importClause.name !== undefined) return true
  const namedBindings = importClause.namedBindings
  if (namedBindings === undefined) return false
  if (ts.isNamespaceImport(namedBindings)) return true
  return namedBindings.elements.some((element) => !element.isTypeOnly)
}

function exportHasRuntimeBinding(statement: ts.ExportDeclaration): boolean {
  if (statement.isTypeOnly) return false
  const exportClause = statement.exportClause
  if (exportClause === undefined) return true
  if (ts.isNamespaceExport(exportClause)) return true
  return exportClause.elements.some((element) => !element.isTypeOnly)
}

async function listSourceFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })

  const nested = await Promise.all(
    entries.map(async (entry) => {
      const filePath = path.join(dir, entry.name)
      if (entry.isDirectory()) return listSourceFiles(filePath)
      if (!isAnalyzedSourceFile(entry.name)) return []
      return [filePath]
    })
  )

  return nested.flat()
}

function selfImportTargets(specifier: string): string[] {
  const patterns = SELF_IMPORT_PATTERNS ?? []
  for (const [pattern, targets] of patterns) {
    if (pattern.includes('*') || pattern !== specifier) continue
    return targets.map((target) => path.resolve(PROJECT_ROOT, target))
  }

  const wildcardPatterns = patterns
    .filter(([pattern]) => pattern.includes('*'))
    .toSorted(([left], [right]) => right.replace('*', '').length - left.replace('*', '').length)
  for (const [pattern, targets] of wildcardPatterns) {
    const starIndex = pattern.indexOf('*')
    const prefix = pattern.slice(0, starIndex)
    const suffix = pattern.slice(starIndex + 1)
    if (!specifier.startsWith(prefix) || !specifier.endsWith(suffix)) continue
    if (specifier.length < prefix.length + suffix.length) continue
    const matched = specifier.slice(prefix.length, specifier.length - suffix.length)
    return targets.map((target) => path.resolve(PROJECT_ROOT, target.replaceAll('*', matched)))
  }

  return []
}

function resolutionCandidates(base: string): string[] {
  const candidates = [base]
  const extension = path.extname(base)
  if (['.js', '.jsx', '.mjs', '.cjs'].includes(extension)) {
    const stem = base.slice(0, -extension.length)
    candidates.push(`${stem}.ts`, `${stem}.tsx`)
  }
  candidates.push(`${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`)
  return [...new Set(candidates)]
}

function declarationResolutionCandidates(base: string): string[] {
  const extension = path.extname(base)
  if (['.js', '.jsx', '.mjs', '.cjs'].includes(extension)) {
    const stem = base.slice(0, -extension.length)
    return [
      ...new Set([
        `${stem}.d.ts`,
        `${base}.d.ts`,
        `${stem}.ts`,
        `${stem}.tsx`,
        `${base}.ts`,
        `${base}.tsx`,
        `${base}/index.d.ts`,
        `${base}/index.ts`,
        `${base}/index.tsx`,
        base,
      ]),
    ]
  }
  return [...new Set([...resolutionCandidates(base), `${base}.d.ts`, `${base}/index.d.ts`])]
}

function localResolutionBases(importer: string, specifier: string): string[] | undefined {
  if (specifier.startsWith('.')) return [path.resolve(path.dirname(importer), specifier)]
  if (specifier.startsWith('#')) return selfImportTargets(specifier)
  return undefined
}

async function resolveLocal(importer: string, specifier: string): Promise<string | undefined> {
  const bases = localResolutionBases(importer, specifier)
  if (bases === undefined) return undefined

  for (const base of bases) {
    for (const candidate of resolutionCandidates(base)) {
      if (await isFile(candidate)) return await canonicalPath(candidate)
    }
  }

  return undefined
}

async function resolveLocalTypeDependency(
  importer: string,
  specifier: string
): Promise<string | undefined> {
  const bases = localResolutionBases(importer, specifier)
  if (bases === undefined) return undefined

  for (const base of bases) {
    for (const candidate of declarationResolutionCandidates(base)) {
      if (await isFile(candidate)) return await canonicalPath(candidate)
    }
  }

  return undefined
}

function collectBindingIdentifiers(name: ts.BindingName): ts.Identifier[] {
  if (ts.isIdentifier(name)) return [name]
  return name.elements.flatMap((element) => {
    if (ts.isOmittedExpression(element)) return []
    return collectBindingIdentifiers(element.name)
  })
}

function collectBindingNames(name: ts.BindingName): string[] {
  return collectBindingIdentifiers(name).map((identifier) => identifier.text)
}

function bindingElementPropertyName(element: ts.BindingElement): string | undefined {
  if (
    element.propertyName !== undefined &&
    (ts.isIdentifier(element.propertyName) || ts.isStringLiteralLike(element.propertyName))
  ) {
    return element.propertyName.text
  }
  if (ts.isIdentifier(element.name)) return element.name.text
  return undefined
}

interface BindingPatternChain {
  segments: { element: ts.BindingElement; propertyName: string }[]
  baseInitializer: ts.Expression | undefined
}

function bindingPatternChain(
  declaration: ts.BindingElement,
  pattern: ts.ObjectBindingPattern
): BindingPatternChain | undefined {
  const innerName = bindingElementPropertyName(declaration)
  if (innerName === undefined) return undefined
  const segments = [{ element: declaration, propertyName: innerName }]
  let container: ts.Node = pattern.parent
  let baseInitializer: ts.Expression | undefined
  for (;;) {
    if (ts.isBindingElement(container)) {
      const outerName = bindingElementPropertyName(container)
      if (outerName === undefined) return undefined
      segments.unshift({ element: container, propertyName: outerName })
      const outerPattern = container.parent
      if (!ts.isObjectBindingPattern(outerPattern)) return undefined
      container = outerPattern.parent
      continue
    }
    if (ts.isVariableDeclaration(container) || ts.isParameter(container)) {
      baseInitializer = container.initializer
    }
    break
  }
  return { segments, baseInitializer }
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

function isEventHandlerKey(name: string): boolean {
  return /^on[A-Z]/.test(name)
}

function isFunctionLikeNode(node: ts.Node): node is ts.FunctionLikeDeclaration {
  return (
    ts.isFunctionDeclaration(node) ||
    ts.isFunctionExpression(node) ||
    ts.isArrowFunction(node) ||
    ts.isMethodDeclaration(node) ||
    ts.isGetAccessorDeclaration(node) ||
    ts.isSetAccessorDeclaration(node) ||
    ts.isConstructorDeclaration(node)
  )
}

function hasUseServerDirective(node: ts.FunctionLikeDeclaration): boolean {
  const body = node.body
  if (body === undefined || !ts.isBlock(body)) return false
  for (const statement of body.statements) {
    if (!ts.isExpressionStatement(statement) || !ts.isStringLiteral(statement.expression)) {
      break
    }
    if (statement.expression.text === 'use server') return true
  }
  return false
}

function hasUseServerModuleDirective(sourceFile: ts.SourceFile): boolean {
  for (const statement of sourceFile.statements) {
    if (!ts.isExpressionStatement(statement) || !ts.isStringLiteral(statement.expression)) {
      break
    }
    if (statement.expression.text === 'use server') return true
  }
  return false
}

function isNameExportedFromFile(sourceFile: ts.SourceFile, name: string): boolean {
  for (const statement of sourceFile.statements) {
    if (
      ts.isExportDeclaration(statement) &&
      statement.moduleSpecifier === undefined &&
      statement.exportClause !== undefined &&
      ts.isNamedExports(statement.exportClause)
    ) {
      for (const element of statement.exportClause.elements) {
        const localName = (element.propertyName ?? element.name).text
        if (localName === name) return true
      }
      continue
    }
    if (ts.isExportAssignment(statement) && !statement.isExportEquals) {
      const expression = unwrapExpression(statement.expression)
      if (ts.isIdentifier(expression) && expression.text === name) return true
    }
  }
  return false
}

function isExportedFunction(node: ts.FunctionLikeDeclaration): boolean {
  if (ts.isFunctionDeclaration(node)) {
    const modifiers = ts.getModifiers(node) ?? []
    if (modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) return true
    if (node.name === undefined) return false
    return isNameExportedFromFile(node.getSourceFile(), node.name.text)
  }
  if (ts.isFunctionExpression(node) || ts.isArrowFunction(node)) {
    let current: ts.Node = node
    while (
      current.parent !== undefined &&
      (ts.isParenthesizedExpression(current.parent) ||
        ts.isAsExpression(current.parent) ||
        ts.isSatisfiesExpression(current.parent) ||
        ts.isNonNullExpression(current.parent) ||
        ts.isTypeAssertionExpression(current.parent))
    ) {
      current = current.parent
    }
    const parent = current.parent
    if (parent !== undefined && ts.isExportAssignment(parent)) return true
    if (
      parent !== undefined &&
      ts.isVariableDeclaration(parent) &&
      parent.initializer === current &&
      ts.isIdentifier(parent.name)
    ) {
      const declarationList = parent.parent
      if (!ts.isVariableDeclarationList(declarationList)) return false
      const statement = declarationList.parent
      if (!ts.isVariableStatement(statement)) return false
      const modifiers = ts.getModifiers(statement) ?? []
      if (modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) {
        return true
      }
      return isNameExportedFromFile(node.getSourceFile(), parent.name.text)
    }
  }
  return false
}

const serverActionFunctionCache = new WeakMap<ts.FunctionLikeDeclaration, boolean>()

function isServerActionFunction(node: ts.FunctionLikeDeclaration): boolean {
  const cached = serverActionFunctionCache.get(node)
  if (cached !== undefined) return cached
  const result =
    hasUseServerDirective(node) ||
    (hasUseServerModuleDirective(node.getSourceFile()) && isExportedFunction(node))
  serverActionFunctionCache.set(node, result)
  return result
}

function unwrapExpression(expression: ts.Expression): ts.Expression {
  let current = expression
  while (
    ts.isParenthesizedExpression(current) ||
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isNonNullExpression(current) ||
    ts.isTypeAssertionExpression(current) ||
    ts.isAwaitExpression(current)
  ) {
    current = current.expression
  }
  return current
}

function isNullishExpression(expression: ts.Expression): boolean {
  const unwrapped = unwrapExpression(expression)
  return (
    ts.isVoidExpression(unwrapped) ||
    (ts.isIdentifier(unwrapped) && unwrapped.text === 'undefined') ||
    unwrapped.kind === ts.SyntaxKind.NullKeyword
  )
}

function isNullishValueExpression(
  expression: ts.Expression,
  resolveIdentifier?: IdentifierValueResolver,
  seen = new Set<ts.Node>(),
  isReassigned?: (identifier: ts.Identifier) => boolean
): boolean {
  const unwrapped = unwrapExpression(expression)
  if (
    ts.isVoidExpression(unwrapped) ||
    unwrapped.kind === ts.SyntaxKind.NullKeyword ||
    (ts.isIdentifier(unwrapped) && unwrapped.text === 'undefined')
  ) {
    return true
  }
  if (!ts.isIdentifier(unwrapped)) return false
  if (isReassigned?.(unwrapped) === true) return false
  if (resolveIdentifier === undefined || seen.has(unwrapped)) return false
  seen.add(unwrapped)
  const value = resolveIdentifier(unwrapped)
  if (value === undefined || isFunctionLikeNode(value)) return false
  return isNullishValueExpression(value, resolveIdentifier, seen, isReassigned)
}

function isUndefinedExpression(
  expression: ts.Expression,
  resolveIdentifier?: IdentifierValueResolver,
  seen = new Set<ts.Node>(),
  isReassigned?: (identifier: ts.Identifier) => boolean
): boolean {
  const unwrapped = unwrapExpression(expression)
  if (ts.isVoidExpression(unwrapped)) return true
  if (!ts.isIdentifier(unwrapped)) return false
  if (unwrapped.text === 'undefined') return true
  if (isReassigned?.(unwrapped) === true) return false
  if (resolveIdentifier === undefined || seen.has(unwrapped)) return false
  seen.add(unwrapped)
  const value = resolveIdentifier(unwrapped)
  if (value === undefined || isFunctionLikeNode(value)) return false
  return isUndefinedExpression(value, resolveIdentifier, seen, isReassigned)
}

function isDefinitelyNonFunctionExpression(
  expression: ts.Expression,
  resolveIdentifier?: IdentifierValueResolver,
  seen = new Set<ts.Node>(),
  isReassigned?: (identifier: ts.Identifier) => boolean
): boolean {
  const unwrapped = unwrapExpression(expression)
  if (isFunctionLikeNode(unwrapped)) return false
  if (ts.isVoidExpression(unwrapped)) return true
  if (
    unwrapped.kind === ts.SyntaxKind.NullKeyword ||
    unwrapped.kind === ts.SyntaxKind.TrueKeyword ||
    unwrapped.kind === ts.SyntaxKind.FalseKeyword ||
    ts.isStringLiteral(unwrapped) ||
    ts.isNoSubstitutionTemplateLiteral(unwrapped) ||
    ts.isNumericLiteral(unwrapped) ||
    ts.isObjectLiteralExpression(unwrapped) ||
    ts.isArrayLiteralExpression(unwrapped)
  ) {
    return true
  }
  if (ts.isConditionalExpression(unwrapped)) {
    return (
      isDefinitelyNonFunctionExpression(
        unwrapped.whenTrue,
        resolveIdentifier,
        seen,
        isReassigned
      ) &&
      isDefinitelyNonFunctionExpression(unwrapped.whenFalse, resolveIdentifier, seen, isReassigned)
    )
  }
  if (!ts.isIdentifier(unwrapped)) return false
  if (unwrapped.text === 'undefined') return true
  if (isReassigned?.(unwrapped) === true) return false
  if (resolveIdentifier === undefined || seen.has(unwrapped)) return false
  seen.add(unwrapped)
  const value = resolveIdentifier(unwrapped)
  if (value === undefined || isFunctionLikeNode(value)) return false
  return isDefinitelyNonFunctionExpression(value, resolveIdentifier, seen, isReassigned)
}

async function parseModule(filePath: string): Promise<ModuleInfo> {
  const sourceText = await readFile(filePath, 'utf-8')
  const isDeclarationFile = filePath.endsWith('.d.ts')
  const sourceFile = ts.createSourceFile(
    filePath,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  )
  const positionOf = (node: ts.Node): Position => {
    const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile))
    return { line: line + 1, column: character + 1 }
  }
  const nodeContainsNode = (container: ts.Node, node: ts.Node): boolean =>
    container.getStart(sourceFile) <= node.getStart(sourceFile) && node.end <= container.end
  const ownerAtNode = (node: ts.Node): string[] | undefined => {
    let statement: ts.Node = node
    while (statement.parent !== undefined && !ts.isSourceFile(statement.parent)) {
      statement = statement.parent
    }
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (!nodeContainsNode(declaration, node)) continue
        const names = collectBindingNames(declaration.name)
        if (names.length === 0) return undefined
        if (nodeContainsNode(declaration.name, node)) {
          let current: ts.Node = node
          while (current !== declaration.name && current.parent !== undefined) {
            if (ts.isBindingElement(current)) {
              const elementNames = collectBindingNames(current.name)
              if (elementNames.length > 0) return elementNames
              break
            }
            current = current.parent
          }
        }
        return names
      }
      return undefined
    }
    if (ts.isFunctionDeclaration(statement)) return [statement.name?.text ?? 'default']
    if (ts.isClassDeclaration(statement)) return [statement.name?.text ?? 'default']
    if (ts.isExportAssignment(statement)) return ['default']
    return undefined
  }
  const directivePositions = new Map<string, Position>()
  for (const statement of sourceFile.statements) {
    if (!ts.isExpressionStatement(statement) || !ts.isStringLiteral(statement.expression)) break
    if (!directivePositions.has(statement.expression.text)) {
      directivePositions.set(statement.expression.text, positionOf(statement))
    }
  }
  const hasDirective = (name: string): boolean => directivePositions.has(name)
  const callTargetOf = (input: ts.Expression, scopeId: number): CallTarget | undefined => {
    const expression = unwrapExpression(input)
    const owners = ownerAtNode(expression)
    if (ts.isIdentifier(expression)) {
      return {
        kind: 'identifier',
        object: undefined,
        name: expression.text,
        scopeId,
        owners,
        ...positionOf(expression),
      }
    }
    if (ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.expression)) {
      return {
        kind: 'member',
        object: expression.expression.text,
        name: expression.name.text,
        scopeId,
        owners,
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
        scopeId,
        owners,
        ...positionOf(expression.argumentExpression),
      }
    }
    if (
      ts.isPropertyAccessExpression(expression) ||
      ts.isElementAccessExpression(expression) ||
      ts.isCallExpression(expression)
    ) {
      const leaf = ts.isPropertyAccessExpression(expression) ? expression.name : expression
      return {
        kind: 'chain',
        object: undefined,
        name: expression.getText(sourceFile),
        scopeId,
        owners,
        ...positionOf(leaf),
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
  const externalExports = new Set<string>()
  let hasExternalExportStar = false
  const exportStarPositions = new Map<string, Position>()
  const reactExportStars: string[] = []
  const reactExportStarPositions = new Map<string, Position>()
  const contexts = new Set<string>()
  const contextCandidates: ContextCandidate[] = []
  const destructuringCandidates: DestructuringCandidate[] = []
  const calls: CallSite[] = []
  const references: CallTarget[] = []
  const spreadCalls: SpreadCall[] = []
  const functionPropCandidates: FunctionPropCandidate[] = []
  const jsxHandlerCandidates: JsxHandlerCandidate[] = []
  const functionStarts = new Map<string, number>()
  const typeOnlyDependencies = new Set<string>()
  let hasNonReactClientSignal = false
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

  const scopes = new Map<number, ScopeInfo>()
  const rootScopeId = 0
  let nextScopeId = 1
  scopes.set(rootScopeId, { parentId: undefined, functionScope: true, bindings: new Map() })
  const createScope = (parentId: number, functionScope: boolean): number => {
    const id = nextScopeId++
    scopes.set(id, { parentId, functionScope, bindings: new Map() })
    return id
  }
  const declare = (scopeId: number, name: string, binding: ScopeBinding): void => {
    scopes.get(scopeId)?.bindings.set(name, binding)
  }
  const nearestFunctionScope = (scopeId: number): number => {
    let current = scopeId
    for (;;) {
      const scope = scopes.get(current)
      if (scope === undefined || scope.functionScope || scope.parentId === undefined) return current
      current = scope.parentId
    }
  }
  const declareBindingNamesAsLocal = (name: ts.BindingName, scopeId: number): void => {
    for (const identifier of collectBindingIdentifiers(name)) {
      declare(scopeId, identifier.text, {
        kind: 'local',
        valueStart: identifier.getStart(sourceFile),
      })
    }
  }
  const accessRootIdentifier = (expression: ts.Expression): string | undefined => {
    const unwrapped = unwrapExpression(expression)
    if (ts.isIdentifier(unwrapped)) return unwrapped.text
    if (ts.isPropertyAccessExpression(unwrapped) || ts.isElementAccessExpression(unwrapped)) {
      return accessRootIdentifier(unwrapped.expression)
    }
    return undefined
  }
  const registeredDeclarations = new Set<ts.VariableDeclaration>()
  const registerVariableDeclaration = (
    declaration: ts.VariableDeclaration,
    scopeId: number,
    sourceScopeId: number
  ): void => {
    if (registeredDeclarations.has(declaration)) return
    registeredDeclarations.add(declaration)
    if (ts.isIdentifier(declaration.name)) {
      const initializer =
        declaration.initializer !== undefined
          ? unwrapExpression(declaration.initializer)
          : undefined
      const aliasName =
        initializer !== undefined && ts.isIdentifier(initializer) ? initializer.text : undefined
      const aliasRoot =
        initializer !== undefined &&
        (ts.isPropertyAccessExpression(initializer) || ts.isElementAccessExpression(initializer))
          ? accessRootIdentifier(initializer)
          : undefined
      declare(scopeId, declaration.name.text, {
        kind: 'local',
        valueStart: declaration.name.getStart(sourceFile),
        ...(aliasName !== undefined
          ? { aliasName, aliasScopeId: sourceScopeId }
          : aliasRoot !== undefined
            ? { aliasRoot, aliasScopeId: sourceScopeId }
            : {}),
      })
      return
    }
    if (ts.isObjectBindingPattern(declaration.name) && declaration.initializer !== undefined) {
      const initializer = unwrapExpression(declaration.initializer)
      if (ts.isIdentifier(initializer)) {
        for (const element of declaration.name.elements) {
          if (!ts.isIdentifier(element.name)) {
            declareBindingNamesAsLocal(element.name, scopeId)
            continue
          }
          const localName = element.name.text
          let candidate: DestructuringCandidate
          if (element.dotDotDotToken !== undefined) {
            candidate = {
              localName,
              sourceName: initializer.text,
              propertyName: '*',
              isRest: true,
              scopeId,
              sourceScopeId,
              valueStart: element.name.getStart(sourceFile),
              owners: scopeId === rootScopeId ? [localName] : ownerAtNode(element.name),
              resolved: undefined,
              ...positionOf(element.name),
            }
          } else {
            const propertyName = element.propertyName
            const importedName =
              propertyName === undefined
                ? localName
                : ts.isIdentifier(propertyName) || ts.isStringLiteralLike(propertyName)
                  ? propertyName.text
                  : undefined
            if (importedName === undefined) {
              declare(scopeId, localName, { kind: 'local' })
              continue
            }
            candidate = {
              localName,
              sourceName: initializer.text,
              propertyName: importedName,
              isRest: false,
              scopeId,
              sourceScopeId,
              valueStart: element.name.getStart(sourceFile),
              owners: scopeId === rootScopeId ? [localName] : ownerAtNode(element.name),
              resolved: undefined,
              ...positionOf(element),
            }
          }
          destructuringCandidates.push(candidate)
          declare(scopeId, localName, { kind: 'destructuring', candidate })
        }
        return
      }
    }
    declareBindingNamesAsLocal(declaration.name, scopeId)
  }
  const declareVariableDeclarationList = (
    declarationList: ts.VariableDeclarationList,
    scopeId: number
  ): void => {
    const isVar = (declarationList.flags & (ts.NodeFlags.Let | ts.NodeFlags.Const)) === 0
    const targetScope = isVar ? nearestFunctionScope(scopeId) : scopeId
    for (const declaration of declarationList.declarations) {
      registerVariableDeclaration(declaration, targetScope, scopeId)
    }
  }
  const declareStatements = (statements: ts.NodeArray<ts.Statement>, scopeId: number): void => {
    for (const statement of statements) {
      if (ts.isVariableStatement(statement)) {
        declareVariableDeclarationList(statement.declarationList, scopeId)
      } else if (ts.isFunctionDeclaration(statement) && statement.name !== undefined) {
        declare(scopeId, statement.name.text, {
          kind: 'local',
          valueStart: statement.name.getStart(sourceFile),
        })
      } else if (ts.isClassDeclaration(statement) && statement.name !== undefined) {
        declare(scopeId, statement.name.text, { kind: 'local' })
      }
    }
  }
  type ScopeFunctionNode =
    | ts.FunctionDeclaration
    | ts.FunctionExpression
    | ts.ArrowFunction
    | ts.MethodDeclaration
    | ts.GetAccessorDeclaration
    | ts.SetAccessorDeclaration
    | ts.ConstructorDeclaration
  const isScopeFunctionNode = (node: ts.Node): node is ScopeFunctionNode =>
    ts.isFunctionDeclaration(node) ||
    ts.isFunctionExpression(node) ||
    ts.isArrowFunction(node) ||
    ts.isMethodDeclaration(node) ||
    ts.isGetAccessorDeclaration(node) ||
    ts.isSetAccessorDeclaration(node) ||
    ts.isConstructorDeclaration(node)
  const declareFunctionScope = (node: ScopeFunctionNode, scopeId: number): void => {
    for (const parameter of node.parameters) {
      declareBindingNamesAsLocal(parameter.name, scopeId)
    }
    if (ts.isFunctionExpression(node) && node.name !== undefined) {
      declare(scopeId, node.name.text, {
        kind: 'local',
        valueStart: node.name.getStart(sourceFile),
      })
    }
  }

  for (const statement of sourceFile.statements) {
    if (ts.isImportDeclaration(statement)) {
      const specifier = ts.isStringLiteral(statement.moduleSpecifier)
        ? statement.moduleSpecifier.text
        : ''
      const isLocalSpecifier = specifier.startsWith('.') || specifier.startsWith('#')
      if (statement.importClause === undefined) {
        if (isDeclarationFile && isLocalSpecifier) {
          const target = await resolveLocalTypeDependency(filePath, specifier)
          if (target !== undefined) typeOnlyDependencies.add(target)
        }
      } else {
        const namedBindings = statement.importClause.namedBindings
        const hasTypeOnlyBinding =
          isDeclarationFile ||
          statement.importClause.isTypeOnly ||
          (namedBindings !== undefined &&
            ts.isNamedImports(namedBindings) &&
            namedBindings.elements.some((element) => element.isTypeOnly))
        if (hasTypeOnlyBinding && isLocalSpecifier) {
          const target = await resolveLocalTypeDependency(filePath, specifier)
          if (target !== undefined) typeOnlyDependencies.add(target)
        }
      }
    }
    if (ts.isExportDeclaration(statement)) {
      const specifier =
        statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)
          ? statement.moduleSpecifier.text
          : undefined
      const hasTypeOnlyBinding =
        isDeclarationFile ||
        statement.isTypeOnly ||
        (statement.exportClause !== undefined &&
          ts.isNamedExports(statement.exportClause) &&
          statement.exportClause.elements.some((element) => element.isTypeOnly))
      if (
        hasTypeOnlyBinding &&
        specifier !== undefined &&
        (specifier.startsWith('.') || specifier.startsWith('#'))
      ) {
        const target = await resolveLocalTypeDependency(filePath, specifier)
        if (target !== undefined) typeOnlyDependencies.add(target)
      }
    }
    if (
      ts.isImportDeclaration(statement) &&
      !isDeclarationFile &&
      importHasRuntimeBinding(statement)
    ) {
      const specifier = ts.isStringLiteral(statement.moduleSpecifier)
        ? statement.moduleSpecifier.text
        : ''
      if (
        specifier !== '' &&
        !specifier.startsWith('.') &&
        !specifier.startsWith('#') &&
        !isReactSpecifier(specifier)
      ) {
        hasNonReactClientSignal = true
      }
    }
    if (
      ts.isExportDeclaration(statement) &&
      !isDeclarationFile &&
      exportHasRuntimeBinding(statement) &&
      statement.moduleSpecifier !== undefined &&
      ts.isStringLiteral(statement.moduleSpecifier)
    ) {
      const specifier = statement.moduleSpecifier.text
      if (
        !specifier.startsWith('.') &&
        !specifier.startsWith('#') &&
        !isReactSpecifier(specifier)
      ) {
        hasNonReactClientSignal = true
      }
    }
    if (
      ts.isImportDeclaration(statement) &&
      statement.importClause &&
      !statement.importClause.isTypeOnly &&
      !isDeclarationFile
    ) {
      const specifier = ts.isStringLiteral(statement.moduleSpecifier)
        ? statement.moduleSpecifier.text
        : ''
      const bindings = statement.importClause.namedBindings
      if (isReactSpecifier(specifier)) {
        if (bindings && ts.isNamedImports(bindings)) {
          for (const element of bindings.elements) {
            if (element.isTypeOnly) continue
            declare(rootScopeId, element.name.text, { kind: 'module' })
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
          declare(rootScopeId, bindings.name.text, { kind: 'module' })
          reactNamespaces.set(bindings.name.text, specifier)
        }
        if (statement.importClause.name !== undefined) {
          declare(rootScopeId, statement.importClause.name.text, { kind: 'module' })
          reactNamespaces.set(statement.importClause.name.text, specifier)
        }
      } else if (specifier.startsWith('.') || specifier.startsWith('#')) {
        if (statement.importClause.name !== undefined) {
          declare(rootScopeId, statement.importClause.name.text, { kind: 'module' })
          await addLocalImport(statement.importClause.name.text, 'default', specifier)
        }
        if (bindings && ts.isNamedImports(bindings)) {
          for (const element of bindings.elements) {
            if (element.isTypeOnly) continue
            declare(rootScopeId, element.name.text, { kind: 'module' })
            const imported = (element.propertyName ?? element.name).text
            await addLocalImport(element.name.text, imported, specifier)
          }
        }
        if (bindings && ts.isNamespaceImport(bindings)) {
          declare(rootScopeId, bindings.name.text, { kind: 'module' })
          await addLocalImport(bindings.name.text, '*', specifier)
        }
      }
    } else if (ts.isExportDeclaration(statement) && !statement.isTypeOnly && !isDeclarationFile) {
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
          } else if (
            specifier !== undefined &&
            (specifier.startsWith('.') || specifier.startsWith('#'))
          ) {
            const target = await resolveLocal(filePath, specifier)
            if (target !== undefined) {
              exports.set(exported, { kind: 'reexport', target, imported: local })
            }
          } else if (specifier === undefined) {
            exports.set(exported, { kind: 'local', local })
          } else {
            externalExports.add(exported)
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
          } else if (specifier.startsWith('.') || specifier.startsWith('#')) {
            const target = await resolveLocal(filePath, specifier)
            if (target !== undefined) {
              exports.set(statement.exportClause.name.text, { kind: 'namespace', target })
            }
          } else {
            externalExports.add(statement.exportClause.name.text)
          }
        }
      } else if (specifier !== undefined) {
        if (isReactSpecifier(specifier)) {
          reactExportStars.push(specifier)
          reactExportStarPositions.set(
            specifier,
            positionOf(statement.moduleSpecifier ?? statement)
          )
        } else if (specifier.startsWith('.') || specifier.startsWith('#')) {
          const target = await resolveLocal(filePath, specifier)
          if (target !== undefined) {
            exportStars.push(target)
            exportStarPositions.set(target, positionOf(statement.moduleSpecifier ?? statement))
          }
        } else {
          hasExternalExportStar = true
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
        functionStarts.set('default', expression.getStart(sourceFile))
        if (ts.isCallExpression(expression)) {
          const target = callTargetOf(expression.expression, rootScopeId)
          if (target !== undefined) contextCandidates.push({ localName: 'default', target })
        } else {
          const target = callTargetOf(expression, rootScopeId)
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
        for (const identifier of collectBindingIdentifiers(declaration.name)) {
          functionStarts.set(identifier.text, identifier.getStart(sourceFile))
        }
        if (declaration.initializer !== undefined && ts.isIdentifier(declaration.name)) {
          const initializer = unwrapExpression(declaration.initializer)
          if (ts.isCallExpression(initializer)) {
            const target = callTargetOf(initializer.expression, rootScopeId)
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
      if (ts.isFunctionDeclaration(statement)) {
        if (statement.name !== undefined) {
          functionStarts.set(statement.name.text, statement.name.getStart(sourceFile))
        } else if (isDefault) {
          functionStarts.set('default', statement.getStart(sourceFile))
        }
      }
    }
  }

  const isJsxTagReference = (node: ts.Node): boolean => {
    let current: ts.Node = node
    while (current.parent !== undefined && ts.isPropertyAccessExpression(current.parent)) {
      current = current.parent
    }
    const parent = current.parent
    return (
      parent !== undefined &&
      (ts.isJsxOpeningElement(parent) ||
        ts.isJsxSelfClosingElement(parent) ||
        ts.isJsxClosingElement(parent)) &&
      parent.tagName === current
    )
  }
  const isInsideJsxValue = (node: ts.Node): boolean => {
    let current: ts.Node = node
    while (current.parent !== undefined && !ts.isSourceFile(current.parent)) {
      const parent = current.parent
      if (isScopeFunctionNode(parent)) return false
      if (
        ts.isJsxExpression(parent) ||
        ts.isJsxAttribute(parent) ||
        ts.isJsxSpreadAttribute(parent)
      ) {
        return true
      }
      current = parent
    }
    return false
  }
  const isTaintableReference = (node: ts.Node): boolean => {
    if (isInsideJsxValue(node)) return false
    if (
      node.parent !== undefined &&
      ts.isPropertyAccessExpression(node.parent) &&
      node.parent.expression === node
    ) {
      return false
    }
    let current: ts.Node = node
    let functionAncestor: ts.Node | undefined
    let withinReturn = false
    while (current.parent !== undefined && !ts.isSourceFile(current.parent)) {
      const parent = current.parent
      if (
        ts.isReturnStatement(parent) &&
        parent.expression !== undefined &&
        nodeContainsNode(parent.expression, node)
      ) {
        withinReturn = true
      }
      if (isScopeFunctionNode(parent)) {
        functionAncestor = parent
        break
      }
      current = parent
    }
    if (functionAncestor !== undefined) {
      if (withinReturn) return true
      if (
        ts.isArrowFunction(functionAncestor) &&
        !ts.isBlock(functionAncestor.body) &&
        nodeContainsNode(functionAncestor.body, node)
      ) {
        return true
      }
      return false
    }
    let statement: ts.Node = node
    while (statement.parent !== undefined && !ts.isSourceFile(statement.parent)) {
      statement = statement.parent
    }
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (
          declaration.initializer !== undefined &&
          nodeContainsNode(declaration.initializer, node)
        ) {
          return true
        }
      }
      return false
    }
    if (ts.isExportAssignment(statement)) {
      return nodeContainsNode(statement.expression, node)
    }
    return false
  }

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
      return parent.tagName === node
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

  const collectJsxSpreadExpression = (
    input: ts.Expression,
    tagTarget: CallTarget | undefined,
    scopeId: number,
    elementStart: number
  ): void => {
    const expression = unwrapExpression(input)
    if (ts.isConditionalExpression(expression)) {
      collectJsxSpreadExpression(expression.whenTrue, tagTarget, scopeId, elementStart)
      collectJsxSpreadExpression(expression.whenFalse, tagTarget, scopeId, elementStart)
      return
    }
    if (ts.isBinaryExpression(expression)) {
      const operator = expression.operatorToken.kind
      if (
        operator === ts.SyntaxKind.BarBarToken ||
        operator === ts.SyntaxKind.QuestionQuestionToken ||
        operator === ts.SyntaxKind.AmpersandAmpersandToken
      ) {
        collectJsxSpreadExpression(expression.left, tagTarget, scopeId, elementStart)
        collectJsxSpreadExpression(expression.right, tagTarget, scopeId, elementStart)
      }
      return
    }
    if (ts.isCallExpression(expression)) {
      const target = callTargetOf(expression.expression, scopeId)
      if (target !== undefined) {
        spreadCalls.push({
          target,
          tagTarget,
          expressionStart: expression.getStart(sourceFile),
        })
      }
      return
    }
    if (!ts.isObjectLiteralExpression(expression)) return
    for (const property of expression.properties) {
      if (ts.isSpreadAssignment(property)) {
        collectJsxSpreadExpression(property.expression, tagTarget, scopeId, elementStart)
        continue
      }
      if (
        !ts.isPropertyAssignment(property) &&
        !ts.isShorthandPropertyAssignment(property) &&
        !ts.isMethodDeclaration(property) &&
        !ts.isGetAccessorDeclaration(property) &&
        !ts.isSetAccessorDeclaration(property)
      ) {
        continue
      }
      const name = propertyNameText(property.name)
      if (name === undefined) continue
      if (isEventHandlerKey(name)) {
        const valueStart = ts.isPropertyAssignment(property)
          ? unwrapExpression(property.initializer).getStart(sourceFile)
          : ts.isShorthandPropertyAssignment(property)
            ? property.name.getStart(sourceFile)
            : property.getStart(sourceFile)
        jsxHandlerCandidates.push({
          name,
          valueStart,
          tagTarget,
          owners: ownerAtNode(property),
          elementStart,
          ...positionOf(property.name),
        })
        continue
      }
      if (tagTarget === undefined) continue
      if (ts.isShorthandPropertyAssignment(property)) {
        functionPropCandidates.push({
          target: tagTarget,
          name,
          valueStart: property.name.getStart(sourceFile),
          ...positionOf(property.name),
        })
      } else if (ts.isPropertyAssignment(property)) {
        if (isNullishExpression(property.initializer)) continue
        functionPropCandidates.push({
          target: tagTarget,
          name,
          valueStart: unwrapExpression(property.initializer).getStart(sourceFile),
          ...positionOf(property.name),
        })
      } else if (ts.isMethodDeclaration(property)) {
        functionPropCandidates.push({
          target: tagTarget,
          name,
          valueStart: property.getStart(sourceFile),
          ...positionOf(property.name),
        })
      }
    }
  }

  const visit = (node: ts.Node, parentScopeId: number): void => {
    if (ts.isSwitchStatement(node)) {
      visit(node.expression, parentScopeId)
      const switchScopeId = createScope(parentScopeId, false)
      for (const clause of node.caseBlock.clauses) {
        declareStatements(clause.statements, switchScopeId)
      }
      visit(node.caseBlock, switchScopeId)
      return
    }
    let scopeId = parentScopeId
    if (ts.isSourceFile(node)) {
      scopeId = rootScopeId
      declareStatements(node.statements, scopeId)
    } else if (isScopeFunctionNode(node)) {
      scopeId = createScope(parentScopeId, true)
      declareFunctionScope(node, scopeId)
    } else if (ts.isBlock(node)) {
      scopeId = createScope(parentScopeId, false)
      declareStatements(node.statements, scopeId)
    } else if (ts.isCatchClause(node)) {
      scopeId = createScope(parentScopeId, false)
      if (node.variableDeclaration !== undefined) {
        registerVariableDeclaration(node.variableDeclaration, scopeId, scopeId)
      }
    } else if (ts.isForStatement(node) || ts.isForInStatement(node) || ts.isForOfStatement(node)) {
      scopeId = createScope(parentScopeId, false)
      if (node.initializer !== undefined && ts.isVariableDeclarationList(node.initializer)) {
        declareVariableDeclarationList(node.initializer, scopeId)
      }
    }

    if (ts.isVariableDeclaration(node)) {
      const parent = node.parent
      const isVar =
        ts.isVariableDeclarationList(parent) &&
        (parent.flags & (ts.NodeFlags.Let | ts.NodeFlags.Const)) === 0
      const bindingScope = isVar ? nearestFunctionScope(scopeId) : scopeId
      registerVariableDeclaration(node, bindingScope, scopeId)
    }
    if (ts.isCallExpression(node)) {
      const target = callTargetOf(node.expression, scopeId)
      if (target !== undefined) {
        const firstArgument = node.arguments[0]
        calls.push({
          target,
          argument: firstArgument !== undefined ? callTargetOf(firstArgument, scopeId) : undefined,
        })
      }
    }
    if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression)) {
      const jsxTag = isJsxTagReference(node)
      references.push({
        kind: 'member',
        object: node.expression.text,
        name: node.name.text,
        scopeId,
        owners: ownerAtNode(node),
        jsxTag,
        taintableReference: !jsxTag && isTaintableReference(node),
        ...positionOf(node.name),
      })
    }
    if (
      ts.isElementAccessExpression(node) &&
      ts.isIdentifier(node.expression) &&
      ts.isStringLiteralLike(node.argumentExpression)
    ) {
      const jsxTag = isJsxTagReference(node)
      references.push({
        kind: 'member',
        object: node.expression.text,
        name: node.argumentExpression.text,
        scopeId,
        owners: ownerAtNode(node),
        jsxTag,
        taintableReference: !jsxTag && isTaintableReference(node),
        ...positionOf(node.argumentExpression),
      })
    }
    if (ts.isIdentifier(node) && ts.isExpression(node) && isReferenceIdentifier(node)) {
      const jsxTag = isJsxTagReference(node)
      if (BROWSER_GLOBALS.has(node.text)) {
        let currentScopeId: number | undefined = scopeId
        let shadowed = false
        while (currentScopeId !== undefined) {
          if (scopes.get(currentScopeId)?.bindings.has(node.text) === true) {
            shadowed = true
            break
          }
          currentScopeId = scopes.get(currentScopeId)?.parentId
        }
        if (!shadowed) hasNonReactClientSignal = true
      }
      references.push({
        kind: 'identifier',
        object: undefined,
        name: node.text,
        scopeId,
        owners: ownerAtNode(node),
        jsxTag,
        taintableReference: !jsxTag && isTaintableReference(node),
        ...positionOf(node),
      })
    }
    if (ts.isJsxAttribute(node)) {
      const propName = node.name.getText(sourceFile)
      const initializer = node.initializer
      const valueExpression =
        initializer !== undefined && ts.isJsxExpression(initializer)
          ? initializer.expression
          : undefined
      const element = node.parent?.parent
      const tagTarget =
        element !== undefined &&
        (ts.isJsxOpeningElement(element) || ts.isJsxSelfClosingElement(element))
          ? callTargetOf(element.tagName as ts.Expression, scopeId)
          : undefined
      if (isEventHandlerKey(propName)) {
        if (initializer !== undefined && ts.isJsxExpression(initializer)) {
          if (valueExpression !== undefined) {
            jsxHandlerCandidates.push({
              name: propName,
              valueStart: unwrapExpression(valueExpression).getStart(sourceFile),
              tagTarget,
              owners: ownerAtNode(node.name),
              elementStart: element?.getStart(sourceFile) ?? -1,
              ...positionOf(node.name),
            })
          }
        } else {
          jsxHandlerCandidates.push({
            name: propName,
            valueStart: undefined,
            tagTarget,
            owners: ownerAtNode(node.name),
            elementStart: element?.getStart(sourceFile) ?? -1,
            ...positionOf(node.name),
          })
        }
      } else if (valueExpression !== undefined && !isNullishExpression(valueExpression)) {
        if (tagTarget !== undefined) {
          functionPropCandidates.push({
            target: tagTarget,
            name: propName,
            valueStart: unwrapExpression(valueExpression).getStart(sourceFile),
            ...positionOf(node.name),
          })
        }
      }
    }
    if (ts.isJsxSpreadAttribute(node)) {
      const element = node.parent?.parent
      const tagTarget =
        element !== undefined &&
        (ts.isJsxOpeningElement(element) || ts.isJsxSelfClosingElement(element))
          ? callTargetOf(element.tagName as ts.Expression, scopeId)
          : undefined
      collectJsxSpreadExpression(
        node.expression,
        tagTarget,
        scopeId,
        element?.getStart(sourceFile) ?? -1
      )
    }
    if (
      ts.isJsxExpression(node) &&
      node.expression !== undefined &&
      !isNullishExpression(node.expression)
    ) {
      const parent = node.parent
      if (ts.isJsxElement(parent)) {
        const target = callTargetOf(parent.openingElement.tagName as ts.Expression, scopeId)
        if (target !== undefined) {
          functionPropCandidates.push({
            target,
            name: 'children',
            valueStart: unwrapExpression(node.expression).getStart(sourceFile),
            ...positionOf(node.expression),
          })
        }
      }
    }
    ts.forEachChild(node, (child) => visit(child, scopeId))
  }
  visit(sourceFile, rootScopeId)

  return {
    filePath,
    sourceText,
    hasUseClient: hasDirective('use client'),
    hasNonReactClientSignal,
    directive: directivePositions.get('use client'),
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
    externalExports,
    hasExternalExportStar,
    reactExportStars,
    reactExportStarPositions,
    contexts,
    contextCandidates,
    destructuringCandidates,
    calls,
    references,
    spreadCalls,
    functionPropCandidates,
    jsxHandlerCandidates,
    functionStarts,
    typeOnlyDependencies,
    rootScopeId,
    scopes,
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
      for (const target of info.typeOnlyDependencies) dependencies.add(target)
      for (const dependency of dependencies) {
        if (!modules.has(dependency) && !batchSet.has(dependency)) pending.add(dependency)
      }
    }
  }

  return modules
}

interface PropValueFlags {
  eventHandlerNames: Set<string>
  suppressedEventHandlers: Set<string>
  functionProp: boolean
  actionProp: boolean
}

interface FunctionReturnAnalysis extends PropValueFlags {}

interface FunctionReturnAnalyzer {
  (info: ModuleInfo, start: number): FunctionReturnAnalysis
  member(info: ModuleInfo, objectStart: number, propertyName: string): FunctionReturnAnalysis
  spreadExpression(info: ModuleInfo, start: number): FunctionReturnAnalysis
  isServerActionValue(info: ModuleInfo, start: number): boolean
  isNonServerFunctionValue(info: ModuleInfo, start: number): boolean
  isNullishValue(info: ModuleInfo, start: number): boolean
}

function createPropValueFlags(): PropValueFlags {
  return {
    eventHandlerNames: new Set(),
    suppressedEventHandlers: new Set(),
    functionProp: false,
    actionProp: false,
  }
}

function mergePropValueFlags(target: PropValueFlags, source: PropValueFlags): void {
  for (const name of source.eventHandlerNames) {
    target.eventHandlerNames.add(name)
    target.suppressedEventHandlers.delete(name)
  }
  for (const name of source.suppressedEventHandlers) {
    if (!target.eventHandlerNames.has(name)) target.suppressedEventHandlers.add(name)
  }
  target.functionProp ||= source.functionProp
  target.actionProp ||= source.actionProp
}

function applySpreadPropValueFlags(target: PropValueFlags, source: PropValueFlags): void {
  for (const name of source.eventHandlerNames) {
    target.eventHandlerNames.add(name)
    target.suppressedEventHandlers.delete(name)
  }
  for (const name of source.suppressedEventHandlers) {
    target.eventHandlerNames.delete(name)
    target.suppressedEventHandlers.add(name)
  }
  target.functionProp ||= source.functionProp
  target.actionProp ||= source.actionProp
}

function markFunctionProp(flags: PropValueFlags, propertyName: string | undefined): void {
  flags.functionProp = true
  if (propertyName === 'action' || propertyName === 'formAction') {
    flags.actionProp = true
  }
}

function setEventHandlerFlag(flags: PropValueFlags, propertyName: string): void {
  flags.eventHandlerNames.add(propertyName)
  flags.suppressedEventHandlers.delete(propertyName)
}

function suppressEventHandlerFlag(flags: PropValueFlags, propertyName: string): void {
  flags.eventHandlerNames.delete(propertyName)
  flags.suppressedEventHandlers.add(propertyName)
}

function hasEventHandlerFlag(flags: PropValueFlags): boolean {
  return flags.eventHandlerNames.size > 0
}

type IdentifierValueResolver = (
  identifier: ts.Identifier
) => ts.Expression | ts.FunctionLikeDeclaration | undefined

function expressionPropValueFlags(
  expression: ts.Expression,
  resolveIdentifier?: IdentifierValueResolver,
  seen = new Set<ts.Node>(),
  isReassigned?: (identifier: ts.Identifier) => boolean,
  isServerActionExpression?: (expression: ts.Expression) => boolean
): PropValueFlags {
  const flags = createPropValueFlags()
  const unwrapped = unwrapExpression(expression)
  if (ts.isIdentifier(unwrapped)) {
    if (resolveIdentifier === undefined || seen.has(unwrapped)) return flags
    seen.add(unwrapped)
    const value = resolveIdentifier(unwrapped)
    if (value === undefined || isFunctionLikeNode(value)) return flags
    return expressionPropValueFlags(
      value,
      resolveIdentifier,
      seen,
      isReassigned,
      isServerActionExpression
    )
  }
  if (ts.isObjectLiteralExpression(unwrapped)) {
    for (const property of unwrapped.properties) {
      if (ts.isSpreadAssignment(property)) {
        applySpreadPropValueFlags(
          flags,
          expressionPropValueFlags(
            property.expression,
            resolveIdentifier,
            new Set(seen),
            isReassigned,
            isServerActionExpression
          )
        )
        continue
      }
      if (
        !ts.isPropertyAssignment(property) &&
        !ts.isShorthandPropertyAssignment(property) &&
        !ts.isMethodDeclaration(property) &&
        !ts.isGetAccessorDeclaration(property) &&
        !ts.isSetAccessorDeclaration(property)
      ) {
        continue
      }
      const name = propertyNameText(property.name)
      const handlerName = name !== undefined && isEventHandlerKey(name) ? name : undefined
      if (
        ts.isPropertyAssignment(property) &&
        isNullishValueExpression(property.initializer, resolveIdentifier, new Set(), isReassigned)
      ) {
        if (handlerName !== undefined) suppressEventHandlerFlag(flags, handlerName)
        continue
      }
      if (handlerName !== undefined) {
        if (
          ts.isShorthandPropertyAssignment(property) &&
          isNullishValueExpression(property.name, resolveIdentifier, new Set(), isReassigned)
        ) {
          suppressEventHandlerFlag(flags, handlerName)
          continue
        }
        const serverAction =
          ts.isShorthandPropertyAssignment(property) || ts.isPropertyAssignment(property)
            ? isServerActionExpression !== undefined
              ? isServerActionExpression(
                  ts.isShorthandPropertyAssignment(property) ? property.name : property.initializer
                )
              : (() => {
                  const functions = functionsFromExpression(
                    ts.isShorthandPropertyAssignment(property)
                      ? property.name
                      : property.initializer,
                    resolveIdentifier,
                    new Set(seen)
                  )
                  return functions.length > 0 && functions.every(isServerActionFunction)
                })()
            : isFunctionLikeNode(property) && isServerActionFunction(property)
        if (serverAction) {
          suppressEventHandlerFlag(flags, handlerName)
          continue
        }
        setEventHandlerFlag(flags, handlerName)
        continue
      }
      if (ts.isShorthandPropertyAssignment(property)) {
        const functions = functionsFromExpression(property.name, resolveIdentifier, new Set(seen))
        if (functions.some((fn) => !isServerActionFunction(fn))) {
          markFunctionProp(flags, name)
        }
        continue
      }
      if (ts.isPropertyAssignment(property)) {
        const functions = functionsFromExpression(
          property.initializer,
          resolveIdentifier,
          new Set(seen)
        )
        if (functions.some((fn) => !isServerActionFunction(fn))) {
          markFunctionProp(flags, name)
          continue
        }
      }
      if (ts.isMethodDeclaration(property) && !isServerActionFunction(property)) {
        markFunctionProp(flags, name)
      }
    }
    return flags
  }
  if (ts.isConditionalExpression(unwrapped)) {
    mergePropValueFlags(
      flags,
      expressionPropValueFlags(
        unwrapped.whenTrue,
        resolveIdentifier,
        new Set(seen),
        isReassigned,
        isServerActionExpression
      )
    )
    mergePropValueFlags(
      flags,
      expressionPropValueFlags(
        unwrapped.whenFalse,
        resolveIdentifier,
        new Set(seen),
        isReassigned,
        isServerActionExpression
      )
    )
    return flags
  }
  if (ts.isBinaryExpression(unwrapped)) {
    const operator = unwrapped.operatorToken.kind
    if (operator === ts.SyntaxKind.CommaToken) {
      return expressionPropValueFlags(
        unwrapped.right,
        resolveIdentifier,
        seen,
        isReassigned,
        isServerActionExpression
      )
    }
    if (
      operator === ts.SyntaxKind.BarBarToken ||
      operator === ts.SyntaxKind.QuestionQuestionToken ||
      operator === ts.SyntaxKind.AmpersandAmpersandToken
    ) {
      mergePropValueFlags(
        flags,
        expressionPropValueFlags(
          unwrapped.left,
          resolveIdentifier,
          new Set(seen),
          isReassigned,
          isServerActionExpression
        )
      )
      mergePropValueFlags(
        flags,
        expressionPropValueFlags(
          unwrapped.right,
          resolveIdentifier,
          new Set(seen),
          isReassigned,
          isServerActionExpression
        )
      )
    }
    return flags
  }
  if (ts.isCallExpression(unwrapped)) {
    const firstArgument = unwrapped.arguments[0]
    if (firstArgument === undefined) return flags
    const callback = unwrapExpression(firstArgument)
    if (ts.isArrowFunction(callback) || ts.isFunctionExpression(callback)) {
      mergePropValueFlags(
        flags,
        syntaxFunctionReturnsPropValueFlags(
          callback,
          resolveIdentifier,
          isReassigned,
          isServerActionExpression
        )
      )
    }
  }
  return flags
}

function syntaxFunctionReturnsPropValueFlags(
  node: ts.FunctionLikeDeclaration,
  resolveIdentifier?: IdentifierValueResolver,
  isReassigned?: (identifier: ts.Identifier) => boolean,
  isServerActionExpression?: (expression: ts.Expression) => boolean
): PropValueFlags {
  const flags = createPropValueFlags()
  const body = node.body
  if (body === undefined) return flags
  if (!ts.isBlock(body)) {
    return expressionPropValueFlags(
      body,
      resolveIdentifier,
      new Set(),
      isReassigned,
      isServerActionExpression
    )
  }
  const visit = (current: ts.Node): void => {
    if (current !== body && isFunctionLikeNode(current)) return
    if (ts.isReturnStatement(current) && current.expression !== undefined) {
      mergePropValueFlags(
        flags,
        expressionPropValueFlags(
          current.expression,
          resolveIdentifier,
          new Set(),
          isReassigned,
          isServerActionExpression
        )
      )
      return
    }
    ts.forEachChild(current, visit)
  }
  visit(body)
  return flags
}

function functionsFromExpression(
  expression: ts.Expression,
  resolveIdentifier?: IdentifierValueResolver,
  seen = new Set<ts.Node>()
): ts.FunctionLikeDeclaration[] {
  const unwrapped = unwrapExpression(expression)
  if (isFunctionLikeNode(unwrapped)) return [unwrapped]
  if (ts.isIdentifier(unwrapped)) {
    if (resolveIdentifier === undefined || seen.has(unwrapped)) return []
    seen.add(unwrapped)
    const value = resolveIdentifier(unwrapped)
    if (value === undefined) return []
    if (isFunctionLikeNode(value)) return [value]
    return functionsFromExpression(value, resolveIdentifier, seen)
  }
  if (ts.isPropertyAccessExpression(unwrapped)) {
    return functionsFromObjectLiteralProperty(
      unwrapped.expression,
      unwrapped.name.text,
      resolveIdentifier,
      seen
    )
  }
  if (
    ts.isElementAccessExpression(unwrapped) &&
    ts.isStringLiteralLike(unwrapped.argumentExpression)
  ) {
    return functionsFromObjectLiteralProperty(
      unwrapped.expression,
      unwrapped.argumentExpression.text,
      resolveIdentifier,
      seen
    )
  }
  if (ts.isConditionalExpression(unwrapped)) {
    return [
      ...functionsFromExpression(unwrapped.whenTrue, resolveIdentifier, seen),
      ...functionsFromExpression(unwrapped.whenFalse, resolveIdentifier, seen),
    ]
  }
  if (ts.isBinaryExpression(unwrapped)) {
    const operator = unwrapped.operatorToken.kind
    if (operator === ts.SyntaxKind.CommaToken) {
      return functionsFromExpression(unwrapped.right, resolveIdentifier, seen)
    }
    if (
      operator === ts.SyntaxKind.BarBarToken ||
      operator === ts.SyntaxKind.QuestionQuestionToken ||
      operator === ts.SyntaxKind.AmpersandAmpersandToken ||
      operator === ts.SyntaxKind.EqualsToken
    ) {
      return [
        ...functionsFromExpression(unwrapped.left, resolveIdentifier, seen),
        ...functionsFromExpression(unwrapped.right, resolveIdentifier, seen),
      ]
    }
  }
  if (ts.isCallExpression(unwrapped)) {
    const firstArgument = unwrapped.arguments[0]
    if (firstArgument !== undefined) {
      return functionsFromExpression(firstArgument, resolveIdentifier, seen)
    }
  }
  return []
}

function functionsFromObjectLiteralProperty(
  expression: ts.Expression,
  propertyName: string,
  resolveIdentifier?: IdentifierValueResolver,
  seen = new Set<ts.Node>()
): ts.FunctionLikeDeclaration[] {
  const expressionSeen = new Set(seen)
  let unwrapped = unwrapExpression(expression)
  while (
    ts.isIdentifier(unwrapped) &&
    resolveIdentifier !== undefined &&
    !expressionSeen.has(unwrapped)
  ) {
    expressionSeen.add(unwrapped)
    const value = resolveIdentifier(unwrapped)
    if (value === undefined) return []
    if (isFunctionLikeNode(value)) return []
    unwrapped = unwrapExpression(value)
  }
  if (!ts.isObjectLiteralExpression(unwrapped)) return []
  for (const property of unwrapped.properties) {
    if (ts.isShorthandPropertyAssignment(property)) {
      if (propertyNameText(property.name) !== propertyName) continue
      if (resolveIdentifier === undefined) continue
      const value = resolveIdentifier(property.name)
      if (value === undefined) continue
      if (isFunctionLikeNode(value)) return [value]
      return functionsFromExpression(value, resolveIdentifier, expressionSeen)
    }
    if (!ts.isPropertyAssignment(property) && !ts.isMethodDeclaration(property)) {
      continue
    }
    if (propertyNameText(property.name) !== propertyName) continue
    if (ts.isMethodDeclaration(property)) return [property]
    return functionsFromExpression(property.initializer, resolveIdentifier, expressionSeen)
  }
  return []
}

function valueFromObjectLiteralProperty(
  expression: ts.Expression,
  propertyName: string,
  resolveIdentifier?: IdentifierValueResolver,
  seen = new Set<ts.Node>()
): ts.Expression | ts.FunctionLikeDeclaration | undefined {
  const expressionSeen = new Set(seen)
  let unwrapped = unwrapExpression(expression)
  while (
    ts.isIdentifier(unwrapped) &&
    resolveIdentifier !== undefined &&
    !expressionSeen.has(unwrapped)
  ) {
    expressionSeen.add(unwrapped)
    const value = resolveIdentifier(unwrapped)
    if (value === undefined) return undefined
    if (isFunctionLikeNode(value)) return undefined
    unwrapped = unwrapExpression(value)
  }
  if (!ts.isObjectLiteralExpression(unwrapped)) return undefined
  for (const property of unwrapped.properties) {
    if (ts.isShorthandPropertyAssignment(property)) {
      if (propertyNameText(property.name) !== propertyName) continue
      return resolveIdentifier?.(property.name)
    }
    if (!ts.isPropertyAssignment(property) && !ts.isMethodDeclaration(property)) {
      continue
    }
    if (propertyNameText(property.name) !== propertyName) continue
    if (ts.isMethodDeclaration(property)) return property
    return property.initializer
  }
  return undefined
}

function relatedFunctionNodes(
  node: ts.Node,
  resolveIdentifier?: IdentifierValueResolver,
  isReassigned?: (identifier: ts.Identifier) => boolean
): ts.FunctionLikeDeclaration[] {
  if (isFunctionLikeNode(node)) return [node]
  if (
    ts.isConditionalExpression(node) ||
    ts.isBinaryExpression(node) ||
    ts.isCallExpression(node)
  ) {
    return functionsFromExpression(node, resolveIdentifier)
  }
  if (ts.isPropertyAccessExpression(node)) {
    return functionsFromObjectLiteralProperty(node.expression, node.name.text, resolveIdentifier)
  }
  if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) {
    return functionsFromObjectLiteralProperty(
      node.expression,
      node.argumentExpression.text,
      resolveIdentifier
    )
  }
  if (!ts.isIdentifier(node)) return []
  const parent = node.parent
  if (ts.isFunctionDeclaration(parent) || ts.isFunctionExpression(parent)) return [parent]
  if (
    ts.isVariableDeclaration(parent) &&
    parent.name === node &&
    parent.initializer !== undefined
  ) {
    return functionsFromExpression(parent.initializer, resolveIdentifier)
  }
  if (ts.isParameter(parent) && parent.name === node && parent.initializer !== undefined) {
    return functionsFromExpression(parent.initializer, resolveIdentifier)
  }
  if (ts.isBindingElement(parent) && parent.name === node) {
    const pattern = parent.parent
    if (ts.isObjectBindingPattern(pattern)) {
      const chain = bindingPatternChain(parent, pattern)
      if (chain !== undefined) {
        let currentValues: (ts.Expression | ts.FunctionLikeDeclaration)[] =
          chain.baseInitializer !== undefined ? [chain.baseInitializer] : []
        for (const segment of chain.segments) {
          const nextValues: (ts.Expression | ts.FunctionLikeDeclaration)[] = []
          for (const value of currentValues) {
            if (isFunctionLikeNode(value)) continue
            const functions = functionsFromObjectLiteralProperty(
              value,
              segment.propertyName,
              resolveIdentifier
            )
            if (functions.length > 0) {
              nextValues.push(...functions)
              continue
            }
            const propertyValue = valueFromObjectLiteralProperty(
              value,
              segment.propertyName,
              resolveIdentifier
            )
            if (propertyValue !== undefined) {
              if (isFunctionLikeNode(propertyValue)) {
                nextValues.push(propertyValue)
              } else if (
                !isUndefinedExpression(propertyValue, resolveIdentifier, new Set(), isReassigned)
              ) {
                nextValues.push(propertyValue)
              }
            }
          }
          const definedNextValues = nextValues.filter(
            (value) =>
              isFunctionLikeNode(value) ||
              !isUndefinedExpression(value, resolveIdentifier, new Set(), isReassigned)
          )
          if (definedNextValues.length > 0) {
            currentValues = definedNextValues
          } else if (segment.element.initializer !== undefined) {
            currentValues = [segment.element.initializer]
          } else {
            currentValues = []
          }
        }
        const functions: ts.FunctionLikeDeclaration[] = []
        for (const value of currentValues) {
          if (isFunctionLikeNode(value)) {
            functions.push(value)
          } else {
            functions.push(...functionsFromExpression(value, resolveIdentifier))
          }
        }
        return functions
      }
    }
    if (parent.initializer !== undefined) {
      return functionsFromExpression(parent.initializer, resolveIdentifier)
    }
  }
  return []
}

async function createFunctionReturnAnalyzer(
  modules: Map<string, ModuleInfo>
): Promise<FunctionReturnAnalyzer> {
  const virtualFiles = new Map<string, string>()
  for (const info of modules.values()) {
    virtualFiles.set(path.resolve(info.filePath), info.sourceText)
  }

  const addDeclarationDirectory = async (dirPath: string): Promise<void> => {
    const realDir = await realpath(dirPath)
    const entries = await readdir(realDir, { withFileTypes: true })
    await Promise.all(
      entries.map(async (entry) => {
        const entryPath = path.join(realDir, entry.name)
        if (entry.isDirectory()) {
          await addDeclarationDirectory(entryPath)
          return
        }
        if (!entry.name.endsWith('.d.ts')) return
        virtualFiles.set(path.resolve(entryPath), await readFile(entryPath, 'utf8'))
      })
    )
  }

  const typescriptLibDir = await realpath(
    path.dirname(requireFromScript.resolve('typescript/package.json'))
  ).then((packageDir) => realpath(path.join(packageDir, 'lib')))
  const libNames = (await readdir(typescriptLibDir)).filter((name) => /^lib\..*\.d\.ts$/.test(name))
  const selectCompilerLibNames = (availableLibNames: string[]): string[] => {
    const available = new Set(availableLibNames)
    const versioned = availableLibNames
      .filter((name) => /^lib\.es\d+\.d\.ts$/.test(name))
      .toSorted(
        (left, right) =>
          Number(left.slice('lib.es'.length, -'.d.ts'.length)) -
          Number(right.slice('lib.es'.length, -'.d.ts'.length))
      )
    const baseLib =
      versioned.at(-1) ?? (available.has('lib.esnext.d.ts') ? 'lib.esnext.d.ts' : undefined)
    if (baseLib === undefined) {
      throw new Error('failed to locate a TypeScript base ES lib declaration file')
    }
    const selected = [baseLib]
    if (available.has('lib.esnext.error.d.ts')) selected.push('lib.esnext.error.d.ts')
    if (available.has('lib.dom.d.ts')) {
      selected.push('lib.dom.d.ts')
    } else {
      throw new Error('failed to locate TypeScript lib.dom.d.ts declaration file')
    }
    return selected
  }
  const compilerLibNames = selectCompilerLibNames(libNames)
  const availableLibNames = new Set(libNames)
  const loadedLibNames = new Set<string>()
  const loadCompilerLib = async (name: string): Promise<void> => {
    if (loadedLibNames.has(name)) return
    loadedLibNames.add(name)
    const libPath = path.join(typescriptLibDir, name)
    const text = await readFile(libPath, 'utf8')
    virtualFiles.set(path.resolve(libPath), text)
    const referencedLibs = Array.from(
      text.matchAll(/\/\/\/\s*<reference\s+lib=["']([^"']+)["']/g),
      (match) => `lib.${match[1]}.d.ts`
    ).filter((referenceName) => availableLibNames.has(referenceName))
    await Promise.all(referencedLibs.map(loadCompilerLib))
  }
  await Promise.all(compilerLibNames.map(loadCompilerLib))

  const reactPackageJsonPath = requireFromScript.resolve('@types/react/package.json')
  const reactTypesDir = await realpath(path.dirname(reactPackageJsonPath))
  const reactDomTypesDir = await realpath(
    path.dirname(requireFromScript.resolve('@types/react-dom/package.json'))
  )
  const csstypePackageJsonPath = createRequire(path.join(reactTypesDir, 'package.json')).resolve(
    'csstype/package.json'
  )
  const csstypeTypesDir = await realpath(path.dirname(csstypePackageJsonPath))
  await addDeclarationDirectory(reactTypesDir)
  await addDeclarationDirectory(reactDomTypesDir)
  await addDeclarationDirectory(csstypeTypesDir)

  const reactIndexPath = path.join(reactTypesDir, 'index.d.ts')
  const reactDomIndexPath = path.join(reactDomTypesDir, 'index.d.ts')
  const csstypeIndexPath = path.join(csstypeTypesDir, 'index.d.ts')
  const resolveVirtualModule = (
    name: string,
    containingFile: string
  ): ts.ResolvedModuleFull | undefined => {
    const staticModules = new Map<string, string>([
      ['react', reactIndexPath],
      ['react/jsx-runtime', path.join(reactTypesDir, 'jsx-runtime.d.ts')],
      ['react/jsx-dev-runtime', path.join(reactTypesDir, 'jsx-dev-runtime.d.ts')],
      ['react/experimental', path.join(reactTypesDir, 'experimental.d.ts')],
      ['react-dom', reactDomIndexPath],
      ['react-dom/client', path.join(reactDomTypesDir, 'client.d.ts')],
      ['react-dom/server', path.join(reactDomTypesDir, 'server.d.ts')],
      ['react-dom/static', path.join(reactDomTypesDir, 'static.d.ts')],
      ['react-dom/experimental', path.join(reactDomTypesDir, 'experimental.d.ts')],
      ['csstype', csstypeIndexPath],
    ])
    const mapped = staticModules.get(name)
    if (mapped !== undefined && virtualFiles.has(path.resolve(mapped))) {
      return { resolvedFileName: mapped, extension: ts.Extension.Dts }
    }
    if (name.startsWith('react-dom/')) {
      const candidate = path.join(reactDomTypesDir, `${name.slice('react-dom/'.length)}.d.ts`)
      if (virtualFiles.has(path.resolve(candidate))) {
        return { resolvedFileName: candidate, extension: ts.Extension.Dts }
      }
    }
    if (!name.startsWith('.') && !name.startsWith('#')) return undefined
    const bases = localResolutionBases(containingFile, name)
    if (bases === undefined) return undefined
    for (const base of bases) {
      for (const candidate of declarationResolutionCandidates(base)) {
        const resolved = path.resolve(candidate)
        if (!virtualFiles.has(resolved)) continue
        return {
          resolvedFileName: resolved,
          extension: resolved.endsWith('.tsx')
            ? ts.Extension.Tsx
            : resolved.endsWith('.d.ts')
              ? ts.Extension.Dts
              : ts.Extension.Ts,
        }
      }
    }
    return undefined
  }

  const options: ts.CompilerOptions = {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ESNext,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    lib: compilerLibNames,
    types: [],
  }
  const host = ts.createCompilerHost(options)
  host.getSourceFile = (fileName, languageVersion) => {
    const text = virtualFiles.get(path.resolve(fileName))
    if (text === undefined) return undefined
    const kind = fileName.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
    return ts.createSourceFile(fileName, text, languageVersion, true, kind)
  }
  host.fileExists = (fileName) => virtualFiles.has(path.resolve(fileName))
  host.readFile = (fileName) => virtualFiles.get(path.resolve(fileName))
  host.writeFile = () => {}
  host.resolveModuleNames = (moduleNames, containingFile) =>
    moduleNames.map((name) => resolveVirtualModule(name, containingFile))

  const program = ts.createProgram([...modules.keys()], options, host)
  const checker = program.getTypeChecker()
  const sourceFiles = new Map<string, ts.SourceFile>()
  for (const sourceFile of program.getSourceFiles()) {
    sourceFiles.set(path.resolve(sourceFile.fileName), sourceFile)
  }
  type AssignedValue = ts.Expression | ts.FunctionLikeDeclaration
  interface AssignedTarget {
    identifier: ts.Identifier
    propertyPath: (string | number)[]
    defaultValues: AssignedValue[]
    uncertain: boolean
  }
  type AssignedExtraction =
    { kind: 'value'; value: AssignedValue } | { kind: 'missing' } | { kind: 'uncertain' }
  let assignedValuesCache: Map<ts.Symbol, AssignedValue[]> | undefined
  const extractAssignedValue = (
    expression: ts.Expression,
    propertyPath: (string | number)[]
  ): AssignedExtraction => {
    let current: AssignedValue = unwrapExpression(expression)
    for (const segment of propertyPath) {
      if (isFunctionLikeNode(current)) return { kind: 'uncertain' }
      const unwrapped = unwrapExpression(current)
      if (typeof segment === 'string') {
        if (!ts.isObjectLiteralExpression(unwrapped)) return { kind: 'uncertain' }
        let outcome: AssignedExtraction | undefined
        for (const property of unwrapped.properties) {
          if (ts.isSpreadAssignment(property)) {
            outcome = { kind: 'uncertain' }
            continue
          }
          if (propertyNameText(property.name) !== segment) continue
          if (ts.isPropertyAssignment(property)) {
            outcome = { kind: 'value', value: property.initializer }
          } else if (ts.isShorthandPropertyAssignment(property)) {
            outcome = { kind: 'value', value: property.name }
          } else if (ts.isMethodDeclaration(property) || ts.isGetAccessorDeclaration(property)) {
            outcome = { kind: 'value', value: property }
          }
        }
        if (outcome === undefined) return { kind: 'missing' }
        if (outcome.kind !== 'value') return outcome
        current = outcome.value
      } else {
        if (!ts.isArrayLiteralExpression(unwrapped)) return { kind: 'uncertain' }
        for (let index = 0; index < segment; index++) {
          const earlierElement = unwrapped.elements[index]
          if (earlierElement !== undefined && ts.isSpreadElement(earlierElement)) {
            return { kind: 'uncertain' }
          }
        }
        const element = unwrapped.elements[segment]
        if (element === undefined || ts.isOmittedExpression(element)) {
          return { kind: 'missing' }
        }
        if (ts.isSpreadElement(element)) return { kind: 'uncertain' }
        current = element
      }
    }
    return { kind: 'value', value: current }
  }
  const isUndefinedAssignedValue = (value: AssignedValue): boolean => {
    if (isFunctionLikeNode(value)) return false
    const unwrapped = unwrapExpression(value)
    return (
      ts.isVoidExpression(unwrapped) ||
      (ts.isIdentifier(unwrapped) && unwrapped.text === 'undefined')
    )
  }
  const mayBeUndefinedAssignedValue = (
    value: AssignedValue,
    seenSymbols = new Set<ts.Symbol>()
  ): boolean => {
    if (isUndefinedAssignedValue(value)) return true
    if (isFunctionLikeNode(value)) return false
    const unwrapped = unwrapExpression(value)
    if (ts.isConditionalExpression(unwrapped)) {
      return (
        mayBeUndefinedAssignedValue(unwrapped.whenTrue, new Set(seenSymbols)) ||
        mayBeUndefinedAssignedValue(unwrapped.whenFalse, new Set(seenSymbols))
      )
    }
    if (ts.isBinaryExpression(unwrapped)) {
      const operator = unwrapped.operatorToken.kind
      if (operator === ts.SyntaxKind.CommaToken) {
        return mayBeUndefinedAssignedValue(unwrapped.right, seenSymbols)
      }
      if (operator === ts.SyntaxKind.AmpersandAmpersandToken) {
        return (
          mayBeUndefinedAssignedValue(unwrapped.left, new Set(seenSymbols)) ||
          mayBeUndefinedAssignedValue(unwrapped.right, new Set(seenSymbols))
        )
      }
      if (
        operator === ts.SyntaxKind.BarBarToken ||
        operator === ts.SyntaxKind.QuestionQuestionToken
      ) {
        return mayBeUndefinedAssignedValue(unwrapped.right, new Set(seenSymbols))
      }
    }
    if (!ts.isIdentifier(unwrapped)) return false
    let symbol = checker.getSymbolAtLocation(unwrapped)
    if (
      unwrapped.parent !== undefined &&
      ts.isShorthandPropertyAssignment(unwrapped.parent) &&
      unwrapped.parent.name === unwrapped
    ) {
      symbol = checker.getShorthandAssignmentValueSymbol(unwrapped.parent) ?? symbol
    }
    if (symbol === undefined || seenSymbols.has(symbol)) return false
    const nextSeen = new Set(seenSymbols)
    nextSeen.add(symbol)
    for (const declaration of symbol.getDeclarations() ?? []) {
      if (ts.isVariableDeclaration(declaration)) {
        if (declaration.initializer !== undefined) {
          if (mayBeUndefinedAssignedValue(declaration.initializer, nextSeen)) return true
          continue
        }
        const declarationList = declaration.parent
        if (!ts.isVariableDeclarationList(declarationList)) continue
        const isConst = (declarationList.flags & ts.NodeFlags.Const) !== 0
        if (!isConst) return true
        continue
      }
      if (ts.isParameter(declaration)) {
        if (declaration.initializer !== undefined) {
          if (mayBeUndefinedAssignedValue(declaration.initializer, nextSeen)) return true
        } else if (declaration.questionToken !== undefined) {
          return true
        }
      }
    }
    return false
  }
  const collectAssignedIdentifiers = (
    expression: ts.Expression,
    targets: AssignedTarget[],
    propertyPath: (string | number)[] = [],
    defaultValues: AssignedValue[] = [],
    uncertain = false
  ): void => {
    const unwrapped = unwrapExpression(expression)
    if (
      ts.isBinaryExpression(unwrapped) &&
      unwrapped.operatorToken.kind === ts.SyntaxKind.EqualsToken
    ) {
      const left = unwrapExpression(unwrapped.left)
      if (ts.isIdentifier(left)) {
        targets.push({
          identifier: left,
          propertyPath,
          defaultValues: [...defaultValues, unwrapped.right],
          uncertain,
        })
        return
      }
      const nestedTargets: AssignedTarget[] = []
      collectAssignedIdentifiers(left, nestedTargets, [], [], false)
      for (const nested of nestedTargets) {
        const nextUncertain = uncertain || nested.uncertain
        const nextPath = nextUncertain ? propertyPath : [...propertyPath, ...nested.propertyPath]
        const nextDefaults = [...nested.defaultValues]
        const extractedDefault = nested.uncertain
          ? ({ kind: 'uncertain' } as const)
          : extractAssignedValue(unwrapped.right, nested.propertyPath)
        if (extractedDefault.kind === 'value') {
          nextDefaults.push(extractedDefault.value)
        } else if (extractedDefault.kind === 'uncertain') {
          nextDefaults.push(unwrapped.right)
        }
        targets.push({
          identifier: nested.identifier,
          propertyPath: nextPath,
          defaultValues: nextDefaults,
          uncertain: nextUncertain,
        })
      }
      return
    }
    if (ts.isIdentifier(unwrapped)) {
      targets.push({ identifier: unwrapped, propertyPath, defaultValues, uncertain })
      return
    }
    if (ts.isObjectLiteralExpression(unwrapped)) {
      for (const property of unwrapped.properties) {
        if (ts.isShorthandPropertyAssignment(property)) {
          const propertyName = propertyNameText(property.name)
          const nextDefaults =
            property.objectAssignmentInitializer !== undefined
              ? [property.objectAssignmentInitializer, ...defaultValues]
              : defaultValues
          targets.push({
            identifier: property.name,
            propertyPath:
              propertyName === undefined ? propertyPath : [...propertyPath, propertyName],
            defaultValues: nextDefaults,
            uncertain: uncertain || propertyName === undefined,
          })
        } else if (ts.isPropertyAssignment(property)) {
          const propertyName = propertyNameText(property.name)
          collectAssignedIdentifiers(
            property.initializer,
            targets,
            propertyName === undefined ? propertyPath : [...propertyPath, propertyName],
            [],
            uncertain || propertyName === undefined
          )
        } else if (ts.isSpreadAssignment(property)) {
          collectAssignedIdentifiers(
            property.expression,
            targets,
            propertyPath,
            defaultValues,
            uncertain
          )
        }
      }
      return
    }
    if (ts.isArrayLiteralExpression(unwrapped)) {
      for (const [index, element] of unwrapped.elements.entries()) {
        if (ts.isOmittedExpression(element)) continue
        if (ts.isSpreadElement(element)) {
          collectAssignedIdentifiers(
            element.expression,
            targets,
            propertyPath,
            defaultValues,
            uncertain
          )
        } else {
          collectAssignedIdentifiers(
            element,
            targets,
            [...propertyPath, index],
            defaultValues,
            uncertain
          )
        }
      }
    }
  }
  const getAssignedValues = (): Map<ts.Symbol, AssignedValue[]> => {
    if (assignedValuesCache !== undefined) return assignedValuesCache
    const assigned = new Map<ts.Symbol, AssignedValue[]>()
    for (const info of modules.values()) {
      const sourceFile = sourceFiles.get(path.resolve(info.filePath))
      if (sourceFile === undefined) continue
      const visit = (node: ts.Node): void => {
        if (
          ts.isBinaryExpression(node) &&
          node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
          node.operatorToken.kind <= ts.SyntaxKind.LastAssignment
        ) {
          const targets: AssignedTarget[] = []
          collectAssignedIdentifiers(node.left, targets)
          for (const target of targets) {
            let symbol: ts.Symbol | undefined
            if (
              target.identifier.parent !== undefined &&
              ts.isShorthandPropertyAssignment(target.identifier.parent) &&
              target.identifier.parent.name === target.identifier
            ) {
              symbol = checker.getShorthandAssignmentValueSymbol(target.identifier.parent)
            }
            symbol ??= checker.getSymbolAtLocation(target.identifier)
            if (symbol === undefined) continue
            const extraction = target.uncertain
              ? ({ kind: 'uncertain' } as const)
              : extractAssignedValue(node.right, target.propertyPath)
            const assignedList: AssignedValue[] = []
            if (extraction.kind === 'uncertain') {
              assignedList.push(node.right, ...target.defaultValues)
            } else if (extraction.kind === 'missing') {
              assignedList.push(
                ...(target.defaultValues.length > 0 ? target.defaultValues : [node.right])
              )
            } else if (
              isUndefinedAssignedValue(extraction.value) &&
              target.defaultValues.length > 0
            ) {
              assignedList.push(...target.defaultValues)
            } else {
              assignedList.push(extraction.value)
              if (
                target.defaultValues.length > 0 &&
                mayBeUndefinedAssignedValue(extraction.value)
              ) {
                assignedList.push(...target.defaultValues)
              }
            }
            const values = assigned.get(symbol)
            if (values === undefined) {
              assigned.set(symbol, assignedList)
            } else {
              values.push(...assignedList)
            }
          }
        }
        ts.forEachChild(node, visit)
      }
      visit(sourceFile)
    }
    assignedValuesCache = assigned
    return assigned
  }
  const isReassignedIdentifier = (identifier: ts.Identifier): boolean => {
    let symbol = checker.getSymbolAtLocation(identifier)
    if (
      identifier.parent !== undefined &&
      ts.isShorthandPropertyAssignment(identifier.parent) &&
      identifier.parent.name === identifier
    ) {
      const shorthandSymbol = checker.getShorthandAssignmentValueSymbol(identifier.parent)
      if (shorthandSymbol !== undefined) symbol = shorthandSymbol
    }
    return symbol !== undefined && getAssignedValues().has(symbol)
  }
  const valueNodesByFile = new Map<string, Map<number, ts.Node>>()

  const getValueNodes = (filePath: string): Map<number, ts.Node> => {
    const existing = valueNodesByFile.get(filePath)
    if (existing !== undefined) return existing
    const nodes = new Map<number, ts.Node>()
    const sourceFile = sourceFiles.get(filePath)
    if (sourceFile !== undefined) {
      const nodePriority = (node: ts.Node): number => {
        if (isFunctionLikeNode(node)) return 5
        if (ts.isConditionalExpression(node) || ts.isBinaryExpression(node)) return 4
        if (
          ts.isCallExpression(node) ||
          ts.isPropertyAccessExpression(node) ||
          ts.isElementAccessExpression(node)
        ) {
          return 3
        }
        if (
          ts.isIdentifier(node) ||
          node.kind === ts.SyntaxKind.NullKeyword ||
          ts.isVoidExpression(node)
        ) {
          return 1
        }
        return 0
      }
      const visit = (node: ts.Node): void => {
        const priority = nodePriority(node)
        if (priority > 0) {
          const start = node.getStart(sourceFile)
          const existingNode = nodes.get(start)
          if (existingNode === undefined || priority > nodePriority(existingNode)) {
            nodes.set(start, node)
          }
        }
        ts.forEachChild(node, visit)
      }
      visit(sourceFile)
    }
    valueNodesByFile.set(filePath, nodes)
    return nodes
  }

  const nullishTypeFlags =
    ts.TypeFlags.Undefined | ts.TypeFlags.Null | ts.TypeFlags.Void | ts.TypeFlags.Never

  const isOnlyNullishType = (type: ts.Type): boolean => {
    if (type.isUnion()) return type.types.every(isOnlyNullishType)
    if (type.isIntersection()) return type.types.every(isOnlyNullishType)
    return (type.flags & nullishTypeFlags) !== 0
  }

  const isCallableType = (type: ts.Type, seen: Set<ts.Type>): boolean => {
    if (seen.has(type)) return false
    seen.add(type)
    if (type.isUnion()) return type.types.some((part) => isCallableType(part, seen))
    if ((type.flags & ts.TypeFlags.TypeParameter) !== 0) {
      const constraint = checker.getBaseConstraintOfType(type)
      if (constraint !== undefined && isCallableType(constraint, seen)) return true
    }
    return type.getCallSignatures().length > 0
  }

  const isServerActionProperty = (property: ts.Symbol): boolean => {
    const values = valuesFromSymbol(property, new Set())
    if (values.length === 0) return false
    return values.every((value) =>
      isFunctionLikeNode(value)
        ? isServerActionFunction(value)
        : ts.isExpression(value) && isServerActionExpressionWithSymbols(value, new Set())
    )
  }

  const typePropValueFlags = (
    type: ts.Type,
    location: ts.Node,
    seen: Set<ts.Type>,
    serverActionProps: Set<string> = new Set(),
    includeOptional = true
  ): PropValueFlags => {
    const flags = createPropValueFlags()
    if (seen.has(type)) return flags
    seen.add(type)
    if ((type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) !== 0) return flags
    if (type.isUnion()) {
      for (const part of type.types) {
        mergePropValueFlags(
          flags,
          typePropValueFlags(part, location, seen, serverActionProps, includeOptional)
        )
      }
      return flags
    }
    if ((type.flags & ts.TypeFlags.TypeParameter) !== 0) {
      const constraint = checker.getBaseConstraintOfType(type)
      if (constraint !== undefined) {
        mergePropValueFlags(
          flags,
          typePropValueFlags(constraint, location, seen, serverActionProps, includeOptional)
        )
      }
    }
    for (const property of type.getProperties()) {
      if (!includeOptional && (property.flags & ts.SymbolFlags.Optional) !== 0) continue
      const propertyType = checker.getTypeOfSymbolAtLocation(property, location)
      if (isOnlyNullishType(propertyType)) {
        if (isEventHandlerKey(property.name)) suppressEventHandlerFlag(flags, property.name)
        continue
      }
      if (isEventHandlerKey(property.name)) {
        if (isServerActionProperty(property)) {
          suppressEventHandlerFlag(flags, property.name)
        } else {
          setEventHandlerFlag(flags, property.name)
        }
        continue
      }
      if (
        isCallableType(propertyType, new Set()) &&
        !serverActionProps.has(property.name) &&
        !isServerActionProperty(property)
      ) {
        markFunctionProp(flags, property.name)
      }
    }
    return flags
  }

  const resolveIdentifierValue: IdentifierValueResolver = (identifier) => {
    let symbol = checker.getSymbolAtLocation(identifier)
    if (
      symbol === undefined &&
      identifier.parent !== undefined &&
      ts.isShorthandPropertyAssignment(identifier.parent)
    ) {
      symbol = checker.getShorthandAssignmentValueSymbol(identifier.parent)
    }
    if (symbol === undefined) return undefined
    return valueFromSymbol(symbol, new Set())
  }

  const valuesCache = new Map<ts.Symbol, (ts.Expression | ts.FunctionLikeDeclaration)[]>()
  const valuesFromSymbol = (
    symbol: ts.Symbol,
    seenSymbols = new Set<ts.Symbol>(),
    computation: { cyclic: boolean } = { cyclic: false }
  ): (ts.Expression | ts.FunctionLikeDeclaration)[] => {
    const cached = valuesCache.get(symbol)
    if (cached !== undefined) return cached
    if (seenSymbols.has(symbol)) {
      computation.cyclic = true
      return []
    }
    const nextSeen = new Set(seenSymbols)
    nextSeen.add(symbol)
    if ((symbol.flags & ts.SymbolFlags.Alias) !== 0) {
      const aliased = checker.getAliasedSymbol(symbol)
      if (aliased !== symbol) {
        const aliasedValues = valuesFromSymbol(aliased, nextSeen, computation)
        if (!computation.cyclic) valuesCache.set(symbol, aliasedValues)
        return aliasedValues
      }
    }
    const declarations = symbol.getDeclarations() ?? []
    const values: (ts.Expression | ts.FunctionLikeDeclaration)[] = []
    const functionDeclarations = declarations.filter(
      (declaration) => ts.isFunctionDeclaration(declaration) || ts.isMethodDeclaration(declaration)
    )
    const bodyfulFunctions = functionDeclarations.filter(
      (declaration) => declaration.body !== undefined
    )
    if (bodyfulFunctions.length > 0) values.push(...bodyfulFunctions)
    else values.push(...functionDeclarations)
    for (const declaration of declarations) {
      if (ts.isFunctionDeclaration(declaration) || ts.isMethodDeclaration(declaration)) {
        continue
      }
      if (ts.isExportAssignment(declaration) && !declaration.isExportEquals) {
        values.push(unwrapExpression(declaration.expression))
        continue
      }
      if (ts.isVariableDeclaration(declaration) && declaration.initializer !== undefined) {
        values.push(declaration.initializer)
        continue
      }
      if (ts.isParameter(declaration) && declaration.initializer !== undefined) {
        values.push(declaration.initializer)
        continue
      }
      if (ts.isPropertyAssignment(declaration)) {
        values.push(declaration.initializer)
        continue
      }
      if (ts.isPropertyDeclaration(declaration) && declaration.initializer !== undefined) {
        values.push(declaration.initializer)
        continue
      }
      if (ts.isShorthandPropertyAssignment(declaration)) {
        const valueSymbol = checker.getShorthandAssignmentValueSymbol(declaration)
        if (valueSymbol !== undefined) {
          values.push(...valuesFromSymbol(valueSymbol, nextSeen, computation))
        }
        continue
      }
      if (ts.isBindingElement(declaration) && ts.isIdentifier(declaration.name)) {
        const pattern = declaration.parent
        if (!ts.isObjectBindingPattern(pattern)) continue
        const chain = bindingPatternChain(declaration, pattern)
        const propertyValues: (ts.Expression | ts.FunctionLikeDeclaration)[] = []
        if (chain !== undefined) {
          let currentValues: (ts.Expression | ts.FunctionLikeDeclaration)[] =
            chain.baseInitializer !== undefined ? [chain.baseInitializer] : []
          for (const segment of chain.segments) {
            const nextValues: (ts.Expression | ts.FunctionLikeDeclaration)[] = []
            for (const value of currentValues) {
              if (isFunctionLikeNode(value)) continue
              const sourceType = checker.getTypeAtLocation(value)
              const propertySymbol = sourceType.getProperty(segment.propertyName)
              const segmentValues: (ts.Expression | ts.FunctionLikeDeclaration)[] = []
              if (propertySymbol !== undefined) {
                segmentValues.push(...valuesFromSymbol(propertySymbol, nextSeen, computation))
              }
              if (segmentValues.length === 0) {
                const propertyValue = valueFromObjectLiteralProperty(
                  value,
                  segment.propertyName,
                  resolveIdentifierValue
                )
                if (propertyValue !== undefined) segmentValues.push(propertyValue)
              }
              const definedSegmentValues = segmentValues.filter(
                (segmentValue) =>
                  isFunctionLikeNode(segmentValue) ||
                  !isUndefinedExpression(
                    segmentValue,
                    resolveIdentifierValue,
                    new Set(),
                    isReassignedIdentifier
                  )
              )
              if (definedSegmentValues.length > 0) {
                nextValues.push(...definedSegmentValues)
              } else if (segment.element.initializer !== undefined) {
                nextValues.push(segment.element.initializer)
              }
            }
            currentValues = nextValues
          }
          propertyValues.push(...currentValues)
        }
        const definedPropertyValues = propertyValues.filter(
          (value) =>
            isFunctionLikeNode(value) ||
            !isUndefinedExpression(value, resolveIdentifierValue, new Set(), isReassignedIdentifier)
        )
        if (definedPropertyValues.length > 0) {
          values.push(...definedPropertyValues)
        } else if (declaration.initializer !== undefined) {
          values.push(declaration.initializer)
        }
      }
    }
    const assignedValues = getAssignedValues().get(symbol)
    if (assignedValues !== undefined) values.push(...assignedValues)
    if (!computation.cyclic) valuesCache.set(symbol, values)
    return values
  }

  const valueFromSymbol = (
    symbol: ts.Symbol,
    seenSymbols: Set<ts.Symbol>
  ): ts.Expression | ts.FunctionLikeDeclaration | undefined => {
    const values = valuesFromSymbol(symbol, seenSymbols)
    return values.find(isFunctionLikeNode) ?? values[0]
  }

  const resolveIdentifier = resolveIdentifierValue

  const expressionResolvesToNonFunction = (
    expression: ts.Expression,
    seen = new Set<ts.Node>()
  ): boolean => {
    const unwrapped = unwrapExpression(expression)
    if (seen.has(unwrapped)) return false
    seen.add(unwrapped)
    if (isFunctionLikeNode(unwrapped)) return false
    if (
      !ts.isIdentifier(unwrapped) &&
      !ts.isPropertyAccessExpression(unwrapped) &&
      !ts.isElementAccessExpression(unwrapped) &&
      !ts.isCallExpression(unwrapped)
    ) {
      return isDefinitelyNonFunctionExpression(
        unwrapped,
        resolveIdentifierValue,
        seen,
        isReassignedIdentifier
      )
    }
    const resolvedValueIsNonFunction = (
      value: ts.Expression | ts.FunctionLikeDeclaration
    ): boolean => {
      if (isFunctionLikeNode(value)) return false
      return (
        isDefinitelyNonFunctionExpression(
          value,
          resolveIdentifierValue,
          seen,
          isReassignedIdentifier
        ) || expressionResolvesToNonFunction(value, new Set(seen))
      )
    }
    if (ts.isPropertyAccessExpression(unwrapped)) {
      const propertyValue = valueFromObjectLiteralProperty(
        unwrapped.expression,
        unwrapped.name.text,
        resolveIdentifierValue,
        seen
      )
      if (propertyValue !== undefined && resolvedValueIsNonFunction(propertyValue)) return true
      const symbol =
        checker.getSymbolAtLocation(unwrapped.name) ?? checker.getSymbolAtLocation(unwrapped)
      if (symbol !== undefined) {
        const resolvedValues = valuesFromSymbol(symbol, new Set())
        if (resolvedValues.length > 0 && resolvedValues.every(resolvedValueIsNonFunction)) {
          return true
        }
      }
      return false
    }
    if (
      ts.isElementAccessExpression(unwrapped) &&
      ts.isStringLiteralLike(unwrapped.argumentExpression)
    ) {
      const propertyValue = valueFromObjectLiteralProperty(
        unwrapped.expression,
        unwrapped.argumentExpression.text,
        resolveIdentifierValue,
        seen
      )
      if (propertyValue !== undefined && resolvedValueIsNonFunction(propertyValue)) return true
      const symbol =
        checker.getSymbolAtLocation(unwrapped.argumentExpression) ??
        checker.getSymbolAtLocation(unwrapped)
      if (symbol !== undefined) {
        const resolvedValues = valuesFromSymbol(symbol, new Set())
        if (resolvedValues.length > 0 && resolvedValues.every(resolvedValueIsNonFunction)) {
          return true
        }
      }
      return false
    }
    if (ts.isCallExpression(unwrapped)) {
      const callees = functionsFromExpressionWithSymbols(unwrapped.expression, new Set(seen))
      let anyReturn = false
      let allNonFunction = true
      const markReturn = (returned: ts.Expression | undefined): void => {
        anyReturn = true
        if (returned === undefined) return
        if (!expressionResolvesToNonFunction(returned, new Set(seen))) {
          allNonFunction = false
        }
      }
      for (const callee of callees) {
        const body = callee.body
        if (body === undefined) continue
        if (!ts.isBlock(body)) {
          markReturn(body)
          continue
        }
        let hasReturn = false
        const visit = (current: ts.Node): void => {
          if (current !== body && isFunctionLikeNode(current)) return
          if (ts.isReturnStatement(current)) {
            hasReturn = true
            markReturn(current.expression)
            return
          }
          ts.forEachChild(current, visit)
        }
        visit(body)
        if (!hasReturn) markReturn(undefined)
      }
      return anyReturn && allNonFunction
    }
    if (ts.isIdentifier(unwrapped) && isReassignedIdentifier(unwrapped)) return false
    let symbol = checker.getSymbolAtLocation(unwrapped)
    if (
      symbol === undefined &&
      unwrapped.parent !== undefined &&
      ts.isShorthandPropertyAssignment(unwrapped.parent)
    ) {
      symbol = checker.getShorthandAssignmentValueSymbol(unwrapped.parent)
    }
    if (symbol === undefined) return false
    const resolvedValues = valuesFromSymbol(symbol, new Set())
    return resolvedValues.length > 0 && resolvedValues.every(resolvedValueIsNonFunction)
  }

  const functionsFromExpressionWithSymbols = (
    expression: ts.Expression,
    seen = new Set<ts.Node>()
  ): ts.FunctionLikeDeclaration[] => {
    const unwrapped = unwrapExpression(expression)
    if (seen.has(unwrapped)) return []
    seen.add(unwrapped)
    if (isFunctionLikeNode(unwrapped)) return [unwrapped]
    if (ts.isIdentifier(unwrapped)) {
      let identifierSymbol = checker.getSymbolAtLocation(unwrapped)
      if (
        identifierSymbol === undefined &&
        unwrapped.parent !== undefined &&
        ts.isShorthandPropertyAssignment(unwrapped.parent)
      ) {
        identifierSymbol = checker.getShorthandAssignmentValueSymbol(unwrapped.parent)
      }
      if (identifierSymbol !== undefined) {
        const resolvedFunctions: ts.FunctionLikeDeclaration[] = []
        for (const value of valuesFromSymbol(identifierSymbol, new Set())) {
          if (isFunctionLikeNode(value)) {
            resolvedFunctions.push(value)
          } else {
            resolvedFunctions.push(...functionsFromExpressionWithSymbols(value, new Set(seen)))
          }
        }
        if (resolvedFunctions.length > 0) return resolvedFunctions
      }
      const value = resolveIdentifier(unwrapped)
      if (value !== undefined) {
        if (isFunctionLikeNode(value)) return [value]
        return functionsFromExpressionWithSymbols(value, seen)
      }
    }
    if (ts.isConditionalExpression(unwrapped)) {
      return [
        ...functionsFromExpressionWithSymbols(unwrapped.whenTrue, new Set(seen)),
        ...functionsFromExpressionWithSymbols(unwrapped.whenFalse, new Set(seen)),
      ]
    }
    if (ts.isBinaryExpression(unwrapped)) {
      const operator = unwrapped.operatorToken.kind
      if (operator === ts.SyntaxKind.CommaToken) {
        return functionsFromExpressionWithSymbols(unwrapped.right, seen)
      }
      if (
        operator === ts.SyntaxKind.BarBarToken ||
        operator === ts.SyntaxKind.QuestionQuestionToken ||
        operator === ts.SyntaxKind.AmpersandAmpersandToken ||
        operator === ts.SyntaxKind.EqualsToken
      ) {
        return [
          ...functionsFromExpressionWithSymbols(unwrapped.left, new Set(seen)),
          ...functionsFromExpressionWithSymbols(unwrapped.right, new Set(seen)),
        ]
      }
    }
    if (ts.isCallExpression(unwrapped)) {
      const callees = functionsFromExpressionWithSymbols(unwrapped.expression, new Set(seen))
      if (callees.length > 0) {
        const returnedFunctions: ts.FunctionLikeDeclaration[] = []
        for (const callee of callees) {
          const body = callee.body
          if (body === undefined) continue
          const collectReturn = (expression: ts.Expression): void => {
            returnedFunctions.push(...functionsFromExpressionWithSymbols(expression, new Set(seen)))
          }
          if (!ts.isBlock(body)) {
            collectReturn(body)
          } else {
            const visit = (current: ts.Node): void => {
              if (current !== body && isFunctionLikeNode(current)) return
              if (ts.isReturnStatement(current) && current.expression !== undefined) {
                collectReturn(current.expression)
                return
              }
              ts.forEachChild(current, visit)
            }
            visit(body)
          }
        }
        return returnedFunctions
      }
    }
    let symbol: ts.Symbol | undefined
    if (ts.isPropertyAccessExpression(unwrapped)) {
      symbol = checker.getSymbolAtLocation(unwrapped.name) ?? checker.getSymbolAtLocation(unwrapped)
    } else if (
      ts.isElementAccessExpression(unwrapped) &&
      ts.isStringLiteralLike(unwrapped.argumentExpression)
    ) {
      symbol =
        checker.getSymbolAtLocation(unwrapped.argumentExpression) ??
        checker.getSymbolAtLocation(unwrapped)
    } else {
      symbol = checker.getSymbolAtLocation(unwrapped)
    }
    if (symbol !== undefined) {
      const resolvedFunctions: ts.FunctionLikeDeclaration[] = []
      for (const value of valuesFromSymbol(symbol, new Set())) {
        if (isFunctionLikeNode(value)) {
          resolvedFunctions.push(value)
        } else {
          resolvedFunctions.push(...functionsFromExpressionWithSymbols(value, new Set(seen)))
        }
      }
      if (resolvedFunctions.length > 0) return resolvedFunctions
    }
    return functionsFromExpression(unwrapped, resolveIdentifier, seen)
  }

  function isServerActionExpressionWithSymbols(
    expression: ts.Expression,
    seen: Set<ts.Node> = new Set()
  ): boolean {
    const unwrapped = unwrapExpression(expression)
    if (seen.has(unwrapped)) return false
    const nextSeen = new Set(seen)
    nextSeen.add(unwrapped)
    if (isFunctionLikeNode(unwrapped)) return isServerActionFunction(unwrapped)
    if (ts.isConditionalExpression(unwrapped)) {
      return (
        isServerActionExpressionWithSymbols(unwrapped.whenTrue, new Set(nextSeen)) &&
        isServerActionExpressionWithSymbols(unwrapped.whenFalse, new Set(nextSeen))
      )
    }
    if (ts.isBinaryExpression(unwrapped)) {
      const operator = unwrapped.operatorToken.kind
      if (operator === ts.SyntaxKind.CommaToken) {
        return isServerActionExpressionWithSymbols(unwrapped.right, nextSeen)
      }
      if (
        operator === ts.SyntaxKind.BarBarToken ||
        operator === ts.SyntaxKind.QuestionQuestionToken ||
        operator === ts.SyntaxKind.AmpersandAmpersandToken ||
        operator === ts.SyntaxKind.EqualsToken
      ) {
        return (
          isServerActionExpressionWithSymbols(unwrapped.left, new Set(nextSeen)) &&
          isServerActionExpressionWithSymbols(unwrapped.right, new Set(nextSeen))
        )
      }
    }
    if (ts.isCallExpression(unwrapped)) {
      const callees = functionsFromExpressionWithSymbols(unwrapped.expression, new Set(seen))
      if (callees.length === 0) return false
      let sawReturn = false
      const checkReturn = (returnedExpression: ts.Expression): boolean => {
        sawReturn = true
        return isServerActionExpressionWithSymbols(returnedExpression, new Set(nextSeen))
      }
      for (const callee of callees) {
        const body = callee.body
        if (body === undefined) return false
        if (!ts.isBlock(body)) {
          if (!checkReturn(body)) return false
          continue
        }
        let calleeProven = true
        const visit = (current: ts.Node): void => {
          if (!calleeProven) return
          if (current !== body && isFunctionLikeNode(current)) return
          if (ts.isReturnStatement(current)) {
            if (current.expression === undefined) {
              calleeProven = false
              return
            }
            if (!checkReturn(current.expression)) calleeProven = false
            return
          }
          ts.forEachChild(current, visit)
        }
        visit(body)
        if (!calleeProven) return false
      }
      return sawReturn
    }
    if (
      ts.isIdentifier(unwrapped) ||
      ts.isPropertyAccessExpression(unwrapped) ||
      ts.isElementAccessExpression(unwrapped)
    ) {
      let symbol: ts.Symbol | undefined
      if (ts.isIdentifier(unwrapped)) {
        symbol = checker.getSymbolAtLocation(unwrapped)
        if (
          unwrapped.parent !== undefined &&
          ts.isShorthandPropertyAssignment(unwrapped.parent) &&
          unwrapped.parent.name === unwrapped
        ) {
          symbol = checker.getShorthandAssignmentValueSymbol(unwrapped.parent) ?? symbol
        }
      } else if (ts.isPropertyAccessExpression(unwrapped)) {
        symbol =
          checker.getSymbolAtLocation(unwrapped.name) ?? checker.getSymbolAtLocation(unwrapped)
      } else if (ts.isStringLiteralLike(unwrapped.argumentExpression)) {
        symbol =
          checker.getSymbolAtLocation(unwrapped.argumentExpression) ??
          checker.getSymbolAtLocation(unwrapped)
      }
      if (symbol === undefined) return false
      const values = valuesFromSymbol(symbol, new Set())
      return (
        values.length > 0 &&
        values.every((value) =>
          isFunctionLikeNode(value)
            ? isServerActionFunction(value)
            : ts.isExpression(value) &&
              isServerActionExpressionWithSymbols(value, new Set(nextSeen))
        )
      )
    }
    return false
  }

  const isStructuredObjectExpression = (
    expression: ts.Expression,
    seen = new Set<ts.Node>()
  ): boolean => {
    const unwrapped = unwrapExpression(expression)
    if (seen.has(unwrapped)) return false
    seen.add(unwrapped)
    if (ts.isObjectLiteralExpression(unwrapped)) return true
    if (ts.isConditionalExpression(unwrapped)) {
      return (
        isStructuredObjectExpression(unwrapped.whenTrue, new Set(seen)) &&
        isStructuredObjectExpression(unwrapped.whenFalse, new Set(seen))
      )
    }
    if (ts.isBinaryExpression(unwrapped)) {
      const operator = unwrapped.operatorToken.kind
      if (operator === ts.SyntaxKind.CommaToken) {
        return isStructuredObjectExpression(unwrapped.right, seen)
      }
      if (
        operator === ts.SyntaxKind.BarBarToken ||
        operator === ts.SyntaxKind.QuestionQuestionToken ||
        operator === ts.SyntaxKind.AmpersandAmpersandToken
      ) {
        return (
          isStructuredObjectExpression(unwrapped.left, new Set(seen)) &&
          isStructuredObjectExpression(unwrapped.right, new Set(seen))
        )
      }
    }
    if (ts.isIdentifier(unwrapped)) {
      const value = resolveIdentifierValue(unwrapped)
      if (value !== undefined && !isFunctionLikeNode(value)) {
        return isStructuredObjectExpression(value, seen)
      }
    }
    return false
  }

  const collectFunctionReturnFlags = (
    functionNode: ts.FunctionLikeDeclaration
  ): { flags: PropValueFlags; exact: boolean; needsFallback: boolean } => {
    const resultFlags = createPropValueFlags()
    const activeFunctions = new Set<ts.FunctionLikeDeclaration>()
    const isCallableExpression = (expression: ts.Expression): boolean =>
      isCallableType(checker.getTypeAtLocation(expression), new Set())
    const inspect = (
      expression: ts.Expression,
      seen = new Set<ts.Node>()
    ): { flags: PropValueFlags; exact: boolean } => {
      const flags = createPropValueFlags()
      const unwrapped = unwrapExpression(expression)
      if (isFunctionLikeNode(unwrapped)) {
        return { flags: createPropValueFlags(), exact: true }
      }
      if (
        unwrapped.kind === ts.SyntaxKind.NullKeyword ||
        ts.isVoidExpression(unwrapped) ||
        (ts.isIdentifier(unwrapped) && unwrapped.text === 'undefined') ||
        ts.isStringLiteral(unwrapped) ||
        ts.isNoSubstitutionTemplateLiteral(unwrapped) ||
        ts.isNumericLiteral(unwrapped) ||
        unwrapped.kind === ts.SyntaxKind.TrueKeyword ||
        unwrapped.kind === ts.SyntaxKind.FalseKeyword ||
        ts.isArrayLiteralExpression(unwrapped)
      ) {
        return { flags: createPropValueFlags(), exact: true }
      }
      if (ts.isIdentifier(unwrapped) && !seen.has(unwrapped)) {
        const nextSeen = new Set(seen)
        nextSeen.add(unwrapped)
        const value = resolveIdentifier(unwrapped)
        if (value !== undefined && !isFunctionLikeNode(value)) {
          const resolved = inspect(value, nextSeen)
          if (!resolved.exact) {
            mergePropValueFlags(
              resolved.flags,
              typePropValueFlags(
                checker.getTypeAtLocation(unwrapped),
                unwrapped,
                new Set(),
                new Set(),
                false
              )
            )
            return { flags: resolved.flags, exact: false }
          }
          return resolved
        }
        mergePropValueFlags(
          flags,
          typePropValueFlags(
            checker.getTypeAtLocation(unwrapped),
            unwrapped,
            new Set(),
            new Set(),
            true
          )
        )
        return { flags, exact: false }
      }
      if (ts.isPropertyAccessExpression(unwrapped)) {
        const value = valueFromObjectLiteralProperty(
          unwrapped.expression,
          unwrapped.name.text,
          resolveIdentifier,
          seen
        )
        if (value !== undefined && !isFunctionLikeNode(value)) {
          const resolved = inspect(value, new Set(seen))
          if (resolved.exact) return resolved
          mergePropValueFlags(flags, resolved.flags)
        }
      }
      if (
        ts.isElementAccessExpression(unwrapped) &&
        ts.isStringLiteralLike(unwrapped.argumentExpression)
      ) {
        const value = valueFromObjectLiteralProperty(
          unwrapped.expression,
          unwrapped.argumentExpression.text,
          resolveIdentifier,
          seen
        )
        if (value !== undefined && !isFunctionLikeNode(value)) {
          const resolved = inspect(value, new Set(seen))
          if (resolved.exact) return resolved
          mergePropValueFlags(flags, resolved.flags)
        }
      }
      if (ts.isCallExpression(unwrapped)) {
        const callees = functionsFromExpressionWithSymbols(unwrapped.expression, new Set(seen))
        if (callees.length > 0) {
          let exact = true
          for (const callee of callees) {
            const resolved = inspectFunctionReturns(callee, seen)
            mergePropValueFlags(flags, resolved.flags)
            if (!resolved.exact) exact = false
          }
          if (exact) return { flags, exact: true }
        }
      }
      if (ts.isObjectLiteralExpression(unwrapped)) {
        let exact = true
        for (const property of unwrapped.properties) {
          if (ts.isSpreadAssignment(property)) {
            const spread = inspect(property.expression, new Set(seen))
            applySpreadPropValueFlags(flags, spread.flags)
            if (!spread.exact) exact = false
            continue
          }
          if (
            !ts.isPropertyAssignment(property) &&
            !ts.isShorthandPropertyAssignment(property) &&
            !ts.isMethodDeclaration(property) &&
            !ts.isGetAccessorDeclaration(property) &&
            !ts.isSetAccessorDeclaration(property)
          ) {
            continue
          }
          const name = propertyNameText(property.name)
          const handlerName = name !== undefined && isEventHandlerKey(name) ? name : undefined
          if (
            ts.isPropertyAssignment(property) &&
            isNullishValueExpression(
              property.initializer,
              resolveIdentifierValue,
              new Set(),
              isReassignedIdentifier
            )
          ) {
            if (handlerName !== undefined) suppressEventHandlerFlag(flags, handlerName)
            continue
          }
          if (name === undefined) continue
          if (handlerName !== undefined) {
            if (
              ts.isShorthandPropertyAssignment(property) &&
              isNullishValueExpression(
                property.name,
                resolveIdentifierValue,
                new Set(),
                isReassignedIdentifier
              )
            ) {
              suppressEventHandlerFlag(flags, handlerName)
              continue
            }
            const serverAction =
              ts.isShorthandPropertyAssignment(property) || ts.isPropertyAssignment(property)
                ? isServerActionExpressionWithSymbols(
                    ts.isShorthandPropertyAssignment(property)
                      ? property.name
                      : property.initializer
                  )
                : isFunctionLikeNode(property) && isServerActionFunction(property)
            if (serverAction) {
              suppressEventHandlerFlag(flags, handlerName)
              continue
            }
            setEventHandlerFlag(flags, handlerName)
            continue
          }
          if (ts.isShorthandPropertyAssignment(property)) {
            const functions = functionsFromExpressionWithSymbols(property.name, new Set(seen))
            if (functions.length > 0) {
              if (functions.some((fn) => !isServerActionFunction(fn))) {
                markFunctionProp(flags, name)
              }
            } else if (
              !expressionResolvesToNonFunction(property.name) &&
              isCallableExpression(property.name)
            ) {
              markFunctionProp(flags, name)
            }
            continue
          }
          if (ts.isPropertyAssignment(property)) {
            const functions = functionsFromExpressionWithSymbols(
              property.initializer,
              new Set(seen)
            )
            if (functions.length > 0) {
              if (functions.some((fn) => !isServerActionFunction(fn))) {
                markFunctionProp(flags, name)
              }
            } else if (
              !expressionResolvesToNonFunction(property.initializer) &&
              isCallableExpression(property.initializer)
            ) {
              markFunctionProp(flags, name)
            }
            continue
          }
          if (ts.isMethodDeclaration(property) && !isServerActionFunction(property)) {
            markFunctionProp(flags, name)
          }
        }
        return { flags, exact }
      }
      if (ts.isConditionalExpression(unwrapped)) {
        const whenTrue = inspect(unwrapped.whenTrue, new Set(seen))
        const whenFalse = inspect(unwrapped.whenFalse, new Set(seen))
        mergePropValueFlags(flags, whenTrue.flags)
        mergePropValueFlags(flags, whenFalse.flags)
        return { flags, exact: whenTrue.exact && whenFalse.exact }
      }
      if (ts.isBinaryExpression(unwrapped)) {
        const operator = unwrapped.operatorToken.kind
        if (operator === ts.SyntaxKind.CommaToken) {
          return inspect(unwrapped.right, seen)
        }
        if (
          operator === ts.SyntaxKind.BarBarToken ||
          operator === ts.SyntaxKind.QuestionQuestionToken ||
          operator === ts.SyntaxKind.AmpersandAmpersandToken
        ) {
          const left = inspect(unwrapped.left, new Set(seen))
          const right = inspect(unwrapped.right, new Set(seen))
          mergePropValueFlags(flags, left.flags)
          mergePropValueFlags(flags, right.flags)
          return { flags, exact: left.exact && right.exact }
        }
      }
      mergePropValueFlags(
        flags,
        expressionPropValueFlags(
          unwrapped,
          resolveIdentifier,
          new Set(seen),
          isReassignedIdentifier,
          isServerActionExpressionWithSymbols
        )
      )
      mergePropValueFlags(
        flags,
        typePropValueFlags(
          checker.getTypeAtLocation(expression),
          expression,
          new Set(),
          new Set(),
          true
        )
      )
      return { flags, exact: false }
    }
    const inspectFunctionReturns = (
      functionNode: ts.FunctionLikeDeclaration,
      seenNodes = new Set<ts.Node>()
    ): { flags: PropValueFlags; exact: boolean } => {
      const flags = createPropValueFlags()
      if (activeFunctions.has(functionNode)) return { flags, exact: false }
      activeFunctions.add(functionNode)
      try {
        const body = functionNode.body
        if (body === undefined) return { flags, exact: false }
        if (!ts.isBlock(body)) {
          const resolved = inspect(body, new Set(seenNodes))
          mergePropValueFlags(flags, resolved.flags)
          return { flags, exact: resolved.exact }
        }
        let exact = true
        let hasReturn = false
        const visit = (current: ts.Node): void => {
          if (current !== body && isFunctionLikeNode(current)) return
          if (ts.isReturnStatement(current) && current.expression !== undefined) {
            hasReturn = true
            const resolved = inspect(current.expression, new Set(seenNodes))
            mergePropValueFlags(flags, resolved.flags)
            if (!resolved.exact) exact = false
            return
          }
          ts.forEachChild(current, visit)
        }
        visit(body)
        return { flags, exact: hasReturn && exact }
      } finally {
        activeFunctions.delete(functionNode)
      }
    }
    const body = functionNode.body
    if (body === undefined) {
      return { flags: resultFlags, exact: false, needsFallback: false }
    }
    if (!ts.isBlock(body)) {
      const resolved = inspect(body)
      mergePropValueFlags(resultFlags, resolved.flags)
      return {
        flags: resultFlags,
        exact: resolved.exact,
        needsFallback: !resolved.exact && !isStructuredObjectExpression(body),
      }
    }
    let exact = true
    let needsFallback = false
    const visit = (current: ts.Node): void => {
      if (current !== body && isFunctionLikeNode(current)) return
      if (ts.isReturnStatement(current) && current.expression !== undefined) {
        const resolved = inspect(current.expression)
        mergePropValueFlags(resultFlags, resolved.flags)
        if (!resolved.exact) {
          exact = false
          if (!isStructuredObjectExpression(current.expression)) needsFallback = true
        }
        return
      }
      ts.forEachChild(current, visit)
    }
    visit(body)
    return { flags: resultFlags, exact, needsFallback }
  }

  const analyzeFunctionNodes = (
    functionNodes: ts.FunctionLikeDeclaration[],
    node: ts.Node | undefined
  ): FunctionReturnAnalysis => {
    const result = createPropValueFlags()
    const bodyfulNodes = functionNodes.filter((functionNode) => functionNode.body !== undefined)
    if (functionNodes.length > 0) {
      for (const functionNode of bodyfulNodes) {
        const analyzed = collectFunctionReturnFlags(functionNode)
        mergePropValueFlags(result, analyzed.flags)
        if (analyzed.needsFallback) {
          const fallbackFlags = createPropValueFlags()
          const type = checker.getTypeAtLocation(functionNode)
          for (const signature of type.getCallSignatures()) {
            mergePropValueFlags(
              fallbackFlags,
              typePropValueFlags(signature.getReturnType(), functionNode, new Set(), new Set())
            )
          }
          mergePropValueFlags(result, fallbackFlags)
        }
      }
      const bodylessNodes = functionNodes.filter((functionNode) => functionNode.body === undefined)
      for (const functionNode of bodylessNodes) {
        const type = checker.getTypeAtLocation(functionNode)
        for (const signature of type.getCallSignatures()) {
          mergePropValueFlags(
            result,
            typePropValueFlags(signature.getReturnType(), functionNode, new Set(), new Set())
          )
        }
      }
      return result
    }
    if (node !== undefined) {
      const type = checker.getTypeAtLocation(node)
      for (const signature of type.getCallSignatures()) {
        mergePropValueFlags(
          result,
          typePropValueFlags(signature.getReturnType(), node, new Set(), new Set())
        )
      }
    }
    return result
  }

  const cache = new Map<string, FunctionReturnAnalysis>()
  const analyzeValue = (info: ModuleInfo, start: number): FunctionReturnAnalysis => {
    const cacheKey = `${info.filePath}:${start}`
    const cached = cache.get(cacheKey)
    if (cached !== undefined) return cached
    const filePath = path.resolve(info.filePath)
    const node = getValueNodes(filePath).get(start)
    let result = createPropValueFlags()
    if (node !== undefined && sourceFiles.has(filePath)) {
      let functionNodes = ts.isExpression(node) ? functionsFromExpressionWithSymbols(node) : []
      if (functionNodes.length === 0) {
        functionNodes = relatedFunctionNodes(node, resolveIdentifier, isReassignedIdentifier)
      }
      result = analyzeFunctionNodes(functionNodes, node)
    }
    cache.set(cacheKey, result)
    return result
  }

  const analyzeSpreadExpression = (info: ModuleInfo, start: number): FunctionReturnAnalysis => {
    const cacheKey = `${info.filePath}:spread:${start}`
    const cached = cache.get(cacheKey)
    if (cached !== undefined) return cached
    const filePath = path.resolve(info.filePath)
    const node = getValueNodes(filePath).get(start)
    const result = createPropValueFlags()
    if (node !== undefined && sourceFiles.has(filePath) && ts.isExpression(node)) {
      mergePropValueFlags(
        result,
        typePropValueFlags(checker.getTypeAtLocation(node), node, new Set(), new Set(), true)
      )
    }
    cache.set(cacheKey, result)
    return result
  }

  const analyzeMember = (
    info: ModuleInfo,
    objectStart: number,
    propertyName: string
  ): FunctionReturnAnalysis => {
    const cacheKey = `${info.filePath}:${objectStart}:${propertyName}`
    const cached = cache.get(cacheKey)
    if (cached !== undefined) return cached
    const filePath = path.resolve(info.filePath)
    const node = getValueNodes(filePath).get(objectStart)
    const result = createPropValueFlags()
    if (node !== undefined && sourceFiles.has(filePath)) {
      let functionNodes: ts.FunctionLikeDeclaration[] = []
      let propertyType: ts.Type | undefined
      if (ts.isExpression(node)) {
        functionNodes = functionsFromObjectLiteralProperty(node, propertyName, resolveIdentifier)
      }
      if (functionNodes.length === 0) {
        const objectType = checker.getTypeAtLocation(node)
        const propertySymbol = objectType.getProperty(propertyName)
        if (propertySymbol !== undefined) {
          propertyType = checker.getTypeOfSymbolAtLocation(propertySymbol, node)
          const declaredFunctions: ts.FunctionLikeDeclaration[] = []
          for (const value of valuesFromSymbol(propertySymbol, new Set())) {
            if (isFunctionLikeNode(value)) {
              declaredFunctions.push(value)
            } else {
              declaredFunctions.push(...functionsFromExpressionWithSymbols(value, new Set()))
            }
          }
          const bodyfulDeclared = declaredFunctions.filter(
            (functionNode) => functionNode.body !== undefined
          )
          if (bodyfulDeclared.length > 0) {
            functionNodes = bodyfulDeclared
          } else if (declaredFunctions.length > 0) {
            functionNodes = declaredFunctions
          }
        }
      }
      if (functionNodes.length > 0) {
        mergePropValueFlags(result, analyzeFunctionNodes(functionNodes, node))
      } else if (propertyType !== undefined) {
        for (const signature of propertyType.getCallSignatures()) {
          mergePropValueFlags(
            result,
            typePropValueFlags(signature.getReturnType(), node, new Set())
          )
        }
      }
    }
    cache.set(cacheKey, result)
    return result
  }

  const isServerActionValue = (info: ModuleInfo, start: number): boolean => {
    const filePath = path.resolve(info.filePath)
    const node = getValueNodes(filePath).get(start)
    if (node === undefined || !sourceFiles.has(filePath)) return false
    if (isFunctionLikeNode(node)) return isServerActionFunction(node)
    return ts.isExpression(node) && isServerActionExpressionWithSymbols(node)
  }

  const isNonServerFunctionValue = (info: ModuleInfo, start: number): boolean => {
    const filePath = path.resolve(info.filePath)
    const node = getValueNodes(filePath).get(start)
    if (node === undefined || !sourceFiles.has(filePath)) return false
    const type = checker.getTypeAtLocation(node)
    const parts = type.isUnion() ? type.types : [type]
    const isIgnorablePart = (part: ts.Type): boolean =>
      isOnlyNullishType(part) || (part.flags & ts.TypeFlags.BooleanLiteral) !== 0
    const hasCallable = parts.some(
      (part) => !isIgnorablePart(part) && isCallableType(part, new Set())
    )
    const onlyCallableOrIgnorable = parts.every(
      (part) => isIgnorablePart(part) || isCallableType(part, new Set())
    )
    const isCallable =
      type.getCallSignatures().length > 0 ||
      (type.isUnion() && hasCallable && onlyCallableOrIgnorable)
    if (!isCallable) return false
    let functions: ts.FunctionLikeDeclaration[] = []
    if (ts.isExpression(node)) {
      functions = functionsFromExpressionWithSymbols(node)
    } else if (isFunctionLikeNode(node)) {
      functions = [node]
    }
    if (functions.length > 0 && functions.every(isServerActionFunction)) return false
    if (functions.length === 0 && ts.isExpression(node) && expressionResolvesToNonFunction(node)) {
      return false
    }
    return true
  }

  const expressionResolvesToNullish = (
    expression: ts.Expression,
    seen = new Set<ts.Node>()
  ): boolean => {
    const unwrapped = unwrapExpression(expression)
    if (seen.has(unwrapped)) return false
    seen.add(unwrapped)
    if (isFunctionLikeNode(unwrapped)) return false
    if (
      isNullishValueExpression(
        unwrapped,
        resolveIdentifierValue,
        new Set(seen),
        isReassignedIdentifier
      )
    ) {
      return true
    }
    if (ts.isConditionalExpression(unwrapped)) {
      return (
        expressionResolvesToNullish(unwrapped.whenTrue, new Set(seen)) &&
        expressionResolvesToNullish(unwrapped.whenFalse, new Set(seen))
      )
    }
    if (ts.isBinaryExpression(unwrapped)) {
      const operator = unwrapped.operatorToken.kind
      if (operator === ts.SyntaxKind.CommaToken || operator === ts.SyntaxKind.EqualsToken) {
        return expressionResolvesToNullish(unwrapped.right, new Set(seen))
      }
      if (
        operator === ts.SyntaxKind.BarBarToken ||
        operator === ts.SyntaxKind.QuestionQuestionToken ||
        operator === ts.SyntaxKind.AmpersandAmpersandToken
      ) {
        return (
          expressionResolvesToNullish(unwrapped.left, new Set(seen)) &&
          expressionResolvesToNullish(unwrapped.right, new Set(seen))
        )
      }
    }
    if (!ts.isIdentifier(unwrapped)) return false
    if (isReassignedIdentifier(unwrapped)) return false
    let symbol = checker.getSymbolAtLocation(unwrapped)
    if (
      symbol === undefined &&
      unwrapped.parent !== undefined &&
      ts.isShorthandPropertyAssignment(unwrapped.parent)
    ) {
      symbol = checker.getShorthandAssignmentValueSymbol(unwrapped.parent)
    }
    if (symbol === undefined) return false
    const resolvedValues = valuesFromSymbol(symbol, new Set())
    return (
      resolvedValues.length > 0 &&
      resolvedValues.every(
        (value) =>
          !isFunctionLikeNode(value) &&
          (isNullishValueExpression(
            value,
            resolveIdentifierValue,
            new Set(seen),
            isReassignedIdentifier
          ) ||
            (ts.isExpression(value) && expressionResolvesToNullish(value, new Set(seen))))
      )
    )
  }

  const isNullishJavaScriptValue = (info: ModuleInfo, start: number): boolean => {
    const filePath = path.resolve(info.filePath)
    const node = getValueNodes(filePath).get(start)
    if (node === undefined || !sourceFiles.has(filePath)) return false
    if (node.kind === ts.SyntaxKind.NullKeyword || ts.isVoidExpression(node)) return true
    if (ts.isSetAccessorDeclaration(node)) return true
    if (ts.isGetAccessorDeclaration(node)) {
      const body = node.body
      if (body === undefined) return true
      let hasReturn = false
      let allNullish = true
      const visit = (current: ts.Node): void => {
        if (current !== body && isFunctionLikeNode(current)) return
        if (ts.isReturnStatement(current)) {
          hasReturn = true
          if (
            current.expression !== undefined &&
            !expressionResolvesToNullish(current.expression)
          ) {
            allNullish = false
          }
          return
        }
        ts.forEachChild(current, visit)
      }
      visit(body)
      return !hasReturn || allNullish
    }
    if (isFunctionLikeNode(node)) return false
    if (!ts.isExpression(node)) return false
    return expressionResolvesToNullish(node)
  }

  const analyzer = analyzeValue as FunctionReturnAnalyzer
  analyzer.member = analyzeMember
  analyzer.spreadExpression = analyzeSpreadExpression
  analyzer.isServerActionValue = isServerActionValue
  analyzer.isNonServerFunctionValue = isNonServerFunctionValue
  analyzer.isNullishValue = isNullishJavaScriptValue
  return analyzer
}

function getScopeBinding(
  info: ModuleInfo,
  scopeId: number | undefined,
  name: string
): ScopeBinding | undefined {
  let current = scopeId
  while (current !== undefined) {
    const scope = info.scopes.get(current)
    if (scope === undefined) return undefined
    const binding = scope.bindings.get(name)
    if (binding !== undefined) return binding
    current = scope.parentId
  }
  return undefined
}

function resolveIdentifierBinding(
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>,
  name: string,
  scopeId: number,
  seen = new Set<string>()
): ResolvedBinding | undefined {
  const key = `${scopeId}:${name}`
  if (seen.has(key)) return undefined
  seen.add(key)
  const scopeBinding = getScopeBinding(info, scopeId, name)
  if (scopeBinding !== undefined) {
    if (scopeBinding.kind === 'local') {
      if (scopeBinding.aliasName === undefined) return undefined
      return resolveIdentifierBinding(
        info,
        bindings,
        scopeBinding.aliasName,
        scopeBinding.aliasScopeId ?? info.rootScopeId,
        seen
      )
    }
    if (scopeBinding.kind === 'destructuring') return scopeBinding.candidate.resolved
  }
  const reactBinding = info.reactBindings.get(name)
  if (reactBinding !== undefined) {
    return { kind: 'react', specifier: reactBinding.specifier, api: reactBinding.imported }
  }
  const reactSpecifier = info.reactNamespaces.get(name)
  if (reactSpecifier !== undefined) {
    return { kind: 'reactNamespace', specifier: reactSpecifier }
  }
  return bindings.get(name)
}

function resolveLocalBindingName(
  info: ModuleInfo,
  target: CallTarget,
  seen = new Set<string>()
): string | undefined {
  const resolveIdentifierLocalName = (name: string, scopeId: number): string | undefined => {
    const key = `${scopeId}:${name}`
    if (seen.has(key)) return undefined
    seen.add(key)
    const binding = getScopeBinding(info, scopeId, name)
    const rootBinding = getScopeBinding(info, info.rootScopeId, name)
    if (binding !== undefined) {
      if (binding.kind === 'local') {
        if (binding.aliasName !== undefined) {
          return resolveIdentifierLocalName(
            binding.aliasName,
            binding.aliasScopeId ?? info.rootScopeId
          )
        }
        return binding === rootBinding ? name : undefined
      }
      if (binding.kind === 'destructuring') {
        if (binding.candidate.resolved !== undefined) return undefined
        const sourceRootBinding = getScopeBinding(
          info,
          info.rootScopeId,
          binding.candidate.sourceName
        )
        const sourceBinding = getScopeBinding(
          info,
          binding.candidate.sourceScopeId,
          binding.candidate.sourceName
        )
        if (
          sourceBinding === sourceRootBinding &&
          sourceRootBinding?.kind === 'local' &&
          sourceRootBinding.aliasName === undefined
        ) {
          return binding.candidate.sourceName
        }
        return undefined
      }
      if (binding.kind === 'module') return undefined
    }
    if (rootBinding?.kind === 'local') {
      if (rootBinding.aliasName !== undefined) {
        return resolveIdentifierLocalName(
          rootBinding.aliasName,
          rootBinding.aliasScopeId ?? info.rootScopeId
        )
      }
      return name
    }
    return undefined
  }
  if (target.kind === 'identifier') return resolveIdentifierLocalName(target.name, target.scopeId)
  if (target.object !== undefined) {
    return resolveIdentifierLocalName(target.object, target.scopeId)
  }
  return undefined
}

function resolveModuleAlias(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  name: string,
  aliasSeen = new Set<string>(),
  exportSeen = new Set<string>()
): ResolvedBinding | undefined {
  const aliasKey = `${info.filePath}#${name}`
  if (aliasSeen.has(aliasKey)) return undefined
  aliasSeen.add(aliasKey)
  const binding = getScopeBinding(info, info.rootScopeId, name)
  if (binding !== undefined) {
    if (binding.kind === 'local') {
      if (binding.aliasName === undefined) {
        return { kind: 'module', filePath: info.filePath, exportName: name }
      }
      return resolveModuleAlias(modules, info, binding.aliasName, aliasSeen, exportSeen)
    }
    if (binding.kind === 'destructuring') return binding.candidate.resolved
  }
  const imported = info.imports.get(name)
  if (imported !== undefined) {
    if (imported.imported === '*') {
      return { kind: 'namespace', filePath: imported.target }
    }
    return resolveExport(modules, imported.target, imported.imported, exportSeen)
  }
  const reactBinding = info.reactBindings.get(name)
  if (reactBinding !== undefined) {
    return { kind: 'react', specifier: reactBinding.specifier, api: reactBinding.imported }
  }
  const reactSpecifier = info.reactNamespaces.get(name)
  if (reactSpecifier !== undefined) {
    return { kind: 'reactNamespace', specifier: reactSpecifier }
  }
  return info.localBindings.get(name)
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
        const rootBinding = getScopeBinding(info, info.rootScopeId, entry.local)
        if (rootBinding?.kind === 'local' && rootBinding.aliasName !== undefined) {
          const aliasResolved = resolveModuleAlias(modules, info, entry.local, new Set(), seen)
          if (aliasResolved !== undefined) return aliasResolved
        }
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
  if (name !== 'default') {
    for (const target of info.exportStars) {
      const found = resolveExport(modules, target, name, seen)
      if (found !== undefined) return found
    }
    for (const specifier of info.reactExportStars) {
      const surface = REACT_EXPORT_SURFACES?.get(specifier)
      if (surface !== undefined && (surface.server.has(name) || surface.client.has(name))) {
        return { kind: 'react', specifier, api: name }
      }
    }
  }
  return undefined
}

function resolveCallTarget(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>,
  target: CallTarget,
  allowModuleMember = true
): ResolvedBinding | undefined {
  if (target.kind === 'identifier') {
    return resolveIdentifierBinding(info, bindings, target.name, target.scopeId)
  }
  if (target.kind === 'chain') return undefined
  if (target.object === undefined) return undefined
  const binding = resolveIdentifierBinding(info, bindings, target.object, target.scopeId)
  if (binding?.kind === 'namespace') {
    return resolveExport(modules, binding.filePath, target.name)
  }
  if (binding?.kind === 'module') {
    return allowModuleMember ? binding : undefined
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
    const surface = REACT_EXPORT_SURFACES?.get(specifier)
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
    const surface = REACT_EXPORT_SURFACES?.get(specifier)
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
    const resolved = resolveCallTarget(modules, info, bindings, reference, false)
    if (resolved?.kind === 'react' && isClientReactApi(resolved.specifier, resolved.api)) {
      return {
        ...reference,
        description: `missing 'use client' directive: uses client-only React API "${resolved.api}"`,
      }
    }
  }
  return undefined
}

interface ClientBindingState {
  bindings: Map<string, Set<string>>
  moduleWide: Set<string>
}

function isClientBinding(state: ClientBindingState, filePath: string, name: string): boolean {
  if (state.moduleWide.has(filePath)) return true
  return state.bindings.get(filePath)?.has(name) === true
}

function isClientResolvedBinding(
  modules: Map<string, ModuleInfo>,
  state: ClientBindingState,
  resolved: ResolvedBinding | undefined,
  includeDirective: boolean
): boolean {
  if (resolved === undefined) return false
  if (resolved.kind === 'module') {
    if (includeDirective && modules.get(resolved.filePath)?.hasUseClient === true) return true
    return isClientBinding(state, resolved.filePath, resolved.exportName)
  }
  if (resolved.kind === 'namespace') {
    if (includeDirective && modules.get(resolved.filePath)?.hasUseClient === true) return true
    return state.moduleWide.has(resolved.filePath)
  }
  if (resolved.kind === 'react') {
    return isClientReactApi(resolved.specifier, resolved.api)
  }
  return false
}

function isIntrinsicJsxTagTarget(tagTarget: CallTarget | undefined): boolean {
  return tagTarget?.kind === 'identifier' && /^[a-z]/.test(tagTarget.name)
}

function tagTargetIsClient(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>,
  state: ClientBindingState,
  tagTarget: CallTarget | undefined
): boolean {
  if (tagTarget === undefined) return false
  const resolved = resolveCallTarget(modules, info, bindings, tagTarget)
  return isClientResolvedBinding(modules, state, resolved, true)
}

function moduleExportIsExternal(
  modules: Map<string, ModuleInfo>,
  filePath: string,
  name: string,
  seen = new Set<string>()
): boolean {
  const key = `${filePath}#${name}`
  if (seen.has(key)) return false
  seen.add(key)
  const info = modules.get(filePath)
  if (info === undefined) return false
  if (info.externalExports.has(name)) return true
  const entry = info.exports.get(name)
  if (entry !== undefined) {
    if (entry.kind === 'reexport') {
      return moduleExportIsExternal(modules, entry.target, entry.imported, seen)
    }
    return false
  }
  if (info.hasExternalExportStar) return true
  for (const target of info.exportStars) {
    if (moduleExportIsExternal(modules, target, name, seen)) return true
  }
  return false
}

function resolvesToExternalBinding(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  name: string,
  scopeId: number,
  seen = new Set<string>()
): boolean {
  const key = `${scopeId}:${name}`
  if (seen.has(key)) return false
  seen.add(key)
  const binding = getScopeBinding(info, scopeId, name)
  if (binding === undefined) {
    const imported = info.imports.get(name)
    if (imported !== undefined) {
      if (imported.imported === '*') {
        return modules.get(imported.target)?.hasExternalExportStar === true
      }
      return moduleExportIsExternal(modules, imported.target, imported.imported)
    }
    return true
  }
  if (binding.kind === 'local') {
    const aliasName = binding.aliasName ?? binding.aliasRoot
    if (aliasName === undefined) return false
    return resolvesToExternalBinding(
      modules,
      info,
      aliasName,
      binding.aliasScopeId ?? info.rootScopeId,
      seen
    )
  }
  if (binding.kind === 'destructuring') {
    if (binding.candidate.resolved !== undefined) return false
    return resolvesToExternalBinding(
      modules,
      info,
      binding.candidate.sourceName,
      binding.candidate.sourceScopeId,
      seen
    )
  }
  if (binding.kind === 'module') {
    const imported = info.imports.get(name)
    if (imported === undefined) return false
    if (imported.imported === '*') {
      return modules.get(imported.target)?.hasExternalExportStar === true
    }
    return moduleExportIsExternal(modules, imported.target, imported.imported)
  }
  return false
}

function tagTargetIsUnresolvedExternal(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  tagTarget: CallTarget | undefined
): boolean {
  if (tagTarget === undefined) return false
  let rootName: string | undefined
  if (tagTarget.kind === 'identifier') {
    rootName = tagTarget.name
    if (!/^[A-Z]/.test(rootName)) return false
  } else if (tagTarget.kind === 'member') {
    rootName = tagTarget.object
  } else {
    const match = /^([A-Za-z_$][\w$]*)(?:\.[A-Za-z_$][\w$]*)+$/.exec(tagTarget.name)
    if (match !== null) rootName = match[1]
  }
  if (rootName === undefined) return false
  return resolvesToExternalBinding(modules, info, rootName, tagTarget.scopeId)
}

function tagTargetNeedsClient(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>,
  state: ClientBindingState,
  tagTarget: CallTarget | undefined
): boolean {
  return (
    isIntrinsicJsxTagTarget(tagTarget) ||
    tagTargetIsClient(modules, info, bindings, state, tagTarget) ||
    tagTargetIsUnresolvedExternal(modules, info, tagTarget)
  )
}

function findTransitiveTrigger(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>,
  clientState: ClientBindingState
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
      resolved.kind === 'module' &&
      isClientBinding(clientState, resolved.filePath, resolved.exportName)
    ) {
      return {
        line: call.target.line,
        column: call.target.column,
        description: `missing 'use client' directive: calls "${displayTarget(call.target)}", which reaches client-only React APIs`,
      }
    }
    if (resolved.kind === 'namespace' && clientState.moduleWide.has(resolved.filePath)) {
      return {
        line: call.target.line,
        column: call.target.column,
        description: `missing 'use client' directive: calls "${displayTarget(call.target)}", which reaches client-only React APIs`,
      }
    }
  }
  return undefined
}

function analyzeSpreadCall(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>,
  spreadCall: SpreadCall,
  returnsEventHandlerProps: FunctionReturnAnalyzer
): FunctionReturnAnalysis {
  const target = spreadCall.target
  let analysis: FunctionReturnAnalysis | undefined
  if (target.kind === 'identifier') {
    const scopeBinding = getScopeBinding(info, target.scopeId, target.name)
    const valueStart =
      scopeBinding?.kind === 'local'
        ? scopeBinding.valueStart
        : scopeBinding?.kind === 'destructuring'
          ? scopeBinding.candidate.valueStart
          : undefined
    if (valueStart !== undefined) {
      analysis = returnsEventHandlerProps(info, valueStart)
    }
  } else if (target.object !== undefined) {
    const objectBinding = getScopeBinding(info, target.scopeId, target.object)
    const objectStart =
      objectBinding?.kind === 'local'
        ? objectBinding.valueStart
        : objectBinding?.kind === 'destructuring'
          ? objectBinding.candidate.valueStart
          : undefined
    if (objectStart !== undefined) {
      analysis = returnsEventHandlerProps.member(info, objectStart, target.name)
    }
  }
  const resolved = resolveCallTarget(modules, info, bindings, target)
  if (resolved?.kind === 'module') {
    const targetInfo = modules.get(resolved.filePath)
    const start = targetInfo?.functionStarts.get(resolved.exportName)
    if (targetInfo !== undefined && start !== undefined) {
      analysis = returnsEventHandlerProps(targetInfo, start)
    }
  }
  return analysis ?? returnsEventHandlerProps.spreadExpression(info, spreadCall.expressionStart)
}

function findSpreadHandlerTrigger(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>,
  clientState: ClientBindingState,
  returnsEventHandlerProps: FunctionReturnAnalyzer | undefined
): Trigger | undefined {
  if (returnsEventHandlerProps === undefined) return undefined
  for (const spreadCall of info.spreadCalls) {
    const analysis = analyzeSpreadCall(
      modules,
      info,
      bindings,
      spreadCall,
      returnsEventHandlerProps
    )
    const tagIsClient = tagTargetIsClient(
      modules,
      info,
      bindings,
      clientState,
      spreadCall.tagTarget
    )
    const tagNeedsClient =
      isIntrinsicJsxTagTarget(spreadCall.tagTarget) ||
      tagIsClient ||
      tagTargetIsUnresolvedExternal(modules, info, spreadCall.tagTarget)
    if (
      (hasEventHandlerFlag(analysis) && tagNeedsClient) ||
      (analysis.functionProp && tagIsClient) ||
      (analysis.actionProp && intrinsicTagAcceptsServerAction(spreadCall.tagTarget))
    ) {
      return {
        line: spreadCall.target.line,
        column: spreadCall.target.column,
        description: `missing 'use client' directive: spreads function props returned by "${displayTarget(spreadCall.target)}"`,
      }
    }
  }
  return undefined
}

function effectiveJsxHandlerCandidates(
  info: ModuleInfo,
  analyzer: FunctionReturnAnalyzer
): JsxHandlerCandidate[] {
  const byElement = new Map<number, Map<string, JsxHandlerCandidate | undefined>>()
  for (const candidate of info.jsxHandlerCandidates) {
    let byName = byElement.get(candidate.elementStart)
    if (byName === undefined) {
      byName = new Map()
      byElement.set(candidate.elementStart, byName)
    }
    const active =
      candidate.valueStart === undefined ||
      (!analyzer.isNullishValue(info, candidate.valueStart) &&
        !analyzer.isServerActionValue(info, candidate.valueStart))
    byName.set(candidate.name, active ? candidate : undefined)
  }
  const result: JsxHandlerCandidate[] = []
  for (const byName of byElement.values()) {
    for (const candidate of byName.values()) {
      if (candidate !== undefined) result.push(candidate)
    }
  }
  return result
}

function findJsxHandlerTrigger(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>,
  clientState: ClientBindingState,
  analyzer: FunctionReturnAnalyzer | undefined
): Trigger | undefined {
  if (analyzer === undefined) return undefined
  for (const candidate of effectiveJsxHandlerCandidates(info, analyzer)) {
    if (!tagTargetNeedsClient(modules, info, bindings, clientState, candidate.tagTarget)) {
      continue
    }
    return {
      line: candidate.line,
      column: candidate.column,
      description: `missing 'use client' directive: renders event handler "${candidate.name}"`,
    }
  }
  return undefined
}

const SERVER_ACTION_TAGS = new Set(['form', 'button', 'input'])

function intrinsicTagAcceptsServerAction(tagTarget: CallTarget | undefined): boolean {
  return tagTarget?.kind === 'identifier' && SERVER_ACTION_TAGS.has(tagTarget.name)
}

function targetAcceptsServerAction(tagTarget: CallTarget | undefined, propName: string): boolean {
  return (
    (propName === 'action' || propName === 'formAction') &&
    intrinsicTagAcceptsServerAction(tagTarget)
  )
}

function findFunctionPropTrigger(
  modules: Map<string, ModuleInfo>,
  info: ModuleInfo,
  bindings: Map<string, ResolvedBinding>,
  clientState: ClientBindingState,
  functionPropAnalyzer: FunctionReturnAnalyzer | undefined
): Trigger | undefined {
  if (functionPropAnalyzer === undefined) return undefined
  for (const candidate of info.functionPropCandidates) {
    const resolved = resolveCallTarget(modules, info, bindings, candidate.target)
    const targetIsClient = isClientResolvedBinding(modules, clientState, resolved, true)
    const targetNeedsServerAction =
      targetIsClient || targetAcceptsServerAction(candidate.target, candidate.name)
    if (
      targetNeedsServerAction &&
      functionPropAnalyzer.isNonServerFunctionValue(info, candidate.valueStart)
    ) {
      const targetDescription = targetIsClient
        ? `client component "${displayTarget(candidate.target)}"`
        : `"${displayTarget(candidate.target)}" (requires a Server Action)`
      return {
        line: candidate.line,
        column: candidate.column,
        description: `missing 'use client' directive: passes function prop "${candidate.name}" to ${targetDescription}`,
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
  PROJECT_ROOT = await realpath(PROJECT_ROOT)
  await Promise.all([ensureSelfImportPatterns(), ensureReactExportSurfaces()])
  const canonicalFilePaths = await Promise.all(filePaths.map(canonicalPath))
  const modules = await loadModules(canonicalFilePaths)
  const needsAnalyzer = [...modules.values()].some(
    (info) =>
      info.jsxHandlerCandidates.length > 0 ||
      info.spreadCalls.length > 0 ||
      info.functionPropCandidates.length > 0
  )
  const returnsEventHandlerProps = needsAnalyzer
    ? await createFunctionReturnAnalyzer(modules)
    : undefined
  let resolvedImports = buildResolvedImports(modules)
  const defaultExportBindings = new Map<string, ResolvedBinding>()
  const MAX_FIXED_POINT_ITERATIONS = 100
  let derivedChanged = true
  let iterations = 0
  while (derivedChanged && iterations < MAX_FIXED_POINT_ITERATIONS) {
    derivedChanged = false
    iterations++
    for (const info of modules.values()) {
      const bindings = resolvedImports.get(info.filePath)
      if (bindings === undefined) continue
      for (const candidate of info.destructuringCandidates) {
        const source = resolveIdentifierBinding(
          info,
          bindings,
          candidate.sourceName,
          candidate.sourceScopeId
        )
        let resolved: ResolvedBinding | undefined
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
        if (resolved?.kind === 'react' && isClientReactApi(resolved.specifier, resolved.api)) {
          info.directTrigger ??= {
            line: candidate.line,
            column: candidate.column,
            description: `missing 'use client' directive: uses client-only React API "${resolved.api}"`,
          }
        }
        const previous = candidate.resolved
        if (
          previous === undefined
            ? resolved !== undefined
            : resolved === undefined || bindingKey(previous) !== bindingKey(resolved)
        ) {
          candidate.resolved = resolved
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
        if (
          candidate.scopeId === info.rootScopeId &&
          candidate.resolved !== undefined &&
          !next.has(candidate.localName)
        ) {
          next.set(candidate.localName, candidate.resolved)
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
  if (derivedChanged && iterations >= MAX_FIXED_POINT_ITERATIONS) {
    process.stderr.write(
      `warning: use-client propagation did not converge after ${iterations} iterations\n`
    )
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
  const clientBindings: ClientBindingState = {
    bindings: new Map(),
    moduleWide: new Set(),
  }
  const taintOwner = (info: ModuleInfo, targetOwners: string[] | undefined): boolean => {
    if (targetOwners === undefined || targetOwners.length === 0) {
      if (clientBindings.moduleWide.has(info.filePath)) return false
      clientBindings.moduleWide.add(info.filePath)
      return true
    }
    let owners = clientBindings.bindings.get(info.filePath)
    if (owners === undefined) {
      owners = new Set()
      clientBindings.bindings.set(info.filePath, owners)
    }
    let changed = false
    for (const owner of targetOwners) {
      if (owners.has(owner)) continue
      owners.add(owner)
      changed = true
    }
    return changed
  }
  const callTargetResolvesToClient = (
    info: ModuleInfo,
    bindings: Map<string, ResolvedBinding>,
    call: CallSite
  ): boolean => {
    const resolved = resolveCallTarget(modules, info, bindings, call.target)
    if (resolved?.kind === 'react') {
      if (isClientReactApi(resolved.specifier, resolved.api)) return true
      if (resolved.specifier === 'react' && resolved.api === 'use' && call.argument !== undefined) {
        const argument = resolveCallTarget(modules, info, bindings, call.argument)
        if (argument !== undefined && isContextBinding(modules, argument)) return true
      }
      return false
    }
    if (resolved?.kind === 'module') {
      return isClientBinding(clientBindings, resolved.filePath, resolved.exportName)
    }
    if (resolved?.kind === 'namespace') {
      return clientBindings.moduleWide.has(resolved.filePath)
    }
    const localName = resolveLocalBindingName(info, call.target)
    return localName !== undefined && isClientBinding(clientBindings, info.filePath, localName)
  }
  let clientBindingsChanged = true
  while (clientBindingsChanged) {
    clientBindingsChanged = false
    for (const info of modules.values()) {
      const bindings = resolvedImports.get(info.filePath)
      if (bindings === undefined) continue
      const mark = (owners: string[] | undefined): void => {
        if (taintOwner(info, owners)) clientBindingsChanged = true
      }
      for (const candidate of info.destructuringCandidates) {
        if (
          candidate.resolved?.kind === 'react' &&
          isClientReactApi(candidate.resolved.specifier, candidate.resolved.api)
        ) {
          mark(candidate.owners)
        }
      }
      for (const call of info.calls) {
        if (callTargetResolvesToClient(info, bindings, call)) mark(call.target.owners)
      }
      for (const reference of info.references) {
        const resolved = resolveCallTarget(modules, info, bindings, reference, false)
        if (resolved?.kind === 'react' && isClientReactApi(resolved.specifier, resolved.api)) {
          mark(reference.owners)
          continue
        }
        if (reference.jsxTag === true || reference.taintableReference !== true) {
          continue
        }
        if (
          resolved?.kind === 'module' &&
          isClientBinding(clientBindings, resolved.filePath, resolved.exportName)
        ) {
          mark(reference.owners)
          continue
        }
        if (resolved?.kind === 'namespace' && clientBindings.moduleWide.has(resolved.filePath)) {
          mark(reference.owners)
          continue
        }
        if (reference.kind === 'identifier') {
          const localName = resolveLocalBindingName(info, reference)
          if (
            localName !== undefined &&
            isClientBinding(clientBindings, info.filePath, localName)
          ) {
            mark(reference.owners)
          }
        }
      }
      if (returnsEventHandlerProps !== undefined) {
        for (const candidate of effectiveJsxHandlerCandidates(info, returnsEventHandlerProps)) {
          if (!tagTargetNeedsClient(modules, info, bindings, clientBindings, candidate.tagTarget)) {
            continue
          }
          mark(candidate.owners)
        }
        for (const spreadCall of info.spreadCalls) {
          const tagIsClient = tagTargetIsClient(
            modules,
            info,
            bindings,
            clientBindings,
            spreadCall.tagTarget
          )
          const tagNeedsClient =
            isIntrinsicJsxTagTarget(spreadCall.tagTarget) ||
            tagIsClient ||
            tagTargetIsUnresolvedExternal(modules, info, spreadCall.tagTarget)
          if (!tagNeedsClient) continue
          const analysis = analyzeSpreadCall(
            modules,
            info,
            bindings,
            spreadCall,
            returnsEventHandlerProps
          )
          if (
            (hasEventHandlerFlag(analysis) && tagNeedsClient) ||
            (analysis.functionProp && tagIsClient) ||
            (analysis.actionProp && intrinsicTagAcceptsServerAction(spreadCall.tagTarget))
          ) {
            mark(spreadCall.target.owners)
          }
        }
        for (const candidate of info.functionPropCandidates) {
          const resolved = resolveCallTarget(modules, info, bindings, candidate.target)
          const targetNeedsServerAction =
            isClientResolvedBinding(modules, clientBindings, resolved, true) ||
            targetAcceptsServerAction(candidate.target, candidate.name)
          if (!targetNeedsServerAction) continue
          if (returnsEventHandlerProps.isNonServerFunctionValue(info, candidate.valueStart)) {
            mark(candidate.target.owners)
          }
        }
      }
    }
  }
  const client = new Map<string, Trigger>()
  for (const info of modules.values()) {
    if (info.directTrigger !== undefined) {
      client.set(info.filePath, info.directTrigger)
      continue
    }
    const bindings = resolvedImports.get(info.filePath)
    if (bindings === undefined) continue
    const jsxHandlerTrigger = findJsxHandlerTrigger(
      modules,
      info,
      bindings,
      clientBindings,
      returnsEventHandlerProps
    )
    if (jsxHandlerTrigger !== undefined) {
      client.set(info.filePath, jsxHandlerTrigger)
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
        findTransitiveTrigger(modules, info, bindings, clientBindings) ??
        findReferenceTrigger(modules, info, bindings) ??
        findSpreadHandlerTrigger(
          modules,
          info,
          bindings,
          clientBindings,
          returnsEventHandlerProps
        ) ??
        findFunctionPropTrigger(modules, info, bindings, clientBindings, returnsEventHandlerProps)
      if (trigger !== undefined) {
        client.set(info.filePath, trigger)
        changed = true
      }
    }
  }

  const violations: string[] = []
  for (const info of modules.values()) {
    if (!isAnalyzedSourceFile(info.filePath)) continue
    const trigger = client.get(info.filePath)
    if (trigger !== undefined && !info.hasUseClient) {
      violations.push(`${info.filePath}:${trigger.line}:${trigger.column} ${trigger.description}`)
    } else if (
      trigger === undefined &&
      info.hasUseClient &&
      info.directive !== undefined &&
      !info.hasNonReactClientSignal
    ) {
      violations.push(
        `${info.filePath}:${info.directive.line}:${info.directive.column} unnecessary 'use client' directive: module reaches no client-only React API`
      )
    }
  }
  return violations.toSorted()
}

export async function checkUseClient(filePath: string): Promise<string[] | undefined> {
  const absolute = await canonicalPath(filePath)
  if (!isAnalyzedSourceFile(absolute)) return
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
