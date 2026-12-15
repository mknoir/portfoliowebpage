'use client'

import { Mic, PhoneOff, X } from 'lucide-react'
import DnaLoader from '@/components/Dnaloader'
import { useMickeyVoice } from '@/lib/use-mickey-voice'
import '@/styles/voice-controls.css'

export const VOICE_INTRO = 'Ask about my work, research, or what I’m building next. This is AI Mickey, with a synthetic version of my voice.'

export function VoiceControls() {
  const { connected, pending, closing, statusText, error, needsReload, startConversation, stopConversation } = useMickeyVoice()

  return (
    <div className="voice-controls">
      <div className="voice-waveform" aria-hidden="true" data-active={connected}>
        {pending || closing ? <DnaLoader active /> : Array.from({ length: 50 }, (_, i) => (
          <i key={i} style={{ height: `${3 + Math.abs(Math.sin(i * 0.18)) * 6}px` }} />
        ))}
      </div>
      <p role="status" aria-live="polite" aria-atomic="true">{statusText}</p>
      {error && <p role="alert">{error}</p>}
      {needsReload ? (
        <button type="button" onClick={() => window.location.reload()}>Refresh to reconnect</button>
      ) : connected || pending || closing ? (
        <button type="button" onClick={stopConversation} disabled={closing}>
          {pending ? <X size={16} aria-hidden="true" /> : <PhoneOff size={16} aria-hidden="true" />}
          {closing ? 'Ending…' : pending ? 'Cancel connection' : 'End Conversation'}
        </button>
      ) : (
        <button type="button" className="voice-start" onClick={startConversation} aria-describedby="voice-disclosure">
          <Mic size={16} aria-hidden="true" />{error ? 'Try again' : 'Start Conversation'}
        </button>
      )}
      <p id="voice-disclosure">Microphone required · Powered by ElevenLabs<br />You’re talking to AI. Its answers can be imperfect.</p>
    </div>
  )
}
