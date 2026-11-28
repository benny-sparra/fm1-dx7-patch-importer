import { expect, test, type Page } from '@playwright/test'

import {
  clearSentMidi,
  fakeMidiRequests,
  installFakeMidi,
  receiveMidi,
  sentMidi,
  sentSysex,
  setMidiDeviceConnected,
} from './fake-midi'

// A DX7 single-voice dump is F0 43 0n 00 01 1B, 155 voice bytes, a checksum and F7.
const singleVoiceDumpLength = 163
// A 32-voice bank dump is F0 43 0n 09 20 00, 4,096 packed voice bytes, a checksum and F7.
const bankDumpLength = 4104

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', (route) => route.abort())
})

async function openLibrarian(page: Page) {
  await page.goto('/')
  // A first visit always meets the guide, which arrives with its own chunk, so waiting for it
  // keeps it from opening over the first clicks of the journey.
  const helpDialog = page.getByRole('dialog', { name: 'Welcome to the FM1 editor & librarian' })
  await expect(helpDialog).toBeVisible()
  await helpDialog.getByRole('button', { name: 'Close help' }).click()
  await expect(helpDialog).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Patch banks' })).toBeVisible()
}

async function switchMidiOn(page: Page) {
  // The switch's checkbox sits under its drawn track, so it is operated through its label.
  await page.getByText('MIDI offline', { exact: true }).locator('visible=true').first().click()
  await expect(
    page.getByRole('switch', { name: 'MIDI online' }).locator('visible=true').first(),
  ).toBeChecked()
}

function slotButtons(page: Page) {
  return page.getByRole('button', { name: /^Send .+ to FM1$/ })
}

test('the fake exposes two independent MIDI port pairs', async ({ page }) => {
  await installFakeMidi(page, {
    devices: [
      { id: 'fm1', portName: 'FM-1 A' },
      { id: 'second', portName: 'FM-1 B' },
    ],
  })
  await page.goto('about:blank')
  const ports = await page.evaluate(async () => {
    const access = await navigator.requestMIDIAccess({ sysex: true })
    return { inputs: [...access.inputs.keys()], outputs: [...access.outputs.keys()] }
  })

  expect(ports).toEqual({
    inputs: ['fm1-input', 'second-input'],
    outputs: ['fm1-output', 'second-output'],
  })
})

test('the fake isolates device traffic and drops pending replies across disconnect while reusing ports', async ({
  page,
}) => {
  await installFakeMidi(page, {
    devices: [
      { id: 'fm1', portName: 'FM-1 A' },
      { id: 'second', portName: 'FM-1 B' },
    ],
  })
  await page.goto('about:blank')
  await page.clock.install({ time: new Date('2026-11-09T12:00:00Z') })
  await page.clock.pauseAt(new Date('2026-11-09T12:00:01Z'))
  const probe = await page.evaluateHandle(async (request) => {
    const access = await navigator.requestMIDIAccess({ sysex: true })
    const inputA = access.inputs.get('fm1-input')
    const inputB = access.inputs.get('second-input')
    const outputB = access.outputs.get('second-output')
    if (!inputA || !inputB || !outputB) throw new Error('Missing fake ports.')
    const receivedA: number[][] = []
    const receivedB: number[][] = []
    const changes: string[] = []
    inputA.onmidimessage = (event) => receivedA.push(Array.from(event.data ?? []))
    inputB.onmidimessage = (event) => receivedB.push(Array.from(event.data ?? []))
    access.onstatechange = (event) => changes.push(`${event.port?.id}:${event.port?.state}`)
    outputB.send(request)
    return { access, inputB, outputB, receivedA, receivedB, changes }
  }, fakeMidiRequests.identity)

  await setMidiDeviceConnected(page, 'second', false)
  await page.clock.runFor(1)
  expect(await probe.evaluate((state) => state.receivedB)).toEqual([])
  await receiveMidi(page, [0x90, 67, 92], 'second')
  expect(await probe.evaluate((state) => state.receivedB)).toEqual([])
  await setMidiDeviceConnected(page, 'second', true)
  await setMidiDeviceConnected(page, 'second', true)
  expect(
    await probe.evaluate(
      (state) =>
        state.access.outputs.get('second-output') === state.outputB &&
        state.access.inputs.get('second-input') === state.inputB,
    ),
  ).toBe(true)
  expect(await probe.evaluate((state) => state.changes)).toEqual([
    'second-input:disconnected',
    'second-output:disconnected',
    'second-input:connected',
    'second-output:connected',
  ])
  await receiveMidi(page, [0x90, 67, 92], 'second')
  expect(await probe.evaluate((state) => state.receivedA)).toEqual([])
  expect(await probe.evaluate((state) => state.receivedB)).toEqual([[0x90, 67, 92]])
  await probe.evaluate((state, request) => state.outputB.send(request), fakeMidiRequests.identity)
  await setMidiDeviceConnected(page, 'second', false)
  await setMidiDeviceConnected(page, 'second', true)
  await page.clock.runFor(1)
  expect(await probe.evaluate((state) => state.receivedB)).toEqual([[0x90, 67, 92]])
  await clearSentMidi(page)
  await page.evaluate(async () => {
    const access = await navigator.requestMIDIAccess({ sysex: true })
    access.outputs.get('fm1-output')?.send([0x90, 60, 90])
    access.outputs.get('second-output')?.send([0x91, 67, 92])
  })
  expect(await sentMidi(page, 'fm1')).toEqual([[0x90, 60, 90]])
  expect(await sentMidi(page, 'second')).toEqual([[0x91, 67, 92]])
  expect(await sentMidi(page)).toEqual([
    [0x90, 60, 90],
    [0x91, 67, 92],
  ])
  await clearSentMidi(page)
  expect(await sentMidi(page)).toEqual([])
  expect(await sentMidi(page, 'fm1')).toEqual([])
  expect(await sentMidi(page, 'second')).toEqual([])
  await probe.dispose()
})

