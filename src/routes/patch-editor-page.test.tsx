// @vitest-environment jsdom

import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ComponentProps, useState } from 'react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { setLocale } from '@/i18n'
import type { Patch } from '@/data/patches'
import { dx7PackedVoiceSize, unpackDx7Voice } from '@/lib/dx7'
import type { Fm1Firmware } from '@/lib/fm1-firmware'
import { parseFm1VaReply } from '@/lib/fm1-va-sysex'
import { getEffectParameterDefinition, resolveOperatorParameterIndex } from '@/lib/fm1-parameters'
import type { CopiedOperator } from '@/lib/operator-clipboard'
import { capturedVirtualAnalogDistortionReply } from '@/test/fm1-va-captures'
import { PatchEditorPage } from '@/routes/patch-editor-page'
import { renderWithToasts } from '@/test/render-with-toasts'

type EditorMidi = ComponentProps<typeof PatchEditorPage>['midi']

beforeAll(() => {
  window.scrollTo = vi.fn()
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close() {
    this.open = false
  }
})

afterEach(() => {
  cleanup()
  delete window.umami
})

/** Opens the voice presets menu and chooses Init voice, which closes the menu again. */
async function chooseInitVoice(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByLabelText('Voice presets'))
  await user.click(screen.getByRole('button', { name: /^Init voice/ }))
  expect(screen.getByLabelText('Voice presets').closest('details')?.open).toBe(false)
}

/** Opens the voice presets menu and chooses Randomise, which closes the menu again. */
async function chooseRandomise(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByLabelText('Voice presets'))
  await user.click(screen.getByRole('button', { name: /^Randomise/ }))
  expect(screen.getByLabelText('Voice presets').closest('details')?.open).toBe(false)
}

function setup(
  overrides: Partial<EditorMidi> = {},
  { openingSend }: { openingSend?: Promise<boolean> } = {},
) {
  const midi: EditorMidi = {
    channel: 1,
    firmware: { identity: 'FM-1_015', kind: 'mvave' },
    hasMidiOutput: true,
    midiAccess: true,
    sendEffectParameter: vi.fn(() => true),
    sendEffectSettings: vi.fn(async () => true),
    sendParameter: vi.fn(() => true),
    sendVoice: vi.fn(async () => true),
    sysexAvailable: true,
    trackDelivery: null,
    ...overrides,
  }
  const onBack = vi.fn()
  const onSave = vi.fn()
  const browserBackRef: { current: (() => void) | null } = { current: null }
  const view = renderWithToasts(
    <PatchEditorPage
      browserBackRef={browserBackRef}
      copiedOperator={null}
      effects={new Uint8Array(24)}
      midi={midi}
      onBack={onBack}
      onCopyOperator={vi.fn()}
      onSave={onSave}
      openingSend={openingSend}
      patch={{ bank: 'A', family: 'Keys', id: 'a-1', name: 'INIT', number: 1, program: 0 }}
      voice={{ data: new Uint8Array(128), name: 'INIT' }}
    />,
  )
  const rerenderMidi = (nextMidi: EditorMidi) =>
    view.rerender(
      <PatchEditorPage
        browserBackRef={browserBackRef}
        copiedOperator={null}
        effects={new Uint8Array(24)}
        midi={nextMidi}
        onBack={onBack}
        onCopyOperator={vi.fn()}
        onSave={onSave}
        openingSend={openingSend}
        patch={{ bank: 'A', family: 'Keys', id: 'a-1', name: 'INIT', number: 1, program: 0 }}
        voice={{ data: new Uint8Array(128), name: 'INIT' }}
      />,
    )
  return { browserBackRef, midi, onBack, onSave, rerenderMidi }
}

