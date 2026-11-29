// @vitest-environment jsdom

import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { unpackDx7Voice } from '@/lib/dx7'
import { makeDefaultFm1Effects, makeFm1EditorParameters } from '@/lib/fm1-effects'
import { fm1IdentityQuery } from '@/lib/fm1-firmware'
import { makeFm1ParameterPayload } from '@/lib/midi'
import { midiActivity } from '@/lib/midi-activity'
import { PatchEditorSession } from '@/lib/patch-editor-session'
import { makeDemoVoices } from '@/lib/patch-library'
import {
  dx747EmulatorImage,
  dx747IdentityReply,
  feluccaIdentityReply,
  feluccaOrSloopIdentityReply,
  fm1VaIdentityReply,
  fmLabIdentityReply,
  makeFakeFm1Ports,
  mvaveIdentityReply,
  mvaveV16IdentityReply,
  officialOpenIdentityReply,
} from '@/test/fake-fm1-midi'

import { useMidi } from './use-midi'

const webMidi = vi.hoisted(() => ({
  addListener: vi.fn((_event: string, _listener: () => void) => ({ remove: vi.fn() })),
  disable: vi.fn(async () => undefined),
  enable: vi.fn(async () => undefined),
  inputs: [] as unknown[],
  outputs: [] as unknown[],
  sysexEnabled: true,
}))

vi.mock('webmidi', () => ({ WebMidi: webMidi }))
vi.mock('@/lib/monitoring', () => ({ reportBankTransferFailure: vi.fn() }))

const voice = makeDemoVoices()[0]
/** The algorithm, 0–31, in DX7 voice parameter order. */
const dx7AlgorithmParameter = 134

// DX747's send loads its module on first use; loading it here keeps that real wait out of the
// tests, whose timers are simulated.
beforeAll(() => import('@/lib/dx747-part-send'))

beforeEach(() => {
  // The identity query waits a second for each answer and a patch sent as parameter changes takes
  // several seconds through the transfer queue, so time is simulated.
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  localStorage.clear()
  Object.defineProperty(navigator, 'requestMIDIAccess', { configurable: true, value: vi.fn() })
  Object.defineProperty(window, 'isSecureContext', { configurable: true, value: true })
  webMidi.addListener.mockClear()
  webMidi.inputs = []
  webMidi.outputs = []
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  delete window.umami
})

async function connect(ports: { input?: unknown; output: unknown }) {
  webMidi.inputs = ports.input ? [ports.input] : []
  webMidi.outputs = [ports.output]
  const hook = renderHook(() => useMidi())
  await act(() => hook.result.current.connectMidi())
  return hook
}

function identityQueries(output: ReturnType<typeof makeFakeFm1Ports>['output']) {
  return output.send.mock.calls.filter(([data]) => data[1] === 0x00 && data[2] === 0x32)
}

function logMessages(result: { current: ReturnType<typeof useMidi> }) {
  return result.current.logStore.getSnapshot().map(({ direction, message }) => [direction, message])
}

