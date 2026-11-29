// @vitest-environment jsdom

import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Dx747PartStatus } from '@/components/midi/dx747-part-status'
import { ToastProvider } from '@/components/ui/toast'
import { setLocale } from '@/i18n'
import { MidiLogStore } from '@/lib/midi-log-store'
import { dx747EmulatorImage, makeFakeFm1Devices, makeFakeFm1Ports } from '@/test/fake-fm1-midi'

type Midi = ComponentProps<typeof Dx747PartStatus>['midi']

// The emulator's unit of 2026-11-28: parts on channels 1–5, 7, and 8, part 8 with two layers and
// layer 2 framed, and no part on channel 6.
const image = dx747EmulatorImage()

afterEach(async () => {
  cleanup()
  await setLocale('en-GB')
})

/** `dx747Image` null makes a unit that does not answer. */
function makeMidi(channel: number, dx747Image: readonly number[] | null = image) {
  const ports = makeFakeFm1Ports({ dx747Image: dx747Image ?? undefined })
  const portSignal = new AbortController().signal
  const midi: Midi = {
    ...makeFakeFm1Devices(ports),
    channel,
    logStore: new MidiLogStore([]),
    // One pair of ports for the test, which holds what its reads learn.
    portReadSignal: () => portSignal,
    queueEffectOrder: vi.fn<Midi['queueEffectOrder']>(async (run, signal) => {
      if (!signal.aborted) await run()
    }),
    sysexAvailable: true,
    trackDelivery: null,
  }
  return { midi, ports }
}

function renderStatus(midi: Midi) {
  const view = render(
    <ToastProvider>
      <Dx747PartStatus midi={midi} />
    </ToastProvider>,
  )
  const rerender = (next: Midi) =>
    view.rerender(
      <ToastProvider>
        <Dx747PartStatus midi={next} />
      </ToastProvider>,
    )
  return { ...view, rerender }
}

/** The DX747 reads sent, by command number. */
function reads(ports: ReturnType<typeof makeFakeFm1Ports>) {
  return ports.output.send.mock.calls.filter(([data]) => data[1] === 0x7d).map(([data]) => data[5])
}

describe('Dx747PartStatus', () => {
  it('says which part the note channel reaches', async () => {
    const { midi } = makeMidi(3)
    renderStatus(midi)

    expect(await screen.findByText('Patches go to part 3 on channel 3.')).toBeTruthy()
  })

  it('names the framed layer of a layered part', async () => {
    const { midi } = makeMidi(8)
    renderStatus(midi)

    expect(
      await screen.findByText('Patches go to part 8, layer 2 of 2, on channel 8.'),
    ).toBeTruthy()
  })

  it('says, in its live region, that no part has the note channel and how to fix it', async () => {
    const { midi } = makeMidi(6)
    renderStatus(midi)

    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toBe(
        'No DX747 part has note channel 6, so patches are not sent. Choose a part’s channel as the note channel in MIDI settings, or give a part channel 6 on the FM1.',
      ),
    )
  })

  it('reads again when the note channel changes, checking only the CRC', async () => {
    const { midi, ports } = makeMidi(3)
    const view = renderStatus(midi)
    await screen.findByText('Patches go to part 3 on channel 3.')
    ports.output.send.mockClear()

    view.rerender({ ...midi, channel: 8 })

    expect(
      await screen.findByText('Patches go to part 8, layer 2 of 2, on channel 8.'),
    ).toBeTruthy()
    expect(reads(ports)).toEqual([24])
  })

  it('reads again when the tab becomes visible, and not while it stays hidden', async () => {
    const { midi, ports } = makeMidi(3)
    renderStatus(midi)
    await screen.findByText('Patches go to part 3 on channel 3.')
    ports.output.send.mockClear()

    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
    expect(reads(ports)).toEqual([])

    visibility.mockReturnValue('visible')
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
    await waitFor(() => expect(reads(ports)).toEqual([24]))
    visibility.mockRestore()
  })

  it('reads again after a send, and confirms the part it reached in a notification', async () => {
    const { midi, ports } = makeMidi(8)
    const view = renderStatus(midi)
    await screen.findByText('Patches go to part 8, layer 2 of 2, on channel 8.')
    ports.output.send.mockClear()

    view.rerender({
      ...midi,
      trackDelivery: {
        announce: true,
        delivery: {
          channel: 8,
          name: 'E.PIANO 1',
          part: { layer: 2, layers: 2, part: 8, voiceName: 'PIANO 1' },
          type: 'sent-to-part',
        },
      },
    })

    expect(screen.getByText('Sent “E.PIANO 1” to part 8, layer 2 of 2.')).toBeTruthy()
    await waitFor(() => expect(reads(ports)).toEqual([24]))
  })

  it('confirms nothing for a send that did not announce itself', async () => {
    const { midi } = makeMidi(3)
    renderStatus({
      ...midi,
      trackDelivery: {
        announce: false,
        delivery: {
          channel: 3,
          name: 'E.PIANO 1',
          part: { layer: 1, layers: 1, part: 3, voiceName: 'PIANO 1' },
          type: 'sent-to-part',
        },
      },
    })

    await screen.findByText('Patches go to part 3 on channel 3.')
    expect(screen.queryByText(/Sent “E.PIANO 1”/)).toBeNull()
  })

  it('shows nothing when DX747 does not answer, unless a send found no part', async () => {
    vi.useFakeTimers()
    try {
      const { midi } = makeMidi(6, null)
      const view = renderStatus(midi)
      await act(() => vi.advanceTimersByTimeAsync(3_100))
      expect(view.container.textContent).toBe('')

      view.rerender({
        ...midi,
        trackDelivery: { announce: true, delivery: { channel: 6, type: 'no-part' } },
      })
      expect(screen.getByRole('status').textContent).toMatch(/^No DX747 part has note channel 6/)
    } finally {
      vi.useRealTimers()
    }
  })

  it('forgets the part when the output goes away, and stops listening when unmounted', async () => {
    const { midi, ports } = makeMidi(3)
    const view = renderStatus(midi)
    await screen.findByText('Patches go to part 3 on channel 3.')

    view.rerender({ ...midi, selectedOutputId: '' })
    expect(screen.queryByText('Patches go to part 3 on channel 3.')).toBeNull()

    view.unmount()
    expect(ports.input.addListener.mock.calls.length).toBe(
      ports.input.removeListener.mock.calls.length,
    )
  })

  it('ignores an answer that arrives after it was unmounted', async () => {
    vi.useFakeTimers()
    try {
      const { midi, ports } = makeMidi(3, null)
      const view = renderStatus(midi)
      await act(() => vi.advanceTimersByTimeAsync(10))
      const [[hello]] = ports.output.send.mock.calls.filter(([data]) => data[1] === 0x7d)
      view.unmount()

      const late = makeFakeFm1Ports({ dx747Image: image })
      late.input.addListener('midimessage', ({ data }) => ports.input.receive(data))
      expect(() => late.output.send(hello)).not.toThrow()
      await act(() => vi.advanceTimersByTimeAsync(3_100))
      expect(reads(ports)).toEqual([23])
    } finally {
      vi.useRealTimers()
    }
  })

  it('names the part in Ukrainian', async () => {
    await setLocale('uk')
    const { midi } = makeMidi(8)
    renderStatus(midi)

    expect(
      await screen.findByText('Патчі потрапляють на партію 8, шар 2 з 2, на каналі 8.'),
    ).toBeTruthy()
  })
})