describe('PatchEditorPage MIDI paths', () => {
  it('waits for a send already under way as it opens rather than sending the patch again', async () => {
    const { midi } = setup({}, { openingSend: Promise.resolve(true) })

    await waitFor(() =>
      expect(
        screen.getByRole<HTMLButtonElement>('button', { name: 'Back to patch banks' }).disabled,
      ).toBe(false),
    )
    expect(midi.sendVoice).not.toHaveBeenCalled()
  })

  it('says on V16 which Voice the patch reaches, naming the note channel', () => {
    setup({ channel: 3, firmware: { identity: 'FM-1_016', kind: 'mvave' } })

    expect(
      screen.getByText(
        'On V16 this goes to the FM1’s selected Voice. Edits play live only on channel 1 or All; to hear it, select the Voice on channel 3.',
      ),
    ).toBeTruthy()
  })

  it('says the V16 note again from the header once its notification is dismissed', () => {
    setup({ channel: 3, firmware: { identity: 'FM-1_016', kind: 'mvave' } })
    const note = /^On V16 this goes to the FM1’s selected Voice/
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))
    expect(screen.queryByText(note)).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Show FM1 note' }))

    expect(screen.getByText(note)).toBeTruthy()
  })

  it('says on DX747 which part the patch reaches, naming the note channel', () => {
    setup({ channel: 12, firmware: { identity: 'FM-1_8747747', kind: 'dx747' } })

    expect(
      screen.getByText(
        'On DX747 this goes to the part on channel 12. If no part has that channel, nothing happens.',
      ),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Show FM1 note' })).toBeTruthy()
  })

  it('says on DX747 which part and layer the opening send reached', () => {
    setup({
      channel: 8,
      firmware: { identity: 'FM-1_8747747', kind: 'dx747' },
      trackDelivery: {
        announce: true,
        delivery: {
          channel: 8,
          name: 'INIT',
          part: { layer: 2, layers: 2, part: 8, voiceName: 'PIANO 1' },
          type: 'sent-to-part',
        },
      },
    })

    expect(
      screen.getByText('On DX747 this goes to part 8, layer 2 of 2, on channel 8.'),
    ).toBeTruthy()
  })

  it('says on DX747 that no part has the note channel when the opening send found none', () => {
    setup({
      channel: 6,
      firmware: { identity: 'FM-1_8747747', kind: 'dx747' },
      trackDelivery: { announce: true, delivery: { channel: 6, type: 'no-part' } },
    })

    expect(
      screen.getByText(/^No DX747 part has channel 6, so this patch does not reach/),
    ).toBeTruthy()
  })

  it('says which part the patch reaches on DX747 in German', async () => {
    await setLocale('de')
    try {
      setup({ channel: 12, firmware: { identity: 'FM-1_8747747', kind: 'dx747' } })

      expect(
        screen.getByText(
          'Auf DX747 geht dieser Sound an den Part auf Kanal 12. Hat kein Part diesen Kanal, passiert nichts.',
        ),
      ).toBeTruthy()
    } finally {
      await setLocale('en-GB')
    }
  })

  it('offers no note button on firmware with nothing to say', () => {
    setup()

    expect(screen.queryByRole('button', { name: 'Show FM1 note' })).toBeNull()
  })

  it('says which Voice the patch reaches in German', async () => {
    await setLocale('de')
    try {
      setup({ channel: 3, firmware: { identity: 'FM-1_016', kind: 'mvave' } })

      expect(screen.getByText(/wähle die Voice auf Kanal 3\.$/)).toBeTruthy()
    } finally {
      await setLocale('en-GB')
    }
  })

  it('says on V16 that the effects are the FM1’s, shared by all Voices', () => {
    setup({ firmware: { identity: 'FM-1_016', kind: 'mvave' } })

    expect(screen.getByText(/^On V16 the FM1’s effects/)).toBeTruthy()
    expect(screen.queryByRole('switch', { name: 'Filter' })).toBeNull()
  })

  it('says the shared effects in Ukrainian', async () => {
    await setLocale('uk')
    try {
      setup({ firmware: { identity: 'FM-1_016', kind: 'mvave' } })

      expect(screen.getByText(/^На V16 усі вісім/)).toBeTruthy()
    } finally {
      await setLocale('en-GB')
    }
  })

  it('keeps the patch’s effects in the editor before V16 and on Baud Girl’s firmware', () => {
    for (const firmware of [
      { identity: 'FM-1_015', kind: 'mvave' },
      { identity: 'FM-1_096', kind: 'fm1-va' },
    ] as const) {
      setup({ firmware })
      expect(screen.getByRole('switch', { name: 'Filter' })).toBeTruthy()
      expect(screen.queryByText(/^On V16 the FM1’s effects/)).toBeNull()
      cleanup()
    }
  })

  it('shows no effects on the SMK-37, which takes none of the effect controllers', () => {
    setup({ firmware: { identity: 'SMK-37 Pro_015', kind: 'smk37' } })

    expect(screen.queryByRole('heading', { name: 'Effects' })).toBeNull()
    expect(screen.queryByRole('switch', { name: 'Filter' })).toBeNull()
  })

  it('says nothing about Voices before V16, which plays one', () => {
    setup()

    expect(screen.queryByText(/Voice selected on the FM1/)).toBeNull()
  })

  it('marks the patch FM beside its slot code while the FM1 runs Baud Girl’s firmware', () => {
    setup({ firmware: { identity: 'FM-1_096', kind: 'fm1-va' } })

    expect(screen.getByText('FM patch')).toBeTruthy()
  })

  it('marks no engine on M-VAVE’s firmware, where every patch is FM', () => {
    setup()

    expect(screen.queryByText('FM patch')).toBeNull()
  })

  it('keeps LFO/global and pitch-envelope controls permanently visible without collapse buttons', () => {
    setup()
    const configurationPanel = screen.getByRole('complementary', { name: 'Patch configuration' })
    const panel = within(configurationPanel)

    expect(panel.getByRole('slider', { name: 'LFO speed' })).toBeTruthy()
    expect(panel.getByRole('slider', { name: 'Pitch envelope point 1' })).toBeTruthy()
    expect(panel.queryByRole('button', { name: 'Collapse LFO & global' })).toBeNull()
    expect(panel.queryByRole('button', { name: 'Collapse Pitch envelope' })).toBeNull()
  })

  it('minimises and restores the effects unit from the panel title', async () => {
    setup()
    const user = userEvent.setup()

    expect(screen.getByRole('slider', { name: 'Reverb Decay' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Minimise Effects' }))
    expect(screen.queryByRole('slider', { name: 'Reverb Decay' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Expand Effects' }))
    expect(screen.getByRole('slider', { name: 'Reverb Decay' })).toBeTruthy()
  })

  it('folds each rack panel independently and keeps the toggles labelled for assistive tech', async () => {
    setup()
    const user = userEvent.setup()

    const minimiseOperators = screen.getByRole('button', { name: 'Minimise Operators' })
    expect(minimiseOperators.getAttribute('aria-expanded')).toBe('true')
    expect(minimiseOperators.getAttribute('aria-controls')).toBe('operator-rack')

    await user.click(minimiseOperators)

    // The fold animation keys off data-collapsed, so the attribute is part of
    // the contract rather than an implementation detail of the stylesheet.
    expect(document.getElementById('operator-rack')?.dataset.collapsed).toBe('true')
    expect(document.getElementById('effects-unit')?.dataset.collapsed).toBe('false')

    const expandOperators = screen.getByRole('button', { name: 'Expand Operators' })
    expect(expandOperators.getAttribute('aria-expanded')).toBe('false')

    // Minimising the operators leaves the effects unit open, and vice versa.
    expect(screen.getByRole('slider', { name: 'Reverb Decay' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Minimise Effects' }))
    expect(document.getElementById('operator-rack')?.dataset.collapsed).toBe('true')
    expect(document.getElementById('effects-unit')?.dataset.collapsed).toBe('true')
  })

  it('keeps edits made before a fold when the panel comes back', async () => {
    const { midi } = setup()
    const user = userEvent.setup()

    await waitFor(() => expect(midi.sendVoice).toHaveBeenCalled())

    const output = screen.getByRole('slider', { name: 'Operator 1 output level' })
    fireEvent.change(output, { target: { value: '42' } })

    await user.click(screen.getByRole('button', { name: 'Minimise Operators' }))
    await user.click(screen.getByRole('button', { name: 'Expand Operators' }))

    expect(
      screen.getByRole('slider', { name: 'Operator 1 output level' }).getAttribute('value'),
    ).toBe('42')
  })

  // Selecting an option and undoing over the full editor runs past the default
  // 5s timeout when the whole suite runs in parallel, so it gets its own.
  it('applies a pitch envelope preset as a single undo step', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const presets = screen.getByRole('combobox', { name: 'Presets' })
    const envelopeValues = () =>
      [1, 2, 3, 4].flatMap((point) => [
        (screen.getByLabelText(`Pitch envelope rate ${point}`) as HTMLInputElement).value,
        (screen.getByLabelText(`Pitch envelope level ${point}`) as HTMLInputElement).value,
      ])
    const before = envelopeValues()

    await user.selectOptions(presets, 'Attack drop')

    expect(envelopeValues()).toEqual(['99', '74', '55', '50', '99', '50', '99', '50'])
    // The dropdown is a starting point rather than a mode, so it resets.
    expect((presets as HTMLSelectElement).value).toBe('')

    await user.keyboard('{Meta>}z{/Meta}')

    expect(envelopeValues()).toEqual(before)
  }, 15_000)

  it('lists Init voice, then Randomise, then the voice presets', async () => {
    const user = userEvent.setup()
    setup()

    await user.click(screen.getByLabelText('Voice presets'))
    const items = screen
      .getAllByRole('button')
      .filter((button) => button.closest('details') && /^(Init|Rand|Soft)/.test(button.textContent))

    expect(items.map((button) => button.querySelector('span')?.textContent)).toEqual([
      'Init voice',
      'Randomise',
      'Soft pad',
    ])
  })

  it('applies a randomised sound as a single undo step', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const outputLevels = () =>
      [1, 6].map(
        (operator) =>
          (
            screen.getByRole('slider', {
              name: `Operator ${operator} output level`,
            }) as HTMLInputElement
          ).value,
      )

    await chooseRandomise(user)

    // Every operator's output level is raised to at least 36, so both edits are visible.
    expect(outputLevels().every((level) => Number(level) >= 36)).toBe(true)

    await user.keyboard('{Meta>}z{/Meta}')

    expect(outputLevels()).toEqual(['0', '0'])
  }, 15_000)

  it('applies the init voice as a single undo step', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const outputLevels = () =>
      [1, 2].map(
        (operator) =>
          (
            screen.getByRole('slider', {
              name: `Operator ${operator} output level`,
            }) as HTMLInputElement
          ).value,
      )

    await chooseInitVoice(user)

    expect(outputLevels()).toEqual(['99', '0'])

    await user.keyboard('{Meta>}z{/Meta}')

    expect(outputLevels()).toEqual(['0', '0'])
  }, 15_000)

  it('switches effects off with the init voice, keeping their settings, in one undo step', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const reverb = within(screen.getByRole('region', { name: 'Reverb' }))
    const reverbSettings = () =>
      ['Reverb Space', 'Reverb Decay', 'Reverb Mix'].map(
        (name) => (reverb.getByLabelText(name) as HTMLInputElement | HTMLSelectElement).value,
      )
    const operatorOneLevel = () =>
      (screen.getByRole('slider', { name: 'Operator 1 output level' }) as HTMLInputElement).value
    await user.click(reverb.getByRole('switch', { name: 'Reverb' }))
    await user.selectOptions(reverb.getByRole('combobox', { name: 'Reverb Preset' }), 'Large hall')

    await chooseInitVoice(user)

    expect(reverb.getByRole<HTMLInputElement>('switch', { name: 'Reverb' }).checked).toBe(false)
    expect(reverbSettings()).toEqual(['1', '70', '35'])

    await user.keyboard('{Meta>}z{/Meta}')

    expect(reverb.getByRole<HTMLInputElement>('switch', { name: 'Reverb' }).checked).toBe(true)
    expect(operatorOneLevel()).toBe('0')
  }, 15_000)

  it('does not resend the init voice when it is applied again unchanged', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const initVoice = screen.getByRole('button', { name: /^Init voice/ })

    await chooseInitVoice(user)
    await waitFor(() => expect(initVoice).toHaveProperty('disabled', false))
    await waitFor(() => expect(midi.sendVoice).toHaveBeenCalled())
    const sends = vi.mocked(midi.sendVoice).mock.calls.length
    await chooseInitVoice(user)

    expect(midi.sendVoice).toHaveBeenCalledTimes(sends)
  }, 15_000)

  it('names each effect’s switch by the effect alone, whether it is on or off', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const reverb = within(screen.getByRole('region', { name: 'Reverb' }))
    const reverbSwitch = reverb.getByRole<HTMLInputElement>('switch', { name: 'Reverb' })

    expect(reverbSwitch.checked).toBe(false)
    await user.click(reverbSwitch)

    expect(reverb.getByRole('switch', { name: 'Reverb' })).toBe(reverbSwitch)
    expect(reverbSwitch.checked).toBe(true)
    expect(midi.sendEffectParameter).toHaveBeenLastCalledWith(
      getEffectParameterDefinition('effect.reverb.enabled').controller,
      1,
    )
  })

  it('disables an effect’s preset menu while the effect is bypassed', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const reverb = within(screen.getByRole('region', { name: 'Reverb' }))
    const presets = reverb.getByRole('combobox', { name: 'Reverb Preset' }) as HTMLSelectElement

    expect(presets.disabled).toBe(true)

    await user.click(reverb.getByRole('switch', { name: 'Reverb' }))

    expect(presets.disabled).toBe(false)
  })

  it('applies a reverb preset from the reverb box as a single undo step', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const reverb = within(screen.getByRole('region', { name: 'Reverb' }))
    const presets = reverb.getByRole('combobox', { name: 'Reverb Preset' })
    const reverbSettings = () =>
      ['Reverb Space', 'Reverb Decay', 'Reverb Mix'].map(
        (name) => (reverb.getByLabelText(name) as HTMLInputElement | HTMLSelectElement).value,
      )
    await user.click(reverb.getByRole('switch', { name: 'Reverb' }))

    await user.selectOptions(presets, 'Large hall')

    expect(reverbSettings()).toEqual(['1', '70', '35'])
    expect((presets as HTMLSelectElement).value).toBe('')

    await user.keyboard('{Meta>}z{/Meta}')

    expect(reverbSettings()).toEqual(['0', '0', '0'])
    expect(reverb.getByRole<HTMLInputElement>('switch', { name: 'Reverb' }).checked).toBe(true)
  }, 15_000)

  it('sends only the preset effect’s controls, and nothing when the preset is applied again', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const delay = within(screen.getByRole('region', { name: 'Delay' }))
    const presets = delay.getByRole('combobox', { name: 'Delay Preset' })
    await user.click(delay.getByRole('switch', { name: 'Delay' }))
    vi.mocked(midi.sendEffectParameter).mockClear()

    await user.selectOptions(presets, 'Echo')
    expect(vi.mocked(midi.sendEffectParameter).mock.calls).toEqual([
      [8, 1],
      [9, 45],
      [10, 45],
      [11, 30],
    ])
    await user.selectOptions(presets, 'Echo')

    expect(midi.sendEffectParameter).toHaveBeenCalledTimes(4)
    expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1)
  }, 15_000)

  it('applies a phaser preset without changing the chorus', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const phaser = within(screen.getByRole('region', { name: 'Phaser' }))
    const chorusDepth = screen.getByRole('slider', { name: 'Chorus Depth' }) as HTMLInputElement
    await user.click(phaser.getByRole('switch', { name: 'Phaser' }))

    await user.selectOptions(phaser.getByRole('combobox', { name: 'Phaser Preset' }), 'Slow sweep')

    expect(
      ['Phaser Frequency', 'Phaser Depth', 'Phaser Mix'].map(
        (name) => (phaser.getByRole('slider', { name }) as HTMLInputElement).value,
      ),
    ).toEqual(['10', '60', '45'])
    expect(chorusDepth.value).toBe('0')
  }, 15_000)

  it('sets the filter type along with its other controls from a filter preset', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const filter = within(screen.getByRole('region', { name: 'Filter' }))
    await user.click(filter.getByRole('switch', { name: 'Filter' }))

    await user.selectOptions(filter.getByRole('combobox', { name: 'Filter Preset' }), 'Telephone')

    const type = filter.getByRole('combobox', { name: 'Filter Type' }) as HTMLSelectElement
    expect(type.selectedOptions[0].textContent).toBe('Band pass')
    expect((filter.getByRole('slider', { name: 'Filter Cutoff' }) as HTMLInputElement).value).toBe(
      '60',
    )
  }, 15_000)

  it('undoes a held arrow key on an effect slider as a single step', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const reverb = within(screen.getByRole('region', { name: 'Reverb' }))
    await user.click(reverb.getByRole('switch', { name: 'Reverb' }))
    const decay = screen.getByRole('slider', { name: 'Reverb Decay' }) as HTMLInputElement

    fireEvent.keyDown(decay, { key: 'ArrowRight' })
    fireEvent.change(decay, { target: { value: '1' } })
    fireEvent.keyDown(decay, { key: 'ArrowRight', repeat: true })
    fireEvent.change(decay, { target: { value: '2' } })
    fireEvent.change(decay, { target: { value: '3' } })
    fireEvent.keyUp(decay, { key: 'ArrowRight' })
    expect(decay.value).toBe('3')

    await user.keyboard('{Meta>}z{/Meta}')

    expect(decay.value).toBe('0')
    expect(decay.disabled).toBe(false)
  }, 15_000)

  it('undoes a held arrow key on an envelope point as a single step', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const point = screen.getByRole('slider', { name: 'Pitch envelope point 1' })
    const level = () => (screen.getByLabelText('Pitch envelope level 1') as HTMLInputElement).value

    fireEvent.keyDown(point, { key: 'ArrowUp' })
    fireEvent.keyDown(point, { key: 'ArrowUp', repeat: true })
    fireEvent.keyDown(point, { key: 'ArrowUp', repeat: true })
    fireEvent.keyUp(point, { key: 'ArrowUp' })
    expect(level()).toBe('3')

    await user.keyboard('{Meta>}z{/Meta}')

    expect(level()).toBe('0')
  }, 15_000)

  it('sends a held arrow key to Official Open as one dump, and undoes it as one step', async () => {
    const user = userEvent.setup()
    const { midi } = setup({ firmware: { identity: 'FM-1_8000012', kind: 'official-open' } })
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const point = screen.getByRole('slider', { name: 'Pitch envelope point 1' })
    const level = () => (screen.getByLabelText('Pitch envelope level 1') as HTMLInputElement).value
    const sentLevels = () =>
      vi
        .mocked(midi.sendVoice)
        .mock.calls.map(([voice, announce]) => [unpackDx7Voice(voice)[130], announce])

    fireEvent.keyDown(point, { key: 'ArrowUp' })
    fireEvent.keyDown(point, { key: 'ArrowUp', repeat: true })
    fireEvent.keyDown(point, { key: 'ArrowUp', repeat: true })
    expect(midi.sendVoice).toHaveBeenCalledOnce()
    fireEvent.keyUp(point, { key: 'ArrowUp' })
    expect(level()).toBe('3')
    await waitFor(() => expect(midi.sendVoice).toHaveBeenCalledTimes(2))

    await user.keyboard('{Meta>}z{/Meta}')

    expect(level()).toBe('0')
    await waitFor(() => expect(midi.sendVoice).toHaveBeenCalledTimes(3))
    expect(sentLevels()).toEqual([
      [0, true],
      [3, false],
      [0, false],
    ])
    expect(midi.sendParameter).not.toHaveBeenCalled()
  }, 15_000)

  it('stays local and explains the unavailable SysEx connection without attempting initial sync', async () => {
    const { midi } = setup({ sysexAvailable: false })

    expect(await screen.findByText('SysEx access unavailable.')).toBeTruthy()
    expect(midi.sendVoice).not.toHaveBeenCalled()
  })

  // Two userEvent clicks over the full editor leave this a hair under the
  // default 5s timeout when the whole suite runs in parallel, so it gets its own.
  it('keeps full-sync editor actions local until SysEx becomes available', async () => {
    const user = userEvent.setup()
    const { midi, rerenderMidi } = setup({ sysexAvailable: false })

    await chooseRandomise(user)
    await user.click(screen.getByLabelText('More save options'))

    expect(screen.getByRole('menuitem', { name: /Resend to FM1/ }).hasAttribute('disabled')).toBe(
      true,
    )
    expect(midi.sendVoice).not.toHaveBeenCalled()

    rerenderMidi({ ...midi, sysexAvailable: true })

    expect(screen.queryByText('SysEx access unavailable.')).toBeNull()
    expect(screen.getByRole('menuitem', { name: /Resend to FM1/ }).hasAttribute('disabled')).toBe(
      false,
    )
  }, 15_000)

  it('synchronizes once, then sends a global edit through the voice parameter path', async () => {
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const feedback = screen.getByRole('slider', { name: 'Feedback' })
    fireEvent.change(feedback, { target: { value: '6' } })
    expect(midi.sendParameter).toHaveBeenLastCalledWith(135, 6)
    expect(midi.sendEffectParameter).not.toHaveBeenCalled()
  })

  it('sends an edit through the MIDI controller from the latest render', async () => {
    const { midi, rerenderMidi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const nextMidi: EditorMidi = { ...midi, sendParameter: vi.fn(() => true) }

    rerenderMidi(nextMidi)
    fireEvent.change(screen.getByRole('slider', { name: 'Feedback' }), { target: { value: '6' } })

    expect(midi.sendParameter).not.toHaveBeenCalled()
    expect(nextMidi.sendParameter).toHaveBeenLastCalledWith(135, 6)
  })

  it('sends effect edits through the dedicated controller path', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    // The effects are their own always-visible section now, not a tab to open.
    await user.click(screen.getByRole('switch', { name: 'Filter' }))
    expect(midi.sendEffectParameter).toHaveBeenCalledWith(0, 1)
    expect(midi.sendParameter).not.toHaveBeenCalled()
  })

  it('keeps mute audition-only and excludes it from saved voice data', async () => {
    const user = userEvent.setup()
    const { midi, onSave } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    await user.click(screen.getByRole('button', { name: /Mute operator 1/ }))
    expect(midi.sendParameter).toHaveBeenCalledWith(121, 0)
    expect(onSave).not.toHaveBeenCalled()
    expect(
      screen.getByRole('button', { name: /Unmute operator 1/ }).getAttribute('aria-pressed'),
    ).toBe('true')
  })
})