describe('useMidi firmware identification', () => {
  it('asks the FM1 which firmware it runs with the identity query', async () => {
    const ports = makeFakeFm1Ports({ reply: mvaveIdentityReply })

    await connect(ports)

    expect(ports.output.send).toHaveBeenCalledExactlyOnceWith(fm1IdentityQuery)
  })

  it('lights the OUT activity LED as it asks which firmware the FM1 runs', async () => {
    const signal = vi.spyOn(midiActivity, 'signal')

    await connect(makeFakeFm1Ports())

    expect(signal).toHaveBeenCalledExactlyOnceWith('out')
    signal.mockRestore()
  })

  it('identifies M-VAVE firmware from its answer', async () => {
    const { result } = await connect(makeFakeFm1Ports({ reply: mvaveIdentityReply }))

    expect(result.current.firmware).toEqual({ identity: 'FM-1_015', kind: 'mvave' })
    expect(logMessages(result)).toContainEqual([
      'system',
      'The FM1 runs M-VAVE firmware FM-1_015. Patches go to its edit buffer.',
    ])
  })

  it('identifies FM-1+VA firmware from its answer', async () => {
    const { result } = await connect(makeFakeFm1Ports({ reply: fm1VaIdentityReply }))

    expect(result.current.firmware).toEqual({ identity: 'FM-1_089', kind: 'fm1-va' })
  })

  it('identifies Felucca firmware and says in the log that it ignores patches', async () => {
    const { result } = await connect(makeFakeFm1Ports({ reply: feluccaIdentityReply }))

    expect(result.current.firmware).toEqual({ identity: 'FM-1_904', kind: 'felucca' })
    expect(logMessages(result)).toContainEqual([
      'system',
      'The FM1 runs Felucca firmware FM-1_904, which ignores DX7 patches, so the parameter changes sent to it have no effect.',
    ])
  })

  it('says in the log that FM-1_900 may be Felucca or SLOOP', async () => {
    const { result } = await connect(makeFakeFm1Ports({ reply: feluccaOrSloopIdentityReply }))

    expect(result.current.firmware).toEqual({ identity: 'FM-1_900', kind: 'felucca' })
    expect(logMessages(result)).toContainEqual([
      'system',
      'The FM1 runs Felucca or SLOOP firmware FM-1_900, a name both report, and either ignores DX7 patches, so the parameter changes sent to it have no effect.',
    ])
  })

  it('identifies M-VAVE’s Official Open and says in the log where patches go', async () => {
    const { result } = await connect(makeFakeFm1Ports({ reply: officialOpenIdentityReply }))

    expect(result.current.firmware).toEqual({ identity: 'FM-1_8000012', kind: 'official-open' })
    expect(logMessages(result)).toContainEqual([
      'system',
      "Firmware FM-1_8000012 is M-VAVE's Official Open, an eight-track groovebox. Patches go to the note channel's track once it says that track runs DX7, and no bank, Program Change, or effect controller is sent.",
    ])
  })

  it('identifies DX747, not Official Open, and says in the log where patches go', async () => {
    const { result } = await connect(makeFakeFm1Ports({ reply: dx747IdentityReply }))

    expect(result.current.firmware).toEqual({ identity: 'FM-1_8747747', kind: 'dx747' })
    expect(logMessages(result)).toContainEqual([
      'system',
      'The FM1 runs DX747 firmware FM-1_8747747. Patches go to the part on the note channel, and nothing is sent to a channel no part has. No bank, Program Change, or effect controller is sent.',
    ])
  })

  it('identifies FM Lab, not Felucca, and says in the log where patches go', async () => {
    const { result } = await connect(makeFakeFm1Ports({ reply: fmLabIdentityReply }))

    expect(result.current.firmware).toEqual({ identity: 'FM-1_974', kind: 'fm-lab' })
    expect(logMessages(result)).toContainEqual([
      'system',
      'The FM1 runs FM Lab firmware FM-1_974. Patches go to its editor as unsaved edits, and a bank replaces the user bank it is on. No Program Change or effect controller is sent.',
    ])
  })

  it('stays checking until the FM1 answers', async () => {
    const { result } = await connect(makeFakeFm1Ports())

    expect(result.current.firmware).toEqual({ kind: 'checking' })
  })

  it('asks three times, a second apart, then leaves an FM1 that does not answer unidentified', async () => {
    const ports = makeFakeFm1Ports()
    const { result } = await connect(ports)

    await act(() => vi.advanceTimersByTimeAsync(3000))

    expect(identityQueries(ports.output)).toHaveLength(3)
    expect(result.current.firmware).toEqual({ kind: 'unidentified' })
  })

  it('does not ask without an input to hear the answer', async () => {
    const { output } = makeFakeFm1Ports({ reply: mvaveIdentityReply })
    const { result } = await connect({ output })

    expect(output.send).not.toHaveBeenCalled()
    expect(result.current.firmware).toEqual({ kind: 'unidentified' })
  })

  it('asks again when the FM1 reconnects, as it may have been updated while away', async () => {
    const { result } = await connect(makeFakeFm1Ports({ reply: mvaveIdentityReply }))
    const updated = makeFakeFm1Ports({ reply: fm1VaIdentityReply })
    webMidi.inputs = [updated.input]
    webMidi.outputs = [updated.output]
    const portsChanged = webMidi.addListener.mock.calls.findLast(
      ([event]) => event === 'portschanged',
    )

    act(() => portsChanged?.[1]())

    expect(updated.output.send).toHaveBeenCalledWith(fm1IdentityQuery)
    expect(result.current.firmware).toEqual({ identity: 'FM-1_089', kind: 'fm1-va' })
  })

  it('checks the firmware again when the same ports come back, rather than trusting the old answer', async () => {
    const ports = makeFakeFm1Ports({ reply: mvaveIdentityReply })
    const { result } = await connect(ports)
    replugSilently(ports)

    expect(identityQueries(ports.output)).toHaveLength(2)
    expect(result.current.firmware).toEqual({ kind: 'checking' })
  })

  it('checks the firmware again when its output is chosen again after another, rather than trusting the old answer', async () => {
    const ports = makeFakeFm1Ports({ reply: mvaveIdentityReply })
    const other = { ...makeFakeFm1Ports().output, id: 'other-out', name: 'Other synth' }
    webMidi.inputs = [ports.input]
    webMidi.outputs = [ports.output, other]
    const { result } = renderHook(() => useMidi())
    await act(() => result.current.connectMidi())
    expect(result.current.firmware).toMatchObject({ kind: 'mvave' })
    ports.output.send.mockImplementation(() => undefined)

    act(() => result.current.setSelectedOutputId('other-out'))
    act(() => result.current.setSelectedOutputId('fm1-out'))

    expect(result.current.firmware).toEqual({ kind: 'checking' })
  })

  it('checks the firmware again when MIDI is switched off and on with the same ports', async () => {
    const ports = makeFakeFm1Ports({ reply: mvaveIdentityReply })
    const { result } = await connect(ports)
    ports.output.send.mockImplementation(() => undefined)

    await act(() => result.current.disconnectMidi())
    await act(() => result.current.connectMidi())

    expect(identityQueries(ports.output)).toHaveLength(2)
    expect(result.current.firmware).toEqual({ kind: 'checking' })
  })
})

