# DX747: knowing which part a patch reaches (plan, 2026-11-28)

> Status: sections 1–4 built (2026-11-28), from the emulator's replies; **Likely** until a run on
> an FM1 running DX747. The reads below were approved by the owner on 2026-11-28 (AGENTS.md,
> "MIDI"). Background: [`dx747-research.md`](dx747-research.md), especially "Checked
> in an emulator (2026-11-28)".

## The problem

On DX747 a patch goes to the part whose channel is the editor's note channel, to the layer framed
on the FM1. The editor cannot see the parts, so today it can only say, in a notice, that nothing
happens if no part has that channel. A slot click on a channel without a part says the patch was
sent when nothing changed. A slot click on a layered part replaces one layer, and the editor
cannot say which.

DX747's state image answers all of this: for each part its channel, level, name, and framed layer,
and for each engine the part it belongs to, its key and velocity window, and its voice name.
STATE_CRC says whether the image has changed since it was last read, in one round trip.

## Approved messages

Only these, only where the profile lists `partStateRead`, and only through the transfer queue:

| Command        | Request                    | Reply                                                  |
| -------------- | -------------------------- | ------------------------------------------------------ |
| 23 HELLO       | no data                    | `'D' 'X'`, protocol 1, flags, engines, 8, 8, 64, `V01` |
| 24 STATE_CRC   | no data                    | CRC-32 (4 bytes), size (u16, 346)                      |
| 1 begin export | kind 5, target 0           | size (u16, 346)                                        |
| 2 read chunk   | offset (u16), count (1–64) | that many bytes of the image                           |
| 6 cancel       | no data                    | status only                                            |

The framing, checksum, and token rule are Official Open's, which `official-open-read.ts` already
builds and parses. Every other DX747 command stays **Dangerous / excluded** (AGENTS.md).

## Design

### 1. Domain module and fixtures (no UI)

- `src/lib/dx747-state.ts`: the request builders above (kind 5 only, target 0 only), and parsers
  for HELLO (refuse anything but `'D' 'X'` and protocol 1), STATE_CRC, and the 346-byte image
  (refuse any version but 1, and a size other than 346). The image becomes a typed
  `Dx747State`: parts with channel, level, framed layer, name, and their layers in engine order,
  each with its voice name, key window, velocity window, shift, and mute.
- `partOnChannel(state, channel)`: the part on a channel, its framed layer, and how many layers it
  has, or none. This is the one function the UI asks.
- Reuse `exchange` and `readOfficialOpenExport` from `official-open-read.ts` by exporting the
  generic parts, rather than copying them. Kind 5 must not join Official Open's `exportKinds`,
  since Official Open does not know it.
- `src/lib/firmware-profile.ts`: a capability `partStateRead`, listed for `dx747` from release 0.
  Code reads the capability, never the family.
- Fixtures: the replies the emulator gave on 2026-11-28 (HELLO, STATE_CRC, the six image chunks of
  a layered part 8 with layer 2 framed), committed as hex with a note that they came from the
  emulator. Tests cover every field, a refused version, a short image, a damaged checksum, and
  `partOnChannel` for a single-layer part, a layered part, and an empty channel.

### 2. A read before each send

DX747 takes the same shape as Official Open's track send (`official-open-track-send.ts`), lazy and
inside the same queue turn as the dump, so a second click cannot land between them:

1. STATE_CRC. If it matches the image already held for these ports, use that image.
2. Otherwise read the image (begin, six chunks, cancel) and keep it with its CRC.
3. No part on the note channel: send nothing, and show an `InfoNotice` naming the channel and how
   to fix it (choose the part's channel as the note channel, or give a part this channel on the
   FM1).
4. No answer, or an answer this release cannot read (another image version, a damaged reply):
   send the dump as today, with the notice as it is today.
5. A part: send the dump. The notification names the part and, for a layered part, the layer:
   "Sent PIANO 1 to part 3, layer 2 of 3."

The voice editor checks once as it opens. Once that send has reached a part, live edits trust the
check rather than reading before every gesture's dump, so editing stays as quick as it is now.
When it found no part, the editor stays local: its edits send nothing, and a resend, such as the
editor syncing again, is an opening send that checks the parts again (built 2026-11-29, safer than
trusting a check that found nothing; `use-midi.dx747.test.tsx` covers it).

What reads learn belongs to the ports they went through: a port change or MIDI going off starts
again with HELLO, and a unit that does not answer costs the wait for its answer once for those
ports, after which a send goes as today at once.

A new token for every request, and the read belongs to the ports it started on: a port change,
MIDI switched off, or unmount cancels it (AGENTS.md).

### 3. Showing the part

- The editor's `editor.dx747Notice` becomes the part it edits: "Part 3, layer 2 of 3 (PIANO 1)",
  naming the patch it sent. One short line. The no-part notice shows only in the status below,
  so the message is never in two places (built: "No part on channel 6", with the explanation and
  the fix behind its help button, as the part line's is).
- A small status under the header, mounted lazily as `OfficialOpenTrackStatus` is, says which
  part the note channel reaches. It refreshes when the note channel or ports change, when the tab
  becomes visible again, and after each send. It does not poll.
- The header's note channel control stays as it is, since it is in the entry.

### 4. Bundle, strings, logging

- Everything above loads when DX747 is identified, as Official Open's track status does; its
  English strings go in a lazy `src/i18n/locales/en-GB-dx747.ts`. Measure with
  `npm run bundle:check` and compare the initial chunk list with `main`'s.
- Every string in every locale, with `uk`'s plural forms where a count appears.
- The MIDI log records a read starting and ending, not each chunk or CRC check.

## Testing

- Unit and hook tests from the fixtures, with deterministic fakes for the MIDI link, time, and
  cancellation (port change, MIDI off, unmount, a late reply after cancelling).
- `src/test/fake-fm1-midi.ts` and `e2e/fake-midi.ts` answer DX747's reads from the same fixtures;
  a Playwright journey clicks a slot on a channel with a part and on one without, and checks the
  exact bytes sent and that no dump goes to the empty channel.
- A manual run against fm1-emu in live mode, where the emulated FM1 shows up as a MIDI device, with
  the editor in a browser: change parts on the emulated panel and watch the editor follow.
- Results stay **Likely** until a run on an FM1 running DX747. Ben's FM1s do not run it, so that
  run needs a DX747 user or a reflash.

## Not in this plan

- Writing anything: framing a layer (27 op 4), a part's channel (26), names, levels. Each needs its
  own approval; framing a layer from the editor would make layered parts editable without the
  FM1's panel.
- The library bank read (kind 4) and Program Change with known voices.
- Scenes, settings, and the scene list.
- Channel-addressed parameter changes for live edits (`dx747-research.md`), which wait for a
  hardware run.

## Decisions

1. With no part on the note channel, a slot click or the editor's opening send sends nothing and
   says so (Ben, 2026-11-28), as Official Open does for a channel without a track.
2. If the FM1 does not answer the read, the dump is sent as today: it is harmless, and the read is
   only a guide. (The recommendation, which Ben did not change on 2026-11-28.)
3. The part status refreshes on events only, with no STATE_CRC polling. (The recommendation, which
   Ben did not change on 2026-11-28.)