describe('PatchEditorPage analytics', () => {
  it('tracks saving an edited patch', async () => {
    const user = userEvent.setup()
    const track = vi.fn()
    window.umami = { track }
    setup()
    await waitFor(() => expect(screen.getByRole('slider', { name: 'Feedback' })).toBeTruthy())
    fireEvent.change(screen.getByRole('slider', { name: 'Feedback' }), {
      target: { value: '6' },
    })

    await user.click(screen.getByRole('button', { name: 'Save to library' }))

    expect(track).toHaveBeenCalledExactlyOnceWith('patch_saved', undefined)
  })
})

describe('PatchEditorPage keyboard shortcuts', () => {
  async function setupEdited() {
    const context = setup()
    await waitFor(() => expect(context.midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    fireEvent.change(screen.getByRole('slider', { name: 'Feedback' }), { target: { value: '6' } })

    return context
  }

  it('undoes the last edit on the undo shortcut', async () => {
    const user = userEvent.setup()
    await setupEdited()
    expect(screen.getByRole('slider', { name: 'Feedback' }).getAttribute('value')).toBe('6')

    await user.keyboard('{Meta>}z{/Meta}')

    expect(screen.getByRole('slider', { name: 'Feedback' }).getAttribute('value')).toBe('0')
  })

  it('redoes an undone edit on the shifted undo shortcut', async () => {
    const user = userEvent.setup()
    await setupEdited()

    await user.keyboard('{Meta>}z{/Meta}')
    await user.keyboard('{Meta>}{Shift>}z{/Shift}{/Meta}')

    expect(screen.getByRole('slider', { name: 'Feedback' }).getAttribute('value')).toBe('6')
  })

  it('saves the edited patch on the save shortcut', async () => {
    const user = userEvent.setup()
    const { onSave } = await setupEdited()

    await user.keyboard('{Meta>}s{/Meta}')

    expect(onSave).toHaveBeenCalledTimes(1)
  })

  it('shows and sends the undone name after undo in the patch name field', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Patch name' })

    await user.click(field)
    await user.keyboard('BRASS')
    await user.keyboard('{Meta>}z{/Meta}')
    expect(field.value).toBe('BRAS')
    // Undo sends the whole voice, BRAS included.
    await waitFor(() => expect(midi.sendVoice).toHaveBeenCalledTimes(2))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Back to patch banks' })).toHaveProperty(
        'disabled',
        false,
      ),
    )

    fireEvent.blur(field)

    expect(midi.sendParameter).not.toHaveBeenCalledWith(145 + 4, 'S'.charCodeAt(0))
  })

  it('keeps a trailing space while the patch name is typed', async () => {
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Patch name' })

    await user.click(field)
    await user.keyboard('E PIANO')

    expect(field.value).toBe('E PIANO')
  })

  it('saves without leaving the patch name field, where the space bar still types', async () => {
    const user = userEvent.setup()
    const { onSave } = await setupEdited()

    await user.click(screen.getByRole('textbox', { name: 'Patch name' }))
    await user.keyboard('{Meta>}s{/Meta}')

    expect(onSave).toHaveBeenCalledTimes(1)
  })

  it('does not save an unedited patch, so the shortcut never reaches the browser', async () => {
    const user = userEvent.setup()
    const { midi, onSave } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))

    await user.keyboard('{Meta>}s{/Meta}')

    expect(onSave).not.toHaveBeenCalled()
  })

  it('leaves an unedited editor on Escape', async () => {
    const user = userEvent.setup()
    const { midi, onBack } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))

    await user.keyboard('{Escape}')

    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('asks about unsaved changes on Escape rather than discarding them', async () => {
    const user = userEvent.setup()
    const { onBack } = await setupEdited()

    await user.keyboard('{Escape}')

    expect(onBack).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Discard changes' })).toBeTruthy()
  })

  it('leaves an unedited editor on browser Back', async () => {
    const { browserBackRef, midi, onBack } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))

    act(() => browserBackRef.current?.())

    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('asks about unsaved changes on browser Back rather than discarding them', async () => {
    const { browserBackRef, onBack } = await setupEdited()

    act(() => browserBackRef.current?.())

    expect(onBack).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Discard changes' })).toBeTruthy()
  })

  it('stops offering browser Back once the editor has closed', () => {
    const { browserBackRef } = setup()

    cleanup()

    expect(browserBackRef.current).toBeNull()
  })

  it('leaves Escape to the unsaved-changes dialog once it is open', async () => {
    const user = userEvent.setup()
    const { onBack } = await setupEdited()

    await user.keyboard('{Escape}')
    await user.keyboard('{Escape}')

    expect(onBack).not.toHaveBeenCalled()
  })
})

