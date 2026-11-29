# User guide

This guide covers the M-VAVE FM1 Editor & Librarian in detail. For requirements and a quick start,
see the [README](../README.md).

## Welcome and guide

A first visit opens a short welcome: what the app does, three steps to start, and a glowing outline of the FM1 turning on a turntable, which you can drag or flick, or turn with the arrow keys, to look around it (it holds still if your system asks for reduced motion). **Full guide** turns it into the guide. Once closed, by **Start editing** or **✕**, it does not open itself again in that browser. The **Help** button (**?**) in the header opens the guide whenever you want it; beside it, the colour swatch chooses the colour of the FM1 the page follows, and the **⋮** settings menu holds the language and MIDI settings. Its **Getting started** tab explains connecting, playing and editing, sending, and keeping a backup, and, once the FM1 is identified as running Baud Girl's FM-1+VA, what that firmware adds. Its **Keyboard shortcuts** tab lists the shortcuts below.

Leave the page untouched for three minutes and it shows a screen saver: the FM1 drifts across the dimmed page, as an arcade machine does between games. Any key, a mouse move, or a tap brings the page back, and does nothing else. It waits while a dialog is open, while your changes are saving, while MIDI is going to or coming from the FM1, and while you are working in another window, and it never appears if your system asks for reduced motion. To turn it off, switch off **Screen saver** in the **⋮** settings menu; the screen saver says so too.

A link to a shared patch opens that patch instead of the welcome.

## Banks, transfers, and settings

The editor works in browsers with Web MIDI and SysEx. In a browser without them, the welcome and the **?** guide say so and name the browsers that work; you can still browse and edit patches there.

| Browser | Drives the FM1 | Where                             |
| ------- | -------------- | --------------------------------- |
| Chrome  | Yes            | Desktop and Android               |
| Edge    | Yes            | Desktop                           |
| Firefox | Yes            | Desktop                           |
| Opera   | Yes            | Desktop                           |
| Vivaldi | Yes            | Desktop                           |
| Safari  | No             | Nor any browser on iPhone or iPad |

Every browser on iPhone and iPad is built on Safari's engine, so none of them has Web MIDI, whatever its name. Firefox on Android has none either.

The first time you connect, the browser asks to allow MIDI and SysEx access for the site. Firefox asks you to install a small site permission add-on instead of showing a plain permission prompt; accept it to connect.

Pressing **Send to FM1** while MIDI is offline opens a message that connects for you: **Switch MIDI online** there switches MIDI on, the message then lets you choose the FM1 as the output if none was found, and the same button becomes **Send to FM1** once the FM1 has said which firmware it runs.

After the first successful connection, the app remembers the selected MIDI ports and both channels and reconnects automatically on future visits. Switch **MIDI online** off to disable automatic connection. If the selected output disconnects, the app does not switch to another device: nothing is selected until the output is reconnected or you choose another in **Settings**, and messages still waiting to be sent are dropped.

On Linux the FM1 appears as **FM-1 MIDI 1**, and on macOS as **USB Composite Device**. When no port has been chosen yet, the app picks a port named for the FM-1 if there is one, and otherwise the first MIDI device it finds, skipping ports built into the operating system such as **Midi Through** on Linux and **Microsoft GS Wavetable Synth** on Windows. If notes do not reach the FM1, open **Settings** and check that the output is the FM1.

On Linux, sending a whole bank often fails while notes, effects, single patches, and individual
parameter edits work. Browsers send MIDI through the ALSA sequencer, which drops data when its
output buffer, usually about 4 KB, fills up rather than waiting for the device. A 32-voice bank is
4,104 bytes, so it only arrives when the buffer happens to drain in time. Chrome and Firefox are
both affected, and the page cannot work around it because Web MIDI sends a SysEx message whole.
`dmesg` reports `ALSA: seq_midi: MIDI output buffer overrun` when this happens.

Enlarging that buffer fixes bank sends in both browsers. Check the current size first, which is
usually 4096:

```bash
cat /sys/module/snd_seq_midi/parameters/output_buffer_size
```

Then set a larger size. 131072 (128 KB) leaves ample room for a bank:

```bash
sudo bash -c 'echo "options snd_seq_midi output_buffer_size=131072" > /etc/modprobe.d/snd-seq-midi-buffer-size.conf'
```

Reboot afterwards, because the module reads the option when it loads.

If you would rather not change a system setting, send the bank outside the browser instead: open
its menu and choose **Download this bank**, switch **MIDI online** off so the device is free, then
send the file with `amidi`, using the port that `amidi -l` lists for the FM1:

```bash
amidi -p hw:2,0,0 -s bank.syx
```

Beside the **Keyboard** button, two activity lights flicker like the MIDI light on a synth's panel: **IN** as a message arrives from the MIDI input, and **OUT** as the app sends one. They leave out MIDI clock and active sensing, and are hidden on narrow phone screens. The **MIDI log** in the footer lists recent messages the app sent and received. **Download log** saves it as a text file, with the full data of each message and your browser version, to attach to a bug report. The file stays on your computer until you share it.

The selected bank in the browser does not determine the hardware destination—the final destination is chosen on the FM1 itself.

Clicking a slot in banks A–D selects that hardware slot, then sends the patch's voice and saved FM1 effects to the edit buffer, so you hear the patch as it is in your library even when you have not sent its bank to the FM1 yet. A DX7 bank transfer does not carry effects, which is why they are always sent. Clicking a slot in an added bank sends its voice and effects to the edit buffer. Clicking the same unchanged slot again sends nothing more. If the browser did not grant SysEx access, a click in banks A–D can only select the hardware slot, which plays what the FM1 has stored there, and send its effects.

A patch played from a click stays an unsaved edit on the FM1. To keep it there, hold **SAVE** on the FM1, or send its whole bank. Opening a patch in the editor sends it the same way before you start editing.

### M-VAVE and Baud Girl firmware

