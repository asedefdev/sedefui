import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { playwright } from "@vitest/browser-playwright"
import { defineConfig } from "vitest/config"

const registry = fileURLToPath(new URL("./registry", import.meta.url))

/** Prebundled, so that finding a new one mid-run does not reload the tests. */
const baseUi = [
  "accordion",
  "alert-dialog",
  "autocomplete",
  "avatar",
  "button",
  "checkbox",
  "checkbox-group",
  "collapsible",
  "combobox",
  "context-menu",
  "dialog",
  "field",
  "fieldset",
  "input",
  "menu",
  "number-field",
  "otp-field",
  "password-field",
  "popover",
  "preview-card",
  "progress",
  "radio",
  "direction-provider",
  "radio-group",
  "scroll-area",
  "select",
  "separator",
  "slider",
  "switch",
  "tabs",
  "toast",
  "toggle",
  "toggle-group",
  "tooltip",
  "use-render",
  "merge-props",
].map((name) => `@base-ui/react/${name}`)

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [react()],
        resolve: {
          alias: {
            "@": fileURLToPath(new URL(".", import.meta.url)).replace(/\/$/, ""),
            // The examples have no packages of their own.
            react: `${registry}/node_modules/react`,
          },
        },
        test: {
          name: "node",
          environment: "node",
          include: ["packages/**/*.test.ts", "registry/**/*.test.ts", "scripts/**/*.test.ts"],
          exclude: ["**/node_modules/**", "**/dist/**"],
        },
      },
      {
        // React lives in the registry package, so Vite must resolve it from there.
        root: registry,
        plugins: [react(), tailwindcss()],
        optimizeDeps: {
          include: [
            "react-dom/client",
            "react-dom/server",
            "react",
            "react-dom",
            "react/jsx-dev-runtime",
            "axe-core",
            ...baseUi,
            "class-variance-authority",
            "cn",
            "@tanstack/react-table",
            "react-day-picker",
            "react-day-picker/locale",
            "vitest-browser-react",
          ],
        },
        resolve: {
          alias: {
            "@": fileURLToPath(new URL(".", import.meta.url)).replace(/\/$/, ""),
            // The examples have no packages of their own.
            react: `${registry}/node_modules/react`,
          },
        },
        test: {
          name: "browser",
          include: ["sedef/**/*.test.tsx"],
          exclude: ["**/node_modules/**"],
          setupFiles: ["./test/setup.ts"],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
})