const firstPatch: Patch = {
  bank: 'A',
  family: 'Keys',
  id: 'a-1',
  name: 'Glass Keys',
  number: 1,
  program: 0,
}
const secondPatch: Patch = { ...firstPatch, id: 'a-2', name: 'Soft Bass', number: 2, program: 1 }

/** Keeps the copied operator above the editor, as the app does, across a change of sound. */
function ClipboardHarness({ midi, patch }: { midi: EditorMidi; patch: Patch }) {
  const [copiedOperator, setCopiedOperator] = useState<CopiedOperator | null>(null)
  return (
    <PatchEditorPage
      copiedOperator={copiedOperator}
      effects={new Uint8Array(24)}
      key={patch.id}
      midi={midi}
      onBack={vi.fn()}
      onCopyOperator={setCopiedOperator}
      onSave={vi.fn()}
      patch={patch}
      voice={{ data: new Uint8Array(128), name: patch.name }}
    />
  )
}

describe('PatchEditorPage operator copy and paste', () => {
  const setupClipboard = async () => {
    const midi: EditorMidi = {
      channel: 1,
      firmware: { identity: 'FM-1_015', kind: 'mvave' },
      hasMidiOutput: true,
      midiAccess: true,
      sendEffectParameter: vi.fn(() => true),
      sendEffectSettings: vi.fn(async () => true),
      sendParameter: vi.fn(() => true),
      sendVoice: vi.fn(async () => true),
      sysexAvailable: true,
      trackDelivery: null,
    }
    const view = renderWithToasts(<ClipboardHarness midi={midi} patch={firstPatch} />)
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    return { midi, view }
  }
  const outputLevel = (operator: number) =>
    screen.getByRole('slider', { name: `Operator ${operator} output level` }).getAttribute('value')
  const openOperator = (user: ReturnType<typeof userEvent.setup>, operator: number) =>
    user.click(screen.getByRole('button', { name: new RegExp(`^Operator ${operator}, `) }))
  const chooseFromOperatorMenu = async (
    user: ReturnType<typeof userEvent.setup>,
    operator: number,
    item: string,
    trigger = `Operator ${operator} actions`,
  ) => {
    await user.click(screen.getByRole('button', { name: trigger }))
    await user.click(screen.getByRole('menuitem', { name: item }))
  }

  afterEach(async () => {
    await setLocale('en-GB')
  })

  it('offers Paste only once an operator has been copied', async () => {
    const user = userEvent.setup()
    await setupClipboard()

    await user.click(screen.getByRole('button', { name: 'Operator 1 actions' }))
    const paste = screen.getByRole('menuitem', {
      name: 'Paste',
    }) as HTMLButtonElement

    expect(paste.disabled).toBe(true)
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Copy operator 1' }))
  })

  it('pastes a copied operator onto another as a single undo step', async () => {
    const user = userEvent.setup()
    const { midi } = await setupClipboard()
    fireEvent.change(screen.getByRole('slider', { name: 'Operator 2 output level' }), {
      target: { value: '77' },
    })
    await openOperator(user, 2)
    await chooseFromOperatorMenu(user, 2, 'Copy operator 2')
    await openOperator(user, 5)
    vi.mocked(midi.sendParameter).mockClear()

    await chooseFromOperatorMenu(user, 5, 'Paste operator 2')

    expect(screen.queryByRole('menu', { name: 'Operator 5' })).toBeNull()
    expect(outputLevel(5)).toBe('77')
    expect(midi.sendParameter).toHaveBeenCalledExactlyOnceWith(
      resolveOperatorParameterIndex(5, 'operator.outputLevel'),
      77,
    )

    await user.keyboard('{Meta>}z{/Meta}')

    expect(outputLevel(5)).toBe('0')
    expect(outputLevel(2)).toBe('77')
  }, 15_000)

  it('pastes only a copied envelope onto another operator as a single undo step', async () => {
    const user = userEvent.setup()
    const { midi } = await setupClipboard()
    const rate1 = (operator: number) =>
      resolveOperatorParameterIndex(operator, 'operator.envelope.rate1')
    fireEvent.change(screen.getByRole('slider', { name: 'Operator 2 output level' }), {
      target: { value: '77' },
    })
    await openOperator(user, 2)
    fireEvent.change(screen.getByLabelText('Amplitude envelope rate 1'), {
      target: { value: '40' },
    })
    await chooseFromOperatorMenu(user, 2, 'Copy operator 2 envelope')
    await openOperator(user, 5)
    vi.mocked(midi.sendParameter).mockClear()

    await chooseFromOperatorMenu(user, 5, 'Paste operator 2 envelope')

    expect((screen.getByLabelText('Amplitude envelope rate 1') as HTMLInputElement).value).toBe(
      '40',
    )
    expect(outputLevel(5)).toBe('0')
    expect(midi.sendParameter).toHaveBeenCalledExactlyOnceWith(rate1(5), 40)

    await user.keyboard('{Meta>}z{/Meta}')

    expect((screen.getByLabelText('Amplitude envelope rate 1') as HTMLInputElement).value).toBe('0')
  }, 15_000)

  it('replaces a copied operator with a copied envelope', async () => {
    const user = userEvent.setup()
    await setupClipboard()
    await chooseFromOperatorMenu(user, 1, 'Copy operator 1')

    await chooseFromOperatorMenu(user, 1, 'Copy operator 1 envelope')
    await user.click(screen.getByRole('button', { name: 'Operator 1 actions' }))

    expect(screen.getByRole('menuitem', { name: 'Paste operator 1 envelope' })).toBeTruthy()
    expect(screen.queryByRole('menuitem', { name: 'Paste operator 1' })).toBeNull()
  }, 15_000)

  it('names an envelope copied from another sound in the interface language', async () => {
    await setLocale('de')
    const user = userEvent.setup()
    const { midi, view } = await setupClipboard()
    await chooseFromOperatorMenu(
      user,
      1,
      'Hüllkurve von Operator 1 kopieren',
      'Aktionen für Operator 1',
    )

    view.rerender(<ClipboardHarness midi={midi} patch={secondPatch} />)
    await user.click(await screen.findByRole('button', { name: 'Aktionen für Operator 1' }))

    expect(
      screen.getByRole('menuitem', {
        name: 'Hüllkurve von Operator 1 aus „Glass Keys“ einfügen',
      }),
    ).toBeTruthy()
  }, 15_000)

  it('sends nothing when the operator already has the copied settings', async () => {
    const user = userEvent.setup()
    const { midi } = await setupClipboard()
    await chooseFromOperatorMenu(user, 1, 'Copy operator 1')
    vi.mocked(midi.sendParameter).mockClear()

    await chooseFromOperatorMenu(user, 1, 'Paste operator 1')

    expect(midi.sendParameter).not.toHaveBeenCalled()
    expect((screen.getByRole('button', { name: 'Undo' }) as HTMLButtonElement).disabled).toBe(true)
  }, 15_000)

  it('pastes an operator copied from another sound', async () => {
    const user = userEvent.setup()
    const { midi, view } = await setupClipboard()
    fireEvent.change(screen.getByRole('slider', { name: 'Operator 1 output level' }), {
      target: { value: '64' },
    })
    await chooseFromOperatorMenu(user, 1, 'Copy operator 1')

    view.rerender(<ClipboardHarness midi={midi} patch={secondPatch} />)
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(2))
    expect(outputLevel(1)).toBe('0')
    await openOperator(user, 3)
    await chooseFromOperatorMenu(user, 3, 'Paste operator 1 from “Glass Keys”')

    expect(outputLevel(3)).toBe('64')
  }, 15_000)

  it('closes the operator menu on Escape without leaving the editor', async () => {
    const user = userEvent.setup()
    const midi: EditorMidi = {
      channel: 1,
      firmware: { identity: 'FM-1_015', kind: 'mvave' },
      hasMidiOutput: true,
      midiAccess: true,
      sendEffectParameter: vi.fn(() => true),
      sendEffectSettings: vi.fn(async () => true),
      sendParameter: vi.fn(() => true),
      sendVoice: vi.fn(async () => true),
      sysexAvailable: true,
      trackDelivery: null,
    }
    const onBack = vi.fn()
    renderWithToasts(
      <PatchEditorPage
        copiedOperator={null}
        effects={new Uint8Array(24)}
        midi={midi}
        onBack={onBack}
        onCopyOperator={vi.fn()}
        onSave={vi.fn()}
        patch={firstPatch}
        voice={{ data: new Uint8Array(128), name: firstPatch.name }}
      />,
    )
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    const trigger = screen.getByRole('button', { name: 'Operator 1 actions' })

    await user.click(trigger)
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('menu', { name: 'Operator 1' })).toBeNull()
    expect(document.activeElement).toBe(trigger)
    expect(onBack).not.toHaveBeenCalled()
  })

  it('names the copied operator’s sound in the interface language', async () => {
    await setLocale('de')
    const user = userEvent.setup()
    const { midi, view } = await setupClipboard()
    await chooseFromOperatorMenu(user, 1, 'Operator 1 kopieren', 'Aktionen für Operator 1')

    view.rerender(<ClipboardHarness midi={midi} patch={secondPatch} />)
    await user.click(await screen.findByRole('button', { name: 'Aktionen für Operator 1' }))

    expect(
      screen.getByRole('menuitem', { name: 'Operator 1 aus „Glass Keys“ einfügen' }),
    ).toBeTruthy()
  }, 15_000)
})

