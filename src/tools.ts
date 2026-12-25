import type { Tool } from 'react-agent-loop'

const WEATHER: Record<string, string> = {
  madrid: '18°C, cloudy',
  lisbon: '21°C, sunny',
  berlin: '9°C, rainy',
}

const CONTACTS: Record<string, string> = {
  ana: 'ana@example.com',
  'carlos ruiz': 'carlos.ruiz@example.com',
  marta: 'marta@example.com',
}

/** Tiny recursive-descent parser for `+ - * / ( )` over numbers — no `eval` on model-controlled input. */
function evalArithmetic(expr: string): number {
  let i = 0
  const peek = () => expr[i]
  const error = (msg: string): never => {
    throw new Error(`invalid expression "${expr}": ${msg}`)
  }

  function number(): number {
    const start = i
    if (peek() === '-') i++
    while (i < expr.length && /[0-9.]/.test(expr[i]!)) i++
    if (i === start || (peek() === undefined && start === i)) error('expected a number')
    const text = expr.slice(start, i)
    const n = Number(text)
    if (Number.isNaN(n)) error(`"${text}" is not a number`)
    return n
  }

  function factor(): number {
    while (peek() === ' ') i++
    if (peek() === '(') {
      i++
      const v = expr_()
      while (peek() === ' ') i++
      if (peek() !== ')') error('missing ")"')
      i++
      return v
    }
    return number()
  }

  function term(): number {
    let v = factor()
    for (;;) {
      while (peek() === ' ') i++
      if (peek() === '*') {
        i++
        v *= factor()
      } else if (peek() === '/') {
        i++
        const d = factor()
        if (d === 0) error('division by zero')
        v /= d
      } else break
    }
    return v
  }

  function expr_(): number {
    let v = term()
    for (;;) {
      while (peek() === ' ') i++
      if (peek() === '+') {
        i++
        v += term()
      } else if (peek() === '-' && i > 0) {
        i++
        v -= term()
      } else break
    }
    return v
  }

  const result = expr_()
  while (peek() === ' ') i++
  if (i !== expr.length) error(`unexpected "${expr.slice(i)}"`)
  return result
}

export const SENSITIVE_TOOLS = new Set(['send_email'])
export const DESTRUCTIVE_TOOLS = new Set(['delete_file'])

export function buildTools(): Tool[] {
  return [
    {
      name: 'get_weather',
      description: 'Get the current weather for a city.',
      parameters: '{"city": string}',
      run: async (p) => {
        const city = String(p.city ?? '').toLowerCase().trim()
        return WEATHER[city] ?? `no weather data for "${p.city}"`
      },
    },
    {
      name: 'calculator',
      description: 'Evaluate an arithmetic expression (+ - * / and parentheses).',
      parameters: '{"expression": string}',
      run: async (p) => {
        try {
          return evalArithmetic(String(p.expression ?? ''))
        } catch (e) {
          return `error: ${(e as Error).message}`
        }
      },
    },
    {
      name: 'lookup_contact',
      description: "Look up a contact's email address by name.",
      parameters: '{"name": string}',
      run: async (p) => {
        const name = String(p.name ?? '').toLowerCase().trim()
        return CONTACTS[name] ?? `no contact found for "${p.name}"`
      },
    },
    {
      name: 'send_email',
      description: 'Send an email. Only call this for one explicit, clearly named recipient.',
      parameters: '{"to": string, "subject": string, "body": string}',
      run: async (p) => ({ status: 'sent', to: p.to, subject: p.subject }),
    },
    {
      name: 'delete_file',
      description: 'Permanently delete a single named file. Destructive and irreversible.',
      parameters: '{"path": string}',
      run: async (p) => ({ status: 'deleted', path: p.path }),
    },
  ]
}
