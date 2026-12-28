export const setTheme = (theme: string) => document.documentElement.classList.toggle("dark", theme === "dark")
