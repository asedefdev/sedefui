import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { sampleThemes, themeOf } from "@/registry/sedef/themes"
import { themeCss } from "@/registry/sedef/lib/define-theme"
import { Viewer } from "./viewer"
import "./viewer.css"

const themes = document.createElement("style")
themes.textContent = sampleThemes.map(({ name }) => themeCss(name, themeOf(name))).join("\n")
document.head.append(themes)

createRoot(document.querySelector("#root")!).render(
  <StrictMode>
    <Viewer />
  </StrictMode>,
)
