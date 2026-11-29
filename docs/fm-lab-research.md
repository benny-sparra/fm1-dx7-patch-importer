# FM Lab: what the editor can do with it (read 2026-11-29)

> Status: research note, read from source only. Nothing here was sent to an FM1. Confidence
> levels follow `docs/fm1-research.md`. Everything below is **Likely**: it comes from FM Lab's
> source and README, not from a run through the editor on an FM1, and it **Needs hardware test**
> before anything beyond the family and its profile depends on it.

## Source

- https://github.com/jsmith13/fm_lab, tag `v1.4.0`, commit
  `bc1ec0e0b23935ffab2106a0fce944ae7fbd8433` (2026-11-15). Paths below are in that commit.
  GPL-3.0-only (its FM engine Apache-2.0 and GPL-3.0-only): this note describes its behaviour and
  quotes no code, and nothing from it should be copied into this MIT-licensed editor.
- The README's "Sending it patches" and MIDI sections are the author's own reference, and the
  source agrees with them where checked below.

## What it is

A DX7 synthesizer for learning FM, built on Dinghy: one six-operator voice engine, eight voices of
polyphony, 32 factory voices, and eight user banks of 32 (`U1` to `U8`, 256 slots), each a real
DX7 bulk dump in flash. No drums, tracks, or song mode.

## Identity

FM Lab reports `FM-1_97N`, where N is its minor version alone: `tools/build.py` builds release
X.Y as `FM-1_97Y` and refuses any other `--product` (`FM Lab uses FM-1_97N`), and
`firmware/src/platform.c` defaults to `FM-1_970`. So `FM-1_974` is 1.4. The major version is not
in the name, so the editor shows the name as reported, as it does for DX747 and FM-1+VA.

The name sits in Felucca's `FM-1_9XY` range, where Felucca would reach it only at release 7 (it was
at 1.8 in November 2026). The Dinghy forks on the firmware page were checked for their identity
(2026-11-29): fmel-1 and function-acid use the 950s, wt2 the 920s, bytemania the 940s, Prysm the
980s, vibe-link `FM-1_984`, and Dinghy itself the 990s. None uses the 970s. CULTBOX reports
`FM-1_333` on every release, which the editor leaves unidentified.

## What it takes over MIDI

From `app_sysex` in `firmware/src/fmlab.c`, which sees every complete SysEx message that arrives
over USB (the TRS jack takes notes and Program Change only):

- **32-voice bulk dump** (`F0 43 0n 09 20 00`, 4096 data bytes, checksum, `F7`): replaces the user
  bank FM Lab is in, the bank of the voice on screen or, on a factory voice, the last bank saved
  to, and writes it to flash at once (`bank_put`). The screen says `BANK n RECEIVED`. A bad
  checksum is refused and nothing in flash changes. The channel nibble is not checked.
- **Single-voice dump** (`F0 43 0n 00 01 1B`, 155 bytes, checksum, `F7`): goes into the editor as
  an unsaved edit (`modified`), not into any slot, and is kept only with FM Lab's own **SAVE**.
  The 155 bytes have no room for FM Lab's per-operator wave, so a received voice plays sines.
- **Dump requests** (`F0 43 2n 09 F7` and `F0 43 2n 00 F7`): answered with the current user bank
  or the voice being edited. **Not used by the editor**: sending them is a new message and needs
  its own approval here first.
