// SYNTHETIC replies to the read of V16's selected Voice, made up from the layout in
// docs/v16-voice-readback-validation.md and packed with the effects fixtures' own packer, never
// captured from an FM1.
import { frame } from '@/test/v16-live-effects-replies'

// DX7 limits written out by hand, not taken from the module under test.
const operatorLimits = [
  99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 3, 3, 7, 3, 7, 99, 1, 31, 99, 14,
]
const globalLimits = [99, 99, 99, 99, 99, 99, 99, 99, 31, 7, 1, 99, 99, 99, 99, 1, 5, 7, 48]

/** A 155-byte edit buffer with every parameter in range and the name `TEST VOICE`. */
export const editBuffer = [
  ...Array.from({ length: 6 }, (_, operator) =>
    operatorLimits.map((limit, index) => (operator * 21 + index * 7 + 3) % (limit + 1)),
  ).flat(),
  ...globalLimits.map((limit, index) => (index * 11 + 5) % (limit + 1)),
  ...Array.from('TEST VOICE', (letter) => letter.charCodeAt(0)),
]

export const voiceRequestPrefix = [5, 0, 0, 0, 0, 156, 0, 0]

/** The reply as fm1-emu answered: the request's eight bytes, then the 156 data bytes. */
export const liveVoiceReply = frame([...voiceRequestPrefix, ...editBuffer, 63])
