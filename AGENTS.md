# Repository guidance

This file applies to the entire repository.

## Project overview

This is a client-only React and TypeScript editor/librarian for the M-VAVE FM1 synthesiser. It
manages DX7-compatible voices in browser storage and communicates with the hardware through Web
MIDI. There is no application server and no supported device-to-browser bank readback; the browser
library is the source of truth.

Use Node.js 24.18.0 and npm 11.16.0, as pinned by `.node-version` and `package.json`.

## Technology and architecture

- React 19, TypeScript, and Vite provide the application shell and production build.
- Tailwind CSS 4 is configured through the Vite plugin; shared theme and component styles live in
  `src/index.css` and `src/fonts.css`.
- IndexedDB persistence is isolated behind the patch-library storage modules. React hooks own the
  browser-facing orchestration; keep MIDI, storage, and file-format rules in testable `src/lib/`
  modules rather than UI components.
- `i18next` and `react-i18next` provide localisation. `dnd-kit` provides patch reordering, and
  Testing Library with Vitest covers observable UI behaviour.
- Production hosting is static. Cloudflare Pages headers provide the deployed security policy;
  Umami supplies privacy-limited analytics, and Sentry is loaded as an optional monitoring chunk.

## Repository layout

- `src/components/`: UI grouped by editor, MIDI, patch-library, and shared UI concerns.
- `src/hooks/`: React state and browser-integration hooks.
- `src/lib/`: domain logic, MIDI encoding, persistence, and reusable utilities.
- `src/routes/`: the eager root/librarian views and lazy patch editor.
- `src/i18n/locales/`: complete resources for each supported locale.
- `src/data/`: bundled static data.
- `src/assets/`: source artwork; `src/assets/generated/` contains committed responsive derivatives.
- `src/test/`: shared accessibility helpers and rendered accessibility coverage.
- `scripts/`: deterministic repository checks that do not belong in application code.
- `public/`: files served unchanged by Vite.
- `firmware/index.html`: the static firmware list served at `/firmware/`, a second Vite page.

Use the `@/` alias for cross-directory imports. Use relative imports for a module's immediate local
files when that is clearer.

## Code style

- Follow `.editorconfig` and Prettier: two spaces, single quotes, no semicolons, trailing commas,
  100-column width, and LF endings.
- Let `prettier-plugin-tailwindcss` order utility classes. Add conditional class names through
  `cn(...)`; review formatting changes to conditional strings carefully.
- `cn` only joins class names; `tailwind-merge` was removed to save 8.4 KiB of the initial bundle.
  Two utilities for the same property both stay, and Tailwind's stylesheet order, not their order
  in the call, decides which applies. Give each element one utility per property: choose between
  alternatives with a ternary or a variant, never a base class plus a conditional override. A
  shared component applies its default only when no `className` is passed, as
  `className ?? default`, as `DialogFooter` and `HelpPopover` do. `Button` sets its colours in its
  variant and its dimensions in its size, so a caller picks a variant such as `danger`,
  `ghostDanger`, or `pressed`, or `bare` to style itself, rather than overriding either through
  `className`.
- TypeScript's `ES2023` lib types methods some Web MIDI browsers lack, and Vite adds no
  polyfills. Copy then sort or reverse (`[...list].sort()`), never `toSorted`, `toReversed`,
  `toSpliced`, or `with`, which need Chrome 110 and Firefox 115: `toSorted` threw in production
  when the Effects view opened (Sentry FM1-EDITOR-13, 2026-12-21).
- Prefer small named functions and explicit domain types. Keep state near the behavior that owns it.
- A component takes only the members of `MidiController` or `PatchLibrary` it reads, as a `Pick`,
  as `MidiPanicButton` does. A parent that passes the controller on takes the intersection of its
  children's slices through `ComponentProps<typeof Child>['midi']`, so a child that starts reading
  another member widens every parent with it.
- Keep TypeScript compatible with `verbatimModuleSyntax` and `erasableSyntaxOnly`; use type-only
  imports where required and avoid runtime TypeScript-only constructs.
- Use Lucide icons and the existing components in `src/components/ui/` before adding new UI
  primitives.
- Do not use dangerous lint autofixes. `npm run lint:fix` is the supported autofix command.
- Keep generated local agent-tool metadata such as `.impeccable/` in `.prettierignore`.
- Do not throw from React state updater functions. React runs them during render, so the caller's
  `try/catch` never sees the error. Work out the next state where the caller can catch a failure,
  then set it.
- State that async callbacks must read synchronously has one owner outside React, subscribed with
  `useSyncExternalStore`, as `PatchEditorSession` is for the open editor, rather than each
  `useState` mirrored into a ref by hand.
- Never write a ref during render to keep the latest prop or callback: a render React discards
  still leaves the ref pointing at values that never took effect. Read the latest value from an
  effect or event handler through `useEffectEvent`, as `useKeyboardShortcuts` does. When code
  outside the component reads it, such as a session's async sends, update the ref in a layout
  effect, as `PatchEditorPage` does for its MIDI controller.
- Never read a ref during render to decide what to show: render reads state, props, and context.
  Keep what the page shows in state, set beside the change that makes it true, as `useMidi` keeps
  `sysexEnabled` beside `setMidiAccess(true)` rather than reading `webMidi.current` as it renders.
- Keep one source for shared constants and helpers such as key lists, limits, and value formatting.
  Reuse or export the existing one rather than copying it into another module: for example
  `makeYamahaSysexMessage` for Yamaha SysEx framing, `src/lib/sysex-file.ts` for `.syx` file
  choosers, filenames, and downloads, and `bankDescriptionLength` for text limits.

## Behavioral constraints

### Persistence

- A storage read failure must never silently create and save factory data over a user's workspace.
- Treat a missing workspace differently from an unreadable or incompatible workspace.
- Keep session-only recovery explicit, preserve unsaved in-memory data after write failures, and
  serialize saves so an older snapshot cannot become final storage.
- Another open tab, or a tab on an older release, must never overwrite the workspace. A save
  passes `saveStoredPatchLibrary` the revision (`savedAt`) this tab last loaded or wrote, and one
  readwrite transaction refuses it as a `conflict`, keeping the edits in memory, when the stored
  record has moved on or is a newer version. Readwrite transactions use strict durability.
- Saved-bank creation uses `add`, never an upsert. Updates and deletes compare the complete
  expected record inside the write transaction and refuse a changed, missing, damaged or newer
  record as a conflict. Capture the record when an edit or confirmation opens; refreshing the list
  must not silently change that action's target. Keep typed edits after failure and offer a reload.
- Backup collection readers track accepted IDs in a separate local `Set` for each collection.
  Validate each record before reserving its ID: the first readable copy wins in file order, and
  every damaged copy is counted even when a readable copy already has that ID.
- Cancellation, retry, disposal, and completions arriving after unmount are normal cases and require
  deterministic handling and tests.
- Debounced saves must not lose recent edits: write any pending save immediately when the page is
  hidden or closed, and warn before leaving while a save has not committed.
- Storage and backups keep a workspace bank title to `workspaceBankTitleLength`, so every path that
  sets one, loading a saved bank included, goes through `normalizeWorkspaceBankNameForSave`. A
  title longer in memory than in storage changes when the page reloads.
- A name read from a file or storage is kept trimmed and bounded, so padding a backup cannot make
  it hold megabytes. A restored saved bank keeps its trimmed name and description, which the
  validator already checks by their trimmed length. A favourite's origin bank name is cut to
  `favouriteOriginNameLength` (80, the saved bank name limit that a test pins it to), not to
  `workspaceBankTitleLength`: a search result makes a saved bank's or a catalog bank's name the
  origin, and cutting those to ten characters would change stored favourites on the next load.
- Read and write `localStorage` and `sessionStorage` only inside `try/catch`. Blocked or throwing
  storage must leave the feature working with a safe default, never break the action that uses it.

### Legacy stored data compatibility

Users keep their only copy of their voices in browser storage, so every release must be able to
open everything an earlier release could have saved.

