import { babel } from '@rollup/plugin-babel'
import commonjs from '@rollup/plugin-commonjs'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import svgr from '@svgr/rollup'
import { vanillaExtractPlugin } from '@vanilla-extract/rollup-plugin'
import { globSync } from 'node:fs'
import { defineConfig } from 'rollup'
import esbuild from 'rollup-plugin-esbuild'
import nodeExternals from 'rollup-plugin-node-externals'
import preserveDirectives from 'rollup-preserve-directives'

export default defineConfig({
  input: globSync('./src/**/*.{ts,tsx}', { exclude: ['**/*.d.ts'] }),
  output: {
    dir: './dist',
    sourcemap: true,
    preserveModules: true,
    // With preserveModules, a compiled 'theme.css.ts' entry has
    // chunkInfo.name 'theme.css' and would emit 'theme.css.js'. That
    // filename matches the cssFileFilter of a consumer's vanilla-extract
    // plugin (/\.css\.(js|cjs|mjs|jsx|ts|tsx)(\?used)?$/), so the consumer's
    // plugin would re-process the compiled file and fail with
    // 'Invalid exports'. Emitting 'theme.css.vanilla.js' instead keeps the
    // file out of that filter while still marking it as compiled
    // vanilla-extract output. chunkFileNames follows the same rule for the
    // rare shared chunk.
    entryFileNames: (chunkInfo) =>
      `${chunkInfo.name.replace(/\.css$/i, '.css.vanilla')}.js`,
    chunkFileNames: (chunkInfo) =>
      `${chunkInfo.name.replace(/\.css$/i, '.css.vanilla')}.js`,
  },
  plugins: [
    nodeResolve(),
    commonjs(),
    babel({ babelHelpers: 'bundled', extensions: ['.ts', '.tsx'] }),
    esbuild(),
    vanillaExtractPlugin({ identifiers: 'short' }),
    svgr({ dimensions: false, exportType: 'named' }),
    nodeExternals(),
    preserveDirectives(),
  ],
})
