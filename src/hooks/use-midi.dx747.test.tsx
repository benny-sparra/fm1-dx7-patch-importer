// @vitest-environment jsdom

import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { makeDx7SingleVoicePayload, unpackDx7Voice } from '@/lib/dx7'
import { makeDefaultFm1Effects, makeFm1EditorParameters } from '@/lib/fm1-effects'
import { PatchEditorSession } from '@/lib/patch-editor-session'
import { makeDemoVoices } from '@/lib/patch-library'
import {
  dx747EmulatorImage,
  dx747IdentityReply,
  dx747Reply,
  makeFakeFm1Ports,
} from '@/test/fake-fm1-midi'

import { useMidi } from './use-midi'

const webMidi = vi.hoisted(() => ({
  addListener: vi.fn((_event: string, _listener: () => void) => ({ remove: vi.fn() })),
  disable: vi.fn(async () => undefined),
  enable: vi.fn(async () => undefined),
  inputs: new Array<unknown>(),
  outputs: new Array<unknown>(),
  sysexEnabled: true,
}))

vi.mock('webmidi', () => ({ WebMidi: webMidi }))
vi.mock('@/lib/monitoring', () => ({ reportBankTransferFailure: vi.fn() }))

const voice = makeDemoVoices()[0]

// The emulator's unit of 2026-11-28: parts on channels 1–5, 7, and 8, part 8 with two layers and
// layer 2 framed, and no part on channel 6.
const image = dx747EmulatorImage()

// The send loads its module on first use. Loading it here keeps that real wait out of the tests,
// whose timers are simulated.
beforeAll(() => import('@/lib/dx747-part-send'))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  localStorage.clear()
  Object.defineProperty(navigator, 'requestMIDIAccess', { configurable: true, value: vi.fn() })
  Object.defineProperty(window, 'isSecureContext', { configurable: true, value: true })
  webMidi.inputs = []
  webMidi.outputs = []
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function dx747Fm1(dx747Image?: readonly number[]) {
  const ports = makeFakeFm1Ports({ dx747Image })
  // A real port answers after the query has gone, never inside the send. The fake's own reply comes
  // inside it, before `useMidi` sets its retry timer, which then asks three more times and settles
  // on unidentified once 3 s pass, as these tests let them.
  const answer = ports.output.send.getMockImplementation()
  ports.output.send.mockImplementation((data) => {
    answer?.(data)
    if (data[1] === 0x00 && data[2] === 0x32) {
      queueMicrotask(() => ports.input.receive(dx747IdentityReply))
    }
  })
  webMidi.inputs = [ports.input]
  webMidi.outputs = [ports.output]
  return ports
}

async function connect(channel: number) {
  localStorage.setItem('fm1-midi-channel', String(channel))
  const hook = renderHook(() => useMidi())
  await act(() => hook.result.current.connectMidi())
  expect(hook.result.current.firmware.kind).toBe('dx747')
  return hook
}

async function send(result: { current: ReturnType<typeof useMidi> }, ms = 100, announce = true) {
  let sent: Promise<boolean> | undefined
  act(() => {
    sent = result.current.sendVoice(voice, announce)
  })
  await act(() => vi.advanceTimersByTimeAsync(ms))
  return act(async () => sent)
}

/** The DX747 reads sent, by command number. */
function reads(output: ReturnType<typeof makeFakeFm1Ports>['output']) {
  return output.send.mock.calls.filter(([data]) => data[1] === 0x7d).map(([data]) => data[5])
}

