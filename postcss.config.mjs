// Let Node load Tailwind's ESM dependencies and native bindings directly.
const { default: tailwindcss } = await import(/* turbopackIgnore: true */ '@tailwindcss/postcss')
const config = { plugins: [tailwindcss()] }

export default config
