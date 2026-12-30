export type FormatLang = 'html' | 'css' | 'js'

/**
 * Lazy-loads Prettier standalone only when the learner requests code formatting
 * so initial page bundles stay fast and small.
 */
export async function formatCode(source: string, lang: FormatLang): Promise<string> {
  const prettier = await import('prettier/standalone')
  if (lang === 'html') {
    const htmlPlugin = await import('prettier/plugins/html')
    return prettier.format(source, {
      parser: 'html',
      plugins: [htmlPlugin.default || htmlPlugin],
      printWidth: 90,
      tabWidth: 2,
    })
  }
  if (lang === 'css') {
    const cssPlugin = await import('prettier/plugins/postcss')
    return prettier.format(source, {
      parser: 'css',
      plugins: [cssPlugin.default || cssPlugin],
      printWidth: 90,
      tabWidth: 2,
    })
  }
  const [babelPlugin, estreePlugin] = await Promise.all([
    import('prettier/plugins/babel'),
    import('prettier/plugins/estree'),
  ])
  return prettier.format(source, {
    parser: 'babel',
    plugins: [babelPlugin.default || babelPlugin, estreePlugin.default || estreePlugin],
    printWidth: 90,
    tabWidth: 2,
    semi: true,
    singleQuote: true,
  })
}
