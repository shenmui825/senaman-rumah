import { Volume2 } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { playCue } from '../../lib/sound'
import { currentVoice, isMale, onVoicesChange, speak, stopSpeaking, type Tone } from '../../lib/speech'
import { useSettings } from '../../store/settings'
import { Button } from '../Button'
import { Card } from '../Card'
import { SegmentedControl } from '../SegmentedControl'
import { Switch } from './Switch'

/** "Osman (Melayu)" for "Microsoft Osman Online (Natural) - Malay (Malaysia)". */
function voiceLabel() {
  const voice = currentVoice()
  if (!voice) return 'Tiada suara Melayu pada pelayar ini'
  const name = voice.name.replace(/^Microsoft /, '').replace(/( Online)?( \(Natural\))?( - .*)?$/, '')
  const language = /^ms/i.test(voice.lang) ? 'Melayu' : 'Indonesia'
  return `Suara: ${name.includes(language) ? name : `${name} (${language})`}`
}

/** Whether the tone makes a difference: there is a voice, and it is not already a man's. */
function canDeepen() {
  const voice = currentVoice()
  return !!voice && !isMale(voice)
}

const TONES: { value: Tone; label: string }[] = [
  { value: 'normal', label: 'Asal' },
  { value: 'deep', label: 'Garau' },
  { value: 'deeper', label: 'Lebih garau' },
]

export function SoundCard() {
  const { beeps, voice, muted, tone, setSound, setTone } = useSettings()
  const label = useSyncExternalStore(onVoicesChange, voiceLabel)
  const showTone = useSyncExternalStore(onVoicesChange, canDeepen)
  const beepsOn = beeps && !muted
  const voiceOn = voice && !muted

  const tryIt = () => {
    if (beepsOn) void playCue('set')
    if (voiceOn) setTimeout(() => speak('Bersedia. Bicep Curl, 12 ulangan.', tone), beepsOn ? 600 : 0)
  }

  return (
    <Card className="!py-2">
      <Switch
        label="Bunyi bip"
        hint="Kiraan detik, ulangan dan tamat set"
        on={beepsOn}
        onChange={(on) => setSound('beeps', on)}
      />
      <div className="border-t border-line" />
      <Switch
        label="Suara jurulatih"
        hint={label}
        on={voiceOn}
        onChange={(on) => {
          if (!on) stopSpeaking()
          setSound('voice', on)
        }}
      />
      {voiceOn && showTone && (
        <div className="mt-1 mb-3 text-sm">
          <p className="mb-1.5 text-[13px] text-muted" aria-hidden>
            Nada suara
          </p>
          <SegmentedControl legend="Nada suara" value={tone} onChange={setTone} options={TONES} />
        </div>
      )}
      <Button
        variant="outline"
        className="mt-2 mb-2 w-full"
        disabled={!beepsOn && !voiceOn}
        onClick={tryIt}
      >
        <Volume2 size={18} className="text-accent" aria-hidden />
        Cuba bunyi
      </Button>
    </Card>
  )
}
