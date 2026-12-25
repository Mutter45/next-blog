import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { __unstable__loadDesignSystem } from '@tailwindcss/node'

const fix = process.argv.includes('--fix')
const files = new Set(
  process.argv
    .slice(2)
    .filter((arg) => arg !== '--fix')
    .map((file) => path.resolve(file)),
)
const config = ts.getParsedCommandLineOfConfigFile(
  'tsconfig.json',
  {},
  {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic(error) {
      throw new Error(String(error.messageText))
    },
  },
)
const program = ts.createProgram(config.fileNames, config.options)
const design = await __unstable__loadDesignSystem(fs.readFileSync('src/app/globals.css', 'utf8'), {
  base: path.resolve('src/app'),
})

function warn(file, pos, message) {
  const { line, character } = file.getLineAndCharacterOfPosition(pos)
  console.error(
    path.relative('.', file.fileName) + ':' + (line + 1) + ':' + (character + 1) + ' ' + message,
  )
  process.exitCode = 1
}

function checkClasses(file) {
  const edits = []
  function inspect(node) {
    if (
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      const raw = node.getText(file)
      const body = raw.slice(1, ts.isTemplateHead(node) || ts.isTemplateMiddle(node) ? -2 : -1)
      for (const match of body.matchAll(/\S+/g)) {
        const [token] = match
        // Never rewrite a fragment joined to a dynamic interpolation.
        if (match.index === 0 && raw.startsWith('}')) continue
        if (match.index + token.length === body.length && raw.endsWith('${')) continue
        if (!design.parseCandidate(token).length) continue
        const [canonical] = design.canonicalizeCandidates([token], { rem: 16 })
        if (!canonical || canonical === token) continue
        const start = node.getStart(file) + 1 + match.index
        if (fix) edits.push({ start, end: start + token.length, canonical })
        else warn(file, start, token + ' -> ' + canonical)
      }
    } else if (ts.isConditionalExpression(node)) {
      inspect(node.whenTrue)
      inspect(node.whenFalse)
    } else if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
    ) {
      inspect(node.right)
    } else if (ts.isCallExpression(node)) {
      if (['cn', 'clsx', 'classNames'].includes(node.expression.getText(file)))
        node.arguments.forEach(inspect)
    } else if (
      ts.isJsxExpression(node) ||
      ts.isTemplateExpression(node) ||
      ts.isTemplateSpan(node) ||
      ts.isParenthesizedExpression(node) ||
      ts.isArrayLiteralExpression(node) ||
      ts.isObjectLiteralExpression(node) ||
      ts.isPropertyAssignment(node)
    ) {
      ts.forEachChild(node, inspect)
    }
  }
  function visit(node) {
    if (ts.isJsxAttribute(node) && node.name.getText(file) === 'className' && node.initializer) {
      inspect(node.initializer)
    } else if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      /^(navLink|padding|className|classes|\w+Classes)$/.test(node.name.getText(file))
    ) {
      inspect(node.initializer)
    } else ts.forEachChild(node, visit)
  }
  visit(file)
  if (!edits.length) return
  let source = fs.readFileSync(file.fileName, 'utf8')
  const bom = source.charCodeAt(0) === 0xfeff ? 1 : 0
  for (const { start, end, canonical } of edits.reverse()) {
    source = source.slice(0, start + bom) + canonical + source.slice(end + bom)
  }
  fs.writeFileSync(file.fileName, source)
  console.log('Tailwind: ' + file.fileName + ' (' + edits.length + ')')
}

for (const name of files.size ? files : config.fileNames) {
  const file =
    program.getSourceFile(name) ??
    ts.createSourceFile(name, fs.readFileSync(name, 'utf8'), ts.ScriptTarget.Latest, true)
  if (file.isDeclarationFile) continue
  if (program.getSourceFile(name)) {
    for (const diagnostic of [
      ...program.getSyntacticDiagnostics(file),
      ...program.getSemanticDiagnostics(file),
      ...program
        .getSuggestionDiagnostics(file)
        .filter((d) => d.reportsDeprecated || [6385, 6387].includes(d.code)),
    ]) {
      warn(
        file,
        diagnostic.start ?? 0,
        'TS' + diagnostic.code + ' ' + ts.flattenDiagnosticMessageText(diagnostic.messageText, ' '),
      )
    }
  }
  checkClasses(file)
}