describe('PatchEditorPage operator layout', () => {
  // Reduced motion stays on, as it is without matchMedia, so the scopes do not animate.
  const stubWindowWidth = (wide: boolean) =>
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        addEventListener: vi.fn(),
        matches: query === '(min-width: 80rem)' ? wide : query.includes('prefers-reduced-motion'),
        removeEventListener: vi.fn(),
      })),
    )

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('lays the operators out as table rows on a wide window', async () => {
    stubWindowWidth(true)
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))

    const operators = screen.getByRole('group', { name: 'Operators' })
    expect(operators.querySelectorAll('.operator-row')).toHaveLength(6)
    expect(operators.querySelectorAll('.operator-column')).toHaveLength(0)
  })

  it('keeps the rack of columns on a narrower window', async () => {
    stubWindowWidth(false)
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))

    const operators = screen.getByRole('group', { name: 'Operators' })
    expect(operators.querySelectorAll('.operator-column')).toHaveLength(6)
    expect(operators.querySelectorAll('.operator-row')).toHaveLength(0)
  })

  it('edits the open operator from its table row', async () => {
    stubWindowWidth(true)
    const user = userEvent.setup()
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))

    await user.click(screen.getByRole('button', { name: /^Operator 4, / }))
    const field = within(screen.getByRole('region', { name: /^Operator 4, / })).getByRole(
      'textbox',
      { name: 'Ratio' },
    )
    await user.clear(field)
    await user.type(field, '7{Enter}')

    expect(
      within(screen.getByRole('button', { name: /^Operator 4, / })).getByText('7.00×'),
    ).toBeTruthy()
  }, 15_000)
})

describe('PatchEditorPage typed frequency', () => {
  const coarseIndex = resolveOperatorParameterIndex(1, 'operator.frequency.coarse')
  const fineIndex = resolveOperatorParameterIndex(1, 'operator.frequency.fine')
  const knob = (name: string) => screen.getByRole('slider', { name }).getAttribute('aria-valuenow')

  async function setupLive() {
    const context = setup()
    await waitFor(() => expect(context.midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    return context
  }

  async function typeFrequency(
    user: ReturnType<typeof userEvent.setup>,
    name: string,
    text: string,
  ) {
    const field = screen.getByRole('textbox', { name })
    await user.clear(field)
    await user.type(field, `${text}{Enter}`)
  }

  afterEach(async () => {
    await setLocale('en-GB')
  })

  it('sets Coarse and Fine to the nearest ratio and sends both', async () => {
    const user = userEvent.setup()
    const { midi } = await setupLive()
    vi.mocked(midi.sendParameter).mockClear()

    await typeFrequency(user, 'Ratio', '3.5')

    expect(knob('Coarse')).toBe('2')
    expect(knob('Fine')).toBe('75')
    expect(midi.sendParameter).toHaveBeenCalledWith(coarseIndex, 2)
    expect(midi.sendParameter).toHaveBeenCalledWith(fineIndex, 75)
    expect((screen.getByRole('textbox', { name: 'Ratio' }) as HTMLInputElement).value).toBe('3.50')
  }, 15_000)

  it('undoes a typed ratio as a single step', async () => {
    const user = userEvent.setup()
    await setupLive()

    await typeFrequency(user, 'Ratio', '3.5')
    await user.keyboard('{Meta>}z{/Meta}')

    expect(knob('Coarse')).toBe('0')
    expect(knob('Fine')).toBe('0')
    expect((screen.getByRole('textbox', { name: 'Ratio' }) as HTMLInputElement).value).toBe('0.50')
  }, 15_000)

  it('sets Coarse by dragging the scope and undoes the drag as a single step', async () => {
    const user = userEvent.setup()
    const { midi } = await setupLive()
    vi.mocked(midi.sendParameter).mockClear()
    const scope = screen.getByTestId('oscillator-scope-drag')

    fireEvent.pointerDown(scope, { clientX: 100, pointerId: 1 })
    fireEvent.pointerMove(scope, { clientX: 112, pointerId: 1 })
    fireEvent.pointerMove(scope, { clientX: 136, pointerId: 1 })
    fireEvent.pointerUp(scope, { clientX: 136, pointerId: 1 })

    expect(knob('Coarse')).toBe('3')
    expect(midi.sendParameter).toHaveBeenCalledWith(coarseIndex, 3)

    await user.keyboard('{Meta>}z{/Meta}')

    expect(knob('Coarse')).toBe('0')
  }, 15_000)

  it('takes hertz once the operator is in fixed mode', async () => {
    const user = userEvent.setup()
    await setupLive()

    await user.click(screen.getByRole('radio', { name: 'Fixed' }))
    await typeFrequency(user, 'Frequency (Hz)', '100')

    expect(knob('Coarse')).toBe('2')
    expect(knob('Fine')).toBe('0')
  }, 15_000)

  it('explains a ratio it cannot read in the interface language', async () => {
    await setLocale('de')
    const user = userEvent.setup()
    await setupLive()

    await typeFrequency(user, 'Ratio', 'laut')

    expect(screen.getByRole('alert').textContent).toBe('Gib das Verhältnis als Zahl ein, etwa 3,5.')
  }, 15_000)
})

describe('PatchEditorPage compare with saved', () => {
  const feedbackValue = () => screen.getByRole('slider', { name: 'Feedback' }).getAttribute('value')
  const compareButton = () => screen.getByRole('button', { name: 'Compare with saved' })
  const sentVoiceData = (midi: EditorMidi, call: number) =>
    vi.mocked(midi.sendVoice).mock.calls[call][0].data

  async function setupEdited() {
    const context = setup()
    await waitFor(() => expect(context.midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    fireEvent.change(screen.getByRole('slider', { name: 'Feedback' }), { target: { value: '6' } })
    return context
  }

  it('offers compare only once the sound has unsaved edits', async () => {
    const { midi } = setup()
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(1))
    expect((compareButton() as HTMLButtonElement).disabled).toBe(true)

    fireEvent.change(screen.getByRole('slider', { name: 'Feedback' }), { target: { value: '6' } })

    expect((compareButton() as HTMLButtonElement).disabled).toBe(false)
  })

  it('shows and sends the saved version, then the edits, when compare is toggled', async () => {
    const user = userEvent.setup()
    const { midi } = await setupEdited()

    await user.click(compareButton())
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(2))

    expect(compareButton().getAttribute('aria-pressed')).toBe('true')
    expect(feedbackValue()).toBe('0')
    expect(sentVoiceData(midi, 1)).toEqual(sentVoiceData(midi, 0))

    await user.click(compareButton())
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(3))

    expect(compareButton().getAttribute('aria-pressed')).toBe('false')
    expect(feedbackValue()).toBe('6')
    expect(sentVoiceData(midi, 2)).not.toEqual(sentVoiceData(midi, 0))
  })

  it('keeps the edits and their undo history after comparing', async () => {
    const user = userEvent.setup()
    const { midi } = await setupEdited()

    await user.click(compareButton())
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(2))
    await user.click(compareButton())
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(3))

    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(feedbackValue()).toBe('0')
    await user.click(screen.getByRole('button', { name: 'Redo' }))
    expect(feedbackValue()).toBe('6')
  })

  it('pauses the editing controls and says why while comparing', async () => {
    const user = userEvent.setup()
    const { midi } = await setupEdited()

    await user.click(compareButton())
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(2))

    expect(
      screen
        .getAllByRole('status')
        .some((status) => status.textContent?.includes('Playing the saved sound')),
    ).toBe(true)
    expect(screen.getByRole('slider', { name: 'Feedback' }).closest('[inert]')).not.toBeNull()
    expect(screen.getByLabelText('Voice presets').closest('[inert]')).not.toBeNull()
    expect(screen.getByLabelText('More save options').closest('[inert]')).not.toBeNull()
    for (const name of ['Undo', 'Back to patch banks', 'Save to library']) {
      expect((screen.getByRole('button', { name }) as HTMLButtonElement).disabled).toBe(true)
    }
    expect((screen.getByRole('textbox', { name: 'Patch name' }) as HTMLInputElement).disabled).toBe(
      true,
    )
  })

  it('ignores edits and the undo and save shortcuts while comparing', async () => {
    const user = userEvent.setup()
    const { midi, onSave } = await setupEdited()
    await user.click(compareButton())
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(2))

    fireEvent.change(screen.getByRole('slider', { name: 'Feedback' }), { target: { value: '3' } })
    await user.keyboard('{Meta>}z{/Meta}')
    await user.keyboard('{Meta>}s{/Meta}')

    expect(onSave).not.toHaveBeenCalled()
    await user.click(compareButton())
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(3))
    expect(feedbackValue()).toBe('6')
  })

  it('moves focus to the notice’s close control when comparing starts', async () => {
    const user = userEvent.setup()
    await setupEdited()

    await user.click(compareButton())

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Stop comparing and return to your edits' }),
    )
  })

  it('returns to the edits and the Compare button when the notice is closed', async () => {
    const user = userEvent.setup()
    const { midi } = await setupEdited()
    await user.click(compareButton())
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(2))

    await user.click(
      screen.getByRole('button', { name: 'Stop comparing and return to your edits' }),
    )
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(3))

    expect(compareButton().getAttribute('aria-pressed')).toBe('false')
    expect(feedbackValue()).toBe('6')
    expect(sentVoiceData(midi, 2)).not.toEqual(sentVoiceData(midi, 0))
    await waitFor(() => expect(document.activeElement).toBe(compareButton()))
  })

  it('returns to the edits on Escape while comparing, without leaving the editor', async () => {
    const user = userEvent.setup()
    const { midi, onBack } = await setupEdited()
    await user.click(compareButton())
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(2))

    await user.keyboard('{Escape}')
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(3))

    expect(compareButton().getAttribute('aria-pressed')).toBe('false')
    expect(feedbackValue()).toBe('6')
    expect(onBack).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Discard changes' })).toBeNull()
  })

  it('sends the saved version once when compare is double-clicked', async () => {
    const user = userEvent.setup()
    const { midi } = await setupEdited()
    let finishSend = (_sent: boolean) => {}
    vi.mocked(midi.sendVoice).mockImplementationOnce(
      () => new Promise<boolean>((resolve) => (finishSend = resolve)),
    )

    await user.dblClick(compareButton())
    finishSend(true)
    await waitFor(() => expect(midi.sendEffectSettings).toHaveBeenCalledTimes(2))

    expect(midi.sendVoice).toHaveBeenCalledTimes(2)
    expect(compareButton().getAttribute('aria-pressed')).toBe('true')
  })

  it('compares on screen without a MIDI connection', async () => {
    const user = userEvent.setup()
    const { midi } = setup({ hasMidiOutput: false })
    fireEvent.change(screen.getByRole('slider', { name: 'Feedback' }), {
      target: { value: '6' },
    })

    await user.click(compareButton())

    expect(feedbackValue()).toBe('0')
    expect(midi.sendVoice).not.toHaveBeenCalled()
  })
})

