import { vi } from 'vitest'
import type { Input, Output } from 'webmidi'

import { unpackSevenBitStream } from '@/lib/fm1-firmware'
import type { MidiDevice, MidiPort } from '@/lib/midi'
import { officialOpenCrc32 } from '@/lib/official-open-read'
import { officialOpenChecksum, packSevenBitStream } from '@/lib/official-open-transfer'
import {
  dx747EmulatorExchanges,
  dx747EmulatorIdentityReply,
  dx747EmulatorImage,
} from '@/test/dx747-emulator-replies'

// Captured from an FM1 on M-VAVE's V15 firmware, 2026-09-06 (ip2k/mvave-fm1-open-firmware,
// docs/03-update-protocol.md §2).
// prettier-ignore
export const mvaveIdentityReply = Uint8Array.from([
  0xf0, 0x00, 0x32, 0x45, 0x58, 0x01, 0x00, 0x00, 0x23, 0x4d, 0x5a, 0x44, 0x79, 0x05, 0x26, 0x4c,
  0x1a, ...Array<number>(21).fill(0), 0x20, 0x06, 0xf7,
])

// Not captured: built for FM-1_016, the name M-VAVE's V16 reports (forum topic 23), with V15's
// checksum as above.
// prettier-ignore
export const mvaveV16IdentityReply = Uint8Array.from([
  0xf0, 0x00, 0x32, 0x45, 0x58, 0x01, 0x00, 0x00, 0x23, 0x4d, 0x5a, 0x44, 0x79, 0x05, 0x26, 0x0c,
  0x1b, ...Array<number>(21).fill(0), 0x20, 0x06, 0xf7,
])

// Captured from an FM1 on FM-1+VA's FM-1_089, 2026-09-29. It names FM-1_089 but keeps the checksum
// of M-VAVE's V15 reply above.
// prettier-ignore
export const fm1VaIdentityReply = Uint8Array.from([
  0xf0, 0x00, 0x32, 0x45, 0x58, 0x01, 0x00, 0x00, 0x23, 0x4d, 0x5a, 0x44, 0x79, 0x05, 0x06, 0x4e,
  0x1c, ...Array<number>(21).fill(0), 0x20, 0x06, 0xf7,
])

// Not captured: built for the name Felucca 0.4-beta's installer expects back, FM-1_904
// (docs/fm1-research.md, "Felucca replacement firmware"), with V15's checksum as above.
// prettier-ignore
export const feluccaIdentityReply = Uint8Array.from([
  0xf0, 0x00, 0x32, 0x45, 0x58, 0x01, 0x00, 0x00, 0x23, 0x4d, 0x5a, 0x44, 0x79, 0x15, 0x07, 0x0c,
  0x1a, ...Array<number>(21).fill(0), 0x20, 0x06, 0xf7,
])

// Not captured: built for FM-1_900, the name a Felucca development build and every SLOOP release
// report (docs/switching-firmware.md), with V15's checksum as above.
// prettier-ignore
export const feluccaOrSloopIdentityReply = Uint8Array.from([
  0xf0, 0x00, 0x32, 0x45, 0x58, 0x01, 0x00, 0x00, 0x23, 0x4d, 0x5a, 0x44, 0x79, 0x15, 0x07, 0x0c,
  0x18, ...Array<number>(21).fill(0), 0x20, 0x06, 0xf7,
])

// Not captured: built for FM-1_974, the name FM Lab 1.4 reports (docs/fm-lab-research.md), with
// V15's checksum as above.
// prettier-ignore
export const fmLabIdentityReply = Uint8Array.from([
  0xf0, 0x00, 0x32, 0x45, 0x58, 0x01, 0x00, 0x00, 0x23, 0x4d, 0x5a, 0x44, 0x79, 0x15, 0x67, 0x0d,
  0x1a, ...Array<number>(21).fill(0), 0x20, 0x06, 0xf7,
])

// Captured from an FM1 running M-VAVE's Official Open V12 on 2026-10-16. The reply carries its own
// checksum rather than V15's.
// prettier-ignore
export const officialOpenIdentityReply = Uint8Array.from([
  0xf0, 0x00, 0x32, 0x45, 0x58, 0x01, 0x00, 0x00, 0x23, 0x4d, 0x5a, 0x44, 0x79, 0x05, 0x07, 0x0c,
  0x18, 0x30, 0x60, 0x44, 0x11, 0x03, ...Array<number>(17).fill(0), 0x15, 0xf7,
])