/**
 * Unplugs the FM1 and plugs it back in. WebMidi hands back the same port objects when a device
 * returns, and the FM1 stays silent, as one flashed with other firmware while away may be at first.
 */
function replugSilently(ports: ReturnType<typeof makeFakeFm1Ports>) {
  const portsChanged = webMidi.addListener.mock.calls.findLast(
    ([event]) => event === 'portschanged',
  )
  webMidi.inputs = []
  webMidi.outputs = []
  act(() => portsChanged?.[1]())
  ports.output.send.mockImplementation(() => undefined)
  webMidi.inputs = [ports.input]
  webMidi.outputs = [ports.output]
  act(() => portsChanged?.[1]())
}

describe('useMidi firmware analytics', () => {
  function trackFirmwareEvents() {
    const track = vi.fn()
    window.umami = { track }
    return () => track.mock.calls.filter(([name]) => name === 'fm1_identified')
  }

  it('reports M-VAVE firmware by its family, without its name', async () => {
    const firmwareEvents = trackFirmwareEvents()

    await connect(makeFakeFm1Ports({ reply: mvaveIdentityReply }))

    expect(firmwareEvents()).toEqual([['fm1_identified', { firmware: 'mvave' }]])
  })

  it('reports FM-1+VA firmware by its family, without its name', async () => {
    const firmwareEvents = trackFirmwareEvents()

    await connect(makeFakeFm1Ports({ reply: fm1VaIdentityReply }))

    expect(firmwareEvents()).toEqual([['fm1_identified', { firmware: 'fm1-va' }]])
  })

  it('reports Felucca firmware by its family, without its name', async () => {
    const firmwareEvents = trackFirmwareEvents()

    await connect(makeFakeFm1Ports({ reply: feluccaIdentityReply }))

    expect(firmwareEvents()).toEqual([['fm1_identified', { firmware: 'felucca' }]])
  })

  it('reports Official Open by its family, without its name', async () => {
    const firmwareEvents = trackFirmwareEvents()

    await connect(makeFakeFm1Ports({ reply: officialOpenIdentityReply }))

    expect(firmwareEvents()).toEqual([['fm1_identified', { firmware: 'official-open' }]])
  })

  it('reports FM Lab by its family, without its name', async () => {
    const firmwareEvents = trackFirmwareEvents()

    await connect(makeFakeFm1Ports({ reply: fmLabIdentityReply }))

    expect(firmwareEvents()).toEqual([['fm1_identified', { firmware: 'fm-lab' }]])
  })

  it('reports DX747 by its family, without its name', async () => {
    const firmwareEvents = trackFirmwareEvents()

    await connect(makeFakeFm1Ports({ reply: dx747IdentityReply }))

    expect(firmwareEvents()).toEqual([['fm1_identified', { firmware: 'dx747' }]])
  })

  it('reports nothing while the FM1 has not answered', async () => {
    const firmwareEvents = trackFirmwareEvents()

    await connect(makeFakeFm1Ports())

    expect(firmwareEvents()).toEqual([])
  })

  it('reports an FM1 that never answers as unidentified, once', async () => {
    const firmwareEvents = trackFirmwareEvents()

    await connect(makeFakeFm1Ports())
    await act(() => vi.advanceTimersByTimeAsync(3000))

    expect(firmwareEvents()).toEqual([['fm1_identified', { firmware: 'unidentified' }]])
  })

  it('reports each firmware family once per page load, however often the FM1 reconnects', async () => {
    const firmwareEvents = trackFirmwareEvents()
    await connect(makeFakeFm1Ports({ reply: mvaveIdentityReply }))
    const portsChanged = webMidi.addListener.mock.calls.findLast(
      ([event]) => event === 'portschanged',
    )

    for (const reply of [mvaveIdentityReply, fm1VaIdentityReply, mvaveIdentityReply]) {
      const reconnected = makeFakeFm1Ports({ reply })
      webMidi.inputs = [reconnected.input]
      webMidi.outputs = [reconnected.output]
      act(() => portsChanged?.[1]())
    }

    expect(firmwareEvents()).toEqual([
      ['fm1_identified', { firmware: 'mvave' }],
      ['fm1_identified', { firmware: 'fm1-va' }],
    ])
  })

  it('reports nothing without an input, as the FM1 was never asked', async () => {
    const firmwareEvents = trackFirmwareEvents()
    const { output } = makeFakeFm1Ports({ reply: mvaveIdentityReply })

    await connect({ output })

    expect(firmwareEvents()).toEqual([])
  })
})

