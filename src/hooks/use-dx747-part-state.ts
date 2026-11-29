import { useEffect, useState } from 'react'
import type { Input, Output } from 'webmidi'

import type { MidiController } from '@/hooks/use-midi'
import { readDx747Parts } from '@/lib/dx747-part-send'
import { partOnChannel, type Dx747PartOnChannel } from '@/lib/dx747-state'

type PartStateMidi = Pick<
  MidiController,
  | 'channel'
  | 'inputs'
  | 'logStore'
  | 'outputs'
  | 'portReadSignal'
  | 'queueEffectOrder'
  | 'selectedInputId'
  | 'selectedOutputId'
  | 'sysexAvailable'
  | 'trackDelivery'
>

/** Which part the note channel reaches, or `part` null when no part has it. */
type PartReading = {
  channel: number
  input: Input
  output: Output
  part: Dx747PartOnChannel | null
}

/**
 * Which DX747 part the note channel reaches, read from its state image through the ports `useMidi`
 * has selected: the part, null when no part has the channel, or undefined until a read answers
 * and whenever one cannot. It reads when the note channel or a port changes, when the tab becomes
 * visible again, and after each send, which may follow a change made on the FM1's panel. It never polls (docs/dx747-parts-plan.md, decision 3). Each read
 * takes one turn of the transfer queue, so it never lands between a send's check and its dump, and
 * belongs to the ports it started on: a port change, MIDI switched off, or unmounting cancels it,
 * and an answer that arrives after that is ignored. An unchanged unit costs one STATE_CRC.
 */
export function useDx747PartState(midi: PartStateMidi) {
  const { channel, logStore, portReadSignal, queueEffectOrder, sysexAvailable, trackDelivery } =
    midi
  const input = midi.inputs.find((device) => device.id === midi.selectedInputId)?.port
  const output = midi.outputs.find((device) => device.id === midi.selectedOutputId)?.port
  const [reading, setReading] = useState<PartReading | null>(null)
  const [visibleCount, setVisibleCount] = useState(0)

  useEffect(() => {
    const countVisible = () => {
      if (document.visibilityState === 'visible') setVisibleCount((count) => count + 1)
    }
    document.addEventListener('visibilitychange', countVisible)
    return () => document.removeEventListener('visibilitychange', countVisible)
  }, [])

  useEffect(() => {
    if (!input || !output || !sysexAvailable) return
    const read = new AbortController()
    // What these ports have learned, which `useMidi` replaces when a port changes or MIDI goes off.
    const ports = portReadSignal()

    // `queueEffectOrder` is named for its first user, V16's effect order, but it is the one way lazy
    // code takes a turn on `useMidi`'s shared transfer queue, cancelled by its signal. Taking that
    // turn keeps this read from landing between a send's check and its dump.
    queueEffectOrder(async () => {
      if (read.signal.aborted) return
      let part: Dx747PartOnChannel | null
      try {
        part = partOnChannel(
          await readDx747Parts(input, output, logStore.log, ports, read.signal),
          channel,
        )
      } catch {
        // No answer, or one this release cannot read: say nothing rather than guess.
        if (!read.signal.aborted) setReading(null)
        return
      }
      if (!read.signal.aborted) setReading({ channel, input, output, part })
    }, read.signal).catch(() => {
      // The queue dropped the read before its turn: the output changed or MIDI went off.
    })
    return () => read.abort()
  }, [
    channel,
    input,
    logStore,
    output,
    portReadSignal,
    queueEffectOrder,
    sysexAvailable,
    trackDelivery,
    visibleCount,
  ])

  // A reading holds only for the channel and ports it was made for.
  return reading?.channel === channel && reading.input === input && reading.output === output
    ? reading.part
    : undefined
}
