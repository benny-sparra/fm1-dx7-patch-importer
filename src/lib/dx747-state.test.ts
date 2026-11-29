import { describe, expect, it } from 'vitest'

import { dx747EmulatorExchanges, dx747EmulatorReplyTo } from '@/test/dx747-emulator-replies'

import {
  dx747HeldFor,
  dx747StateImageSize,
  type Dx747Held,
  makeDx747HelloRequest,
  makeDx747StateCrcRequest,
  makeDx747StateImageRequest,
  parseDx747Hello,
  parseDx747StateCrc,
  parseDx747StateImage,
  partOnChannel,
  readDx747State,
} from './dx747-state'
import {
  makeOfficialOpenCancelRequest,
  makeOfficialOpenReadChunkRequest,
  officialOpenCrc32,
} from './official-open-read'
import {
  OfficialOpenReadError,
  parseOfficialOpenReply,
  type OfficialOpenLink,
} from './official-open-transfer'

const { begin, cancel, chunks, hello, stateCrc } = dx747EmulatorExchanges

/** The data of a captured reply, as `exchangeTransfer` hands it over. */
function fieldsOf(reply: readonly number[], command: number) {
  const parsed = parseOfficialOpenReply(reply, reply[6] | (reply[7] << 7), command)
  if (!parsed || parsed.status !== 0) throw new Error('A fixture reply did not parse.')
  return parsed.fields
}

/** The 346-byte image the emulator sent, joined from its six chunks. */
function emulatorImage() {
  return Uint8Array.from(chunks.flatMap(({ reply }) => fieldsOf(reply, 2)))
}

/** A unit that answers as the emulator did, and can be told to change or fall silent. */
function makeUnit({ answer = true } = {}) {
  const sent: number[][] = []
  let listener: ((message: readonly number[]) => void) | undefined
  const unit = {
    answer,
    image: emulatorImage(),
    link: {
      listen: (hear) => {
        listener = hear
        return () => (listener = undefined)
      },
      send: (request) => {
        const message = Array.from(request)
        sent.push(message)
        if (!unit.answer) return
        const reply = dx747EmulatorReplyTo(message)
        if (reply) listener?.(reply)
      },
    } satisfies OfficialOpenLink,
    sent,
  }
  return unit
}

function tokens(start = 1) {
  let next = start
  return () => next++
}

describe('the DX747 request builders', () => {
  it('builds HELLO, STATE_CRC, and the image read exactly as the emulator received them', () => {
    expect(Array.from(makeDx747HelloRequest(1))).toEqual(hello.request)
    expect(Array.from(makeDx747StateCrcRequest(2))).toEqual(stateCrc.request)
    expect(Array.from(makeDx747StateImageRequest(3))).toEqual(begin.request)
  })

  it('reads the image with Official Open’s chunk and cancel requests', () => {
    chunks.forEach(({ request }, index) =>
      expect(
        Array.from(
          makeOfficialOpenReadChunkRequest(4 + index, index * 64, Math.min(64, 346 - index * 64)),
        ),
      ).toEqual(request),
    )
    expect(Array.from(makeOfficialOpenCancelRequest(10))).toEqual(cancel.request)
  })
})

describe('parseDx747Hello', () => {
  it('reads the emulator’s greeting', () => {
    expect(parseDx747Hello(fieldsOf(hello.reply, 23))).toEqual({ enginesUp: 0xff, release: 'V01' })
  })

  it('refuses another protocol or a greeting that is not DX747’s', () => {
    const fields = fieldsOf(hello.reply, 23)
    expect(() => parseDx747Hello(fields.with(2, 2))).toThrow(OfficialOpenReadError)
    expect(() => parseDx747Hello(fields.with(0, 0x46))).toThrow(OfficialOpenReadError)
    expect(() => parseDx747Hello(fields.slice(0, -1))).toThrow(OfficialOpenReadError)
  })
})

describe('parseDx747StateCrc', () => {
  it('reads the CRC the emulator reported, which is the CRC-32 of the image it sent', () => {
    const crc = parseDx747StateCrc(fieldsOf(stateCrc.reply, 24))
    expect(crc).toBe(0x5380ae77)
    expect(officialOpenCrc32(emulatorImage())).toBe(crc)
  })

  it('refuses an image of another size', () => {
    expect(() => parseDx747StateCrc(fieldsOf(stateCrc.reply, 24).with(4, 0x5b))).toThrow(
      OfficialOpenReadError,
    )
  })
})

describe('parseDx747StateImage', () => {
  it('reads every part and layer of the emulator’s image', () => {
    const state = parseDx747StateImage(emulatorImage())
    expect(state.selectedPart).toBe(8)
    expect(state.parts.map(({ channel, part }) => [part, channel])).toEqual([
      [1, 1],
      [2, 2],
      [3, 3],
      [4, 4],
      [5, 5],
      [7, 7],
      [8, 8],
    ])
    expect(state.parts[0]).toEqual({
      channel: 1,
      framedLayer: 0,
      layers: [
        {
          engine: 0,
          keyHigh: 127,
          keyLow: 0,
          level: 100,
          muted: false,
          shift: 0,
          velocityHigh: 127,
          velocityLow: 1,
          voiceName: 'PIANO 1',
        },
      ],
      level: 127,
      name: '',
      part: 1,
    })
    const layered = state.parts[6]
    expect(layered.framedLayer).toBe(1)
    expect(layered.layers.map(({ engine }) => engine)).toEqual([5, 7])
  })

  it('refuses another version and an image of another size', () => {
    expect(() => parseDx747StateImage(emulatorImage().with(0, 2))).toThrow(OfficialOpenReadError)
    expect(() => parseDx747StateImage(emulatorImage().subarray(0, 345))).toThrow(
      OfficialOpenReadError,
    )
  })

  it('refuses a channel above 16 and an engine owned by a part not in use', () => {
    expect(() => parseDx747StateImage(emulatorImage().with(16, 17))).toThrow(OfficialOpenReadError)
    // Engine 0 claimed by part 6, which is not in use.
    expect(() => parseDx747StateImage(emulatorImage().with(136, 5))).toThrow(OfficialOpenReadError)
  })

  it('keeps a framed layer past the last within the last, as DX747 does', () => {
    // Part 8's framed layer, at 16 + 15 × 7 + 2.
    const state = parseDx747StateImage(emulatorImage().with(16 + 15 * 7 + 2, 5))
    expect(state.parts[6].framedLayer).toBe(1)
  })
})

