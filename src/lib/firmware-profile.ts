import type { Fm1Firmware } from '@/lib/fm1-firmware'

/**
 * What the editor may do with the firmware an FM1 runs, resolved in one place from `Fm1Firmware`.
 * A new firmware, a release that adds a capability, or a later device's firmware is one entry in
 * `familyProfiles` rather than a predicate in each module that needs it. A family lists only what
 * it can do, so a firmware still being identified, one not recognised, and Felucca, which ignores
 * DX7 voice data, get only the cautious parameter changes, Program Change, and the effect
 * controllers, and no vendor command. Official Open gets less still, and the one vendor command
 * that reads its tracks' engines.
 */
export type FirmwareProfile = {
  capabilities: Readonly<Record<FirmwareCapability, boolean>>
  /**
   * The controller of the first effect parameter, Filter's switch, where `effectControllers` is
   * offered: the editor's effect parameter `n` goes as CC `effectControllerBase + n`.
   */
  effectControllerBase: EffectControllerBase
  family: Fm1Firmware['kind']
  /** How to pace preset writes: faster only on the releases it was tested on. */
  presetWriteTiming: PresetWriteTiming
}

/**
 * CC 0–23, where the effect unit has always been, or CC 70–93, where M-VAVE's V16 moved it
 * (docs/fm1-research.md, "What the firmware shows").
 */
export type EffectControllerBase = 0 | 70

/**
 * - `singleVoiceDumps`: a patch may go as a DX7 single-voice dump, which M-VAVE's firmware puts in
 *   its edit buffer, Official Open in the track on the dump's channel, and DX747 in the framed
 *   layer of the part on it. FM-1+VA writes one straight over the selected stored preset, so every
 *   other firmware gets the patch as parameter changes, which it holds as an unsaved edit
 *   (docs/fm1-research.md, "The editor on FM-1+VA").
 * - `bankDumps`: **Send to FM1** may send a DX7 32-voice bank dump, whose destination the FM1 asks
 *   for on its own screen. The SMK-37 saves a single-voice dump over its selected preset and has
 *   no bank export to back its presets up, so a bank dump would very likely replace a stored bank
 *   for good (docs/hardware-runs/smk37-2026-11-03.md); it gets none. Official Open drops one
 *   unread, on the FM1 and the SMK-37, so it gets none either.
 * - `trackEngineRead`: Official Open's command 0, `F0 7D 'F' 'M' 02 00`, which reads each track's
 *   engine. Where it is offered, a dump goes to the track on the note channel, and only after
 *   command 0 shows that track running DX7, since a dump to another engine is dropped silently.
 * - `parameterChanges`: DX7 parameter changes reach the voice, so a live edit goes as the one
 *   parameter it changed. Official Open drops them, and DX747 would take them only on the part's
 *   channel where the editor's always go to channel 1, so there each edit goes as the whole voice.
 * - `presetRead`: FM-1+VA's preset read, `7D 10` (`readFm1VaPreset`). On any other firmware the
 *   message is an unknown vendor command.
 * - `presetWrite`: FM-1+VA's preset write, `7D 04`, with the read that confirms it.
 * - `soundControls`: FM-1+VA's sound-setting Control Changes (`makeFm1VaSoundControlMessage`).
 * - `algorithmControl`: FM-1+VA's CC 58, an FM preset's Algorithm, among those Control Changes
 *   (docs/fm1-research.md, "FM-1_102 checked in an emulator").
 * - `bitcrush`: Bitcrush and the effect order, mapped on the release that added Bitcrush.
 * - `eightBitParameterChanges`: the 8-Bit editor sends each voice field it changes as the DX7
 *   parameter change of the edit-buffer byte the field lives in, which FM-1+VA plays from the next
 *   note as an unsaved edit. Checked only in an emulator on `FM-1_102` (docs/fm1-research.md,
 *   "Every 8-Bit voice field through a DX7 parameter change"), so no family lists it until a
 *   hardware run (D2) confirms it.
 * - `knobChoices`: what KNOB1–4 play on FM-1+VA's Preset knob bank.
 * - `programChanges`: a slot's Program Change, which selects its stored preset. M-VAVE's Official
 *   Open takes it on a DX7 track as replacing the track's voice with a built-in sound.
 * - `effectControllers`: the effect unit's controllers on the FX channel, from
 *   `effectControllerBase`. Official Open has no such unit and takes them as the volume, pan, and
 *   modulation of the track on that channel.
 * - `presetEffects`: the effect unit follows the preset that plays, so a patch played from its slot
 *   sends its effects with its voice. M-VAVE's V16 gives every Voice one shared FX group, so there
 *   a patch's effects go only as they are edited, and playing a patch leaves the group alone.
 * - `sharedEffects`: one FX group, shared by every Voice and edited live through the effect
 *   controllers, which the standalone Effects view and its named presets drive. M-VAVE's V16.
 * - `selectedVoiceEdits`: the FM1 plays several Voices, each on its own channel, and a dump edits
 *   the Voice selected on its screen while parameter changes reach that Voice only on channel 1 or
 *   All, so the editor says which Voice it reaches. M-VAVE's V16 (docs/fm1-research.md,
 *   "Confirmed on hardware", 2026-10-25).
 * - `effectOrder`: V16's effect order, read and written as the FX order bytes of the updater's
 *   object 4 settings block (`src/lib/v16-settings-block.ts`, approved 2026-10-27). M-VAVE's V16
 *   (`docs/hardware-runs/stock-v16-effect-order-2026-11-01.md`).
 * - `liveEffectsRead`: V16's live FX group read back through object 5's low-offset read
 *   (`src/lib/v16-live-effects.ts`, approved 2026-11-02), which fills the Effects view's rack.
 *   M-VAVE's V16 (`docs/hardware-runs/stock-v16-live-fx-read-2026-11-05.md`).
 * - `multitimbral`: the FM1 plays several Voices, each with its own preset and MIDI channel.
 *   M-VAVE's V16 (docs/hardware-runs/stock-v16-voices-2026-10-26.md).
 * - `trackVoiceRead`: Official Open's read of a DX7 track's voice, commands 1, 2, and 6 with kind
 *   1 (`src/lib/official-open-read.ts`, approved 2026-10-20). It changes nothing on the FM1.
 * - `libraryBankRead`: Official Open's read of a bank of the DX7 library V14 added, the same
 *   commands with kind 4. Only a release that names itself V14 or later is offered it, so a
 *   community or development build, whose name carries no release, is not.
 * - `partStateRead`: DX747's STATE_CRC and state image (commands 24, and 1, 2, and 6 with kind 5),
 *   approved on 2026-11-28, which say which part, and which of its layers, the note channel
 *   reaches (`src/lib/dx747-state.ts`). Where it is offered, a slot click's dump and the editor's
 *   opening dump are sent only to a channel a part has, or when the read gets no answer. They
 *   change nothing on the FM1.
 * - `selectedPresetWrite`: **Write to SMK-37…** may send one DX7 single-voice dump, which the
 *   SMK-37 saves over the preset selected on its synth screen for good. It cannot be told which
 *   preset (no Program Change or Bank Select reaches it) or read one back, so the user selects it
 *   first and confirms. The SMK-37's V015 (docs/hardware-runs/smk37-2026-11-03.md and
 *   smk37-2026-11-08.md); another release needs its own run.
 */
