import {
  exchangeTransfer,
  makeDx747ReadRequest,
  officialOpenCrc32,
  readTransferExport,
  type TransferReadOptions,
} from '@/lib/official-open-read'
import { OfficialOpenReadError, type OfficialOpenLink } from '@/lib/official-open-transfer'

/**
 * DX747's reads of its parts, approved by the owner on 2026-11-28 (AGENTS.md, "MIDI";
 * docs/dx747-parts-plan.md): HELLO (23), STATE_CRC (24), and the state image, read with Official
 * Open's begin export (1) for kind 5 and target 0, its chunk read (2), and its cancel (6). DX747
 * shares Official Open's framing, so the requests are built and their replies parsed by
 * `official-open-read.ts`. None changes anything on the FM1, and nothing here builds any other
 * DX747 command: 25–31 stay Dangerous / excluded. Layout from DX747's `docs/CONFIG-PROTOCOL.md`
 * and `app/dx747/config.inc` (v0.1), checked against the emulator's replies of 2026-11-28
 * (docs/dx747-research.md); **Likely** until a run on an FM1.
 */

const helloCommand = 23
const stateCrcCommand = 24

/** The one image version, and its size, this module reads. */
const stateImageVersion = 1
export const dx747StateImageSize = 346

const partCount = 8
const engineCount = 8
const partsOffset = 16
const partBytes = 15
const enginesOffset = 136
const engineBytes = 26
/** An engine no part owns. */
const freeEngine = 255

/** Command 23: who answers, with no payload. */
export function makeDx747HelloRequest(token: number) {
  return makeDx747ReadRequest(token, 'hello')
}

/** Command 24: the CRC-32 of the state image as it is now, with no payload. */
export function makeDx747StateCrcRequest(token: number) {
  return makeDx747ReadRequest(token, 'stateCrc')
}

/** Command 1 for kind 5, target 0: starts a read of the state image, the only target it has. */
export function makeDx747StateImageRequest(token: number) {
  return makeDx747ReadRequest(token, 'stateImage')
}

/** What HELLO says: protocol 1 is the one this module reads. */
type Dx747Hello = {
  /** Each engine that started, bit e for engine e. */
  enginesUp: number
  /** The release, as DX747 prints it: `V01`. */
  release: string
}

function unexpected(what: string): never {
  throw new OfficialOpenReadError('unexpected', `DX747 answered with ${what} in an unknown layout.`)
}

/** HELLO's data: `'D' 'X'`, protocol 1, flags, engines up, 8 parts, 8 layers, 64 scenes, release. */
export function parseDx747Hello(fields: readonly number[]): Dx747Hello {
  const [d, x, protocol, , enginesUp, parts, layers, , ...release] = fields
  if (
    fields.length !== 11 ||
    d !== 0x44 ||
    x !== 0x58 ||
    protocol !== 1 ||
    parts !== partCount ||
    layers !== engineCount ||
    release.some((byte) => byte < 0x20 || byte > 0x7e)
  ) {
    unexpected('a greeting')
  }
  return { enginesUp, release: String.fromCharCode(...release) }
}

/** STATE_CRC's data: the image's CRC-32, little endian, and its size, which must be 346. */
export function parseDx747StateCrc(fields: readonly number[]) {
  if (fields.length !== 6 || (fields[4] | (fields[5] << 8)) !== dx747StateImageSize) {
    unexpected('a state check')
  }
  return (fields[0] | (fields[1] << 8) | (fields[2] << 16) | (fields[3] << 24)) >>> 0
}

/** One layer of a part: an engine the part owns, with what it plays. */
type Dx747Layer = {
  /** The engine, 0 to 7. */
  engine: number
  keyHigh: number
  keyLow: number
  level: number
  muted: boolean
  /** The transposition in semitones, −64 to 63. */
  shift: number
  velocityHigh: number
  velocityLow: number
  /** The name of the voice the engine plays, trimmed. */
  voiceName: string
}

type Dx747Part = {
  /** 1 to 16. */
  channel: number
  /** The layer DX7 SysEx reaches, counted from 0 and already kept within `layers`. */
  framedLayer: number
  /** The engines the part owns, in engine order, which is the layer order DX747 shows. */
  layers: Dx747Layer[]
  level: number
  name: string
  /** 1 to 8, as the FM1 numbers them. */
  part: number
}

/** The parts of a DX747 unit: only those in use, part 1 first. */
export type Dx747State = {
  parts: Dx747Part[]
  /** The part the FM1's own keys play, 1 to 8. */
  selectedPart: number
}

function text(bytes: Uint8Array) {
  return String.fromCharCode(
    ...bytes.map((byte) => (byte >= 0x20 && byte <= 0x7e ? byte : 0x20)),
  ).trim()
}

/**
 * Reads a version 1 state image of 346 bytes. Refuses any other version or size, a part channel
 * above 16, an engine owned by a part not in use, and a part in use without a layer, which DX747
 * never keeps.
 */