// Preset 097 after the record-mapping tests, with Distortion Type turned to Hard Clip.
const hardClipRecord = (
  parseFm1VaReply(capturedVirtualAnalogDistortionReply)?.data ?? new Uint8Array()
).slice(dx7PackedVoiceSize)

/** Opens the editor on a patch with `record`, if any, as the FM1 named by `firmware`. */
function renderWithRecord(firmware: Fm1Firmware, record?: Uint8Array) {
  const onSave = vi.fn()
  renderWithToasts(
    <PatchEditorPage
      copiedOperator={null}
      effects={new Uint8Array(24)}
      midi={{
        channel: 1,
        firmware,
        hasMidiOutput: true,
        midiAccess: true,
        sendEffectParameter: vi.fn(() => true),
        sendEffectSettings: vi.fn(async () => true),
        sendParameter: vi.fn(() => true),
        sendVoice: vi.fn(async () => true),
        sysexAvailable: true,
        trackDelivery: null,
      }}
      onBack={vi.fn()}
      onCopyOperator={vi.fn()}
      onSave={onSave}
      patch={{ bank: 'A', family: 'Keys', id: 'a-1', name: 'INIT', number: 1, program: 0 }}
      record={record}
      voice={{ data: new Uint8Array(128), name: 'INIT' }}
    />,
  )
  return { onSave, user: userEvent.setup() }
}

const baudGirl: Fm1Firmware = { identity: 'FM-1_093', kind: 'fm1-va' }
const distortionType = () =>
  screen.queryByRole<HTMLSelectElement>('combobox', { name: 'Distortion Type' })

describe('PatchEditorPage Distortion type on Baud Girl’s firmware', () => {
  it('shows the type the patch’s record holds', () => {
    renderWithRecord(baudGirl, hardClipRecord)

    expect(distortionType()?.selectedOptions[0].textContent).toBe('Hard Clip')
  })

  it('saves a new type into the record, changing nothing else in it', async () => {
    const { onSave, user } = renderWithRecord(baudGirl, hardClipRecord)
    await user.click(screen.getByRole('switch', { name: 'Distortion' }))

    await user.selectOptions(distortionType() as HTMLSelectElement, 'Soft Clip')
    await user.click(screen.getByRole('button', { name: 'Save to library' }))

    const record: Uint8Array = onSave.mock.calls[0][2]
    expect(Array.from(record.keys()).filter((i) => record[i] !== hardClipRecord[i])).toEqual([38])
    expect(record[38]).toBe(0)
  })

  it('takes a type change back in one undo', async () => {
    const { user } = renderWithRecord(baudGirl, hardClipRecord)
    await user.click(screen.getByRole('switch', { name: 'Distortion' }))
    await user.selectOptions(distortionType() as HTMLSelectElement, 'Soft Clip')

    await user.click(screen.getByRole('button', { name: 'Undo' }))

    expect(distortionType()?.selectedOptions[0].textContent).toBe('Hard Clip')
  })

  it('offers no type for a patch without a record, and says why', () => {
    renderWithRecord(baudGirl)

    expect(distortionType()?.disabled).toBe(true)
    expect(
      screen.getByText(
        'This patch didn’t come from the FM1, so it takes the type of the preset it’s written over.',
      ),
    ).toBeTruthy()
  })

  it('hides the type on M-VAVE’s firmware and names the one the patch keeps', () => {
    renderWithRecord({ identity: 'FM-1_015', kind: 'mvave' }, hardClipRecord)

    expect(distortionType()).toBeNull()
    expect(
      screen.getByText(
        'Kept for Baud Girl’s firmware: Hard Clip. This FM1 plays its own distortion instead.',
      ),
    ).toBeTruthy()
  })

  it('names the type the patch keeps in the interface language', async () => {
    await setLocale('de')
    renderWithRecord({ identity: 'FM-1_015', kind: 'mvave' }, hardClipRecord)

    expect(
      screen.getByText(
        'Für die Firmware von Baud Girl gespeichert: Hartes Clipping. Dieser FM1 spielt stattdessen seine eigene Verzerrung.',
      ),
    ).toBeTruthy()
    await setLocale('en-GB')
  })
})

const bitcrushFirmware: Fm1Firmware = { identity: 'FM-1_096', kind: 'fm1-va' }
const bitcrushSlider = (name: string) =>
  screen.getByRole<HTMLInputElement>('slider', { name: `Bitcrush ${name}` })
const bitcrushValue = (name: string) => bitcrushSlider(name).value
const bitcrushPreset = () =>
  screen.getByRole<HTMLSelectElement>('combobox', { name: 'Bitcrush Preset' })