type FirmwareCapability =
  | 'algorithmControl'
  | 'bankDumps'
  | 'bitcrush'
  | 'effectControllers'
  | 'effectOrder'
  | 'eightBitParameterChanges'
  | 'knobChoices'
  | 'libraryBankRead'
  | 'liveEffectsRead'
  | 'multitimbral'
  | 'parameterChanges'
  | 'partStateRead'
  | 'presetEffects'
  | 'presetRead'
  | 'presetWrite'
  | 'programChanges'
  | 'selectedPresetWrite'
  | 'selectedVoiceEdits'
  | 'sharedEffects'
  | 'singleVoiceDumps'
  | 'soundControls'
  | 'trackEngineRead'
  | 'trackVoiceRead'

/** How a run of preset writes is paced. */
type PresetWriteTiming = {
  /** How long a write listens for a reply before it resolves and its read-back is sent. */
  listenMs: number
  /** The least time between sending one write and sending the next. */
  spacingMs: number
}

/**
 * Before FM-1_096: FM-1+VA's Presets page waited 3 s between writes, because writes sent closer
 * together were heard as crackling, and the editor listened 1.5 s after each for a reply. Every
 * firmware without a tested timing of its own is paced this way.
 */
const presetsPageTiming: PresetWriteTiming = { listenMs: 1500, spacingMs: 3000 }

/**
 * From FM-1_096, tested on hardware (docs/fm1-research.md, "FM-1_096"): no wait for a reply, which
 * never comes, so the read-back follows at once. The FM1 answers it about 200 ms after the write,
 * and 320 ms between writes leaves about 120 ms after that, as FM-1+VA's Device Manager waits.
 * Writes with no gap at all read back clean and without crackle, so this keeps a margin.
 */
const deviceManagerTiming: PresetWriteTiming = { listenMs: 0, spacingMs: 320 }

/**
 * The first release with a capability, or the releases from the first to the one before `before`,
 * for a capability a later release takes away.
 */
type ReleaseRange = number | { before: number; from: number }