- **DX7 parameter changes** (`F0 43 1n …`): not handled (`app_sysex` returns 0, so the message
  is passed on to the update loader's handler rather than to the voice). So the profile leaves out
  `parameterChanges`, and the voice editor sends each edit as the whole voice when the gesture
  ends, as it does for Official Open and DX747.
- FM Lab holds one SysEx message at a time, so a file of 32 single-voice dumps sent back to back is
  mostly dropped. The editor sends a bank as one bulk dump and a patch as one dump, so this does
  not arise.

Program Change (only while its `PROG CHANGE` setting is on): without a Bank Select, or with bank 0,
program N loads voice N+1 of its list, factory voices first; bank 1 to 8 and program N load slot
N+1 of `U1` to `U8`. The editor's slots are not that list, so the profile leaves out
`programChanges`.

Control Change: its default routes (`mi_defaults` in `firmware/src/midi_control.h`) take CC 1
(vibrato), 7 (volume), 10 (pan), 11 (expression), 71 (resonance), 74 (cutoff), 91 (reverb), and
93 (chorus), and `MIDI CHANNEL` starts at `ALL`. The editor's effect controllers, at CC 0–23 on
the effect channel, would land on several of those, so the profile leaves out
`effectControllers` and `presetEffects`.

## The editor's profile

`fm-lab`, for `FM-1_970` to `FM-1_979`: `bankDumps` and `singleVoiceDumps`, nothing else.

- A slot click sends the patch as one single-voice dump, with no Program Change and no effects.
- The voice editor sends the whole voice as each gesture ends.
- **Send to FM1** sends one bulk dump. Its dialog asks the user to turn **PRESETS** to a patch in
  the user bank to replace first, since FM Lab chooses the bank from where it is, and its messages
  afterwards say where the bank went rather than asking for a destination.
- No new MIDI message is sent: the identity query, dumps, and notes are what every firmware gets.
- Analytics records the family `fm-lab` only.

## Checked in an emulator (2026-11-29)

FM Lab's release package `fmlab-1.4.0.fwsc` (SHA-256
`450c2e05440af4843af9b51cd1defc49eacce05bc5bd78b8b0367141effebd5d`, as its GitHub release lists)
ran unchanged in fm1-emu (`fm1-live`, commit `3e94cf0`), as docs/fm1-research.md, "Voices checked
in an emulator", describes. Every message was built with the repository's own encoders
(`fm1IdentityQuery`, `makeDx7SingleVoicePayload`, `makeDx7BankPayload`, `makeYamahaSysexMessage`),
each voice renamed (`FMLABEMU01`, `FMLBBK01`…) so it could be found in RAM and flash, and sent over
USB; the reply was read with `parseFm1IdentityReply`. Each run started from fresh flash, apart from
the restart below. What it shows is **Likely**, never **Confirmed**: nothing can be heard, and the
emulator cannot show timing.

| Run                                                     | What happened                                                                                                                                                                                                           | Confidence                |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Identity query                                          | `FM-1_974`; `classifyFm1Firmware` gives `fm-lab`. The USB device names itself `Felucca`, as Dinghy's forks do, which the editor's port choice does not match by name but still takes when no other instrument is listed | Likely, from the emulator |
| One single-voice dump, as a slot click sends            | The voice's bytes are in the edit buffer, the screen shows the slot's own name with `*` (`A 1 EPIANO 1 *`), not the received name, and no flash command erases or writes                                                | Likely, from the emulator |
| Two dumps one second apart, as two editor gestures send | The second replaces the first (its algorithm is drawn), and still no flash write                                                                                                                                        | Likely, from the emulator |
| A bank on PRESETS `U3-13`                               | `BANK 3 RECEIVED`; flash erases and writes `0x0F8000`–`0x0F900F` only, all 32 names in it. Restarted from that flash, `U3-13` is `FMLBBK13` and the flash is unchanged                                                  | Likely, from the emulator |
| A bank on factory voice A 1, fresh flash                | Written to `0x0FD000`–`0x0FE013`, another user bank's sectors, without a message on screen 3.5 s later                                                                                                                  | Likely, from the emulator |

Check 5 below is a property of the editor rather than of FM Lab: every Control Change `useMidi`
sends is gated on `effectControllers` or `sharedEffects`, and the sound controls on
`soundControls`, none of which FM Lab's profile lists, so the editor sends it no Control Change.

## Hardware runs needed

The emulator covered runs 1, 2 and 4 apart from what is heard, and 3 apart from the sound; a run on
an FM1 still confirms them, by ear and on the real flash.

1. Identity: FM Lab 1.4 answers the editor's identity query with `FM-1_974`.
2. A slot click: the patch is heard, `*` shows it modified, and no other slot changes.
3. Voice editor: a knob turned in the editor is heard when it is let go.
4. **Send to FM1** from `U3`: `BANK 3 RECEIVED`, the 32 patches play, and the other banks are
   unchanged after a power cycle.
5. Nothing the editor sends moves a CC-routed control (volume, pan, cutoff, and so on).

No OTA, loader, or flash command is involved beyond what FM Lab itself does with a standard DX7
bulk dump.