// Captured from DX747 0.1 in the fm1-emu emulator on 2026-11-28, not from an FM1
// (docs/dx747-research.md, "Checked in an emulator"): FM-1_8747747, the name DX747 reports
// whatever its release.
export const dx747IdentityReply = Uint8Array.from(dx747EmulatorIdentityReply)

// Not captured: built for POCKET FM_015, the name Donner's POCKET FM firmware holds
// (docs/fm1-research.md, "Donner's POCKET FM"), packed as the replies above are. Its checksum byte is
// a placeholder, since the editor does not check it.
// prettier-ignore
export const donnerIdentityReply = Uint8Array.from([
  0xf0, 0x00, 0x32, 0x45, 0x58, 0x01, 0x00, 0x00, 0x28, 0x4f, 0x06, 0x2d, 0x2a, 0x44, 0x0a, 0x08,
  0x23, 0x4d, 0x3e, 0x41, 0x09, 0x53, 0x06, ...Array<number>(17).fill(0), 0xf7,
])

export { smk37IdentityReply } from './smk37-identity'

/**
 * Official Open's answer to command 0, info, for the request sent with `token`, as V12 builds it
 * (app/transfer.c): status 0, format 4, 16 slots, slot 0, a 4064-byte project, the internal clock,
 * and `engines`, track 1 first, by engine number (0 DX7, 1 303, 2 808, 3 PSG, 4 PLUCK, 5 SAMPLER).
 * With token 1 and engines 1 2 0 3 3 3 3 3 it is the reply captured from an FM1 on 2026-10-16.
 */
export function officialOpenInfoReply(token: number, engines: readonly number[]) {
  const fields = [0, 4, 16, 0, 0xe0, 0x0f, 0, ...engines]
  const packed: number[] = []
  let accumulator = 0
  let bitCount = 0
  for (const byte of fields) {
    accumulator |= byte << bitCount
    bitCount += 8
    while (bitCount >= 7) {
      packed.push(accumulator & 0x7f)
      accumulator >>= 7
      bitCount -= 7
    }
  }
  if (bitCount > 0) packed.push(accumulator & 0x7f)
  const body = [0x7d, 0x46, 0x4d, 0x02, 0x40, token & 0x7f, token >> 7, ...packed]
  const checksum = -body.reduce((sum, byte) => sum + byte, 0) & 0x7f
  return Uint8Array.from([0xf0, ...body, checksum, 0xf7])
}

const isOfficialOpenInfoRequest = (data: Uint8Array) =>
  data.length === 10 &&
  [0xf0, 0x7d, 0x46, 0x4d, 0x02, 0x00].every((byte, index) => data[index] === byte)

/**
 * DX747's answer to one of the reads approved on 2026-11-28, for a unit holding the state image
 * `image`: HELLO as the emulator answered it, and STATE_CRC, the image's size, and its chunks
 * from `image` (docs/dx747-research.md, "Checked in an emulator"). Undefined for anything else.
 */
export function dx747Reply(request: Uint8Array, image: readonly number[]) {
  if (![0xf0, 0x7d, 0x46, 0x4d, 0x02].every((byte, index) => request[index] === byte)) return
  const command = request[5]
  const payload = Array.from(unpackSevenBitStream(request.slice(8, -2)))
  let fields: number[] | undefined
  if (command === 23) {
    fields = Array.from(
      unpackSevenBitStream(Uint8Array.from(dx747EmulatorExchanges.hello.reply.slice(8, -2))),
    ).slice(1)
  } else if (command === 24) {
    const crc = officialOpenCrc32(Uint8Array.from(image))
    fields = [crc & 0xff, (crc >>> 8) & 0xff, (crc >>> 16) & 0xff, crc >>> 24, 0x5a, 0x01]
  } else if (command === 1 && payload[0] === 5 && payload[1] === 0) {
    fields = [0x5a, 0x01]
  } else if (command === 2) {
    const offset = payload[0] | (payload[1] << 8)
    fields = image.slice(offset, offset + payload[2])
  } else if (command === 6) {
    fields = []
  }
  if (!fields) return
  const body = [0x7d, 0x46, 0x4d, 0x02, command | 0x40, request[6], request[7]]
  body.push(...packSevenBitStream([0, ...fields]))
  return Uint8Array.from([0xf0, ...body, officialOpenChecksum(body), 0xf7])
}