describe('partOnChannel', () => {
  const state = parseDx747StateImage(emulatorImage())

  it('gives a single-layer part', () => {
    expect(partOnChannel(state, 3)).toEqual({ layer: 1, layers: 1, part: 3, voiceName: 'PIANO 1' })
  })

  it('gives a layered part with its framed layer', () => {
    expect(partOnChannel(state, 8)).toEqual({ layer: 2, layers: 2, part: 8, voiceName: 'PIANO 1' })
  })

  it('gives nothing for a channel no part has', () => {
    expect(partOnChannel(state, 6)).toBeNull()
    expect(partOnChannel(state, 16)).toBeNull()
  })
})

describe('readDx747State', () => {
  it('greets, checks, and reads the image the first time, then only checks', async () => {
    const unit = makeUnit()
    const held: Dx747Held = { image: null, silent: false }
    const takeToken = tokens()

    const first = await readDx747State(unit.link, held, { takeToken })
    expect(unit.sent).toEqual([
      hello.request,
      stateCrc.request,
      begin.request,
      ...chunks.map(({ request }) => request),
      cancel.request,
    ])
    unit.sent.length = 0

    const second = await readDx747State(unit.link, held, { takeToken })
    expect(second).toBe(first)
    expect(unit.sent.map((message) => message[5])).toEqual([24])
  })

  it('reads the image again when the CRC differs from the one held', async () => {
    const unit = makeUnit()
    const state = parseDx747StateImage(emulatorImage())
    const held = { image: { crc: 1, state }, silent: false }

    const read = await readDx747State(unit.link, held, { takeToken: tokens(2) })
    expect(read).toEqual(state)
    expect(unit.sent.map((message) => message[5])).toEqual([24, 1, 2, 2, 2, 2, 2, 2, 6])
    expect(held.image?.crc).toBe(0x5380ae77)
  })

  it('rejects as no reply when the unit does not answer', async () => {
    const unit = makeUnit({ answer: false })
    await expect(
      readDx747State(
        unit.link,
        { image: null, silent: false },
        { takeToken: tokens(), timeoutMs: 0 },
      ),
    ).rejects.toMatchObject({ problem: 'no-reply' })
  })

  it('waits for a silent unit once, then answers no reply at once without sending', async () => {
    const unit = makeUnit({ answer: false })
    const held: Dx747Held = { image: null, silent: false }
    await expect(
      readDx747State(unit.link, held, { takeToken: tokens(), timeoutMs: 0 }),
    ).rejects.toMatchObject({ problem: 'no-reply' })
    expect(unit.sent.map((message) => message[5])).toEqual([23, 23, 23])
    unit.sent.length = 0

    unit.answer = true
    await expect(
      readDx747State(unit.link, held, { takeToken: tokens(), timeoutMs: 0 }),
    ).rejects.toMatchObject({ problem: 'no-reply' })
    expect(unit.sent).toEqual([])
  })

  it('ignores a chunk whose checksum is damaged, and ends the transfer when none comes', async () => {
    const unit = makeUnit()
    let hear: ((message: readonly number[]) => void) | undefined
    const damaged: OfficialOpenLink = {
      listen: (listener) => {
        hear = listener
        return unit.link.listen(() => {})
      },
      send: (request) => {
        const message = Array.from(request)
        unit.sent.push(message)
        const reply = dx747EmulatorReplyTo(message)
        if (!reply) return
        if (message[5] === 2) reply[reply.length - 2] ^= 1
        hear?.(reply)
      },
    }
    await expect(
      readDx747State(
        damaged,
        { image: null, silent: false },
        { attempts: 1, takeToken: tokens(), timeoutMs: 0 },
      ),
    ).rejects.toMatchObject({ problem: 'no-reply' })
    expect(unit.sent.map((message) => message[5])).toEqual([23, 24, 1, 2, 6])
  })

  it('rejects as cancelled without ending the transfer when aborted', async () => {
    const unit = makeUnit({ answer: false })
    const controller = new AbortController()
    const read = readDx747State(
      unit.link,
      { image: null, silent: false },
      {
        signal: controller.signal,
        takeToken: tokens(),
      },
    )
    controller.abort()
    await expect(read).rejects.toMatchObject({ problem: 'cancelled' })
    expect(unit.sent.map((message) => message[5])).toEqual([23])
  })

  it('keeps one holder for each pair of ports, and a fresh one for new ports', () => {
    const ports = new AbortController().signal
    expect(dx747HeldFor(ports)).toBe(dx747HeldFor(ports))
    expect(dx747HeldFor(new AbortController().signal)).not.toBe(dx747HeldFor(ports))
    expect(dx747HeldFor(new AbortController().signal)).toEqual({ image: null, silent: false })
  })

  it('holds an image of the size the unit reports', () => {
    expect(dx747StateImageSize).toBe(emulatorImage().length)
  })
})