- Treat every persisted shape as a public format: the IndexedDB database name, schema version,
  object store names, key paths, and record keys in `src/lib/patch-library-storage.ts`; the
  versioned workspace record (`StoredPatchLibrary`) and saved bank (`NamedBank`) shapes; the
  backup file in `src/lib/workspace-backup.ts`, which users keep outside the browser and which is
  versioned separately from the storage records; and `localStorage` keys such as `fm1-language`,
  `fm1-colourway`, `smk37-colourway` (the SMK-37's finish, kept apart from the FM1's), `fm1-last-backup`, `fm1-attract-mode` (the screen saver switch, `off` or `on`, read as on when missing or anything else), `fm1-v16-effects` (the current shared V16 effects, version
  1), and `fm1-voice-setup` (V16's Voice setup: a version 1 record
  of the "Play several Voices" switch and each of eight Voices' preset and channel), and the MIDI port and help-dialog keys. Do not rename,
  remove, or repurpose any of them. A patch's share link (`#p=`, `src/lib/patch-share-link.ts`) is
  one too: links live for years in chats and forums, so every release reads version 1, and its
  version 1 fixtures stay in the codec's test.
- Changing a stored shape means bumping its record `version` and adding an upgrade path that reads
  every earlier version. Never drop support for an old version, and never reuse a version number for
  a different shape.
- Upgrade on read, in memory. Write back only in the newest format through the normal save path,
  and never delete or overwrite the legacy record before the upgraded data has been saved
  successfully.
- Only bump the IndexedDB schema version for additive changes. `onupgradeneeded` may create stores
  and indexes but must not delete stores, clear records, or reshape existing data.
- IndexedDB schema version 3 adds the independent `fx-presets` store, keyed by `id`. Each named FX
  preset is a public record: version 1 holds the 24 controls, and version 2 (2026-11-11, issue 510)
  adds an optional `order`, V16's effect chain by position, present only when the FM1 had given
  its order as the preset was saved. A version 1 record reads as version 2 without one, and a
  version 1 record's stray `order` is never read. Full-library backup version 6 carries those
  records and version 7 adds each one's order; versions 1–5 have no FX section and leave the
  browser's FX presets untouched when restored. The dedicated `fm1-fx-presets` JSON format is
  independently versioned: version 2 adds the order, and version 1 files still import.
- New fields must be optional when read, with safe defaults for records that predate them. Unknown
  or out-of-range values from old records are normalised, not treated as a reason to discard the
  workspace; genuinely unreadable data surfaces the `incompatible` error rather than being replaced.
- In a store that holds many independent records, such as saved banks, a damaged record is skipped,
  left in storage unchanged, and reported to the user. It must not hide the readable records.
- Stored preference values (locale, colourway, port names) that no longer match a supported option
  fall back to a default without throwing or erasing other storage.
- Every stored version needs a fixture-based test in the co-located storage test that loads a record
  as that version wrote it and asserts the upgraded result. Add the fixture for the current version
  in the same change that introduces it, so it becomes the legacy fixture for the next one.
- A change that cannot preserve legacy data needs explicit approval and a user-visible migration or
  export path; call it out in the handoff.

### MIDI

- WebMidi must remain dynamically imported. Do not require hardware or browser permission in tests.
- Validate MIDI channels, controller numbers, values, byte lengths, and 7-bit payload limits at the
  domain boundary.
- Preserve transfer ordering, cancellation, port reconnection, and the separation between note and
  effect channels.
- Web MIDI requires a secure context; local HTTPS setup is provided by `npm run setup:https`.
- Check DX7 voice data at every boundary: reject bytes above 7-bit in imported files and SysEx
  payload builders, and normalise stored voices on read.
- `parseDx7BankArchive` frames `.syx` archives in one forward scan: F0 interrupts an incomplete
  message and F7 closes it. Keep damaged banks in file order and leave checksum/seven-bit validation
  to `parseDx7Bank`.
- When MIDI chooses a port automatically, prefer a port named for the FM-1 (Linux lists
  `FM-1 MIDI 1`; macOS only `USB Composite Device`), an FM1 on Felucca or a firmware built on it
  (`Felucca`, its USB product name), or the SMK-37 (`SMK`), and among those one
  named Private, since only the SMK-37's `SMK-37 Pro-Private` answers the identity query, not
  `-Master` or `Port 3`; then skip ports every system lists without an
  instrument, such as ALSA's Midi Through, unless nothing else is available. Match them by name in
  `resolveMidiPortSelection`; a port the user chose is kept.
- Never move MIDI traffic to a different device on its own. When the selected port disconnects, select
  nothing until it returns or the user chooses another, and drop queued messages when the output
  changes or MIDI is switched off. A dropped transfer is not a transport failure for monitoring.
- A looping audition phrase is live MIDI and nothing else: it is never written to the device, and it
  stops rather than moves when the selected output goes away or changes, or the note channel
  changes. It releases its notes through the output and channel it struck them on, before the new
  route takes over. Its notes are sent quietly (`StartNoteOptions`), because logging them several
  times a second would bury everything else in the MIDI log; the log records the phrase starting
  and stopping instead.
- A phrase timer that fires a little late still sends what it missed. Beyond
  `phraseLatenessLimitMs` the phrase player drops the missed notes and rejoins the loop where it
  should be, because a hidden tab holds timers back for up to a minute and the backlog would reach
  the FM1 as hundreds of notes at once.
- **Receive patches** (`ReceiveFromFm1Dialog`) is one wizard, opened by **Receive from the
  FM1…** in a bank's ⋮ menu and **Library actions**, and by **Receive over MIDI…** in a slot's **Import patch…**
  dialog, on its single-patch path with that slot as the destination (the owner's choice, 2026-10-25). It
  listens for a standard Yamaha DX7 single-voice dump or 32-voice bank from another device, never
  the FM1's readback, and sends nothing: no message starts an export or is sent while it listens.
  It listens on the selected input only while its listening screen shows
  (`useDx7VoiceReceiver`), and `Dx7VoiceReceiver` joins a dump split across messages, ignores
  everything but a Yamaha bulk dump, such as Dexed's parameter changes, and checks it with
  `parseDx7VoiceFile` or, for a bank such as a stock FM1 on V16 sends from GLOBE → Export (one
  4104-byte bulk dump, confirmed 2026-10-23), `parseDx7Bank`. On Official Open and SMK37 OPEN,
  whose profile lists `trackVoiceRead`, the source screen offers **A bank of its library** (where
  `libraryBankRead` allows, never from a slot) and **A track's patch** in place of V16's Export,
  and a reading screen (`OfficialOpenReadScreen`) takes the listening screen's place: it reads the
  track engines with command 0 as it opens, lets only a DX7 track be chosen, and sends one
  approved read (commands 1, 2, and 6) per click of **Read**, through `useOfficialOpenReader`,
  cancelled by a port change or by leaving the screen. That is the only thing the wizard sends,
  and nothing it sends changes the device. Its screens are the source, each
  with its own steps; listening, which switches MIDI online and chooses the input monitor there;
  review, to audition what arrived; and the destination, with the replace warning, **Replace**,
  and Undo. Bank Export sends over USB only, and without a USB host the FM1 shows **Receive
  Timeout** rather than **Connect USB** (2026-10-25), so the FM1's steps say to connect USB and
  open the listening screen before starting Export, and to start it again after a timeout. A
  patch goes only to a bank holding patches, since it replaces one; a bank may go to an empty
  bank, as **Import bank**.
- **MIDI panic** sends a Note Off for each of the 128 notes on the note channel
  (`sendEveryNoteOff`), because the FM1 takes Control Change only for its effect controllers, so
  All Notes Off (CC 123) never reaches its voices. Do not call the button All notes off, which
  names that message. Anything that plays notes by itself, such as the audition phrase, stops when
  `midiPanicCount` changes rather than striking them again.
- The editor asks which firmware the FM1 runs with the updater's identity query
  (`fm1IdentityQuery` in `src/lib/fm1-firmware.ts`), whenever the output or input in use changes.
  It is the one `00 32` message the editor may send: never send another from that family. The
  firmware counts as unknown until the answer
  for the ports in use arrives. An answer holds only while its ports stay selected: WebMidi hands
  back the same port objects when a device returns, so forget the answer when a port goes away or
  MIDI is switched off, rather than matching it by port identity. FM-1+VA is `FM-1_020` to `FM-1_899` but for the 700s, which community firmwares such as PERF-1 (`FM-1_700`) and FMER (`FM-1_736`) use and which stay unidentified, and for CULTBOX's `FM-1_333`, which every CULTBOX release reports and which stays unidentified too, and Felucca, which names
  release X.Y `FM-1_9XY`, is `FM-1_900` to `FM-1_999` but for FM Lab's `FM-1_970` to `FM-1_979`. M-VAVE's Official Open is
  `FM-1_8` and six digits (`FM-1_8000012` is V12), `FM1_COMMUNITY_` and a number, or
  `FM1_OFFICIAL_OPEN`, the names its updater accepts; its SMK-37 port, SMK37 OPEN, is
  `SMK-37 Pro_8` or `SMK-37 Elite_8` and six digits (`SMK-37 Pro_8000001` is V1), or
  `SMK37P_OPEN_` or `SMK37E_OPEN_` and three digits, the names its updater accepts
  (`docs/smk37-open-research.md`). M-VAVE's SMK-37 keyboard, on the FM1's
  chip and engines, answers in the same format with its model before the underscore: its own
  firmware is `SMK-37 Pro_`, `SMK-37 Elite_`, or `MKE-P37_` and a release from `000` to `099`
  (`SMK-37 Pro_015` is its V15, not the FM1's). A port of FM-1 firmware to it keeps the model and
  its own number, such as Skiff's `714` or Felucca's `9XY`, and stays unidentified until a run
  shows what it does. Donner sells the FM1 as the POCKET FM, and its own firmware answers
  `POCKET FM_015`, M-VAVE's V15 built under that name (docs/fm1-research.md, "Donner's POCKET
  FM"), so that name alone counts as `mvave` at release 15; the badge and firmware setting name
  Donner (`isDonnerFirmware`), and any other `POCKET FM_` name stays unidentified until its image
  is read. Any other name is unidentified, so no
  firmware's behaviour is assumed for it. Felucca ignores DX7 voice data, Program Change, and the
  effect controllers, so it gets the cautious parameter changes like an unidentified firmware, and
  the badge, firmware setting, and bank instructions say that patches do not reach it. Analytics
  records only the family (`fm1_identified`: `mvave`, `fm1-va`, `felucca`, `fm-lab`, `official-open`,
  `smk37`, `dx747`, or `unidentified`),
  once per family per page load so the split counts sessions rather
  than reconnections; the name and version, such as `FM-1_089`, stay out of analytics and
  monitoring, because a release has few enough FM1s on it to single one out.
- What each firmware can take is its profile in `src/lib/firmware-profile.ts`, and nowhere else:
  `resolveFirmwareProfile` gives its family, its capabilities (`bankDumps`, `singleVoiceDumps`, `presetRead`,
  `presetWrite`, `soundControls`, `algorithmControl`, `bitcrush`, `eightBitParameterChanges`, `knobChoices`, `programChanges`, `selectedVoiceEdits`,
  `multitimbral`, `effectControllers`, `presetEffects`, `sharedEffects`), where its effect controllers start
  (`effectControllerBase`), and its preset write timing. A family
  lists the first release with each capability, or a range ending `before` the release that took
  it away, so a new firmware, a release that adds or removes one, or another device's firmware is
  an entry in `familyProfiles`, never a predicate in the module that uses it. A range with an end
  is offered only once the release is known to be inside it. A capability a family does not list is never offered, which keeps a firmware being
  checked, an unidentified one, and Felucca on the cautious parameter changes. Code reads a
  capability from the profile rather than comparing `Fm1Firmware`'s `kind` or release; compare the
  family only to word what users read about it, such as the badge. The module imports nothing but
  the `Fm1Firmware` type, because the entry and the lazy preset, sound control, and editor chunks
  all read it. Its test covers every family and every release threshold.
- M-VAVE's Official Open is an eight-track groovebox, not a bank of DX7 presets
  (docs/fm1-research.md, "Official Open: released source"). It takes a Program Change on a DX7
  track as replacing that track's voice with voice _n_ of its 128-voice DX7 library, and on a 303
  track as its Wave, and it takes Control Changes as edits to the track on that channel: at V15's
  place (CC 0–23), CC 7 stores the track's level, CC 10 pans it, and CC 1 and 5 edit a 303's
  sound; at V16's (CC 70–93), CC 91 stores the reverb send and CC 71, 72, 74, and 75 edit a 303's
  or PSG's stored sound, marking the track EDITED (**Likely, from the emulator**, 2026-11-28;
  "Official Open checked in an emulator"). So its profile has neither `programChanges` nor
  `effectControllers`: a slot click selects no program there, and the effects send nothing. Every
  other family lists both from release 0, which counts for a firmware not yet identified too. The
  badge, the firmware setting, and the bank instructions say so.
  It drops any SysEx over 192 bytes, so a bank did nothing on the FM1, and its profile leaves out
  `bankDumps`: **Send to FM1** opens the title-only dialog saying it ignores banks.
- SMK37 OPEN (M-VAVE's port of Official Open to the SMK-37, V01 read 2026-11-17,
  `docs/smk37-open-research.md`) runs Official Open's transfer code and engines unchanged, so it is
  the `official-open` family on the `smk37` device, and the editor sends it what it sends Official
  Open on the FM1, the dump and command 0, and nothing else (the owner's go-ahead, 2026-11-17).
  Its badge and setting are Official Open's, which name no device; the track notices name the
  SMK-37 (`OfficialOpenTrackStatus`'s `smk37`). This is Likely, from source, and **Needs hardware
  test**. Its tracks' input channels can be changed on the keyboard (**IN CH**), which command 0
  does not report, so a dump goes to the track a channel reaches only while the defaults hold.
  Its reads (commands 1, 2, and 6), approved for Official Open on 2026-10-20, fill the receive
  wizard's track and library reads; its own releases count from V01 and every one has the DX7
  library, so its profile (`smk37OpenProfile`) lists `libraryBankRead` from release 0.
  Its writes to the DX7 library (commands 3–5 with kind 4) stay **Dangerous / excluded**.
- The device and its firmware are separate axes (the owner, 2026-11-03: stock, Official Open,
  and Baud Girl's firmware should each run on the FM1 and the SMK-37). `fm1Device` reads the
  device from the identity's model, the text before its last underscore (`SMK-37 Pro`,
  `SMK-37 Elite`, `MKE-P37`, `SMK-37`), whatever number follows, or from SMK37 OPEN's build
  names (`SMK37P_OPEN_001`), so an SMK-37 on a community port
  such as Skiff (`SMK-37 Pro_714`) is still an SMK-37. What the page shows of the hardware, its
  name in the title and on Send, its photo, and its finishes, follows the device; what the editor
  sends follows the firmware's profile, and the `smk37` family is the SMK-37's stock firmware.
- The SMK-37's own firmware (`smk37`, run of 2026-11-03 on V015,
  `docs/hardware-runs/smk37-2026-11-03.md`) saves a DX7 single-voice dump over its selected
  preset, survives a power cycle, and has no bank export to back its presets up, so its profile
  lists `parameterChanges` and, on V015 alone, `selectedPresetWrite`: no bank, no dump but the
  one **Write to SMK-37…** sends, no Program Change (ignored), no effect controllers (CC 0–1 and
  70–71 on channel 2 did nothing), and no vendor command but the identity query.
  The run of 2026-11-08 (`docs/hardware-runs/smk37-2026-11-08.md`) found no reply to the DX7 dump
  requests and no Program Change or Bank Select that moves its preset, so the editor can neither
  read a preset back nor choose which one a dump replaces. **Write to SMK-37…**, in an FM slot's
  ⋮ menu where the profile offers `selectedPresetWrite` (the owner's choice, 2026-11-08), opens
  `WriteSmk37PatchDialog`, which asks the user to select the preset on the keyboard's synth
  screen (BANK A–D, not the controller **Preset-n** on its home and GLOBE screens), warns in
  `danger` that it cannot be undone, and only then sends one single-voice dump through
  `useSmk37PresetWrite`, a lazy hook outside `useMidi` that takes its turn on the transfer
  queue through `queueEffectOrder`, so the entry pays nothing for it. Another release gets it only after its own
  run. Every other family but DX747 and Official Open lists `bankDumps`, so only the SMK-37,
  DX747, and Official Open are refused a bank.
  `sendsBankTo` (in the profile module) also refuses a bank to an output named `SMK` while the
  firmware is checking or unidentified, since an input on another device leaves the SMK-37
  unanswered. `useMidi.sendBank` returns `unsupported` without sending, and **Send to FM1** opens
  `Fm1BankSelectionDialog` with only its title, which says why, and no Send. Choosing an output
  also chooses the input of the same name, so the identity query asks the device patches go to
  when an FM1 and an SMK-37 are both plugged in. Once one is identified, the page heading and the
  tab name the SMK-37 (by device) in place of the FM1 (the owner's choice, 2026-11-03), **Send to FM1**
  reads **Send to SMK-37**, and the voice editor hides its effects, which the SMK-37 does not
  take; the patch keeps them. A capability added for it needs its own hardware run first. Its
  badge reads M-VAVE SMK-37 with its release, and the firmware setting names its model
  (`M-VAVE SMK-37 Pro_015`).
- M-VAVE's V16 (`FM-1_016`, 2026-10-21) moved its effect unit to CC 70–93 and takes CC 1, 2, 4,
  7, and 11 as modulation, volume, and expression. Its firmware takes V15's 24 effect parameters
  at CC 70–93 in the editor's order and with its limits (docs/fm1-research.md, "What the firmware
  shows"), so the profile's `effectControllerBase` is 70 from release 16, and an effect parameter
  `n` goes as CC `base + n` through `makeFm1EffectControlMessage`, which refuses any other base.
  V16's eight Voices share one FX group, so its profile leaves out `presetEffects`: a slot click
  sends the voice but no effects, the open editor sends none as it opens, and its sync sends only
  the effect parameters that changed since the editor last sent them, so an edit, undo, or compare
  reaches the FX group and playing a patch never does. The firmware setting says so in one short
  line, since the entry pays for the string. The hardware run of 2026-10-23
  (`docs/hardware-runs/stock-v16-2026-10-23.md`) confirmed the controllers, their limits, and that
  they change only the live FX group, which a power cycle without SAVE restores.
  The run of 2026-10-25 (`docs/hardware-runs/stock-v16-2026-10-25.md`) found that a dump reaches
  the Voice selected on the FM1's screen, whatever its channel, while the Program Change reaches
  the Voice on the note channel and parameter changes the selected Voice only on channel 1 or All.
  The editor cannot address another Voice, so on V16 (the profile's `selectedVoiceEdits`) it says
  so in an `InfoNotice` naming the note channel; the string is the editor's, so the entry pays
  nothing for it.
  The development FX probe's **V16 research** mode (`Fm1EffectProbeMode`) sends CC 0–23 or 70–93
  whatever the FM1 runs, with any 7-bit value; its default mode keeps to the controllers the
  profile places the effects at.
- On M-VAVE's stock V16 the editor may send two more updater-protocol (`00 32`) frames, both on
  object 4, the 176-byte settings block, approved by the owner on 2026-10-27 and narrowed the same
  day: command `0x23`, a read of the block (offset 0, length 176), and command `0x22`, a write of
  exactly the 27 FX table bytes at offset `0x92`, never the whole block, because a whole-block
  write applies its preset, channel, bend, and glide to whichever Voice is selected when it
  arrives. In those 27 bytes only byte 0 of entries 0–5 changes, as an arrangement of 0–5 (the
  chain order); every other byte is written as read, entries 6–8 untouched. No other command,
  object, offset, length, or value: object 5 writes the banks to Flash, `0x30`, object 8, and the
  loader stay **Dangerous / excluded**, and the identity query rule stays. They live in
  `src/lib/v16-settings-block.ts` (`readV16SettingsBlock`, `makeEffectOrderWrite`), which builds
  the write only from a block a read produced, refuses a table that is not an order of the six
  effects, and refuses any other order. A move reads the block immediately before its one write,
  since the table also holds each effect's On/Off and Type, which CC 70–93 change. The read and
  write occupy one turn on the same MIDI queue as effect controls, and pending edits never coalesce
  across that turn. Port changes and unmount cancel the operation before its write. A front-panel
  change during the round trip can still race it: the protocol cannot make that atomic. The profile's
  `effectOrder` capability, listed for the `mvave` family from release 16 since the owner's run of
  2026-11-01 reordered the FM1's FX chain from the editor
  (`docs/hardware-runs/stock-v16-effect-order-2026-11-01.md`), gates the Effects view's
  reordering (`useV16EffectOrder`). The order is live state on the FM1, which stores it only
  with its own SAVE. An FX preset keeps the order it was saved with (issue 510): recalling one
  whose order differs from the FM1's writes it through the same read and write a move makes
  (`set`), and a preset without an order leaves the FM1's as it is. Saving while the FM1's order is
  unknown keeps a preset's own rather than dropping it.
- On stock V16 (`FM-1_016`) the owner approved, on 2026-11-02, one read of the live FX settings:
  object 5's low-offset live read (`FUN_0200c970`, at most 215 bytes, offset below `0x10000000`),
  to fill **Read effects from FM1** in the Effects view (docs/v16-fx-readback-handoff.md). It
  changes nothing on the FM1. This approves the operation, not yet its bytes: the exact request,
  reply framing, and the 24-control mapping are first written in `docs/fm1-research.md` and
  tested with synthetic fixtures (prepared in `docs/v16-fx-readback-validation.md` and
  `src/lib/v16-live-effects.ts`), and nothing is sent until a development-only probe sends that
  one fixed read on an explicit action, on stock V16 only, through the transfer queue. The owner
  approved its bytes on 2026-11-02: `F0 00 32 0D 41 00 00 40 02 1C 01 00 00 60 06 00 00 28 00 F7`
  (command `0x23`, object 5, offset `0x9C`, 54 bytes, `makeV16LiveEffectsReadRequest`), once on an
  explicit action, then once per front-panel change in the run of
  `docs/v16-fx-readback-validation.md`, with no retry and nothing sent after a failure. The owner
  approved one more read on 2026-11-29, the selected Voice's edit buffer:
  `F0 00 32 0D 41 00 00 40 02 00 00 00 00 40 13 00 00 5E 00 F7` (command `0x23`, object 5,
  offset 0, 156 bytes, `makeV16LiveVoiceReadRequest` in `src/lib/v16-live-voice.ts`). The
  development probe **V16 voice read (dev)** sends it once per press, on stock `FM-1_016` only,
  for the run in `docs/v16-voice-readback-validation.md`, with no retry and nothing sent after a
  failure. Nothing in production sends it until that run is recorded and the owner chooses where
  **Read patch from FM1** goes. Any other length or offset, the full 215 bytes included, needs
  its own approval. A read
  never triggers the live-edit sender, updates only browser state on a complete valid reply, and
  never overwrites a named preset. The run of 2026-11-05
  (`docs/hardware-runs/stock-v16-live-fx-read-2026-11-05.md`) confirmed every byte, so
  **Read from FM1**, beside **Send to FM1** on the Effects view's strip, sends that one read once per click while
  the profile's `liveEffectsRead` allows (`useV16LiveEffectsRead`), on the effects' transfer queue,
  cancelled by a port change or leaving the view. It puts the 24 controls and the order in the rack,
  as the preset holding exactly them if one does (its order the same, or none), sends nothing back,
  and offers an Undo that
  changes the rack alone. Every other `00 32` command stays **Dangerous / excluded**:
  object 5's write, offsets from `0x10000000` (raw storage), command `0x15`, any hardware SAVE
  or save helper, and object 8. Reading the group's name or number is not approved: no normal
  MIDI path gives it.
- On Official Open the editor may send two things, both approved on 2026-10-16. The DX7
  single-voice dump goes only on note channels 1–7 or 10, the channels of tracks 1–8, and only
  after command 0 has shown that channel's track running DX7, since a dump to another engine is
  dropped silently; it replaces the track's voice as an unsaved edit, so the notification says
  to save the project on the FM1. That holds only while the FM1's track input channels and roles
  are the defaults: a track's IN CH or ROLE changed on the FM1 moves the dump to another track,
  several tracks, or none, and command 0's reply does not show it (**Likely, from the emulator**,
  2026-11-28), so a dump reaches the track a channel names only while the defaults hold, as on
  SMK37 OPEN. Command 0, info (`F0 7D 46 4D 02 00 <token> <sum> F7`,
  `makeOfficialOpenInfoRequest` in `src/lib/official-open-transfer.ts`), reads the engines and
  changes nothing. Five more read commands are approved (2026-10-20, on V14): 1, begin an export,
  for kinds 1 (a track's DX7 voice, 156 bytes), 2 (a track's sound, 223), and 4 (a DX7 bank of the
  FM1's library, 4096; V14 and later); 2, read a chunk of 64 bytes or fewer; 6, cancel; 9, a
  project slot's name; and 22, capabilities. They live in `src/lib/official-open-read.ts`, change
  nothing on the FM1, and take their turn in the transfer queue. Kinds 0 and 3, the project, are
  not approved to read. Every other command of that protocol needs its own approval recorded here
  first, and 7, 8, and 12–14, which write or load Flash, stay **Dangerous / excluded**, as do
  commands 3–5 with kind 4, which write a bank to Flash. The profile's `singleVoiceDumps` and
  `trackEngineRead` choose the track path, never the family, since the dump means the edit buffer
  on M-VAVE's V15. The read and dump live in `src/lib/official-open-track-send.ts`, which
  `useMidi` imports the first time it sends there; they wait their turn in the transfer queue
  together, so a second click cannot land between them, and a read belongs to the ports it started
  on. Each read takes a new token, because Official Open answers an exact repeat of the last
  request on a port with the reply it kept, rather than running it again; an older request runs
  again (**Likely, from the emulator**, 2026-11-28). A channel with no track (8, 9, 11–16), a
  track on another engine, and an FM1 that does not answer send nothing and show an `InfoNotice`
  naming the track and how to fix it.
  Official Open drops DX7 parameter changes, which its profile marks by leaving out
  `parameterChanges`, so the voice editor sends each edit as the whole voice: a gesture as one dump
  when it ends, a preset or randomise as one, so the FM1's undo steps match the editor's. Operator
  mute and solo go the same way, as a dump whose silenced operators' output levels are 0, set in
  the copy sent and never in the patch; every whole-voice sync carries them. The engine names
  (DX7, 303, 808, PSG, PLUCK, SAMPLER) are printed on the FM1 and stay in English.
- DX747 (Esben von Buchwald's eight-part multitimbral DX7 firmware, built on Official Open's
  code; `docs/dx747-research.md`) answers the identity query `FM-1_8747747`, which the editor
  matches exactly and before Official Open's pattern. That pattern covers `FM-1_8` and six digits
  from 000000 to 000999 only, so any other `FM-1_8` name is unidentified, since nothing says how a
  later DX747 will number itself. The identity carries no release, so the badge and the firmware
  setting show the name as reported, as FM-1+VA's do. Its profile lists `singleVoiceDumps` and
  `partStateRead` and nothing else: a part is addressed by its own MIDI channel, and a dump on the
  note channel edits that part's framed layer, as an unsaved edit and nothing when no part has
  that channel, which the part reads below show (the voice editor's `editor.dx747Notice` when they
  cannot). DX747
  takes parameter changes on a part's channel too, but the editor's are always `F0 43 10`,
  channel 1, which reached part 1 or nothing whatever the note channel in the emulator run of
  2026-11-28 (`docs/dx747-research.md`, "Checked in an emulator"), so its profile leaves out
  `parameterChanges` and the voice editor sends each edit as the whole voice on the note channel,
  as for Official Open: a gesture is heard as it ends. It drops a bank dump, so **Send to FM1**
  opens the title-only dialog as for the SMK-37; it has no effect controllers at CC 70–93; and a
  Program Change loads a library voice the editor does not know, so none is sent. Of DX747's own
  vendor commands (23–31) the editor sends only HELLO (23) and STATE_CRC (24), with the image read
  of the next item; 25–31 and every other `F0 7D 46 4D` command (`trackEngineRead` is not listed,
  so not even command 0) stay **Dangerous / excluded** until the owner approves each here. This
  is Likely, from DX747's source (v0.1 beta, read 2026-11-06), and **Needs hardware test**: the
  runs listed in `docs/dx747-research.md` come first. Analytics records the family `dx747` only.
- FM Lab (jsmith13's DX7 synth built on Dinghy; `docs/fm-lab-research.md`) names release X.Y
  `FM-1_97Y`, its minor version alone, so the editor matches `FM-1_970` to `FM-1_979` as the
  `fm-lab` family before Felucca's 900s, and the badge and firmware setting show the name as
  reported, since its major version is not in it. Its profile lists `bankDumps` and
  `singleVoiceDumps` and nothing else: a single-voice dump is an unsaved edit that its own SAVE
  keeps; it ignores DX7 parameter changes, so the voice editor sends each edit as the whole voice;
  a Program Change selects its factory voices first, which are not the editor's slots; and its
  default controller routes take CC 1, 7, 10, 11, 71, 74, 91, and 93 on every channel, so no effect
  controller is sent. A bank dump replaces the user bank it is on, `U1` to `U8`, and is saved at
  once, so **Send to FM1** asks the user to turn PRESETS to that bank first, and the log and the
  notification say where the bank went rather than asking for a destination (the `FmLab` variants
  of `banks.sentStatus` and `favourites.sent`). Its dump requests, which it answers, are a new
  message and stay unsent until approved here. This is Likely, from FM Lab 1.4.0's source, and
  **Needs hardware test**: the runs in `docs/fm-lab-research.md` come first. Analytics records
  the family `fm-lab` only.
- On DX747 the owner approved, on 2026-11-28, reading its parts, and nothing else of its protocol:
  command 23 (HELLO), command 24 (STATE_CRC), and the state image, command 1 with kind 5 and
  target 0, then command 2 for chunks of 64 bytes or fewer, then command 6. Each reads and changes
  nothing; the emulator run of 2026-11-28 (`docs/dx747-research.md`, "Checked in an emulator")
  answered all of them. They are sent only where the profile lists the capability that reads
  them, through the transfer queue, one at a time with a new token each, and a read belongs to
  the ports it started on. The plan is `docs/dx747-parts-plan.md`. The scene list (30 op 0), the
  library bank read (kind 4), every write (25–29, 31), and scene recall stay **Dangerous /
  excluded** until each is approved here. The framing stays private to
  `src/lib/official-open-read.ts`, which exports for DX747 only `makeDx747ReadRequest`, building
  HELLO, STATE_CRC, or the image read from a fixed table, so no exported function frames an
  arbitrary command; `src/lib/dx747-state.ts` reads through it and `exchangeTransfer` and
  `readTransferExport` (kind 5 never joins Official Open's `exportKinds`), parses HELLO
  (`'D' 'X'`, protocol 1), STATE_CRC (size 346), and the version 1 image, and answers
  `partOnChannel`. The profile's `partStateRead` (`dx747` from release 0) gates them. What reads
  through a pair of ports learn belongs to those ports (`dx747HeldFor`, keyed by `useMidi`'s
  `portReadSignal`, which `useMidi` replaces in the cleanup of its port effect, so a child's
  effect already sees the new one): the image, by its own CRC-32, so an unchanged unit costs one
  STATE_CRC, and whether the unit failed to answer, so a silent one costs the wait once. A port
  change or MIDI going off starts again with HELLO. A slot click and the editor's opening send
  (`sendVoice` with `announce`) read the parts in the same queue turn as the dump
  (`src/lib/dx747-part-send.ts`, lazy): no part on the note channel sends nothing and says so; no
  answer, or one this release cannot read, sends the dump as before; a part sends it and the
  notification names the part and, for a layered part, the framed layer. An editor whose opening
  send found no part stays local, so its edits send nothing, and any resend checks again; once a
  send reached a part, live edits trust that check. `Dx747PartStatus`, mounted under the header as
  `OfficialOpenTrackStatus` is and only where the profile lists `partStateRead`, says which part
  the note channel reaches in one short line, "Part 8, layer 2 of 2 (PIANO 1)", or "No part on
  channel 6", each with its explanation behind a help button that the eager layout passes in
  (importing `HelpPopover` in the lazy status split it out of the entry, 722 B). It alone says
  that no part has the channel; the editor's notice names the part and the patch it sent, or
  falls back to `editor.dx747Notice`. Part wording comes only from `dx747PartText`. The status
  reads, through `useDx747PartState`, on a note channel or port change, when the tab becomes
  visible, and after each send, and never polls (the owner's decisions of 2026-11-28). The MIDI
  log records an image read starting and ending, not each check or chunk; lazy code logs through
  `MidiLogStore.log` rather than importing `@/lib/midi`, which split three chunks out of the
  entry when the part status did. Its strings are in `src/i18n/locales/en-GB-dx747.ts`. Likely,
  from the emulator's replies (committed as fixtures in `src/test/dx747-emulator-replies.ts`),
  until a run on an FM1 running DX747.
- Of FM-1+VA's own `F0 43 00 7D` commands, the editor may send only the preset read,
  `7D 10 <slot>` (`readFm1VaPreset` in `src/lib/fm1-va-preset-read.ts`, approved 2026-10-02),
  and only while the profile's `presetRead` allows it: FM-1+VA from `FM-1_079`, the release that
  added it. It reads one stored preset and changes nothing. Every other FM-1+VA command, the raw
  memory read `11` among them, needs its own approval recorded here first.
- The preset write, `7D 04 <slot>` (`makeFm1VaPresetWrite` in `src/lib/fm1-va-preset-message.ts`,
  approved 2026-10-03), stores one preset at once, and the FM1 cannot undo it. Send it only while
  the profile's `presetWrite` allows it (FM-1+VA from `FM-1_079`), only through
  `useFm1VaPresetWriter`, which paces writes as the profile's `presetWriteTiming` gives for the
  firmware: from `FM-1_096`, 320 ms apart with no wait for a reply, as tested on hardware on
  2026-10-06 (`docs/hardware-runs/fm1-va-write-timing-2026-10-06.md`); before it, 3 s apart with a
  1.5 s reply wait, as FM-1+VA's Presets page did. A faster timing for an earlier release needs its
  own hardware run. One preset per message, and never twice for one write. Only the development
  probe's write timing test changes the spacing or the 1.5 s reply wait, through the hook's timing
  option, and it writes presets back exactly as read. Read each preset back with `7D 10` to confirm
  it, and stop at the first that does not read back the same. A write already sent is never
  cancelled; changing the ports cancels only one still waiting its turn. Anything that writes asks
  first, naming every preset it replaces and saying an FM-1+VA backup is the way back. A patch
  without a settings record of its own takes the FM1 slot's stored record, with only the
  library's effects put in it (`fm1VaRecordWithEffects`), so bytes not yet mapped keep the FM1's
  values. The write carries a Virtual Analog patch's voice bytes exactly as read, with its own
  record, as FM-1+VA's own backup restores one; never send them any other way. A DX7 patch never
  replaces a Virtual Analog preset on the FM1, and a Virtual Analog patch whose bytes the write
  would not store exactly (`fm1VaStoredVoice`) is not written. 8-Bit presets work the same way:
  only an 8-Bit patch replaces one on the FM1, carrying its voice bytes exactly as read (NES ROCK
  written back read back byte for byte on `FM-1_097`), and a Virtual Analog or 8-Bit patch never
  replaces a preset of the other engine. A DX7 voice whose record names 8-Bit, which reads on
  `FM-1_096` gave the library before the editor knew the engine, is never written. The write dialog counts the
  presets it keeps and says why, and says every patch matches only when it keeps none: Baud Girl's
  packs fill bank D with 8-Bit and Virtual Analog presets, which no DX7 patch replaces.
  A read belongs to the ports it started on: changing either, or switching MIDI off, cancels it.
  Keep what it reads exactly as read until each byte is mapped in `docs/fm1-research.md`.
  Code that reads presets goes through `useFm1VaPresetReader`, which takes the ports from the
  `useMidi` slice it is given, rather than through `useMidi` itself: `useMidi` is in the initial
  bundle, and the read's wiring there cost 1.6 KiB. **Read presets from the FM1…** reads all 128
  presets through it, one at a time (`readEveryFm1VaPreset`), and the development probe uses it
  too. The reply parser takes `unpackSevenBitStream` from `src/lib/fm1-firmware.ts`; when the
  import dialog started reading, that split nothing out of the entry.
- FM-1+VA's sound-setting Control Changes, CC 24–31, 52–57, and 70–78 on the note channel, are
  built only by `makeFm1VaSoundControlMessage` (`src/lib/fm1-va-sound-control.ts`), which refuses
  every other controller, and sent only through `useFm1VaSoundControl` while
  the profile's `soundControls` allows it (FM-1+VA from `FM-1_086`, the release that added
  them). CC 58, an FM preset's Algorithm in equal bands of four, is one of them only from
  `FM-1_102`, which added it: the hook sends it only while the profile's `algorithmControl` allows
  (checked in an emulator, docs/fm1-research.md, "FM-1_102 checked in an emulator"; no editor
  sends it yet, since neither FM-1+VA editor edits an FM preset). The hook lives outside `useMidi`, as the preset reader does, so it costs the entry nothing,
  and the module imports nothing from `src/lib/midi.ts`, so a lazy page can take it. Each is an
  unsaved edit, like turning the knob. CC 85–119 press the FM1's own controls and are never sent.
  The Virtual Analog editor and the development probe's map send them. The editor sends them only
  while the FM1 plays the preset it edits: a slot in banks A–D, whose stored preset it has read
  with `7D 10` and found marked Virtual Analog, because an FM preset takes CC 70–78 as its own
  Envelope, LFO, and Brightness. Without that read, or when it fails, the editor stays local.
- Send a patch as a DX7 single-voice dump only to firmware whose profile lists
  `singleVoiceDumps`: M-VAVE's, Official Open, and DX747, which hold it as an unsaved edit.
  FM-1+VA writes a dump straight over the selected stored
  preset, so every other firmware, including one not yet identified, gets the patch as its 155
  parameter changes, which it holds as an unsaved edit. The bank destination instructions follow
  the firmware too: FM-1+VA asks **Replace Bank A?** starting on bank A, and chooses the bank with
  ALGORITHM. Where the profile's `presetWrite` allows the preset write (FM-1+VA from `FM-1_079`),
  **Send to FM1** sends no DX7 bank: it opens the write dialog for the one bank (`sendBank`), which
  chooses the FM1 bank in the app and writes only the presets that differ, effects included.
- A Program Change goes straight to the port, and the FM1 applies it after it arrives, so a voice
  sent right behind it lands on the preset selected before, and the slot then loads over it (issue
  654, V16). `sendProgramChange` holds the transfer queue for `programChangeSettleMs` (100 ms,
  from sezuan's run on their own FM1, and checked in an emulator: docs/fm1-research.md, "A voice
  sent right behind a Program Change") and drops a voice still waiting from the selection before.
  Anything else that must follow a Program Change goes through that queue.
- Clicking a slot in banks A–D sends its Program Change, then the library's voice and effects to
  the edit buffer, because the FM1's stored preset may not match the library and the app cannot
  read it back. Only without SysEx does the click fall back to the Program Change and effects. The
  repeat check covers the program too, since resending it alone would bring the stored preset back.
- Do not resend unchanged data to the FM1 on repeated interaction, such as a double-click. Forget
  what was sent as soon as anything else replaces that device state, and after a failed send.
  The edit-buffer audition compares voice objects by identity, so a library change that puts a
  sound in a slot, such as copying, gives it new voice and effect objects. A double-click plays
  the slot and then opens it, so the editor opened on the sound the click is sending takes over
  that send (`openingSend`, `PatchEditorSession.synchronize`) rather than selecting the program
  and sending the patch again; it sends the patch itself only if that send fails or the patch is
  edited before it lands.

### FX preset interactions

- Keep the loaded FX preset ID in the current-effects session store so Patches/Effects navigation
  preserves selection and unsaved FX edits. Tab return never reloads a preset or sends MIDI; the ID
  stays in memory and does not change the version-1 persisted effects format.
- The Effects view is offered only while the firmware profile has `sharedEffects` (M-VAVE V16 on),
  and the page falls back to Patches if the firmware changes while it is open. The effects live in
  `fm1-v16-effects`; a record this release cannot read, or one a newer release wrote, is never
  written over: the session's edits stay in memory and the panel says, in a mounted `role="status"`
  region, that they last only while the tab stays open.
- Clicking an FX preset loads it into the rack immediately and applies it through the existing
  shared-effects sender when supported MIDI is online. Repeat clicks do not resend unchanged FX.
  A load that does not reach the FM1 (offline, or no shared FX group) says so in one `InfoNotice`
  line in the mounted status region under the title strip, where **Sending…** also shows.
  Opening a preset’s menu sends nothing and leaves the rack unchanged. Update targets the loaded
  preset; capture the record when a management action opens so another tab cannot change its target.
- Leaving the Effects view cancels the send still waiting its turn (`sendSharedEffectSettings` takes
  an `AbortSignal`), and a send that finished after the view went records nothing. A finished send
  records the snapshot that was sent (`markV16EffectsSent`), never the rack as it is by then.
  **Send to FM1** on the title strip, styled as the patch banks' own, always sends the whole rack
  as it is, saved or not, so it restores the FM1 after its own knobs, a power cycle, or a failed
  send; a click on a preset never resends what was last sent.
- The Effects view sits beside the patch banks as a tab, so it takes the panel header, search,
  strip, Send button, rail, and content padding from `src/components/patches/library-panel.ts`,
  as `PatchGrid` does, and its preset rows match a bank tab's: the same height, a bevelled ⋮
  (`PortalMenu`'s `triggerLook`) whose menu opens beside it (`placeMenu`, from `src/lib/menu-beside.ts`, which only lazy code
  imports, since `PortalMenu` is in the entry), and an icon on
  every item. The rail is as tall as the rack beside it, never taller: the list takes the
  room its rows need with **New FX preset…** under it, scrolls once it runs out of room, and
  scrolls the loaded preset into view whenever it changes (`scrollTopShowing`). A send shows on the Send
  button, as the bank's does: a barber pole (a bank's is a tape loading, below) and **Sending…** in the same cell as **Send to FM1**,
  with the words read aloud from a status region that shows nothing, so nothing below the strip
  moves while the effects go out.
- The rack always has a name, kept easy to change in one place (`FxPresetLibrary`): the loaded
  preset's name when the rack matches it, with a dim “edited” beside it once any value differs, or
  **Unsaved effects** when it never came from a preset or that preset was deleted. The loaded id
  sits beside the current effects in session state; the `fm1-v16-effects` record is unchanged.
  Saving mirrors the bank rail (the owner's choice, 2026-11-01): **New FX preset…** sits at the
  rail's foot, styled as **Add new bank…**, and names the rack as a new preset in a modal, which
  becomes the loaded one. While a loaded preset is edited, **Revert** (`outline`) and **Save** (the primary button), as
  in the editor's unsaved changes dialog, sit beside its
  name: **Save** overwrites it with no confirmation and an Undo toast, and **Revert** loads it
  again as a recall does, sending it and offering Undo. There is no other save or update entry
  point, so the strip otherwise holds only the name, **Read from FM1** (where the profile's
  `liveEffectsRead` allows it, raised but not lit, to pair with Send as get and put; the owner's
  choice, 2026-11-05), and **Send to FM1**. Recall stays one click and sends as above, then
  `toast.success` “Loaded “name”” offers **Undo**: it puts back the previous 24 values, effect
  order, and loaded id and sends them through the same senders when MIDI is eligible. A loaded
  preset reads as edited once its order differs from the FM1's too, and **Save** stores the
  FM1's order with the controls. One step, no history; it is
  built in the component, since `undoToastOptions` takes a patch-library snapshot.
- Recall and Revert Undo expire on output, Effect channel, firmware or eligibility changes and
  when the Effects view unmounts. Capture an effect-managed lifetime token in the toast and check
  it before changing the rack or sending; returning to the same route never revives it. Storage-only
  preset update/delete Undo keeps working after navigation.
- Rename…, Duplicate, Download preset, and Delete… live only in a row's ⋮, Delete last in the
  danger colour; the list's own ⋮ (**FX preset actions**) holds Import… and Download all. The list
  is flat and A–Z: no folders, tags, or recently-used order. Below `md` the sidebar is replaced by
  the name on the title strip, a button that opens the searchable list in a `Dialog` sheet;
  choosing a preset recalls it and closes the sheet. A menu opened in a modal passes `portalTarget`
  to `PortalMenu`, since a modal dialog covers everything outside it.
- Save, rename, duplicate and import report success through `toast.success` after storage commits;
  only errors stay on the page, in `ErrorNotice`. Creating an FX preset snapshots the current rack and, once
  the FM1 has given it, the effect order.
  Updating or deleting offers Undo; neither action, nor Undo, sends MIDI. Deleting a loaded preset
  leaves the rack unchanged as **Unsaved effects**.
- FX **Download all** keeps a single JSON file, in the newest version with each preset's order,
  when it fits the importer's 1,000-preset and 1 MiB UTF-8 limits. Larger collections use
  numbered JSON files of the same version within both limits, packaged
  with the existing lazy `fflate` ZIP dependency. Preserve every preset and the displayed order;
  explain extraction and individual JSON imports in every locale. Do not cap the stored library
  or add ZIP import.
- The FX library has one owner: a panel handed a library by the page never opens a second one. FX
  writes share one queue (`serializeFxMutation`), so a backup can wait for the writes already
  started (`whenFxMutationsSettled`). A backup whose FX store cannot be read is still downloaded
  without its FX presets, and says so; a damaged preset inside a backup file is skipped and counted
  in the restore dialog, not a reason to refuse the file. A restore that fails after the saved banks
  were added names what stayed, and never says “may”.

### Internationalisation

- English is the dependable eager fallback. Other locales must remain separate dynamic imports.
- English comes in two locales. `en-GB` is complete and every locale falls back to it. `en-US`
  holds only the strings British English spells differently, and i18next's fallback chain reads the
  rest from `en-GB`, so it loads eagerly too (about 550 B). Give every `en-GB` string with a British
  spelling an `en-US` override in the same change; `src/i18n/resources.test.ts` checks. Releases
  before the split stored `fm1-language` as plain `en`, which `resolveLocale` reads as the
  browser's own English.
- Unit tests and Playwright read `en-GB` (`src/test/test-locale.ts`, `playwright.config.ts`), since
  jsdom and Playwright report American English. A test of the American spelling sets `en-US`.
- Resolve and load the initial non-English locale before the first React render; do not introduce an
  English-language flash.
- Load a selected locale before changing language, cache in-flight/completed loads, and prevent an
  older request from winning a rapid sequence of language changes.
- Locale failures must leave a usable current language. Storage access may be absent, invalid, or
  throw.
- Keep `document.documentElement.lang`, the document title, and description metadata synchronized.
- Every locale apart from `en-US` must contain the same leaf keys, and `uk` also the `_few` and
  `_many` plural forms below. Update `src/i18n/resources.test.ts` whenever resource structure
  changes.
- Ukrainian counts in three forms where English has two, so every `_other` key has `_few` (2–4)
  and `_many` (0, 5–20) siblings in `uk`; the key itself is the form for 1, 21, and 31, so it
  shows `{{count, number}}` where English writes “one”, unless the count cannot pass 4, as the
  FM1's banks cannot. Add all three with every new count.
- Every `en-GB` string in `en-GB.ts` is in the entry, so British English keeps the strings only lazy
  chunks show in files of their own, and other locales keep them in their own file. The editor's
  help (`controlHelp`, `effectHelp`, `effectParameterHelp`) and the `editor` and `ui` strings only
  the editor reads are in `src/i18n/locales/en-GB-editor-help.ts`, added by `@/i18n/editor-help`;
  the dialogs the patch banks open on demand keep theirs in
  `src/i18n/locales/en-GB-librarian-dialogs.ts`, added by `@/i18n/librarian-dialogs`, and the
  keyboard dialog its own in `src/i18n/locales/en-GB-keyboard.ts`, added by `@/i18n/keyboard`. A section the
  page reads a few keys from, such as a menu item and its load failure, keeps those keys in
  `en-GB.ts` and the rest in the lazy file, merged when the lazy file is added. Every module that
  reads a lazy key imports the module that adds it, and a new string only a lazy chunk shows goes in
  that chunk's file; `src/i18n/resources.test.ts` checks both, and fails when a page string is read
  only by modules that add one lazy file, apart from the shared words in `common`. That check came
  after about 190 such strings had built up in the entry; moving them saved 2.2 KiB. `addBritishEnglish` reaches `i18next`
  directly: importing `@/i18n` from the editor's chunk made Rolldown split `Button` and Lucide out
  of the entry, costing 800 B. Since a test can import a lazy module before `@/i18n`, it waits for
  `initialized`. Moving the dialogs' strings and the editor's out of the entry saved 2.4 KiB.
- Call the banks the library holds banks, a named copy of one a saved bank, and everything together
  the library. Users never read "workspace" or "browser bank"; code keeps the name workspace bank.
  A bank's title in a sentence goes in quotation marks, as in "Save “Leads”".
- Call a library item a patch, and say sound only for what you hear. Voice means the DX7 voice data,
  as in the voice editor and Init voice. German uses Sound for a patch and Klang for what you hear;
  Simplified Chinese uses 音色 and 声音; Ukrainian uses патч and звук.
- On V16 the FM1 prints Voice for each of its eight parts, so a part is always "Voice" with its
  number ("Voice 3"), never Voice alone, and the sound it plays is a patch (the owner, 2026-10-26).
  Voice stays in English in every locale, as other names printed on the FM1 do.
- Ukrainian keeps in English what is printed on the FM1, on the editor's panels, or on synths and
  plugins, and what musicians who speak Ukrainian know by its English name, such as the audition
  phrases (Pad, Lead, Bass): effect, parameter, option, waveform, mode, and preset names, used in
  their base form wherever a sentence points at that control («параметр Cutoff», «Release стишує
  ноту»). They learn these names in English, from synths, plugins, and DAWs, so «Пед» or «Лід»
  would read as contrived, a calque. The explanation around them is Ukrainian, with the
  established words for concepts (обвідна, осцилятор, оператор, фільтр, частота зрізу, фейдер),
  never an English word given a Ukrainian ending (fader’и). One Ukrainian word per idea across the
  file: change a term in every `uk` string that uses it in the same change.
- Doto and VT323 have no Cyrillic: the `unicode-range` faces in `src/fonts.css` take Ukrainian
  letters from Departure Mono, vendored with its licence in `src/fonts/departure-mono/`.
- Every user-visible string and accessible name comes from the locale files: labels, `aria-label`,
  `aria-valuetext`, `title`, option lists, empty states, confirmations, and error messages. Only
  product and site names, DX7 cartridge titles, the technical MIDI log, and the editor's
  hardware-style panel abbreviations (such as RATIO, DTUNE, VEL, and R1/L1, whose accessible names
  are translated) stay untranslated.
- Never render `error.message` or browser error text. Give an error the user can act on a typed error
  or code in `src/lib/` and translate it, as `bankErrorMessage` does; show a translated fallback for
  anything else. Technical error text may appear only in a collapsed, labelled technical-details
  disclosure below that translated explanation, as the workspace storage error does, to help with
  bug reports.
- Write every new string in every locale in the same change, including help text. A non-English
  locale must not copy an English sentence; `src/i18n/resources.test.ts` rejects that.
- Format dates and numbers with the interface language (`i18n.resolvedLanguage`), not the browser
  default.

### Bundle boundaries

- Preserve the existing user-intent boundaries: Patch Editor via `React.lazy`, with the Virtual
  Analog editor in its chunk (`loadVirtualAnalogEditorPage`: a chunk of its own made Rolldown split
  the code both editors share out of the entry, costing 1.5 KiB), WebMidi on connection,
  `fflate` on bulk export, the saved-bank dialogs when a bank menu opens them, the copy dialog when **Copy to…** opens it, the replace dialog and single-voice file code when **Import patch…** or **Download patch** uses them, the receive wizard, with the dump reader and its listener and the Official Open reads, when **Receive patch…** or **Receive from the FM1…** opens it, the one-preset file code (`src/lib/fm1-va-preset-download.ts`) when **Download patch** saves a Virtual Analog or 8-Bit patch, the change-to-FM dialog, with the Init voice, when **Change to FM…** opens it, the SMK-37 write dialog when **Write to SMK-37…** opens it, the add-bank dialog when **Add new bank…** opens it, the backup format and restore dialog when **Download backup** or **Restore from backup…** uses them, the FM-1+VA preset file reader, the preset read, and their dialog when **Read presets from the FM1…** or **Import Baud Girl presets…** opens it, the preset write and its dialog when **Write patches to the FM1…** opens it, the FM-1+VA header photos when the FM1 is identified as running FM-1+VA, the SMK-37 header photos (`src/lib/smk37-colorway-images.ts`) when an SMK-37 is identified, the Official Open track send when a patch is first sent to it and the track status, with its strings (`src/i18n/locales/en-GB-official-open.ts`), when the FM1 is identified as running it, the DX7 bank import dialog, with its bank picker, when **Import DX7 bank…** opens it, the duplicate patches dialog and the comparison it runs when **Find duplicate patches…** opens it, and the bank file reader, which splits a file joining several banks, when a bank file is chosen, the piano keyboard dialog, with the audition phrases, their player, and its strings, when **Keyboard** opens it, the MIDI log, with its download, when **MIDI log** opens it, the shared patch dialog, with the share link codec, when a `#p=` link opens it or **Copy share link** makes one, the help guide when its **?** button opens it or a first visit opens it itself, the editor's British English help with the Patch Editor, the saved-bank and catalog search results and the catalog's patch names on the first search, locale resources by locale, Sentry on production monitoring startup, the page's idle decoration (`src/lib/retro-motion.ts`) once the page goes idle, attract mode (`src/lib/attract-mode.ts`, with its string) once the page has sat untouched for three minutes, and
  factory data only for first-run/recovery or explicit restoration.
- Keep the application shell, `RootLayout`, `LibrarianPage`, patch grid, bank selector, persistence
  status, and essential MIDI controls eager.
- A dialog the librarian mounts on demand opens itself from an effect and takes an `onClose`, rather
  than being rendered always and opened through a `dialogRef`. Unmounting it discards its state, so
  it needs no reset, and `onClose` returns focus to the control that opened it. The effect opens it
  only if it is not already open (`if (!dialog || dialog.open) return`), since StrictMode runs an
  effect twice and a browser before the HTML spec changed it throws on opening an open dialog;
  `src/components/patches/dialog-open-guard.test.tsx` renders each in StrictMode. Making another eager
  dialog lazy no longer frees headroom: Rolldown moves the code it shares with the entry into new
  shared chunks, which the entry still loads, and compressing them separately costs as much as the
  dialog saved. Measure with `npm run bundle:check` before and after any such move. A dialog whose
  own code is large can still pay: the DX7 bank import dialog, once it carried the bank picker,
  freed 1.4 KiB when it became lazy.
- When every name taken from a module is a type, write `import type { A, B }`, not
  `import { type A, type B }`. Under `verbatimModuleSyntax` the second form still emits
  `import '…'`, which keeps the module in the chunk graph: eager code that names a lazy module pulls
  it into the entry, and a lazy chunk that pulls in modules the entry shares can make Rolldown split
  them out of the entry. The saved-bank and catalog search once cost 1.5 KiB of the budget this way.
  `typescript/no-import-type-side-effects` enforces this; mixed value and type imports keep their
  inline `type` specifiers.
- The same holds for values. A lazy chunk that needs a small constant from a large module the entry
  uses takes it from a leaf module both import, as the piano keyboard takes its velocity limits
  from `src/lib/note-velocity.ts` rather than `src/lib/midi.ts`. Importing `midi.ts` itself made
  Rolldown split `fm1-effects` out of the entry and cost 412 B. Likewise a lazy dialog that says
  why MIDI did not connect takes `MidiConnectionError` from
  `src/components/midi/midi-connection-error.tsx`, never `midi-controls`, whose `@/i18n` import
  made Rolldown split i18next out of the entry, about 380 B, when the receive wizard took it from
  there. The other way round, an error class
  eager code recognises lives in a module the entry already holds: `bankErrorMessage` once took
  `Dx7CatalogBankUnavailableError` from `src/lib/dx7-bank-catalog.ts`, which put the whole catalog
  list in the entry for 1.3 KiB, so the class is in `src/lib/dx7.ts`.
- The modules a lazy chunk shares with the entry decide how Rolldown cuts the entry's shared
  chunks, so a new lazy chunk can cost bytes it never loads. The duplicate patches dialog first used
  React, i18next, and `cn` but no Lucide icon, and Rolldown split those out of the chunk holding
  `Button` and Lucide, costing 366 B. Its heading icon put them back together. The Official Open track
  status rendered JSX without `cn`, and Rolldown split `cn` out of the JSX runtime's shared chunk,
  costing 140 B; it takes its class through `cn`, as every other lazy chunk with JSX does. Measure every new
  lazy chunk with `npm run bundle:check`, and compare the initial chunk list with `main`'s.
- Prefer source-level `import()` at genuine interaction or data boundaries. Do not move initial code
  into eagerly imported vendor chunks to make the entry filename smaller.
  Vite 8 (Rolldown) makes its own shared chunk for React once enough lazy chunks use it; that
  bundler-made chunk is expected, and the budget counts it because the entry imports it.
- Development and verification controls are gated where they are rendered, with a build-time
  constant such as `sentryVerificationEnabled`, so normal production builds leave them out. Define
  the constant in the module that renders the control: Rolldown does not fold one imported from
  another module, so the gated `import()` and its chunk survive. A control is loaded with `lazy`
  behind the gate, as the FM-1+VA preset probe and the Sentry test control are: imported
  statically, the probe gave the entry a path to the preset read, and once the import dialog used
  the read too, Rolldown kept 1.6 KB of it in the entry, although the probe never renders there;
  the Sentry control kept its Lucide icon there. Each sits in an `ErrorBoundary` as well as a
  `Suspense`, so a chunk or a bug that fails in development leaves the page showing.
- A rejected optional chunk must be contained and recoverable; stale deployment chunks must not
  crash the entire application. Every deploy renames every chunk, so a tab left open across a
  deploy cannot load any lazy part it has not loaded yet. When a lazy feature fails to open, explain
  it with `LoadFailedNotice`, which offers the reload that fetches the current deployment.
- Measure the budget as CI builds: with a release name, such as `GITHUB_SHA=$(git rev-parse HEAD)
npm run build`, since `resolveSentryRelease` puts it in the entry. A local build without one
  read 25 B of headroom where CI's was 13 B over.
- Vite's manifest is used by `npm run bundle:check` to follow all transitive static JavaScript imports.
  Dynamic imports are excluded. Do not weaken or bypass the 173 KiB gzip budget; raising it needs
  explicit approval, as the drag-to-bank copy's raise from 148 KiB, workspace backup's raise from
  149 KiB, React 19.3's raise from 151 KiB, the FM-1+VA header photos' raise from 162 KiB,
  reading FM-1+VA presets from the FM1's raise from 163 KiB, Vite 8.3.2's raise from 164 KiB,
  the sweep's accessibility fixes' raise from 165 KiB, and sending patches to Official Open's DX7
  tracks' raise from 166 KiB (approved 2026-10-16), the patch menu's headings' raise from
  167 KiB (approved 2026-10-21), i18next 26.7's raise from 169 KiB (approved 2026-11-09, about 1.8 KiB), the review fixes' raise from 171 KiB (approved 2026-11-17: the saved-bank expected-record checks in `patch-library-storage.ts`, about 260 B, the saved banks' guarded reload in `usePatchLibrary`, about 60 B, and the editor's focus return to its slot in `App`, about 40 B; loading the check on demand cost 155 B more, as Rolldown split shared code out of the entry), FM Lab's raise from 172 KiB (approved 2026-11-29, about 640 B: its family, badge, firmware setting, bank steps, and the bank-sent messages that say where FM Lab put the bank, all in the entry, since the bank dialog and the librarian page are eager), and the SMK-37's raise from 168 KiB (approved 2026-11-03: its
  family, badge, bank guard, port and input choice, and the device name in the title and on
  Send, about 400 B) had. That send costs about 380 B in the entry:
  its branch and state in `useMidi`, the track status's lazy mount in `RootLayout`, two profile
  capabilities, and the corrected Official Open badge strings; the read, dump, and notice are lazy. Those fixes cost about 1 KiB in the entry:
  the translated drag announcements and their strings (`ui.drag`), the move items, the skip link
  and landmarks, and the panic button's reason. Reading presets paid for the read's eager English strings, which were in the entry until
  the strings only lazy chunks show moved into lazy files of their own. React DOM ships
  prebuilt with its features switched on, so 19.3's stable View Transitions, Fragment refs, and
  SuspenseList cost about 8.4 KiB whether or not the app uses them; a React upgrade is measured
  like any other change. Vite's `__vitePreload` helper, which every lazy import calls, is in the
  entry too, so a Vite upgrade is measured the same way: 8.3.2's rewrite of its CSS check cost
  61 B gzip when 52 B were spare.
- react-i18next 18 takes `useSyncExternalStore` from React itself, so the `vite.config.ts` alias
  that pointed `use-sync-external-store/shim` at a local module went with the upgrade (2026-11-22).
  Do not bring it back unless a dependency imports the shim again.
- i18next 27 cannot check a key built from a generic type parameter, such as
  ``t(`section.${id}`)`` where `id` is `Id extends string`. Build the key from the concrete union
  of ids, as `EffectPresetControl` does, never through `as`.
- Do not commit `dist/`, source maps, or one-off bundle-analysis reports.
- The firmware page (`firmware/index.html`) is static HTML and shares one module with the app:
  its showcase's `src/firmware-wireframe.ts`, which runs the welcome's FM1 outline
  (`src/lib/fm1-wireframe-canvas.ts`). Vite splits any module two pages import into a chunk of its
  own, which the app's entry loads too when eager code imports it: importing the colourway helpers
  cost the entry 237 B. Only a module the app loads lazily, as the wireframe is with the help guide,
  may be shared, measured with `npm run bundle:check`. Vite's module preload polyfill is switched
  off (`build.modulePreload.polyfill`), because the firmware page's module made Rolldown split it
  into a chunk the entry shared, 131 B over the budget; every browser with Web MIDI supports
  modulepreload. Everything else on the page is a plain script in `public/`. It
  links its stylesheet (`src/firmware-page.css`, which imports `index.css`) from the HTML and takes
  the editor's finish through `public/firmware-colourway.js`, a plain script served unchanged. Add a
  firmware as another `<article class="firmware-entry">` whose `id` is its short anchor, such as
  `felucca` (Baud Girl's is `baud-girl`), linked by its title, which people share, so
  never rename one; `src/firmware-page.test.ts` checks each has its heading, maker, blurb, sized
  photo or none (a placeholder is never used), and links. Only a firmware this editor works with
  carries a support tag (**Works with this editor**); the rest carry none rather than a tag saying they are not
  supported. The page is in British English only, outside the
  locale files.
  A firmware photo under 4 KiB is inlined by Vite as a `data:` URI, which the page's `img-src 'self'`
  refuses (`npm run security:check` fails), so encode a small source over 4096 bytes
  (`cwebp -lossless -z 0` took Miku-FM's 240 px capture from 3.3 to 4.6 KB).
- The firmware page orders its entries A–Z, as written, or by GitHub stars on request, through
  `public/firmware-sort.js`, another plain script. The counts are a snapshot in the HTML
  (`data-stars`, and in the status line Lucide's star from the page's one `<symbol>` beside the bare
  number, with the full label for assistive technology and the tooltip), never fetched by the page, since a visitor's browser asking
  GitHub would need a privacy and CSP review and meets its anonymous rate limit. Refresh them, and
  the date in the Order dropdown's tooltip, with `npm run firmware:stars` whenever the page is edited.
  The entries `data-pinned` marks, M-VAVE's two firmwares (Official Open, then the stock one) and
  Baud Girl's, stay first in either order and have no count; an entry without a GitHub repository, such as Groove OS, has no count, says
  Not on GitHub beside an outline star, and follows the counted ones. A new firmware is written in alphabetical place, and the script gives
  it a count. Label the order **Most starred**, never popular, since stars say how widely a project
  was shared rather than how many FM1s run it.
- The firmware page's controls are one row: **Show** and **Order**, then the search box at the far
  right (on a phone, on its own row above them). Show is a `<details>` menu
  (`.firmware-kind-menu`) rather than a native dropdown, so each kind carries its icon and count;
  its button shows the kind chosen. Order is a native select drawn with the page's own chevron
  symbol. The date the star counts were read is the Order dropdown's tooltip (`data-stars-date`
  and `title`), which `npm run firmware:stars` refreshes. The search box has no visible label (its
  placeholder and `aria-label` name it). Search (`public/firmware-filter.js`) keeps the entries
  whose maker, name, and blurb hold every word typed, beside the kind chosen; when none match, the
  **No firmwares found** panel replaces the grid, and its **Show all firmwares** clears both. A
  link to a hidden card clears them too. Search covers the watch list too (name, maker, and note),
  which has no kinds and so shows only under All. The watch list runs in two columns, three from
  64rem, each note folded to one line with the cards' More button at the end of its name row (each
  item's name and maker sit in one `<p>`). It is tinted violet, whatever the finish, as the Latest strip is amber.
  From 64rem the welcome's turning FM1 outline sits beside the Latest strip and the controls
  (`.firmware-showcase`, a 280 by 200 canvas shown at that size), in the finish chosen in the
  editor; below 64rem it is not shown and stops turning. It is decoration (the figure
  `aria-hidden`), and turns when dragged. The controls row shows how many firmwares show, and the
  watch list's heading how many of it show (`firmware-filter.js` fills both, so neither is kept
  by hand). Each card's kinds show as the Show menu's icons at the end of its maker line, named in
  a tooltip and for assistive technology; `firmware-filter.js` adds them from `data-categories`, so
  an entry carries no markup of its own for them. There is one layout, compact: small photos, a two-line
  blurb, and at most four columns (the owner's choice, 2026-11-05, which retired the Cards and
  Compact toggle; its `fm1-firmware-view` key is no longer read, and is not to be reused). The
  Latest strip's eye button (`public/firmware-latest.js`, in the head) hides its list, remembered
  under `fm1-firmware-latest-hidden` as the strip's date, so the next day's news shows again. That
  key is read and written inside `try/catch`; do not rename it. A card lightens under the pointer.
  The page's plain scripts share one global scope, so no two may declare the same top-level name:
  `firmware-menus.js` and `firmware-photos.js` each declared `close()`, and Escape closed the
  photo instead of the menu, so both now keep their names inside a function.
- An entry's links are a split button (`.firmware-links`): its first, most useful link (usually
  Install) as `.firmware-link-main`, and any others in a `<details class="firmware-link-menu">`
  whose summary is labelled `More links for <name>`; `public/firmware-menus.js` closes the others
  when one opens, and on Escape, a click outside, or focus leaving it. Every link, kind, and
  Updated carries a Lucide icon from the page's own `<symbol id="icon-…">` sprite, by what it
  links to: download for Install and Download, tag for Release, play for a browser version, book
  for a manual or guide, sliders for an editor, GitHub or code for Source, and globe for anything
  else. `src/firmware-page.test.ts` checks both.
- An entry with a photo shows it as a small thumbnail (4.5rem) at the top right, beside its maker and title in `.firmware-head`, so it is no taller
  than an entry without one and the rows stay even. A click on it opens the full photo in a modal drawn
  like the editor's `Dialog`, zooming out of the thumbnail with the classic Mac rectangles
  (`public/firmware-photos.js`, which repeats `zoomRects`, since the page's plain scripts share no
  JavaScript with the editor), closed by Escape, its close button, or a click outside the photo.
- Every firmware entry carries `data-updated`, the date the release its status line names came
  out (the last commit for a project without numbered releases), shown as **Updated** in its status
  line, and **Recently updated** orders by it, newest first. Change the date in the same edit that
  changes the version, never on a refresh that changes nothing else. The **Latest** strip above the
  controls, tinted amber, lists only what changed on the page on its latest day, dated in its
  heading: one line per kind of change (added, new versions, watched), each name linking to its
  card. A day's edit replaces the previous day's lines rather than adding to them;
  `src/firmware-page.test.ts` checks the date and that every link reaches a card.
- The firmware page lays its entries out in `.firmware-grid`, one column on a phone, two from
  40rem, three from 60rem, and four from 80rem, in a page up to `max-w-7xl` wide. The three pinned entries sit above it in `.firmware-pinned`, a strip
  of small cards (three across from 48rem, a small photo, a two-line blurb), since visitors come
  for the community's firmwares, not M-VAVE's and Baud Girl's. Every entry carries `data-categories`, one or more of the kinds the **Show** filter lists
  (Synths, Grooveboxes, Samplers, Chords, Generative, Tools, Games & toys), and a new
  firmware names at least one, with the count on that kind's filter button raised in the same
  edit; `src/firmware-page.test.ts` checks both. `public/firmware-filter.js` hides the others and
  shows every entry again when a link reaches a hidden card. `public/firmware-blurbs.js` folds
  each blurb to four lines behind a **More** button: it runs in the head, not deferred, to mark the
  page so the stylesheet folds the blurbs from the first frame, since folding them after the cards
  painted would move every card below. Without it the blurbs show in full.

### Privacy, monitoring, and deployment security

- The application handles user-authored patch names, bank names, uploaded filenames, MIDI port
  identities, voice data, and SysEx bytes. Do not send those values to analytics or error monitoring.
- Analytics answers only whether the site and each feature are used. Do not add measurement of
  visitors' performance, devices, or behaviour beyond that, such as web vitals, which would need a
  privacy policy the project does not have.
- Analytics events must use fixed event names and coarse, bounded properties. Sentry reports must
  keep query strings, fragments, console breadcrumbs, UI breadcrumbs, request data, and user details
  out of events.
- Removing request data also removes the user agent Sentry derives the operating system from, so a
  report that a platform explains must carry that fact itself. `resolveCoarsePlatform` is the one
  source: it answers with an operating-system family from a fixed list and `other` for anything it
  does not recognise. Do not widen it to a version, an engine, or a device.
- Monitoring must remain disabled in development and tests, and a failed optional monitoring import
  must never prevent the app from rendering.
- Only the wrapper in `src/lib/monitoring.ts` is in the initial JavaScript: the Sentry options,
  filters, and report builders live in `src/lib/monitoring-setup.ts`, which loads beside the SDK
  once the page is idle, as moving them out of the entry saved 1 KiB. Eager code reports through
  the wrapper's functions and imports only types from the setup module.
- A lazy chunk that fails to load after a deployment, and that an error boundary contains, is expected
  and is not reported to Sentry. React reports such a failure to `onRecoverableError` as well as to
  `onCaughtError`, so both drop it in `src/lib/monitoring-setup.ts`; filtering only `onCaughtError` still
  lets one event per failure through. `onUncaughtError` stays unfiltered, so the same failure
  outside any boundary is still reported.
- Errors raised by code a host app injects, such as the Android in-app browser's navigation logger
  or an iOS Web MIDI shim's native callbacks, are dropped in `beforeSend`. Match them narrowly, by
  the injected script's URL or the exact names it uses, so an error in the app's own code that
  merely resembles one is still reported. An `unhandledrejection` event another script dispatches
  itself, untrusted and with no `reason`, is dropped the same way: the browser's own always
  carries the reason, so the app's real rejections are still reported. A browser extension's error
  that reaches the page with no stack frame, such as Safari's
  `Invalid call to runtime.sendMessage(). Tab not found.`, is matched by its exact message and the
  absence of any frame, since the app calls no extension API.
- The page's CSP refuses inline scripts, so an error whose every frame is at the page's own address
  (the event's `request.url` without its query or fragment), apart from `<anonymous>` and
  `[native code]`, is code a host or extension evaluated in the page, and `beforeSend` drops it
  (FM1-EDITOR-Z). One frame in an `/assets/` chunk keeps the event, as does an event naming no page.
- Keep `public/_headers`, the origins used by browser code, and `scripts/check-security-headers.mjs`
  aligned. Any new remote resource or endpoint needs an explicit privacy and CSP review.
  The same script holds every built page in `dist` to the policy (`scripts/check-html-policy.mjs`): an
  inline script, a `<style>` element, an inline event handler, or a script, stylesheet, image, or
  font from an origin the policy does not list fails `npm run security:check`.
- A production build names its release from the deploying platform's commit, resolved once in
  `resolveSentryRelease`. The client and the uploaded source maps must take the name from that same
  helper, or a resolved stack trace is filed where the event that needs it will not look. A build
  without one reports no release rather than a name matching no deployment.
- Cloudflare Workers Builds publishes every build to production, so only `main` may build there.
  `npm run build` starts with `scripts/check-deploy-branch.mjs`, which fails when
  `WORKERS_CI_BRANCH` names another branch; keep it first in the build script. On 2026-10-07 a push
  to an unmerged branch replaced the site and took the firmware page with it, which
  `e2e/firmware.e2e.ts` now watches for.

### Images and generated assets

- Full-size WebP files in `src/assets/` are sources and fallbacks. Do not hand-edit files in
  `src/assets/generated/`; run `npm run images:generate` after a source image changes.
- Keep explicit image dimensions and responsive `srcSet`/`sizes` data to avoid layout shift. Run the
  image checks and `npm run test:cls` for image, font, initial-render, or loading-layout changes.
- A photo committed with research notes, such as one in `docs/hardware-runs/`, goes in without its
  metadata: a phone's photo records where it was taken. Re-encode it without EXIF (on macOS,
  `sips` to BMP and back to JPEG) and check that no GPS or camera fields remain.
- The README's screenshots, `docs/images/patch-banks.webp` and `docs/images/voice-editor.webp`,
  come only from `npm run screenshots:readme` (`scripts/capture-readme-screenshots.mjs`), never by
  hand, so they always show the same state: factory banks, the fake FM-1 on V16, Black, `en-GB`.
  A change that alters the patch banks or the voice editor at desktop width reruns it, looks at
  both images, and commits them in the same change; the quality sweep reruns it too, so they never
  drift. A change to what the script needs, such as the MIDI switch's label or the editor's back
  button, updates the script in the same change.
- `public/icon-*.png` are rendered from `public/favicon.svg`. Do not hand-edit them; run
  `npm run icons:generate` after changing the favicon or the manifest icon list.
- `public/favicon-<colourway>.svg` are hand-authored, one per finish. Keep them in step with the
  default `public/favicon.svg` mark and with the colourway tokens; `src/lib/fm1-favicon.test.ts`
  enforces the colours. Launcher icons stay on the default finish because an installed app cannot
  repaint its icon per session.

### Bundled bank catalog

- `src/data/dx7-bank-catalog.ts` lists the bank files in `public/dx7-banks/`. Adding, removing, or
  replacing a bank changes both in the same change, together with the bank count and sources in the
  README.
- Catalog search reads the patch names and voice fingerprints from
  `src/data/dx7-catalog-index.json` rather than the bank files. Run `npm run catalog:index`
  whenever a bank is added, removed, or replaced; `src/data/dx7-catalog-index.test.ts` fails in
  `npm test` while the index is stale. The index stores `voiceFingerprint` values, so changing that
  function means regenerating the index in the same change.
- The bank picker lists catalog groups alphabetically by the name it shows, compared in the
  interface language, so no group is appended at the bottom. A group of banks one person compiled or
  programmed is named for them, as the `mene311` group is, and like product names it is not
  translated.

### Theme and finishes

- The shell is a CRT terminal theme. Colour lives in tokens in `src/index.css`: the `--crt-*`
  palette, the `--fm1-*` aliases that UI code consumes, and one `:root[data-fm1-colorway='…']`
  block per finish. Style components from the aliases rather than hard-coded colours.
- `src/lib/fm1-colorway.ts` is the list of finishes. Adding or renaming one means updating its token
  block, its favicon, its colourway images, and the tests that pair them. Each finish has two
  photos: the stock screen in `src/lib/fm1-colorway-images.ts`, and FM-1+VA's screen in
  `src/lib/fm1-va-colorway-images.ts`, which the header loads and shows only once the FM1 is
  identified as running FM-1+VA. Both sets keep the 923 × 554 size.
- The SMK-37 has finishes of its own (`smk37Colorways`, White alone until another is
  photographed, the owner's choice of 2026-11-03), offered by the colour picker in place of the FM1's while an SMK-37 is identified; the picker is hidden while the device has one finish (the owner, 2026-11-03). Its choice is stored under `smk37-colourway`, never
  `fm1-colourway`, so an FM1 plugged in again keeps its own finish. Each SMK-37 finish has a
  token block, a favicon, and a photo in `src/lib/smk37-colorway-images.ts` at 923 × 554 on a
  transparent background (White is M-VAVE's product shot, cropped to the keyboard), loaded only
  once the SMK-37 is identified. Its photo has no FM1 screen, so the switch-off effect is skipped
  over it, and the help guide keeps the FM1's photo in the FM1's finish.
- Panels, dialogs, racks, and slots share the bevelled terminal chrome already in `src/index.css`.
  Reuse those classes instead of introducing a parallel surface style.
- A drop shadow is a hard-edged offset with no blur, such as `6px 6px 0`, taken from the
  `--shadow-*` tokens. Blur belongs only to glows, the phosphor and LED light around lit controls.

### UI and accessibility

- Prefer semantic HTML and native dialog behavior. Preserve Escape-to-close, modal semantics, focus
  placement/restoration, and keyboard activation.
- **Add new bank…** is a wizard with one decision on each screen and **Back** and **Next** pinned in
  the footer, **Back** at the left and hidden on the first screen, and **Create bank** in place of
  **Next** on the last. The title and description come first, so the bank is named before its
  patches are chosen and the name is never filled in from the source; the source comes next
  (built-in banks or a file), then a collection and a bank in it, or the file and, only for a
  file that joins several banks, which bank to use. Every choice is a native radio drawn as a
  bevelled cell by `BevelRadio` (`src/components/ui/bevel-radio.tsx`), which looks like the
  librarian's bank tabs and patch cells and keeps arrow-key movement; use it, not a new surface
  style, for another list of choices. The built-in screen has a bank selected as soon as a
  collection is open, and remembers each collection's choice until the dialog closes. A collection
  shows how many banks it holds in a lozenge after its name, never a number in the badge, since
  the numbers on the banks are only their places in the list. Moving to a screen moves focus to
  its first control, and Enter in a field moves on.
- **Import DX7 bank…** is a wizard the same way: the file, with what it accepts; which bank, only
  for a file that joins several; then the bank's patches to audition, with the replace warning
  when the bank holds patches, and **Replace bank contents** (`destructive`) or **Import bank** in
  place of **Next**. A file chosen before it opens, as importing into an empty bank passes on, opens
  it on the bank screen. Both wizards, and **Receive patches**, take their screen state, focus on
  each screen (the chosen radio first, then the first field, dropdown, or button), the Back/Next
  footer, the file screen, and the bank's audition grid (`BankPreview`) from
  `src/components/patches/bank-wizard.tsx`, and the bank screen from `FileBankPicker`; a new
  step-by-step dialog uses them rather than another copy.
  The footer wraps, so **Back** and a long action fit a 320 px phone (`e2e/librarian.e2e.ts`).
- A dialog that opens without a click, as the help guide does on a first visit, checks that it is
  connected, not already open, and has `showModal` before calling it. Crawlers and extensions can
  take the page out of the document, where `showModal()` throws, and Safari before 15.4 and some
  embedded WebKit views have no `showModal` at all; either way the guide would report a failed load.
- The guide opens itself on a first visit as the welcome: one line on what the app does, a slowly
  turning outline of the FM1, three one-line steps, and a footnote that the banks live in this
  browser. Keep it that short; reference belongs in the full guide, which **Full guide** and the
  **?** button open. Something only some visitors need appears only for them: the browser
  warning only where `isUnsupportedBrowser` holds, where it replaces the steps, and the Baud Girl
  note only once the FM1 is identified as running FM-1+VA. The guide's strings, apart from the
  button's name, load with its chunk from `src/i18n/locales/en-GB-help.ts`.
- The welcome's outline (`src/components/fm1-wireframe.tsx`, drawn by
  `src/lib/fm1-wireframe-canvas.ts`, which the firmware page's showcase runs too, with geometry and
  camera in `src/lib/fm1-wireframe.ts`) is decoration, not content: its canvas is `aria-hidden`, takes no
  focus, and adds no text or name to the dialog, so the arrow keys are heard on the dialog rather
  than the canvas. It is traced from the stock photo into the table in `src/lib/fm1-outline.ts`
  (how is in that file's comment; `docs/fm1-outline-check.png` shows the trace on the photo); only
  the heights and the case's thickness are estimates, and the jacks on the back edge are left out
  because no photo shows them. Change a control's place there, never by eye in the renderer. It
  takes its colours from the `--crt-*` tokens, so every finish works: lines in `--crt-acc` with a
  phosphor glow (blur, as a glow may have), the MASTER knob's mark lit in `--crt-acc-lt`, and each
  key, pad, button, and knob a solid cap whose far foot and posts show dimly through it, as the
  owner chose from the retro animation prototype on 2026-11-10. Its canvas takes the screen's
  pixel density, so the lines stay sharp at 280 by 200. It spins a full circle on every
  animation frame, a drag flings it and the spin eases back to its resting speed, and it stops
  while the tab is hidden, the canvas is off screen, or the dialog is closed. Its camera frames
  the case at every turn (`makeCamera`), so a change to the outline's sizes checks that it still
  fits. With reduced motion it holds one still frame, with no spin, and still turns
  when dragged. It shares the guide's chunk: as a chunk of its own, with no Lucide icon, it made
  Rolldown split the JSX runtime out of the entry's shared chunk, 220 B. It reads reduced motion
  itself, since importing `src/lib/reduced-motion.ts` split that out too. The photo is what shows
  when the browser has no 2D canvas.
- A button that appears where the button before it was, such as a confirmation's action or the
  wizard footer's Next turning into the last screen's action, ignores the second click of a
  double-click (`isRepeatClick` from `src/components/patches/bank-wizard.tsx`, which reads the
  browser's click count, `event.detail`), or a double-click on the first carries through to it
  unread. It lives there because a module of its own, shared by two lazy dialogs, became a chunk
  the entry preloads and cost 41 B; there it costs 5 B. A test double-clicks through it
  (`user.dblClick`, or `fireEvent.click` with `detail: 2` when the button is a new element).
- While a dialog's action is in progress, keep the dialog open: block Escape with `onCancel` and
  backdrop clicks, as the add-bank, import, and unsaved-changes dialogs do.
- A button whose action is under way, or that cannot act yet, does not take `disabled` when the
  keyboard is on it or its reason has to be read: `disabled` drops focus and takes the button out
  of the tab order, so neither a screen reader nor the keyboard reaches its tooltip. Give it
  `aria-disabled`, guard its `onClick`, and say what changed or what stops it in text: a
  `role="status"` that reads **Sending…** beside Send, and the reason as `sr-only` text named by
  `aria-describedby` on `MidiPanicButton`. `index.css` dims `button[aria-disabled='true']`, so the
  look stays in the stylesheet rather than in every button's classes. A button that still acts
  when its usual action cannot, such as **Send to FM1** without a MIDI output opening the dialog
  that connects one, is not `aria-disabled`: a screen reader would call a working control
  unavailable. Its description says what a click does instead.
- The header carries the note channel as **Ch n** (`NoteChannelSelect`, 2026-10-25): the same state
  as the Settings menu's Note channel, shown whether or not MIDI is online and for every firmware
  so the header never shifts, and it sends nothing. From the small breakpoint it sits between
  the IN/OUT LEDs and **Keyboard**, before the panic; on a phone it sits on the last line with the
  badge and the panic.
- The header's colour swatch, **?** and ⋮ show no caption under them (removed on 2026-10-22 at
  the owner's request); each keeps its accessible name and tooltip. The swatch's choice is named
  **FM1 colour**, never finish, which also reads as the end. The MIDI panic shows only its icon too,
  named **MIDI panic**.
- A message about something the user must do first fixes it where it can rather than saying where
  to go: **Send to FM1** while MIDI is offline opens `MidiConnectionRequiredDialog`, whose one
  primary button switches MIDI online, waits as an `aria-disabled` button with its reason while the
  output is chosen in the dialog and the FM1 is identified, then sends. Library actions, which holds
  the backup, shows only its ⋮ and keeps the name in its `aria-label` and tooltip (2026-10-22, the
  owner's request), and its **Download backup** item says when the
  last backup was made. The footer says "Your patches stay in this browser" as plain text, with no
  box and no backup date (2026-10-22, the owner's request).
- On a phone the full title runs the header's width beneath those controls and wraps as words, at
  a size that follows the width, so it takes two lines at 320 and 375 px with the MIDI switch in
  the first screen (`e2e/librarian.e2e.ts`). The loading stand-in for the patch banks or editor
  fills the viewport (`min-h-svh`), since a shorter one let the footer show on a phone and jump
  down when the banks arrived, which `npm run test:cls` measures.
- A dialog's title wraps (`DialogTitle` takes `break-words`, not `truncate`), so a translated title
  is never ended by an ellipsis at 320 px (WCAG 1.4.10). `e2e/i18n-layout.e2e.ts` checks German and
  Ukrainian there.
- A component that can be rendered more than once takes its ARIA ids from `useId` rather than fixed
  strings.
- Browser page translators replace text nodes with `<font>` elements, and React then crashes when it
  removes a text node it rendered next to other children, or inserts a node before one; a label
  that changes beside an icon keeps showing its old text. Give text that sits beside a conditional
  element, or changes beside other children, its own `<span>`, as the MIDI log's copy button and
  the working labels on bank buttons do, and key the branches of a conditional that swaps layouts
  built from the same element type, as `Fm1BankSelectionDialog` does. Cover it with
  `translatePageText` from `src/test/page-translator.ts`.
- An on/off choice uses `Switch` from `src/components/ui/switch.tsx`, the slide switch MIDI online
  uses, not a bare checkbox. Whether to include something is its own switch, never a "Don't …"
  option in the dropdown that chooses where it goes or what it comes from, and that dropdown then
  lists only the choices, such as bare bank names under **Import into**. The FM-1+VA import and
  write dialogs make each bank's title the label of a switch at its left (`titleSwitch` on
  `RackPanelTitle`, as in "Import FM1 bank A") and disable the bank's dropdown while it is off,
  keeping its choice for when it is switched on again. The editor's effects and its LFO and
  oscillator sync work the same way: each name is its switch's label, so the switch keeps one name
  in either state. A switch waiting on what it started, as MIDI connecting is, is `busy` and
  blinks; `disabled` only greys it out. A dialog listing several sections that would make it scroll, such as
  the FM-1+VA import's banks, folds each with the editor's rack panel pieces in
  `src/components/ui/rack-panel.tsx`; a control on a title strip sits above its fold overlay.
  `rack-panel` takes its help button as an element (the editor's `RackPanelHelp`) rather than
  importing `HelpPopover`: importing it made Rolldown split the help popover and analytics out of
  the entry and cost 1.35 KiB.
- Content that arrives after the first paint without a click, as MIDI left connected does, holds its
  place from the first render. `useMidi` says it is connecting then (`isConnecting`), when the
  browser can connect it, and `MidiFirmwareBadge` keeps its place, empty, while MIDI connects or
  online waits for the FM1's answer, so the phone's badge row is there before it fills. A label
  that changes words with its state, as MIDI's switch does, keeps the width of the longest by
  stacking every state in one grid cell (`[grid-area:1/1]`) with the others `invisible` and
  `aria-hidden`; its test reads the accessible name for each state. `npm run test:cls` loads the
  page with MIDI left connected to the fake FM-1 (`e2e/fake-midi.ts`) and allows it no shift.
- Panels side by side whose rows must line up, as the Virtual Analog editor's Filter and LFO do,
  share the page grid's rows through `grid-rows-subgrid`. A size container (`@container`) cannot
  be a subgrid, since its containment cuts it off from its parent's tracks, so such a panel is a
  container only below the width where it subgrids (`max-xl:@container`), and its columns there
  follow the viewport.
- A dialog built from `Dialog` scrolls only its `DialogBody`, so the title bar and any
  `DialogFooter` stay in view; put scrolling content in the body, never beside it. A dialog's
  actions go in its `DialogFooter`, pinned at the bottom, never at the end of the body: a form's
  submit button there names the form by its `useId` id (`form={formId}`). A list whose rows carry
  their own actions, such as the saved banks, keeps them in the body. The body is
  positioned, so visually hidden text inside stays in it; a folding section inside a dialog wraps
  its contents in a positioned element too, or hidden text in a folded section stretches the body.
- The patch-bank header's **Library actions** menu groups its items under headings only where a
  heading holds more than one item, and keeps each label on one line at the menu's width in
  English. An item has a line under it only to say what its label cannot, such as the date of the last backup, never to restate the label;
  that line fits one line too, and the item lines its icon up with the label's line
  (`menuItemWithHintClassName`). An item
  that replaces patches, such as **Reset to factory patches…**, goes last in the danger colour,
  as **Delete bank…** does in a bank's menu.
- Reading the FM1's presets and importing Baud Girl's presets file are separate menu items opening
  one dialog in two modes (`source`), so neither mode mentions the other: the read starts as its
  dialog opens, and the file mode opens on its chooser. **Read presets from the FM1…** and **Write
  patches to the FM1…** sit together under **Baud Girl (FM-1+VA)**, shown only while the FM1 runs
  it; the presets file import stays under **Other files**, offered whatever the FM1 runs.
- Name FM-1+VA as Baud Girl's firmware in anything users read, since FM1 owners know it by her
  name rather than its own. Its own name appears only in brackets where people look for it, the
  **Library actions** menu's **Baud Girl (FM-1+VA)** heading, the help guide's heading, and the
  badge's description, and on the link to its site. Where the device itself is meant, say the FM1.
  Code, research notes, and analytics keep the name `fm1-va`.
- A dropdown never shows the browser's own arrow, which sits hard against the field's edge. It
  hides it with `appearance-none` and draws Lucide's `ChevronDown` 8 px in from the right edge,
  through `Select` in a dialog, `RackSelect` in the editor, or `SettingsSelect` in the settings
  menu (eager, so it does not pull `Select` into the entry).
- Show an error in a dialog or on the page with `ErrorNotice` from
  `src/components/ui/error-notice.tsx`, which is the destructive panel and an alert, rather than
  restyling another paragraph. The librarian page's own errors show below the patch
  grid, far from a slot or bank menu near the top, so a new one scrolls into view
  (`pageNoticeRef`); `e2e/share-link.e2e.ts` checks a refused share link copy is seen.
- A menu item or button that opens a dialog, a file chooser, or a confirmation ends its label in an
  ellipsis, such as **Save bank…** and **Delete bank…**; the dialog's own title and its action
  button do not, so a menu item that shares their words takes its own string.
- Colour a button by whether the action can be undone. `danger`, solid red, marks only what
  nothing reverses, such as deleting a saved bank or writing presets to the FM1. `destructive`,
  red text, marks what replaces or removes data that Undo brings back, such as deleting a bank or
  copying over a slot. An action that only adds stays plain. A Cancel or Close beside an action is
  `ghost`. A warning about what an action will replace is `WarningNotice`; an error is
  `ErrorNotice`; information the page or action works around, such as why an editor's changes
  are not playing on the FM1 yet, is `InfoNotice`: the sunken message box with the 8-bit info
  sign. It has no role of its own, so a notice that comes and goes sits in a `role="status"` region
  that stays mounted.
- Confirm an action that finished with a notification (`toast.success`), never a status line on the
  page, as sending a bank to the FM1 does. Show progress on the control that started the action,
  such as the button's working label, and keep only an error the user must act on on the page, in
  an `ErrorNotice`. Never show the same message in both places.
- Interactive controls need stable accessible names. Preserve ARIA relationships and avoid nesting
  buttons, links, summaries, inputs, or other interactive elements. A help button never sits inside
  a `<label>`: a label forwards a click on its caption to its first control, which opened the
  help instead of focusing the field. The caption is a `<label htmlFor>` naming the field's
  `useId` id, in a row with the `HelpPopover` and any `labelAction`, inside a `div`; the field
  keeps an `aria-label` where its name differs from its caption, as the effects' do.
  `RotaryParameterControl` sets its `labelAction` 4 px (`ml-1`) from the help button, so each
  target keeps 24 px (WCAG 2.5.8). `parameter-controls.test.tsx` and the `patch-editor-page` test
  that clicks every caption fail when one goes back inside a label. A generic `div` or `span` cannot
  carry an `aria-label`; give it a role, or hide it and say the same in `sr-only` text, or, for a
  pointer-only hint such as the piano's drag handle, give it a `title`.
- A patch slot's accessible names carry its slot code, as its card shows it: `banks.sendPatch` is
  "Send A01 NAME to FM1" and `banks.reorderPatch` "Reorder A01 NAME" (`patchSlotCode`), so a bank
  of INIT VOICE patches does not give every slot one name (WCAG 2.5.3). Its ⋮ menu and heart carry
  the code too (`banks.patchMenu`, `favourites.toggleSlot`); `banks.bankMenu` names a bank's menu
  only. A search result, which is not in a slot, keeps `favourites.toggle`. `banks.reorder` names an
  effect's grip, which has no slot. The code is part of the name, so a test that finds a slot uses
  `sendSlotName` and `reorderSlotName` from `src/test/librarian-fakes.ts`, and one that compares
  names across a reorder compares the patch names alone, since the codes stay where they are.
- Dragging is never the only way: WCAG 2.5.7. A slot's ⋮ menu and each effect box's ⋮ menu offer
  **Move earlier** and **Move later**, one place each through the same change the drag makes (one
  undo step), disabled at the ends. A move from a slot's menu moves focus to the slot the patch
  landed in, since slot ids are places; a move from an effect's menu returns focus to that box's
  menu, which moving the box drops. Search results, which are not in their banks, offer neither.
- Every drag context passes `accessibility={makeDragAccessibility(t, nameOf)}`
  (`src/lib/drag-accessibility.ts`), and every `useSortable` grip a translated `roleDescription`
  (`ui.drag.roleDescription`), because dnd-kit's own instructions, announcements, and "sortable"
  are English and name an item only by its id (WCAG 3.1.2). `nameOf` gives what an id is called
  aloud: a slot's code and name, a bank tab's bank, an effect's name. Add a string to every locale
  with it, since the drag strings are in the entry. A drag that does more than move passes its own
  instructions: the slot grid's (`ui.drag.slotInstructions`) say that a drop on a bank tab copies
  the patch and that **Copy to…** does the same from the keyboard, since the page shows those
  gestures only in tooltips and the welcome (2026-10-22: no visible hint, by the owner's choice).
- If a feature body becomes lazy, keep its trigger eager. One activation must eventually open the
  requested feature; repeated activation must not duplicate imports or dialogs.
- Use focused `Suspense` or loading states that do not replace the whole librarian page.
- Treat loading, failure, disabled, empty, and narrow-viewport states as first-class behavior.
- Do not use `window.alert`, `window.confirm`, or `window.prompt`; some embedded browsers block them
  silently. Confirm destructive actions in the app’s own UI, move focus into the confirmation, and
  return it to the triggering control on cancel.
- Use `autoFocus` only for the control a native dialog should focus as it opens, such as its safe
  close action. Lint allows it inside a `<dialog>` element written in the same JSX; a dialog built on
  another component needs its file in the `jsx-a11y/no-autofocus` exception in `.oxlintrc.json`.
  Anywhere else, move focus with a ref in an effect when content appears.
- The open editor owns one browser history entry (`useEditorHistoryEntry`), naming the patch it was
  opened on, so browser Back leaves it through the same path as its back button, unsaved-changes
  prompt included, and Forward opens that patch again, sending it to the FM1 as opening it does.
  A patch that is gone by then leaves the patch banks showing. Every way of closing the editor
  removes the entry. Other view state, such as the selected bank, stays out of history
  and the URL: bank letters move when a bank is deleted and the library exists only in this browser.
  Closing returns focus to the opening slot's button once the grid is mounted, including after
  an editor chunk failed. Resolve the current element in the close layout effect and prevent
  focus scrolling; a slot no longer rendered is a normal no-op.
- Favourites are copies of sounds, kept in the workspace record and the backup file, so they
  outlive the slot they came from. A heart matches by `soundKey` from `src/lib/sound-key.ts`, the
  one source the search's duplicate hiding also uses, so every slot holding the same voice data,
  FM1 effects, and FM-1+VA settings record shows it, and Favourites keeps one copy. Saving a sound in the editor goes through
  `saveSound`, which also updates the copies that sounded the same before the edit: a slot's
  favourite, or every slot a favourite came from. Keep that one change, so one Undo reverses it.
- A patch card leaves room for a full ten-character DX7 name beside its heart and menu at every
  width from 360 px, which `e2e/librarian.e2e.ts` checks. The name font is monospaced, so a name is
  about 93 px; give a new control on the card the room back by tightening the card, not the name.
  Every control on the card is at least 24 px square (WCAG 2.5.8), which the same file checks: the
  heart sits on the slot's own button, so spacing cannot excuse a smaller target.
- Favourites are sent to the FM1 as one 32-voice bank: the first 32, and INIT VOICE after a shorter
  list. Say which before and after sending: in the destination instructions
  (`Fm1BankSelectionDialog`'s `note`) and in the sent message. Written preset by preset on
  FM-1+VA, a shorter list writes only its own presets and leaves the rest of the FM1 bank as it
  is, which the write dialog says before writing.
- A bank can hold empty slots, as one read from the FM1 into a new bank does. A DX7 bank, sent
  or downloaded, and a saved bank keep all 32 places and take INIT VOICE in an empty slot, without
  a notice, since nothing is lost (`getBankVoices` with its `initVoice`).
- Deleting a workspace bank moves every later bank up a letter. Anything that keeps a bank letter or
  slot id across the deletion, such as the selected bank or the lit slot, must follow the move or be
  cleared.
- A patch from FM-1+VA keeps its 59-byte settings record (`src/lib/fm1-va-record.ts`) beside its
  voice and effects, exactly as read, through every path its effects take: copying, moving,
  Favourites, saved banks, backups, and Undo. A path that puts in a voice without one, such as a
  DX7 file or bank, leaves the slot with no record. Importing a preset, from the FM1 or its
  file, takes the library's effects from the record's effect bytes (`fm1VaRecordEffects`, a module
  only lazy code imports); after that the library's effects are the ones the effects panel
  edits, and the record keeps its bytes as read. The bytes the panel cannot set (effect
  order, Envelope, the preset's own Filter, Virtual Analog settings, and bytes not
  mapped yet) come only from the record. Lazy code takes `fm1VaRecordSize` from
  `src/lib/patch-library.ts`, since importing the record module directly gave it a chunk of its own.
- A Virtual Analog preset lives in the snapshot's `virtualAnalog` map, never in `voices`: its 128
  voice bytes exactly as the FM1 reads them back (`isFm1VaVirtualAnalogVoice`), with its record in
  `records`. Every DX7 path reads `voices`, so it meets these slots as empty, which is safe by
  default; a path that should carry them (copying, moving, compacting, saved banks from version 3,
  backups from version 4) handles `virtualAnalog` on purpose. Its slot sends only its Program
  Change, opens the Virtual Analog editor rather than the voice editor, and a DX7 bank, sent or
  downloaded, gets INIT VOICE in its place and says so before and after. Only the preset write
  carries its bytes to the FM1; never normalise, clamp, or send them as a DX7 voice.
- The Virtual Analog editor (`src/routes/virtual-analog-editor-page.tsx`, loaded with the voice editor's chunk) edits
  the rows `docs/fm1-research.md` maps under "Every row of a Virtual Analog preset", through
  `src/lib/fm1-va-virtual-analog-editor.ts`. A row writes only its own bits, and only when its value
  changed, so every other byte, unmarked defaults and values a DX7 voice would not allow included,
  stays exactly as read; never unpack its voice to a DX7 edit buffer, which drops bits. Its rows
  sit among the DX7 editor's parameters, so the effects, Distortion type, Bitcrush, and effect
  order use the voice editor's indices and record functions. `VirtualAnalogEditorSession` sends, while
  live, only the controllers whose values differ between the version the FM1 last got and the one
  shown, so edits, undo, compare, and revert all reach it the same way. The Envelope's four
  controllers go only while its switch is on, since one received while the FM1's Envelope is off
  switches it on (the manual), and switching it on sends all four. Rows without a controller are
  heard once the patch is written, which the page says. Saving puts the preset back in its slot
  through `replaceWithVirtualAnalog`, as one library change Undo reverses. Its **Presets** menu
  (`src/lib/virtual-analog-presets.ts`) shares the voice editor's header menu, which takes each
  editor's items. Every starting point sets every row but Level and switches the Envelope on,
  since a note plays operator 6's envelope while it is off, which the editor leaves as read, so a
  preset would sound different on each patch; the sound presets replace the effect chain through
  `replaceEffectChain`, as the voice editor's do.
  Anything that compares sounds keeps the engines apart: a Virtual Analog preset's sound key is
  `virtualAnalogSoundKey`, and duplicates match only within one engine. **Change to FM…** replaces
  one with INIT VOICE and no record, keeping its FM1 effects, so a write still leaves a Virtual
  Analog preset in that FM1 slot alone. Its card shows `EngineTag`, VA in a small amber box with
  the letters stacked, between its slot code and name, and while the FM1 runs FM-1+VA every FM card
  shows FM in a dim one, search results included. A card that shows a tag names the engine in text
  for assistive technology and on the first line of its tooltip (`banks.engineTitle`). The letters
  stack so the tag is one character wide, and the card made room for it by tightening its gaps,
  never by narrowing the name.
- Record byte 18 names a preset's engine, read only through `fm1VaRecordEngine`
  (`src/lib/fm1-va-engine.ts`): `5A` Virtual Analog, `C3` 8-Bit from `FM-1_096`, anything else FM.
  Never read an 8-Bit preset as a DX7 voice, which would change its bytes.
- An 8-Bit preset lives in the snapshot's `eightBit` map, as a Virtual Analog preset lives in
  `virtualAnalog`, never in `voices` or `virtualAnalog`: its 128 voice bytes exactly as read
  (`isFm1VaEightBitVoice`), with its record in `records`. Workspace version 9, saved banks version
  4, and backup files version 5 carry them. Everything the Virtual Analog slot rule above says holds
  for it too: DX7 paths meet it as empty, the paths that should carry it do so on purpose, its slot
  sends only its Program Change, and a DX7 bank puts INIT VOICE in its place and says so. Its card
  offers Edit and double-click editing, which open the 8-Bit editor, and no **Change to FM…**;
  its tag is 8B, lit like VA, and its sound key is `eightBitSoundKey`. Favourites cannot hold it,
  as they cannot hold a Virtual Analog preset.
- The 8-Bit editor (`src/routes/eight-bit-editor-page.tsx`, in the voice editor's chunk through
  `loadEightBitEditorPage`) edits the rows `docs/fm1-research.md` maps under "Every field of an
  8-Bit preset", through `src/lib/fm1-va-eight-bit-editor.ts`, under the same rule as the Virtual
  Analog editor: a row writes only its own bits, and only when its value changed. Both editors
  share their session (`Fm1VaEditorSession`, given the engine's rows) and the Envelope and LFO rows
  (`src/lib/fm1-va-shared-rows.ts`), which keep the same bytes on every engine. While live it sends
  only the Envelope's, the LFO's, and the effects' controllers, since no other controller reaches
  an 8-Bit preset; the page says the rest is heard once the patch is written. Where the profile
  offers `eightBitParameterChanges` it also sends each voice field it changes as the DX7 parameter
  change of its edit-buffer byte, the whole byte with its other bits as the voice keeps them
  (`eightBitParameterChanges`), which fm1-emu played from the next note on `FM-1_102`. No family
  lists it until a hardware run (D2) confirms it; the record's fields have no parameter. The Key row's value
  carries the record's mark as well as the Key (`eightBitKeyMarked`), because the FM1 does more on a
  preset's first Key: `eightBitKeyChoice` gives the Scale, Voicing, Lead Follows, Accidentals, and
  each part's Chord and Pattern it sets from the Arpeggio (`CH_ARP_KEYED`), applied as one undo
  step through `chooseRows`. It dims what the FM1 dims and keeps it: the Key's settings while
  there is no Key, Arp Speed on Auto-Chord, and with a Key, the Pattern and User Arpeggio on
  Auto-Chord and the Chord on Pattern User. Its lists show the names the FM1 prints, in English in
  every locale, from `src/lib/fm1-va-eight-bit-names.ts` (taken from the firmware's
  `chip_names.h` through the Device Manager), so they match the FM1's screen; the firmware calls
  several provisional, and a rename changes that table alone. Field labels and help are
  translated. A control the bass, the lead, a drum, and the Envelope each have takes its part in
  its accessible name (`eightBit.partSetting`), so no two sliders share a name. **Init patch**
  takes every row from the blank 8-Bit preset the FM1 writes for Erase Preset (M3), switches the
  effects off, and keeps the name. Its presets live in `src/lib/eight-bit-presets.ts`, each
  applied as one undo step: a drum's are the FM1 blank kit's twelve drums, setting every row but
  Level; a part's set its sound (Wave, Duty Sequence, envelope, Vibrato, Glide, Sweep) and leave
  how it is played (Arpeggio, Arp Speed, Note Engine, Octave, Level, Mono); a starter in the
  Presets menu sets the kit, both parts, Tone, Tuning, and the Arpeggios, keeping the Key and its
  settings, the levels, name, Envelope, LFO, and effects. A preset whose values are the editor's
  own, not the FM1's, ships only once it has been heard on an FM1, as the effect presets did.
- **Download patch** saves a Virtual Analog or 8-Bit patch as a presets file of one preset, the
  file Baud Girl's **Save as a file** makes, through `makeFm1VaPresetFile`: one preset write with
  the voice bytes as read and the record holding the library's effects, as the preset write would
  store it, naming the slot's FM1 preset or, beyond bank D, the same slot in bank A. Building the
  file sends nothing. Voice bytes a preset write would not store exactly are refused with a
  translated error rather than saved changed.
- Distortion type is the one record byte the editor changes (38). The editor keeps it after the
  effects in its parameters (`FM1_VA_DISTORTION_TYPE_INDEX`), so undo and compare cover it, and
  saving writes it into the record through `saveSound`, which gives the copies that held the same
  record the new one. No MIDI message carries it, so it is heard only once the patch is written to
  the FM1. The effects panel offers it only while the profile's `presetWrite` allows the preset
  write, disabled for a patch without a record, which never gains one; on other firmware it names
  a type other than Soft Clip that the patch keeps. Sound starters leave it as it is.
- Bitcrush, FM-1_096's seventh effect, is kept the same way: its switch, Bits, Sample Rate, and Mix
  follow the Distortion type in the editor's parameters (`FM1_VA_BITCRUSH_START`), and saving
  writes record bytes 5, 35, 41, and 44 through `fm1VaRecordWithBitcrush`. That leaves a record
  whose Bitcrush the editor did not change exactly as it was, so a record that never set it keeps
  its `03`; setting it marks it set and writes all three settings, as the FM1 does, keeping its
  place or putting it after the Distortion. The effects panel offers it only while
  the profile's `bitcrush` allows (FM-1+VA from `FM-1_096`), disabled for a patch without a
  record; on other firmware it says when the patch keeps Bitcrush on. It has no FX Channel
  controller, so it is heard only once the patch is written to the FM1.
- The order of the seven effects follows Bitcrush in the editor's parameters
  (`FM1_VA_EFFECT_ORDER_START`), as effect numbers first to last: 0 Filter, 1 Reverb, 2 Delay,
  3 Distortion, 4 Chorus, 5 Phaser, 6 Bitcrush. Saving writes it through
  `fm1VaRecordWithEffectOrder`: the chain bytes take the six other effects and byte 5 Bitcrush's
  place, and a record already in that order, or one whose unset Bitcrush stays after the
  Distortion, keeps its bytes. It is offered with Bitcrush, from `FM-1_096`, the release it was
  mapped on, by dragging the effect boxes themselves, laid out in the order, by a grip beside
  their place number, as a patch's grip moves it in its bank (dnd-kit, keyboard included), with
  the same marching ants while one is dragged. A move is one undo step and sends nothing.
- The four knob choices, what KNOB1–4 play on FM-1+VA's Preset knob bank, are kept the same way:
  after the effect order in the editor's parameters (`FM1_VA_KNOB_CHOICES_START`), saved through
  `fm1VaRecordWithKnobChoices` (`src/lib/fm1-va-knob-choices.ts`) into record bytes 53 and 52.
  It rewrites only a byte whose two choices changed, marking it set and keeping its bit 6, the
  Envelope switch in byte 53, so an unset byte keeps its `03`. Each engine lists its own eight;
  the voice editor offers the FM list for a patch with a record, disabled without one, and the
  Virtual Analog editor its own, both only while the profile's `knobChoices` allows (FM-1+VA from
  `FM-1_096`). No MIDI message sets them, and CC 85–88 stay excluded, so they are heard once the
  patch is written. The panel sits at the top of each editor and minimises, each knob a
  `PicturePickerControl` laid out `inline` with a picture of each choice (`KnobChoicePicture`);
  its body sets `overflowWhenOpen` so a picker's tiles hang over the panel below. A control a knob can
  play also carries `KnobAssignMenu`, a small knob lit with the knob's number while one plays it,
  whose menu puts it on one of the four: every Virtual Analog row the FM1 lists, and the voice
  editor's Feedback and LFO speed (`virtualAnalogKnobChoice`, `fmKnobChoice`). Its colour goes on
  the icon, since `PortalMenu` sets the trigger's own.
- **Backup** names only this app's own file, which holds FM1 effects and saved banks; **SysEx**,
  `.syx`, patch, and bank name the DX7 files other tools read. **Restore** means restoring a backup
  and nothing else, which is why putting the factory banks back is **Reset to factory patches**.
  Restoring replaces the workspace, which Undo reverses, and only adds saved banks, never
  overwriting a stored one (`addStoredNamedBank`), because Undo cannot reach saved banks.
  FM-1+VA's own file is not a backup in this sense: the app calls it the **Baud Girl presets** file,
  and names the button that saves it, **“Back up everything”** in Baud Girl's Device Manager, only
  in quotation marks, as the site's own label.
- A library change that replaces or removes sounds (deleting a bank, resetting to factory banks,
  restoring a backup, importing or loading over a bank, importing FM-1+VA presets, copying a sound over a slot) offers Undo in its notification through `undoToastOptions`, and a
  notification with an action stays up for 10 seconds. The
  undo applies only while that change is still the latest (`undoChange`), and a dialog must not
  promise an undo the app does not offer. The editor reads its voice only as it opens, so when a
  change opens the editor on the slot it replaced, as copying a search result to edit it does, its
  Undo closes the editor before reverting (the `beforeUndo` of `undoToastOptions`).
- Continuous input is one undo step. Start a gesture on pointer down or key down and end it on
  pointer up, key up, and blur, as the sliders, knobs, and envelope points do; a native range input
  takes its handlers from `rangeInputGestureHandlers`. A preset or randomise that writes many
  parameters is also one step.

- The editor's sticky header is as tall as it wraps to, which on a phone is two rows, so a control
  that takes focus must scroll in below it, not behind it (WCAG 2.4.11). `useStickyHeaderOffset`
  writes the header's height to `--sticky-header-height` on the root while the header is mounted,
  and `index.css` reads it as the page's `scroll-padding-top`. Another sticky bar does the same,
  or the two would need their heights added. `e2e/editor.e2e.ts` walks Shift+Tab up the editor at
  375 px.
- Below `md` the librarian's bank row (letter, name, bank menu, and Send) sticks to the top of the
  patch list, and the bank rail with it on a screen 560 px tall or more, so a bank can be changed
  and sent from anywhere in 32 stacked cards. `PatchGrid` gives the row to
  `useStickyHeaderOffset` while `(max-width: 767.98px)` matches, so a focused card scrolls in below
  it; `e2e/librarian.e2e.ts` walks Shift+Tab up the list at 320, 360, and 375 px. At 320 px the
  card's surround tightens (`p-1.5` below 360 px) so a ten-character name fits, never the name.
- The page has landmarks: the masthead is the one `<header>` (banner), `<main id="main-content">`
  holds only the view, and the `<footer>` is its sibling (contentinfo). The first focusable
  element is the **Skip to main content** link, which moves focus into `main` (`tabIndex={-1}`)
  rather than going to its address, which would reach the share link's fragment. It says main
  content, not patch banks, since `main` holds the editor too. The degauss, and `.synthwave-shell`
  in `index.css`, belong to the outer `div`. The editor's own `<header>` is inside `main`, so it is
  no banner.
- A text field or dropdown has a visible edge of 3:1 or more on what it sits on (WCAG 1.4.11): a
  text field in the rack takes `crt-field` (`--crt-acc-dim` all round) where the sunken well's
  `crt-inset` lower and right edges are 2.1–2.8:1; a dropdown in a dialog or the settings menu
  takes `border-input`, since the default border colour is `--crt-line`. `crt-inset` stays for
  wells and readouts that are not controls. `src/test/colour-contrast.test.ts` measures
  `--crt-acc-dim` on every surface a field sits on, in every colourway, and checks the components
  use these classes.

### Keyboard and motion

- View-level shortcuts are declared in `src/lib/keyboard-shortcuts.ts` and bound through
  `useKeyboardShortcuts`. Widget keyboard behaviour (rotary controls, envelope points, the piano
  keyboard, the bank list) stays with the widget that owns it.
- A shortcut must yield to whatever already owns the keyboard: an open native dialog, a text field
  for bare keys, and an open menu for Escape. Modified shortcuts still run while typing, and while
  only a dialog marked `data-plain-keys-only` (the floating piano keyboard) is open. A widget that
  claims plain keys must ignore Ctrl, Command, and Alt presses and close on Escape.
- Closing a menu or popover with Escape claims the key with `preventDefault`, so no view shortcut
  also runs, and moves focus back to its toggle when focus was inside it.
- A menu inside a container that clips its overflow, such as a slot's ⋮ menu in the patch grid or
  the open operator's ⋮ menu in the rack, opens in a portal. Build it with `PortalMenu` from
  `src/components/ui/portal-menu.tsx` rather than another copy. It is not a `<details>` menu, so it
  claims Escape with `preventDefault`, and Tab closes it onto its toggle, since the portal puts it
  at the end of the page. A run of items it heads, such as a patch's **Transfer** and **Order**,
  is a `role="group"` named by its heading, as the **Library actions** groups are, so a screen
  reader hears the grouping a sighted user sees.
- The patch banks panel does not clip its overflow, because each bank's ⋮ menu in the rail hangs
  out beside its tab and, with enough banks, below the panel. Clipping it there hid the last bank's
  menu items (issue 202); `e2e/librarian.e2e.ts` checks the last item can be reached.
- A `PortalMenu` too tall for either side of its trigger, as on a short phone screen, takes the
  roomier side and scrolls (`positionMenu`) rather than being clamped over its own row, where a
  tap meant for the next row's ⋮ chose an item. A scroll inside the menu keeps it open.
- A key chosen for its position, such as the piano's two-row note layout, is matched by
  `KeyboardEvent.code` and labelled with the user's layout letter (`useKeyboardKeyLabel`). A key
  chosen for its letter, such as Cmd/Ctrl + Z, is matched by `KeyboardEvent.key`.
- Shortcut definitions are the single source: button tooltips and the help dialog read them, so they
  cannot drift. When a shortcut is added, changed, or removed, update the help dialog listing, the
  locale keys, and the keyboard shortcut list in `docs/user-guide.md` in the same change.
- Match the short easing durations already used in `src/index.css` and always provide the
  `prefers-reduced-motion: reduce` snap. Animated disclosure must not leave controls half-hidden in
  the accessibility tree: flip visibility once the transition has finished.
- Decoration in the librarian's eager code, such as the chosen menu item's flash and a patch
  name's LCD scramble when its sound changes, lives in `src/lib/retro-motion.ts`, imported once
  the page goes idle through `src/lib/retro-motion-start.ts`, which installs it as it loads, so
  the entry's import holds no code to call it. It watches the page (a capture-phase click and a `MutationObserver` for
  `patch-cell-changed`) rather than living in the components, since it costs the entry nothing
  that way: in React it cost about 300 B, with 87 B to spare. Decoration never blanks or masks
  content that is already showing: an interlaced redraw of the patch grid on a bank change was
  removed (the owner, 2026-11-07), since a grid that flickers on every click reads as a fault. Never let it run an action
  late: the flash draws on an inert copy of the menu while the item's action runs at once, since a
  delayed action loses the click's user activation (file choosers, the clipboard) and its focus.
  What it puts back on the page for a moment, such as a toast stepping out or the photo's wake,
  is ignored when the observer sees it leave again, or it puts it back for ever: a toast once
  stepped in and out on a loop until the page was reloaded.
  It imports nothing, and no other chunk imports it: a shared module gave it a dependency list
  and cost the entry 226 B. It writes only `data-` attributes React does not render, never
  text React owns, and its glyphs are generated content with an empty alternative
  (`content: … / ''`), so the accessible name stays the patch's own.
- A bank on its way to the FM1 loads like a ZX Spectrum tape (the owner's choice, 2026-11-10,
  idea 07 of the retro animation prototype): both bank Sends, the bank strip's and the
  destination dialog's, take `tape-loader` beside `barber-pole`, which keeps the wristwatch
  cursor (`tickWatchCursor`) and drops the pole's stripes. Stripes run round the button's edge
  in a 3px frame, the pilot tone's steady bands for about a second, then the data's ragged ones,
  and a three-spoke reel turns in each side's 12px padding. It is CSS alone (`::before` and
  `::after` in `src/index.css`), so the middle stays plain for **Sending…**, the button keeps its
  size, and the entry pays only the class name. It shows no progress, since a DX7 bank goes as
  one message: the reels never fill or empty. The FX send and the MIDI switch keep the barber
  pole. With reduced motion the frame and reels hold still.
- A synthwave horizon (the owner's choice, 2026-11-10, idea 06) runs along the foot of an empty
  bank and of Favourites before anything is hearted: a sun in the finish's LED colour, fading to
  the pink phosphor and cut into bands, rests on a glowing grid floor whose cross lines run
  towards the viewer. The owner tried it under the footer first and moved it here, where it
  fills an empty space at a natural moment. It is the `synthwave-horizon` class on those two
  boxes, generated content (`::before` the sun, `::after` the floor), so it costs the entry only
  the class name and says nothing to assistive technology; a search that matched nothing keeps
  its plain box. The box's children stand above it and keep 176px clear beneath them, so the
  message and its buttons never sit on the sun, a whole half-disc 160px across and 80px tall on an 84px floor, never cut flat at the top. With reduced motion the floor holds still.
- Attract mode is the one decoration that covers the page, because it is a screen saver (the
  owner's choice, 2026-11-10, idea 13 of the retro animation prototype): once nobody has touched
  the page for three minutes (`attractIdleMs`), the turntable's FM1 drifts and spins over the
  dimmed page, bouncing off its edges, with **PRESS ANY KEY** blinking under it and, dim and
  steady below that, how to switch it off. It is on by default (the owner, 2026-11-10: "it's very
  cool"), and **Screen saver**, a `Switch` in the Settings menu, switches it off, stored by
  `src/lib/attract-setting.ts`, which the menu and the watch both read. The watch
  (`src/lib/attract-idle.ts`) starts with the idle decoration in `retro-motion-start.ts`, and
  loads `src/lib/attract-mode.ts` only when the time comes. It never starts while the tab is
  hidden, its window is not focused (the page beside a DAW, where moving the mouse never reaches
  it, would otherwise blank as someone works there), a dialog is open (every transfer, import, and confirmation runs in one), the library is
  saving (`data-saving` on the root, set by `usePatchLibrary` from an edit until it is stored),
  or a MIDI activity LED is lit, which counts as activity, so playing the FM1 or a patch going
  out keeps it away; any of those ends it too. With reduced motion it never starts. Any key,
  pointer move of 4 px or more, wheel, or press ends it, and that key or press does nothing else:
  the key is swallowed and a press lands on its own canvas, which goes as it wakes. Its canvas is
  `aria-hidden`, takes no focus, and sends nothing. It paints with the welcome's
  `paintWireframe`, so a change to the turntable's look shows there too. It takes the page's
  i18next from the entry (`main.tsx` hands it to `retro-motion-start.ts`) and adds its own
  British English through it, never importing i18next or `react-i18next`: either import made
  Rolldown split i18next out of the entry's shared chunk, 450 B over the budget. Its entry cost
  is 201 B: 67 B for the `data-saving` attribute and the handover, and 134 B for the Settings
  switch and its label.
- A lazy readout's afterglow (`PhosphorAfterglow`) and the keyboard's velocity meter
  (`VelocityMeter`, from `src/lib/peak-meter.ts`) draw their figures from `data-` attributes or
  paint from an animation frame, so the page never holds an old value as text a test or screen
  reader could find.
- A dialog built on `Dialog` that a click opens zooms out of the control clicked
  (`src/lib/dialog-zoom.ts`) and stays hidden until the zoom arrives, then shows. It closes back
  into what opened it: the control, or the toggle of the `<details>` menu the control sits in, such
  as a bank's ⋮, since the item goes as the menu closes; failing that, the control focus returns
  to. A dialog that opens by itself, such as the guide on a first visit, does not zoom, and reduced
  motion shows a dialog at once.
- The reduced-motion snap applies to Tailwind utilities too: a transition that moves, resizes, or
  slides needs `motion-reduce:transition-none`, and a looping animation such as `animate-spin` needs
  `motion-safe:`. Keyframe animations and transitions in `src/index.css` need a
  `prefers-reduced-motion: reduce` override.

## Tests

- Use Vitest. Co-locate `*.test.ts` and `*.test.tsx` with the code under test unless the coverage is a
  shared rendered accessibility scenario in `src/test/`.
- Add `// @vitest-environment jsdom` to rendered DOM tests.
- Use Testing Library queries by role/name and `userEvent` for user interactions. Assert observable
  outcomes rather than implementation details such as hook calls or the presence of `React.lazy`.
- Type a MIDI or library fake as the slice the component takes, without `as` or `as unknown as`,
  so a member the component starts reading fails to compile rather than arriving as `undefined`.
  Librarian page tests build theirs with `makeLibrarianLibrary` and `makeLibrarianMidi` from
  `src/test/librarian-fakes.ts`.
- Use deterministic fakes/deferred promises for storage, MIDI, time, imports, and races. Do not use
  real sleeps, network calls, hardware, or test-order-dependent state.
- jsdom has no `matchMedia`, so the editor renders the narrow-window rack and treats motion as
  reduced. A test that stubs `matchMedia` for a width, as the operator table's page tests do, keeps
  `prefers-reduced-motion` matching, or the effect scopes animate without end and the worker runs
  out of memory.
- jsdom takes each history step two timer tasks after `history.back()` or `forward()`, choosing
  its destination in the first, so a second step started between them is measured from the old
  entry and can be lost. A test that steps through history waits for any step the app takes itself
  to land first, as the editor's browser Forward test waits for `history.state` to clear after the
  app takes its entry away.
- A test that runs the real storage module, such as a hook test that follows a saved bank into
  IndexedDB, installs the in-memory database with `installFakeIndexedDb` from
  `src/test/fake-indexed-db.ts`, not `fake-indexeddb` directly. Under jsdom the fake's copies are
  made in another realm and fail `instanceof Uint8Array`, so every stored voice reads as damaged.
- Give each test one behavioral claim with a descriptive name. Cover success, failure, retry,
  duplicate activation, out-of-order completion, cancellation, and unmount where applicable.
- Add or update the smallest appropriate automated coverage whenever new functionality, behaviour,
  regression path, or browser integration is introduced. Use Playwright for browser-only journeys
  that cannot be faithfully covered by Vitest; keep hardware MIDI validation fixture-based.
- Treat tests as part of the feature, not a follow-up: a commit that adds a module, component, or
  interaction adds its coverage in the same change. In particular:
  - Data tables such as presets get a `src/lib/` test for their invariants: unique ids, parameter
    ranges, and any rule their comments promise.
  - An edit that writes several parameters at once needs a rendered test that it lands and reverses
    as a single undo step.
  - A new scope, meter, or other decorative visual gets a rendered test alongside its siblings (see
    `effect-scopes.test.tsx` and `lfo-scope.test.tsx`): it redraws when its inputs change, dims when
    inactive, and stays `aria-hidden`. Shared animation helpers keep their reduced-motion test.
  - A label that keeps its width by hiding alternate text needs a test that the accessible name
    reads only the current state.
  - Hit areas, overlays, and stacking done in CSS cannot be checked in jsdom; cover the click
    behaviour, including anything that must stay clickable above the overlay, in Playwright.
  - Continuous input grouped into one undo step gets a rendered test that a held key or drag
    reverses in a single undo.
  - A new string assembled from interpolated parts, or a new locale-formatted value, gets a rendered
    test in at least one non-English locale.
  - A new motion’s reduced-motion snap is checked in `src/test/reduced-motion.test.tsx`, because
    jsdom cannot evaluate the media query.
  - A new error a user can hit gets a test that it reaches the UI as translated text, not a raw
    message.
  - Fixtures also loaded by native Node, including `e2e/fake-midi.ts` for the CLS check, use
    explicit `.ts` extensions on relative runtime imports.
  - A browser journey that needs MIDI installs the fake FM-1 from `e2e/fake-midi.ts` before the page
    loads and asserts the bytes it recorded. Wait for the editor to be live (its back button is
    enabled) before editing, or the edit resends the whole voice rather than one parameter.
  - A dialog that opens itself on a first visit, such as the help guide, arrives with its own chunk,
    so a browser journey waits for it and confirms it closed rather than probing its visibility
    once. A single check can run before it opens, leaving it to intercept the journey's first
    clicks, which reads as unrelated flakiness.
  - A dialog that opens itself and focuses a field in an animation frame makes that frame run at
    once in its test, as `named-bank-library-dialog.test.tsx` does, so the focus cannot select the
    field part-way through typing.
- Run a focused test while developing, then run the complete validation before handoff.
- Cross-tab persistence journeys use two pages in one `BrowserContext`. Seed through the UI and
  wait for committed IndexedDB data before opening both readers; assert the losing tab's draft
  and the winner's whole stored snapshot. Demonstrate backup recovery before reloading unsaved
  work. Read storage only from browser test code, wait with `expect.poll`, and never sleep for a save.
- Backup recovery browser journeys seed and restore through file/UI actions, compare downloaded
  contents and committed bytes, then reload a fresh context. Inject partial failure at native
  IndexedDB's boundary: confirm saved-bank commits precede an FX abort, all FX rows roll back,
  the workspace stays unchanged, and retry preserves edits and avoids duplicate records. Keep
  portable fixtures free of app imports and check opaque VA/8-Bit bytes against captured fixtures.
- Lazy-chunk recovery journeys resolve the target through the built manifest, prove it was not
  loaded before activation, and count the actual intercepted 404s. Count document requests rather
  than history events to verify the editor's one automatic retry. Check translated reload actions,
  usable library controls, exact stored edits, post-reload opening and focus return. Only a module
  fetch error naming that target may be expected; collect and fail on other page errors.
- The browser MIDI fake matches complete identity, settings-order and live-FX requests, never a
  vendor prefix. Use existing captured or independently packed reply fixtures; omit an automatic
  reply to deliver it explicitly. Await the initial order exchange before clearing recorded
  traffic, assert exact read frames and no writes/CCs, and control timeout tests with Playwright's
  clock. A late reply after leaving Effects must change neither the rack nor its global toast.
- Advisory FX touch journeys use native taps and `touchDrag` for swipes on both device profiles.
  Seed named presets through UI import, require measurable list movement and verify scrolling or
  row management never recalls a preset. Check sheet focus return and actual rack taps after it
  closes. Live-read tests hold the fake reply to check loading focus/control locking, then deliver
  the captured reply and assert the exact read without feedback. Keep these journeys advisory.
- Multi-device MIDI journeys record each output separately, select ports through Settings and
  verify the input of the same name. Disconnect/reconnect events reuse native port objects;
  queued fake replies expire with that connection. A phrase releases held notes on the old route
  and never resumes on another route or after panic. Check SMK bank refusal both identified and
  unanswered; account for the bounded identity queries without filtering away forbidden traffic.

## Validation

The normal deterministic validation is:

```bash
npm run check
```

It checks formatting, TypeScript/React and CSS linting, types, unused files/dependencies/exports, all
unit and accessibility tests, responsive image assets, the production build, deployed security
headers, emitted source maps, and the transitive initial-JavaScript budget.

Useful focused commands:

```bash
npm run format:check
npm run lint
npm run typecheck
npm run deps:check
npm test
npm run test:coverage
npm run test:a11y
npm run test:e2e
npm run test:e2e:touch
npm run images:check
npm run icons:check
npm run build
npm run images:check:dist
npm run security:check
npm run sourcemaps:check
npm run bundle:check
npm run test:cls
```

For a security, React, accessibility, or web vitals sweep or audit, follow
`docs/quality-sweep.md`, and record the run in a dated `docs/quality-sweep-<date>.md`.

Run `npm run build` before `npm run bundle:check`. CI builds with `GITHUB_SHA` set, which puts
the release name in the entry, about 34 B gzip that a local build leaves out; when the headroom is
small, build with `GITHUB_SHA=$(git rev-parse HEAD)` to measure what CI will. Use `npm run test:cls` for changes affecting the
initial render, fonts, images, loading states, or layout. The CLS check starts a local server and may
need permission in a restricted environment. It drives the production page directly and is not part
of `npm run check`, so a change to anything it reads, such as a dialog that now mounts on demand,
updates `scripts/check-layout-shift.mjs` in the same change.

Run the checks with the Node.js and npm versions pinned in `.node-version` and `package.json`;
`engines` makes npm warn about others, and CI always uses the pinned versions. When a step is added
to `npm run check`, add the same step to the quality job in `.github/workflows/quality.yml` so local
and CI checks stay equal. `npm run test:e2e` starts its own preview server; set
`PLAYWRIGHT_REUSE_SERVER=true` only to test an already running build on purpose.

`npm run test:e2e:touch` runs the touch journeys in `e2e/mobile/` on a phone and a tablet. They
audit how far touch falls short, so they stay out of `npm run test:e2e` and run in CI's advisory
job, whose failure warns and never fails the workflow or holds back a deploy. Send touch through
`e2e/mobile/touch.ts`, which dispatches real touch events, rather than the mouse. When a fix makes a
failing touch journey pass, keep it passing; it may move into the blocking journeys once the touch
work is done.

### Checking JavaScript packages

Every change to `package.json` or `package-lock.json`, Dependabot's included, runs both dependency
audits before handoff and reports what they found. They need registry access, so they sit outside
the deterministic suite and run in CI's audit job:

```bash
npm run deps:audit:prod
npm run deps:audit
```

When dependencies change, run `npm run lockfile:refresh` with the pinned npm release, then run
`npm run check:install`, then `npm ci`: the audits read the lockfile, but tests and builds run
against `node_modules`, which an earlier install leaves on older versions. Never use
`npm audit fix --force`, which jumps major versions.

Before adding a package, or upgrading one across a major version, vet it and say in the handoff what
you found:

- Reach first for the platform, an existing dependency, or a few lines of the app's own code. A
  production dependency is measured with `npm run bundle:check` like any other entry change.
- `npm view <package>` shows a source repository, a licence compatible with MIT, and maintainers
  who publish it. Choose a release at least two weeks old, since a hijacked release is usually
  caught and pulled within days, and spell-check the name against that repository's README to rule
  out a typosquat.
- `npm view <package>@<version> scripts` lists no `preinstall`, `install`, or `postinstall`.
  `allowScripts` in `package.json` names the only packages whose install scripts are approved;
  adding one, or running `npm approve-scripts`, needs the user's approval.
- Every `resolved` URL in `package-lock.json` is on `https://registry.npmjs.org/` with an
  `integrity` hash, never a git, tarball, or file source.

A moderate or low advisory with a patched release that its parent's range accepts is fixed in the
same change by moving only that package in the lockfile, then `npm ci`:

```bash
npx --yes npm@11.16.0 update <package> --package-lock-only --ignore-scripts --no-audit --no-fund
```

`npm run deps:audit` runs `scripts/check-dependency-audit.mjs`, which fails on any high or critical
advisory missing from its `auditAllowlist`. `npm run deps:audit:prod` is plain `npm audit` and is
never filtered. An advisory may join the allowlist only with the user's approval, only when no
patched release of the package exists, and only when `npm run deps:audit:prod` does not report it.
Its entry records the GHSA id, the package, the advisory's exact range, the package's latest
published version, a review date no more than three months ahead, and how the repository reaches
it. The script fails when the range changes, a newer version is published, the review date passes,
the advisory reaches production, or the advisory is no longer reported; then look for a fix, run
`npm run lockfile:refresh` and remove the entry, or ask the user before renewing it. Never point an
`overrides` entry at an unreleased fix, such as a git branch.

## Change discipline

- Inspect `git status` and the existing diff before editing. Preserve unrelated worktree changes.
- Make the smallest coherent change and avoid opportunistic reformatting or architecture churn.
- When removing a user flow, remove its now-dead state, props, component exports, and locale keys;
  verify the cleanup with `npm run deps:check`.
- Keep user data safety, initial librarian usability, accessibility, and bundle behavior intact.
- Update the README and its linked documentation (`CONTRIBUTING.md`, `PRIVACY.md`,
  `docs/user-guide.md`, `docs/maintaining.md`) when commands, setup, supported behavior, or user workflows change.
- Before handoff, run `git diff --check`, report validation performed, and call out any check that
  could not run.
- When a review or bug fix settles how something should be done, record the rule in this file in the
  same change, so later work follows it without repeating the review.

## FM1 protocol research

Before changing FM1-specific MIDI behaviour, read:

- `docs/fm1-research.md`
- `docs/fm1-roadmap.md`
- the applicable task in `docs/codex-tasks.md`

Treat `docs/fm1-research.md` as the project source of truth for known stock-FM1 behaviour.

Use these confidence levels:

- **Confirmed** — supported by firmware analysis and/or repeated hardware testing.
- **Likely** — supported by analysis but not yet verified through the editor on physical hardware.
- **Needs hardware test** — do not make production behaviour depend on it yet.
- **Dangerous / excluded** — OTA, loader, flash, recovery, or unknown commands that must not be sent by normal editor code.

Do not invent missing FM1 protocol behaviour. If an encoding, command ID, flag meaning, readback mechanism, or persistence rule is unknown, leave the implementation blocked and document the question.

## FM1 runtime MIDI boundaries

Keep Yamaha DX7 voice data separate from FM1-specific data such as effects, arpeggiator settings and sequencer patterns.

FM1-specific byte encoding must live in testable domain/MIDI modules rather than React components.

UI code should call bounded semantic operations rather than construct raw SysEx/vendor messages.

Examples of acceptable API shape:

```ts
setVoiceParameter(...)
requestSequence(...)
sendSequence(...)
setEffectParameter(...)
```

These examples are illustrative; use existing repository conventions and do not introduce an operation until its protocol is known.

Validate at the domain boundary:

- message length
- MIDI channel
- 7-bit payload values where required
- parameter ranges
- sequence record lengths
- note and velocity bounds
- vendor payload lengths
- all enumerated values

Preserve unknown device fields/bits during read-modify-write where possible rather than silently zeroing them.

## Sequencer scope

The Sequencer feature exists only to edit the **FM1's internal sequencer** more conveniently.

Do not turn it into a general sequencer or DAW.

Unless explicitly approved by a future task, do not add:

- multitrack sequencing
- MIDI-file composition
- an audio engine
- arrangements
- clip launching
- automation lanes
- plugins
- a mixer
- generic DAW transport architecture

Prefer a small UI tailored to the stock FM1 sequence representation.

The audition phrases behind the on-screen keyboard's **Play** are not part of this feature and must
not grow into it. They are a fixed, bundled table in `src/lib/audition-phrases.ts`, played live by
`src/lib/phrase-player.ts` while a patch is edited. They stay unwritable and unrecordable: no
editing, no saving, no transfer to the device, and no phrase that quotes an existing recording.

The library may store and organise Official Open projects (`.fm1`, approved 2026-10-18,
`docs/official-open-plan.md`): keep each one's bytes exactly as read, list its tracks, and move a
track's sound between a project and the banks. It does not edit a project's steps, chords, locks,
or loop lengths: step editing is the plan's last phase, a nice to have, and needs its scope
approved here first. Storing projects is not a reason to grow this sequencer feature. Every transfer of a project to or from the FM1 still needs its own
approval recorded under MIDI first.

Build in this order:

1. domain model
2. codec
3. mock/read-only UI
4. verified hardware read
5. smallest safe write
6. broader write support

Do not let UI implementation force assumptions about unresolved device protocol.

## Vendor/syscmd safety

The stock firmware recognises M-VAVE-specific protocol traffic in addition to normal Yamaha DX7 SysEx.

The public reverse-engineering work also documents OTA/update/loader paths.

Normal production editor code must never:

- enter the loader
- invoke OTA/update mode
- erase or write firmware flash
- use raw flash operations
- send guessed vendor command IDs
- expose a generic arbitrary vendor-command transmitter

Unknown vendor commands default to **Dangerous / excluded** until classified.

Any future update/recovery research must remain physically and logically separate from normal runtime editor MIDI code and should not ship in the production application bundle unless explicitly justified.

## Hardware research discipline

When reverse engineering a normal FM1 control:

1. capture a baseline
2. change exactly one stock-device value
3. capture again
4. diff messages
5. repeat across several values
6. reconnect/reset and confirm repeatability
7. document the result in `docs/fm1-research.md`
8. add fixture-based tests
9. only then implement a bounded production operation

Never make unit tests require MIDI permission or physical hardware.

Prefer captured fixtures for parser/codec tests.

Do not automatically replay an unknown captured message.

## Protocol-backed feature definition of done

For FM1-specific protocol work, handoff must state:

- documentation updated
- confidence level
- fixtures/tests added
- validation performed
- hardware test performed or explicitly still required
- persistence semantics if the device stores the change
- confirmation that no OTA/loader path is involved