describe('PatchEditorPage Bitcrush on Baud Girl’s FM-1_096', () => {
  it('offers Bitcrush from FM-1_096, Off at its defaults for a record that never set it', () => {
    renderWithRecord(bitcrushFirmware, hardClipRecord)

    expect(screen.getByRole<HTMLInputElement>('switch', { name: 'Bitcrush' }).checked).toBe(false)
    expect(bitcrushValue('Bits')).toBe('8')
    expect(bitcrushSlider('Sample rate').getAttribute('aria-valuetext')).toBe('10.9k')
    expect(bitcrushValue('Mix')).toBe('100')
  })

  it('disables the Bitcrush sliders and presets while Bitcrush is off', () => {
    renderWithRecord(bitcrushFirmware, hardClipRecord)

    expect(['Bits', 'Sample rate', 'Mix'].map((name) => bitcrushSlider(name).disabled)).toEqual([
      true,
      true,
      true,
    ])
    expect(bitcrushPreset().disabled).toBe(true)
  })

  it('sets every Bitcrush setting from a preset as one undo step, and saves it', async () => {
    const { onSave, user } = renderWithRecord(bitcrushFirmware, hardClipRecord)
    await user.click(screen.getByRole('switch', { name: 'Bitcrush' }))

    await user.selectOptions(bitcrushPreset(), 'Crushed')
    expect(['Bits', 'Sample rate', 'Mix'].map(bitcrushValue)).toEqual(['4', '40', '100'])
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(['Bits', 'Sample rate', 'Mix'].map(bitcrushValue)).toEqual(['8', '72', '100'])
    expect(screen.getByRole<HTMLInputElement>('switch', { name: 'Bitcrush' }).checked).toBe(true)

    await user.click(screen.getByRole('button', { name: 'Redo' }))
    await user.click(screen.getByRole('button', { name: 'Save to library' }))
    const record: Uint8Array = onSave.mock.calls[0][2]
    expect([record[35], record[41], record[44]]).toEqual([4, 40, 100])
  })

  it('offers no Bitcrush before FM-1_096', () => {
    renderWithRecord(baudGirl, hardClipRecord)

    expect(screen.queryByRole('switch', { name: 'Bitcrush' })).toBeNull()
  })

  it('saves Bitcrush into the record as the FM1 stores it, changing nothing else', async () => {
    const { onSave, user } = renderWithRecord(bitcrushFirmware, hardClipRecord)

    await user.click(screen.getByRole('switch', { name: 'Bitcrush' }))
    fireEvent.change(bitcrushSlider('Bits'), { target: { value: '4' } })
    await user.click(screen.getByRole('button', { name: 'Save to library' }))

    const record: Uint8Array = onSave.mock.calls[0][2]
    const changed = Array.from(record.keys()).filter((i) => record[i] !== hardClipRecord[i])
    expect(changed).toEqual([5, 35, 41, 44])
    // Marked set and on, in its place after the Distortion, with Bits 4 and the other defaults.
    expect(record[5] & 0xf8).toBe(0x88)
    expect([record[35], record[41], record[44]]).toEqual([4, 72, 100])
  })

  it('undoes a held arrow key on a Bitcrush slider as a single step', async () => {
    const { user } = renderWithRecord(bitcrushFirmware, hardClipRecord)
    await user.click(screen.getByRole('switch', { name: 'Bitcrush' }))
    const mix = bitcrushSlider('Mix')

    fireEvent.keyDown(mix, { key: 'ArrowLeft' })
    fireEvent.change(mix, { target: { value: '99' } })
    fireEvent.keyDown(mix, { key: 'ArrowLeft', repeat: true })
    fireEvent.change(mix, { target: { value: '98' } })
    fireEvent.keyUp(mix, { key: 'ArrowLeft' })
    await user.click(screen.getByRole('button', { name: 'Undo' }))

    expect(bitcrushValue('Mix')).toBe('100')
    expect(screen.getByRole<HTMLInputElement>('switch', { name: 'Bitcrush' }).checked).toBe(true)
  })

  it('cannot set Bitcrush for a patch without a record, and says why', () => {
    renderWithRecord(bitcrushFirmware)

    expect(screen.getByRole<HTMLInputElement>('switch', { name: 'Bitcrush' }).disabled).toBe(true)
    expect(
      screen.getByText(
        'This patch didn’t come from the FM1, so it takes the Bitcrush of the preset it’s written over.',
      ),
    ).toBeTruthy()
  })

  it('says when a patch keeps Bitcrush on for firmware that does not play it', () => {
    const record = hardClipRecord.slice()
    record[5] = 0x8c
    renderWithRecord(baudGirl, record)

    expect(
      screen.getByText(
        'Kept for Baud Girl’s firmware from FM-1_096: Bitcrush is on. This FM1 doesn’t play it.',
      ),
    ).toBeTruthy()
  })

  it('shows the Sample Rate in the interface language', async () => {
    await setLocale('de')
    renderWithRecord(bitcrushFirmware, hardClipRecord)

    expect(
      screen.getByRole('slider', { name: 'Bitcrush Abtastrate' }).getAttribute('aria-valuetext'),
    ).toBe('10,9k')
    await setLocale('en-GB')
  })
})

/** `hardClipRecord` with knobs never chosen and its Envelope on, in byte 53's bit 6. */
const unsetKnobsRecord = (() => {
  const record = hardClipRecord.slice()
  record[52] = 0x00
  record[53] = 0x40
  return record
})()
/** Knob `number`'s picker, named for the knob and what it plays, such as "Knob 1: Brightness". */
const fm1Knob = (number: number) => screen.queryByLabelText(new RegExp(`^Knob ${number}: `))
const knobChoice = (number: number) =>
  fm1Knob(number)
    ?.getAttribute('aria-label')
    ?.replace(/^Knob \d: /, '')

/** Opens knob `number`'s picker and chooses `choice`. */
async function chooseKnob(
  user: ReturnType<typeof userEvent.setup>,
  number: number,
  choice: string,
) {
  await user.click(fm1Knob(number) as HTMLElement)
  await user.click(
    within(screen.getByRole('radiogroup', { name: `Knob ${number}` })).getByRole('radio', {
      name: choice,
    }),
  )
}

describe('PatchEditorPage knob choices on Baud Girl’s FM-1_096', () => {
  it('shows the knobs an FM preset that never chose them plays', () => {
    renderWithRecord(bitcrushFirmware, unsetKnobsRecord)

    expect([1, 2, 3, 4].map(knobChoice)).toEqual(['Brightness', 'Feedback', 'Attack', 'Release'])
  })

  it('saves a knob choice into the record as the FM1 stores it, changing nothing else', async () => {
    const { onSave, user } = renderWithRecord(bitcrushFirmware, unsetKnobsRecord)

    await chooseKnob(user, 1, 'Decay')
    await user.click(screen.getByRole('button', { name: 'Save to library' }))

    const record: Uint8Array = onSave.mock.calls[0][2]
    expect(Array.from(record.keys()).filter((i) => record[i] !== unsetKnobsRecord[i])).toEqual([53])
    // Knob 1 at Decay and Knob 2 at its default, marked set, with the Envelope kept on.
    expect(record[53]).toBe(0xcb)
  })

  it('closes a knob’s picker once a choice is made', async () => {
    const { user } = renderWithRecord(bitcrushFirmware, unsetKnobsRecord)

    await chooseKnob(user, 4, 'Vibrato')

    expect(knobChoice(4)).toBe('Vibrato')
    expect(fm1Knob(4)?.closest('details')?.open).toBe(false)
  })

  it('takes a knob choice back in one undo', async () => {
    const { user } = renderWithRecord(bitcrushFirmware, unsetKnobsRecord)
    await chooseKnob(user, 3, 'Vibrato')

    await user.click(screen.getByRole('button', { name: 'Undo' }))

    expect(knobChoice(3)).toBe('Attack')
  })

  it('saves the knob bytes as read when another setting changes', async () => {
    const record = unsetKnobsRecord.slice()
    record[52] = 0x03
    record[53] = 0x43
    const { onSave, user } = renderWithRecord(bitcrushFirmware, record)

    await user.click(screen.getByRole('switch', { name: 'Distortion' }))
    await user.selectOptions(distortionType() as HTMLSelectElement, 'Soft Clip')
    await user.click(screen.getByRole('button', { name: 'Save to library' }))

    const saved: Uint8Array = onSave.mock.calls[0][2]
    expect([saved[52], saved[53]]).toEqual([0x03, 0x43])
  })

  it('cannot choose knobs for a patch without a record, and says why', () => {
    renderWithRecord(bitcrushFirmware)

    expect(fm1Knob(1)?.getAttribute('aria-disabled')).toBe('true')
    expect(knobChoice(1)).toBe('—')
    expect(fm1Knob(1)?.closest('details')).toBeNull()
    expect(
      screen.getByText(
        'This patch didn’t come from the FM1, so it takes the knobs of the preset it’s written over.',
      ),
    ).toBeTruthy()
  })

  it('minimises the knobs panel and opens it again', async () => {
    const { user } = renderWithRecord(bitcrushFirmware, unsetKnobsRecord)

    await user.click(screen.getByRole('button', { name: 'Minimise Real-time control knobs' }))
    expect(fm1Knob(1)?.closest<HTMLElement>('[style]')?.style.visibility).toBe('hidden')
    await user.click(screen.getByRole('button', { name: 'Expand Real-time control knobs' }))
    expect(knobChoice(1)).toBe('Brightness')
  })

  it('puts Feedback on a knob from the knob beside its name, as one undo step', async () => {
    const { user } = renderWithRecord(bitcrushFirmware, unsetKnobsRecord)

    await user.click(screen.getByRole('button', { name: 'Assign Feedback to a knob' }))
    expect(screen.getByRole('menu', { name: 'Assign Feedback to a knob' })).toBeTruthy()
    const items = screen.getAllByRole('menuitemradio')
    for (const [name, description] of [
      ['Knob 1', 'Replaces Brightness'],
      ['Knob 2', 'Already assigned'],
      ['Knob 3', 'Replaces Attack'],
      ['Knob 4', 'Replaces Release'],
    ]) {
      expect(screen.getByRole('menuitemradio', { description, name })).toBeTruthy()
    }
    // The knob that already plays it is ticked.
    expect(items[1].querySelector('svg')).not.toBeNull()
    expect(items[0].querySelector('svg')).toBeNull()
    expect(items.map((item) => item.getAttribute('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
      'false',
    ])
    await user.click(items[3])

    expect(knobChoice(4)).toBe('Feedback')
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(knobChoice(4)).toBe('Release')
  })

  it('offers no knob beside Feedback for a patch without a record', () => {
    renderWithRecord(bitcrushFirmware)

    expect(screen.queryByRole('button', { name: 'Assign Feedback to a knob' })).toBeNull()
  })

  it('names the knobs in the menu in the interface language', async () => {
    await setLocale('de')
    const { user } = renderWithRecord(bitcrushFirmware, unsetKnobsRecord)

    await user.click(
      screen.getByRole('button', { name: 'LFO-Geschwindigkeit einem Regler zuweisen' }),
    )

    expect(
      screen.getByRole('menuitemradio', { description: 'Ersetzt Helligkeit', name: 'Regler 1' }),
    ).toBeTruthy()
    await setLocale('en-GB')
  })

  it('offers no knob choices before FM-1_096', () => {
    renderWithRecord(baudGirl, unsetKnobsRecord)

    expect(fm1Knob(1)).toBeNull()
  })

  it('names each knob in the interface language', async () => {
    await setLocale('de')
    renderWithRecord(bitcrushFirmware, unsetKnobsRecord)

    expect(screen.getByLabelText('Regler 4: Release')).toBeTruthy()
    await setLocale('en-GB')
  })
})

const effectNames = ['Filter', 'Reverb', 'Delay', 'Distortion', 'Chorus', 'Phaser', 'Bitcrush']

/** The effect boxes' names in the order the panel lays them out. */
const effectOrderNames = () =>
  screen
    .getAllByRole('region')
    .map((region) => region.getAttribute('aria-label') ?? '')
    .filter((name) => effectNames.includes(name))

/** jsdom does no layout, so the effect boxes are laid out in one row for the drag sensors. */
function layOutEffectBoxes() {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const boxes = [...document.querySelectorAll('.effect-box')]
    const box = this.closest('.effect-box')
    const left = box ? boxes.indexOf(box) * 110 : -1000
    return {
      bottom: 100,
      height: 100,
      left,
      right: left + 100,
      top: 0,
      width: 100,
      x: left,
      y: 0,
    } as DOMRect
  })
}

