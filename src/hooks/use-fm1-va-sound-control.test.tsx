// @vitest-environment jsdom

import { cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import type { Fm1Firmware } from '@/lib/fm1-firmware'
import { MidiLogStore } from '@/lib/midi-log-store'
import { makeFakeFm1Devices, makeFakeFm1Ports } from '@/test/fake-fm1-midi'

import { useFm1VaSoundControl } from './use-fm1-va-sound-control'

type Midi = Parameters<typeof useFm1VaSoundControl>[0]

afterEach(cleanup)

function makeMidi(ports: ReturnType<typeof makeFakeFm1Ports>, identity: string): Midi {
  const firmware: Fm1Firmware = { identity, kind: 'fm1-va' }
  const { outputs, selectedOutputId } = makeFakeFm1Devices(ports)
  return { channel: 3, firmware, logStore: new MidiLogStore([]), outputs, selectedOutputId }
}

describe('useFm1VaSoundControl', () => {
  it('sends CC 58, Algorithm, on the MIDI Channel to FM-1_102', () => {
    const ports = makeFakeFm1Ports()
    const { result } = renderHook(() => useFm1VaSoundControl(makeMidi(ports, 'FM-1_102')))

    expect(result.current.sendSoundControl(58, 124)).toBe(true)
    expect(ports.output.send).toHaveBeenCalledExactlyOnceWith(Uint8Array.of(0xb2, 58, 124))
  })

  it('sends nothing for CC 58 to a release before FM-1_102, which does not take it', () => {
    const ports = makeFakeFm1Ports()
    const { result } = renderHook(() => useFm1VaSoundControl(makeMidi(ports, 'FM-1_101')))

    expect(result.current.sendSoundControl(58, 124)).toBe(false)
    expect(ports.output.send).not.toHaveBeenCalled()
  })

  it('still sends the other sound settings to a release before FM-1_102', () => {
    const ports = makeFakeFm1Ports()
    const { result } = renderHook(() => useFm1VaSoundControl(makeMidi(ports, 'FM-1_101')))

    expect(result.current.sendSoundControl(74, 64)).toBe(true)
    expect(ports.output.send).toHaveBeenCalledExactlyOnceWith(Uint8Array.of(0xb2, 74, 64))
  })
})
