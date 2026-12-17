import { Volume2 } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { playCue } from '../../lib/sound'
import { currentVoice, onVoicesChange, speak, stopSpeaking } from '../../lib/speech'
import { useSettings } from '../../store/settings'
import { Button } from '../Button'
import { Card } from '../Card'
import { Switch } from './Switch'

/** "Osman (Melayu)" for "Microsoft Osman Online (Natural) - Malay (Malaysia)". */
function voiceLabel() {
  const voice = currentVoice()
  if (!voice) return 'Tiada suara Melayu pada pelayar ini'
  const name = voice.name.replace(/^Microsoft /, '').replace(/( Online)?( \(Natural\))?( - .*)?$/, '')
  const language = /^ms/i.test(voice.lang) ? 'Melayu' : 'Indonesia'
  return `Suara: ${name.includes(language) ? name : `${name} (${language})`}`
}

export function SoundCard() {
  const { beeps, voice, muted, setSound } = useSettings()
  const label = useSyncExternalStore(onVoicesChange, voiceLabel)
  const beepsOn = beeps && !muted
  const voiceOn = voice && !muted

  const tryIt = () => {
    if (beepsOn) void playCue('set')
    if (voiceOn) setTimeout(() => speak('Bersedia. Bicep Curl, 12 ulangan.'), beepsOn ? 600 : 0)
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