Some FM1 owners replace M-VAVE's firmware with Baud Girl's
[FM-1+VA](https://baudgirl.com/work/FM-1+VA), a replacement firmware that adds a Virtual Analogue
engine. The app calls it Baud Girl's firmware, the name most owners know it by. When MIDI
connects, and whenever the FM1 reconnects, the app asks the FM1 which firmware it runs;
**Settings** shows the answer under **FM1 firmware**, and the header names it beside **MIDI
online** with the release the FM1 reported, such as **M-VAVE V15** or **BAUD GIRL FM-1_089**. On
a phone it sits under the MIDI controls. On Baud Girl's firmware the FM1 picture also shows its
screen, in the finish you chose. The app needs the FM1 selected as the **Input monitor** to hear it.

Baud Girl's firmware stores a single patch sent as one SysEx message straight over the selected preset, with no
**SAVE**. So unless the FM1 has said it runs M-VAVE's firmware, the app sends a patch you play or
open as its 155 individual parameter changes instead. The FM1 holds those as an unsaved edit of the
selected preset, which it drops when you change preset. They arrive in well under a second. Press **SAVE** on the FM1 to keep the patch there.

M-VAVE's V16 moved the FM1's effect controls to other MIDI controllers, and the app sends them
there. On V16 every Voice shares one set of effects rather than each preset keeping its own, so
playing a patch from its slot leaves the FM1's effects as they are. A patch's effects go to the FM1
only when you change them in the editor. Press **SAVE**
and choose **Globe** on the FM1 to keep them; the editor's Effects panel says the same on V16. V16 plays eight Voices, each on its own MIDI channel, and the firmware badge's tooltip says so. A patch the app sends goes to the Voice selected on the FM1's screen, and edits in the editor reach it as you make them only while that Voice is on channel 1 or All, so the editor says so in a notification when it opens on V16: select the Voice on the app's note channel to hear the patch you are editing. Choose the channel of the Voice you want in the **Note channel** picker in the header (the **Ch** box beside the MIDI switch, also in **Settings**), then click a patch. Patches still reach V16's edit buffer. To keep a
patch there, open **SAVE** from one of the FM1's voice editing pages, such as OSC, and choose
**Preset**: from the preset screen or GLOBE, SAVE offers only ALL and Globe. V16 can also send a bank back to the library: connect the FM1 by USB, choose **Receive from
the FM1…** in a bank's menu or **Library actions**, and choose **Next** so the app is listening
before you choose **GLOBE → Export** on the FM1. Without a USB host the FM1 starts sending, then
says **Receive Timeout**; start Export again while the app listens.

### Effects and FX presets

On M-VAVE V16 the main library has separate **Patches** and **Effects** views. Effects is available
without selecting a patch or connecting MIDI, and keeps the 24 controls shown there in this
browser. Merely opening the view sends nothing. Changing a control sends only that changed effect to
the shared FX group on the **Effect channel**. Other firmware does not offer the view, since the app
sends it no shared-FX messages.

The title strip above the rack always names it: the loaded preset's name, with “edited” beside it
once you change a control or the effect order, or **Unsaved effects**. **New FX preset…** at the
foot of the list names a snapshot of the 24 controls shown, and of the effect order once the FM1
has given it, and saves it as a new preset, which then loads; a toast confirms. While a loaded preset is edited, **Save** and **Revert** appear beside its name: **Save**
replaces that preset at once, with **Undo** in its toast, and **Revert** puts it back as saved. The searchable list is alphabetical. Each preset’s **⋮** menu offers Rename…, Duplicate,
Download preset, and Delete…, which offers **Undo** and leaves the current effects unchanged. On a
phone the list opens from the name in the title strip, and choosing a preset closes it. Switching
between Patches and Effects keeps the selected FX preset and any unsaved edits. Saving, renaming,
duplicating, deleting, Undo, searching, importing and downloading send no MIDI. **FX preset
actions** (the **⋮** by the search field) has **Import…** and **Download all**, which writes
`fm1-fx-presets.json` when the collection fits one import file. Larger collections download as
`fm1-fx-presets.zip`, containing numbered JSON files of at most 1,000 presets and 1 MiB each.
Extract the ZIP, then use **Import…** for each JSON file separately. Import adds valid presets
with new identities and keeps everything already present.

Click a preset to load it; **Undo** in the toast puts the previous effects and order back and sends
them too. Undo for loading or reverting a preset expires when you leave Effects, change the MIDI
output, Effect channel or firmware, or MIDI goes offline. Returning to the same route does not
revive it. Undo for saving or deleting a preset still works after leaving Effects.
If the load cannot reach the FM1, because MIDI is offline, the notice
under the strip says so, and it replaces only the browser’s current Effects controls; it is not
sent later when MIDI reconnects. With an identified M-VAVE V16 online, the click also sends all 24
controls once to the shared FX group and, when the preset holds an effect order different from
the FM1's, writes that order too. A preset saved before the FM1 gave its order, or by an earlier
release, has none and leaves the FM1's order as it is. Repeated clicks do not resend unchanged
settings. **Send to FM1** on the strip sends the effects as they are, saved or not,
for example after a send that failed or after turning the FM1's own knobs. The FM1 does not acknowledge or verify these messages.

**Read from FM1**, beside **Send to FM1** on the strip, asks the FM1 once for the FX group it is playing, front-panel changes
included, and puts its 24 controls and its effect order here. It sends the FM1 nothing else and
changes nothing on it. If a preset holds exactly those effects, in that order or with no order of
its own, it is the one named on the strip;
otherwise they show as **Unsaved effects**, ready for **New FX preset…**. **Undo** in its toast
puts back the effects shown before, in this browser only. If the FM1 does not answer, or its answer
cannot be read, nothing here changes; try again. It needs MIDI online with SysEx, and the FM1's
input and output selected; until then the button says so.

An FX preset's name stays in this browser: no MIDI message names the FM1's own FX groups. Loading
does not select a Voice, change Voice setup, save on the FM1, or choose another hardware FX group. Use the FM1's own Save flow when you want to keep its live
shared effects after power-off.

Baud Girl's firmware also chooses a bank's destination differently. When a bank arrives it asks **Replace Bank
A?** and starts on bank A, whichever bank you sent: turn **ALGORITHM** until the question names
the bank you want, then turn **SELECT** to **Replace** and press **SEL**, or press **HOME** to
cancel. Replacing also overwrites that bank's factory presets for good. The destination
instructions shown before sending follow the firmware the FM1 named.

Hügelton Instruments' [Felucca](https://hugelton.github.io/Felucca/) replaces the FM1's sound
engines with its own and does not take DX7 patches. The app names it beside **MIDI online** and
under **FM1 firmware**, with its release, such as 1.5. The keyboard and audition notes play on it,
but sending a patch or bank does not change its sound. Clicking a slot or turning an effect control
sends a Program Change or Control Change, which Felucca now reads as its own sound number or
parameter, not the FM1's preset or effect, so expect surprises there. To edit Felucca's sounds,
sequences, and user presets, use its own [web
editor](https://hugelton.github.io/Felucca/webapp/editor/) in Chrome or Edge.
[SLOOP](https://github.com/isod89/sloop-fm1), a groovebox firmware built on Felucca, plays notes and
ignores DX7 patches in the same way. Every SLOOP release reports `FM-1_900`, as a Felucca
development build does, so the app names that firmware **Felucca or SLOOP**. Any other firmware
shows as **Not identified**, and the app sends it patches as parameter changes.

M-VAVE's Official Open, which the app names **M-VAVE OPEN**, is an eight-track groovebox: tracks 1
to 7 listen on MIDI channels 1 to 7, and track 8 on channel 10. A patch you click, open, or edit
goes to the track on the **Note channel** (the picker in the header, also in **Settings**), as an unsaved edit of the project, and only when that
track runs DX7: before each patch the app asks the FM1 which engine every track runs. If the track
runs another engine, or the note channel reaches no track, nothing is sent and the app says how to
fix it: set the track to DX7 on the FM1, or choose the note channel of a DX7 track. Save the
project on the FM1 to keep a patch. In the editor each change is sent when you let go of the
control, so the FM1's own undo steps match the editor's. Official Open ignores DX7 banks, so
**Send to FM1** sends none and says why, and the app sends it no Program Change and no effect
controls, which it would take as changes to its tracks.

Official Open runs on the SMK-37 too, as M-VAVE's SMK37 OPEN, and the app treats it the same way:
it names it **M-VAVE OPEN** with its release, such as V1, and sends a patch to the track on the
note channel once that track runs DX7. Tracks listen on channels 1 to 7 and 10 until you change a
track's **IN CH** on the keyboard; the app cannot see that setting, so keep a track on its own
channel to send it patches. This support was built from SMK37 OPEN's source and has not been run
on an SMK-37 yet.

DX747, Esben von Buchwald's eight-part multitimbral DX7 firmware, is named **DX747** with the name it
reports, since that name carries no release. Each of its parts listens on its own MIDI channel, so a
patch you click, open, or edit goes to the part on the **Note channel** as an unsaved edit of that
part. A line under the header says which part that is, such as **Part 8, layer 2 of 2 (PIANO 1)**:
for a part with several layers, the layer a patch replaces is the one framed on the FM1, and the name
is the voice it plays now. Before a patch you click or open is sent, the app asks DX747 which part has
the note channel. When no part has it, the app sends nothing and the line reads **No part on
channel 6**; its **?** says how to fix it: choose a part's channel as the **Note channel**, or give a
part that channel on the FM1. An editor opened on such a channel keeps your edits in the browser,
and sends nothing to the FM1. If DX747 does not answer, the patch is sent as before, and the app does not wait
for it again until you change the MIDI ports. The notification after a send names the part and layer
it reached. The app asks again when you change the note channel or the MIDI ports, when you come back
to its tab, and after each send, so a change made on the FM1's panel shows then. The voice editor
sends each edit as the whole patch, so a knob or slider is heard on the FM1 when you let go of it. DX747 takes no bank over MIDI, so **Send
to FM1** sends none and says why, and the app sends it no Program Change and no effect controls.
This support was built from DX747's source and has not been run on an FM1 yet.

FM Lab, jsmith13's DX7 synth for learning FM, is named **FM LAB** with the name it reports, such
as FM-1_974 for 1.4. A patch you click, open, or edit reaches it as an unsaved edit, which **SAVE**
on the FM1 keeps; the voice editor sends each edit as the whole patch, so a knob or slider is heard
when you let go of it. **Send to FM1** replaces the user bank FM Lab is on, U1 to U8, and saves it
at once, so turn **PRESETS** to a patch in that bank before sending. The app sends it no Program
Change and no effect controls, since FM Lab uses those controllers for its own volume, pan, and
filter. This support was built from FM Lab's source and has not been run on an FM1 yet.

Donner sells the FM1 as the **POCKET FM**. On Donner's own firmware the app names it **Donner
POCKET FM** with Donner's release, such as 015, and treats it as M-VAVE's V15, which it is built
from. Donner's updater can also install M-VAVE's V16, which the app names as M-VAVE's. A later
Donner release shows as **Not identified** until it has been checked.

M-VAVE's SMK-37 keyboard (SMK-37 Pro, SMK-37 Elite, or MKE-P37) runs the FM1's engines. On its
own firmware the app names it **M-VAVE SMK-37** with its release, such as V15, in the page title
and on **Send to SMK-37**, and chooses its **Private** MIDI port, the one that answers. Choosing an
output in **Settings** also chooses the input of the same name, so with an FM1 plugged in too the
app asks the device it sends to. A patch you click, open, or edit reaches the SMK-37 as parameter
changes, an unsaved edit that selecting another preset discards. The SMK-37 saves any patch or
bank dump over its stored presets, and has no way to back them up, so **Send to SMK-37** sends no
bank and says why, and neither does a port named SMK-37 whose firmware has not answered. It
ignores Program Change and the effect controls, so the editor hides the effects; the patch keeps
them. A port of another FM1 firmware to the SMK-37, apart from M-VAVE's SMK37 OPEN, shows as
**Not identified**.

To keep a patch on the SMK-37, select the preset to replace on its synth screen, where **BANK A**
to **BANK D** shows, then choose **Write to SMK-37…** in the patch's ⋮ menu. The SMK-37 cannot
be told which preset to replace or send one back, and cannot back up its presets, so the write
replaces the preset you selected for good. It is offered on the SMK-37's V15, the release it was
tested on.

To move your FM1 between these firmwares, see [Switching FM1 firmware](switching-firmware.md).

To bring the FM1's own presets into the library while it runs Baud Girl's firmware, FM-1_079 or
later, chosen as the MIDI output and input with SysEx allowed, choose **Read presets from the
FM1…** under **Baud Girl (FM-1+VA)** in the menu in the patch-bank header. The app asks the FM1
for each of its 128 presets in turn as the dialog opens, which takes a few seconds and changes
nothing on the FM1. **Stop reading** stops it, and so does closing the dialog or changing the MIDI
ports; **Read from FM1** reads again. Otherwise, press **Back up everything** in Baud Girl's
Device Manager, choose **Import Baud Girl presets…** under **Other files**, and select the
presets file it saved, such as `fm1-presets-2026-10-06.syx`. A file from **Save a backup** on
Baud Girl's older Presets page works too, and so does a single preset saved with **Save as a file**
or a preset pack. Such a file shows only the FM1 banks it holds presets for, puts each preset in
the slot it came from, marked **Not in file** elsewhere, and leaves every other slot of your bank as
it is. That sends nothing to the FM1, so it works with MIDI switched off and whichever firmware
the FM1 runs.

Either way the FM1's banks A to D are each shown as a folded panel: open one to see its patches,
and click a patch to hear it on the FM1 with its effects. Each bank's title is a switch, such as
**Import FM1 bank A**, that says whether it is imported, and **Import into** below it chooses where it goes: one of your
banks, which it replaces, or **A new bank**, which adds a bank titled after it, such as "FM1 A".
Each starts on your bank of the same letter, or on a new bank if you have none; two FM1 banks
cannot replace the same bank. A dot marks each patch that differs from the one in the same slot of
the bank it would replace, in its voice, its effects, or its other preset settings. After a read
from the FM1, only the banks holding such a patch start switched on; from a file, every bank does. Press **Import** to bring them in. Each patch
arrives with its FM1 effects and keeps the other settings Baud Girl's firmware stored with it,
such as its effect order, Envelope, and filter, exactly as they are, so writing it back keeps them.
A Virtual Analogue preset is marked **VA** and imported too, kept exactly as the FM1 stores it, and
so is an 8-Bit preset, the engine Baud Girl's FM-1_096 added, marked **8B**. A preset that arrived
damaged is marked and left out, so that slot keeps the patch it has now. The
notification offers **Undo**.

In your banks a Virtual Analogue preset shows a small amber **VA** box between its slot code and
its name, and while the FM1 runs Baud Girl's firmware every other patch shows a dim **FM** box. Hover over a marked patch to see its engine named at the top of its tooltip. The app can't play a Virtual Analogue
sound, which only the FM1 makes: clicking it in banks A to D selects that preset on the FM1, so you
hear what the FM1 has stored there. **Download patch** saves it as a Baud Girl presets file of one
preset, the file the Device Manager's **Save as a file** makes, which **Import Baud Girl presets
file…** reads back. **Edit**, a double-click,
or a second click opens its own editor: the oscillator, filter, output, LFO, and envelope rows the
FM1's screens list, and the effects. With Baud Girl's firmware from FM-1_086, a patch in banks A
to D plays its changes on the FM1 as you make them, once the app has read that FM1 preset and found
a Virtual Analogue one there; a line under the toolbar says which preset, or why not. Level,
velocity to level, Monophonic, the LFO's waveform, amp mod depth, pitch mod sensitivity and sync,
switching the envelope off, and the Distortion type, Bitcrush, and effect order have no MIDI
message, so you hear those once the patch is written to the FM1. The envelope's graph shows its shape;
drag its points, or move the four faders under it, while it is switched on. The oscillator's
Sub, Noise, and Level are faders too, in a mixer beside its knobs. The filter's
graph runs over a keyboard laid along its frequencies and fills the height beside the filter's
knobs. While the **Key tracking** dial is turned up, three keys light up and are named: C2, middle
C, and C6. Dashed curves in the outer keys' colours sketch where the filter moves for those notes. Switching the envelope on
sends its settings, which switches it on on the FM1 too. Its **Presets** menu lists **Init
patch**, a plain saw wave through an open filter with every effect switched off, then
**Randomise**, then six sounds to start from. Each sets every row but Level and switches the
envelope on, so a preset sounds the same whichever patch you start from; the sound presets also
replace the effect chain, keeping the Distortion type, Bitcrush, and effect order, and
**Randomise** keeps the effects. Each keeps the name and is one Undo. **Save** keeps your changes in
the library, and every byte the editor doesn't set stays exactly as read. You can copy
it, move it, save its bank, and back it up like any other patch. **Change to FM…** in its ⋮ menu
replaces it with INIT VOICE, an FM patch you can edit, under a name you choose, keeping its FM1
effects; **Undo** puts it back. On the FM1 a Virtual Analogue preset stays until you erase it there,
because writing to the FM1 never puts an FM patch over one. A DX7 bank has no place for
one, so sending or downloading a bank as SysEx puts INIT VOICE in its slot, and the app says so
first. On Baud Girl's firmware, **Write patches to the FM1…** and **Send to FM1** write them back
exactly, as below. Adding them to Favourites is not available yet.

An 8-Bit preset shows a lit **8B** box in the same place. Like a Virtual Analogue preset, clicking
it in banks A to D selects that preset on the FM1, **Download patch** saves it as a presets file, and a DX7 bank
sent or downloaded puts INIT VOICE in its slot. A double-click, **Edit** in its ⋮ menu, or a second
click opens its own editor, with the rows the FM1's own 8-Bit screens list: the **Key** and its
settings, the **Drums**, with a pad for each of the twelve drums that opens its seven settings, the
**Bass** and the **Lead**, and the envelope, LFO, and effects every engine shares. Its lists use the
names the FM1 prints, in every language. With a Key set, each part's **Chord** and **Pattern** take
the place of its **Arpeggio**, and the first Key a patch gets carries each Arpeggio over, as the FM1
does, in one Undo. While the FM1 runs Baud Girl's firmware FM-1_096 or later and plays that preset
in its slot, the envelope, LFO, and effects play on it as you change them; everything else is heard
once the patch is written to the FM1, as a line at the top says. Its **Presets** menu lists **Init
patch**, the FM1's own blank 8-Bit preset with every effect switched off, keeping the name, then
four starters that set the kit and both parts at once. A drum's **Preset** gives the chosen drum
one of the twelve from the FM1's own kit, keeping its Level, and the bass's and the lead's give
that part a sound, keeping its Arpeggio, Octave, Level, and Mono. Each is one Undo.
**Save** keeps your changes in the library, and every bit the editor doesn't set stays exactly as
read. It has no **Change to FM…**: copy another patch over it to replace it. You can copy it, move
it, save its bank, and back it up like any other patch, and **Write patches to the FM1…** writes it
back exactly.

To put your library's patches back on the FM1, preset by preset, choose **Write patches to the
FM1…**, under **Baud Girl (FM-1+VA)** too. It is offered while the FM1 runs Baud Girl's firmware, FM-1_079 or
later, chosen as the MIDI output and input with SysEx allowed. It writes each patch straight into
its own preset with its FM1 effects and Baud Girl settings, with no **Replace Bank A?** prompt.
The dialog first reads the FM1, so it writes only the patches that
differ. Each FM1 bank's title is a switch, such as **Write to FM1 bank A**, that says whether it
is written, and **Write from** below it chooses the library bank to write over it, starting on the
bank of the same letter. A Virtual Analogue or 8-Bit patch in your bank is written exactly as it
was read, over an FM preset or one of its own engine. A Virtual Analogue or 8-Bit preset on the FM1
is replaced only by a patch of the same engine, and a slot your bank has no patch in keeps its
preset. A
patch read from an 8-Bit preset before the app knew that engine is not written either. A patch that came from a DX7 file
takes the FM1 preset's own settings, with your effects in them.

Before anything is written, the dialog lists every preset it will replace. Each one is replaced the
moment it is written, and the FM1 cannot undo it, so press **Back up everything** in Baud Girl's
Device Manager first. On FM-1_096 and later a whole bank of 32 takes about 10 seconds; earlier
releases write 3 seconds apart, as Baud Girl's page for them did. The app reads each one back to
check it, stopping at the first that does not match. **Stop after this
patch** ends the writing between patches; the dialog cannot be closed while a patch is being
written.

On the same firmware, **Send to FM1** writes the selected bank the same way, rather than sending
it as a DX7 bank for the FM1 to ask **Replace Bank A?**. **Write over** chooses the FM1 bank,
starting on the bank of the same letter, or bank A for a bank after D or Favourites. Favourites
writes only its first 32 patches; when it holds fewer, the rest of the FM1 bank keeps its presets.

The search box above the patch grid looks through every bank that has patches in it, not only the one shown. It matches part of a patch's name, or a whole slot code such as `B07` or `b7`, and lists the matches in bank order, each labelled with its slot. While results show, the grid is titled **Search results**, no bank is selected, **Send to FM1** is unavailable because a bank transfer needs one bank, and patches cannot be dragged to reorder them. Click a result to play it as you would in its bank; the results stay up so you can try the next one, and they are still there when you come back from editing one. Clearing the search returns to the bank of the last result you played, or to the bank you were in if you played none. Choosing a bank on the left clears the search and shows that bank.

The search also looks through your saved banks and the bundled DX7 patch banks that **Add new bank…** offers. Matches in your own banks come first, under **Your patch banks**; the rest follow under **Saved banks** and **Other DX7 patch banks**, each labelled with its bank and slot, and a long list shows its first 60 matches per group until you type more. Click one of those to hear it through the FM1 edit buffer: a saved-bank patch plays with its saved FM1 effects, and a bundled DX7 patch with the default effects, since those banks hold no effects of their own. They are not in one of your banks, so they cannot be edited or reordered where they are. Use the copy button on one to put it in a slot of your own, through the same **Copy to…** dialog, overwrite confirmation, and Undo as copying between banks. Double-click one, or press Enter on the one you just played, to do the same and then open the copy in the editor. A saved-bank or bundled patch that is an exact copy of one listed above it, with the same voice data, name, FM1 effects, and FM-1+VA preset settings, is left out, and a line under its group says duplicates aren’t shown. Patches that share a name but differ in their data all show. A Virtual Analogue or 8-Bit preset in a saved bank is found by its name too and marked **VA** or **8B**; it can't be played or edited from the results, only copied into a slot. The bundled banks' patch names load the first time you search.

To import another bank, open that bank's menu and choose **Import DX7 bank…**. It takes you through one step at a time, with **Back** and **Next** at the foot of the dialog. First choose a compatible `.syx` file; a file that cannot be read is explained straight away. If the file joins several banks, the next step asks which one to use (see [SysEx compatibility](#sysex-compatibility)). The last step lists the bank's 32 patches: click one to hear it on the FM1, through the edit buffer with the default FM1 effects, before you decide. When the bank already holds patches, that step warns that they will be replaced. Nothing in your library changes until you press **Replace bank contents**, or **Import bank** for an empty bank. The same menu lets you edit the bank title and description, download the bank, or delete it when more than one bank exists. Use the **Library actions** menu (**⋮**, beside the search) in the patch-bank header to back up your library (see [Backing up your library](#backing-up-your-library)), choose **Download SysEx banks (.zip)** to get every loaded bank as a `.syx` file for other DX7 tools, or choose **Reset to factory patches…** to put the FM-1 factory banks back into A–D, which also resets their titles and descriptions. Additional banks are left intact. Deleting a bank, resetting to the factory patches, restoring a backup, importing over a bank or from Baud Girl's presets, loading a saved bank, or copying a patch over a slot can be undone from its notification or with `Cmd`/`Ctrl` + `Z`. Slots whose patch changes while their bank is on screen, such as the ones an Undo puts back, glow briefly so you can see what changed. Dragging slots into a new order does not light them.

To copy a patch into another slot, open the slot's **⋮** menu and choose **Copy to…**. Pick a bank from its tabs and a slot from the grid, where the arrow keys also move the choice; only banks that have patches are offered, and the patch's own slot is skipped. The dialog names the patch that will be replaced. To keep that patch, choose **Swap with** instead of **Replace**: the two patches change places, each with its FM1 effects, and the notification offers Undo. A favourite can be copied but not swapped, since it has no slot of its own. The copy brings the patch's FM1 effects with it and changes only the browser library, so send the bank to the FM1 to put it on the hardware. You can also drag a patch by its grip onto another bank on the left: the bank lights up while the patch is over it, and dropping opens the same dialog with that bank chosen. Only banks that have patches take a drop, and dropping on the patch's own bank does nothing.

A slot's **⋮** menu lists **Edit** first, then the items that move a patch in or out under a **Transfer** heading, and **Move earlier** and **Move later** under **Order**. It also works with single patches as files. **Download patch** saves the patch as a standard 163-byte DX7 single-voice SysEx file, named after its slot and patch, such as `fm1-A05-PIANO-2.syx`. It holds the DX7 voice only, as a bank download does, so the FM1 effects are not included. A Virtual Analogue or 8-Bit patch is not a DX7 voice, so it is saved instead as a 231-byte Baud Girl presets file holding that one preset with its effects and settings. The file names the patch's own FM1 preset, or for a bank after D the same slot in bank A, which is where importing it puts it. **Import patch…** asks before it replaces the slot, then reads a DX7 single-voice file into it. A file that is not a single DX7 patch, or that looks damaged, is refused with an explanation and leaves the slot as it was. A whole 32-voice bank is recognised and pointed to **Import DX7 bank…** in the bank's menu. The file carries no FM1 effects, so the slot's effects return to their defaults. The notification offers **Undo**.

**Receive over MIDI…**, in the **Import patch…** dialog's footer, takes a patch sent over MIDI instead of from a file, such as one Dexed, a DX7, or another editor sends as a single-voice dump. It opens **Receive patches**, which also opens from **Receive from the FM1…** in a bank's menu and in **Library actions**, and takes you through one step at a time with **Back** and **Next**:

On M-VAVE's Official Open, on the FM1 or the SMK-37 (SMK37 OPEN), the app reads instead of listening: the first step offers **A bank of its library**, one of the four banks of 32 patches the firmware stores, and **A track's patch**, the patch a DX7 track plays, beside one patch from another device. The next step lists the library banks, or the eight tracks with their engines, where only a DX7 track can be chosen; press **Read** and the app asks the device for it with read requests that change nothing on it. Review and **Where it goes** follow as below. From a slot's menu only a track or another device is offered.

1. **What is sending:** an FM1 on M-VAVE's V16, which sends a bank of 32 patches with **GLOBE → Export**, or one patch from another device. Each comes with its own short steps. From a slot's menu it starts on one patch; from a bank's menu or **Library actions**, on the FM1.
2. **Listening:** the app listens on the input monitor while this step shows, and says which input it is. If MIDI is offline, switch it online here; if no input is chosen, choose it here. Then start the transfer: on the FM1, choose **GLOBE → Export** and a bank, connected by USB, since Export sends over USB only. If the FM1 says **Receive Timeout**, start Export again while this step is open. The step says what arrived; send another and it takes that one instead. Notes, controllers, and every other message are ignored, and a dump that is not a DX7 patch or bank, or that arrives damaged, is explained with how to send it again.
3. **Review:** click a received patch to hear it on the FM1, through the edit buffer with the default FM1 effects. For a bank, the app says how many received patches differ from the bank they would replace, and marks each with a dot, so you can see whether replacing it loses anything; it compares the voices alone, since an Export carries no FM1 effects.
4. **Where it goes:** a bank replaces the bank you choose, and a patch the slot you choose, which starts on the slot or bank the dialog was opened from. A warning names what will be replaced. Nothing in your library changes until you press **Replace**, or **Import bank** for an empty bank, and the notification offers **Undo**.

Apart from Official Open's reads, the app sends nothing to the FM1 or the other device, either to start a transfer or while it listens. Received patches carry no FM1 effects, so they come in with the defaults. Receiving needs SysEx access, as sending does. Earlier stock firmware cannot send its stored patches.

**Copy share link** in a slot's **⋮** menu copies a link to the patch, such as
`https://fm1-editor.com/#p=AQAA…`, to paste into a chat, forum, or email. The link opens the site
you copied it from. The link holds the whole
patch: its voice data, its FM1 effects, and its Baud Girl preset settings when it has them, so a
Virtual Analogue or 8-Bit patch shares too. A DX7 patch makes a link of about 220 characters, and
one with Baud Girl settings about 300. The patch is in the part after `#`, which browsers never send
to a server: nothing is uploaded, and the link works for as long as people keep it. Anyone who has
the link can open the patch.

Opening a share link shows the patch in a **Shared patch** dialog, with its name and engine. **Play
on FM1** sends a DX7 patch to the FM1's edit buffer, as clicking a search result does, so you can
hear it without changing your library or the presets stored on the FM1. A Virtual Analogue or 8-Bit
preset cannot be played from the dialog: add it to banks A to D and write it to the FM1 to hear it.
**Add to library…** opens the **Copy to…** dialog, starting on the bank you were looking at, to
choose the slot it replaces; nothing is added until you choose, and the notification offers
**Undo**. The link leaves the address bar once it is read, so reloading the page does not offer the
patch again. A damaged or incomplete link is explained and adds nothing. A link made by a newer
release of the editor asks you to reload, which fetches that release and opens it.

To tidy banks after importing archives, choose **Find duplicate patches…** from the menu in the patch-bank header. It lists the patches in your loaded banks whose voice settings match, grouped together, even when a copy has another name. FM1 effects and FM-1+VA preset settings are not compared, and a group says when its copies' effects or preset settings differ. Virtual Analogue presets are grouped with identical Virtual Analogue presets only, and 8-Bit presets with 8-Bit ones. Choose a patch in the list to go to its bank and play it, as clicking its slot does. The list only reads your library: delete or replace a copy yourself, from its bank.

Each bank's menu also offers **Save bank…**, which keeps a named copy of its 32 patches and their FM1 effects in this browser, and **Load bank…**, which lists your saved banks. From that list you can load one into the bank, edit its name and description, make a copy, download it as a `.syx` file, or delete it. Loading into a bank that already has patches asks first. If a bank is empty, you can load the built-in demo bank instead.

If another tab changes or deletes a saved bank while you are editing or confirming its deletion,
the action stops and explains the conflict. Your typed name and description stay in the form.
Choose **Reload saved banks**, then reopen the bank's details to review its latest version before
trying again. A failed reload keeps the list already shown and offers another try.

### Favourites

Every patch has a heart beside its **⋮** menu. Select it to keep the patch in **Favourites**, the last entry in the bank list on the left; select it again to take the patch out, which the notification can undo. You can also drag a patch by its grip onto **Favourites**. Search results from saved banks and the bundled DX7 banks have hearts too.

A favourite is its own copy of the patch, with its FM1 effects, so it stays when the bank it came from is deleted or imported over. Each one shows the bank it came from under its name, and a number for its place in the list. Hearts go by what a patch plays, as the search does: every slot holding exactly the same voice data, name, FM1 effects, and FM-1+VA preset settings shows a lit heart, and Favourites keeps one copy of it.

Favourites and the patches they came from stay together when you edit either. Saving a patch in the editor also updates its copy in Favourites, and saving a favourite also updates every bank slot that held the same patch before the edit. The notification says when this happens, and one Undo reverses all of it.

Open **Favourites** to play, edit, reorder, copy, or download its patches as in any bank. Importing a file over a favourite is not offered. **Send to FM1** sends Favourites as a 32-patch bank, choosing its destination on the FM1 as for any bank. A list shorter than 32 is sent with **INIT VOICE**, Yamaha's plain starting voice, in the slots after it; from a longer list only the first 32 are sent. The instructions for choosing the destination bank say which before you send, and the message after sending repeats it. Favourites are part of your library, so backups and Undo include them.

### Language and channels

The interface follows the browser language on first use when it is supported. English comes in two spellings: **English (US)** for a browser set to American English, and **English (UK)** for other English. Change it later in **Settings**; the selection is remembered. Settings also provides separate channels for notes/program changes and effects because the FM1 defaults its effects controls to MIDI channel 2.

If you also play the FM1 from a MIDI keyboard, keep the keyboard off the effects channel. The FM1 reads controllers 0 to 23 on that channel as effect controls, so a keyboard sending there changes effects instead: its mod wheel (CC 1) sets the Filter Type, its volume (CC 7) the Reverb Mix, and its expression pedal (CC 11) the Delay Mix.

## The voice editor

The editor is laid out as a rack. On a wide window (1280 pixels or more) the six operators are rows of a table under one set of column headings: ratio, detune, velocity, amp mod, rate scaling, the four envelope rates and levels, and output. Each value sits directly under the same value for the next operator, so you can compare them at a glance. Click a row to open that operator: its full controls grow in beneath its row, which keeps showing its readouts, while the row that was open folds away. On narrower windows the operators are columns instead: five show a compact readout, and the open operator takes a full-width row of its own. Every row or column has its own output slider and mute and solo buttons, so an operator can be trimmed or silenced without opening it.

The open operator's **Ratio** field takes the ratio you want typed in, such as 3.5, so you don't have to work out Coarse and Fine yourself. Press Enter, or leave the field, and Coarse and Fine move to the nearest ratio the FM1 can play; the field then shows that ratio, which may differ slightly from what you typed. In Fixed mode the field is **Frequency (Hz)** and takes hertz, such as 440 or 1.2k. A comma works as the decimal point, Escape puts the current value back, and one Undo reverses the change.

Beside the field, a small scope draws the operator's wave. In Ratio mode a dim dashed wave at 1.00 runs behind it, so a ratio of 3 shows three cycles to its one, and a detuned operator slowly slides against it. Drag the scope sideways to change the ratio one whole step at a time, or hold Shift to change Fine; in Fixed mode a drag moves the frequency, and Shift makes the steps smaller. Each drag is one undo step. The Coarse and Fine knobs set the same values from the keyboard.

The algorithm diagram below the operators shows each operator's frequency under its number: a ratio such as 14.00, or a fixed frequency in Hz. Carriers are drawn in amber and modulators in the accent colour, so you can see which ratios you hear directly and which ones shape the tone.

The open operator has a **⋮** menu beside its number with **Copy operator**, **Copy envelope**, and **Paste**. Copy operator takes all of that operator's settings: frequency, envelope, output level, keyboard scaling, and sensitivities. Copy envelope takes only the four rates and levels of its amplitude envelope, so you can give another operator the same shape without changing its frequency or level. There is one clipboard, so each copy replaces the last, and Paste names what it will paste. Open another operator and choose Paste from its menu to give it those settings. The copy lasts until you close or reload the tab, so you can also paste it into an operator in a different patch. Paste sends the changed settings to the FM1 and is a single undo step. The copy is kept only in memory and never saved to the library.

The editor's back button returns to the patch banks, and so do the browser's Back button and a phone's back gesture, rather than leaving the app. If the patch has unsaved edits, each of them asks first whether to keep editing, discard the changes, or save them. The browser's Forward button opens that patch in the editor again, which also sends it to the FM1, as opening it yourself does.

Click anywhere on the title strip of the operators or effects panel to fold it away, and click again to bring it back. Each panel folds on its own and keeps its title visible, so a long editor can be trimmed to the sections you are working on.

The **Presets** menu lists **Init voice** first, then **Randomise**, then six presets to start from. **Init voice** replaces the voice with Yamaha's DX7 INIT VOICE, a plain sine wave to build a sound from: algorithm 1 with no feedback, operator 1 at full output and the others silent, every operator at ratio 1 with no detune, full-rate envelopes with levels 99, 99, 99 and 0, and a flat pitch envelope. Every FM1 effect is switched off so the sine is heard dry, but each effect keeps its settings for when you switch it back on. The patch name is kept, and the change is a single undo step.

**Randomise** generates a new DX7 voice with the DX Android "Android-1" approach rather than fully random values: carriers stay near the fundamental and loud, envelopes always peak, and keyboard scaling, velocity sensitivity and detune are left neutral. The patch name and FM1 effect settings are kept, and the new voice is a single undo step.

**Compare with saved**, the **Compare** button beside **Save to library**, lets you hear your edits against the saved sound. It becomes available once the patch has unsaved edits. Press it to show the saved version and send it to the FM1. To return to your edits and send them, press it again, close the notice with its **[╳]**, or press `Esc`. The on-screen keyboard stays playable while you compare. While the saved version is showing, the controls, presets, undo, save, and going back are paused, so comparing never changes your edits or their undo history.

The pitch envelope has a presets menu of starting shapes: **Flat**, **Attack blip up**, **Attack drop**, **Scoop**, and **Release fall**. Each one is applied as a single undo step.

Every effect box on the effects panel has a **Preset** menu: **Warm**, **Muffled**, **Telephone**, **Thin**, and **Resonant** for the filter, **Small room**, **Large room**, **Small hall**, **Large hall**, and **Plate** for reverb, **Slapback**, **Quick delay**, **Quick repeats**, and **Echo** for delay, **Subtle chorus**, **Ensemble**, **Chorus wash**, and **Shimmer** for chorus, **Light drive**, **Warm drive**, **Crunch**, and **Fuzz** for distortion, and **Gentle phase**, **Slow sweep**, **Deep phase**, and **Fast swirl** for phaser. Switch the effect on to choose a preset; it sets that effect's controls and leaves the other effects as they are. It sends that effect to the FM1 and is a single undo step.

While the FM1 runs Baud Girl's firmware, FM-1_079 or later, the Distortion box also has **Type**:
Soft Clip, M-VAVE's original, Hard Clip, or Foldback. Baud Girl's firmware keeps it with each
preset, and no MIDI message changes it, so you hear a new type once the patch is written to the FM1
with **Send to FM1** or **Write patches to the FM1…**. Only a patch read from the FM1, or from
Baud Girl's presets file, can keep a type; for any other patch it is shown disabled, and the patch
takes the type of the preset it is written over. On other firmware the choice is hidden, and a line
under Distortion names a type other than Soft Clip that the patch keeps for Baud Girl's firmware.

From FM-1_096, Baud Girl's firmware has a seventh effect, **Bitcrush**, which rounds the sound to
fewer levels and samples it less often. While the FM1 runs it, the effects panel has a Bitcrush box
like the others: its switch, a scope drawing the stepped wave, presets from **Sampler** to
**Crushed**, and sliders for **Bits** from 16 down to 1, **Sample rate** from 300 Hz to 44.1k, and
**Mix**. Like the
Distortion type, it is kept with the patch and heard once the patch is written to the FM1. Only a
patch read from the FM1, or from Baud Girl's presets file, can keep it. On other firmware the box is
hidden, and a line on the panel says when the patch keeps Bitcrush on.

On the same firmware the effects panel lays out its seven boxes in the order the sound passes
through them, first at the top left, each numbered by its place. Drag a box by the grip beside its
number to move it, as you move a patch in a bank, or focus the grip, press Space, use the arrow
keys, and press Space again; each move is one Undo. The order is kept with the patch and heard once
the patch is written to the FM1, as Bitcrush is; only a patch read from the FM1 or Baud Girl's
presets file can keep one. On other firmware a line on the panel says when the patch keeps a changed
order.

From FM-1_096 each preset also chooses what the FM1's four knobs control while it plays. While the
FM1 runs it, a **Real-time control knobs** panel at the top of the editor, which minimises like the others, has a
picture picker for each knob, as the oscillator's waveform has, listing the eight choices of the
patch's engine: Brightness to Cutoff in the voice editor, Cutoff to LFO to cutoff in the Virtual
Analogue editor. Each choice is one Undo and is saved with the patch, so it reaches the FM1 when the
patch is written; only a patch read from the FM1 or Baud Girl's presets file can keep one. A control
a knob can play, such as the Virtual Analogue filter's Cutoff or the voice editor's Feedback and LFO
speed, has a small knob beside its name, lit with the knob's number while one plays it; click it to
assign that control to one of the four knobs.

The LFO and every FM1 effect open with a small animated scope drawn from their current settings. The LFO scrolls its selected wave at a rate set by LFO Speed. The filter shows its response curve, delay its echo taps, chorus its drifting copies, reverb its tail, distortion its clipped wave, and phaser its sweeping notches. A scope dims when its effect is bypassed or when the LFO has no modulation depth. With reduced motion enabled, each scope shows a still frame instead.

## Playing along while you edit

The **Keyboard** button opens the on-screen piano. It floats above the librarian and the editor, and you can drag it by its header, so you can go on editing while it is open.

**Level**, beside the keyboard's title, sets how hard the keys strike: softest at the left, hardest at the right. It starts about three-quarters of the way up. Lower it and raise it while you play to hear how much an operator's **Velocity** sensitivity changes the sound. The setting lasts until you close or reload the tab. It also sets how hard the phrases below play, from their next note: they keep their own accents, played softer or harder in proportion.

The keyboard's header carries a small transport for auditioning a patch without playing it yourself. Choose one of six short phrases, or keep **Arpeggio**, which is chosen when the keyboard opens, then press **Play**. It loops until you press **Stop**, lighting the keys as it goes. The phrases are two bars each and are chosen for what they tell you about a sound rather than for the tune:

- **Pad** holds four-note chords, so you hear the slow attack, the release and anything the effects add to a held sound.
- **Electric piano** comps chords off the beat at changing velocities, which is the quickest way to hear how the patch responds to how hard it is played.
- **Bass** plays short, hard notes low down, for the attack and the low end.
- **Lead** plays a single line that ends on a long held note, giving vibrato and the LFO delay time to arrive.
- **Arpeggio** runs even sixteenths across two octaves, for the attack, the decay and the tuning.
- **Velocity ramp** plays one note eight times, from very soft to very hard.

Each phrase is written for its own tempo, which the **Tempo** slider takes up when you choose it. Moving the slider while a phrase is playing takes effect straight away, carrying on from where the phrase has got to, so it neither restarts nor retriggers notes as you drag. Playing the keys yourself while a phrase loops works normally.

A phrase is sent live over MIDI and is never stored on the FM1: it has nothing to do with the unit's own sequencer. It stops when you close the keyboard, when the MIDI output disconnects or you choose another, and when you change the note channel. Browsers slow down a hidden tab, so a phrase left playing in one skips the notes it would play late rather than sending them all at once. Its notes are kept out of the MIDI log, which records only that a phrase started and stopped.

If a note keeps sounding on the FM1 after you let go of it, press the **MIDI panic** button, the octagon with an exclamation mark next to **Keyboard**. It sends a note-off for every note on the note channel in the header, and stops a phrase that is playing. A notification confirms it was sent.

## Keyboard shortcuts

The **?** guide lists these on its own tab. Each view binds the actions that also appear in its
toolbar. `Ctrl` stands in for `Cmd` on Windows and Linux, and the matching button or field shows the
shortcut in its tooltip for the current platform.

In the patch banks:

| Shortcut                     | Action                                                      |
| ---------------------------- | ----------------------------------------------------------- |
| `/`                          | Jump to the search field                                    |
| `Cmd`/`Ctrl` + `F`           | Jump to the search field, selecting whatever it holds       |
| `Esc`                        | Clear the search                                            |
| `Enter`                      | Play the focused slot, then open the lit slot in the editor |
| `Cmd`/`Ctrl` + `Z`           | Undo the last change to the patch banks                     |
| `Cmd`/`Ctrl` + `Shift` + `Z` | Redo the undone change                                      |

In the voice editor:

| Shortcut                     | Action                                                                  |
| ---------------------------- | ----------------------------------------------------------------------- |
| `Cmd`/`Ctrl` + `Z`           | Undo the last edit                                                      |
| `Cmd`/`Ctrl` + `Shift` + `Z` | Redo the undone edit                                                    |
| `Cmd`/`Ctrl` + `S`           | Save to library                                                         |
| `Esc`                        | Return to the patch banks, prompting first if there are unsaved changes |
| `Esc`                        | Stop comparing with the saved patch and return to your edits            |

These act on the view as a whole and stay out of the way of everything else: they are ignored while
a dialog is open (shortcuts that take a modifier still work while only the floating piano keyboard
is open), `Esc` closes an open menu before the view reacts to it, and a shortcut that takes
a modifier still works while a text field has focus, so `Cmd`/`Ctrl` + `S` saves without leaving the
patch-name field. Undo and redo in the patch banks are the exception: in a text field they undo your
typing instead. Bare keys are left to whatever is being typed into, so `/` and `Esc` behave
normally inside the search field, where `Esc` clears it.

`Enter` gives the keyboard the route the mouse already had through double-click: it plays an unlit
slot as a click would, and opens the slot that is already lit. Each slot's **⋮** menu also
offers **Edit**, **Copy to…**, **Import patch…**, **Download patch**, and **Copy share link**; it opens with `Enter` and moves between its items with the arrow keys.

Individual controls keep their own keyboard behaviour. Rotary controls and envelope points respond
to the arrow keys, `Home`, `End`, `Page Up`, and `Page Down`, and the bank tabs move with the arrow
keys.

The patch grid is a single tab stop. The arrow keys move between slots, following the rows as the
grid reflows, and `Home` and `End` jump to the first and last slot. Moving only changes which slot
has focus: because selecting one plays it on the FM1, that waits for
`Enter`. Each slot's grip handle stays separately reachable for keyboard reordering.

The on-screen piano plays from the computer keyboard while it is open, using the usual two-row
layout: on a QWERTY keyboard `A`, `W`, `S`, `E`, `D`, `F`, `T`, `G`, `Y`, `H`, `U`, `J`, `K` from the
root note upwards, with `Z` and `X` shifting the octave down and up. The keys keep those positions
on other layouts, such as AZERTY or QWERTZ, and the on-screen keys show the letters your keyboard
types. `Esc` closes it. Keys pressed with `Cmd`/`Ctrl`
or `Alt` are left to the browser and the view, so undo and save still work while it is open, and
pressing one releases any note held from the computer keyboard.

## Backing up your library

Your patches, their FM1 effects, and your saved banks exist only in this browser. Clearing site data, or a browser that removes storage, loses them. The FM1 cannot send its banks back, so nothing else holds a copy.

Open the menu in the patch-bank header and choose **Download backup**, under **Backup** at the top, to save everything in one `.json` file: every bank with its title and description, each patch's FM1 effects and FM-1+VA preset settings, your Favourites, every saved bank, and every readable named FX preset. The menu waits for pending FX saves. If FX presets cannot be read, the backup is still made without them and the notification says so. The menu shows when you last made one. If the browser cannot save your work, the warning at the top of the page offers the same download.

A backup file can only be read by this app. To use patches in Dexed, a DX7, or another editor, choose **Download SysEx banks (.zip)** under **Other files** instead: a `.syx` file holds DX7 voice data only, without FM1 effects or saved banks.

To restore, choose **Restore from backup…** and pick the file. The dialog shows what it holds before anything changes. Restoring:

- replaces your banks and their patches, and your Favourites, with the ones in the backup. A backup made before Favourites existed restores an empty Favourites. **Undo** in the notification, or `Cmd`/`Ctrl` + `Z`, puts your previous library back.
- adds the backup's saved banks. A saved bank already in this browser is kept as it is and never overwritten. Undo does not remove saved banks that were added.
- adds named FX presets from a current backup. One already here is kept, and a local preset is never overwritten; a preset in the file that cannot be read is left out and counted. Older backups have no FX section and leave local FX presets untouched. Restoring does not load a preset into the current Effects controls or send MIDI.

A backup made by a newer version of the app cannot be restored until the page is reloaded to update it.

## SysEx compatibility

The DX7 import feature intentionally validates bank files before loading them. Each bank in a file must:

- contain exactly 32 packed DX7 voices
- be exactly 4,104 bytes long
- use the Yamaha DX7 32-voice bulk dump header and terminator
- contain only 7-bit data bytes, as every MIDI data byte must be
- contain a valid Yamaha checksum

Archive collections often join several banks in one `.syx` file. **Import DX7 bank…** and **Add new
bank…** read up to 256 banks from such a file and list each by its first few patch names, so you
choose the one to import; other SysEx messages between them are passed over. A bank that fails
these checks is marked damaged and cannot be chosen, while the rest of the file stays usable. A
file holding one bank is refused when that bank fails, with the reason. Importing into an empty
bank takes a single-bank file at once, and asks which bank only when the file holds several.

Single-voice dumps, which **Import patch…** and **Receive over MIDI…** read, and banks using another SysEx format are not
accepted.

The browser library is the source of truth. Only M-VAVE's V16 sends a stored bank back, through its Export and **Receive from the FM1…** (see [M-VAVE and Baud Girl firmware](#m-vave-and-baud-girl-firmware)), and **Receive from the FM1…** reads Official Open's library banks, on the FM1 from V14 and on the SMK-37's SMK37 OPEN; earlier stock firmware cannot, and Baud Girl's firmware is read with **Read presets from the FM1…**. Download a backup regularly (see [Backing up your library](#backing-up-your-library)).