const padNoteOns = [
  [0x90, 53, 72],
  [0x90, 57, 72],
  [0x90, 60, 72],
  [0x90, 64, 72],
]
const padNoteOffs = [
  [0x80, 53, 0],
  [0x80, 57, 0],
  [0x80, 60, 0],
  [0x80, 64, 0],
]

async function chooseOutput(page: Page, output: string, input: string) {
  const settings = page.getByLabel('Settings', { exact: true }).locator('visible=true').first()
  await settings.click()
  await page.getByRole('combobox', { name: 'Output', exact: true }).selectOption(output)
  await expect(page.getByRole('combobox', { name: 'Input monitor', exact: true })).toHaveValue(
    input,
  )
  await settings.click()
}

async function startPadPhrase(page: Page) {
  await page.route('https://**/*', (route) => route.abort())
  await installFakeMidi(page, {
    devices: [
      { id: 'fm1', portName: 'FM-1 A' },
      { id: 'second', portName: 'FM-1 B' },
    ],
  })
  await openLibrarian(page)
  await switchMidiOn(page)
  await expect.poll(() => sentMidi(page, 'fm1')).toEqual([fakeMidiRequests.identity])
  expect(await sentMidi(page, 'second')).toEqual([])
  await page.getByRole('button', { name: 'Keyboard', exact: true }).first().click()
  const keyboard = page.getByRole('dialog', { name: 'Piano keyboard' })
  await keyboard.getByRole('combobox', { name: 'Phrase', exact: true }).selectOption('pad')
  await page.clock.install({ time: new Date('2026-11-09T12:00:00Z') })
  await page.clock.pauseAt(new Date('2026-11-09T12:00:01Z'))
  await clearSentMidi(page)
  await keyboard.getByRole('button', { name: 'Play the phrase', exact: true }).click()
  await page.clock.runFor(1)
  await expect.poll(() => sentMidi(page, 'fm1')).toEqual(padNoteOns)
  await expect(keyboard.getByRole('button', { name: 'Stop the phrase', exact: true })).toBeVisible()
  return keyboard
}

test('a looping phrase releases its old output and stops when another output is selected', async ({
  page,
}) => {
  const keyboard = await startPadPhrase(page)

  await chooseOutput(page, 'second-output', 'second-input')
  await page.clock.runFor(1)

  await expect(keyboard.getByRole('button', { name: 'Play the phrase', exact: true })).toBeVisible()
  expect(await sentMidi(page, 'fm1')).toEqual([...padNoteOns, ...padNoteOffs])
  expect(await sentMidi(page, 'second')).toEqual([fakeMidiRequests.identity])
  await page.clock.runFor(13000)
  expect(await sentMidi(page, 'fm1')).toEqual([...padNoteOns, ...padNoteOffs])
  expect(await sentMidi(page, 'second')).toEqual([fakeMidiRequests.identity])
})

test('a looping phrase releases the original note channel and stops when that channel changes', async ({
  page,
}) => {
  const keyboard = await startPadPhrase(page)

  await page
    .getByRole('combobox', { name: 'Note channel', exact: true })
    .locator('visible=true')
    .first()
    .selectOption('3')

  await expect(keyboard.getByRole('button', { name: 'Play the phrase', exact: true })).toBeVisible()
  expect(await sentMidi(page, 'fm1')).toEqual([...padNoteOns, ...padNoteOffs])
  await page.clock.runFor(13000)
  expect(await sentMidi(page, 'fm1')).toEqual([...padNoteOns, ...padNoteOffs])
  expect(await sentMidi(page, 'second')).toEqual([])
})

test('MIDI panic stops a looping phrase so it cannot strike the released notes again', async ({
  page,
}) => {
  const keyboard = await startPadPhrase(page)

  await page.getByRole('button', { name: 'MIDI panic', exact: true }).click()

  await expect(keyboard.getByRole('button', { name: 'Play the phrase', exact: true })).toBeVisible()
  await page.clock.runFor(13000)
  const messages = await sentMidi(page, 'fm1')
  expect(messages.filter(([status]) => status === 0x90)).toEqual(padNoteOns)
  const releases = messages.filter(([status]) => status === 0x80)
  expect(new Set(releases.map(([, note]) => note))).toEqual(
    new Set(Array.from({ length: 128 }, (_, note) => note)),
  )
  expect(releases).toEqual(expect.arrayContaining(padNoteOffs))
  expect(messages.every(([status]) => status === 0x80 || status === 0x90)).toBe(true)
  expect(await sentMidi(page, 'second')).toEqual([])
})

