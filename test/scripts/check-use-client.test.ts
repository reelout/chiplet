import { spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { checkUseClient } from '../../scripts/check-use-client'

const PROJECT_ROOT = path.resolve(import.meta.dirname, '../..')
const SCRIPT_PATH = path.resolve(PROJECT_ROOT, 'scripts/check-use-client.ts')

let tempRoot: string

beforeAll(async () => {
  tempRoot = await mkdtemp(path.join(os.tmpdir(), 'chiplet-use-client-'))
})

afterAll(async () => {
  await rm(tempRoot, { recursive: true, force: true })
})

async function createFixture(files: Record<string, string>): Promise<string> {
  const directory = await mkdtemp(path.join(tempRoot, 'case-'))
  for (const [name, contents] of Object.entries(files)) {
    const filePath = path.join(directory, name)
    await mkdir(path.dirname(filePath), { recursive: true })
    await writeFile(filePath, contents)
  }
  return directory
}

function violationsFor(directory: string, file: string): Promise<string[] | undefined> {
  return checkUseClient(path.join(directory, file))
}

describe('checkUseClient', () => {
  test('flags direct client-only APIs and allows server-safe hooks', async () => {
    const directory = await createFixture({
      'safe.ts': `
import { use, useCallback, useDebugValue, useId, useMemo } from 'react'
const promise = Promise.resolve(1)
export function useSafe() {
  use(promise)
  useCallback(() => {}, [])
  useDebugValue(1)
  useId()
  return useMemo(() => 1, [])
}
`,
      'client.ts': `
import { useState } from 'react'
export function useClient() {
  return useState(0)
}
`,
      'namespace.ts': `
import * as React from 'react'
export function useNamespace() {
  return React.useState(0)
}
`,
      'defaultReact.ts': `
import { default as React } from 'react'
export function useDefault() {
  return React.useMemo(() => 1, [])
}
`,
    })

    expect(await violationsFor(directory, 'safe.ts')).toEqual([])
    expect(await violationsFor(directory, 'defaultReact.ts')).toEqual([])
    expect(await violationsFor(directory, 'client.ts')).toEqual([
      expect.stringMatching(
        /client\.ts:\d+:\d+ missing 'use client' directive: uses client-only React API "useState"/
      ),
    ])
    expect(await violationsFor(directory, 'namespace.ts')).toEqual([
      expect.stringMatching(
        /namespace\.ts:\d+:\d+ missing 'use client' directive: uses client-only React API "useState"/
      ),
    ])
  })

  test('flags use(context) without treating use(promise) from a client module as context', async () => {
    const directory = await createFixture({
      'context.ts': `
import { createContext } from 'react'
export const ThemeContext = createContext(null)
`,
      'useContext.ts': `
import { use } from 'react'
import { ThemeContext } from './context'
export function Reader() {
  return use(ThemeContext)
}
`,
      'promiseClient.ts': `
import { useState } from 'react'
export const p = Promise.resolve(1)
export function Counter() {
  return useState(0)
}
`,
      'usePromise.ts': `
import { use } from 'react'
import { p } from './promiseClient'
export function Reader() {
  return use(p)
}
`,
      'defaultContext.ts': `
import { createContext } from 'react'
export default createContext(null)
`,
      'defaultContextConsumer.ts': `
import { use } from 'react'
import ThemeContext from './defaultContext'
export function Reader() {
  return use(ThemeContext)
}
`,
      'useBarrel.ts': `
export { use } from 'react'
`,
      'useBarrelConsumer.ts': `
import { use } from './useBarrel'
import { ThemeContext } from './context'
export function Reader() {
  return use(ThemeContext)
}
`,
    })

    expect(await violationsFor(directory, 'useContext.ts')).toEqual([
      expect.stringMatching(
        /useContext\.ts:\d+:\d+ missing 'use client' directive: reads context "ThemeContext" with use\(\)/
      ),
    ])
    expect(await violationsFor(directory, 'usePromise.ts')).toEqual([])
    expect(await violationsFor(directory, 'defaultContextConsumer.ts')).toEqual([
      expect.stringMatching(
        /defaultContextConsumer\.ts:\d+:\d+ missing 'use client' directive: reads context "ThemeContext" with use\(\)/
      ),
    ])
    expect(await violationsFor(directory, 'useBarrelConsumer.ts')).toEqual([
      expect.stringMatching(
        /useBarrelConsumer\.ts:\d+:\d+ missing 'use client' directive: reads context "ThemeContext" with use\(\)/
      ),
    ])
  })

  test('propagates through default exports and React re-export barrels', async () => {
    const directory = await createFixture({
      'defaultClient.ts': `
import { useState } from 'react'
export default function useClientValue() {
  return useState(0)
}
`,
      'defaultConsumer.ts': `
import useClientValue from './defaultClient'
export function Consumer() {
  return useClientValue()
}
`,
      'reactBarrel.ts': `
export { useState } from 'react'
`,
      'reactBarrelConsumer.ts': `
import { useState } from './reactBarrel'
export function Consumer() {
  return useState(0)
}
`,
      'safeBarrel.ts': `
export { useMemo } from 'react'
`,
      'safeBarrelConsumer.ts': `
import { useMemo } from './safeBarrel'
export function Consumer() {
  return useMemo(() => 1, [])
}
`,
      'defaultArrow.ts': `
import { useState } from 'react'
export default () => useState(0)
`,
      'defaultArrowConsumer.ts': `
import useArrow from './defaultArrow'
export function Consumer() {
  return useArrow()
}
`,
      'starReactBarrel.ts': `
export * from 'react'
`,
      'starReactClientConsumer.ts': `
import { useState } from './starReactBarrel'
export function Consumer() {
  return useState(0)
}
`,
      'starReactSafeConsumer.ts': `
import { useMemo } from './starReactBarrel'
export function Consumer() {
  return useMemo(() => 1, [])
}
`,
    })

    expect(await violationsFor(directory, 'defaultConsumer.ts')).toEqual([
      expect.stringMatching(/calls "useClientValue"/),
    ])
    expect(await violationsFor(directory, 'reactBarrelConsumer.ts')).toEqual([
      expect.stringMatching(/uses client-only React API "useState"/),
    ])
    expect(await violationsFor(directory, 'safeBarrelConsumer.ts')).toEqual([])
    expect(await violationsFor(directory, 'defaultArrowConsumer.ts')).toEqual([
      expect.stringMatching(/calls "useArrow"/),
    ])
    expect(await violationsFor(directory, 'starReactClientConsumer.ts')).toEqual([
      expect.stringMatching(/uses client-only React API "useState"/),
    ])
    expect(await violationsFor(directory, 'starReactSafeConsumer.ts')).toEqual([])
  })

  test('resolves namespace imports, namespace re-exports, and react-dom/client', async () => {
    const directory = await createFixture({
      'clientNamespace.ts': `
import { useState } from 'react'
export function useValue() {
  return useState(0)
}
`,
      'namespaceConsumer.ts': `
import * as client from './clientNamespace'
export function Consumer() {
  return client.useValue()
}
`,
      'context.ts': `
import { createContext } from 'react'
export const ThemeContext = createContext(null)
`,
      'contextBarrel.ts': `
export * as contexts from './context'
`,
      'contextConsumer.ts': `
import { use } from 'react'
import { contexts } from './contextBarrel'
export function Reader() {
  return use(contexts.ThemeContext)
}
`,
      'domClient.ts': `
import { createRoot } from 'react-dom/client'
export function mount() {
  return createRoot(null as never)
}
`,
      'domClientMarked.ts': `
'use client'
import { createRoot } from 'react-dom/client'
export function mount() {
  return createRoot(null as never)
}
`,
    })

    expect(await violationsFor(directory, 'namespaceConsumer.ts')).toEqual([
      expect.stringMatching(/calls "client\.useValue"/),
    ])
    expect(await violationsFor(directory, 'contextConsumer.ts')).toEqual([
      expect.stringMatching(/reads context "contexts\.ThemeContext" with use\(\)/),
    ])
    expect(await violationsFor(directory, 'domClient.ts')).toEqual([
      expect.stringMatching(/uses client-only React API "createRoot"/),
    ])
    expect(await violationsFor(directory, 'domClientMarked.ts')).toEqual([])
  })

  test('flags JSX event handlers but ignores nullish handlers', async () => {
    const directory = await createFixture({
      'handler.tsx': `
export function Button() {
  return <button onClick={() => {}} />
}
`,
      'spread.tsx': `
export function Button() {
  return <button {...{ onClick: () => {} }} />
}
`,
      'string.tsx': `
export function Button() {
  return <button onClick="alert(1)" />
}
`,
      'nullish.tsx': `
export function Button() {
  return <button onClick={undefined} />
}
`,
    })

    expect(await violationsFor(directory, 'handler.tsx')).toEqual([
      expect.stringMatching(/renders event handler "onClick"/),
    ])
    expect(await violationsFor(directory, 'spread.tsx')).toEqual([
      expect.stringMatching(/renders event handler "onClick"/),
    ])
    expect(await violationsFor(directory, 'string.tsx')).toEqual([
      expect.stringMatching(/renders event handler "onClick"/),
    ])
    expect(await violationsFor(directory, 'nullish.tsx')).toEqual([])
  })

  test('reports unnecessary directives and does not exempt use server modules', async () => {
    const directory = await createFixture({
      'unnecessary.ts': `
'use client'
export const value = 1
`,
      'serverDirective.ts': `
'use server'
import { useState } from 'react'
export function Counter() {
  return useState(0)
}
`,
      'valid.ts': `
'use client'
import { useState } from 'react'
export function Counter() {
  return useState(0)
}
`,
    })

    expect(await violationsFor(directory, 'unnecessary.ts')).toEqual([
      expect.stringMatching(/unnecessary 'use client' directive/),
    ])
    expect(await violationsFor(directory, 'serverDirective.ts')).toEqual([
      expect.stringMatching(/uses client-only React API "useState"/),
    ])
    expect(await violationsFor(directory, 'valid.ts')).toEqual([])
  })

  test('normalizes relative paths and ignores missing or non-TypeScript files', async () => {
    const directory = await createFixture({
      'client.ts': `
import { useState } from 'react'
export function useValue() {
  return useState(0)
}
`,
    })
    const filePath = path.join(directory, 'client.ts')

    expect(await checkUseClient(path.relative(PROJECT_ROOT, filePath))).toEqual([
      expect.stringMatching(/client\.ts:\d+:\d+/),
    ])
    expect(await checkUseClient(directory)).toBeUndefined()
    expect(await checkUseClient(path.join(directory, 'missing.ts'))).toBeUndefined()
    expect(await checkUseClient(path.join(directory, 'missing.txt'))).toBeUndefined()
  })
})

describe('checkUseClient CLI', () => {
  test('rejects directories, missing files, and extra arguments', async () => {
    const directory = await createFixture({})
    const runCli = (args: string[]) =>
      spawnSync(process.execPath, ['--import', 'tsx', SCRIPT_PATH, ...args], {
        cwd: PROJECT_ROOT,
        encoding: 'utf8',
      })

    const directoryResult = runCli([directory])
    expect(directoryResult.status).toBe(1)
    expect(directoryResult.stderr).toContain('not a TypeScript file')

    const missingResult = runCli([path.join(directory, 'missing.ts')])
    expect(missingResult.status).toBe(1)
    expect(missingResult.stderr).toContain('not a file')

    const extraResult = runCli([path.join(directory, 'missing.ts'), 'extra'])
    expect(extraResult.status).toBe(1)
    expect(extraResult.stderr).toContain('usage:')
  })
})
