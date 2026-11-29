# V16 voice readback: plan for approval and a hardware run

> **Approved 2026-11-29** (AGENTS.md, "MIDI"). Steps 1 and 2 of section 6 are built: the read in
> `src/lib/v16-live-voice.ts` and the development probe **V16 voice read (dev)** in the footer of a
> development build, which shows the name, the bytes, and what changed since the read before. The
> hardware run in section 4 is next.

Prepared 2026-11-29. **Nothing has been sent to an FM1.** The request below was run only in
fm1-emu on stock `FM-1_016`, so everything here is **Likely** until the hardware run in section 4.
AGENTS.md ("MIDI", the object 5 bullet) approves object 5's live read at offset `0x9C`, length 54,
and says a longer read needs its own approval. This document asks for that approval.

## 1. What it would unlock

**Read patch from FM1** on stock V16: the editor reads the voice the selected Voice is playing,
unsaved edits included, and puts it in the library. Until now the editor could only send patches
to a stock FM1. It could never read one back, so a sound made on the FM1's own controls was lost
unless it was saved and the whole bank exported.

## 2. The request

The same framing as the approved effects read, with object 5, **offset 0**, **length 156**
(`0x9C`): the selected Voice's edit buffer and nothing after it. It stops where the effects read
starts, so the two reads do not overlap.

```
unpacked: 00 59 23 | 08 00 00 | 05 | 00 00 00 00 | 9C 00 00 | 5E
          header cmd  length 8   obj  offset (LE32)  length (LE24)  checksum = ~(sum of payload)
on the wire: F0 00 32 0D 41 00 00 40 02 00 00 00 00 40 13 00 00 5E 00 F7
```

The same builder reproduces the approved effects frame byte for byte, so the framing is not new.

**Expected reply:** `00 59 23`, a declared length of 164 (the request's 8 bytes echoed, then the
156 data bytes), and a valid checksum: 198 bytes on the wire. The effects parser's 128-byte cap is
too small for it, so the voice parser needs its own (about 220).

**Expected data (Likely, from the firmware reading and the emulator):**

| Bytes   | Meaning                                                              |
| ------- | -------------------------------------------------------------------- |
| 0–154   | The DX7 edit buffer in VCED order, as a single-voice dump carries it |
| 145–154 | The voice name                                                       |
| 155     | Operator enable, 6 bits (63 = all six on)                            |

## 3. What the emulator showed (2026-11-29)

fm1-emu running `FM-1_016` unchanged, over USB, from the emulator's empty flash:

1. Sent a DX7 single-voice dump of a test voice (every byte in range, named `EMU VOICE!`) on
   channel 1, then the request above. The reply was 198 bytes, declared length 164, checksum valid,
   with the request's 8 bytes echoed. **The 155 data bytes matched the dump exactly**, and byte
   155 was 63.
2. Sent one parameter change (algorithm, parameter 134, to 15), then read again. Only byte 134
   changed (29 to 15). **The read sees unsaved edits.**
3. Read the full 215 bytes (offset 0, length `0xD7`) once, to compare. The first 156 bytes matched
   the voice read, and the rest were the live effects and FX table as the approved read returns
   them, followed by the five bytes `00 00 64 00 00`. This was only a comparison: the plan asks
   for the 156-byte read, not this one.

The emulator cannot show whether the FM1's screen or its unsaved marker changes, or how a real
FM1 behaves after starting from its stored Globe block. Section 4 covers those questions.

## 4. Hardware checklist (do not run until approved)

The owner drives the orange FM1 on stock V16. Each step waits for the owner's observation. Save
or back up anything unsaved on the FM1 first. Use one MIDI sender at low volume, with no ARP, SEQ,
or audition running. Use a development probe like **V16 live FX read (dev)**, which sends the one
frame once per press.

1. Connect and confirm the identity is `FM-1_016`, with both ports on the FM1.
2. **Idle read.** Read once without touching anything. Record the reply's length and echo, and
   check that the name in bytes 145–154 is the name on the FM1's screen.
3. **Round trip.** Send a known factory patch from the library by clicking its slot (the dump
   already approved for V16), then read. Expect the 155 bytes sent, byte for byte, and byte
   155 = 63.
4. **Editor edit.** Change one parameter in the voice editor (for example the algorithm), then
   read. Expect that one byte to change.
5. **Front-panel edit.** Change one parameter on the FM1's own controls, then read. Expect only
   that byte to change. This is the case the feature exists for.
6. **Preset change.** Choose another preset on the FM1 without editing it, then read. Expect that
   preset's stored voice. Compare it with the same preset in a GLOBE → Export capture or the
   factory bank.
7. **Selected Voice.** Select another Voice on the FM1 that plays a different preset, then read.
   Expect that Voice's preset, which confirms the read follows the selected Voice rather than the
   note channel.
8. **Operator enable.** If the FM1 can switch an operator off from its panel, switch one off and
   read. Record byte 155. If it cannot, skip this step.
9. After every read, check that nothing on the FM1's screen changed and that no unsaved marker
   appeared.
10. Stop on a different identity, a disconnect, an unexpected length or content, a timeout, or a
    screen change. Do not retry or send any other command.

**Reads in total:** about eight, one per step, none in bursts. Record the run in
`docs/hardware-runs/stock-v16-voice-read-<date>.md`.

## 5. Approval request

- **Frame:** `F0 00 32 0D 41 00 00 40 02 00 00 00 00 40 13 00 00 5E 00 F7`. This is command `0x23`,
  object 5, offset 0, length 156, and nothing else. The builder can make no other command, object,
  offset, or length.
- **When it is sent:** once per explicit action, never automatically and never retried. Only on a
  profile with the new capability (stock V16), and through the transfer queue, cancelled when the
  ports change.
- **On failure:** nothing more is sent.
- **Changes nothing on the FM1** (**Likely**: the firmware handler only copies, and the emulator
  wrote no flash for the read).
- **Exclusions stay as they are:** object 5's write, offsets from `0x10000000` (raw storage),
  command `0x15`, any SAVE or save helper, object 8, `0x30`, and the loader. The full 215-byte read
  is not asked for.

**Questions for the owner:**

1. Approve the frame for the hardware run (to be recorded in AGENTS.md).
2. Where should **Read patch from FM1** live? It could go in a slot's ⋮ menu (it replaces that
   slot, with Undo), in the voice editor's header, or in both.

## 6. Build order

1. **Offline (no device):** in `src/lib/v16-live-voice.ts`, the request builder, a reply parser
   (length 156 or 164 with the echo, checksum, every byte 7-bit, each VCED byte in range, nothing
   clamped), and a one-shot read like `readV16LiveEffects`. Tests use synthetic fixtures packed
   independently of the module; the emulator's output stays out of the repository.
2. **Development probe:** a dev-only button behind a build-time gate, loaded lazily, as the FX
   probe is.
3. **The hardware run** in section 4, written up, with **Confirmed** rows moved into
   `docs/fm1-research.md`.
4. **The feature:** a new profile capability (for example `liveVoiceRead`) for the `mvave` family
   from release 16, and the action the owner chooses. It pays nothing in the entry, keeps the
   slot's FM1 effects (on V16 a patch carries none), and only a complete, valid reading changes the
   library, as one Undo step. Strings go in every locale.

## 7. Protocol-backed definition of done (for the eventual feature)

Documentation in this file and `docs/fm1-research.md`; confidence **Likely** until section 4 is
run; fixtures and tests as in section 6; the hardware run recorded; the read stores nothing on the
FM1; no OTA, loader, or Flash path involved.
