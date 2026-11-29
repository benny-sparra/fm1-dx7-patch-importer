import { Copy, FlaskConical } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { MessageEvent } from 'webmidi'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ErrorNotice } from '@/components/ui/error-notice'
import type { MidiController } from '@/hooks/use-midi'
import { formatMidiBytes, makeLogEntry } from '@/lib/midi'
import { midiActivity } from '@/lib/midi-activity'
import { readV16LiveVoice, type V16LiveVoice } from '@/lib/v16-live-voice'

type LiveVoiceProbeProps = {
  midi: Pick<
    MidiController,
    | 'firmware'
    | 'hasMidiOutput'
    | 'inputs'
    | 'logStore'
    | 'outputs'
    | 'selectedInputId'
    | 'selectedOutputId'
    | 'sysexAvailable'
  >
}

type Reading = { at: Date; read: V16LiveVoice }

/** Each edit-buffer byte that differs between two reads, as `index: before → after`. */
function changedBytes(before: V16LiveVoice, after: V16LiveVoice) {
  const changes = Array.from(after.editBuffer).flatMap((value, index) =>
    value === before.editBuffer[index] ? [] : [`${index}: ${before.editBuffer[index]} → ${value}`],
  )
  if (after.operatorEnable !== before.operatorEnable) {
    changes.push(`155: ${before.operatorEnable} → ${after.operatorEnable}`)
  }
  return changes
}

/**
 * Development only. Sends the one approved read of the selected Voice's edit buffer (AGENTS.md,
 * "MIDI", 2026-11-29) when its button is pressed, for the run in
 * docs/v16-voice-readback-validation.md, and shows the bytes, the name, and what changed since the
 * read before. It offers nothing else: no other command, object, offset, or length, no retry, and
 * nothing is sent until the press, on stock `FM-1_016` only.
 */
export function V16LiveVoiceProbe({ midi }: LiveVoiceProbeProps) {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null)
  const [reading, setReading] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [results, setResults] = useState<{ latest: Reading; previous: Reading | null } | null>(null)
  const abort = useRef<AbortController | null>(null)
  const titleId = useId()
  const { firmware, logStore } = midi
  const input = midi.inputs.find((device) => device.id === midi.selectedInputId)?.port
  const output = midi.outputs.find((device) => device.id === midi.selectedOutputId)?.port
  const stockV16 = firmware.kind === 'mvave' && firmware.identity === 'FM-1_016'
  const canRead = stockV16 && midi.hasMidiOutput && midi.sysexAvailable && !!input && !!output

  // A changed port, or unmounting, cancels the read that is waiting.
  useEffect(() => () => abort.current?.abort(), [input, output])

  async function read() {
    if (!canRead || !input || !output || reading) return
    const controller = new AbortController()
    abort.current = controller
    setReading(true)
    setFailure(null)
    try {
      const voice = await readV16LiveVoice(
        {
          listen: (hear) => {
            const handle = (event: MessageEvent) => hear(event.data)
            input.addListener('midimessage', handle)
            return () => input.removeListener('midimessage', handle)
          },
          send: (message) => {
            output.send(message)
            midiActivity.signal('out')
            logStore.append(makeLogEntry('out', 'Asked the FM1 for the selected Voice.', message))
          },
        },
        { signal: controller.signal },
      )
      logStore.append(makeLogEntry('in', 'The FM1 sent the selected Voice.', voice.reply))
      setResults((current) => ({
        latest: { at: new Date(), read: voice },
        previous: current?.latest ?? null,
      }))
    } catch (error) {
      if (!controller.signal.aborted) {
        setFailure(error instanceof Error ? error.message : 'The read failed.')
      }
    } finally {
      if (abort.current === controller) setReading(false)
    }
  }

  async function copyCapture() {
    if (!results) return
    const { at, read: voice } = results.latest
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(
          {
            editBuffer: formatMidiBytes(voice.editBuffer),
            firmware: stockV16 ? firmware.identity : undefined,
            name: voice.voice.name,
            operatorEnable: voice.operatorEnable,
            readAt: at.toISOString(),
            reply: formatMidiBytes(voice.reply),
          },
          null,
          2,
        ),
      )
    } catch {
      setFailure('The capture could not be copied. The MIDI log holds the reply too.')
    }
  }

  const latest = results?.latest
  const changes =
    results?.previous && latest ? changedBytes(results.previous.read, latest.read) : null

  return (
    <>
      <button
        className="inline-flex shrink-0 items-center gap-1.5 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        onClick={() => dialog?.showModal()}
        type="button"
      >
        <FlaskConical aria-hidden="true" className="size-3.5" />
        V16 voice read (dev)
      </button>
      <Dialog aria-labelledby={titleId} ref={setDialog} size="lg">
        <DialogHeader>
          <DialogTitle id={titleId}>V16 voice read</DialogTitle>
          <DialogCloseButton label="Close voice read" onClick={() => dialog?.close()} />
        </DialogHeader>
        <DialogBody>
          <div className="space-y-4 p-4 text-sm">
            <p className="leading-6 text-[var(--crt-ink-3)]">
              Development only. Sends one read of the selected Voice&apos;s edit buffer (object 5,
              offset 0, 156 bytes) when pressed. It changes nothing on the FM1, never asks again,
              and needs stock FM-1_016 with both ports selected.
            </p>
            {!canRead ? (
              <p>Connect stock FM-1_016 with SysEx on and its input and output selected.</p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button aria-disabled={!canRead || reading} onClick={() => void read()} type="button">
                <span>{reading ? 'Reading…' : 'Read voice'}</span>
              </Button>
              <Button disabled={!results} onClick={() => void copyCapture()} variant="secondary">
                <Copy aria-hidden="true" />
                <span>Copy capture</span>
              </Button>
            </div>
            {failure ? <ErrorNotice>{failure}</ErrorNotice> : null}
            {latest ? (
              <section aria-label="Voice read" className="space-y-3">
                <p>
                  Read at {latest.at.toLocaleTimeString()}: “{latest.read.voice.name}”, operator
                  enable {latest.read.operatorEnable}, reply {latest.read.reply.length} bytes.
                </p>
                {changes ? (
                  <p>
                    {changes.length
                      ? `Changed since the read before: ${changes.join(', ')}.`
                      : 'Nothing changed since the read before.'}
                  </p>
                ) : null}
                <p className="font-mono text-xs break-all">
                  Edit buffer: {formatMidiBytes(latest.read.editBuffer)}
                </p>
              </section>
            ) : null}
          </div>
        </DialogBody>
      </Dialog>
    </>
  )
}
