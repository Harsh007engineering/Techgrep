import globals from 'globals'
const rules = {
  'no-undef': 'error',
  'no-redeclare': 'error',
  'no-unreachable': 'error',
  'no-unsafe-finally': 'error',
  'no-dupe-keys': 'error',
  'no-constant-binary-expression': 'error',
  'no-duplicate-imports': 'error',
  'no-async-promise-executor': 'error',
  'no-unexpected-multiline': 'error',
}
export default [
  {
    files: ['*.mjs'],
    languageOptions: { globals: globals.node },
    rules: { ...rules, 'no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },
  {
    files: ['*.jsx'],
    languageOptions: { globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
    rules,
  },
]