test('a looping phrase stops on disconnect, selects no other device and does not resume on reconnect', async ({
  page,
}) => {
  const keyboard = await startPadPhrase(page)

  await setMidiDeviceConnected(page, 'fm1', false)

  await expect(keyboard.getByRole('button', { name: 'Play the phrase', exact: true })).toBeVisible()
  const settings = page.getByLabel('Settings', { exact: true }).locator('visible=true').first()
  await settings.click()
  await expect(page.getByRole('combobox', { name: 'Output', exact: true })).toHaveValue('')
  await page.clock.runFor(13000)
  expect(await sentMidi(page, 'second')).toEqual([])

  await setMidiDeviceConnected(page, 'fm1', true)
  await page.clock.runFor(1)
  await expect(page.getByRole('combobox', { name: 'Output', exact: true })).toHaveValue(
    'fm1-output',
  )
  await expect(page.getByRole('combobox', { name: 'Input monitor', exact: true })).toHaveValue(
    'fm1-input',
  )
  await settings.click()
  await page.clock.runFor(13000)
  await expect(keyboard.getByRole('button', { name: 'Play the phrase', exact: true })).toBeVisible()
  expect(await sentMidi(page, 'fm1')).toEqual([...padNoteOns, fakeMidiRequests.identity])
  expect(await sentMidi(page, 'second')).toEqual([])
})

for (const scenario of [
  {
    firmware: 'smk37',
    label: 'identified stock SMK-37',
    send: 'Send to SMK-37',
    identityFrames: [fakeMidiRequests.identity],
  },
  {
    firmware: 'unanswered',
    label: 'unanswered output named SMK',
    send: 'Send to FM1',
    identityFrames: [
      fakeMidiRequests.identity,
      fakeMidiRequests.identity,
      fakeMidiRequests.identity,
    ],
  },
] as const) {
  test(`a bank send to an ${scenario.label} is refused without sending a bank dump`, async ({
    page,
  }) => {
    await page.route('https://**/*', (route) => route.abort())
    await installFakeMidi(page, {
      devices: [
        { id: 'fm1', portName: 'FM-1 A' },
        { id: 'smk', portName: 'SMK-37 Pro-Private', firmware: scenario.firmware },
      ],
    })
    await openLibrarian(page)
    await switchMidiOn(page)
    // Explicitly establish the baseline route, regardless of automatic port-name preference.
    await chooseOutput(page, 'fm1-output', 'fm1-input')
    await expect(page.getByTitle(/^The FM1 runs M-VAVE’s own firmware, V15\./)).toBeVisible()
    await clearSentMidi(page)
    await page.clock.install({ time: new Date('2026-11-09T12:00:00Z') })
    await page.clock.pauseAt(new Date('2026-11-09T12:00:01Z'))

    await chooseOutput(page, 'smk-output', 'smk-input')
    await page.clock.runFor(1)
    await page.getByRole('button', { name: scenario.send, exact: true }).first().click()

    const refused = page.getByRole('dialog', {
      name: 'The SMK-37 would save a bank over its presets, so none is sent',
      exact: true,
    })
    await expect(refused).toBeVisible()
    await expect(refused.getByRole('button', { name: /^Send to/ })).toHaveCount(0)
    await page.clock.runFor(5000)
    await expect(refused).toBeVisible()
    await expect(refused.getByRole('button', { name: /^Send to/ })).toHaveCount(0)
    expect(await sentMidi(page, 'fm1')).toEqual([])
    expect(await sentMidi(page, 'smk')).toEqual(scenario.identityFrames)
    expect((await sentSysex(page)).filter((message) => message.length === bankDumpLength)).toEqual(
      [],
    )
  })
}

