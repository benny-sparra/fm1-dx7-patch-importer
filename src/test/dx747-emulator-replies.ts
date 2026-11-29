// DX747 0.1's replies to the reads approved on 2026-11-28, captured in Joakim Eriksson's fm1-emu
// emulator on 2026-11-28, not on an FM1 (docs/dx747-research.md, "Checked in an emulator"). The
// unit had part 6 removed and its engine added to part 8 as a layer, with layer 2 framed, so
// channel 6 reaches no part and channel 8 a part of two layers. Every request went in with the
// token shown and every reply echoes it. Shared by Vitest and the browser fake, so it imports
// nothing.

function bytes(hex: string) {
  return hex
    .trim()
    .split(/\s+/)
    .map((byte) => Number.parseInt(byte, 16))
}

/** DX747's answer to the identity query, as the emulator sent it: `FM-1_8747747`. */
export const dx747EmulatorIdentityReply = bytes(
  'f0 00 32 45 58 01 00 00 23 4d 5a 44 79 05 67 0d 1a 37 6e 50 39 03 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 60 0c f7',
)

/** Each read as sent, and DX747's reply, in the order they went. */
export const dx747EmulatorExchanges = {
  hello: {
    request: bytes('f0 7d 46 4d 02 17 01 00 56 f7'),
    reply: bytes('f0 7d 46 4d 02 57 01 00 00 08 61 0a 00 60 3f 04 08 00 59 02 13 06 04 f7'),
  },
  stateCrc: {
    request: bytes('f0 7d 46 4d 02 18 02 00 54 f7'),
    reply: bytes('f0 7d 46 4d 02 58 02 00 00 6e 39 05 38 4a 56 00 10 f7'),
  },
  begin: {
    request: bytes('f0 7d 46 4d 02 01 03 00 05 00 00 65 f7'),
    reply: bytes('f0 7d 46 4d 02 41 03 00 00 34 05 00 71 f7'),
  },
  chunks: [
    {
      request: bytes('f0 7d 46 4d 02 02 04 00 00 00 00 02 66 f7'),
      reply: bytes(
        'f0 7d 46 4d 02 42 04 00 00 02 1c 78 0f 08 00 00 03 00 00 00 00 7d 00 20 06 61 10 0b 70 0f 00 10 20 40 00 01 02 04 08 10 20 40 00 01 22 60 1f 00 20 40 00 01 02 04 08 10 20 40 00 01 02 64 40 3f 00 40 00 01 02 04 08 10 20 40 00 01 02 04 08 02 7f 00 00 35 f7',
      ),
    },
    {
      request: bytes('f0 7d 46 4d 02 02 05 00 40 00 00 02 25 f7'),
      reply: bytes(
        'f0 7d 46 4d 02 42 05 00 00 40 00 01 02 04 08 10 20 40 00 01 02 04 48 02 7f 00 00 01 02 04 08 10 20 40 00 01 02 04 08 10 00 7e 01 00 02 04 08 10 20 40 00 01 02 04 08 10 20 0e 7c 03 00 04 08 10 20 40 00 01 02 04 08 10 20 40 20 78 17 00 08 10 20 40 00 0f f7',
      ),
    },
    {
      request: bytes('f0 7d 46 4d 02 02 06 00 00 01 00 02 63 f7'),
      reply: bytes(
        'f0 7d 46 4d 02 42 06 00 00 40 00 01 02 04 08 10 20 40 00 20 26 66 1f 19 00 00 00 60 00 60 1f 20 00 08 04 78 07 2a 52 20 4e 1e 01 09 03 04 08 10 01 48 49 79 27 06 00 00 00 18 00 78 07 08 00 02 01 7e 41 4a 14 48 53 27 20 62 00 01 02 44 00 32 32 7e 01 63 f7',
      ),
    },
    {
      request: bytes('f0 7d 46 4d 02 02 07 00 40 01 00 02 22 f7'),
      reply: bytes(
        'f0 7d 46 4d 02 42 07 00 00 64 00 00 00 00 03 00 7f 00 01 20 10 60 1f 28 49 02 39 7a 04 24 0c 10 20 40 0c 20 26 66 1f 19 00 00 00 60 00 60 1f 20 00 08 04 78 07 2a 52 20 4e 1e 01 09 03 04 08 10 04 48 49 79 27 06 00 00 00 18 00 78 07 08 00 02 01 7e 01 3e f7',
      ),
    },
    {
      request: bytes('f0 7d 46 4d 02 02 08 00 00 02 00 02 60 f7'),
      reply: bytes(
        'f0 7d 46 4d 02 42 08 00 00 20 25 0a 64 69 13 10 31 40 00 01 72 00 19 19 7f 64 00 00 00 00 03 00 7f 00 01 20 10 60 1f 28 49 02 39 7a 04 24 0c 10 20 40 18 20 26 66 1f 19 00 00 00 60 00 60 1f 20 00 08 04 78 07 2a 52 20 4e 1e 01 09 03 04 08 10 07 48 01 69 f7',
      ),
    },
    {
      request: bytes('f0 7d 46 4d 02 02 09 00 40 02 68 00 39 f7'),
      reply: bytes(
        'f0 7d 46 4d 02 42 09 00 00 64 7c 13 03 00 00 00 0c 00 7c 03 04 00 41 00 7f 20 25 0a 64 69 13 10 31 40 00 01 12 00 00 1b f7',
      ),
    },
  ],
  cancel: {
    request: bytes('f0 7d 46 4d 02 06 0a 00 5e f7'),
    reply: bytes('f0 7d 46 4d 02 46 0a 00 00 1e f7'),
  },
}

/**
 * The reply to `request` a DX747 unit in the emulator's state would give, framed with the
 * request's own token, or undefined for a request this fixture holds no answer to. Requests are
 * matched by command and payload, never by a prefix.
 */
export function dx747EmulatorReplyTo(request: readonly number[]) {
  const { begin, cancel, chunks, hello, stateCrc } = dx747EmulatorExchanges
  const payloadOf = (message: readonly number[]) => message.slice(8, -2).join(' ')
  const captured = [hello, stateCrc, begin, cancel, ...chunks].find(
    (exchange) =>
      exchange.request.length === request.length &&
      exchange.request.slice(0, 6).every((byte, index) => byte === request[index]) &&
      payloadOf(exchange.request) === payloadOf(request),
  )
  if (!captured) return undefined
  const body = [
    ...captured.reply.slice(1, 6),
    request[6],
    request[7],
    ...captured.reply.slice(8, -2),
  ]
  const checksum = -body.reduce((sum, byte) => sum + byte, 0) & 0x7f
  return [0xf0, ...body, checksum, 0xf7]
}

/** The 346-byte state image the emulator sent, joined from its six chunk replies. */
export function dx747EmulatorImage() {
  return dx747EmulatorExchanges.chunks.flatMap(({ reply }) => {
    // Unpack seven bits at a time, least significant first, and drop the status byte.
    const unpacked: number[] = []
    let accumulator = 0
    let bitCount = 0
    for (const byte of reply.slice(8, -2)) {
      accumulator |= byte << bitCount
      bitCount += 7
      if (bitCount >= 8) {
        unpacked.push(accumulator & 0xff)
        accumulator >>= 8
        bitCount -= 8
      }
    }
    return unpacked.slice(1)
  })
}