/** Picks up an effect by its grip, moves it with the arrow keys, and drops it. */
async function dragEffect(
  user: ReturnType<typeof userEvent.setup>,
  effect: string,
  arrows: string,
) {
  screen.getByRole('button', { name: `Reorder ${effect}` }).focus()
  await user.keyboard('[Space]')
  await user.keyboard(arrows)
  await user.keyboard('[Space]')
}

describe('PatchEditorPage effect order on Baud Girl’s FM-1_096', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('lays the seven effects out in the order the record plays them', () => {
    renderWithRecord(bitcrushFirmware, hardClipRecord)

    // Preset 097 had its Filter moved below Reverb, and never set Bitcrush.
    expect(effectOrderNames()).toEqual([
      'Reverb',
      'Filter',
      'Delay',
      'Distortion',
      'Bitcrush',
      'Chorus',
      'Phaser',
    ])
  })

  it('drags an effect to another place and saves only the order’s bytes', async () => {
    layOutEffectBoxes()
    const { onSave, user } = renderWithRecord(bitcrushFirmware, hardClipRecord)

    await dragEffect(user, 'Filter', '[ArrowLeft]')

    await waitFor(() => expect(effectOrderNames().slice(0, 2)).toEqual(['Filter', 'Reverb']))
    await user.click(screen.getByRole('button', { name: 'Save to library' }))
    const record: Uint8Array = onSave.mock.calls[0][2]
    const changed = Array.from(record.keys()).filter((i) => record[i] !== hardClipRecord[i])
    expect(changed).toEqual([27, 30])
    expect([record[27], record[30]]).toEqual([0, 1])
  })

  it('reads an effect’s drag instructions and announcements in the interface language', async () => {
    await setLocale('de')
    layOutEffectBoxes()
    const { user } = renderWithRecord(bitcrushFirmware, hardClipRecord)
    const grip = screen.getByRole('button', { name: 'Filter verschieben' })

    expect(grip.getAttribute('aria-roledescription')).toBe('sortierbares Element')
    expect(
      document.getElementById(grip.getAttribute('aria-describedby') ?? '')?.textContent,
    ).toMatch(/^Um ein Element zu verschieben/)
    grip.focus()
    await user.keyboard('[Space]')

    expect(await screen.findByText('Filter wurde aufgenommen.')).toBeTruthy()
    await user.keyboard('[ArrowLeft]')
    expect(await screen.findByText('Filter befindet sich über Hall.')).toBeTruthy()
    await user.keyboard('[Space]')
    expect(await screen.findByText('Filter wurde auf Hall abgelegt.')).toBeTruthy()
    await setLocale('en-GB')
  })

  it('moves an effect one place earlier from its menu, and one undo takes it back', async () => {
    const { user } = renderWithRecord(bitcrushFirmware, hardClipRecord)

    await user.click(screen.getByRole('button', { name: 'Actions for Phaser' }))
    await user.click(screen.getByRole('menuitem', { name: 'Move earlier' }))

    expect(effectOrderNames().slice(-2)).toEqual(['Phaser', 'Chorus'])
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Actions for Phaser' }))
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(effectOrderNames().slice(-2)).toEqual(['Chorus', 'Phaser'])
  })

  it('moves an effect one place later from its menu, and one undo takes it back', async () => {
    const { user } = renderWithRecord(bitcrushFirmware, hardClipRecord)

    await user.click(screen.getByRole('button', { name: 'Actions for Reverb' }))
    await user.click(screen.getByRole('menuitem', { name: 'Move later' }))

    expect(effectOrderNames().slice(0, 2)).toEqual(['Filter', 'Reverb'])
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(effectOrderNames().slice(0, 2)).toEqual(['Reverb', 'Filter'])
  })

  it('cannot move the first effect earlier or the last later', async () => {
    const { user } = renderWithRecord(bitcrushFirmware, hardClipRecord)

    await user.click(screen.getByRole('button', { name: 'Actions for Reverb' }))
    expect(screen.getByRole('menuitem', { name: 'Move earlier' }).hasAttribute('disabled')).toBe(
      true,
    )
    await user.keyboard('[Escape]')
    await user.click(screen.getByRole('button', { name: 'Actions for Phaser' }))

    expect(screen.getByRole('menuitem', { name: 'Move later' }).hasAttribute('disabled')).toBe(true)
  })

  it('words an effect’s menu in the interface language', async () => {
    await setLocale('de')
    const { user } = renderWithRecord(bitcrushFirmware, hardClipRecord)

    await user.click(screen.getByRole('button', { name: 'Aktionen für Hall' }))

    expect(screen.getByRole('menuitem', { name: 'Nach vorn verschieben' })).toBeTruthy()
    expect(screen.getByRole('menuitem', { name: 'Nach hinten verschieben' })).toBeTruthy()
    await setLocale('en-GB')
  })

  // A help button inside a label takes the click the label forwards, so clicking a caption opened
  // its help instead of focusing its field.
  it('opens no help when any caption on the page is clicked', async () => {
    const { user } = renderWithRecord(bitcrushFirmware, hardClipRecord)
    const captions = [...document.querySelectorAll('label')].filter((label) =>
      label.htmlFor ? document.getElementById(label.htmlFor) : false,
    )

    expect(document.querySelectorAll('label [aria-controls][aria-expanded]')).toHaveLength(0)
    // The effects' parameter rows, Distortion type, presets and Bitcrush rows among them.
    expect(captions.length).toBeGreaterThan(20)
    for (const caption of captions) {
      await user.click(caption)
      expect(screen.queryByRole('note')).toBeNull()
    }
  })

  it('takes a drag back in one undo', async () => {
    layOutEffectBoxes()
    const { user } = renderWithRecord(bitcrushFirmware, hardClipRecord)
    await dragEffect(user, 'Phaser', '[ArrowLeft][ArrowLeft]')
    await waitFor(() => expect(effectOrderNames().at(-1)).not.toBe('Phaser'))

    await user.click(screen.getByRole('button', { name: 'Undo' }))

    expect(effectOrderNames().at(-1)).toBe('Phaser')
  })

  it('cannot change the order of a patch without a record, and says why', () => {
    renderWithRecord(bitcrushFirmware)

    expect(screen.queryByRole('button', { name: /^Reorder / })).toBeNull()
    expect(
      screen.getByText(
        'This patch didn’t come from the FM1, so it takes the order of the preset it’s written over.',
      ),
    ).toBeTruthy()
  })

  it('says when a patch keeps a changed order for firmware that plays its own', () => {
    renderWithRecord({ identity: 'FM-1_015', kind: 'mvave' }, hardClipRecord)

    expect(screen.queryByRole('button', { name: /^Reorder / })).toBeNull()
    expect(
      screen.getByText(
        'Kept for Baud Girl’s firmware: a changed effect order. This FM1 plays the effects in its own order.',
      ),
    ).toBeTruthy()
  })

  it('names the grips in the interface language', async () => {
    await setLocale('de')
    renderWithRecord(bitcrushFirmware, hardClipRecord)

    expect(screen.getByRole('button', { name: 'Hall verschieben' })).toBeTruthy()
    await setLocale('en-GB')
  })
})
