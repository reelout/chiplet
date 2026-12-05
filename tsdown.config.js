import svgr from '@svgr/rollup'
import { vanillaExtractPlugin } from '@vanilla-extract/rollup-plugin'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: './src/**/index.ts',
  unbundle: true,
  dts: { sourcemap: true },
  outputOptions: {
    // In unbundle mode, a compiled 'theme.css.ts' module has
    // chunkInfo.name 'theme.css' and would emit 'theme.css.mjs'. That
    // filename matches the cssFileFilter of a consumer's vanilla-extract
    // plugin (/\.css\.(js|cjs|mjs|jsx|ts|tsx)(\?used)?$/), so the consumer's
    // plugin would re-process the compiled file and fail with
    // 'Invalid exports'. Emitting 'theme.css.vanilla.mjs' instead keeps the
    // file out of that filter while still marking it as compiled
    // vanilla-extract output. chunkFileNames follows the same rule for the
    // rare shared chunk.
    entryFileNames: (chunkInfo) =>
      `${chunkInfo.name.replace(/\.css$/, '.css.vanilla')}.mjs`,
    chunkFileNames: (chunkInfo) =>
      `${chunkInfo.name.replace(/\.css$/, '.css.vanilla')}.mjs`,
  },
  checks: { moduleLevelDirective: false },
  plugins: [
    svgr({ dimensions: false, exportType: 'named' }),
    vanillaExtractPlugin({ identifiers: 'short' }),
    react({ compiler: true, exclude: [/node_modules/, /\.d\.ts$/] }),
  ],
})