export function parseDx747StateImage(image: Uint8Array): Dx747State {
  if (image.length !== dx747StateImageSize || image[0] !== stateImageVersion) {
    unexpected('a state image')
  }
  const selected = image[1]
  if (selected >= partCount) unexpected('a state image')

  const owners = Array.from({ length: engineCount }, (_, engine) => {
    const at = enginesOffset + engineBytes * engine
    const owner = image[at]
    if (owner !== freeEngine && owner >= partCount) unexpected('a state image')
    return owner
  })

  const parts: Dx747Part[] = []
  for (let index = 0; index < partCount; index += 1) {
    const at = partsOffset + partBytes * index
    const channel = image[at]
    if (channel > 16) unexpected('a state image')
    if (channel === 0) {
      if (owners.includes(index)) unexpected('a state image')
      continue
    }
    const layers = owners.flatMap((owner, engine) => {
      if (owner !== index) return []
      const field = image.subarray(enginesOffset + engineBytes * engine).subarray(0, engineBytes)
      return [
        {
          engine,
          keyHigh: field[10],
          keyLow: field[9],
          level: field[1],
          muted: (field[8] & 1) !== 0,
          shift: field[11] - 64,
          velocityHigh: field[15],
          velocityLow: field[14],
          voiceName: text(field.subarray(16, 26)),
        },
      ]
    })
    if (layers.length === 0) unexpected('a state image')
    parts.push({
      channel,
      // DX747 keeps a framed layer past the last within the last (`dx_part_engine`).
      framedLayer: Math.min(image[at + 2], layers.length - 1),
      layers,
      level: image[at + 1],
      name: text(image.subarray(at + 3, at + 15)),
      part: index + 1,
    })
  }
  return { parts, selectedPart: selected + 1 }
}

/** What a dump on one channel reaches: a part, its framed layer, and the voice that layer plays. */
export type Dx747PartOnChannel = {
  /** The framed layer, counted from 1. */
  layer: number
  layers: number
  part: number
  voiceName: string
}

/** The part on `channel` (1–16) and the layer a dump there replaces, or null when no part has it. */
export function partOnChannel(state: Dx747State, channel: number): Dx747PartOnChannel | null {
  const part = state.parts.find((candidate) => candidate.channel === channel)
  if (!part) return null
  return {
    layer: part.framedLayer + 1,
    layers: part.layers.length,
    part: part.part,
    voiceName: part.layers[part.framedLayer].voiceName,
  }
}

/**
 * What reads through one pair of ports have learned: the last image, with its CRC-32, so an
 * unchanged unit costs one STATE_CRC round trip, and whether the unit failed to answer, so a
 * silent one costs the wait for its answer once rather than before every send.
 */
export type Dx747Held = { image: { crc: number; state: Dx747State } | null; silent: boolean }

const heldByPorts = new WeakMap<AbortSignal, Dx747Held>()

/**
 * The holder for one pair of ports, named by `useMidi`'s port signal (`portReadSignal`), which it
 * replaces whenever a port changes or MIDI is switched off. A new device, or the same one after
 * it went away, so starts with nothing held, and its first read asks HELLO again.
 */
export function dx747HeldFor(ports: AbortSignal) {
  let held = heldByPorts.get(ports)
  if (!held) {
    held = { image: null, silent: false }
    heldByPorts.set(ports, held)
  }
  return held
}

/**
 * The parts as they are now: STATE_CRC, and the image only when its CRC differs from the one held.
 * The first read through a pair of ports asks HELLO first, so a unit on another protocol is never
 * read. Rejects with an `OfficialOpenReadError`, `cancelled` among its problems; `unexpected` for
 * any reply this release cannot read; and `no-reply` at once, sending nothing, once these ports'
 * unit has failed to answer.
 */
export async function readDx747State(
  link: OfficialOpenLink,
  held: Dx747Held,
  options: TransferReadOptions,
) {
  if (held.silent) {
    throw new OfficialOpenReadError('no-reply', 'DX747 did not answer through these ports.')
  }
  try {
    if (!held.image) {
      parseDx747Hello(await exchangeTransfer(link, helloCommand, makeDx747HelloRequest, options))
    }
    const crc = parseDx747StateCrc(
      await exchangeTransfer(link, stateCrcCommand, makeDx747StateCrcRequest, options),
    )
    if (held.image?.crc === crc) return held.image.state

    const image = await readTransferExport(
      link,
      makeDx747StateImageRequest,
      dx747StateImageSize,
      options,
    )
    const state = parseDx747StateImage(image)
    // The image may have changed between the check and the read, so it is kept by its own CRC.
    held.image = { crc: officialOpenCrc32(image), state }
    return state
  } catch (caughtError) {
    if (caughtError instanceof OfficialOpenReadError && caughtError.problem === 'no-reply') {
      held.silent = true
    }
    throw caughtError
  }
}
