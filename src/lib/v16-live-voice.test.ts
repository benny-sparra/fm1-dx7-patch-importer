import { describe, expect, it, vi } from 'vitest'

import { unpackDx7Voice } from '@/lib/dx7'
import { makeV16LiveEffectsReadRequest } from '@/lib/v16-live-effects'
import {
  makeV16LiveVoiceReadRequest,
  parseV16LiveVoiceReply,
  readV16LiveVoice,
  V16LiveVoiceReadError,
} from '@/lib/v16-live-voice'
import { frame, liveEffectsReply } from '@/test/v16-live-effects-replies'
import { editBuffer, liveVoiceReply, voiceRequestPrefix } from '@/test/v16-live-voice-replies'
import { makeSettingsBlockReply } from '@/test/v16-settings-replies'

// The approved request (AGENTS.md, 2026-11-29), worked out with a separate packer.
const REQUEST = [
  0xf0, 0x00, 0x32, 0x0d, 0x41, 0x00, 0x00, 0x40, 0x02, 0x00, 0x00, 0x00, 0x00, 0x40, 0x13, 0x00,
  0x00, 0x5e, 0x00, 0xf7,
]

function makeLink() {
  const listeners = new Set<(message: Uint8Array | readonly number[]) => void>()
  const send = vi.fn<(message: Uint8Array) => void>()
  return {
    hear: (message: Uint8Array) => listeners.forEach((listener) => listener(message)),
    link: {
      listen: (hear: (message: Uint8Array | readonly number[]) => void) => {
        listeners.add(hear)
        return () => listeners.delete(hear)
      },
      send,
    },
    listeners,
    send,
  }
}

describe('the voice read request', () => {
  it('is the one fixed command 0x23 on object 5 at offset 0 for 156 bytes', () => {
    expect(Array.from(makeV16LiveVoiceReadRequest())).toEqual(REQUEST)
    expect(makeV16LiveVoiceReadRequest()).toEqual(frame(voiceRequestPrefix))
  })
})

describe('parseV16LiveVoiceReply', () => {
  it.each([
    ['echoed', liveVoiceReply],
    ['bare', frame([...editBuffer, 63])],
  ])(
    'reads an %s reply as the edit buffer, its operator enable, and a library voice',
    (_, reply) => {
      const answer = parseV16LiveVoiceReply(reply)
      expect(answer?.type).toBe('reading')
      if (answer?.type !== 'reading') return
      expect(Array.from(answer.reading.editBuffer)).toEqual(editBuffer)
      expect(answer.reading.operatorEnable).toBe(63)
      expect(answer.reading.voice.name).toBe('TEST VOICE')
      expect(Array.from(unpackDx7Voice(answer.reading.voice))).toEqual(editBuffer)
    },
  )

  it('ignores the effects read’s reply, the settings block’s, and other messages', () => {
    expect(parseV16LiveVoiceReply(liveEffectsReply)).toBeNull()
    expect(parseV16LiveVoiceReply(makeSettingsBlockReply(Array(176).fill(0)))).toBeNull()
    expect(parseV16LiveVoiceReply([0xf0, 0x7e, 0xf7])).toBeNull()
    expect(parseV16LiveVoiceReply(frame([...editBuffer, 63], 0x22))).toBeNull()
  })

  it('refuses a parameter above its DX7 limit rather than clamping it', () => {
    const algorithmTooHigh = editBuffer.with(134, 32)
    expect(parseV16LiveVoiceReply(frame([...voiceRequestPrefix, ...algorithmTooHigh, 63]))).toEqual(
      { problem: 'range', type: 'invalid' },
    )
    expect(parseV16LiveVoiceReply(frame([...voiceRequestPrefix, ...editBuffer, 64]))).toEqual({
      problem: 'range',
      type: 'invalid',
    })
  })

  it('refuses a bad checksum and a reply that echoes this read at the wrong length', () => {
    const reply = Array.from(liveVoiceReply)
    const tampered = frame([...voiceRequestPrefix, ...editBuffer, 63])
    tampered[tampered.length - 3] ^= 0x01
    expect(parseV16LiveVoiceReply(tampered)?.type).toBe('invalid')
    expect(parseV16LiveVoiceReply(frame([...voiceRequestPrefix, ...editBuffer]))).toEqual({
      problem: 'length',
      type: 'invalid',
    })
    expect(reply).toHaveLength(198)
  })
})

describe('readV16LiveVoice', () => {
  it('sends the read once and resolves with the reply, then stops listening', async () => {
    const { hear, link, listeners, send } = makeLink()
    const reading = readV16LiveVoice(link)
    await Promise.resolve()
    expect(send).toHaveBeenCalledOnce()
    expect(send).toHaveBeenCalledWith(makeV16LiveVoiceReadRequest())
    expect(send).not.toHaveBeenCalledWith(makeV16LiveEffectsReadRequest())

    hear(liveVoiceReply)

    await expect(reading).resolves.toMatchObject({ operatorEnable: 63 })
    expect(listeners.size).toBe(0)
  })

  it('rejects without asking again when no reply comes', async () => {
    vi.useFakeTimers()
    try {
      const { link, send } = makeLink()
      const reading = readV16LiveVoice(link, { timeoutMs: 100 })
      const outcome = reading.catch((error: unknown) => error)
      await vi.advanceTimersByTimeAsync(100)
      expect(await outcome).toMatchObject({ problem: 'no-reply' })
      expect(send).toHaveBeenCalledOnce()
    } finally {
      vi.useRealTimers()
    }
  })

  it('rejects at once on an unusable reply', async () => {
    const { hear, link } = makeLink()
    const reading = readV16LiveVoice(link)
    hear(frame([...voiceRequestPrefix, ...editBuffer, 64]))
    await expect(reading).rejects.toBeInstanceOf(V16LiveVoiceReadError)
    await expect(reading).rejects.toMatchObject({ problem: 'unusable' })
  })

  it('sends nothing when already cancelled, and stops listening when cancelled later', async () => {
    const aborted = new AbortController()
    aborted.abort()
    const first = makeLink()
    await expect(readV16LiveVoice(first.link, { signal: aborted.signal })).rejects.toMatchObject({
      problem: 'cancelled',
    })
    expect(first.send).not.toHaveBeenCalled()

    const later = new AbortController()
    const second = makeLink()
    const reading = readV16LiveVoice(second.link, { signal: later.signal })
    later.abort()
    await expect(reading).rejects.toMatchObject({ problem: 'cancelled' })
    expect(second.listeners.size).toBe(0)
  })
})
