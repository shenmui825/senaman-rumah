// Writes every line the coach can say to docs/suara/, the way the treadmill app's voice was made: text to
// paste into the ElevenLabs website (model Eleven Multilingual v2), a pause tag between lines, one MP3 per
// part. lines.json says which clip is which, in the same order; the app cuts clips out at the pauses.
// Run: node scripts/voice-lines.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const OUT = 'docs/suara'
/** The website limits one go to 2,500 characters on the free plan, pause tags included. */
const MAX_CHARS = 2400
const PAUSE = ' <break time="1.2s" />\n'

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

const parts = [[]]
let size = 0
for (const line of [...short, ...tips]) {
  const length = line.say.length + 1 + PAUSE.length
  if (size + length > MAX_CHARS) {
    parts.push([])
    size = 0
  }
  parts.at(-1).push(line)
  size += length
}

mkdirSync(OUT, { recursive: true })
parts.forEach((lines, i) => {
  const text = lines.map(({ say }) => `${say}.`).join(PAUSE)
  if (text.length > MAX_CHARS) throw new Error(`Part ${i + 1} is too long: ${text.length}`)
  writeFileSync(`${OUT}/bahagian-${i + 1}.txt`, text + '\n')
  console.log(`bahagian-${i + 1}.txt: ${lines.length} lines, ${text.length} characters`)
})
writeFileSync(`${OUT}/lines.json`, JSON.stringify(parts.map((p) => p.map(({ key }) => key)), null, 2) + '\n')