export { dx747EmulatorImage }

// WebMidi's `midimessage` event carries the bytes as a plain array, not a Uint8Array.
type MidiListener = (event: { data: number[] }) => void

type FakeFm1Options = {
  /** Answers FM-1+VA's preset read for a slot; without it the read goes unanswered. */
  presetReply?: (slot: number) => Uint8Array
  /** Receives each FM-1+VA preset write, so a test can store what it carries. */
  presetWrite?: (message: Uint8Array) => void
  reply?: Uint8Array
  /** The state image DX747 answers its reads from; without it they go unanswered. */
  dx747Image?: readonly number[]
  /**
   * The engine each Official Open track runs, by number, which it answers command 0 with. Without
   * it the request goes unanswered.
   */
  trackEngines?: readonly number[]
}

const isFm1VaCommand = (data: Uint8Array, command: number) =>
  data[1] === 0x43 && data[2] === 0x00 && data[3] === 0x7d && data[4] === command

/**
 * The input and output ports of a fake FM1 for `useMidi` tests. It answers the identity query with
 * `reply`, or stays silent without one, as an FM1 on unknown firmware or another device would.
 */
export function makeFakeFm1Ports({
  dx747Image,
  presetReply,
  presetWrite,
  reply,
  trackEngines,
}: FakeFm1Options = {}) {
  const listeners = new Set<MidiListener>()
  const input = {
    addListener: vi.fn<(event: string, listener: MidiListener) => void>((event, listener) => {
      if (event === 'midimessage') listeners.add(listener)
    }),
    id: 'fm1-in',
    manufacturer: 'M-VAVE',
    name: 'FM-1 MIDI 1',
    receive: (bytes: Uint8Array | number[]) => {
      const data = Array.from(bytes)
      listeners.forEach((listener) => listener({ data }))
    },
    removeListener: vi.fn<(event: string, listener: MidiListener) => void>((_event, listener) => {
      listeners.delete(listener)
    }),
    state: 'connected',
  }
  const output = {
    id: 'fm1-out',
    manufacturer: 'M-VAVE',
    name: 'FM-1 MIDI 1',
    send: vi.fn<(data: Uint8Array) => void>((data) => {
      if (reply && data[1] === 0x00 && data[2] === 0x32) input.receive(reply)
      if (presetWrite && isFm1VaCommand(data, 0x04)) presetWrite(data)
      if (presetReply && isFm1VaCommand(data, 0x10)) input.receive(presetReply(data[5]))
      const partsReply = dx747Image && dx747Reply(data, dx747Image)
      if (partsReply) input.receive(partsReply)
      if (trackEngines && isOfficialOpenInfoRequest(data)) {
        input.receive(officialOpenInfoReply(data[6] | (data[7] << 7), trackEngines))
      }
    }),
    sendControlChange: vi.fn<(controller: number, value: number, options?: object) => void>(),
    sendProgramChange: vi.fn<(program: number, options?: object) => void>(),
    sendSysex: vi.fn<(manufacturer: number, data: Uint8Array) => void>(),
    state: 'connected',
  }
  return { input, output }
}

/**
 * The fake ports as the device lists `useMidi` returns, selected by their ids. WebMidi's `Input`
 * and `Output` cannot be built outside a browser, so the fakes stand in for them here alone.
 */
export function makeFakeFm1Devices(ports: ReturnType<typeof makeFakeFm1Ports>) {
  const device = <TPort extends MidiPort>(port: { id: string; name: string }) =>
    ({
      id: port.id,
      manufacturer: 'M-VAVE',
      name: port.name,
      port,
      state: 'connected',
    }) as unknown as MidiDevice<TPort>
  return {
    inputs: [device<Input>(ports.input)],
    outputs: [device<Output>(ports.output)],
    selectedInputId: ports.input.id,
    selectedOutputId: ports.output.id,
  }
}