describe('useMidi patch sends by firmware', () => {
  it('sends a patch to FM-1+VA as its 155 parameter changes, not a single-voice dump', async () => {
    const ports = makeFakeFm1Ports({ reply: fm1VaIdentityReply })
    const { result } = await connect(ports)

    const sent = result.current.sendVoice(voice)
    await act(() => vi.advanceTimersByTimeAsync(10_000))

    await expect(sent).resolves.toBe(true)
    const values = unpackDx7Voice(voice)
    expect(ports.output.sendSysex.mock.calls).toEqual(
      Array.from(values, (value, parameter) => [0x43, makeFm1ParameterPayload(parameter, value)]),
    )
    expect(logMessages(result)).toContainEqual([
      'out',
      `Sent ${voice.name} as parameter changes, an unsaved edit of the selected preset. Save on the FM1 to store it.`,
    ])
  })

  it('sends a patch to FM Lab as one single-voice dump, with no Program Change or effects', async () => {
    const ports = makeFakeFm1Ports({ reply: fmLabIdentityReply })
    const { result } = await connect(ports)

    const sent = result.current.sendVoice(voice)
    await act(() => vi.advanceTimersByTimeAsync(100))

    await expect(sent).resolves.toBe(true)
    expect(ports.output.sendSysex).toHaveBeenCalledTimes(1)
    expect(ports.output.sendSysex.mock.calls[0][0]).toBe(0x43)
    // Nothing but the identity query goes out as a short message: no Program Change, no effect.
    expect(ports.output.send).toHaveBeenCalledTimes(identityQueries(ports.output).length)
    expect(logMessages(result)).toContainEqual([
      'out',
      `Sent ${voice.name}. It is an unsaved edit: press SAVE on the FM1 to keep it.`,
    ])
  })

  it('sends FM Lab a bank as one DX7 bulk dump and says where it goes', async () => {
    const ports = makeFakeFm1Ports({ reply: fmLabIdentityReply })
    const { result } = await connect(ports)

    const sent = result.current.sendBank('A', makeDemoVoices())
    await act(() => vi.advanceTimersByTimeAsync(1000))

    await expect(sent).resolves.toEqual({ ok: true })
    expect(ports.output.sendSysex).toHaveBeenCalledTimes(1)
    expect(ports.output.sendSysex.mock.calls[0][0]).toBe(0x43)
    expect(logMessages(result)).toContainEqual([
      'out',
      'Sent bank A. FM Lab saves it in the user bank it is on.',
    ])
  })

  it('sends a patch to DX747 as one single-voice dump on the note channel, and no bank', async () => {
    const ports = makeFakeFm1Ports({ dx747Image: dx747EmulatorImage(), reply: dx747IdentityReply })
    const { result } = await connect(ports)

    const sent = result.current.sendVoice(voice)
    await act(() => vi.advanceTimersByTimeAsync(100))

    await expect(sent).resolves.toBe(true)
    expect(ports.output.sendSysex).toHaveBeenCalledTimes(1)
    expect(ports.output.sendSysex.mock.calls[0][0]).toBe(0x43)
    // Nothing but the identity query and the part reads goes out: no Program Change, no effect.
    expect(
      ports.output.send.mock.calls.filter(([data]) => data[1] !== 0x7d && data[1] !== 0x00),
    ).toEqual([])
    expect(logMessages(result)).toContainEqual([
      'out',
      `Sent ${voice.name} to part 1 on channel 1, an unsaved edit.`,
    ])

    ports.output.sendSysex.mockClear()
    await expect(result.current.sendBank('A', makeDemoVoices())).resolves.toEqual({
      ok: false,
      reason: 'unsupported',
    })
    expect(ports.output.sendSysex).not.toHaveBeenCalled()
  })

  it('sends a slot click and every editor edit to DX747 as dumps on the note channel, never channel 1', async () => {
    // Part 1 moved to channel 12, as in the emulator's run 4.
    const ports = makeFakeFm1Ports({
      dx747Image: dx747EmulatorImage().with(16, 12),
      reply: dx747IdentityReply,
    })
    const { result } = await connect(ports)
    act(() => result.current.setChannel(12))
    ports.output.sendSysex.mockClear()

    // A slot click.
    await act(async () => {
      const sent = result.current.sendVoice(voice)
      await vi.advanceTimersByTimeAsync(100)
      await expect(sent).resolves.toBe(true)
    })
    // The editor opening on the patch, then a change of algorithm.
    const session = new PatchEditorSession(
      makeFm1EditorParameters(unpackDx7Voice(voice), makeDefaultFm1Effects()),
      () => result.current,
    )
    session.synchronize('a-1')
    await act(() => vi.advanceTimersByTimeAsync(100))
    expect(session.getState().syncState).toBe('live')
    session.setParameter(dx7AlgorithmParameter, 20, 31)
    await act(() => vi.advanceTimersByTimeAsync(100))

    const payloads = ports.output.sendSysex.mock.calls.map(([, payload]) => payload)
    expect(payloads.length).toBeGreaterThanOrEqual(3)
    // F0 43 0B 00 01 1B: a single-voice dump on channel 12, and no F0 43 10 parameter change.
    expect(payloads.every((payload) => payload[0] === 0x0b && payload[3] === 0x1b)).toBe(true)
    expect(payloads.at(-1)?.[4 + dx7AlgorithmParameter]).toBe(20)
  })

  it('sends a patch as parameter changes while the firmware is still being checked', async () => {
    const ports = makeFakeFm1Ports()
    const { result } = await connect(ports)

    const sent = result.current.sendVoice(voice)
    await act(() => vi.advanceTimersByTimeAsync(10_000))

    await expect(sent).resolves.toBe(true)
    expect(ports.output.sendSysex).toHaveBeenCalledTimes(155)
    expect(ports.output.sendSysex.mock.calls.every(([, payload]) => payload[0] === 0x10)).toBe(true)
  })

  it('sends a patch as parameter changes to a returning FM1 until it answers again', async () => {
    const ports = makeFakeFm1Ports({ reply: mvaveIdentityReply })
    const { result } = await connect(ports)
    replugSilently(ports)

    const sent = result.current.sendVoice(voice)
    await act(() => vi.advanceTimersByTimeAsync(10_000))

    await expect(sent).resolves.toBe(true)
    expect(ports.output.sendSysex).toHaveBeenCalledTimes(155)
    expect(ports.output.sendSysex.mock.calls.every(([, payload]) => payload[0] === 0x10)).toBe(true)
  })

  it('sends a patch as parameter changes to an FM1 that could not be identified', async () => {
    const { output } = makeFakeFm1Ports()
    const { result } = await connect({ output })

    const sent = result.current.sendVoice(voice)
    await act(() => vi.advanceTimersByTimeAsync(10_000))

    await expect(sent).resolves.toBe(true)
    expect(output.sendSysex).toHaveBeenCalledTimes(155)
  })

  it('lets a newer patch replace the parameter changes of one still waiting to be sent', async () => {
    const ports = makeFakeFm1Ports({ reply: fm1VaIdentityReply })
    const { result } = await connect(ports)
    const [first, second] = makeDemoVoices()

    const sentFirst = result.current.sendVoice(first)
    const sentSecond = result.current.sendVoice(second)
    await act(() => vi.advanceTimersByTimeAsync(20_000))

    await expect(Promise.all([sentFirst, sentSecond])).resolves.toEqual([true, true])
    // Only the first patch's first parameter went out before the second patch arrived. The second
    // replaced every change still waiting, so the FM1 ends with the second patch, not a mixture.
    expect(ports.output.sendSysex.mock.calls.length).toBeLessThan(2 * 155)
    const last = new Map(
      ports.output.sendSysex.mock.calls.map(([, payload]) => [
        payload[1] * 128 + payload[2],
        payload[3],
      ]),
    )
    expect(Array.from({ length: 155 }, (_, parameter) => last.get(parameter))).toEqual([
      ...unpackDx7Voice(second),
    ])
  })
})