describe('useMidi on DX747', () => {
  it('reads the parts, then sends the patch to the part on the note channel', async () => {
    const ports = dx747Fm1(image)
    const { result } = await connect(3)

    await expect(send(result)).resolves.toBe(true)
    expect(reads(ports.output)).toEqual([23, 24, 1, 2, 2, 2, 2, 2, 2, 6])
    expect(ports.output.sendSysex).toHaveBeenCalledExactlyOnceWith(
      0x43,
      makeDx7SingleVoicePayload(voice, 3),
    )
    expect(result.current.trackDelivery).toEqual({
      announce: true,
      delivery: {
        channel: 3,
        name: voice.name,
        part: { layer: 1, layers: 1, part: 3, voiceName: 'PIANO 1' },
        type: 'sent-to-part',
      },
    })
  })

  it('names the framed layer of a layered part', async () => {
    dx747Fm1(image)
    const { result } = await connect(8)

    await send(result)
    expect(result.current.trackDelivery?.delivery).toMatchObject({
      part: { layer: 2, layers: 2, part: 8 },
      type: 'sent-to-part',
    })
  })

  it('checks only the CRC for the next patch while the parts stay the same', async () => {
    const ports = dx747Fm1(image)
    const { result } = await connect(3)
    await send(result)
    ports.output.send.mockClear()

    await expect(send(result)).resolves.toBe(true)
    expect(reads(ports.output)).toEqual([24])
  })

  it('sends nothing to a channel no part has, and says so', async () => {
    const ports = dx747Fm1(image)
    const { result } = await connect(6)

    await expect(send(result)).resolves.toBe(false)
    expect(ports.output.sendSysex).not.toHaveBeenCalled()
    expect(result.current.trackDelivery?.delivery).toEqual({ channel: 6, type: 'no-part' })
  })

  it('sends the patch as before when DX747 does not answer the read', async () => {
    const ports = dx747Fm1()
    const { result } = await connect(6)

    await expect(send(result, 3_100)).resolves.toBe(true)
    expect(reads(ports.output)).toEqual([23, 23, 23])
    expect(ports.output.sendSysex).toHaveBeenCalledExactlyOnceWith(
      0x43,
      makeDx7SingleVoicePayload(voice, 6),
    )
    expect(result.current.trackDelivery?.delivery).toEqual({ channel: 6, type: 'sent-unread' })
  })

  it('sends the patch as before when the image is a version this release cannot read', async () => {
    const ports = dx747Fm1(image.with(0, 2))
    const { result } = await connect(6)

    await expect(send(result)).resolves.toBe(true)
    expect(ports.output.sendSysex).toHaveBeenCalledOnce()
    expect(result.current.trackDelivery?.delivery).toEqual({ channel: 6, type: 'sent-unread' })
  })

  it('trusts the opening check for a live edit, which goes as a dump without a read', async () => {
    const ports = dx747Fm1(image)
    const { result } = await connect(3)

    await expect(send(result, 100, false)).resolves.toBe(true)
    expect(reads(ports.output)).toEqual([])
    expect(ports.output.sendSysex).toHaveBeenCalledOnce()
  })

  it('cancels a read in flight, and sends nothing, when the output changes', async () => {
    const ports = dx747Fm1()
    const { result } = await connect(3)

    let sent: Promise<boolean> | undefined
    act(() => {
      sent = result.current.sendVoice(voice)
    })
    await act(() => vi.advanceTimersByTimeAsync(100))
    act(() => result.current.setSelectedOutputId(''))
    await act(() => vi.advanceTimersByTimeAsync(3_000))

    await expect(act(async () => sent)).resolves.toBe(false)
    expect(reads(ports.output)).toEqual([23])
    expect(ports.output.sendSysex).not.toHaveBeenCalled()
    expect(result.current.trackDelivery).toBeNull()
  })

  it('cancels a read in flight, and sends nothing, when MIDI is switched off', async () => {
    const ports = dx747Fm1()
    const { result } = await connect(3)

    let sent: Promise<boolean> | undefined
    act(() => {
      sent = result.current.sendVoice(voice)
    })
    await act(() => vi.advanceTimersByTimeAsync(100))
    await act(() => result.current.disconnectMidi())
    await act(() => vi.advanceTimersByTimeAsync(3_000))

    await expect(act(async () => sent)).resolves.toBe(false)
    expect(ports.output.sendSysex).not.toHaveBeenCalled()
  })

  it('ignores a reply that arrives after the read was cancelled', async () => {
    const ports = dx747Fm1()
    const { result } = await connect(3)

    let sent: Promise<boolean> | undefined
    act(() => {
      sent = result.current.sendVoice(voice)
    })
    await act(() => vi.advanceTimersByTimeAsync(100))
    const [[hello]] = ports.output.send.mock.calls.filter(([data]) => data[1] === 0x7d)
    act(() => result.current.setSelectedOutputId(''))
    await act(() => vi.advanceTimersByTimeAsync(100))
    // HELLO's answer, arriving after the read belonged to other ports.
    act(() => ports.input.receive(dx747Reply(hello, image) ?? []))
    await act(() => vi.advanceTimersByTimeAsync(3_000))

    await expect(act(async () => sent)).resolves.toBe(false)
    expect(ports.output.sendSysex).not.toHaveBeenCalled()
  })
  it('waits for a silent DX747 once, then sends at once until the ports change', async () => {
    const ports = dx747Fm1()
    const { result } = await connect(3)

    await expect(send(result, 3_100)).resolves.toBe(true)
    expect(reads(ports.output)).toEqual([23, 23, 23])
    ports.output.send.mockClear()
    ports.output.sendSysex.mockClear()

    // The next click asks nothing, so its dump goes without the wait.
    await expect(send(result, 10)).resolves.toBe(true)
    expect(reads(ports.output)).toEqual([])
    expect(ports.output.sendSysex).toHaveBeenCalledOnce()

    // Choosing the output again is new ports, which are asked again.
    act(() => result.current.setSelectedOutputId(''))
    act(() => result.current.setSelectedOutputId(ports.output.id))
    await act(() => vi.advanceTimersByTimeAsync(3_100))
    ports.output.send.mockClear()
    await send(result, 3_100)
    expect(reads(ports.output)).toEqual([23, 23, 23])
  })

  it('greets DX747 again after the ports change, rather than trusting the image held', async () => {
    const ports = dx747Fm1(image)
    const { result } = await connect(3)
    await send(result)

    act(() => result.current.setSelectedOutputId(''))
    act(() => result.current.setSelectedOutputId(ports.output.id))
    await act(() => vi.advanceTimersByTimeAsync(3_100))
    ports.output.send.mockClear()

    await expect(send(result)).resolves.toBe(true)
    expect(reads(ports.output)).toEqual([23, 24, 1, 2, 2, 2, 2, 2, 2, 6])
  })

  it('greets DX747 again after MIDI is switched off and on', async () => {
    const ports = dx747Fm1(image)
    const { result } = await connect(3)
    await send(result)

    await act(() => result.current.disconnectMidi())
    await act(() => result.current.connectMidi())
    await act(() => vi.advanceTimersByTimeAsync(100))
    ports.output.send.mockClear()

    await expect(send(result)).resolves.toBe(true)
    expect(reads(ports.output)[0]).toBe(23)
  })

  it('leaves the editor local after its patch reached no part, and checks again before a resend', async () => {
    const ports = dx747Fm1(image)
    const { result } = await connect(6)
    const session = new PatchEditorSession(
      makeFm1EditorParameters(unpackDx7Voice(voice), makeDefaultFm1Effects()),
      () => result.current,
    )

    session.synchronize('a-1')
    await act(() => vi.advanceTimersByTimeAsync(100))
    expect(session.getState().syncState).toBe('local')
    ports.output.send.mockClear()

    // An edit sends nothing while the editor is local, so nothing reaches channel 6.
    session.setParameter(134, 20, 31)
    await act(() => vi.advanceTimersByTimeAsync(100))
    expect(reads(ports.output)).toEqual([])

    // A resend is an opening send again, which checks the parts rather than trusting the first.
    void session.requestSync()
    await act(() => vi.advanceTimersByTimeAsync(100))
    expect(reads(ports.output)).toEqual([24])
    expect(ports.output.sendSysex).not.toHaveBeenCalled()
  })
})
