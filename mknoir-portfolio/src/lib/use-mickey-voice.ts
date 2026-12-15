'use client'

import { useEffect, useRef, useState } from 'react'
import { useConversation } from '@elevenlabs/react'

const AGENT_ID = 'agent_2801kjbnafwqe0jaajfhk6hv87h4'
type ConnectionPhase = 'idle' | 'permission' | 'connecting' | 'closing'

function getConnectionError(error: unknown): string {
  if (error instanceof Error) {
    if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
      return 'Microphone access is blocked. Allow it in your browser’s site settings, then try again.'
    }
    if (error.name === 'NotFoundError') {
      return 'No microphone was found. Connect a microphone, then try again.'
    }
    if (error.name === 'NotReadableError') {
      return 'Your microphone is unavailable. Check whether another app is using it, then try again.'
    }
    if (error.message === 'microphone-unavailable') {
      return 'Voice chat needs a browser with microphone support and a secure connection.'
    }
  }
  return 'AI Mickey couldn’t connect. Check your connection and try again.'
}

export function useMickeyVoice() {
  const [phase, setPhase] = useState<ConnectionPhase>('idle')
  const [error, setError] = useState<string | null>(null)
  const [needsReload, setNeedsReload] = useState(false)
  const [notice, setNotice] = useState('Ready when you are.')
  const mountedRef = useRef(false)
  const attemptRef = useRef(0)
  const startingRef = useRef(false)
  const closingRef = useRef(false)
  const conversation = useConversation()
  const conversationRef = useRef(conversation)
  conversationRef.current = conversation

  const { status, isSpeaking } = conversation
  const connected = status === 'connected'
  const pending = phase === 'permission' || phase === 'connecting' || status === 'connecting'
  const closing = phase === 'closing' || status === 'disconnecting'

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      attemptRef.current += 1
      // The SDK also cancels sessions that are still connecting.
      void conversationRef.current.endSession().catch(() => {})
    }
  }, [])

  async function startConversation() {
    if (startingRef.current || closingRef.current || connected || pending || closing || needsReload) return

    const attempt = ++attemptRef.current
    const isCurrent = () => mountedRef.current && attempt === attemptRef.current
    startingRef.current = true
    setError(null)
    setNotice('')
    setPhase('permission')

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('microphone-unavailable')
      }

      // Release the permission-check stream before the SDK opens its own.
      // Even a cancelled request must stop any microphone stream it returns.
      const permissionStream = await navigator.mediaDevices.getUserMedia({ audio: true })
      permissionStream.getTracks().forEach((track) => track.stop())
      if (!isCurrent()) return

      setPhase('connecting')
      await conversationRef.current.startSession({
        agentId: AGENT_ID,
        connectionType: 'webrtc',
        onDisconnect: () => {
          if (isCurrent()) setNotice('Conversation ended. Thanks for stopping by.')
        },
        onError: () => {
          if (!isCurrent()) return
          setError('The voice connection was interrupted. Please try again.')
          void conversationRef.current.endSession().catch(() => {})
        },
      })

    } catch (connectionError) {
      if (isCurrent()) {
        setError(getConnectionError(connectionError))
        await conversationRef.current.endSession().catch(() => {})
      }
    } finally {
      if (isCurrent()) {
        startingRef.current = false
        setPhase('idle')
      }
    }
  }

  async function stopConversation() {
    if (closingRef.current) return

    // A late permission response must never start a cancelled conversation.
    attemptRef.current += 1
    startingRef.current = false
    closingRef.current = true
    const wasPending = pending
    setPhase('closing')

    try {
      await conversationRef.current.endSession()
      if (mountedRef.current) {
        setNotice(wasPending ? 'Connection cancelled. Ready when you are.' : 'Conversation ended. Thanks for stopping by.')
      }
    } catch {
      if (mountedRef.current) {
        setError('The connection could not close cleanly. Refresh this page before starting again.')
        setNeedsReload(true)
      }
    } finally {
      closingRef.current = false
      if (mountedRef.current) setPhase('idle')
    }
  }

  const statusText = closing
    ? 'Ending the conversation…'
    : phase === 'permission'
      ? 'Allow microphone access in your browser to continue.'
      : pending
        ? 'Connecting to AI Mickey…'
        : connected
          ? isSpeaking
            ? 'AI Mickey is speaking.'
            : 'Listening. Go ahead.'
          : error
            ? 'Let’s try that again.'
            : notice

  return { connected, pending, closing, statusText, error, needsReload, startConversation, stopConversation }
}
