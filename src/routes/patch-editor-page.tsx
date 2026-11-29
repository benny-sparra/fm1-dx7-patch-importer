import { AudioWaveform, Dices, Eraser, Sparkles } from 'lucide-react'
import {
  type RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { useTranslation } from 'react-i18next'

import '@/i18n/editor-help'
import { OperatorRack, RackPanelHelp } from '@/components/editor/editor-workspace'
import { CompareOverlay } from '@/components/editor/compare-overlay'
import { FocusedOperatorPanel } from '@/components/editor/focused-operator-panel'
import { EffectsUnit } from '@/components/editor/effects-unit'
import { GlobalConfigurationPanel } from '@/components/editor/global-configuration-panel'
import { KnobChoicesPanel } from '@/components/editor/knob-choices-panel'
import { OperatorTable } from '@/components/editor/operator-table'
import { PatchEditorHeader } from '@/components/editor/patch-editor-header'
import { UnsavedEditorDialog } from '@/components/editor/unsaved-editor-dialog'
import { dx747PartText } from '@/components/midi/dx747-part-text'
import { MidiSysexWarning } from '@/components/midi/midi-sysex-warning'
import { InfoNotice } from '@/components/ui/info-notice'
import {
  RackPanelCollapseToggle,
  RackPanelCollapsibleBody,
  RackPanelTitle,
} from '@/components/ui/rack-panel'
import type { Patch } from '@/data/patches'
import { useDismissableDetails } from '@/hooks/use-dismissable-details'
import { useInfoToast } from '@/hooks/use-info-toast'
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts'
import { useMediaQuery } from '@/hooks/use-media-query'
import type { MidiController } from '@/hooks/use-midi'
import { unpackDx7Voice, type Dx7Voice } from '@/lib/dx7'
import { resolveFirmwareProfile } from '@/lib/firmware-profile'
import { getFm1EffectParameters, makeFm1EditorParameters } from '@/lib/fm1-effects'
import {
  FM1_EDITOR_PARAMETER_COUNT,
  FM1_VA_BITCRUSH_START,
  FM1_VA_DISTORTION_TYPE_INDEX,
  FM1_VA_EFFECT_ORDER_START,
  FM1_VA_KNOB_CHOICES_START,
  FM1_VA_STOCK_EFFECT_ORDER,
  FM1_VOICE_NAME_LENGTH,
  FM1_VOICE_NAME_START,
  getGlobalParameterDefinition,
  getOperatorParameterDefinition,
  resolveOperatorParameterIndex,
} from '@/lib/fm1-parameters'
import {
  displayedParameters,
  hasUnsavedEdits,
  PatchEditorSession,
} from '@/lib/patch-editor-session'
import {
  fm1VaRecordBitcrush,
  fm1VaRecordDistortionType,
  fm1VaRecordEffectOrder,
} from '@/lib/fm1-va-record-effects'
import { fm1VaEditedRecord } from '@/lib/fm1-va-edited-record'
import { fm1VaRecordKnobChoices } from '@/lib/fm1-va-knob-choices'
import { initializeVoice } from '@/lib/init-voice'
import { editorShortcuts } from '@/lib/keyboard-shortcuts'
import { copyOperator, type CopiedOperator } from '@/lib/operator-clipboard'
import { applySoundPreset, soundPresets, type SoundPresetId } from '@/lib/sound-presets'
import { randomizeSound } from '@/lib/sound-randomizer'
import { cn } from '@/lib/utils'

// Loaded with this page's chunk (`loadVirtualAnalogEditorPage`, `loadEightBitEditorPage`).
export { VirtualAnalogEditorPage } from '@/routes/virtual-analog-editor-page'
export { EightBitEditorPage } from '@/routes/eight-bit-editor-page'

type PatchEditorPageProps = {
  /** Set to the editor's back action while it is open, for the browser's Back button to use. */
  browserBackRef?: RefObject<(() => void) | null>
  /** The operator last copied in any editor this session, kept by the app while it runs. */
  copiedOperator: CopiedOperator | null
  effects: Uint8Array
  midi: Pick<
    MidiController,
    | 'channel'
    | 'firmware'
    | 'hasMidiOutput'
    | 'midiAccess'
    | 'sendEffectParameter'
    | 'sendEffectSettings'
    | 'sendParameter'
    | 'sendVoice'
    | 'sysexAvailable'
    | 'trackDelivery'
  >
  onBack: () => void
  onCopyOperator: (copied: CopiedOperator) => void
  /** Saves the sound, with its FM-1+VA settings record when it has one. */
  onSave: (voice: Dx7Voice, effects: Uint8Array, record?: Uint8Array) => void
  /** A send of this patch already under way as the editor opens, which it waits on. */
  openingSend?: Promise<boolean>
  patch: Patch
  /**
   * The patch's FM-1+VA settings record, which holds its Distortion type, Bitcrush, effect order,
   * and knob choices, if it has one.
   */
  record?: Uint8Array
  voice: Dx7Voice
}

const algorithmParameter = getGlobalParameterDefinition('global.algorithm')
const outputParameter = getOperatorParameterDefinition('operator.outputLevel')

function voiceName(parameters: Uint8Array) {
  return String.fromCharCode(
    ...parameters.slice(FM1_VOICE_NAME_START, FM1_VOICE_NAME_START + FM1_VOICE_NAME_LENGTH),
  )
    .replace(/[^\x20-\x7e]/g, ' ')
    .trimEnd()
}

export function PatchEditorPage({
  browserBackRef,
  copiedOperator,
  effects,
  midi,
  onBack,
  onCopyOperator,
  onSave,
  openingSend,
  patch,
  record,
  voice,
}: PatchEditorPageProps) {
  const { t } = useTranslation()
  const midiRef = useRef(midi)
  // Only reads the voice while mounting: App remounts this editor for each patch, keyed by patch id.
  const [editor] = useState(() => {
    const parameters = makeFm1EditorParameters(
      unpackDx7Voice(voice),
      effects,
      record ? fm1VaRecordDistortionType(record) : 0,
      record ? fm1VaRecordBitcrush(record) : undefined,
      record ? fm1VaRecordEffectOrder(record) : undefined,
      record ? fm1VaRecordKnobChoices(record, 'fm') : undefined,
    )
    return new PatchEditorSession(parameters, () => midiRef.current)
  })
  const state = useSyncExternalStore(editor.subscribe, editor.getState)
  const { history, isComparing, mutedOperators, soloOperator, syncState } = state
  const [selectedOperator, setSelectedOperator] = useState(1)
  const [isNavigationPending, setIsNavigationPending] = useState(false)
  // Holds exactly what the user has typed into the name field, including the
  // trailing spaces the stored name trims away, so the space bar works while
  // typing a two-word name. It holds only while the parameters it was typed into are shown, so
  // undo, redo, compare, and revert show their own name.
  const [nameDraft, setNameDraft] = useState<{ parameters: Uint8Array; text: string } | null>(null)
  const [isResolvingNavigation, setIsResolvingNavigation] = useState(false)
  const [isOperatorRackCollapsed, setIsOperatorRackCollapsed] = useState(false)
  const [isEffectsCollapsed, setIsEffectsCollapsed] = useState(false)
  // From xl the operators fit side by side as table rows; narrower windows keep the rack.
  const showsOperatorTable = useMediaQuery('(min-width: 80rem)')
  const OperatorLayout = showsOperatorTable ? OperatorTable : OperatorRack
  const unsavedDialogRef = useRef<HTMLDialogElement>(null)
  const presetsMenuRef = useDismissableDetails()
  const saveMenuRef = useDismissableDetails()
  const parameters = displayedParameters(state)
  const isDirty = hasUnsavedEdits(state)
  const canSync = midi.hasMidiOutput && midi.sysexAvailable

  // The session's sends, some of them async, read MIDI through this ref. It
  // follows committed renders only, and a layout effect updates it before the
  // passive effects below or any later event can send through it.
  useLayoutEffect(() => {
    midiRef.current = midi
  }, [midi])

  useEffect(() => editor.activate(), [editor])

  // Runs once per patch, because App remounts the editor for each one.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    if (!isDirty) return
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnBeforeUnload)
    return () => window.removeEventListener('beforeunload', warnBeforeUnload)
  }, [isDirty])

  useEffect(() => {
    editor.synchronize(patch.id, openingSend)
  }, [canSync, editor, openingSend, patch.id])

  const storedName = useMemo(() => voiceName(parameters), [parameters])
  const liveName = nameDraft?.parameters === parameters ? nameDraft.text : storedName

  const updateName = (name: string) => {
    if (editor.getState().isComparing) return
    editor.editName(name)
    setNameDraft({ parameters: displayedParameters(editor.getState()), text: name })
  }

  const commitName = () => {
    setNameDraft(null)
    editor.sendName(voiceName(displayedParameters(editor.getState())))
  }

  const saveToLibrary = () =>
    editor.save(
      (savedVoice, savedEffects, { bitcrush, distortionType, effectOrder, knobChoices }) =>
        onSave(
          savedVoice,
          savedEffects,
          record &&
            fm1VaEditedRecord(record, 'fm', { bitcrush, distortionType, effectOrder, knobChoices }),
        ),
    )
  // Only FM-1+VA's preset write carries Distortion's type. Elsewhere, a type other than Soft Clip
  // that the patch keeps is named, since the FM1 does not play it.
  const distortionType = parameters[FM1_VA_DISTORTION_TYPE_INDEX]
  const firmwareCapabilities = resolveFirmwareProfile(midi.firmware).capabilities
  // DX747 puts the patch on the part on the note channel, which the send that opened the editor
  // read (docs/dx747-parts-plan.md): the part, its layer, and the patch now on it, or, until it
  // says or when it could not read, the general note. No part says so in the header's part status
  // alone (`Dx747PartStatus`), so the message never shows in two places.
  const dx747Notice = () => {
    const { channel, trackDelivery } = midi
    const delivery = trackDelivery?.delivery
    if (delivery && 'channel' in delivery && delivery.channel === channel) {
      if (delivery.type === 'no-part') return null
      if (delivery.type === 'sent-to-part') {
        return dx747PartText(t, 'line', delivery.part, delivery.name)
      }
    }
    return t('editor.dx747Notice', { channel })
  }
  // V16 puts the patch on the Voice selected on the FM1 and takes live edits only on channel 1, so
  // the editor says which Voice it reaches (docs/fm1-research.md, 2026-10-25).
  const showNotice = useInfoToast(
    canSync && firmwareCapabilities.selectedVoiceEdits
      ? t('editor.selectedVoiceNotice', { channel: midi.channel })
      : canSync && firmwareCapabilities.partStateRead
        ? dx747Notice()
        : null,
  )
  // Effect controllers without effects that follow a preset: the FM1's one shared FX group (V16).
  const sharesEffects =
    firmwareCapabilities.effectControllers && !firmwareCapabilities.presetEffects
  const writesDistortionType = firmwareCapabilities.presetWrite
  const keptDistortionType =
    !writesDistortionType && record && distortionType !== 0 && midi.firmware.kind !== 'checking'
      ? distortionType
      : undefined
  // Bitcrush is FM-1_096's own. Elsewhere, a patch that keeps it on says so, as the FM1 ignores it.
  const bitcrush = Array.from(parameters.subarray(FM1_VA_BITCRUSH_START, FM1_VA_EFFECT_ORDER_START))
  const effectOrder = Array.from(
    parameters.subarray(FM1_VA_EFFECT_ORDER_START, FM1_VA_KNOB_CHOICES_START),
  )
  const offersBitcrush = firmwareCapabilities.bitcrush
  // The order is FM-1+VA's too, mapped on FM-1_096, so it is offered with Bitcrush. Elsewhere, a
  // patch that keeps a changed order says so.
  const keepsEffectOrder =
    !offersBitcrush &&
    Boolean(record) &&
    midi.firmware.kind !== 'checking' &&
    effectOrder.some((effect, place) => effect !== FM1_VA_STOCK_EFFECT_ORDER[place])
  const keepsBitcrush =
    !offersBitcrush && Boolean(record) && bitcrush[0] === 1 && midi.firmware.kind !== 'checking'
  // FM-1_096 added knob choices, so they are offered only from it, and only a record holds them.
  const offersKnobChoices = firmwareCapabilities.knobChoices
  const knobChoices = Array.from(
    parameters.subarray(FM1_VA_KNOB_CHOICES_START, FM1_EDITOR_PARAMETER_COUNT),
  )

  const requestNavigation = () => {
    if (editor.getState().isComparing || isNavigationPending) return
    if (!isDirty) {
      editor.clearOperatorAudition()
      onBack()
      return
    }
    setIsNavigationPending(true)
    unsavedDialogRef.current?.showModal()
  }

  const finishPendingNavigation = async (choice: 'discard' | 'save') => {
    if (!isNavigationPending) return
    setIsResolvingNavigation(true)
    if (choice === 'save') {
      editor.clearOperatorAudition()
      saveToLibrary()
    } else {
      editor.clearOperatorAudition(false)
      await editor.revertToSaved()
      if (!editor.isActive()) return
    }
    setIsResolvingNavigation(false)
    unsavedDialogRef.current?.close()
    setIsNavigationPending(false)
    onBack()
  }

  useEffect(() => {
    if (!browserBackRef) return
    browserBackRef.current = requestNavigation
    return () => {
      browserBackRef.current = null
    }
  })

  const revertToSaved = () => {
    saveMenuRef.current?.removeAttribute('open')
    if (editor.getState().isComparing) return
    void editor.revertToSaved()
  }

  const toggleCompare = () => {
    if (!editor.toggleCompare()) return
    presetsMenuRef.current?.removeAttribute('open')
    saveMenuRef.current?.removeAttribute('open')
  }

  const stopComparing = () => {
    if (editor.getState().isComparing) toggleCompare()
  }

  const resendToFm1 = () => {
    saveMenuRef.current?.removeAttribute('open')
    void editor.requestSync()
  }

  const selectPreset = (presetId: SoundPresetId) => {
    if (editor.getState().isComparing) return
    presetsMenuRef.current?.removeAttribute('open')
    editor.replaceVoice((present) => applySoundPreset(present, presetId))
  }

  const pasteOperator = (operator: number) => {
    if (copiedOperator) editor.pasteOperator(operator, copiedOperator)
  }

  useKeyboardShortcuts([
    { ...editorShortcuts.redo, onTrigger: editor.redo },
    { ...editorShortcuts.undo, onTrigger: editor.undo },
    // Bound whether or not the patch is dirty, so a browser "save page" dialog
    // never appears in an editor that looks like it owns the shortcut.
    {
      ...editorShortcuts.save,
      onTrigger: () => {
        if (isDirty) saveToLibrary()
      },
    },
    { ...editorShortcuts.stopComparing, enabled: isComparing, onTrigger: stopComparing },
    {
      ...editorShortcuts.back,
      enabled: syncState !== 'sending' && !isComparing,
      onTrigger: requestNavigation,
    },
  ])

  return (
    <section className="patch-editor-page mx-auto grid max-w-[90rem] min-w-0 gap-2.5 px-3 pt-2.5 pb-4 sm:px-5 lg:px-8">
      <PatchEditorHeader
        onShowNotice={showNotice}
        canSync={canSync}
        canRedo={history.future.length > 0}
        canUndo={history.past.length > 0}
        engine={midi.firmware.kind === 'fm1-va' ? 'fm' : undefined}
        isComparing={isComparing}
        isDirty={isDirty}
        liveName={liveName}
        onBack={requestNavigation}
        onCompare={toggleCompare}
        onStopCompare={stopComparing}
        onNameBlur={commitName}
        onNameChange={updateName}
        onRedo={editor.redo}
        onResend={resendToFm1}
        onRevert={revertToSaved}
        onSave={saveToLibrary}
        onUndo={editor.undo}
        patch={patch}
        presets={{
          items: [
            {
              description: t('editor.initVoiceHelp'),
              icon: Eraser,
              id: 'init',
              name: t('editor.initVoice'),
              onSelect: () => {
                presetsMenuRef.current?.removeAttribute('open')
                editor.replaceVoice(initializeVoice)
              },
            },
            {
              description: t('editor.randomiseHelp'),
              icon: Dices,
              id: 'randomise',
              name: t('editor.randomise'),
              onSelect: () => {
                presetsMenuRef.current?.removeAttribute('open')
                editor.replaceVoice(randomizeSound)
              },
            },
            ...soundPresets.map(({ id }) => ({
              description: t(`editor.presetOptions.${id}.description`),
              id,
              name: t(`editor.presetOptions.${id}.name`),
              onSelect: () => selectPreset(id),
            })),
          ],
          label: t('editor.presets'),
          menuRef: presetsMenuRef,
        }}
        saveMenuRef={saveMenuRef}
        syncState={syncState}
      />

      {midi.midiAccess && !midi.sysexAvailable ? <MidiSysexWarning /> : null}

      {/*
        The artboard's rack, top to bottom: the six operator columns, then a
        row of algorithm, pitch envelope and LFO, then the effects chain.
      */}
      <div className="relative min-w-0">
        <div
          className={cn('grid min-w-0 gap-2.5', isComparing && 'opacity-60')}
          inert={isComparing}
        >
          {offersKnobChoices ? (
            <KnobChoicesPanel
              choices={record ? knobChoices : null}
              engine="fm"
              onChange={editor.setKnobChoice}
            />
          ) : null}

          <section aria-labelledby="operators-heading" className="synthwave-panel min-w-0">
            <RackPanelTitle
              action={
                <RackPanelCollapseToggle
                  collapsed={isOperatorRackCollapsed}
                  controls="operator-rack"
                  onToggle={() => setIsOperatorRackCollapsed((collapsed) => !collapsed)}
                  panel={t('editor.operators')}
                />
              }
              help={
                <RackPanelHelp label={t('editor.fmOperators')} text={t('controlHelp.operator')} />
              }
              icon={AudioWaveform}
              id="operators-heading"
              title={t('editor.operators')}
            />
            <RackPanelCollapsibleBody collapsed={isOperatorRackCollapsed} id="operator-rack">
              <OperatorLayout
                algorithm={parameters[algorithmParameter.voiceIndex]}
                mutedOperators={mutedOperators}
                onCopyOperator={(operator, part) =>
                  onCopyOperator(
                    copyOperator(editor.getState().history.present, operator, patch, part),
                  )
                }
                onGestureEnd={editor.endGesture}
                onGestureStart={editor.beginGesture}
                onOutputChange={(operator, value) =>
                  editor.setParameter(
                    resolveOperatorParameterIndex(operator, 'operator.outputLevel'),
                    value,
                    outputParameter.max,
                  )
                }
                onPasteOperator={pasteOperator}
                onSelect={setSelectedOperator}
                onToggleMute={editor.toggleOperatorMute}
                onToggleSolo={editor.toggleOperatorSolo}
                parameters={parameters}
                pasteSource={
                  copiedOperator && {
                    operator: copiedOperator.operator,
                    part: copiedOperator.part,
                    patchName:
                      copiedOperator.patchId === patch.id ? null : copiedOperator.patchName,
                  }
                }
                renderOperatorDetail={(operator) => (
                  <FocusedOperatorPanel
                    applyEdits={editor.applyEdits}
                    beginGesture={editor.beginGesture}
                    endGesture={editor.endGesture}
                    layout={showsOperatorTable ? 'wide' : 'stack'}
                    parameters={parameters}
                    selectedOperator={operator}
                    setParameter={editor.setParameter}
                  />
                )}
                selectedOperator={selectedOperator}
                syncState={syncState}
                soloOperator={soloOperator}
              />
            </RackPanelCollapsibleBody>
          </section>

          <GlobalConfigurationPanel
            beginGesture={editor.beginGesture}
            endGesture={editor.endGesture}
            knobAssignment={
              offersKnobChoices && record
                ? { choices: knobChoices, engine: 'fm', onAssign: editor.setKnobChoice }
                : undefined
            }
            parameters={parameters}
            setParameter={editor.setParameter}
          />

          {/* The SMK-37 took none of the FM1's effect controllers (hardware run, 2026-11-03), so
              its effects are not shown; the patch keeps them as they are. */}
          {midi.firmware.kind === 'smk37' ? null : (
            <section aria-labelledby="effects-heading" className="synthwave-panel min-w-0">
              <RackPanelTitle
                action={
                  <RackPanelCollapseToggle
                    collapsed={isEffectsCollapsed}
                    controls="effects-unit"
                    onToggle={() => setIsEffectsCollapsed((collapsed) => !collapsed)}
                    panel={t('editor.effects')}
                  />
                }
                icon={Sparkles}
                id="effects-heading"
                title={t('editor.effects')}
              />
              <RackPanelCollapsibleBody collapsed={isEffectsCollapsed} id="effects-unit">
                {sharesEffects ? (
                  <InfoNotice>
                    <p>
                      <span>{t('editor.effectsSharedNotice')}</span>
                    </p>
                  </InfoNotice>
                ) : (
                  <EffectsUnit
                    distortionType={
                      writesDistortionType
                        ? {
                            onChange: editor.setDistortionType,
                            type: record ? distortionType : null,
                          }
                        : undefined
                    }
                    bitcrush={
                      offersBitcrush
                        ? {
                            onApplyPreset: editor.selectBitcrushPreset,
                            onChange: editor.setBitcrushSetting,
                            values: record ? bitcrush : null,
                          }
                        : undefined
                    }
                    effectOrder={
                      offersBitcrush
                        ? { onMove: editor.moveEffect, order: record ? effectOrder : null }
                        : undefined
                    }
                    keepsBitcrush={keepsBitcrush}
                    keepsEffectOrder={keepsEffectOrder}
                    keptDistortionType={keptDistortionType}
                    onApplyPreset={editor.selectEffectPreset}
                    onChange={editor.setEffectParameter}
                    onGestureEnd={editor.endGesture}
                    onGestureStart={editor.beginGesture}
                    values={getFm1EffectParameters(parameters)}
                  />
                )}
              </RackPanelCollapsibleBody>
            </section>
          )}
        </div>
        <CompareOverlay isComparing={isComparing} />
      </div>

      <UnsavedEditorDialog
        dialogRef={unsavedDialogRef}
        isResolving={isResolvingNavigation}
        onClose={() => setIsNavigationPending(false)}
        onDiscard={() => void finishPendingNavigation('discard')}
        onSave={() => void finishPendingNavigation('save')}
      />
    </section>
  )
}
