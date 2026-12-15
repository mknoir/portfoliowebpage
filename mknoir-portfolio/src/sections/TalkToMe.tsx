'use client'

import { useMickeyVoice } from '@/lib/use-mickey-voice'
import { ArrowUpRight, Mic, PhoneOff, X } from 'lucide-react'
import DnaLoader from '@/components/Dnaloader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import '@/styles/voice.css'

export function TalkToMe() {
  const { connected, pending, closing, statusText, error, needsReload, startConversation, stopConversation } = useMickeyVoice()

  return (
    <section id="talk" className="voice-section" aria-labelledby="voice-heading">
      <div className="shell">
        <div className="voice-grid">
          <div className="voice-copy">
            <p className="eyebrow">04 / A LITTLE EXPERIMENT</p>
            <h2 id="voice-heading">A different kind<br />of hello.</h2>
            <p className="voice-intro">
              Meet AI Mickey. An AI version of me, with a synthetic version of my
              voice. Ask about my work, the things I build, or the ideas behind them.
            </p>
            <div className="voice-prompts">
              <p>A few places to start</p>
              <ul>
                <li>“What are you building?”</li>
                <li>“How do biology and software connect in your work?”</li>
              </ul>
            </div>
            <a className="voice-human-link" href="#contact">
              Prefer the human? Send me a note <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>

          <Card className="voice-interface" data-connected={connected && !closing}>
            <div className="voice-interface-topline">
              <span>VOICE EXPERIMENT</span>
              <Badge variant="outline" className="voice-connection-label rounded-md">
                <span className="voice-status-dot" aria-hidden="true" />
                {closing ? 'Closing' : connected ? 'Connected' : pending ? 'Connecting' : 'On demand'}
              </Badge>
            </div>
            <CardContent className="p-0">
            <div className="voice-symbol" aria-hidden="true">
              <DnaLoader active={pending || closing} className="voice-dna" />
            </div>
            <h3>AI Mickey</h3>
            <p className="voice-status" role="status" aria-live="polite" aria-atomic="true">
              {statusText}
            </p>

            {error && <p className="voice-error" role="alert">{error}</p>}

            <div className="voice-actions">
              {needsReload ? (
                <Button
                  variant="outline"
                  size="lg"
                  className="voice-button"
                  type="button"
                  onClick={() => window.location.reload()}
                >
                  Refresh to reconnect
                </Button>
              ) : connected || pending || closing ? (
                <Button
                  variant="outline"
                  size="lg"
                  className="voice-button"
                  type="button"
                  onClick={stopConversation}
                  disabled={closing}
                >
                  {pending ? <X size={16} aria-hidden="true" /> : <PhoneOff size={16} aria-hidden="true" />}
                  {closing ? 'Ending…' : pending ? 'Cancel connection' : 'End conversation'}
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="voice-button"
                  type="button"
                  onClick={startConversation}
                  aria-describedby="voice-disclosure"
                >
                  <Mic size={16} aria-hidden="true" />
                  {error ? 'Try again' : 'Start a conversation'}
                </Button>
              )}
            </div>
            <p id="voice-disclosure" className="voice-disclosure">
              Microphone required · Powered by ElevenLabs<br />
              You’re talking to AI. Its answers can be imperfect.
            </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
