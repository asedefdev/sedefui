import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const root = fileURLToPath(new URL("../..", import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@/registry": `${root}registry` }, dedupe: ["react", "react-dom"] },
  // The components, the examples and the fonts are outside this folder.
  server: { port: 4340, strictPort: true, fs: { allow: [root] } },
})
