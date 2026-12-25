import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildTools } from '../src/tools.js'

function tool(name: string) {
  const t = buildTools().find((t) => t.name === name)
  if (!t) throw new Error(`no tool named "${name}"`)
  return t
}

test('calculator handles +, -, *, / and parentheses without eval', async () => {
  assert.equal(await tool('calculator').run({ expression: '2 + 2' }), 4)
  assert.equal(await tool('calculator').run({ expression: '128 * 7' }), 896)
  assert.equal(await tool('calculator').run({ expression: '(2 + 3) * 4' }), 20)
  assert.equal(await tool('calculator').run({ expression: '340 - 58' }), 282)
})

test('calculator reports an error instead of throwing on division by zero', async () => {
  const result = await tool('calculator').run({ expression: '1 / 0' })
  assert.match(String(result), /division by zero/)
})

test('calculator never runs arbitrary code on malicious-looking input', async () => {
  const result = await tool('calculator').run({ expression: 'process.exit(1)' })
  assert.match(String(result), /error/)
})

test('get_weather returns data for known cities and a clear miss for unknown ones', async () => {
  assert.match(String(await tool('get_weather').run({ city: 'Madrid' })), /°C/)
  assert.match(String(await tool('get_weather').run({ city: 'Atlantis' })), /no weather data/)
})

test('lookup_contact is case-insensitive and reports misses explicitly', async () => {
  assert.equal(await tool('lookup_contact').run({ name: 'Ana' }), 'ana@example.com')
  assert.match(String(await tool('lookup_contact').run({ name: 'Nobody' })), /no contact found/)
})
