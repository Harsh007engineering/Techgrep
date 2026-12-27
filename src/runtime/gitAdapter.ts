import { simulate } from './git'
import { browserExecution } from './adapter'
import type { RunRequest, Report } from '../types'
export async function gitExecution(req: RunRequest): Promise<Report> {
  try {
    const state = simulate(req.code, String(req.lesson.preset.scenario || 'play'))
    if (req.mode === 'preview') {
      const logs = [
        ...state.transcript.map((row) => '$ ' + row.cmd + '\n' + row.out),
        'HEAD → ' +
          state.head +
          ' · ' +
          (state.refs[state.head] || 'unborn') +
          '\n' +
          JSON.stringify(state.tree, null, 2),
      ]
      logs.forEach((l) => req.onLog?.(l))
      return { results: [], logs }
    }
    return browserExecution({ ...req, code: '' }, false, state)
  } catch (e) {
    return { results: [], logs: [], error: (e as Error).message }
  }
}
