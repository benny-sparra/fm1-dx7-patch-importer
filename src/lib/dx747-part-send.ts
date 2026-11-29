import type { Input, Output } from 'webmidi'

import { makeDx7SingleVoicePayload, makeYamahaSysexMessage, type Dx7Voice } from '@/lib/dx7'
import {
  dx747HeldFor,
  partOnChannel,
  readDx747State,
  type Dx747PartOnChannel,
  type Dx747State,
} from '@/lib/dx747-state'
import type { MidiLogEntry } from '@/lib/midi'
import type { MidiTransferQueue } from '@/lib/midi-transfer-queue'
import { makeOfficialOpenLink, takeOfficialOpenToken } from '@/lib/official-open-link'
import { OfficialOpenReadError } from '@/lib/official-open-transfer'

/**
 * Sending a patch to a part of DX747, which `useMidi` loads the first time a slot click or the
 * editor's opening send reaches DX747, so the entry carries none of it. DX747 puts a dump in the
 * framed layer of the part on the dump's channel and drops it when no part has that channel
 * (docs/dx747-research.md, "Checked in an emulator"), so the state image is checked first, in the
 * same turn of the transfer queue as the dump: a second click cannot land between them.
 */

/** What became of a patch sent to DX747. */
export type Dx747PartDelivery =
  /** The dump went to `part`'s framed layer. */
  | { channel: number; name: string; part: Dx747PartOnChannel; type: 'sent-to-part' }
  /** No part has the note channel, so nothing was sent. */
  | { channel: number; type: 'no-part' }
  /** The FM1 did not say, or said in a way this release cannot read, so the dump went anyway. */
  | { channel: number; type: 'sent-unread' }
  /** The ports changed or MIDI was switched off first. */
  | { type: 'cancelled' }
  /** The dump could not be built or sent. */
  | { type: 'failed' }

type PartSend = {
  channel: number
  input: Input | undefined
  log: Log
  output: Output
  queue: MidiTransferQueue
  /** Sends the voice's dump on the channel, as `sendDx7Voice` does. */
  sendDump: () => void
  /** Aborted when the ports change or MIDI is switched off. */
  signal: AbortSignal
  voice: Dx7Voice
}

type Log = (direction: MidiLogEntry['direction'], message: string, data?: Uint8Array) => void

/**
 * DX747's parts as they are now, through `input` and `output`, with the image read logged as it
 * starts and ends but not each check or chunk. `ports` is `useMidi`'s signal for these ports,
 * which keeps what they have learned (`dx747HeldFor`); `signal` cancels this read. Call it inside
 * a turn of the transfer queue.
 */
export async function readDx747Parts(
  input: Input,
  output: Output,
  log: Log,
  ports: AbortSignal,
  signal: AbortSignal,
): Promise<Dx747State> {
  const link = makeOfficialOpenLink(input, output, (request) => {
    if (request[5] === 1) log('out', 'Asked DX747 which part each channel reaches.', request)
  })
  const held = dx747HeldFor(ports)
  const before = held.image
  const state = await readDx747State(link, held, { signal, takeToken: takeOfficialOpenToken })
  if (held.image !== before) {
    const parts = state.parts.map(({ channel, part }) => `part ${part} on ${channel}`).join(', ')
    log('in', `DX747 has ${parts || 'no parts'}.`)
  }
  return state
}

/** How a part and its framed layer read in the MIDI log. */
function partLogName({ layer, layers, part }: Dx747PartOnChannel) {
  return layers > 1 ? `part ${part}, layer ${layer} of ${layers}` : `part ${part}`
}

/**
 * Sends `voice` to the part on `channel` as a DX7 single-voice dump, after the state image shows a
 * part there. Sends nothing to a channel no part has; sends the dump as before when the FM1 does
 * not answer, since the read is only a guide and the dump is harmless. Resolves with what
 * happened rather than rejecting.
 */
export async function sendVoiceToDx747Part({
  channel,
  input,
  log,
  output,
  queue,
  sendDump,
  signal,
  voice,
}: PartSend): Promise<Dx747PartDelivery> {
  let message: Uint8Array
  try {
    message = makeYamahaSysexMessage(makeDx7SingleVoicePayload(voice, channel))
  } catch (caughtError) {
    log('system', caughtError instanceof Error ? caughtError.message : 'Patch transfer failed.')
    return { type: 'failed' }
  }

  let delivery: Dx747PartDelivery = { type: 'cancelled' }
  try {
    await queue.enqueue(async () => {
      let part: Dx747PartOnChannel | null | undefined
      if (input) {
        try {
          part = partOnChannel(await readDx747Parts(input, output, log, signal, signal), channel)
        } catch (caughtError) {
          if (caughtError instanceof OfficialOpenReadError && caughtError.problem === 'cancelled') {
            return
          }
          if (caughtError instanceof Error) log('system', caughtError.message)
        }
      }
      // The ports may have changed while the answer was on its way.
      if (signal.aborted) return

      if (part === null) {
        log(
          'system',
          `${voice.name} was not sent: no DX747 part has channel ${channel}. Choose a part's channel as the note channel, or give a part channel ${channel} on the FM1.`,
        )
        delivery = { channel, type: 'no-part' }
        return
      }

      sendDump()
      if (part) {
        log(
          'out',
          `Sent ${voice.name} to ${partLogName(part)} on channel ${channel}, an unsaved edit.`,
          message,
        )
        delivery = { channel, name: voice.name, part, type: 'sent-to-part' }
      } else {
        log(
          'out',
          `Sent ${voice.name} on channel ${channel} without knowing its part. It is an unsaved edit of the part on that channel.`,
          message,
        )
        delivery = { channel, type: 'sent-unread' }
      }
    })
  } catch (caughtError) {
    // Switching MIDI off or changing output dropped it before its turn, or the port refused it.
    const failed = caughtError instanceof Error ? caughtError.message : 'Patch transfer failed.'
    log('system', `${voice.name} was not sent. ${failed}`)
    return { type: 'failed' }
  }
  return delivery
}
