import { useCallback } from 'react'

import type { MidiController } from '@/hooks/use-midi'
import { resolveFirmwareProfile } from '@/lib/firmware-profile'
import { fm1VaAlgorithmController, makeFm1VaSoundControlMessage } from '@/lib/fm1-va-sound-control'
import { makeLogEntry } from '@/lib/midi'
import { midiActivity } from '@/lib/midi-activity'

type SoundControlMidi = Pick<
  MidiController,
  'channel' | 'firmware' | 'logStore' | 'outputs' | 'selectedOutputId'
>

/**
 * Sends FM-1+VA's sound-setting Control Changes on the MIDI Channel, through the output `useMidi`
 * has selected. It lives outside `useMidi`, which every page loads, so only the code that sets
 * Virtual Analog settings carries it. Each change goes straight to the output: it is an unsaved
 * edit on the FM1, like turning a knob, and only the latest value matters.
 */
export function useFm1VaSoundControl(midi: SoundControlMidi) {
  const { channel, firmware, logStore } = midi
  const output = midi.outputs.find((device) => device.id === midi.selectedOutputId)?.port
  const { capabilities } = resolveFirmwareProfile(firmware)
  const canSend = Boolean(output && capabilities.soundControls)
  const canSendAlgorithm = canSend && capabilities.algorithmControl

  /**
   * Sends `controller` = `value` and returns whether it went: CC 58, Algorithm, goes only to a
   * release that takes it. Throws a `RangeError` for a controller that is not a sound setting or a
   * value outside 0–127.
   */
  const sendSoundControl = useCallback(
    (controller: number, value: number) => {
      const message = makeFm1VaSoundControlMessage(controller, value, channel)
      if (!canSend || !output) return false
      if (controller === fm1VaAlgorithmController && !canSendAlgorithm) return false
      output.send(message)
      midiActivity.signal('out')
      logStore.append(
        makeLogEntry(
          'out',
          `Sent FM-1+VA sound CC ${controller} = ${value} on channel ${channel}.`,
          message,
        ),
      )
      return true
    },
    [canSend, canSendAlgorithm, channel, logStore, output],
  )

  return { canSend, sendSoundControl }
}