type FamilyProfile = {
  /**
   * The releases with each capability. A capability not listed is never offered, and 0 is every
   * release, one not yet known included. A range with an end is offered only once the release is
   * known to be before it.
   */
  capabilities: Partial<Record<FirmwareCapability, ReleaseRange>>
  /** The effect controllers' new place and the first release that moved them there. */
  effectControllerBase?: { base: EffectControllerBase; from: number }
  /** A faster preset write timing and the first release it was tested on. */
  presetWriteTiming?: { from: number; timing: PresetWriteTiming }
}

/** What every firmware but Official Open takes, as it always has. */
const channelMessages = {
  bankDumps: 0,
  effectControllers: 0,
  parameterChanges: 0,
  presetEffects: 0,
  programChanges: 0,
} as const

const familyProfiles: Record<Fm1Firmware['kind'], FamilyProfile> = {
  checking: { capabilities: channelMessages },
  // DX747, built on Official Open's code, takes a single-voice dump on a part's channel as an edit
  // to the part's framed layer, but drops a bank dump and has no effect controllers at CC 70–93,
  // and a Program Change loads a library voice the editor does not know. It takes parameter changes
  // on a part's channel too, but the editor's always go to channel 1, so each edit goes as the
  // whole voice on the note channel (docs/dx747-research.md, "Checked in an emulator"; not yet run
  // on hardware). Its state image says which part a channel reaches, read with HELLO's sibling
  // commands approved on 2026-11-28 (`src/lib/dx747-state.ts`).
  dx747: { capabilities: { partStateRead: 0, singleVoiceDumps: 0 } },
  felucca: { capabilities: channelMessages },
  // FM Lab takes a 32-voice bank into the user bank it is on, U1 to U8, saving it at once, and a
  // single-voice dump as an unsaved edit, both over USB only. It ignores DX7 parameter changes, so
  // each edit goes as the whole voice; a Program Change selects its factory voices first, which
  // are not the editor's slots; and CC 1, 7, 10, 11, 71, 74, 91, and 93 play its own controls,
  // so no effect controller is sent (docs/fm-lab-research.md; from source, not yet run on an FM1).
  'fm-lab': { capabilities: { bankDumps: 0, singleVoiceDumps: 0 } },
  'fm1-va': {
    capabilities: {
      ...channelMessages,
      // FM-1_102 added CC 58, an FM preset's Algorithm, to the sound-setting controllers.
      algorithmControl: 102,
      // FM-1_096 added Bitcrush and knob choices.
      bitcrush: 96,
      knobChoices: 96,
      // FM-1_079 added the preset read and the preset write.
      presetRead: 79,
      presetWrite: 79,
      // FM-1_086 added the sound-setting controllers.
      soundControls: 86,
    },
    presetWriteTiming: { from: 96, timing: deviceManagerTiming },
  },
  mvave: {
    capabilities: {
      ...channelMessages,
      // V16's firmware takes the effect unit's controllers at CC 70–93, V15's CC 0–23 handler with
      // 70 added, and its FX group is shared by all eight Voices rather than following a preset
      // (docs/fm1-research.md, "What the firmware shows", 2026-10-23).
      presetEffects: { before: 16, from: 0 },
      // V16's eight Voices each play their own preset on their own channel (2026-10-26).
      multitimbral: 16,
      // V16's eight Voices take a dump on the one selected on screen (2026-10-25).
      selectedVoiceEdits: 16,
      // V16's one FX group is shared by all eight Voices.
      sharedEffects: 16,
      // V16 takes a new effect order in object 4's FX table (2026-11-01).
      effectOrder: 16,
      // V16's live FX group reads back through object 5 (2026-11-05).
      liveEffectsRead: 16,
      singleVoiceDumps: 0,
    },
    effectControllerBase: { base: 70, from: 16 },
  },
  // M-VAVE's Official Open is an eight-track groovebox, not a bank of DX7 presets, and takes a
  // slot's Program Change and the effect controllers as changes to its tracks
  // (docs/fm1-research.md, "Official Open: released source"). It takes a single-voice dump into
  // a DX7 track, and command 0 says which tracks run DX7 (both approved 2026-10-16). It drops
  // any SysEx over 192 bytes, so a bank did nothing on the FM1 (2026-10-16): it gets none.
  // The reads of 2026-10-20 give a DX7 track's voice on every release and, from V14, the banks
  // of its DX7 library (docs/hardware-runs/official-open-v14-reads-2026-10-20.md).
  'official-open': {
    capabilities: {
      libraryBankRead: 14,
      singleVoiceDumps: 0,
      trackEngineRead: 0,
      trackVoiceRead: 0,
    },
  },
  // M-VAVE's SMK-37 keyboard on its stock V015 (docs/hardware-runs/smk37-2026-11-03.md) holds DX7
  // parameter changes as an unsaved edit, but saves a single-voice dump over its selected preset,
  // ignores Program Change, and did nothing with the effect controllers on channel 2. With no
  // bank export to back its presets up, only a write the user confirms sends one, and no bank. The
  // run of 2026-11-08 found no readback and no way to choose the preset, so the user selects it.
  smk37: { capabilities: { parameterChanges: 0, selectedPresetWrite: { before: 16, from: 15 } } },
  unidentified: { capabilities: channelMessages },
}

