import fxPresets from './de-fx-presets'

export default {
  ...fxPresets,
  dialogs: {
    bankTitle: 'Zielbank am FM1 auswählen',
    bankIntro:
      'Wenn der FM1 bereit ist, starte die SysEx-Übertragung und schließe den Import am Gerät ab.',
    bankClose: 'Anweisungen zur Bankauswahl schließen',
    bankStep1: 'Warte, bis die Bankauswahl im Display des FM1 erscheint.',
    bankStep2:
      'Wähle mit Regler 1, 2, 3 oder 4 die Zielbank A, B, C oder D, oder dreh SELECT nach links, um abzubrechen.',
    bankStep3: 'Der FM1 speichert die 32 Sounds, sobald du eine Bank wählst.',
    bankFm1VaStep1:
      'Der FM1 fragt „Replace Bank A?“ und beginnt bei Bank A, egal welche Bank du sendest.',
    bankFm1VaStep2: 'Drehe ALGORITHM, bis die Frage die Zielbank nennt: A, B, C oder D.',
    bankFm1VaStep3:
      'Drehe SELECT auf Replace und drücke SEL, um die 32 Sounds zu speichern, oder brich mit HOME ab. Sie ersetzen auch die Werkspresets dieser Bank dauerhaft.',
    bankFm1VaNote:
      'Läuft auf deinem FM1 die Firmware von Baud Girl, fragt er stattdessen „Replace Bank A?“ und beginnt bei Bank A. Drehe ALGORITHM auf die Zielbank, dann SELECT auf Replace, und drücke SEL.',
    bankOfficialOpenTitle:
      'Die Open-Firmware von M-VAVE ignoriert DX7-Bänke, deshalb wird keine gesendet',
    bankSmk37Title:
      'Das SMK-37 würde eine Bank über seine Presets speichern, deshalb wird keine gesendet',
    bankFmLabTitle: 'Wähle vor dem Senden die User-Bank am FM1',
    bankFmLabStep1:
      'Drehe am FM1 PRESETS auf einen Sound in der User-Bank, die ersetzt werden soll, U1 bis U8.',
    bankFmLabStep2:
      'Sende die Bank. Sie ersetzt alle 32 Sounds dieser Bank oder, von einem Werkssound aus, der User-Bank, in die du zuletzt gespeichert hast.',
    bankFmLabStep3: 'FM Lab speichert die 32 Sounds sofort und zeigt RECEIVED.',
    bankDx747Title: 'DX747 nimmt keine Bank über MIDI an, deshalb wird keine gesendet',
    bankFeluccaNote:
      'Felucca ignoriert DX7-Bänke, das Senden dieser Bank ändert ihre Presets also nicht.',
    bankFeluccaOrSloopNote:
      'Felucca und SLOOP ignorieren DX7-Bänke, das Senden dieser Bank ändert die Presets des FM1 also nicht.',
    bankFm1VaImage:
      'FM1-Display mit der Firmware von Baud Girl, das „Replace Bank A?“ fragt, mit Cancel und Replace',
    bankImage:
      'FM1-Display mit der M-VAVE-Firmware, das „32 Voice Save To …“ über den Bänken A, B, C und D zeigt',
    midiTitle: 'MIDI verbinden, um diese Bank zu senden',
    midiIntro:
      'Der FM1 muss als MIDI-Ausgang verbunden sein, bevor eine Bank gesendet werden kann.',
    midiClose: 'MIDI-Verbindungshinweis schließen',
    midiSteps:
      'Schalte MIDI hier online und erlaube den MIDI-Zugriff, wenn der Browser danach fragt.',
    midiChooseOutput: 'MIDI ist online. Wähle den FM1 als Ausgang.',
    midiReady: 'MIDI ist online. Prüfe, dass der Ausgang der FM1 ist, und sende dann.',
    midiConnect: 'MIDI online schalten',
    midiIdentifying: 'Warte, bis der FM1 meldet, welche Firmware er nutzt',
    restoreTitle: 'Auf die Werks-Sounds zurücksetzen?',
    restoreIntro:
      'Dadurch werden alle vier Bänke ersetzt. Das Zurücksetzen kann sofort rückgängig gemacht werden.',
    restoreClose: 'Zurücksetzen schließen',
    restoreDetails:
      'Bank A, B, C und D werden auf die FM-1-Bänke 1, 2, 3 bzw. 4 zurückgesetzt, die Sounds, mit denen der FM1 ausgeliefert wird.',
    restoreAction: 'Vier Bänke zurücksetzen',
    sourcesTitle: 'DX7-Sound-Bänke finden',
    sourcesIntro:
      'Lade eine DX7-SysEx-Bank mit 32 Voices (.syx) herunter, kehre zurück und wähle „DX7-Bank importieren…“.',
    sourceDescriptions: {
      yamahaBlackBoxes: 'DX7-Werkscartridges und SysEx-Bänke.',
      bobbyBlues: 'Langjährige Sammlung von DX7-Sounds und -Bänken.',
      soundarchive: 'Kuratierte SysEx-Bänke für DX7, TX816 und TX802.',
      fm1FactoryPresets:
        'Die ursprünglichen Vorlagen des FM-1, aus dem Wiederherstellungstool von M-VAVE gewonnen. Auch im Bankkatalog.',
    },
    sourcesClose: 'Bankquellen schließen',
    sourcesSubmit: 'Du hast selbst eine DX7-Bank programmiert?',
    sourcesSubmitLink: 'Biete sie für den Bankkatalog an',
  },
  controlHelp: {
    algorithm:
      'Legt fest, wie die sechs Operatoren verbunden sind. Die unteren Operatoren sind Carrier, die du direkt hörst; die darüber verändern den Klang der Operatoren darunter.',
    feedback:
      'Führt einen Teil eines Operators in sich selbst zurück. Hohe Werte fügen hellere, rauere Obertöne hinzu und können rauschen.',
    pitchEnvelope:
      'Verändert die Tonhöhe über die Dauer jeder Note. Die vier Raten bestimmen, wie schnell jede Stufe erreicht wird; die vier Pegel legen die Tonhöhe jeder Stufe fest.',
    pitchEnvelopePresets:
      'Ersetzt alle acht Raten und Pegel durch eine Ausgangsform. „Flach“ entfernt jede Tonhöhenbewegung; die anderen fügen einen kurzen Blip, einen fallenden Anschlag, ein ansteigendes Anschleifen oder ein Absinken beim Loslassen hinzu. Rückgängig stellt die vorherige Hüllkurve wieder her.',
    effectPresets:
      'Stellt die Regler dieses Effekts auf einen Ausgangspunkt ein. Schalte den Effekt ein, um eines auszuwählen. Andere Effekte bleiben unverändert, und Rückgängig stellt die vorherigen Einstellungen wieder her.',
    oscillatorSync:
      'Startet jeden Operator bei jeder Note an derselben Stelle der Wellenform neu. Ein sorgt für einen gleichmäßigeren Anschlag; Aus kann organischer klingen.',
    lfoSync:
      'Startet den LFO bei jeder neuen Note neu. Ein wiederholt die Modulation gleichmäßig; bei Aus steigt jede Note in den durchlaufenden LFO ein.',
    lfoWave:
      'Wählt die wiederholte Form für Vibrato und Tremolo. Sinus ist weich, Rechteck springt zwischen zwei Werten, und Sample & Hold ist zufällig.',
    lfoSpeed:
      'Legt fest, wie schnell der LFO schwingt. Erhöhe den Wert für schnelleres Vibrato oder Tremolo.',
    lfoDelay:
      'Verzögert den LFO nach dem Notenbeginn, sodass Vibrato oder Tremolo einblendet, statt sofort einzusetzen.',
    pitchModDepth:
      'Legt die maximale Tonhöhenbewegung des LFO fest. Die Tonhöhenmod.-Empfindlichkeit jedes Sounds bestimmt, wie viel davon zu hören ist.',
    ampModDepth:
      'Legt die maximale Lautstärkebewegung des LFO fest. Die Amplitudenmod.-Empfindlichkeit jedes Operators bestimmt, wie stark er reagiert.',
    pitchModSensitivity:
      'Bestimmt, wie stark der ganze Sound auf die Tonhöhenmodulation des LFO reagiert. Höhere Werte ergeben breiteres Vibrato.',
    transpose:
      'Verschiebt den ganzen Sound in Halbtönen nach oben oder unten, ohne die gespielten Tasten zu ändern.',
    operator:
      'Ein Operator ist ein Oszillator mit eigener Hüllkurve. Carrier erzeugen den hörbaren Klang; Modulatoren formen einen anderen Operator um und erzeugen so Obertöne.',
    outputLevel:
      'Legt die Stärke dieses Operators fest. Bei einem Carrier ändert er vor allem die Lautstärke, bei einem Modulator Helligkeit und Obertonreichtum.',
    amplitudeEnvelope:
      'Formt diesen Operator über die Zeit. Ziehe nach links oder rechts, um zu ändern, wie schnell eine Stufe erreicht wird, und nach oben oder unten für ihren Pegel. Bei Modulatoren formt sie die Helligkeit statt der Lautstärke.',
    oscillatorMode:
      'Ratio folgt der Tastatur und eignet sich für gestimmte Obertöne. Fest nutzt eine konstante Frequenz, nützlich für metallische, rauschige oder perkussive Klänge.',
    coarse:
      'Legt im Ratio-Modus das Hauptfrequenzverhältnis fest, im Fest-Modus den groben Frequenzbereich. Ganzzahlige Verhältnisse klingen meist harmonisch.',
    fine: 'Stimmt die Operatorfrequenz zwischen den Grob-Stufen fein. Kleine Änderungen können neue Obertöne oder Schwebungen erzeugen.',
    ratioEntry:
      'Gib das gewünschte Verhältnis ein, etwa 3,5. Grob und Fein springen auf das nächste Verhältnis, das der FM1 spielen kann, und das Feld zeigt es an.',
    fixedFrequencyEntry:
      'Gib die gewünschte Frequenz in Hertz ein, etwa 440 oder 1,2k. Grob und Fein springen auf die nächste Frequenz, die der FM1 spielen kann, und das Feld zeigt sie an.',
    detune:
      'Verstimmt diesen Operator leicht gegenüber der exakten Stimmung. Wenig davon macht den Klang dicker; größere Abweichungen erzeugen Schwebungen oder Dissonanz.',
    breakpoint:
      'Wählt die Taste, an der sich linke und rechte Pegelskalierung treffen. Die Skalierung ändert den Pegel dieses Operators über die Tastatur.',
    leftDepth:
      'Legt fest, wie stark sich der Pegel dieses Operators bei Noten unterhalb des Trennpunkts ändert.',
    rightDepth:
      'Legt fest, wie stark sich der Pegel dieses Operators bei Noten oberhalb des Trennpunkts ändert.',
    curve:
      'Wählt Richtung und Form der Pegeländerung vom Trennpunkt weg. Linear ändert gleichmäßig; exponentiell ändert zu einem Ende hin stärker.',
    rateScaling:
      'Lässt die Hüllkurve dieses Operators bei höheren Noten schneller ablaufen, ähnlich dem kürzeren Abklingen vieler akustischer Instrumente.',
    velocity:
      'Legt fest, wie stark die Anschlagstärke den Pegel dieses Operators ändert. Bei Carriern wirkt sie auf die Lautstärke, bei Modulatoren auf die Helligkeit.',
    ampModSensitivity:
      'Legt fest, wie stark dieser Operator auf die Amplitudenmodulation des LFO reagiert. Bei einem Carrier entsteht Tremolo, bei einem Modulator wird der Klang belebt.',
  },
  effectHelp: {
    Filter:
      'Entfernt Teile des Frequenzspektrums. Damit machst du den fertigen FM-Klang dunkler, dünner oder formst ihn um.',
    Reverb: 'Fügt simulierte Raumreflexionen hinzu und gibt dem Klang Räumlichkeit und Tiefe.',
    Delay:
      'Wiederholt den Klang nach kurzer Zeit. Die feedbackähnliche Abklingzeit bestimmt, wie lange die Echos anhalten.',
    Distortion:
      'Fügt Sättigung und zusätzliche Obertöne hinzu. Leise Klänge werden dichter, aggressive noch intensiver.',
    Chorus: 'Fügt leicht verschobene Kopien des Klangs hinzu, für Breite und Bewegung.',
    Phaser:
      'Lässt eine Reihe von Kerben durch den Klang wandern und erzeugt einen hohlen, bewegten Charakter.',
    Bitcrush:
      'Rundet den Klang auf weniger Stufen und tastet ihn seltener ab, für einen körnigen Lo-Fi-Charakter. Nur die Firmware von Baud Girl ab FM-1_096 spielt ihn. Keine MIDI-Nachricht stellt ihn ein, daher hörst du ihn erst, wenn der Sound mit „An FM1 senden“ oder „Sounds auf den FM1 schreiben“ auf den FM1 geschrieben ist.',
  },
  effectParameterHelp: {
    'Filter Type':
      'Wählt, was das Filter durchlässt: Tiefpass behält die Tiefen, Hochpass die Höhen und Bandpass einen mittleren Bereich.',
    'Filter Cutoff':
      'Legt die Frequenz fest, ab der das Filter wirkt, von etwa 100 Hz bei 0 bis 20 kHz bei 107. Die hörbare Richtung hängt vom gewählten Filtertyp ab.',
    'Filter Resonance':
      'Betont Frequenzen um die Grenzfrequenz. Höhere Werte klingen schärfer und ausgeprägter.',
    'Reverb Space': 'Wählt den Charakter des simulierten Raums: Raum, Halle oder helle Platte.',
    'Reverb Decay': 'Legt fest, wie lange die Hallfahne anhält.',
    'Reverb Mix': 'Mischt trockenes Signal und Hall. Bei 0 % hörst du nur den Originalklang.',
    'Delay Decay':
      'Legt fest, wie viel von jedem Echo in das Delay zurückgeführt wird. Höhere Werte ergeben mehr Wiederholungen, bevor sie ausklingen.',
    'Delay Rate':
      'Legt die Zeit zwischen den Echos fest. Höhere Werte rücken sie näher zusammen, von etwa 0,8 Sekunden bei 0 bis 0,1 Sekunden bei 100.',
    'Delay Mix': 'Mischt trockenes Signal und Echos. Bei 0 % hörst du nur den Originalklang.',
    'Distortion Gain':
      'Bestimmt, wie stark das Signal die Verzerrung antreibt. Höhere Werte fügen mehr Sättigung und Obertöne hinzu.',
    'Distortion Tone': 'Passt die Helligkeit des verzerrten Klangs an.',
    'Distortion Level':
      'Legt die Ausgangslautstärke nach der Verzerrung fest, nützlich zum Angleichen an die Lautstärke ohne Effekt.',
    'Distortion Type':
      'Legt fest, wie die Verzerrung auf der Firmware von Baud Girl klingt. Weiches Clipping, das Original von M-VAVE, rundet die Spitzen ab; hartes Clipping schneidet sie flach ab und klingt rauer; Foldback faltet sie zurück und klingt heller und metallischer. Keine MIDI-Nachricht stellt sie ein, daher hörst du sie erst, wenn der Sound mit „An FM1 senden“ oder „Sounds auf den FM1 schreiben“ auf den FM1 geschrieben ist.',
    'Chorus Frequency':
      'Legt fest, wie schnell die Chorus-Bewegung schwingt, von etwa 0,1 bis 1 Hz.',
    'Chorus Depth':
      'Legt fest, wie weit die Tonhöhenbewegung des Chorus reicht. Höhere Werte klingen breiter und deutlicher.',
    'Chorus Mix': 'Mischt trockenes Signal und Chorus-Signal.',
    'Phaser Frequency': 'Legt fest, wie schnell der Phaser-Sweep schwingt, von etwa 0,5 bis 6 Hz.',
    'Phaser Depth': 'Legt Umfang und Intensität des Phaser-Sweeps fest.',
    'Phaser Mix': 'Mischt trockenes Signal und Phaser-Signal.',
    'Bitcrush Bits':
      'Legt fest, auf wie viele Stufen die Welle gerundet wird, von 16, das sauber klingt, bis 1. Ein leiser Sound kann bei den niedrigsten Werten verstummen.',
    'Bitcrush Sample Rate':
      'Legt fest, wie oft der Klang abgetastet wird, von 300 Hz bis 44,1 kHz. Niedrige Raten fügen raue, metallische Obertöne hinzu.',
    'Bitcrush Mix':
      'Mischt den sauberen Klang mit dem zerkleinerten. Bei 0 % hörst du nur den ursprünglichen Klang.',
  },
  distortionType: {
    softClip: 'Weiches Clipping',
    hardClip: 'Hartes Clipping',
    foldback: 'Foldback',
    unknown: 'Unbekannt ({{value, number}})',
    noRecord:
      'Dieser Sound stammt nicht vom FM1 und übernimmt daher den Typ des Presets, über das er geschrieben wird.',
    otherFirmware:
      'Für die Firmware von Baud Girl gespeichert: {{type}}. Dieser FM1 spielt stattdessen seine eigene Verzerrung.',
  },
  bitcrush: {
    hertz: '{{value}}Hz',
    kilohertz: '{{value}}k',
    noRecord:
      'Dieser Sound stammt nicht vom FM1 und übernimmt daher den Bitcrush des Presets, über das er geschrieben wird.',
    otherFirmware:
      'Für die Firmware von Baud Girl ab FM-1_096 gespeichert: Bitcrush ist an. Dieser FM1 spielt ihn nicht.',
  },
  effectOrder: {
    menu: 'Aktionen für {{effect}}',
    dragTitle:
      'Ziehen, um zu ändern, an welcher Stelle der Klang diesen Effekt durchläuft, der erste oben links. Mit der Tastatur Leertaste drücken, dann die Pfeiltasten. Die neue Reihenfolge hörst du, sobald der Sound auf den FM1 geschrieben ist.',
    noRecord:
      'Dieser Sound stammt nicht vom FM1 und übernimmt daher die Reihenfolge des Presets, über das er geschrieben wird.',
    otherFirmware:
      'Für die Firmware von Baud Girl gespeichert: eine geänderte Effektreihenfolge. Dieser FM1 spielt die Effekte in seiner eigenen Reihenfolge.',
  },
  knobChoices: {
    title: 'Echtzeit-Regler',
    knob: 'Regler {{number}}',
    assign: '{{parameter}} einem Regler zuweisen',
    assignHeading: '{{parameter}} zuweisen an',
    assigned: 'Bereits zugewiesen',
    replaces: 'Ersetzt {{choice}}',
    help: 'Legt fest, was jeder der vier Regler des FM1 bei diesem Sound steuert, aus den acht Einstellungen seiner Klangerzeugung. Die Wahl wird mit dem Sound gespeichert und erreicht den FM1, wenn du ihn mit „An FM1 senden“ oder „Sounds auf den FM1 schreiben“ überträgst.',
    noRecord:
      'Dieser Sound stammt nicht vom FM1 und übernimmt daher die Regler des Presets, über das er geschrieben wird.',
    fm: {
      brightness: 'Helligkeit',
      feedback: 'Feedback',
      attack: 'Attack',
      decay: 'Decay',
      release: 'Release',
      vibrato: 'Vibrato',
      lfoSpeed: 'LFO-Geschwindigkeit',
      cutoff: 'Grenzfrequenz',
    },
    virtualAnalog: {
      cutoff: 'Grenzfrequenz',
      resonance: 'Resonanz',
      filterEnvelope: 'Filterhüllkurve',
      filterDecay: 'Filter-Decay',
      shape: 'Form',
      super: 'Super',
      detune: 'Verstimmung',
      lfoToCutoff: 'LFO auf Grenzfrequenz',
    },
    eightBit: {
      drumDecay: 'Drum-Decay',
      bassArpeggio: 'Bass-Arpeggio',
      leadArpeggio: 'Lead-Arpeggio',
      leadDecay: 'Lead-Decay',
      leadArpSpeed: 'Lead-Arp-Tempo',
      leadVibrato: 'Lead-Vibrato',
      leadRelease: 'Lead-Release',
      bassDecay: 'Bass-Decay',
    },
  },
  eightBit: {
    help: {
      drumPreset:
        'Eine Drum aus dem eigenen Kit des FM1 als Ausgangspunkt für diese. Ihr Pegel bleibt, wie er ist.',
      partPreset:
        'Ein Klang als Ausgangspunkt für diesen Part: Welle, Duty-Sequenz und Notenverlauf. Arpeggio, Oktave, Pegel und Monophon bleiben, wie sie sind.',
      key: 'Setzt beide Parts in eine Tonart, sodass jede Taste den Akkord spielt, der in der Skala auf ihr liegt. Bei Off spielt jeder Part stattdessen sein Arpeggio. Die erste Tonart eines Sounds leitet Akkord und Pattern jedes Parts aus seinem Arpeggio ab, wie der FM1 es tut.',
      accidentals:
        'Was die fünf Tasten außerhalb der Skala spielen. Borrowed macht jede zum Grundton eines Akkords von außerhalb der Skala, Leading zur Terz eines Durakkords, der zur nächsthöheren Taste führt.',
      voicing:
        'From Key beginnt jeden Akkord auf der gedrückten Taste. Close hält die Töne jedes Akkords innerhalb einer Oktave über dem Grundton, sodass sich zwischen Akkorden weniger Töne bewegen.',
      leadFollows:
        'Bei Bass nimmt der Lead seinen Akkord von der zuletzt gespielten Bass-Taste, sodass eine Hand die Akkordfolge unter der anderen spielt.',
      arpSync:
        'Key startet jedes Arpeggio, sobald seine Taste gedrückt wird. Beat legt alle Arpeggio-Schritte auf ein gemeinsames Raster im Tempo oder auf die Schritte eines laufenden Patterns.',
      tone: 'Raw ist die schlichte emulierte Welle. Smooth glättet jede Flanke und schickt den Klang durch die Ausgangsfilter der Konsole.',
      tuning:
        'Exact spielt jede Note sauber gestimmt. Chip nutzt nur die Tonhöhen, die die Konsole erzeugen konnte, was oben auf der Tastatur hörbar abweicht.',
      drums: 'Zwölf Drums auf den Tasten F0 bis E1. Wähle eine aus, um sie zu bearbeiten.',
      drumDecay:
        'Macht alle Drums gemeinsam länger oder kürzer und behält ihre Unterschiede bei. Bei 50 klingt jede so lange wie ihr eigenes Decay.',
      choke:
        'Eine Drum in Gruppe A, B oder C stoppt jede noch klingende Drum ihrer Gruppe, so wie eine geschlossene Hi-Hat eine offene abschneidet.',
      snap: 'Ein Rauschstoß unter dem Ton, der einen Schlag wie eine Snare klingen lässt.',
      sweep:
        'Wie weit die Tonhöhe fällt oder steigt, während die Note klingt. Bei 0 bleibt sie stehen.',
      dutySequence:
        'Verändert die Breite einer Pulswelle, während die Note klingt, für Bewegung auf einem Kanal. Sie wirkt nur auf die vier Pulse-Wellen.',
      arpeggio:
        'Der Akkord, den eine Taste Ton für Ton spielt, solange der Sound keine Tonart hat. User spielt die Schritte unter Eigenes Arpeggio.',
      chord:
        'Welche Töne der Skala jede Taste spielt. Bei Pattern User wird er nicht gespielt, denn dort wählen die Schritte die Töne.',
      pattern:
        'Die Reihenfolge, in der die Akkordtöne erklingen, gezählt vom tiefsten Ton. Off spielt nur die Taste.',
      noteEngine:
        'Auto-Arp spielt den Akkord des Parts Ton für Ton. Auto-Chord spielt seine Töne zusammen, bis zu vier.',
      userArpeggio:
        'Acht Schritte in Halbtönen von der gedrückten Taste, −12 bis +18. Ein Schritt über +18 zeigt End und springt zurück zum ersten Schritt.',
      glide: 'Wie lange die Tonhöhe zur nächsten Note gleitet. Glide braucht Monophon.',
    },
    drumPresets: {
      kick: 'Kick',
      snare: 'Snare',
      noiseSnare: 'Rausch-Snare',
      rim: 'Rimshot',
      closedHat: 'Geschlossene Hi-Hat',
      openHat: 'Offene Hi-Hat',
      metalHat: 'Metall-Hi-Hat',
      crash: 'Crash',
      lowTom: 'Tiefes Tom',
      midTom: 'Mittleres Tom',
      highTom: 'Hohes Tom',
      blip: 'Blip',
    },
    partPresets: {
      triangle: 'Dreieck-Bass',
      pulse: 'Puls-Lead',
      square: 'Rechteck',
      pluck: 'Pluck',
      wobble: 'Wobble',
      sweep: 'Sweep',
      gbBass: 'GB-Bass',
      organ: 'Orgel',
      bell: 'Glocke',
      pad: 'Weiche Fläche',
    },
    starters: {
      console: {
        name: 'Konsole',
        description:
          'Das eigene Kit des FM1, ein Dreieck-Bass und ein Puls-Lead, durch die Filter der Konsole.',
      },
      rawChip: {
        name: 'Roher Chip',
        description:
          'Das Kit mit Rechteck-Bass und einem schwebenden Lead, roh und gestimmt wie der Chip.',
      },
      gameBoy: {
        name: 'Game Boy',
        description: 'Das Kit mit der Bass- und der Glockenwelle des Game Boy.',
      },
      arpLead: {
        name: 'Arpeggio-Lead',
        description:
          'Ein gezupfter Bass unter einem Rechteck-Lead, der ein schnelles Dur-Arpeggio spielt, solange der Sound keine Tonart hat.',
      },
    },
    key: 'Tonart',
    partSetting: '{{part}} {{setting}}',
    keySettings: 'Einstellungen zur Tonart',
    scale: 'Skala',
    accidentals: 'Vorzeichen',
    voicing: 'Voicing',
    leadFollows: 'Lead folgt',
    arpSync: 'Arp-Sync',
    tone: 'Klangfarbe',
    tuning: 'Stimmung',
    drums: 'Drums',
    drumsLevel: 'Drums-Pegel',
    drumDecay: 'Drum-Decay',
    drum: 'Drum',
    drumHeading: 'Drum {{drum}}',
    wave: 'Welle',
    choke: 'Choke',
    pitch: 'Tonhöhe',
    sweep: 'Sweep',
    decay: 'Decay',
    level: 'Pegel',
    snap: 'Snap',
    bass: 'Bass',
    lead: 'Lead',
    dutySequence: 'Duty-Sequenz',
    dutySequenceUnheard:
      'Eine Duty-Sequenz verändert nur die vier Pulse-Wellen, darum hörst du sie bei diesem Part nicht.',
    arpeggio: 'Arpeggio',
    chord: 'Akkord',
    pattern: 'Pattern',
    arpSpeed: 'Arp-Tempo',
    noteEngine: 'Note Engine',
    userArpeggio: 'Eigenes Arpeggio',
    step: 'Schritt {{step}}',
    vibrato: 'Vibrato',
    glide: 'Glide',
    octave: 'Oktave',
    mono: 'Monophon',
    initPatch: 'Initialisieren',
    initPatchHelp: 'Das leere 8-Bit-Preset des FM1. Effekte aus.',
    live: 'Hüllkurve, LFO und Effekte erklingen sofort. Alles andere hörst du, sobald der Sound auf den FM1 geschrieben ist.',
    liveVoice:
      'Die meisten Einstellungen erklingen sofort. Wave, Duty-Sequenz und Arpeggio jedes Parts sowie die Tonart hörst du, sobald der Sound auf den FM1 geschrieben ist.',
    noFirmware:
      'Live-Wiedergabe braucht die Firmware von Baud Girl ab FM-1_096 und eingeschaltetes MIDI. Bis dahin hörst du Änderungen, sobald der Sound auf den FM1 geschrieben ist.',
  },
  virtualAnalog: {
    help: {
      waveform:
        'Die Grundwelle des Oszillators. Sinus klingt weich, Sägezahn hell und schnarrend, Dreieck liegt dazwischen, und Rechteck klingt hohl, aber härter als Sinus.',
      super:
        'Fügt sechs weitere Kopien der Welle um die gewählte hinzu. Dreh auch Verstimmung auf, um sie zu einem dichten Supersaw-Klang aufzufächern.',
      detune:
        'Wie weit die von Super hinzugefügten Kopien in der Tonhöhe auseinanderliegen. Solange Super auf 0 steht, bewirkt es nichts.',
      drift:
        'Verstimmt jede Note leicht, wie es alte Oszillatoren tun. In der oberen Hälfte wird es absichtlich unstet.',
      sub: 'Fügt eine Rechteckwelle eine Oktave unter jeder Note hinzu, für mehr Fundament.',
      noise: 'Mischt Rauschen unter die Welle.',
      pwm: 'Bewegt die Pulsbreite der Rechteckwelle, sodass sich der Klang von selbst verändert. Wirkt nur bei der Wellenform Rechteck.',
      filterType:
        'Welchen Teil des Klangs der Filter entfernt. Tiefpass nimmt die Höhen weg, sanft mit 12 dB oder steil mit 24 dB; Bandpass behält ein Band um die Grenzfrequenz; Hochpass nimmt die Tiefen weg.',
      cutoff:
        'Die Frequenz, ab der der Filter arbeitet. Senke sie, um den Klang dunkler zu machen.',
      resonance: 'Hebt den Klang genau an der Grenzfrequenz an, bis der Filter pfeift.',
      filterEnvelope:
        'Wie weit die eigene Hüllkurve des Filters die Grenzfrequenz bei jeder Note bewegt.',
      filterDecay:
        'Wie lange die Bewegung der Filterhüllkurve dauert. Kurz und mit viel Hüllkurvenanteil ergibt einen Zupfklang.',
      filterShape: 'Wie die Bewegung der Filterhüllkurve aussieht, vom Anstieg bis zum Abfall.',
      filterVelocity:
        'Wie weit kräftigeres Spielen die Grenzfrequenz anhebt. Die Lautstärke bleibt dabei gleich.',
      keyTracking:
        'Wie weit die Grenzfrequenz den Noten folgt, die du höher auf der Tastatur spielst. Solange sie an ist, skizziert die Grafik den Filter für die drei leuchtenden Tasten, die äußeren beiden als gestrichelte Kurven in ihren Farben.',
      lfoToCutoff: 'Wie weit der LFO die Grenzfrequenz bewegt.',
      level: 'Wie laut dieser Sound neben den anderen ist, etwa 0,74 dB pro Schritt.',
      velocityToLevel:
        'Wie viel lauter eine Note wird, wenn du kräftiger spielst. Bei 0 sind alle Noten gleich laut.',
      mono: 'Spielt eine Note auf einmal. Eine neue Taste übernimmt von der gehaltenen ohne neuen Anschlag.',
      envelope:
        'Ein Attack, Decay, Sustain und Release für den ganzen Sound, solange sie eingeschaltet ist. Zieh ihre Punkte oder schiebe ihre Fader. Release blendet eine Note über 0,1 Sekunden bei 0 bis 2 Sekunden bei 100 aus. Erhöhe Sustain beim Einschalten, denn bei 0 ist eine gehaltene Note kurz.',
    },
    oscillator: 'Oszillator',
    waveform: 'Wellenform',
    waveforms: {
      sine: 'Sinus',
      saw: 'Sägezahn',
      triangle: 'Dreieck',
      square: 'Rechteck',
    },
    super: 'Super',
    detune: 'Verstimmung',
    drift: 'Drift',
    sub: 'Sub',
    noise: 'Rauschen',
    pwm: 'PWM',
    filter: 'Filter',
    filterType: 'Filtertyp',
    filterTypes: {
      lowPass12: 'Tiefpass 12 dB',
      lowPass24: 'Tiefpass 24 dB',
      bandPass: 'Bandpass',
      highPass: 'Hochpass',
    },
    cutoff: 'Grenzfrequenz',
    resonance: 'Resonanz',
    filterEnvelope: 'Hüllkurvenanteil',
    filterDecay: 'Hüllkurven-Decay',
    filterShape: 'Hüllkurvenform',
    filterVelocity: 'Anschlag',
    keyTracking: 'Tastaturverfolgung',
    keyTrackingNote: 'C{{octave}}',
    lfoToCutoff: 'LFO auf Grenzfrequenz',
    level: 'Pegel',
    velocityToLevel: 'Anschlag auf Pegel',
    mono: 'Monophon',
    lfo: 'LFO',
    envelope: 'Hüllkurve',
    attack: 'Attack',
    decay: 'Decay',
    sustain: 'Sustain',
    release: 'Release',
    noProgram:
      'Dieser Sound liegt nicht in den Bänken A–D. Änderungen hörst du, sobald er auf den FM1 geschrieben ist.',
    noFirmware:
      'Live-Wiedergabe braucht die Firmware von Baud Girl ab FM-1_086 und eingeschaltetes MIDI. Bis dahin hörst du Änderungen, sobald der Sound auf den FM1 geschrieben ist.',
    otherEngine:
      'Preset {{preset}} des FM1 ist kein Virtual-Analog-Preset, daher werden Änderungen nicht gesendet. Du hörst sie, sobald der Sound auf den FM1 geschrieben ist.',
    readFailed:
      'Der FM1 hat nicht auf Preset {{preset}} geantwortet, daher werden Änderungen nicht gesendet. Du hörst sie, sobald der Sound auf den FM1 geschrieben ist.',
    presets: 'Klang-Vorlagen',
    initPatch: 'Initialisieren',
    initPatchHelp: 'Einfache Sägezahnwelle, Filter offen. Effekte aus.',
    randomiseHelp: 'Neuer Klang. Name, Pegel und Effekte bleiben.',
    presetOptions: {
      'super-saw': {
        name: 'Super-Sägezahn',
        description: 'Verstimmte Sägezähne, Chorus und Hall.',
      },
      'mono-bass': {
        name: 'Mono-Bass',
        description: 'Rechteck und Sub, immer nur eine Note.',
      },
      'filter-pluck': {
        name: 'Filter-Zupfer',
        description: 'Kurzer Filter-Sweep, Echo und kleiner Raum.',
      },
      'warm-pad': {
        name: 'Warme Fläche',
        description: 'Langsamer Anschlag, sanfte Drift und Hall.',
      },
      'pulse-strings': {
        name: 'Puls-Streicher',
        description: 'Bewegte Rechteckwelle, Chorus und Hall.',
      },
      'vibrato-lead': {
        name: 'Vibrato-Lead',
        description: 'Immer nur eine Note, spätes Vibrato und Echo.',
      },
    },
  },
  ui: {
    drag: {
      cancelled: 'Das Verschieben von {{name}} wurde abgebrochen.',
      dropped: '{{name}} wurde auf {{target}} abgelegt.',
      droppedInPlace: '{{name}} wurde an der alten Stelle abgelegt.',
      instructions:
        'Um ein Element zu verschieben, fokussiere seinen Griff und drücke Leertaste oder Eingabetaste. Verschiebe es mit den Pfeiltasten und lege es mit Leertaste oder Eingabetaste ab. Mit Escape brichst du ab.',
      over: '{{name}} befindet sich über {{target}}.',
      pickedUp: '{{name}} wurde aufgenommen.',
      roleDescription: 'sortierbares Element',
      slotInstructions:
        'Um einen Sound zu verschieben, fokussiere seinen Griff und drücke Leertaste oder Eingabetaste. Verschiebe ihn mit den Pfeiltasten und lege ihn mit Leertaste oder Eingabetaste ab. Mit Escape brichst du ab. Auf den Reiter einer Bank gezogen, wird der Sound stattdessen in diese Bank kopiert; „Kopieren nach…“ in seinem Menü tut dasselbe per Tastatur.',
    },
    auditionGroup: 'Operator {{number}} vorhören',
    mute: 'Stumm',
    unmute: 'Ton an',
    solo: 'Solo',
    unsolo: 'Solo aus',
    auditionAction: 'Operator {{number}} zum Vorhören {{action}}',
    auditionTemporary: 'Operator {{number}} vorübergehend {{action}}',
    auditionConnect: 'Operator {{number}} {{action}}; MIDI verbinden, um Änderungen zu hören',
    operatorOutput: 'Ausgangspegel von Operator {{number}}',
    oscillator: 'Oszillator',
    mode: 'Mode',
    coarse: 'Grob',
    fine: 'Fein',
    detune: 'Verstimmung',
    ratioEntry: 'Ratio',
    fixedFrequencyEntry: 'Frequenz (Hz)',
    ratioEntryInvalid: 'Gib das Verhältnis als Zahl ein, etwa 3,5.',
    fixedFrequencyEntryInvalid: 'Gib die Frequenz in Hertz ein, etwa 440.',
    ratioScopeHint:
      'Zur Seite ziehen, um das Verhältnis zu ändern. Halte Umschalt, um Fein zu ändern.',
    frequencyScopeHint:
      'Zur Seite ziehen, um die Frequenz zu ändern. Halte Umschalt für kleinere Schritte.',
    keyboardScaling: 'Tastaturskalierung',
    breakpoint: 'Trennpunkt',
    left: 'Links',
    right: 'Rechts',
    leftDepth: 'Linke Tiefe',
    rightDepth: 'Rechte Tiefe',
    rateScaling: 'Ratenskalierung',
    leftCurve: 'Linke Kurve',
    rightCurve: 'Rechte Kurve',
    velocity: 'Anschlagstärke',
    ampModSensitivity: 'Empf. Amplitudenmod.',
    lfoWave: 'LFO-Wellenform',
    dx7Algorithm: 'DX7-Algorithmus',
    unsavedBody:
      'Diese Arbeitskopie in deiner Bibliothek speichern oder verwerfen und den gespeicherten Sound auf dem FM1 wiederherstellen.',
    revertTitle:
      'Alle Änderungen seit dem letzten Speichern verwerfen und den Sound auf dem FM1 wiederherstellen',
    keyboard: 'Tastatur',
    pianoKeyboard: 'Klaviatur',
    dragKeyboard: 'Klaviatur verschieben',
    closeKeyboard: 'Klaviatur schließen',
    keyLevel: 'Stärke',
    phrase: 'Phrase',
    play: 'Start',
    stop: 'Stopp',
    playPhrase: 'Phrase abspielen',
    stopPhrase: 'Phrase anhalten',
    tempo: 'Tempo',
    tempoValue: '{{tempo}} BPM',
    phrases: {
      pad: 'Fläche',
      electricPiano: 'E-Piano',
      bass: 'Bass',
      lead: 'Melodie',
      arpeggio: 'Arpeggio',
      velocityRamp: 'Anschlagsrampe',
    },
    helpOpenFailed:
      'Die Anleitung konnte nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
    keyboardOpenFailed:
      'Die Tastatur konnte nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
    shiftOctave: 'Oktave nach {{direction}} verschieben',
    playNote: '{{note}} spielen',
    helpFor: 'Hilfe: {{label}}',
    rotaryTitle: '{{label}}: {{value}}. Zum Einstellen nach oben oder unten ziehen.',
    envelopePoint: '{{title}}, Punkt {{point}}',
    envelopePointValue: 'Rate {{rate}}, Level {{level}}',
    envelopeRate: '{{title}}, Rate {{point}}',
    envelopeLevel: '{{title}}, Level {{point}}',
    chooseAlgorithm: 'Algorithmus {{number}}. Algorithmus wählen',
    algorithmWireframe: '3D-Drahtmodell',
    algorithmWireframeView: 'Algorithmus {{number}} als Drahtmodell. Mit den Pfeiltasten drehen.',
    algorithmNumber: 'Algorithmus {{number}}',
    operatorSummary: 'Operator {{number}}, {{role}}',
    operatorSummaryWithAudition: 'Operator {{number}}, {{role}}, {{audition}}',
    operatorMuted: 'stummgeschaltet',
    operatorSoloed: 'solo',
    operatorMenu: 'Aktionen für Operator {{number}}',
    copyOperatorAction: 'Operator {{number}} kopieren',
    pasteOperatorAction: 'Operator {{source}} einfügen',
    pasteOperatorFromPatchAction: 'Operator {{source}} aus „{{patch}}“ einfügen',
    pasteOperatorEmpty: 'Einfügen',
    copyEnvelopeAction: 'Hüllkurve von Operator {{number}} kopieren',
    pasteEnvelopeAction: 'Hüllkurve von Operator {{source}} einfügen',
    pasteEnvelopeFromPatchAction: 'Hüllkurve von Operator {{source}} aus „{{patch}}“ einfügen',
    lfoWaves: {
      triangle: 'Dreieck',
      sawDown: 'Sägezahn fallend',
      sawUp: 'Sägezahn steigend',
      square: 'Rechteck',
      sine: 'Sinus',
      sampleAndHold: 'Sample & Hold',
    },
    oscillatorModes: {
      ratio: 'Ratio',
      fixed: 'Fest',
    },
    curves: {
      negativeLinear: '− Linear',
      negativeExponential: '− Exponentiell',
      positiveExponential: '+ Exponentiell',
      positiveLinear: '+ Linear',
    },
    directionDown: 'unten',
    directionUp: 'oben',
    effects: {
      filter: 'Filter',
      reverb: 'Hall',
      delay: 'Delay',
      distortion: 'Verzerrung',
      chorus: 'Chorus',
      phaser: 'Phaser',
      bitcrush: 'Bitcrush',
    },
    parameters: {
      depth: 'Tiefe',
      type: 'Typ',
      cutoff: 'Grenzfrequenz',
      resonance: 'Resonanz',
      space: 'Raum',
      decay: 'Abklingzeit',
      mix: 'Mix',
      rate: 'Rate',
      gain: 'Verstärkung',
      tone: 'Klang',
      level: 'Pegel',
      frequency: 'Frequenz',
      bits: 'Bits',
      sampleRate: 'Abtastrate',
    },
    options: {
      lowPass: 'Tiefpass',
      bandPass: 'Bandpass',
      highPass: 'Hochpass',
      room: 'Raum',
      hall: 'Halle',
      plate: 'Platte',
    },
  },
  replacePatch: {
    replacing: 'Wird ersetzt…',
    receive: 'Per MIDI empfangen…',
    action: 'Sound ersetzen',
    title: '{{slot}} „{{patch}}“ ersetzen?',
    warning:
      'Der Sound in diesem Slot wird durch den Sound aus der Datei ersetzt, und seine FM1-Effekte werden auf die Standardwerte zurückgesetzt.',
  },
  receiveWizard: {
    title: 'Sounds empfangen',
    help: {
      source:
        'Wähle, was sendet. Der Editor hört nur zu: Er sendet nichts, um eine Übertragung zu starten.',
      listen: 'Lass diesen Schritt offen, bis die Sounds ankommen.',
      review:
        'Klicke auf einen Sound, um ihn auf dem FM1 zu hören. Deine Bibliothek bleibt, wie sie ist, bis du etwas ersetzt.',
      destination: 'Wähle, wohin die Sounds kommen.',
      sourceRead: 'Wähle, was vom {{device}} gelesen wird. Das Lesen ändert nichts daran.',
      read: 'Wähle, was gelesen wird, und dann Lesen. Am {{device}} ändert sich nichts.',
    },
    sourceLegend: 'Was sendet',
    sources: {
      fm1: 'Ein FM1 mit M-VAVEs V16',
      fm1Hint: 'Eine Bank mit 32 Sounds, gesendet über GLOBE → Export.',
      patch: 'Ein Sound von einem anderen Gerät',
      patchHint: 'Aus Dexed, einem DX7 oder einem anderen Editor.',
      library: 'Eine Bank seiner Bibliothek',
      libraryHint: '32 Sounds aus der DX7-Bibliothek des {{device}}.',
      track: 'Der Sound einer Spur',
      trackHint: 'Der Sound, den eine DX7-Spur des {{device}} spielt.',
    },
    stepsHeading: 'Schritte',
    steps: {
      fm1Connect: 'Verbinde den FM1 per USB mit diesem Computer. Export sendet nur über USB.',
      next: 'Wähle Weiter, damit der Editor zuhört, bevor etwas gesendet wird.',
      fm1Export: 'Öffne auf dem FM1 GLOBE, wähle Export und dann eine Bank.',
      patchConnect:
        'Verbinde das Gerät oder öffne Dexed bzw. den anderen Editor, sodass sein MIDI-Ausgang diesen Computer erreicht.',
      patchSend: 'Sende von dort einen Sound als DX7-Single-Voice-Dump.',
      readConnect:
        'Verbinde das {{device}} per USB und schalte MIDI online, mit ihm als Ausgang und Eingang.',
      readNextBank: 'Wähle Weiter, dann eine der vier Bänke seiner Bibliothek und Lesen.',
      readNextTrack: 'Wähle Weiter, dann eine DX7-Spur und Lesen.',
      readUnchanged: 'Der Editor liest nur: Am {{device}} ändert sich nichts.',
    },
    startFm1: 'Öffne jetzt GLOBE auf dem FM1, wähle Export und dann eine Bank.',
    startPatch: 'Sende jetzt den Sound als DX7-Single-Voice-Dump.',
    receiving: 'Empfang läuft …',
    listening: 'Abgehört wird „{{input}}“. Der Editor sendet nichts.',
    noMidi: 'MIDI ist offline. Schalte es online, um zuzuhören.',
    noInput: 'Wähle das Gerät, das die Sounds sendet, als Monitoring-Eingang.',
    noSysex:
      'Zum Empfangen von Sounds wird SysEx benötigt. Verbinde MIDI neu und erlaube den SysEx-Zugriff, wenn der Browser fragt.',
    received:
      '„{{patch}}“ empfangen. Wähle Weiter, oder sende einen anderen, um stattdessen ihn zu empfangen.',
    receivedBank:
      'Bank mit 32 Sounds empfangen, beginnend mit „{{patch}}“. Wähle Weiter, um sie zu hören, oder sende eine andere, um stattdessen sie zu empfangen.',
    timeout:
      'Zeigt der FM1 Receive Timeout, starte Export erneut, während dieser Schritt offen ist.',
    errors: {
      bankDamaged: 'Diese Bank ist beschädigt angekommen. Sende sie erneut.',
      bankDamagedFm1: 'Diese Bank ist beschädigt angekommen. Starte Export auf dem FM1 erneut.',
      damaged: 'Dieser Sound ist beschädigt angekommen. Sende ihn erneut.',
      format:
        'Das war weder ein DX7-Sound noch eine DX7-Bank. Sende einen Single-Voice-Dump mit einem Sound oder eine Bank mit 32 Voices.',
    },
    receivedTitle: 'Empfangene Sounds',
    receivedPatchTitle: 'Empfangener Sound',
    play: '{{name}} spielen',
    bankLegend: 'Zu ersetzende Bank',
    emptyBank: 'Leer',
    bankWarning:
      'Jeder Sound in „{{bank}}“ wird durch die 32 empfangenen ersetzt, und ihre FM1-Effekte werden auf die Standardwerte zurückgesetzt.',
    bankDiffers: 'Einer der 32 Sounds weicht von „{{bank}}“ ab und ist mit einem Punkt markiert.',
    bankDiffers_other:
      '{{count, number}} der 32 Sounds weichen von „{{bank}}“ ab, jeder mit einem Punkt markiert.',
    bankMatches: 'Alle 32 Sounds stimmen mit denen in „{{bank}}“ überein.',
    differingPatch: 'Weicht von „{{bank}}“ ab',
    patchBankLegend: 'Bank',
    slotLabel: 'Zu ersetzender Slot',
    slotOption: '{{slot}} {{patch}}',
    patchWarning:
      '{{slot}} „{{patch}}“ wird durch „{{received}}“ ersetzt, und seine FM1-Effekte werden auf die Standardwerte zurückgesetzt.',
    noBanks:
      'Ein Sound kann nur einen ersetzen, der schon in einer Bank ist. Füge zuerst eine Bank mit Sounds hinzu.',
    replace: 'Ersetzen',
    read: {
      bankLegend: 'Zu lesende Bank der Bibliothek',
      bank: 'Bank {{number}}',
      trackLegend: 'Zu lesende Spur',
      track: 'Spur {{track}}',
      noDx7Tracks:
        'Keine Spur des {{device}} nutzt DX7. Stelle die Engine einer Spur auf DX7, um ihren Sound zu lesen.',
      noPorts:
        'Wähle das {{device}} als MIDI-Ausgang und -Eingang, mit erlaubtem SysEx, um davon zu lesen.',
      readBank: 'Bank {{number}} lesen',
      readTrack: 'Spur {{track}} lesen',
      reading: 'Wird gelesen…',
      readBankDone: '32 Sounds gelesen, beginnend mit „{{patch}}“. Wähle Weiter, um sie anzuhören.',
      readVoiceDone: '„{{patch}}“ gelesen. Wähle Weiter, um ihn anzuhören.',
      tryAgain: 'Erneut versuchen',
      errors: {
        noReply:
          'Das {{device}} hat nicht geantwortet. Prüfe die Verbindung und versuche es erneut.',
        refused: 'Das {{device}} hat das Lesen abgelehnt. Versuche es erneut.',
        sendFailed:
          'Die Anfrage konnte nicht an das {{device}} gesendet werden. Prüfe seine MIDI-Verbindung.',
        unexpected:
          'Was das {{device}} gesendet hat, ist weder ein DX7-Sound noch eine DX7-Bank. Versuche es erneut.',
        tracks: 'Die Spuren des {{device}} konnten nicht gelesen werden.',
      },
    },
  },
  bankFile: {
    legend: 'Bänke in dieser Datei',
    help: 'Diese Datei enthält eine DX7-Bank.',
    help_other:
      'Diese Datei enthält {{count, number}} DX7-Bänke. Wähle die Bank, die du importieren möchtest.',
    damagedBanks: 'Eine davon ist beschädigt und kann nicht importiert werden.',
    damagedBanks_other:
      '{{count, number}} davon sind beschädigt und können nicht importiert werden.',
    bank: 'Bank {{number}}',
    option: '{{bank}}: {{contents}}',
    damaged: 'Beschädigt',
  },
  overwriteImport: {
    titleEmpty: 'In „{{bank}}“ importieren',
    actionEmpty: 'Bank importieren',
    action: 'Bankinhalt ersetzen',
    play: '{{name}} spielen, Sound {{number}}',
    previewHelp:
      'Klicke auf einen Sound, um ihn am FM1 zu hören. Deine Bank bleibt unverändert, bis du sie ersetzt.',
    previewTitle: 'Sounds in dieser Datei',
    title: '„{{bank}}“ überschreiben?',
    warning:
      'Der aktuelle Inhalt der Bank wird gelöscht und durch die importierten Sounds ersetzt.',
  },
  fm1VaImport: {
    menuItem: 'Baud-Girl-Presetdatei importieren…',
    menuRead: 'Presets vom FM1 lesen…',
    menuHeading: 'Baud Girl (FM-1+VA)',
    title: 'Baud-Girl-Presetdatei importieren',
    titleRead: 'Presets vom FM1 lesen',
    help: 'Wähle eine Presets-Datei aus dem Device Manager von Baud Girl: eine Sicherung aus „Back up everything“ oder ein mit „Save as a file“ gespeichertes Preset.',
    warning:
      'Jede importierte Bank ersetzt die Bank, die du für sie wählst, oder kommt als neue Bank hinzu. Du kannst das rückgängig machen.',
    partialFile:
      'Diese Datei enthält ein Preset. Nur sein Platz ändert sich; alle anderen Plätze behalten ihren Sound.',
    partialFile_other:
      'Diese Datei enthält {{count, number}} Presets. Nur ihre Plätze ändern sich; alle anderen Plätze behalten ihren Sound.',
    file: 'Baud-Girl-Presetdatei',
    read: 'Vom FM1 lesen',
    readUnavailable:
      'Um die Presets vom FM1 zu lesen, wähle ihn als MIDI-Ausgang und -Eingang und erlaube SysEx. Zum Lesen braucht er die Firmware von Baud Girl, FM-1_079 oder neuer.',
    reading: 'Lese Preset {{number, number}} von {{total, number}}…',
    stopReading: 'Lesen abbrechen',
    chooseFile: 'Presets-Datei von Baud Girl wählen',
    previewTitle: 'Bänke in dieser Datei',
    previewHelp: 'Öffne eine Bank, um ihre Sounds am FM1 zu hören.',
    previewTitleFm1: 'Bänke auf dem FM1',
    allMatch: 'Jeder Sound hier stimmt mit deiner Bibliothek überein.',
    differs: 'Ein Punkt markiert den einen Sound, der von deiner Bibliothek abweicht.',
    differs_other:
      'Ein Punkt markiert jeden der {{count, number}} Sounds, die von deiner Bibliothek abweichen.',
    differingPatch: 'Weicht von deiner Bibliothek ab',
    bankHeading: 'FM1-Bank {{bank}}',
    newBank: 'Eine neue Bank',
    destination: 'Importieren nach',
    bankSwitch: 'FM1-Bank {{bank}} importieren',
    damagedPreset: 'Beschädigt',
    damagedPresets: 'Ein Preset ist beschädigt. Sein Platz behält seinen Sound.',
    damagedPresets_other:
      '{{count, number}} Presets sind beschädigt. Ihre Plätze behalten ihre Sounds.',
    absentPreset: 'Nicht in der Datei',
    action: 'Eine Bank importieren',
    action_other: '{{count, number}} Bänke importieren',
    imported: 'Bank {{banks}} vom FM1 importiert.',
    imported_other: 'Bänke {{banks}} vom FM1 importiert.',
    openFailed:
      'Der Import der Baud-Girl-Presets konnte nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
    errors: {
      size: 'Diese Datei ist {{bytes, number}} Bytes groß. Eine Presets-Datei von Baud Girl enthält 1 bis 128 Presets zu je {{size, number}} Bytes.',
      format: 'Diese Datei ist keine Presets-Datei von Baud Girl.',
      damaged:
        'Kein Preset in dieser Datei ist lesbar. Speichere die Datei im Device Manager von Baud Girl erneut und versuche es noch einmal.',
      unreadable: 'Die Datei konnte nicht gelesen werden.',
      readBusy:
        'Der FM1 kann seine Presets nicht senden, während sein Sequencer läuft. Halte ihn an und lies erneut.',
      readNoReply: 'Der FM1 antwortet nicht mehr. Prüfe seine MIDI-Verbindung und lies erneut.',
      readStopped: 'Das Lesen wurde beendet, weil sich die MIDI-Ports geändert haben. Lies erneut.',
      readFailed:
        'Der FM1 konnte seine Presets nicht senden. Lies erneut oder wähle eine Presets-Datei von Baud Girl.',
    },
  },
  fm1VaWrite: {
    menuItem: 'Sounds auf den FM1 schreiben…',
    title: 'Sounds auf den FM1 schreiben',
    help: 'Schreibt die Sounds deiner Bibliothek über die Presets des FM1. Nur Sounds, die sich unterscheiden, werden geschrieben.',
    source: 'Schreiben aus',
    bankSwitch: 'In FM1-Bank {{bank}} schreiben',
    differs: 'Ein Sound unterscheidet sich.',
    differs_other: '{{count, number}} Sounds unterscheiden sich.',
    same: 'Alle Sounds stimmen überein.',
    nothing: 'Es gibt nichts zu schreiben.',
    virtualAnalogKept:
      'Ein Virtual-Analog-Preset bleibt erhalten: Nur ein Virtual-Analog-Sound kann es ersetzen.',
    virtualAnalogKept_other:
      '{{count, number}} Virtual-Analog-Presets bleiben erhalten: Nur Virtual-Analog-Sounds können sie ersetzen.',
    eightBitKept: 'Ein 8-Bit-Preset bleibt erhalten: Nur ein 8-Bit-Sound kann es ersetzen.',
    eightBitKept_other:
      '{{count, number}} 8-Bit-Presets bleiben erhalten: Nur 8-Bit-Sounds können sie ersetzen.',
    inexact:
      'Ein Virtual-Analog- oder 8-Bit-Sound lässt sich nicht exakt speichern, darum bleibt sein Preset erhalten.',
    inexact_other:
      '{{count, number}} Virtual-Analog- oder 8-Bit-Sounds lassen sich nicht exakt speichern, darum bleiben ihre Presets erhalten.',
    eightBitPatch:
      'Ein Sound stammt aus einem 8-Bit-Preset und kann nicht geschrieben werden, darum bleibt sein Preset erhalten.',
    eightBitPatch_other:
      '{{count, number}} Sounds stammen aus 8-Bit-Presets und können nicht geschrieben werden, darum bleiben ihre Presets erhalten.',
    replaces: '{{number}} {{replaces}} → {{name}}',
    action: 'Einen Sound schreiben…',
    action_other: '{{count, number}} Sounds schreiben…',
    confirmTitle: 'Diese Presets auf dem FM1 ersetzen?',
    confirmWarning:
      'Jedes Preset wird sofort ersetzt, und der FM1 kann das nicht rückgängig machen. Speichere vorher mit „Back up everything“ im Device Manager von Baud Girl eine Sicherung.',
    confirm: 'Einen Sound schreiben',
    confirm_other: '{{count, number}} Sounds schreiben',
    writing: 'Schreibe Sound {{number, number}} von {{total, number}}…',
    stop: 'Nach diesem Sound anhalten',
    written: 'Ein Sound auf den FM1 geschrieben.',
    written_other: '{{count, number}} Sounds auf den FM1 geschrieben.',
    stopped:
      'Nach {{count, number}} von {{total, number}} Sounds angehalten. Die übrigen sind unverändert.',
    openFailed:
      'Das Schreiben auf den FM1 konnte nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
    errors: {
      mismatch:
        'Preset {{number}} ließ sich nicht wie geschrieben zurücklesen, daher wurde nach {{count, number}} von {{total, number}} Sounds angehalten.',
      failed:
        'Das Schreiben wurde nach {{count, number}} von {{total, number}} Sounds angehalten. Prüfe die MIDI-Verbindung des FM1.',
    },
  },
  shareLink: {
    loadFailed:
      'Freigabelinks konnten nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
    menuItem: 'Freigabelink kopieren',
    copied: 'Freigabelink für „{{patch}}“ kopiert.',
    copyFailed:
      'Der Freigabelink konnte nicht kopiert werden, weil der Browser die Zwischenablage nicht erlaubt hat.',
    title: 'Geteilter Sound',
    intro:
      'Jemand hat diesen Sound per Link geteilt. Er kommt erst in deine Bibliothek, wenn du ihn einem Slot hinzufügst.',
    play: 'Am FM1 spielen',
    playHelp:
      'Spielen schickt ihn in den Bearbeitungspuffer des FM1; die gespeicherten Presets des FM1 bleiben, wie sie sind.',
    connectToPlay: 'Verbinde den FM1, um ihn zu spielen.',
    presetPlaysOnFm1:
      'Dieses Preset spielt nur auf der Firmware von Baud Girl: Füge es den Bänken A–D hinzu und schreibe es dann auf den FM1, um es zu hören.',
    add: 'Zur Bibliothek hinzufügen…',
    origin: 'Freigabelink',
    damaged:
      'Dieser Freigabelink ist beschädigt oder unvollständig. Lass ihn dir noch einmal schicken und kopiere ihn vollständig.',
    newerVersion:
      'Dieser Freigabelink stammt aus einer neueren Version des Editors. Lade die Seite neu, um ihn zu öffnen.',
  },
  changeToFm: {
    menuItem: 'In FM umwandeln…',
    title: '{{slot}} „{{patch}}“ in FM umwandeln?',
    warning:
      'Das ersetzt das Virtual-Analog-Preset an diesem Platz durch INIT VOICE, einen FM-Sound, den du bearbeiten kannst. Von seinem Klang bleiben nur die FM1-Effekte. Rückgängig stellt es wieder her.',
    name: 'Name',
    fm1Note:
      'Hat der FM1 dieses Virtual-Analog-Preset gespeichert, bleibt es beim Schreiben auf den FM1 erhalten: Lösche es am FM1, um auch dort die Engine zu wechseln.',
    action: 'In FM umwandeln',
    changed: '{{slot}} wurde als „{{patch}}“ in FM umgewandelt.',
    openFailed:
      'Das Umwandeln in FM konnte nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
  },
  smk37Write: {
    menuItem: 'Auf den SMK-37 schreiben…',
    title: '{{slot}} „{{patch}}“ auf den SMK-37 schreiben?',
    step: 'Wähle am SMK-37 zuerst auf seinem Synth-Bildschirm, wo BANK A–D steht, das Preset, das ersetzt werden soll.',
    warning:
      'Das ersetzt dieses Preset dauerhaft. Der SMK-37 kann seine Presets nicht sichern, daher lässt sich das nicht rückgängig machen.',
    action: 'Sound schreiben',
    writing: 'Wird geschrieben…',
    noOutput: 'Wähle den SMK-37 als MIDI-Ausgang und versuche es erneut.',
    sysexUnavailable: 'Erlaube SysEx beim Einschalten von MIDI und versuche es erneut.',
    failed:
      'Der Sound wurde nicht geschrieben. Prüfe, ob der SMK-37 verbunden ist, und versuche es erneut.',
    written: '„{{patch}}“ wurde auf den SMK-37 geschrieben.',
    openFailed:
      'Das Schreiben auf den SMK-37 konnte nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
  },
  fm1VaSend: {
    title: '{{bank}} an den FM1 senden',
    help: 'Schreibt {{bank}} über eine der Presetbänke des FM1. Nur Sounds, die sich unterscheiden, werden geschrieben.',
    destination: 'Schreiben über',
    favouritesShort:
      'Favoriten enthält einen Sound, daher bleiben die übrigen Presets der FM1-Bank erhalten.',
    favouritesShort_other:
      'Favoriten enthält {{count, number}} Sounds, daher bleiben die übrigen Presets der FM1-Bank erhalten.',
    bankTooltip:
      'FM1-Bank wählen, über die diese Sounds geschrieben werden; nur abweichende werden geschrieben',
    favouritesTooltip:
      'FM1-Bank wählen, über die die ersten 32 Favoriten geschrieben werden; nur abweichende werden geschrieben',
  },
  duplicates: {
    menuItem: 'Doppelte Sounds finden…',
    title: 'Doppelte Sounds',
    help: 'Sounds mit denselben Stimmeneinstellungen, auch unter anderem Namen. FM1-Effekte werden nicht verglichen. Wähle einen Sound, um zu ihm zu springen und ihn zu spielen.',
    group: '{{name}} und eine Kopie',
    group_other: '{{name}} und {{count, number}} Kopien',
    effectsDiffer: 'Ihre FM1-Effekte unterscheiden sich.',
    settingsDiffer: 'Ihre Baud-Girl-Preset-Einstellungen unterscheiden sich.',
    goTo: 'Zu {{name}} springen, Sound {{number}} in {{bank}}',
    none: 'Keine Doppelten: Jeder Sound in deinen Bänken hat eigene Stimmeneinstellungen.',
    openFailed:
      'Doppelte Sounds konnten nicht angezeigt werden. Lade die Seite neu und versuche es noch einmal.',
  },
  persistence: {
    retryLoading: 'Erneut versuchen',
    continueSessionOnly: 'Ohne Speichern fortfahren',
    retrySaving: 'Speichern erneut versuchen',
    technicalDetails: 'Technische Details',
    sessionOnlyTitle: 'Nur temporäre Bibliothek',
    sessionOnlyBody:
      'Vorhandene Browserdaten wurden nicht verändert. Änderungen dieser Sitzung gehen beim Schließen der Seite verloren.',
    conflictTitle: 'Ein anderer Tab hat Ihre Bibliothek geändert',
    conflictBody:
      'Ihre Änderungen in diesem Tab sind noch hier, wurden aber nicht gespeichert und ersetzen die des anderen Tabs nicht. Laden Sie eine Sicherung herunter, um sie zu behalten, und laden Sie die App dann neu, um die gespeicherte Bibliothek zu öffnen.',
    saveErrorTitle: 'Änderungen sind nicht sicher gespeichert',
    saveErrorBody:
      'Die neuesten Änderungen sind hier noch verfügbar, konnten aber nicht gespeichert werden. Versuchen Sie es erneut, sobald der Browserspeicher verfügbar ist.',
    loadErrors: {
      unavailable: {
        title: 'Browserspeicher ist nicht verfügbar',
        body: 'Die gespeicherte Bibliothek konnte nicht geöffnet werden. Ihre Daten wurden nicht verändert.',
      },
      'read-failed': {
        title: 'Die gespeicherte Bibliothek konnte nicht gelesen werden',
        body: 'Möglicherweise liegt ein vorübergehendes Speicherproblem vor. Es wurde kein Ersatz erstellt oder gespeichert.',
      },
      incompatible: {
        title: 'Die gespeicherte Bibliothek ist inkompatibel oder beschädigt',
        body: 'Der vorhandene Datensatz blieb unverändert. Diese Version kann ihn nicht sicher öffnen.',
      },
      'write-failed': {
        title: 'Die gespeicherte Bibliothek konnte nicht gelesen werden',
        body: 'Es wurde kein Ersatz erstellt oder gespeichert.',
      },
    },
  },
  favourites: {
    title: 'Favoriten',
    tabTitle: 'Deine Lieblingssounds anzeigen',
    toggle: 'Favorit: {{name}}',
    toggleSlot: 'Favorit: {{slot}} {{name}}',
    addTitle: 'Zu Favoriten hinzufügen',
    removeTitle: 'Aus Favoriten entfernen',
    added: '„{{patch}}“ wurde zu den Favoriten hinzugefügt.',
    removed: '„{{patch}}“ wurde aus den Favoriten entfernt.',
    alreadyAdded: '„{{patch}}“ ist schon in den Favoriten.',
    addFailed: 'Der Sound konnte nicht zu den Favoriten hinzugefügt werden.',
    empty: 'Noch keine Favoriten',
    emptyHelp: 'Wähle das Herz an einem Sound, um ihn hinzuzufügen.',
    sendTitle: 'Die ersten 32 Favoriten als Bank senden und Zielbank am FM1 wählen',
    addFirst: 'Füge einen Favoriten hinzu, bevor du Favoriten sendest',
    initNote:
      'Eine Bank fasst 32 Sounds, darum füllt das Senden der Favoriten den letzten Platz mit INIT VOICE.',
    initNote_other:
      'Eine Bank fasst 32 Sounds, darum füllt das Senden der Favoriten die letzten {{count, number}} Plätze mit INIT VOICE.',
    leftOutNote:
      'Eine Bank fasst 32 Sounds, darum werden nur die ersten 32 Favoriten gesendet. Der letzte bleibt hier.',
    leftOutNote_other:
      'Eine Bank fasst 32 Sounds, darum werden nur die ersten 32 Favoriten gesendet. Die letzten {{count, number}} bleiben hier.',
    sent: 'Die Favoriten wurden gesendet. Wähle ihr Ziel am FM1.',
    sentFmLab:
      'Die Favoriten wurden gesendet. FM Lab hat sie in der User-Bank gespeichert, auf der es steht.',
    sentWithInit:
      'Die Favoriten wurden gesendet, mit INIT VOICE auf dem letzten Platz. Wähle ihr Ziel am FM1.',
    sentWithInitFmLab:
      'Die Favoriten wurden gesendet, mit INIT VOICE auf dem letzten Platz. FM Lab hat sie in der User-Bank gespeichert, auf der es steht.',
    sentWithInit_other:
      'Die Favoriten wurden gesendet, mit INIT VOICE auf den letzten {{count, number}} Plätzen. Wähle ihr Ziel am FM1.',
    sentWithInitFmLab_other:
      'Die Favoriten wurden gesendet, mit INIT VOICE auf den letzten {{count, number}} Plätzen. FM Lab hat sie in der User-Bank gespeichert, auf der es steht.',
    sentLeftOut:
      'Die ersten 32 Favoriten wurden gesendet, der letzte nicht. Wähle ihr Ziel am FM1.',
    sentLeftOutFmLab:
      'Die ersten 32 Favoriten wurden gesendet, der letzte nicht. FM Lab hat sie in der User-Bank gespeichert, auf der es steht.',
    sentLeftOut_other:
      'Die ersten 32 Favoriten wurden gesendet, die letzten {{count, number}} nicht. Wähle ihr Ziel am FM1.',
    sentLeftOutFmLab_other:
      'Die ersten 32 Favoriten wurden gesendet, die letzten {{count, number}} nicht. FM Lab hat sie in der User-Bank gespeichert, auf der es steht.',
    sendUnavailable:
      'Die Favoriten konnten nicht zum Senden vorbereitet werden. Lade die Seite neu und versuche es erneut.',
    savedWithFavourites:
      '„{{patch}}“ wurde in der Bibliothek und in seiner Kopie in den Favoriten gespeichert.',
    savedWithBanks:
      '„{{patch}}“ wurde in den Favoriten und auf den Bankplätzen gespeichert, die ihn enthielten.',
  },
  toasts: {
    midiPanicSent: 'MIDI-Panik gesendet. Alle Noten auf dem Notenkanal wurden beendet.',
    notifications: 'Abgeschlossene Aktionen',
    dismiss: 'Benachrichtigung schließen',
    undo: 'Rückgängig',
    undone: 'Letzte Änderung rückgängig gemacht.',
    redone: 'Änderung wiederhergestellt.',
    bankImported: 'Sounds in „{{bank}}“ importiert.',
    bankCreatedFromCatalog: '„{{bank}}“ wurde aus „{{source}}“ ({{collection}}) erstellt.',
    bankCreatedFromFile: '„{{bank}}“ wurde aus der Datei „{{file}}“ erstellt.',
    bankCreatedFromFileBank: '„{{bank}}“ wurde aus Bank {{number}} der Datei „{{file}}“ erstellt.',
    bankDeleted: '„{{bank}}“ wurde gelöscht.',
    banksRestored: 'Die vier Bänke wurden auf die Werks-Sounds zurückgesetzt.',
    bankDownloadStarted: '„{{bank}}“ wird heruntergeladen.',
    presetFileDownloadStarted: '„{{name}}“ wird als Presets-Datei von Baud Girl heruntergeladen.',
    banksDownloadStarted: 'Alle Bänke werden heruntergeladen.',
    bankUpdated: '„{{bank}}“ wurde aktualisiert.',
    demoLoaded: 'Demo-Sounds in „{{bank}}“ geladen.',
    patchSaved: '„{{patch}}“ wurde in der Bibliothek gespeichert.',
    patchCopied: '„{{patch}}“ wurde nach {{slot}} in „{{bank}}“ kopiert.',
    patchesSwapped: '„{{patch}}“ und „{{target}}“ wurden getauscht.',
    patchReplaced: '{{slot}} wurde durch „{{patch}}“ ersetzt.',
    operatorCopied: 'Operator {{number}} wurde kopiert.',
    bankDownloadStartedWithInit:
      '„{{bank}}“ wird heruntergeladen, mit INIT VOICE anstelle seines Virtual-Analog- oder 8-Bit-Presets.',
    bankDownloadStartedWithInit_other:
      '„{{bank}}“ wird heruntergeladen, mit INIT VOICE anstelle seiner {{count, number}} Virtual-Analog- oder 8-Bit-Presets.',
    banksDownloadStartedWithInit:
      'Alle Bänke werden heruntergeladen, mit INIT VOICE anstelle eines Virtual-Analog- oder 8-Bit-Presets.',
    banksDownloadStartedWithInit_other:
      'Alle Bänke werden heruntergeladen, mit INIT VOICE anstelle von {{count, number}} Virtual-Analog- oder 8-Bit-Presets.',
  },
  meta: {
    title: 'M-VAVE FM1 Editor und Librarian',
    description:
      'Sounds für den M-VAVE FM1 Synthesizer bearbeiten, organisieren und übertragen – einschließlich DX7-SysEx-Bankimport.',
  },
  language: 'Sprache',
  common: {
    close: 'Schließen',
    cancel: 'Abbrechen',
    settings: 'Einstellungen',
    channel: 'Kanal {{number}}',
    loading: 'Editor wird geladen…',
    loadingLibrary: 'Bibliothek wird geladen',
    editorLoadErrorTitle: 'Der Editor konnte nicht geladen werden.',
    editorLoadErrorBody:
      'Die App wurde möglicherweise aktualisiert oder die Verbindung wurde unterbrochen. Lade die App neu, um die neueste Version zu verwenden, oder kehre zur Bibliothek zurück.',
    reloadApp: 'App neu laden',
    backToLibrary: 'Zurück zur Bibliothek',
  },
  libraryViews: {
    label: 'Bibliotheksansicht',
    sounds: 'Sounds',
    effects: 'Effekte',
    effectsLoadFailed:
      'Effekte konnten nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
  },
  root: {
    skipToContent: 'Zum Hauptinhalt springen',
    channelShort: 'Kan. {{number}}',
    subtitle: 'Editor und Librarian',
    intro:
      'FM1-Sounds bearbeiten, organisieren und übertragen oder <link>DX7-SysEx-Bänke importieren</link>.',
    synthAlt: 'Vorderseite des M-VAVE FM1 Synthesizers',
    unsupportedTitle: 'Nicht unterstützter Browser.',
    unsupportedBody:
      'Dieser Librarian benötigt einen Browser mit Web-MIDI- und SysEx-Unterstützung, etwa Chrome, Edge, Firefox, Opera oder Vivaldi. Chrome unter Android funktioniert ebenfalls.',
    localOnly: 'Deine Sounds bleiben in diesem Browser',
    projectLinks: 'Projektlinks',
    firmwareLink: 'FM1-Firmware',
    reportIssue: 'Problem melden',
    version: 'Version {{version}}',
    disclaimer:
      'Unabhängiges Open-Source-Projekt. Nicht mit M-VAVE oder Yamaha verbunden oder von ihnen unterstützt.',
  },
  settings: {
    screenSaver: 'Bildschirmschoner',
    description: 'Wähle Oberflächensprache, MIDI-Ports und Kanäle.',
    output: 'Ausgang',
    inputMonitor: 'Monitoring-Eingang',
    firmware: 'FM1-Firmware',
    firmwareChecking: 'Wird geprüft…',
    firmwareUnidentified: 'Nicht erkannt',
    firmwareDonner: 'Donner {{identity}}',
    firmwareMvave: 'M-VAVE {{identity}}',
    firmwareFm1Va: 'Baud Girl {{identity}}',
    firmwareOfficialOpen: 'M-VAVE Open {{identity}}',
    firmwareFmLab: 'FM Lab {{identity}}',
    firmwareDx747: 'DX747 {{identity}}',
    firmwareFelucca: 'Felucca {{identity}}',
    firmwareFeluccaOrSloop: 'Felucca oder SLOOP {{identity}}',
    firmwareNeedsInput:
      'Wähle den FM1 als Monitoring-Eingang, damit der Editor fragen kann, welche Firmware er verwendet.',
    noteChannel: 'Notenkanal',
    fxChannel: 'Effektkanal',
    defaultChannel: 'FM1-Standard: Kanal 2',
    noDevice: 'Kein Gerät gefunden',
    noDeviceSelected: 'Kein Gerät ausgewählt',
  },
  help: {
    open: 'Hilfe: FM1 Editor und Librarian verwenden',
    title: 'Willkommen beim FM1 Editor und Librarian',
    guideTitle: 'Anleitung',
    close: 'Hilfe schließen',
    lead: 'Bearbeite und organisiere Sounds für deinen M-VAVE FM1 – direkt im Browser.',
    quickSteps: {
      connect: 'Schließe den FM1 an und aktiviere MIDI online.',
      play: 'Klicke auf einen Sound, um ihn zu hören, und doppelklicke, um ihn zu bearbeiten.',
      send: '„An FM1 senden“ überträgt eine ganze Bank auf den Synth.',
    },
    savedInBrowser:
      'Deine Bänke sind in diesem Browser gespeichert. Sichere sie über die Bibliotheksaktionen.',
    unsupportedTitle: 'Dieser Browser kann keine Verbindung zum FM1 herstellen.',
    unsupportedBody:
      'Öffne diese Seite in Chrome, Edge, Firefox, Opera oder Vivaldi auf einem Computer oder in Chrome auf Android.',
    stillWorks: 'Sounds durchsuchen und bearbeiten kannst du hier trotzdem.',
    fullGuide: 'Ganze Anleitung',
    start: 'Bearbeitung starten',
    done: 'Schließen',
    stepsTitle: 'Erste Schritte',
    sections: 'Abschnitte der Anleitung',
    shortcutsTitle: 'Tastaturkürzel',
    shortcuts: {
      banks: 'Sound-Bänke',
      editor: 'Voice-Editor',
      search: 'Zur Suche springen',
      clearSearch: 'Suche löschen',
      openSlot: 'Leuchtenden Slot öffnen',
    },
    steps: {
      connectTitle: 'FM1 verbinden',
      connectBody: 'Schließe den FM1 an, schalte MIDI online und erlaube MIDI.',
      playTitle: 'Anhören und bearbeiten',
      playBody: 'Klicke einen Sound zum Anhören. Doppelklick zum Bearbeiten.',
      sendTitle: 'An FM1 senden',
      sendBody: 'Sende eine Bank über ihre Kopfzeile und wähle ihr Ziel am FM1.',
      backupTitle: 'Sicherung anlegen',
      backupBody: 'Nur hier liegen die Bänke. Sichere sie über Bibliotheksaktionen.',
    },
    firmwareTitle: 'Baud Girl (FM-1+VA)',
    firmwareBody:
      'Lies Presets vom FM1 und schreibe Sounds über die Bibliotheksaktionen zurück. Virtual-Analog-Sounds öffnen ihren eigenen Editor.',
  },

  colorway: {
    legend: 'FM1-Farbe',
    option: 'FM1-Farbe {{colour}}',
    black: 'Schwarz',
    purple: 'Violett',
    orange: 'Orange',
    blackGreen: 'Schwarz-Grün',
    coolGray: 'Kühlgrau',
    whiteBlue: 'Weiß-Blau',
    pink: 'Pink',
    smkWhite: 'Weiß',
  },
  editor: {
    selectedVoiceNotice:
      'Auf V16 geht dieser Sound an die am FM1 gewählte Voice. Änderungen erklingen nur auf Kanal 1 oder All live; zum Hören wähle die Voice auf Kanal {{channel}}.',
    dx747Notice:
      'Auf DX747 geht dieser Sound an den Part auf Kanal {{channel}}. Hat kein Part diesen Kanal, passiert nichts.',
    effectsSharedNotice:
      'Auf V16 teilen sich alle acht Voices die Effekte des FM1; sie gehören nicht zu diesem Sound. Kehre zur Bibliothek zurück und öffne Effekte, um sie zu ändern oder abzurufen. Drücke am FM1 SAVE und wähle Globe, um sie zu behalten.',
    back: 'Zurück zu den Bänken',
    editName: 'Soundnamen bearbeiten',
    patchName: 'Soundname',
    unsaved: 'Ungespeicherte Änderungen',
    presets: 'Stimmen-Vorlagen',
    presetsShort: 'Vorlagen',
    presetOptions: {
      'soft-pad': {
        name: 'Sanftes Pad',
        description: 'Langsame Hüllkurven, Chorus und Hall.',
      },
      'bright-pluck': {
        name: 'Heller Pluck',
        description: 'Klarer Ausklang, kleiner Raum, Echo.',
      },
      'steady-organ': {
        name: 'Stabile Orgel',
        description: 'Gleichmäßiges Sustain, Chorus, Phaser.',
      },
      'gentle-motion': {
        name: 'Sanfte Bewegung',
        description: 'Verzögerter LFO, Chorus, weicher Hall.',
      },
      'warm-filter': {
        name: 'Warmer Filter',
        description: 'Tiefpassfilter und kleiner Raum.',
      },
      'wide-space': {
        name: 'Weiter Raum',
        description: 'Breiter Chorus und Hall.',
      },
    },
    undo: 'Rückgängig',
    redo: 'Wiederholen',
    save: 'In Bibliothek speichern',
    moreSave: 'Weitere Speicheroptionen',
    resend: 'Erneut an FM1 senden',
    revert: 'Gespeicherten Stand laden',
    compare: 'Mit gespeichertem Stand vergleichen',
    showNotice: 'FM1-Hinweis anzeigen',
    compareShort: 'Vergleichen',
    stopComparing: 'Vergleich beenden und zu deinen Änderungen zurückkehren',
    comparingTitle: 'Gespeicherter Klang läuft',
    comparingBody:
      'Die Bearbeitung ist pausiert. Drücke Esc oder „Vergleichen“, um zu deinen Änderungen zurückzukehren.',
    configuration: 'Sound-Konfiguration',
    global: 'Global',
    effects: 'Effekte',
    pitchEnvelope: 'Tonhöhen-Hüllkurve',
    pitchEnvelopePresets: 'Presets',
    pitchEnvelopePresetPlaceholder: 'Auswählen…',
    pitchEnvelopePresetOptions: {
      flat: 'Flach',
      blipUp: 'Anschlag-Blip nach oben',
      attackDrop: 'Anschlag-Abfall',
      scoop: 'Anschleifen',
      releaseFall: 'Abfall beim Loslassen',
    },
    effectPreset: 'Preset',
    effectPresetPlaceholder: 'Auswählen…',
    effectPresetOptions: {
      warm: 'Warm',
      muffled: 'Gedämpft',
      telephone: 'Telefon',
      thin: 'Dünn',
      resonant: 'Resonant',
      lightDrive: 'Leichter Drive',
      warmDrive: 'Warmer Drive',
      crunch: 'Crunch',
      fuzz: 'Fuzz',
      smallRoom: 'Kleiner Raum',
      largeRoom: 'Großer Raum',
      smallHall: 'Kleine Halle',
      largeHall: 'Große Halle',
      plate: 'Plattenhall',
      slapback: 'Slapback-Echo',
      quickDelay: 'Kurzes Delay',
      quickRepeats: 'Schnelle Wiederholungen',
      echo: 'Echo',
      subtleChorus: 'Dezenter Chorus',
      ensemble: 'Ensemble',
      chorusWash: 'Chorus-Fläche',
      shimmer: 'Schimmer',
      gentlePhase: 'Sanfter Phaser',
      slowSweep: 'Langsamer Sweep',
      deepPhase: 'Tiefer Phaser',
      fastSwirl: 'Schneller Wirbel',
      sampler: 'Sampler',
      lofi: 'Lo-Fi',
      eightBit: '8-Bit',
      crushed: 'Zermalmt',
    },
    lfoGlobal: 'LFO und Global',
    oscillatorSync: 'Oszillator-Sync',
    lfoSync: 'LFO-Sync',
    lfoWave: 'LFO-Wellenform',
    lfoSpeed: 'LFO-Geschwindigkeit',
    lfoDelay: 'LFO-Verzögerung',
    pitchModDepth: 'Tonhöhenmodulationstiefe',
    ampModDepth: 'Amplitudenmodulationstiefe',
    pitchModSensitivity: 'Tonhöhenmod.-Empfindlichkeit',
    transpose: 'Transponierung',
    operator: 'Operator {{number}}',
    operators: 'Operatoren',
    fmOperators: 'FM-Operatoren',
    minimisePanel: '{{panel}} minimieren',
    expandPanel: '{{panel}} ausklappen',
    outputLevel: 'Ausgangspegel',
    amplitudeEnvelope: 'Amplituden-Hüllkurve',
    algorithm: 'Algorithmus',
    feedback: 'Feedback',
    carrier: 'Carrier',
    carrierShort: 'Car',
    modulator: 'Modulator',
    modulatorShort: 'Mod',
    output: 'Ausgang',
    rate: 'Rate {{number}}',
    level: 'Pegel {{number}}',
    unsavedTitle: 'Ungespeicherte Sound-Änderungen',
    keepEditing: 'Weiter bearbeiten',
    discard: 'Änderungen verwerfen',
    saveAndReturn: 'Speichern und zurück',
    initVoice: 'Initialisieren',
    initVoiceHelp: 'Einfache Sinuswelle. Effekte aus.',
    randomise: 'Zufällig',
    randomiseHelp: 'Neue Stimme. Name und Effekte bleiben.',
  },
  midi: {
    activityTitle:
      'MIDI-Aktivität: IN leuchtet, wenn eine Nachricht vom MIDI-Eingang ankommt, OUT, wenn der Editor eine sendet.',
    feluccaBadgeLabel: 'Firmware Felucca von Hügelton Instruments, {{release}}',
    feluccaBadgeTitle:
      'Auf dem FM1 läuft die Firmware Felucca von Hügelton Instruments, {{release}}. Sie spielt deine Noten, ignoriert aber DX7-Sounds, DX7-Bänke und die Effektregler.',
    feluccaOrSloopBadgeLabel: 'Firmware Felucca oder SLOOP, {{release}}',
    feluccaOrSloopBadgeTitle:
      'Auf dem FM1 läuft Felucca von Hügelton Instruments oder das darauf aufbauende SLOOP; beide melden {{release}}. Beide spielen deine Noten, ignorieren aber DX7-Sounds, DX7-Bänke und die Effektregler.',
    fm1VaBadgeLabel: 'Firmware von Baud Girl, {{release}}',
    fm1VaBadgeTitle:
      'Auf dem FM1 läuft die Firmware von Baud Girl (FM-1+VA), {{release}}. Sounds, die du anspielst, kommen als ungespeicherte Änderungen an und überschreiben nie ein Preset.',
    donnerBadgeLabel: 'Firmware von Donner, {{release}}',
    donnerBadgeTitle:
      'Auf dem POCKET FM läuft die eigene Firmware von Donner, {{release}}, gebaut aus V15 von M-VAVE. Sounds, die du anspielst, gehen in seinen Bearbeitungspuffer.',
    mvaveBadgeLabel: 'Firmware von M-VAVE, {{release}}',
    mvaveBadgeTitle:
      'Auf dem FM1 läuft die eigene Firmware von M-VAVE, {{release}}. Sounds, die du anspielst, gehen in seinen Bearbeitungspuffer.',
    mvaveV16BadgeTitle:
      'Auf dem FM1 läuft die eigene Firmware von M-VAVE, {{release}}: acht Voices, jede auf einem eigenen Kanal, mit einer gemeinsamen FX-Gruppe. Sounds, die du anspielst, gehen in seinen Bearbeitungspuffer.',
    officialOpenBadgeLabel: 'Open-Firmware von M-VAVE, {{release}}',
    officialOpenBadgeTitle:
      'Die Open-Firmware von M-VAVE, {{release}}, eine Groovebox mit acht Spuren. Ein Sound, den du anklickst oder bearbeitest, geht an die Spur auf dem Notenkanal, wenn diese Spur DX7 spielt. DX7-Bänke ignoriert sie, und die Effektregler senden nichts, da sie diese als Änderungen an ihren Spuren verstehen würde.',
    fmLabBadgeLabel: 'FM-Lab-Firmware, {{release}}',
    fmLabBadgeTitle:
      'Auf dem FM1 läuft FM Lab, {{release}}, ein DX7-Synthesizer. Ein Sound, den du anklickst oder bearbeitest, kommt dort als ungespeicherte Änderung an, und eine Bank ersetzt die User-Bank, auf der FM Lab gerade steht. Der Editor sendet weder Program Change noch Effektsteuerungen.',
    dx747BadgeLabel: 'DX747-Firmware, {{release}}',
    dx747BadgeTitle:
      'Auf dem FM1 läuft DX747, {{release}}: bis zu acht Parts, jeder auf einem eigenen Kanal. Ein Sound, den du anklickst oder bearbeitest, geht an den Part auf dem Notenkanal. Banken nimmt die Firmware nicht an, und der Editor sendet weder Program Change noch Effektregler.',
    smk37BadgeLabel: 'SMK-37-Firmware von M-VAVE, {{release}}',
    smk37BadgeTitle:
      'Ein SMK-37-Keyboard von M-VAVE, {{release}}. Sounds erreichen es als ungespeicherte Änderungen.',
    panic: 'MIDI-Panik',
    panicHelp:
      'MIDI-Panik: sendet für jede Note auf dem Notenkanal ein Note-Off, um hängende Noten zu beenden',
    panicUnavailable: 'MIDI-Panik: {{reason}}',
    online: 'MIDI online',
    offline: 'MIDI offline',
    offlineHint: 'Einschalten, um den FM1 zu erreichen',
    chooseOutput: 'MIDI-Ausgang auswählen',
    switchOnFirst: 'Zuerst MIDI einschalten',
    closeSysexWarning: 'SysEx-Warnung schließen',
    connecting: 'Verbindung wird hergestellt…',
    errors: {
      insecureContext:
        'Web MIDI benötigt eine sichere Verbindung. Öffne den Editor über HTTPS oder localhost.',
      unsupportedBrowser:
        'Dieser Browser unterstützt Web MIDI nicht. Verwende einen Browser wie Chrome, Edge, Firefox, Opera oder Vivaldi.',
      permissionDenied:
        'Der MIDI-Zugriff wurde blockiert. Erlaube MIDI- und SysEx-Zugriff für diese Website und verbinde dich erneut. Akzeptiere in Firefox das angebotene Website-Berechtigungs-Add-on.',
      enableFailed:
        'MIDI konnte nicht gestartet werden. Prüfe die Geräteverbindung und versuche es erneut.',
      disconnectFailed: 'MIDI konnte nicht getrennt werden. Versuche es erneut.',
    },
    reconnectForSysex: 'MIDI mit SysEx neu verbinden',
    sysexRecovery:
      'Es wurden keine Bankdaten gesendet. Verbinde MIDI erneut und erlaube den SysEx-Zugriff, bevor du es noch einmal versuchst.',
    sysexWarningTitle: 'SysEx-Zugriff nicht verfügbar.',
    sysexWarningBody:
      'Bänke und Sounds können nicht übertragen werden. Trenne MIDI, stelle die Verbindung erneut her und erlaube bei der Abfrage den SysEx-Zugriff.',
    log: 'MIDI-Protokoll',
    closeLog: 'MIDI-Protokoll schließen',
    logOpenFailed:
      'Das MIDI-Protokoll konnte nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
    entries: 'Letzte MIDI-Protokolleinträge',
    hideData: 'Daten ausblenden',
    viewData: 'Daten anzeigen',
    bytes: '{{count, number}} Bytes',
    completeSysex: 'Vollständige SysEx-Nachricht',
    copied: 'Kopiert',
    copyHex: 'Hex-Daten kopieren',
    copyUnavailable: 'Kopieren nicht verfügbar',
    downloadLog: 'Protokoll herunterladen',
  },
  banks: {
    addBankHelp: 'Gib der Bank einen Namen und, wenn du möchtest, eine Beschreibung.',
    addBankSourceHelp: 'Woher sollen die Sounds der neuen Bank kommen?',
    addBankNamedTitle: 'Bank hinzufügen: „{{name}}“',
    addBankCatalogHelp: 'Wähle eine Sammlung und dann die Bank, mit der du beginnen möchtest.',
    addBankFileHelp: 'Wähle eine DX7-SysEx-Bankdatei im Standardformat mit 32 Stimmen.',
    addBankFileNoteFormat: 'Eine DX7-Standardbank mit 32 Stimmen in einer .syx-Datei',
    addBankFileNoteSeveral:
      'Enthält die Datei mehrere Bänke, wählst du als Nächstes, welche verwendet werden soll',
    addBankFileNotePrivacy: 'Die Datei wird in deinem Browser gelesen und geht nirgendwohin sonst',
    addBankFileBankHelp: 'Wähle, welche der Bänke in der Datei verwendet werden soll.',
    catalogSourceHint:
      'Yamaha-Werksbänke, die eigenen Sounds des FM1 und Sammlungen anderer Autoren.',
    uploadSourceHint: 'Eine DX7-SysEx-Bank im Standardformat mit 32 Stimmen von deinem Computer.',
    collections: 'Sammlungen',
    banksInCollection: 'Bänke in {{collection}}',
    collectionBanks: '{{count, number}} Bank',
    collectionBanks_other: '{{count, number}} Bänke',
    wizardBack: 'Zurück',
    wizardNext: 'Weiter',
    catalogSource: 'Aus dem DX7-Bankkatalog wählen',
    creatingBank: 'Wird erstellt…',
    soundSource: 'Soundquelle wählen',
    uploadSource: 'Eigene Bank hochladen',
    empty: 'Leer',
    importing: 'Importieren…',
    restoring: 'Wird zurückgesetzt…',
    catalogFactory: 'Werkssounds',
    catalogFm1Factory: 'FM-1-Werksvorlagen',
    import: 'DX7-Bank importieren…',
    moreActions: 'Bibliotheksaktionen',
    bankMenu: 'Aktionen für {{bank}}',
    patchMenu: 'Aktionen für {{slot}} {{name}}',
    bankInformation: 'Bankinformationen',
    bankInformationMenu: 'Bankinformationen…',
    bankInformationHelp: 'Bearbeite den Titel und die optionale Beschreibung dieser Bank.',
    download: 'Diese Bank herunterladen',
    downloadAll: 'SysEx-Bänke herunterladen (.zip)',
    restoreAll: 'Auf Werks-Sounds zurücksetzen…',
    sending: 'Senden…',
    send: 'An FM1 senden',
    sendSmk37: 'An das SMK-37 senden',
    bank: 'Bank {{bank}}',
    addBank: 'Neue Bank hinzufügen…',
    addBankTitle: 'Bank hinzufügen',
    bankName: 'Bankname',
    bankNameRequired: 'Gib einen Namen für die neue Bank ein.',
    chooseSysexFile: 'DX7-SysEx-Datei auswählen',
    createBank: 'Bank erstellen',
    addBankFailed: 'Die Bank konnte nicht erstellt werden.',
    destination: 'Zielbank',
    importFile: 'DX7-Bankdatei importieren',
    downloadTitle: '„{{bank}}“ als SysEx herunterladen',
    importFirst: 'Zuerst Bank {{bank}} importieren',
    deleteBank: 'Bank löschen',
    deleteBankMenu: 'Bank löschen…',
    deleteBankConfirm:
      '„{{name}}“ und alle enthaltenen Sounds löschen? Diese Aktion kann rückgängig gemacht werden.',
    sendTitle: 'Alle 32 Sounds senden und Zielbank am FM1 wählen',
    sentStatus: '„{{bank}}“ wurde gesendet. Wähle ihr Ziel am FM1.',
    sentStatusFmLab:
      '„{{bank}}“ wurde gesendet. FM Lab hat sie in der User-Bank gespeichert, auf der es steht.',
    notSent: 'Die Bank wurde nicht gesendet. Öffne das MIDI-Protokoll und versuche es erneut.',
    sendUnavailable:
      'Die Bank konnte nicht zum Senden vorbereitet werden. Lade die Seite neu und versuche es erneut.',
    importFailed: 'Import fehlgeschlagen.',
    restoreFailed:
      'Die Bänke konnten nicht auf die Werks-Sounds zurückgesetzt werden. Versuche es erneut.',
    bankUnavailable:
      'Diese Bank ist nicht mehr verfügbar. Schließe diesen Dialog und versuche es erneut.',
    catalogUnavailable:
      'Diese Soundbank konnte nicht heruntergeladen werden. Prüfe deine Verbindung und versuche es erneut.',
    fileErrors: {
      size: 'Diese Datei ist {{bytes, number}} Bytes groß und enthält keine vollständige DX7-Bank. Eine Bankdatei ist {{expected, number}} Bytes groß oder ein Vielfaches davon, wenn sie mehrere Bänke enthält.',
      tooLarge:
        'Diese Datei ist zu groß. Eine Bankdatei kann bis zu {{count, number}} DX7-Bänke enthalten.',
      format: 'Diese Datei ist keine Yamaha-DX7-Bank mit 32 Stimmen.',
      damaged: 'Diese Datei scheint beschädigt zu sein. Lade sie erneut herunter.',
      voiceFormat:
        'Diese Datei ist kein DX7-Sound. Wähle eine .syx-Datei, die genau einen Sound enthält.',
      voiceGotBank:
        'Diese Datei ist eine DX7-Bank mit 32 Voices. Um sie zu laden, wähle „DX7-Bank importieren…“ im Menü der Bank.',
    },
    exportFailed: 'Export fehlgeschlagen.',
    bulkExportFailed: 'Sammel-Export fehlgeschlagen.',
    gridTitle: 'Sound-Bänke',
    gridDescription: 'Importiere, bearbeite und sortiere jede Bank vor der Übertragung zum FM1.',
    search: 'Sounds suchen',
    noMatches: 'Keine Sounds entsprechen der Suche',
    searchResults: 'Suchergebnisse: „{{search}}“',
    sendFromSearch: 'Wählen Sie eine Bank, um sie an den FM1 zu senden',
    bankEmpty: 'Diese Bank ist leer',
    emptyHelp:
      'Lade die Demo-Bank oder importiere eine eigene Standard-DX7-SysEx-Bank mit 32 Voices.',
    loadDemo: 'Demo-Bank laden',
    editSelected: 'Bearbeiten',
    slotTitle: 'Klicken, um {{name}} auf dem FM1 zu spielen; Doppelklick zum Bearbeiten',
    sendOffline:
      'MIDI ist offline, daher bietet „An FM1 senden“ zuerst an, es online zu schalten. Bis dahin wählt ein Klick einen Sound nur aus.',
    sendNoOutput:
      'Kein MIDI-Ausgang ist gewählt, daher fragt „An FM1 senden“ zuerst nach einem. Bis dahin wählt ein Klick einen Sound nur aus.',
    sendUnidentified:
      'Firmware nicht erkannt: Der FM1 erhält eine einfache DX7-Bank und Sounds als ungespeicherte Änderungen.',
    slotOfflineTitle:
      'MIDI ist offline, ein Klick wählt {{name}} daher nur aus; Doppelklick zum Bearbeiten',
    slotEditBufferTitle:
      'Klicken, um {{name}} über den Bearbeitungspuffer des FM1 zu spielen; Doppelklick zum Bearbeiten',
    slotEditTitle: 'Doppelklicken oder Eingabetaste drücken, um {{name}} zu bearbeiten',
    sendPatch: '{{slot}} {{name}} an FM1 senden',
    auditioning: 'Vorhören',
    reorder: '{{name}} verschieben',
    reorderPatch: '{{slot}} {{name}} verschieben',
    moveEarlier: 'Nach vorn verschieben',
    menuOrder: 'Reihenfolge',
    menuTransfer: 'Übertragen',
    moveLater: 'Nach hinten verschieben',
    reorderTitle:
      'Zum Sortieren ziehen, oder auf eine Bank, um den Sound dorthin zu kopieren; bei Fokus mit Pfeiltasten sortieren',
    copySelected: 'Kopieren nach…',
    copyDialogTitle: '{{name}} kopieren',
    copyTargetBank: 'Bank',
    copyTargetSlot: 'Slot',
    copyReplaces:
      'Dadurch wird „{{name}}“ in {{slot}} ersetzt. Du kannst diese Aktion rückgängig machen.',
    copyAction: '{{slot}} ersetzen',
    copyAndEditAction: '{{slot}} ersetzen und bearbeiten',
    copyToEditHint: 'Um diesen Sound zu bearbeiten, kopiere ihn in eine deiner Bänke.',
    copyFailed: 'Der Sound konnte nicht kopiert werden.',
    swapAction: 'Mit {{slot}} tauschen',
    swapHint: 'Um „{{name}}“ zu behalten, tausche stattdessen: Er kommt nach {{slot}}.',
    swapFailed: 'Die Sounds konnten nicht getauscht werden.',
    addBankOpenFailed:
      'Die Optionen für eine neue Bank konnten nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
    copyOpenFailed:
      'Die Kopieroptionen konnten nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
    importPatchFile: 'Sound importieren…',
    receiveFromFm1: 'Vom FM1 empfangen…',
    downloadPatchFile: 'Sound herunterladen',
    bankFileUnavailable:
      'Bankdateien konnten nicht gelesen werden. Lade die Seite neu und versuche es erneut.',
    patchFileUnavailable:
      'Sounddateien konnten nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
    receivePatchUnavailable:
      'Sounds konnten nicht empfangen werden. Lade die Seite neu und versuche es erneut.',
    presetFileInexact:
      '„{{name}}“ lässt sich nicht exakt als Presets-Datei von Baud Girl speichern und wurde darum nicht heruntergeladen.',
    everywhere: {
      workspace: 'Deine Sound-Bänke',
      savedBanks: 'Gespeicherte Bänke',
      catalog: 'Weitere DX7-Sound-Bänke',
      play: '{{name}} aus {{origin}} spielen',
      playTitle:
        'Klicken, um {{name}} über den Bearbeitungspuffer des FM1 zu spielen; Doppelklick zum Kopieren und Bearbeiten',
      copy: '{{name}} in eine Bank kopieren',
      truncated:
        'Die ersten {{shown}} von {{total}} Treffern werden angezeigt. Gib mehr ein, um die Suche einzugrenzen.',
      loading: 'Weitere DX7-Sound-Bänke werden durchsucht…',
      loadFailed:
        'Gespeicherte Bänke und weitere DX7-Sound-Bänke konnten nicht durchsucht werden. Lade die Seite neu und versuche es erneut.',
      playFailed: 'Der Sound konnte nicht gespielt werden.',
      copiesHidden: 'Doppelte Sounds werden nicht angezeigt.',
    },
    slotVirtualAnalogTitle:
      'Klicken, um {{name}} auf dem FM1 auszuwählen; er spielt das dort gespeicherte Virtual-Analog-Preset',
    slotVirtualAnalogAddedTitle:
      '{{name}} ist ein Virtual-Analog-Preset und spielt nur aus den Bänken A bis D des FM1',
    slotEightBitTitle:
      'Klicken, um {{name}} auf dem FM1 auszuwählen; er spielt das dort gespeicherte 8-Bit-Preset',
    slotEightBitAddedTitle:
      '{{name}} ist ein 8-Bit-Preset und spielt nur aus den Bänken A bis D des FM1',
    virtualAnalogPatch: 'Virtual-Analog-Preset',
    eightBitPatch: '8-Bit-Preset',
    sentStatusWithInit:
      'Browser-Bank {{bank}} wurde gesendet, mit INIT VOICE anstelle ihres Virtual-Analog- oder 8-Bit-Presets. Wähle ihr Ziel am FM1.',
    sentStatusWithInitFmLab:
      'Browser-Bank {{bank}} wurde gesendet, mit INIT VOICE anstelle ihres Virtual-Analog- oder 8-Bit-Presets. FM Lab hat sie in der User-Bank gespeichert, auf der es steht.',
    sentStatusWithInit_other:
      'Browser-Bank {{bank}} wurde gesendet, mit INIT VOICE anstelle ihrer {{count, number}} Virtual-Analog- oder 8-Bit-Presets. Wähle ihr Ziel am FM1.',
    sentStatusWithInitFmLab_other:
      'Browser-Bank {{bank}} wurde gesendet, mit INIT VOICE anstelle ihrer {{count, number}} Virtual-Analog- oder 8-Bit-Presets. FM Lab hat sie in der User-Bank gespeichert, auf der es steht.',
    virtualAnalogInitNote:
      'Eine DX7-Bank hat keinen Platz für ein Virtual-Analog- oder 8-Bit-Preset, darum wird das dieser Bank als INIT VOICE gesendet.',
    virtualAnalogInitNote_other:
      'Eine DX7-Bank hat keinen Platz für Virtual-Analog- oder 8-Bit-Presets, darum werden die {{count, number}} dieser Bank als INIT VOICE gesendet.',
    fmPatch: 'FM-Sound',
    fmTag: 'FM',
    virtualAnalogTag: 'VA',
    eightBitTag: '8B',
    engineTitle: '{{engine}}\n{{action}}',
  },
  namedBanks: {
    saving: 'Wird gespeichert…',
    title: 'Meine gespeicherten Bänke',
    intro: 'Wähle eine gespeicherte Bank, die in „{{bank}}“ geladen wird.',
    saveCurrent: '„{{bank}}“ speichern',
    snapshotHelp: 'Erstellt eine unabhängige Kopie aller 32 Sounds und ihrer FM1-Effekte.',
    name: 'Bankname',
    namePlaceholder: 'z. B. Auftritt – Samstag',
    description: 'Beschreibung (optional)',
    descriptionPlaceholder: 'Notizen zu dieser Bank',
    save: 'Bank speichern',
    saveMenu: 'Bank speichern…',
    loadBank: 'Bank laden…',
    editDetails: 'Bankdetails bearbeiten',
    update: 'Details aktualisieren',
    savedBanks: 'Gespeicherte Bänke',
    count: '{{count, number}} gespeicherte Bank',
    count_other: '{{count, number}} gespeicherte Bänke',
    search: 'Gespeicherte Bänke durchsuchen',
    loading: 'Gespeicherte Bänke werden geladen…',
    empty: 'Noch keine gespeicherten Bänke. Speichere die ausgewählte Bank, um eine anzulegen.',
    noMatches: 'Keine gespeicherte Bank entspricht der Suche.',
    load: 'Laden',
    updatedAt: 'Aktualisiert am {{date}}',
    rename: '{{name}} bearbeiten',
    download: '{{name}} als SysEx herunterladen',
    downloadAction: 'SysEx-Datei herunterladen',
    duplicate: '{{name}} duplizieren',
    duplicateAction: 'Bank duplizieren',
    delete: '{{name}} löschen',
    deleteAction: 'Bank löschen',
    deleteConfirm: '„{{name}}“ dauerhaft aus diesem Browser löschen?',
    loadConfirm: 'Die 32 Sounds in „{{bank}}“ durch „{{name}}“ ersetzen?',
    replaceAction: 'Sounds ersetzen',
    conflict:
      'Diese gespeicherte Bank wurde in einem anderen Tab geändert oder gelöscht. Deine Eingaben bleiben hier erhalten. Lade die gespeicherten Bänke neu und öffne dann die Details erneut, um den aktuellen Stand zu prüfen.',
    reload: 'Gespeicherte Bänke neu laden',
    operationFailed: 'Der Vorgang für die gespeicherte Bank ist fehlgeschlagen.',
    openFailed:
      'Die gespeicherten Bänke konnten nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
    loadFailed: 'Gespeicherte Bänke konnten nicht aus dem Browserspeicher geladen werden.',
    damagedBanks:
      'Einige gespeicherte Bänke konnten nicht gelesen werden und sind ausgeblendet. Sie bleiben unverändert im Browserspeicher.',
    saved: '„{{name}}“ gespeichert.',
    updated: '„{{name}}“ aktualisiert.',
    downloaded: '„{{name}}“ heruntergeladen.',
    copied: '„{{name}}“ erstellt.',
    deleted: '„{{name}}“ gelöscht.',
    loaded: '„{{name}}“ in „{{bank}}“ geladen.',
    downloadedWithInit:
      '„{{name}}“ wurde heruntergeladen, mit INIT VOICE anstelle seines Virtual-Analog- oder 8-Bit-Presets.',
    downloadedWithInit_other:
      '„{{name}}“ wurde heruntergeladen, mit INIT VOICE anstelle seiner {{count, number}} Virtual-Analog- oder 8-Bit-Presets.',
  },
  backup: {
    fxPresets: 'FX-Presets',
    notInOlderBackup: 'Nicht enthalten (älteres Backup)',
    menuOtherFiles: 'Weitere Dateien',
    menuHeading: 'Sicherung',
    download: 'Sicherung herunterladen',
    restore: 'Aus Sicherung wiederherstellen…',
    lastBackup: 'Zuletzt gesichert: {{date}}',
    downloaded: 'Eine Sicherung deiner Bänke und gespeicherten Bänke wird heruntergeladen.',
    downloadedWithoutSavedBanks:
      'Eine Sicherung deiner Bänke wird heruntergeladen. Die gespeicherten Bänke konnten nicht gelesen werden und fehlen darin.',
    downloadedWithoutDamaged:
      'Eine Sicherung wird heruntergeladen. Einige gespeicherte Bänke konnten nicht gelesen werden und fehlen darin.',
    downloadedWithoutDamagedFx:
      'Eine Sicherung wird heruntergeladen. FX-Presets, die nicht gelesen werden konnten, fehlen darin.',
    downloadedWithoutBanksAndFx:
      'Eine Sicherung wird heruntergeladen. Gespeicherte Bänke und FX-Presets, die nicht gelesen werden konnten, fehlen darin.',
    unavailable:
      'Sicherungen konnten nicht geöffnet werden. Lade die Seite neu und versuche es erneut.',
    unavailableUnsaved:
      'Die Sicherung konnte nicht erstellt werden. Lass diesen Tab geöffnet, denn deine letzten Änderungen sind nicht gespeichert, und versuche es erneut.',
    restoreTitle: 'Aus Sicherung wiederherstellen',
    restoreIntro:
      'Wähle eine Datei, die mit „Sicherung herunterladen“ erstellt wurde. Nichts ändert sich, bevor du bestätigst.',
    chooseFile: 'Sicherungsdatei auswählen',
    reading: 'Sicherung wird gelesen…',
    backedUpAt: 'Gesichert',
    workspaceBanks: 'Bänke',
    patches: 'Sounds',
    savedBanks: 'Gespeicherte Bänke',
    toAdd: 'Werden hinzugefügt',
    alreadyHere: 'Schon vorhanden, bleiben',
    unreadable: 'Nicht lesbar',
    workspaceEffect:
      'Deine Bänke und alle ihre Sounds werden durch die aus der Sicherung ersetzt. Mit „Rückgängig“ in der Benachrichtigung danach holst du sie zurück.',
    savedBanksEffect:
      'Gespeicherte Bänke werden nur hinzugefügt. Eine Bank, die schon in diesem Browser liegt, bleibt unverändert, und „Rückgängig“ entfernt die hinzugefügten nicht.',
    fxPresetsEffect: 'FX-Presets werden hinzugefügt. Die bereits vorhandenen bleiben erhalten.',
    restoreAction: 'Sicherung wiederherstellen',
    restoring: 'Wird wiederhergestellt…',
    restored: 'Die Sicherung vom {{date}} wurde wiederhergestellt.',
    errors: {
      format:
        'Diese Datei ist keine Sicherung aus dieser App. Wähle eine .json-Datei, die mit „Sicherung herunterladen“ erstellt wurde.',
      newer:
        'Diese Sicherung stammt aus einer neueren Version der App. Lade die Seite neu, um sie zu aktualisieren, und versuche es erneut.',
      damaged:
        'Diese Sicherung ist beschädigt und kann nicht wiederhergestellt werden. Versuche eine andere Sicherungsdatei.',
      size: 'Diese Datei ist zu groß für eine Sicherung aus dieser App.',
      read: 'Die Datei konnte nicht gelesen werden. Wähle sie erneut aus.',
      restoreFailed:
        'Der Browserspeicher konnte die Wiederherstellung nicht abschließen, deshalb wurde deine Bibliothek nicht ersetzt. Bereits hinzugefügte gespeicherte Bänke aus dieser Sicherung bleiben erhalten.',
      restoreFxFailed:
        'Die FX-Presets aus dieser Sicherung konnten nicht gespeichert werden, deshalb wurde deine Bibliothek nicht ersetzt und keine FX-Presets hinzugefügt.',
      restoreFxFailedBanksKept:
        'Die FX-Presets aus dieser Sicherung konnten nicht gespeichert werden, deshalb wurde deine Bibliothek nicht ersetzt und keine FX-Presets hinzugefügt. Die gespeicherten Bänke aus dieser Sicherung wurden zuerst hinzugefügt und bleiben erhalten.',
    },
  },
  dx747Parts: {
    line: 'Part {{part}} ({{name}})',
    lineLayer: 'Part {{part}}, Layer {{layer}} von {{layers}} ({{name}})',
    partHelp:
      'Ein Sound, den du anklickst oder öffnest, geht an diesen Part auf Notenkanal {{channel}}, als ungespeicherte Änderung. Bei einem Part mit mehreren Layern ersetzt er den Layer, der auf dem FM1 gewählt ist; wähle dort einen anderen, um an ihn zu senden.',
    noPart: 'Kein Part auf Kanal {{channel}}',
    noPartHelp:
      'Kein DX747-Part hat den Notenkanal {{channel}}, deshalb werden keine Sounds gesendet. Wähle in den MIDI-Einstellungen den Kanal eines Parts als Notenkanal, oder gib einem Part auf dem FM1 Kanal {{channel}}.',
    helpLabel: 'DX747-Parts',
    sent: '„{{name}}“ an Part {{part}} gesendet.',
    sentLayer: '„{{name}}“ an Part {{part}}, Layer {{layer}} von {{layers}}, gesendet.',
  },
  officialOpenTracks: {
    sent: '„{{name}}“ an Spur {{track}} gesendet. Speichere das Projekt auf dem FM1, um ihn zu behalten.',
    noTrack:
      'Der Notenkanal {{channel}} erreicht keine Spur, deshalb wurde der Sound nicht gesendet. Open spielt die Spuren 1 bis 7 auf den Kanälen 1 bis 7 und Spur 8 auf Kanal 10: Wähle einen davon in den MIDI-Einstellungen als Notenkanal.',
    notDx7:
      'Spur {{track}} spielt {{engine}} und kann keinen Sound aufnehmen, deshalb wurde nichts gesendet. Stelle Spur {{track}} am FM1 auf DX7, oder wähle den Notenkanal einer Spur, die DX7 spielt.',
    unread:
      'Der FM1 hat nicht gemeldet, welche Engine Spur {{track}} spielt, deshalb wurde der Sound nicht gesendet. Prüfe, ob der FM1 verbunden ist, und versuche es dann erneut.',
    sentSmk37:
      '„{{name}}“ an Spur {{track}} gesendet. Speichere das Projekt auf dem SMK-37, um ihn zu behalten.',
    notDx7Smk37:
      'Spur {{track}} spielt {{engine}} und kann keinen Sound aufnehmen, deshalb wurde nichts gesendet. Stelle Spur {{track}} am SMK-37 auf DX7, oder wähle den Notenkanal einer Spur, die DX7 spielt.',
    unreadSmk37:
      'Das SMK-37 hat nicht gemeldet, welche Engine Spur {{track}} spielt, deshalb wurde der Sound nicht gesendet. Prüfe, ob das SMK-37 verbunden ist, und versuche es dann erneut.',
  },
  attract: {
    pressAnyKey: 'BELIEBIGE TASTE DRÜCKEN',
    switchOff: 'Den Bildschirmschoner schaltest du unter Einstellungen ⋮ aus',
  },
} as const