test.describe('with an FM-1 connected', () => {
  test.beforeEach(async ({ page }) => {
    await installFakeMidi(page)
    await openLibrarian(page)
    await switchMidiOn(page)
  })

  test('selects the FM1 program for a slot in a factory bank, then sends its voice and effects once', async ({
    page,
  }) => {
    const slot = slotButtons(page).nth(2)

    await slot.click()
    await expect.poll(() => sentMidi(page)).toContainEqual([0xc0, 2])
    await expect.poll(async () => (await sentSysex(page)).length).toBe(1)
    // The effect settings follow on the FX channel (2) as Control Changes.
    await expect
      .poll(async () => (await sentMidi(page)).filter(([status]) => status === 0xb1).length)
      .toBe(24)
    await slot.click()

    const messages = await sentMidi(page)
    const programAt = messages.findIndex(([status]) => status === 0xc0)
    const dumpAt = messages.findIndex((message) => message.length === singleVoiceDumpLength)
    const firstEffectAt = messages.findIndex(([status]) => status === 0xb1)
    expect(programAt).toBeLessThan(dumpAt)
    expect(dumpAt).toBeLessThan(firstEffectAt)
    // A repeated click finds the same sound in the edit buffer, so nothing more is sent.
    await expect.poll(async () => (await sentMidi(page)).length).toBe(messages.length)
    expect(messages.filter(([status]) => status === 0xc0)).toHaveLength(1)
  })

  test('sends a slot in an added bank to the FM1 edit buffer once, however often it is clicked', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Add new bank…' }).locator('visible=true').click()
    const addBank = page.getByRole('dialog', { name: /^Add bank/ })
    await addBank.getByRole('button', { name: 'Next' }).click()
    await addBank.getByRole('button', { name: 'Next' }).click()
    await addBank.getByRole('radio', { exact: true, name: 'Factory' }).locator('..').click()
    await addBank.getByRole('radio', { exact: true, name: 'ROM1A Master' }).locator('..').click()
    await addBank.getByRole('button', { name: 'Create bank' }).click()
    await expect(addBank).toBeHidden()
    const slot = slotButtons(page).first()

    await slot.click()
    await expect.poll(async () => (await sentSysex(page)).length).toBe(1)
    await slot.click()

    const [dump] = await sentSysex(page)
    expect(dump).toHaveLength(singleVoiceDumpLength)
    expect(dump.slice(0, 6)).toEqual([0xf0, 0x43, 0x00, 0x00, 0x01, 0x1b])
    expect(dump.at(-1)).toBe(0xf7)
    // A repeated click finds the same sound in the edit buffer, so nothing more is sent.
    await expect.poll(async () => (await sentSysex(page)).length).toBe(1)
  })

  test('sends the selected bank as a 32-voice dump after the destination instructions', async ({
    page,
  }) => {
    await page.getByRole('button', { exact: true, name: 'Send to FM1' }).first().click()
    const instructions = page.getByRole('dialog', {
      name: 'Choose the destination bank on your FM1',
    })
    await instructions.getByRole('button', { name: 'Send to FM1' }).click()

    await expect(
      page.getByText('“Bank 1” was sent. Choose its destination on the FM1.'),
    ).toBeVisible()
    const dumps = await sentSysex(page)
    expect(dumps.map((dump) => dump.length)).toEqual([bankDumpLength])
    expect(dumps[0].slice(0, 6)).toEqual([0xf0, 0x43, 0x00, 0x09, 0x20, 0x00])
  })

  test('sends Favourites as a bank, with INIT VOICE in the slots after it', async ({ page }) => {
    const heart = page.getByRole('button', { name: /^Favourite / }).first()
    const name = (await heart.getAttribute('aria-label'))?.replace(/^Favourite \S+ /, '') ?? ''
    await heart.click()
    await expect(heart).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { exact: true, name: 'Favourites' }).click()

    await page.getByRole('button', { exact: true, name: 'Send to FM1' }).first().click()
    const instructions = page.getByRole('dialog', {
      name: 'Choose the destination bank on your FM1',
    })
    await expect(
      instructions.getByText(
        'A bank holds 32 patches, so sending Favourites fills the last 31 slots with INIT VOICE.',
      ),
    ).toBeVisible()
    await instructions.getByRole('button', { name: 'Send to FM1' }).click()

    await expect(
      page.getByText(
        'Favourites was sent, with INIT VOICE in the last 31 slots. Choose its destination on the FM1.',
      ),
    ).toBeVisible()
    const [dump] = await sentSysex(page)
    expect(dump).toHaveLength(bankDumpLength)
    // Each packed voice is 128 bytes after the six-byte header, with its name in the last ten.
    const voiceName = (slot: number) =>
      String.fromCharCode(...dump.slice(6 + slot * 128 + 118, 6 + slot * 128 + 128)).trimEnd()
    expect(voiceName(0)).toBe(name.trimEnd())
    expect(voiceName(1)).toBe('INIT VOICE')
    expect(voiceName(31)).toBe('INIT VOICE')
  })

  test('sends each voice edit to the FM1 as a parameter change', async ({ page }) => {
    // Opened from the slot's menu, since a double-click's first click also plays the slot.
    const label = (await slotButtons(page).first().getAttribute('aria-label')) ?? ''
    const slotAndName = label.replace(/^Send (.+) to FM1$/, '$1')
    await page
      .getByRole('button', { exact: true, name: `Actions for ${slotAndName}` })
      .first()
      .click()
    await page.getByRole('menuitem', { name: 'Edit' }).click()
    // The editor puts its voice in the FM1 edit buffer before it sends single edits, and holds the
    // way back until it has. An edit made before then resends the whole voice instead.
    await expect(page.getByRole('button', { name: 'Back to patch banks' })).toBeEnabled()
    expect((await sentSysex(page)).map((message) => message.length)).toEqual([
      singleVoiceDumpLength,
    ])

    const lfoSpeed = page.getByRole('slider', { name: 'LFO speed' })
    const speed = Number(await lfoSpeed.inputValue())
    await lfoSpeed.focus()
    await lfoSpeed.press('ArrowRight')

    // LFO speed is voice parameter 137: group bits 01, low bits 09.
    await expect
      .poll(() => sentSysex(page))
      .toContainEqual([0xf0, 0x43, 0x10, 0x01, 0x09, speed + 1, 0xf7])
  })

  test('names the M-VAVE firmware and its release beside MIDI online', async ({ page }) => {
    const badge = page.getByTitle(/^The FM1 runs M-VAVE’s own firmware, V15\./)

    await expect(badge).toBeVisible()
    await expect(badge.getByText('M-VAVE firmware, V15')).toBeAttached()
  })

  test('shows notes played on the FM1 in the MIDI log', async ({ page }) => {
    await receiveMidi(page, [0x90, 60, 100])
    await receiveMidi(page, [0xf8])

    await page.getByRole('button', { name: 'MIDI log' }).first().click()

    const log = page.getByRole('dialog', { name: 'MIDI log' })
    await expect(log.getByText('Ch 1 Note On: C4 (velocity 100)')).toBeVisible()
  })

  test('sends a MIDI panic as a Note Off for every note on the note channel', async ({ page }) => {
    await page.getByRole('button', { name: 'MIDI panic' }).click()

    const noteOffs = () =>
      sentMidi(page).then((messages) =>
        messages.filter(([status]) => status === 0x80).map(([, note]) => note),
      )
    await expect.poll(noteOffs).toEqual(Array.from({ length: 128 }, (_, note) => note))
    await expect(
      page.getByText('MIDI panic sent. Every note on the note channel was released.'),
    ).toBeVisible()
  })

  test('moves the keyboard by its header without selecting the header text', async ({ page }) => {
    await page.getByRole('button', { name: 'Keyboard' }).first().click()
    const keyboard = page.getByRole('dialog', { name: 'Piano keyboard' })
    await expect(keyboard).toBeVisible()
    const title = keyboard.getByText('Keyboard', { exact: true })
    const start = await title.boundingBox()
    if (!start) throw new Error('The keyboard title has no position.')
    const before = await keyboard.boundingBox()

    await page.mouse.move(start.x + 4, start.y + start.height / 2)
    await page.mouse.down()
    await page.mouse.move(start.x + 80, start.y + 60, { steps: 8 })
    await page.mouse.up()

    expect((await keyboard.boundingBox())?.y).not.toBe(before?.y)
    expect(await page.evaluate(() => window.getSelection()?.toString() ?? '')).toBe('')
  })

  test('plays a patch from a bank file before importing it, leaving the bank unchanged', async ({
    page,
  }) => {
    const slotsBefore = await slotButtons(page).allTextContents()
    await page.getByLabel('Actions for Bank 1').locator('visible=true').click()
    await page.getByRole('button', { exact: true, name: 'Import DX7 bank…' }).click()
    const dialog = page.getByRole('dialog', { name: 'Import over “Bank 1”?' })
    await dialog
      .getByLabel('Choose a DX7 SysEx file')
      .setInputFiles('public/dx7-banks/factory/rom1a.syx')
    await dialog.getByRole('button', { name: 'Next' }).click()

    await dialog.getByRole('button', { name: /^Play .+, patch 5$/ }).click()

    await expect
      .poll(async () => (await sentSysex(page)).at(-1)?.length)
      .toBe(singleVoiceDumpLength)
    await dialog.getByRole('button', { name: 'Close' }).click()
    expect(await slotButtons(page).allTextContents()).toEqual(slotsBefore)
  })

  test('strikes the keyboard at the velocity chosen in its header', async ({ page }) => {
    await page.getByRole('button', { name: 'Keyboard' }).first().click()
    const keyboard = page.getByRole('dialog', { name: 'Piano keyboard' })
    await expect(keyboard).toBeVisible()

    await keyboard.getByRole('slider', { name: 'Level' }).fill('40')
    await keyboard.getByRole('button', { name: 'Close keyboard' }).focus()
    await page.keyboard.down('a')
    await page.keyboard.up('a')

    await expect.poll(() => sentMidi(page)).toContainEqual([0x90, 48, 40])
  })

  test('plays an audition phrase at the level chosen in the keyboard header', async ({ page }) => {
    await page.getByRole('button', { name: 'Keyboard' }).first().click()
    const keyboard = page.getByRole('dialog', { name: 'Piano keyboard' })
    await expect(keyboard).toBeVisible()

    await keyboard.getByRole('slider', { name: 'Level' }).fill('48')
    await keyboard.getByRole('button', { name: 'Play the phrase' }).click()

    // The arpeggio's C3 and G3 are written at 96 and 92, so half the default level halves them.
    await expect.poll(() => sentMidi(page)).toContainEqual([0x90, 48, 48])
    await expect.poll(() => sentMidi(page)).toContainEqual([0x90, 55, 46])
    await keyboard.getByRole('button', { name: 'Stop the phrase' }).click()
  })

  test('loops an audition phrase from the keyboard and silences it on stop', async ({ page }) => {
    await page.getByRole('button', { name: 'Keyboard' }).first().click()
    const keyboard = page.getByRole('dialog', { name: 'Piano keyboard' })
    await expect(keyboard).toBeVisible()

    await keyboard.getByRole('button', { name: 'Play the phrase' }).click()

    // The arpeggio opens on C3 at velocity 96, then G3 at 92.
    await expect.poll(() => sentMidi(page)).toContainEqual([0x90, 48, 96])
    await expect.poll(() => sentMidi(page)).toContainEqual([0x90, 55, 92])

    await keyboard.getByRole('button', { name: 'Stop the phrase' }).click()

    await expect.poll(() => sentMidi(page).then((messages) => messages.at(-1)?.[0])).toBe(0x80)
    const afterStop = (await sentMidi(page)).length
    await page.waitForTimeout(1500)
    expect((await sentMidi(page)).length).toBe(afterStop)
    await expect(keyboard.getByRole('button', { name: 'Play the phrase' })).toBeVisible()
  })
})