describe('useMidi effect controllers by firmware', () => {
  it('sends Official Open no effect controller, which it takes as a track’s volume or pan', async () => {
    const ports = makeFakeFm1Ports({ reply: officialOpenIdentityReply })
    const { result } = await connect(ports)

    expect(result.current.sendEffectParameter(7, 100)).toBe(false)
    await expect(result.current.sendEffectSettings(new Uint8Array(24))).resolves.toBe(true)
    await act(() => vi.advanceTimersByTimeAsync(1_000))

    expect(ports.output.sendControlChange).not.toHaveBeenCalled()
  })

  it('sends M-VAVE’s V16 the effect parameters at CC 70–93, where it moved them', async () => {
    const ports = makeFakeFm1Ports({ reply: mvaveV16IdentityReply })
    const { result } = await connect(ports)
    expect(result.current.firmware).toEqual({ identity: 'FM-1_016', kind: 'mvave' })

    expect(result.current.sendEffectParameter(2, 107)).toBe(true)
    expect(result.current.sendEffectParameter(7, 100)).toBe(true)
    await act(() => vi.advanceTimersByTimeAsync(1_000))

    expect(ports.output.sendControlChange.mock.calls).toEqual([
      [72, 107, { channels: 2 }],
      [77, 100, { channels: 2 }],
    ])
  })

  it('sends V16 a whole effect unit at CC 70–93', async () => {
    const ports = makeFakeFm1Ports({ reply: mvaveV16IdentityReply })
    const { result } = await connect(ports)

    const sent = result.current.sendEffectSettings(new Uint8Array(24))
    await act(() => vi.advanceTimersByTimeAsync(1_000))
    await expect(sent).resolves.toBe(true)

    expect(ports.output.sendControlChange.mock.calls.map(([controller]) => controller)).toEqual(
      Array.from({ length: 24 }, (_, parameter) => 70 + parameter),
    )
  })

  it('lets the FX probe send V16’s CC 70–93, and not CC 0–23, outside V16 research', async () => {
    const ports = makeFakeFm1Ports({ reply: mvaveV16IdentityReply })
    const { result } = await connect(ports)

    expect(result.current.sendEffectDiagnosticControl(77, 127)).toBe(true)
    expect(result.current.sendEffectDiagnosticControl(7, 0)).toBe(false)
    await act(() => vi.advanceTimersByTimeAsync(1_000))

    expect(ports.output.sendControlChange.mock.calls).toEqual([[77, 127, { channels: 2 }]])
  })

  it('sends V16’s CC 70–93 from the FX probe’s V16 research mode', async () => {
    const ports = makeFakeFm1Ports({ reply: mvaveV16IdentityReply })
    const { result } = await connect(ports)

    expect(result.current.sendEffectDiagnosticControl(74, 64, 'v16-research')).toBe(true)
    expect(result.current.sendEffectDiagnosticControl(7, 0, 'v16-research')).toBe(true)
    await act(() => vi.advanceTimersByTimeAsync(1_000))

    expect(ports.output.sendControlChange.mock.calls).toEqual([
      [74, 64, { channels: 2 }],
      [7, 0, { channels: 2 }],
    ])
  })

  it('keeps the FX probe to what the profile offers outside V16 research', async () => {
    const v16 = makeFakeFm1Ports({ reply: mvaveV16IdentityReply })
    const { result } = await connect(v16)
    expect(result.current.sendEffectDiagnosticControl(7, 0)).toBe(false)
    cleanup()

    const v15 = makeFakeFm1Ports({ reply: mvaveIdentityReply })
    const v15Result = (await connect(v15)).result
    expect(v15Result.current.sendEffectDiagnosticControl(74, 64)).toBe(false)
    await act(() => vi.advanceTimersByTimeAsync(1_000))

    expect(v16.output.sendControlChange).not.toHaveBeenCalled()
    expect(v15.output.sendControlChange).not.toHaveBeenCalled()
  })

  it('still sends V15 the effect controllers', async () => {
    const ports = makeFakeFm1Ports({ reply: mvaveIdentityReply })
    const { result } = await connect(ports)

    expect(result.current.sendEffectParameter(7, 100)).toBe(true)
    await act(() => vi.advanceTimersByTimeAsync(1_000))

    expect(ports.output.sendControlChange).toHaveBeenCalledWith(7, 100, { channels: 2 })
  })

  it('sends the effect controllers while the firmware is still being checked', async () => {
    const ports = makeFakeFm1Ports()
    const { result } = await connect(ports)

    expect(result.current.sendEffectParameter(7, 100)).toBe(true)
    await act(() => vi.advanceTimersByTimeAsync(1_000))

    expect(ports.output.sendControlChange).toHaveBeenCalledWith(7, 100, { channels: 2 })
  })
})
