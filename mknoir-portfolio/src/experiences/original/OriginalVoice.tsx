import { VoiceControls, VOICE_INTRO } from '@/components/VoiceControls'

export function OriginalVoice() {
  return (
    <section id="talk" className="original-voice py-24 px-6" aria-labelledby="original-voice-title">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="original-voice-title" className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">Talk to Me</h2>
        <p className="mx-auto mb-10 max-w-xl text-muted-foreground">{VOICE_INTRO}</p>
        <VoiceControls />
      </div>
    </section>
  )
}