// macOS names the FM1's ports USB Composite Device, which once showed as "USB Composite Dev", cut
// off without an ellipsis, beside another select in a two-column Settings panel.
for (const width of [1280, 768, 360]) {
  test(`shows the FM1's full macOS port name in Settings at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ height: 900, width })
    await installFakeMidi(page, { portName: 'USB Composite Device' })
    await openLibrarian(page)
    await switchMidiOn(page)

    await page.getByLabel('Settings', { exact: true }).locator('visible=true').first().click()
    for (const name of ['Output', 'Input monitor']) {
      const select = page.getByRole('combobox', { name })
      await expect(select).toHaveAttribute('title', 'USB Composite Device')
      const room = await select.evaluate((element) => {
        const style = getComputedStyle(element)
        const context = document.createElement('canvas').getContext('2d')!
        context.font = style.font
        const available =
          element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        return available - context.measureText('USB Composite Device').width
      })
      expect(room, `${name} has room for the whole name`).toBeGreaterThanOrEqual(0)
    }
  })
}

test('offers to reconnect instead of sending a bank when SysEx access was declined', async ({
  page,
}) => {
  await installFakeMidi(page, { sysex: false })
  await openLibrarian(page)
  await switchMidiOn(page)

  await page.getByRole('button', { exact: true, name: 'Send to FM1' }).first().click()

  await expect(page.getByRole('button', { name: 'Reconnect MIDI with SysEx' })).toBeVisible()
  expect(await sentSysex(page)).toEqual([])
})

test('selects the FM1 program for a factory slot with its effects alone when SysEx access was declined', async ({
  page,
}) => {
  await installFakeMidi(page, { sysex: false })
  await openLibrarian(page)
  await switchMidiOn(page)

  await slotButtons(page).nth(2).click()

  await expect.poll(() => sentMidi(page)).toContainEqual([0xc0, 2])
  await expect
    .poll(async () => (await sentMidi(page)).filter(([status]) => status === 0xb1).length)
    .toBe(24)
  expect(await sentSysex(page)).toEqual([])
})

test.describe('with an FM-1 on FM-1+VA firmware', () => {
  test.beforeEach(async ({ page }) => {
    await installFakeMidi(page, { firmware: 'fm1-va' })
    await openLibrarian(page)
    await switchMidiOn(page)
  })

  test('sends a slot in an added bank as parameter changes, never as a single-voice dump', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Add new bank…' }).locator('visible=true').click()
    const addBank = page.getByRole('dialog', { name: /^Add bank/ })
    await addBank.getByRole('button', { name: 'Next' }).click()
    await addBank.getByRole('button', { name: 'Next' }).click()
    await addBank.getByRole('radio', { exact: true, name: 'Factory' }).locator('..').click()
    await addBank.getByRole('radio', { exact: true, name: 'ROM1A Master' }).locator('..').click()
    await addBank.getByRole('button', { name: 'Create bank' }).click()
    await expect(addBank).toBeHidden()

    await slotButtons(page).first().click()

    // FM-1+VA stores a single-voice dump over the selected preset, so the patch arrives as its 155
    // parameter changes, F0 43 10 pp qq vv F7, which it holds as an unsaved edit.
    await expect.poll(async () => (await sentSysex(page)).length, { timeout: 15_000 }).toBe(155)
    const messages = await sentSysex(page)
    expect(messages.every((message) => message.length === 7 && message[2] === 0x10)).toBe(true)
    expect(messages.some((message) => message.length === singleVoiceDumpLength)).toBe(false)
  })

  test('selects the FM1 program for a factory slot, then sends its voice as parameter changes', async ({
    page,
  }) => {
    await expect(page.getByTitle(/^The FM1 runs Baud Girl’s firmware \(FM-1\+VA\)/)).toBeVisible()

    await slotButtons(page).nth(2).click()

    await expect.poll(async () => (await sentSysex(page)).length, { timeout: 15_000 }).toBe(155)
    const messages = await sentMidi(page)
    const programAt = messages.findIndex(([status]) => status === 0xc0)
    const firstParameterAt = messages.findIndex(
      ([status, manufacturer, subStatus]) =>
        status === 0xf0 && manufacturer === 0x43 && subStatus === 0x10,
    )
    expect(messages[programAt]).toEqual([0xc0, 2])
    expect(programAt).toBeLessThan(firstParameterAt)
    expect(messages.some((message) => message.length === singleVoiceDumpLength)).toBe(false)
  })

  test('shows the Baud Girl badge in the header once the FM1 names its firmware', async ({
    page,
  }) => {
    const badge = page.getByTitle(/^The FM1 runs Baud Girl’s firmware \(FM-1\+VA\), FM-1_089\./)

    await expect(badge).toBeVisible()
    await expect(badge.getByRole('img')).toHaveCount(0)
    await expect(badge.getByText('Baud Girl firmware, FM-1_089')).toBeAttached()
  })

  test('shows FM-1+VA on the screen of the FM1 photo in the chosen finish', async ({ page }) => {
    // The other finishes slide out from the lit swatch while the picker has focus.
    await page.getByRole('radio', { name: 'Black FM1 colour' }).focus()
    await page.getByTitle('Orange', { exact: true }).click()

    const photo = page.getByRole('img', { name: 'M-VAVE FM1 synthesiser front panel' })
    await expect(photo).toHaveAttribute('src', /fm1-va-orange-/)
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.complete)).toBe(true)
    expect(await photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
  })

  test('sends a bank by writing its presets, with no Replace Bank question', async ({ page }) => {
    await page.getByRole('button', { exact: true, name: 'Send to FM1' }).first().click()

    // FM-1_089 has the preset write, so the bank is written preset by preset over an FM1 bank
    // chosen in the app, rather than sent as a DX7 bank for the FM1 to ask where it goes.
    await expect(page.getByRole('dialog', { name: 'Send Bank 1 to the FM1' })).toBeVisible()
    await expect(
      page.getByRole('dialog', { name: 'Choose the destination bank on your FM1' }),
    ).toHaveCount(0)
    expect((await sentSysex(page)).some((message) => message.length === bankDumpLength)).toBe(false)
  })
})

test.describe('with an FM-1 on M-VAVE’s Official Open', () => {
  // Tracks 1 to 8 run 303, 808, DX7, and five PSG, as the FM1 answered on 2026-10-16.
  const trackEngines = [1, 2, 0, 3, 3, 3, 3, 3]

  const isInfoRequest = (message: number[]) => message[0] === 0xf0 && message[1] === 0x7d

  async function connectOnChannel(page: Page, channel: number) {
    await page.addInitScript((value) => {
      localStorage.setItem('fm1-midi-channel', value)
    }, String(channel))
    await installFakeMidi(page, { firmware: 'official-open', trackEngines })
    await openLibrarian(page)
    await switchMidiOn(page)
    await expect(page.getByTitle(/^M-VAVE’s Open firmware, V12/)).toBeVisible()
  }

  test('reads the track engines, then sends the patch to the DX7 track on the note channel', async ({
    page,
  }) => {
    await connectOnChannel(page, 3)
    const slot = slotButtons(page).nth(2)
    const name = (await slot.getAttribute('aria-label'))?.replace(/^Send A03 (.+) to FM1$/, '$1')

    await slot.click()

    await expect(page.getByText(`Sent “${name}” to track 3.`, { exact: false })).toBeVisible()
    const messages = (await sentMidi(page)).filter(([status]) => status === 0xf0)
    const [request, dump] = messages.filter((message) => message[1] !== 0x00)
    // Command 0 with its token and checksum, then the dump on channel 3 (02), with no Program
    // Change and no effect controller, which Official Open would take as changes to its tracks.
    const requestChecksum = -request.slice(1, -2).reduce((sum, byte) => sum + byte, 0) & 0x7f
    expect(request).toEqual([
      0xf0,
      0x7d,
      0x46,
      0x4d,
      0x02,
      0x00,
      request[6],
      request[7],
      requestChecksum,
      0xf7,
    ])
    expect(dump).toHaveLength(singleVoiceDumpLength)
    expect(dump.slice(0, 6)).toEqual([0xf0, 0x43, 0x02, 0x00, 0x01, 0x1b])
    const voiceSum = dump.slice(6, 161).reduce((sum, byte) => sum + byte, 0)
    expect((voiceSum + dump[161]) & 0x7f).toBe(0)
    expect(dump.at(-1)).toBe(0xf7)
    expect(String.fromCharCode(...dump.slice(151, 161)).trimEnd()).toBe(name)
    const channelMessages = (await sentMidi(page)).filter(([status]) => status < 0xf0)
    expect(channelMessages).toEqual([])

    // Clicking the same unchanged slot again sends nothing more.
    const count = (await sentMidi(page)).length
    await slot.click()
    await expect.poll(async () => (await sentMidi(page)).length).toBe(count)
  })

  test('sends nothing to a track on another engine, and says how to fix it', async ({ page }) => {
    await connectOnChannel(page, 1)

    await slotButtons(page).nth(2).click()

    await expect(
      page.getByText(
        'Track 1 runs 303, which cannot take a patch, so nothing was sent. Set track 1 to DX7 on the FM1, or choose the note channel of a track that runs DX7.',
      ),
    ).toBeVisible()
    const messages = await sentMidi(page)
    expect(messages.filter(isInfoRequest)).toHaveLength(1)
    expect(messages.some((message) => message.length === singleVoiceDumpLength)).toBe(false)
  })

  test('sends each held key in the editor as one dump when it is let go', async ({ page }) => {
    await connectOnChannel(page, 3)
    await slotButtons(page).nth(2).dblclick()
    const back = page.getByRole('button', { name: 'Back to patch banks' })
    await expect(back).toBeEnabled()
    const dumps = async () =>
      (await sentMidi(page)).filter((message) => message.length === singleVoiceDumpLength)
    await expect.poll(async () => (await dumps()).length).toBeGreaterThan(0)
    const before = (await dumps()).length

    const point = page.getByRole('slider', { name: 'Pitch envelope point 1' })
    await point.focus()
    await page.keyboard.down('ArrowUp')
    await page.keyboard.down('ArrowUp')
    await page.keyboard.down('ArrowUp')
    await page.keyboard.up('ArrowUp')

    await expect.poll(async () => (await dumps()).length).toBe(before + 1)
    expect((await sentSysex(page)).filter((message) => message[2] === 0x10)).toEqual([])
  })
})

test.describe('with an FM-1 on DX747', () => {
  // The fake answers DX747's part reads as DX747 0.1 did in fm1-emu on 2026-11-28: parts on
  // channels 1–5, 7, and 8, and none on channel 6.
  const isPartRead = (message: number[]) => message[0] === 0xf0 && message[1] === 0x7d

  /** `request` as the emulator received it, with the token and checksum of `sent`. */
  function withTokenOf(request: number[], sent: number[]) {
    const body = [...request.slice(1, 6), sent[6], sent[7], ...request.slice(8, -2)]
    return [0xf0, ...body, -body.reduce((sum, byte) => sum + byte, 0) & 0x7f, 0xf7]
  }

  async function connectOnChannel(page: Page, channel: number) {
    await page.addInitScript((value) => {
      localStorage.setItem('fm1-midi-channel', value)
    }, String(channel))
    await installFakeMidi(page, { firmware: 'dx747' })
    await openLibrarian(page)
    await switchMidiOn(page)
    await expect(page.getByTitle(/^The FM1 runs DX747/)).toBeVisible()
  }

  test('reads the parts with exactly the approved requests, then sends to the part on the note channel', async ({
    page,
  }) => {
    await connectOnChannel(page, 3)
    await expect(page.getByText('Patches go to part 3 on channel 3.')).toBeVisible()

    // HELLO, STATE_CRC, then the image: begin kind 5, six chunks, and cancel.
    const reads = (await sentMidi(page)).filter(isPartRead)
    const { dx747EmulatorExchanges: captured } =
      await import('../src/test/dx747-emulator-replies.ts')
    const expected = [
      captured.hello,
      captured.stateCrc,
      captured.begin,
      ...captured.chunks,
      captured.cancel,
    ].map(({ request }) => request)
    expect(reads).toHaveLength(expected.length)
    reads.forEach((sent, index) => expect(sent).toEqual(withTokenOf(expected[index], sent)))
    expect(new Set(reads.map((sent) => sent[6] | (sent[7] << 7))).size).toBe(reads.length)

    await clearSentMidi(page)
    const slot = slotButtons(page).nth(2)
    const name = (await slot.getAttribute('aria-label'))?.replace(/^Send A03 (.+) to FM1$/, '$1')
    await slot.click()

    await expect(page.getByText(`Sent “${name}” to part 3.`)).toBeVisible()
    const [check, dump] = (await sentMidi(page)).filter(([status]) => status === 0xf0)
    // The image is held, so only STATE_CRC goes before the dump on channel 3 (02).
    expect(check).toEqual(withTokenOf(captured.stateCrc.request, check))
    expect(dump).toHaveLength(singleVoiceDumpLength)
    expect(dump.slice(0, 6)).toEqual([0xf0, 0x43, 0x02, 0x00, 0x01, 0x1b])
    expect(String.fromCharCode(...dump.slice(151, 161)).trimEnd()).toBe(name)
    const channelMessages = (await sentMidi(page)).filter(([status]) => status < 0xf0)
    expect(channelMessages).toEqual([])
  })

  test('sends no dump to a channel no part has, and says how to fix it', async ({ page }) => {
    await connectOnChannel(page, 6)
    const notice =
      'No DX747 part has note channel 6, so patches are not sent. Choose a part’s channel as the note channel in MIDI settings, or give a part channel 6 on the FM1.'
    await expect(page.getByText(notice)).toBeVisible()
    await clearSentMidi(page)

    await slotButtons(page).nth(2).click()

    // The click checks the parts, finds none on channel 6, and sends nothing else.
    await expect
      .poll(async () => (await sentMidi(page)).filter(isPartRead).length)
      .toBeGreaterThan(0)
    await expect(page.getByText(notice)).toBeVisible()
    const messages = await sentMidi(page)
    expect(messages.every(isPartRead)).toBe(true)
    expect(messages.map((message) => message[5])).not.toContain(1)
    expect(messages.some((message) => message[1] === 0x43)).toBe(false)
  })
})
