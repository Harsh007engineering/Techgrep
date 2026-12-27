import type { Check, Lesson } from '../../src/types'
export function check(name: string, expr: string, width?: number): Check {
  return { name, run: 'return (' + expr + ')', width }
}
export function scenario(name: string, run: string, width?: number): Check {
  return { name, run, width }
}
type Inputs = Omit<Lesson, 'preset' | 'file' | 'solution'> & {
  preset?: Lesson['preset']
  file?: string
  solution: string | [string, string][]
}
const extensions: Record<string, string> = {
  html: 'index.html',
  css: 'styles.css',
  tailwind: 'index.html',
  js: 'index.js',
  dom: 'app.js',
  react: 'App.jsx',
  node: 'index.mjs',
  express: 'api.js',
  auth: 'session.js',
  mern: 'App.jsx',
  mongo: 'query.js',
  git: 'terminal.sh',
  yaml: 'checks.yml',
  docker: 'docker-compose.yml',
}
export function lesson(input: Inputs): Lesson {
  const solution =
    typeof input.solution === 'string'
      ? input.solution
      : input.solution.reduce((s, [from, to]) => {
          if (!s.includes(from)) throw Error('Day ' + input.day + ' has no ' + from)
          return s.replaceAll(from, () => to)
        }, input.starter)
  return { ...input, file: input.file || extensions[input.runner], solution, preset: input.preset || {} }
}
