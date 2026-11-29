import { packDx7Voice, type Dx7Voice } from '@/lib/dx7'
import { unpackSevenBitStream } from '@/lib/fm1-firmware'
import { FM1_VOICE_PARAMETER_COUNT, fm1VoiceParameterMaximums } from '@/lib/fm1-parameters'
import { checksumOf, makeUpdaterFrame, type V16SettingsLink } from '@/lib/v16-settings-block'

/**
 * The read of the selected Voice's edit buffer on stock V16 that the owner approved on 2026-11-29
 * (AGENTS.md, "MIDI"): command `0x23` on object 5, offset 0, 156 bytes. Object 5's low offsets
 * answer from the live edit state (`FUN_0200c970`) and change nothing. This module builds that one
 * request, with nothing in it to choose another object, offset, length, or command, and parses its
 * reply. It sends nothing: the caller sends, on an explicit action.
 *
 * The 156 bytes are the DX7 edit buffer in VCED order (155 bytes, the name at 145) and an
 * operator-enable byte. **Likely**: fm1-emu running `FM-1_016` returned a dump's voice byte for byte
 * and an unsaved parameter change on the next read (docs/v16-voice-readback-validation.md). The
 * hardware run in that document comes before anything in production depends on it.
 */
const readCommand = 0x23
const liveObject = 5
const voiceOffset = 0
const operatorEnableIndex = FM1_VOICE_PARAMETER_COUNT
const liveVoiceLength = FM1_VOICE_PARAMETER_COUNT + 1
const allOperatorsOn = 0x3f

/** The object, offset, and length the request carries, which the reply echoes before its data. */
const requestPrefix = Uint8Array.of(liveObject, voiceOffset, 0, 0, 0, liveVoiceLength, 0, 0)

/** The reply is 198 bytes on the wire; anything much larger is no reply to this read. */
const maximumReplyBytes = 220

/** `F0 00 32 …`: asks for the selected Voice's edit buffer. It changes nothing on the FM1. */
export function makeV16LiveVoiceReadRequest() {
  return makeUpdaterFrame(readCommand, requestPrefix)
}

/** What a read of the selected Voice returned, every byte as the FM1 sent it. */
export type V16LiveVoice = {
  /** The 155-byte DX7 edit buffer, unsaved edits included. */
  readonly editBuffer: Uint8Array
  /** Byte 155: bit `n` set while operator `6 − n` is on, as a DX7 keeps it. */
  readonly operatorEnable: number
  /** The reply message, for the MIDI log and fixtures. */
  readonly reply: Uint8Array
  /** The edit buffer packed as a library voice. */
  readonly voice: Dx7Voice
}

type LiveVoiceProblem = 'checksum' | 'length' | 'range' | 'seven-bit'

export type V16LiveVoiceAnswer =
  { problem: LiveVoiceProblem; type: 'invalid' } | { reading: V16LiveVoice; type: 'reading' }

/**
 * What a message says about a read of the selected Voice: null when it is not a reply to one, the
 * reading when it holds one, and otherwise why it is not usable. A reply is the 156 data bytes
 * alone or the request's eight bytes before them. Nothing is clamped: a parameter above its DX7
 * limit, or an operator-enable byte above six bits, makes the reply unusable.
 */
export function parseV16LiveVoiceReply(
  message: Uint8Array | readonly number[],
): V16LiveVoiceAnswer | null {
  const data = Uint8Array.from(message)
  if (data.length < 3 || data.length > maximumReplyBytes) return null
  if (data[0] !== 0xf0 || data[data.length - 1] !== 0xf7) return null
  const inner = data.subarray(1, -1)
  if (inner[0] !== 0x00 || inner[1] !== 0x32) return null
  const invalid = (problem: LiveVoiceProblem): V16LiveVoiceAnswer => ({ problem, type: 'invalid' })
  if (inner.some((byte) => byte > 0x7f)) return invalid('seven-bit')
  const frame = unpackSevenBitStream(inner)
  if (frame[0] !== 0x00 || frame[1] !== 0x59 || frame[2] !== readCommand) return null
  const length = frame[3] | (frame[4] << 8) | (frame[5] << 16)
  const payload = frame.slice(6, 6 + length)
  const echoed = requestPrefix.every((byte, index) => payload[index] === byte)
  // Without an echo only the exact length is this read's: another read's reply is somebody else's.
  if (
    length !== liveVoiceLength &&
    !(echoed && length === requestPrefix.length + liveVoiceLength)
  ) {
    return echoed ? invalid('length') : null
  }
  if (frame.length < 6 + length + 1 || payload.length !== length) return invalid('length')
  if (frame[6 + length] !== checksumOf(payload)) return invalid('checksum')
  const body = length === liveVoiceLength ? payload : payload.slice(requestPrefix.length)
  const editBuffer = Uint8Array.from(body.slice(0, FM1_VOICE_PARAMETER_COUNT))
  const operatorEnable = body[operatorEnableIndex]
  if (
    editBuffer.some((value, index) => value > fm1VoiceParameterMaximums[index]) ||
    operatorEnable > allOperatorsOn
  ) {
    return invalid('range')
  }
  return {
    reading: { editBuffer, operatorEnable, reply: data, voice: packDx7Voice(editBuffer) },
    type: 'reading',
  }
}

type LiveVoiceReadProblem = 'cancelled' | 'no-reply' | 'send-failed' | 'unusable'

/** A read of the selected Voice that did not finish, with a code the UI can explain. */
export class V16LiveVoiceReadError extends Error {
  readonly problem: LiveVoiceReadProblem

  constructor(problem: LiveVoiceReadProblem, message: string) {
    super(message)
    this.name = 'V16LiveVoiceReadError'
    this.problem = problem
  }
}

/**
 * Sends the read once and resolves with the first reply that is this read's. It never asks again:
 * no reply within `timeoutMs` rejects as `no-reply`, and an unusable reply rejects at once. The
 * listener is gone when it settles, so a late or duplicate reply is ignored. Aborting `signal`, as
 * the caller does when a port changes, stops listening and rejects as cancelled, before anything is
 * sent if it is already aborted. The caller starts another read only after this has settled.
 */
export function readV16LiveVoice(
  link: V16SettingsLink,
  { signal, timeoutMs = 1500 }: { signal?: AbortSignal; timeoutMs?: number } = {},
) {
  return new Promise<V16LiveVoice>((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let settled = false
    let stopListening = () => {}

    const finish = (outcome: () => void) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      stopListening()
      signal?.removeEventListener('abort', cancel)
      outcome()
    }
    const fail = (problem: LiveVoiceReadProblem, message: string) =>
      finish(() => reject(new V16LiveVoiceReadError(problem, message)))
    function cancel() {
      fail('cancelled', 'The read of the selected Voice was cancelled.')
    }

    if (signal?.aborted) {
      cancel()
      return
    }
    signal?.addEventListener('abort', cancel)
    stopListening = link.listen((message) => {
      const answer = parseV16LiveVoiceReply(message)
      if (!answer) return
      if (answer.type === 'reading') finish(() => resolve(answer.reading))
      else fail('unusable', `The FM1 answered the voice read unusably (${answer.problem}).`)
    })
    void (async () => {
      try {
        await link.send(makeV16LiveVoiceReadRequest())
      } catch {
        fail('send-failed', 'The read of the selected Voice could not be sent.')
        return
      }
      if (!settled) {
        timer = setTimeout(
          () => fail('no-reply', 'The FM1 did not answer the read of the selected Voice.'),
          timeoutMs,
        )
      }
    })()
  })
}