/**
 * SMK37 OPEN, Official Open ported to the SMK-37 (docs/smk37-open-research.md), counts its own
 * releases from V01 and was cut from a release that has the DX7 library, so every one of its
 * releases reads a library bank. It names itself as the SMK-37's model with Official Open's
 * `8000` number, or as its updater's `SMK37P_OPEN_` and `SMK37E_OPEN_`.
 */
const smk37OpenProfile: FamilyProfile = {
  capabilities: { ...familyProfiles['official-open'].capabilities, libraryBankRead: 0 },
}

function isSmk37Open(firmware: Fm1Firmware) {
  return (
    firmware.kind === 'official-open' &&
    /^(SMK-37 (Pro|Elite)_8000\d{3}|SMK37[EP]_OPEN_\d{3})$/.test(firmware.identity)
  )
}

/**
 * The release a firmware reports as three digits after its model, such as 89 for `FM-1_089`, or 15
 * for the SMK-37's own `SMK-37 Pro_015`, or as the last three of Official Open's six, 14 for
 * `FM-1_8000014`. Official Open's community and development builds and DX747 name no release.
 */
function releaseNumber(firmware: Fm1Firmware) {
  if (firmware.kind === 'checking' || firmware.kind === 'unidentified') return null
  const pattern = firmware.kind === 'official-open' ? /^FM-1_8000(\d{3})$/ : /^[^_]+_(\d{3})$/
  const match = pattern.exec(firmware.identity)
  return match ? Number(match[1]) : null
}

/** What the editor may do with `firmware`. */
export function resolveFirmwareProfile(firmware: Fm1Firmware): FirmwareProfile {
  const release = releaseNumber(firmware)
  const from = (range: ReleaseRange | undefined) => {
    if (range === undefined) return false
    if (typeof range === 'number') return range === 0 || (release !== null && release >= range)
    return release !== null && release >= range.from && release < range.before
  }
  const {
    capabilities,
    effectControllerBase: movedControllers,
    presetWriteTiming: fasterTiming,
  } = isSmk37Open(firmware) ? smk37OpenProfile : familyProfiles[firmware.kind]
  return {
    capabilities: {
      algorithmControl: from(capabilities.algorithmControl),
      bankDumps: from(capabilities.bankDumps),
      bitcrush: from(capabilities.bitcrush),
      effectControllers: from(capabilities.effectControllers),
      effectOrder: from(capabilities.effectOrder),
      eightBitParameterChanges: from(capabilities.eightBitParameterChanges),
      knobChoices: from(capabilities.knobChoices),
      libraryBankRead: from(capabilities.libraryBankRead),
      liveEffectsRead: from(capabilities.liveEffectsRead),
      multitimbral: from(capabilities.multitimbral),
      parameterChanges: from(capabilities.parameterChanges),
      partStateRead: from(capabilities.partStateRead),
      presetEffects: from(capabilities.presetEffects),
      presetRead: from(capabilities.presetRead),
      presetWrite: from(capabilities.presetWrite),
      programChanges: from(capabilities.programChanges),
      selectedPresetWrite: from(capabilities.selectedPresetWrite),
      selectedVoiceEdits: from(capabilities.selectedVoiceEdits),
      sharedEffects: from(capabilities.sharedEffects),
      singleVoiceDumps: from(capabilities.singleVoiceDumps),
      soundControls: from(capabilities.soundControls),
      trackEngineRead: from(capabilities.trackEngineRead),
      trackVoiceRead: from(capabilities.trackVoiceRead),
    },
    effectControllerBase:
      movedControllers && from(movedControllers.from) ? movedControllers.base : 0,
    family: firmware.kind,
    presetWriteTiming:
      fasterTiming && from(fasterTiming.from) ? fasterTiming.timing : presetsPageTiming,
  }
}

/**
 * Whether a DX7 bank may go to `outputName` on `firmware`. A port named for the SMK-37 gets none
 * until its firmware is known to take one: with an FM1 plugged in too, an input on the other
 * device leaves the SMK-37 unidentified, and it would save the bank over its presets.
 */
export function sendsBankTo(firmware: Fm1Firmware, outputName = '') {
  const unknown = firmware.kind === 'checking' || firmware.kind === 'unidentified'
  return (
    resolveFirmwareProfile(firmware).capabilities.bankDumps && !(unknown && /smk/i.test(outputName))
  )
}
