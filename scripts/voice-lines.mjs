// Writes every line the coach can say to docs/suara/, for recording: text files to read out or paste
// into a text-to-speech site, and lines.json, which says which clip is which, in the same order.
// Run: node scripts/voice-lines.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const OUT = 'docs/suara'
/** Text-to-speech sites limit one go to about 2,500 characters. */
const MAX_CHARS = 2000

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { EXERCISES } = await vite.ssrLoadModule('/src/data/exercises.ts')
const { LEVELS, LEVEL_SETTINGS, scaleAmount, speakAmount } =
  await vite.ssrLoadModule('/src/lib/session.ts')
await vite.close()

const ONES = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'lapan', 'sembilan']
/** 1 to 99 in words, as voices may read digits in another language. */
function words(n) {
  if (n < 10) return ONES[n]
  if (n === 10) return 'sepuluh'
  if (n === 11) return 'sebelas'
  if (n < 20) return `${ONES[n - 10]} belas`
  return `${ONES[Math.floor(n / 10)]} puluh ${ONES[n % 10]}`.trim()
}

const amounts = new Set(
  EXERCISES.flatMap((e) => LEVELS.map((l) => speakAmount(scaleAmount(e, LEVEL_SETTINGS[l].scale)))),
)
const spell = (text) => text.replace(/\d+/g, (n) => words(Number(n)))
const capital = (text) => text[0].toUpperCase() + text.slice(1)

/** `key` is the text as the app has it; `say` is how to read it. */
const short = [
  ...['Bersedia', 'Mula', 'Rehat. Seterusnya', 'Tukar sisi'].map((key) => ({
    key,
    say: key.replace('. S', ', s'), // one sentence, as clips are cut at the long pauses
  })),
  ...[...amounts]
    .sort((a, b) => parseInt(a) - parseInt(b) || a.length - b.length)
    .map((key) => ({ key, say: capital(spell(key)) })),
  ...EXERCISES.map(({ name }) => ({ key: name, say: name })),
]
const tips = [...new Set(EXERCISES.flatMap((e) => e.tips))].map((key) => ({ key, say: spell(key) }))

const parts = [short, []]
let size = 0
for (const tip of tips) {
  if (size + tip.say.length + 3 > MAX_CHARS * 0.75) {
    parts.push([])
    size = 0
  }
  parts.at(-1).push(tip)
  size += tip.say.length + 3
}

mkdirSync(OUT, { recursive: true })
parts.forEach((lines, i) => {
  const text = lines.map(({ say }) => `${say}.`).join('\n\n')
  if (text.length > MAX_CHARS) throw new Error(`Part ${i + 1} is too long: ${text.length}`)
  writeFileSync(`${OUT}/bahagian-${i + 1}.txt`, text + '\n')
  console.log(`bahagian-${i + 1}.txt: ${lines.length} lines, ${text.length} characters`)
})
writeFileSync(`${OUT}/lines.json`, JSON.stringify(parts.map((p) => p.map(({ key }) => key)), null, 2) + '\n')
