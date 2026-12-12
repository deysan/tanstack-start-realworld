import { defineConfig } from 'vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import netlify from '@netlify/vite-plugin-tanstack-start'

const config = defineConfig(({ command }) => ({
  resolve: { tsconfigPaths: true },
  plugins: [
    tanstackStart(),
    viteReact(),
    // Only the build: it turns the server into a Netlify Function. In dev the
    // plugin would emulate Netlify features this app does not use (edge
    // functions need Deno).
    command === 'build' && netlify(),
  ],
}))

export default config
