import fxPresets from './pt-BR-fx-presets'

export default {
  ...fxPresets,
  dialogs: {
    bankTitle: 'Escolha o banco de destino no FM1',
    bankIntro:
      'Quando o FM1 estiver pronto, inicie a transferência SysEx e conclua a importação no aparelho.',
    bankClose: 'Fechar instruções de seleção',
    bankStep1: 'Aguarde a tela de seleção de banco aparecer no FM1.',
    bankStep2:
      'Gire o botão 1, 2, 3 ou 4 para escolher o banco A, B, C ou D, ou gire SELECT para a esquerda para cancelar.',
    bankStep3: 'O FM1 salva os 32 sons assim que você escolhe um banco.',
    bankFm1VaStep1:
      'O FM1 pergunta “Replace Bank A?” e começa no banco A, seja qual for o banco enviado.',
    bankFm1VaStep2: 'Gire ALGORITHM até a pergunta indicar o banco de destino: A, B, C ou D.',
    bankFm1VaStep3:
      'Gire SELECT até Replace e pressione SEL para salvar os 32 sons, ou pressione HOME para cancelar. Eles também substituem de forma permanente os presets de fábrica desse banco.',
    bankFm1VaNote:
      'Se o seu FM1 usa o firmware da Baud Girl, ele pergunta “Replace Bank A?” e começa no banco A. Gire ALGORITHM até o banco de destino, depois SELECT até Replace, e pressione SEL.',
    bankOfficialOpenTitle: 'O firmware Open da M-VAVE ignora bancos DX7, então nenhum é enviado',
    bankSmk37Title: 'O SMK-37 salvaria um banco sobre seus presets, então nenhum é enviado',
    bankFmLabTitle: 'Escolha o banco de usuário no FM1 antes de enviar',
    bankFmLabStep1:
      'No FM1, gire PRESETS até um som do banco de usuário que você quer substituir, de U1 a U8.',
    bankFmLabStep2:
      'Envie o banco. Ele substitui os 32 sons desse banco ou, a partir de um som de fábrica, os do banco de usuário em que você salvou por último.',
    bankFmLabStep3: 'O FM Lab salva os 32 sons na hora e mostra RECEIVED.',
    bankDx747Title: 'O DX747 não aceita bancos por MIDI, então nenhum é enviado',
    bankFeluccaNote:
      'O Felucca ignora bancos DX7, então enviar este banco não altera os presets dele.',
    bankFeluccaOrSloopNote:
      'O Felucca e o SLOOP ignoram bancos DX7, então enviar este banco não altera os presets do FM1.',
    bankFm1VaImage:
      'Tela do FM1 com o firmware da Baud Girl perguntando “Replace Bank A?”, com Cancel e Replace',
    bankImage:
      'Tela do FM1 com o firmware da M-VAVE mostrando “32 Voice Save To …” acima dos bancos A, B, C e D',
    midiTitle: 'Conecte o MIDI para enviar este banco',
    midiIntro: 'O FM1 deve estar conectado como saída MIDI antes que um banco seja enviado.',
    midiClose: 'Fechar mensagem de conexão MIDI',
    midiSteps: 'Ative o MIDI online aqui e permita o acesso MIDI se o navegador pedir.',
    midiChooseOutput: 'O MIDI está online. Escolha o FM1 como saída.',
    midiReady: 'O MIDI está online. Confira se a saída é o FM1 e envie.',
    midiConnect: 'Ativar MIDI online',
    midiIdentifying: 'Aguardando o FM1 informar qual firmware usa',
    restoreTitle: 'Redefinir para os sons de fábrica?',
    restoreIntro: 'Isso substitui os quatro bancos. Você pode desfazer a redefinição logo depois.',
    restoreClose: 'Fechar redefinição',
    restoreDetails:
      'Os bancos A, B, C e D serão redefinidos respectivamente com os bancos 1, 2, 3 e 4 do FM-1, os sons que vêm de fábrica no FM1.',
    restoreAction: 'Redefinir quatro bancos',
    sourcesTitle: 'Encontrar bancos DX7',
    sourcesIntro:
      'Baixe um banco SysEx DX7 de 32 vozes (.syx), volte aqui e escolha “Importar banco DX7…”.',
    sourceDescriptions: {
      yamahaBlackBoxes: 'Cartuchos de fábrica do DX7 e bancos SysEx.',
      bobbyBlues: 'Coleção antiga de sons e bancos do DX7.',
      soundarchive: 'Seleção de bancos SysEx de DX7, TX816 e TX802.',
      fm1FactoryPresets:
        'As predefinições originais do FM-1, recuperadas da ferramenta de restauração da M-VAVE. Também no catálogo de bancos.',
    },
    sourcesClose: 'Fechar fontes de bancos',
    sourcesSubmit: 'Programou seu próprio banco DX7?',
    sourcesSubmitLink: 'Ofereça-o para o catálogo de bancos',
  },
  controlHelp: {
    algorithm:
      'Escolhe como os seis operadores são conectados. Os operadores de baixo são portadoras que você ouve diretamente; os de cima mudam o timbre dos operadores abaixo deles.',
    feedback:
      'Realimenta parte de um operador nele mesmo. Valores altos adicionam harmônicos mais brilhantes e ásperos e podem ficar ruidosos.',
    pitchEnvelope:
      'Muda a afinação ao longo de cada nota. As quatro taxas controlam a rapidez de cada etapa; os quatro níveis definem a afinação alcançada em cada etapa.',
    pitchEnvelopePresets:
      'Substitui as oito taxas e níveis por uma forma inicial. Plana remove qualquer movimento de afinação; as outras adicionam um pico rápido, um ataque que cai, uma subida ou uma queda ao soltar. Desfazer restaura o envelope anterior.',
    effectPresets:
      'Ajusta os controles deste efeito a um ponto de partida. Ligue o efeito para escolher um. Os outros efeitos não mudam, e Desfazer restaura as configurações anteriores.',
    oscillatorSync:
      'Reinicia todos os operadores na mesma posição da forma de onda a cada nota. Ligado, o ataque fica mais consistente; desligado, o som pode ficar mais orgânico.',
    lfoSync:
      'Reinicia o LFO a cada nova nota. Ligado, a modulação se repete de forma consistente; desligado, cada nota entra no LFO que roda sem parar.',
    lfoWave:
      'Escolhe a forma repetida usada no vibrato e no tremolo. A senoidal é suave, a quadrada alterna entre dois valores e o sample & hold é aleatório.',
    lfoSpeed:
      'Define a velocidade de ciclo do LFO. Aumente para um vibrato ou tremolo mais rápido.',
    lfoDelay:
      'Atrasa o LFO depois que a nota começa, para que o vibrato ou tremolo entre aos poucos em vez de começar na hora.',
    pitchModDepth:
      'Define a quantidade máxima de movimento de afinação do LFO. A sensibilidade de modulação de afinação de cada som determina quanto disso é ouvido.',
    ampModDepth:
      'Define a quantidade máxima de movimento de volume do LFO. A sensibilidade de modulação de amplitude de cada operador determina quanto ele responde.',
    pitchModSensitivity:
      'Controla a intensidade com que o som inteiro responde à modulação de afinação do LFO. Valores mais altos criam um vibrato mais amplo.',
    transpose:
      'Move o som inteiro para cima ou para baixo em semitons, sem mudar as teclas que você toca.',
    operator:
      'Um operador é um oscilador com seu próprio envelope. As portadoras produzem o som audível; os moduladores transformam outro operador para criar harmônicos.',
    outputLevel:
      'Define a intensidade deste operador. Numa portadora, muda principalmente o volume; num modulador, muda o brilho e a complexidade harmônica.',
    amplitudeEnvelope:
      'Molda este operador ao longo do tempo. Arraste para a esquerda ou direita para mudar a rapidez com que uma etapa é alcançada, e para cima ou para baixo para mudar seu nível. Nos moduladores, molda o brilho em vez do volume.',
    oscillatorMode:
      'Ratio acompanha o teclado e é ideal para harmônicos afinados. Fixa usa uma frequência constante, útil para sons metálicos, ruidosos ou percussivos.',
    coarse:
      'Define a relação de frequência principal no modo Ratio, ou a faixa de frequência geral no modo Fixa. Relações inteiras costumam soar harmônicas.',
    fine: 'Ajusta com precisão a frequência do operador entre os valores de ajuste grosso. Pequenas mudanças podem adicionar novos harmônicos ou batimentos.',
    ratioEntry:
      'Digite a relação desejada, por exemplo 3,5. Grosso e Fino passam para a relação mais próxima que o FM1 consegue tocar, e o campo a mostra.',
    fixedFrequencyEntry:
      'Digite a frequência desejada em hertz, por exemplo 440 ou 1,2k. Grosso e Fino passam para a frequência mais próxima que o FM1 consegue tocar, e o campo a mostra.',
    detune:
      'Desloca levemente este operador da afinação exata. Pouco deixa o som mais encorpado; diferenças maiores criam batimentos ou dissonância.',
    breakpoint:
      'Escolhe a nota do teclado onde o escalonamento de nível esquerdo e o direito se encontram. O escalonamento muda o nível deste operador ao longo do teclado.',
    leftDepth: 'Define quanto o nível deste operador muda nas notas abaixo do ponto de divisão.',
    rightDepth: 'Define quanto o nível deste operador muda nas notas acima do ponto de divisão.',
    curve:
      'Escolhe a direção e a forma da mudança de nível a partir do ponto de divisão. Linear muda de forma constante; exponencial muda com mais força perto de uma das pontas.',
    rateScaling:
      'Faz o envelope deste operador correr mais rápido nas notas agudas, como o decaimento mais curto de muitos instrumentos acústicos.',
    velocity:
      'Define o quanto a velocidade da tecla muda o nível deste operador. Nas portadoras afeta o volume; nos moduladores, o brilho.',
    ampModSensitivity:
      'Define o quanto este operador responde à modulação de amplitude do LFO. Numa portadora cria tremolo; num modulador dá movimento ao timbre.',
  },
  effectHelp: {
    Filter:
      'Remove partes do espectro de frequências. Use para escurecer, deixar mais fino ou remodelar o som FM final.',
    Reverb: 'Adiciona reflexões de sala simuladas, dando ao som sensação de espaço e distância.',
    Delay:
      'Repete o som depois de um curto intervalo. O decaimento, parecido com realimentação, controla quanto tempo os ecos continuam.',
    Distortion:
      'Adiciona saturação e harmônicos extras. Pode deixar sons suaves mais densos ou sons agressivos mais intensos.',
    Chorus: 'Adiciona cópias levemente deslocadas do som para dar amplitude e movimento.',
    Phaser: 'Varre uma série de entalhes pelo som, criando um caráter oco e em movimento.',
    Bitcrush:
      'Arredonda o som para menos níveis e o amostra com menos frequência, para um caráter granulado e lo-fi. Só o firmware da Baud Girl a partir do FM-1_096 o toca. Nenhuma mensagem MIDI o define, então ele é ouvido quando o som é gravado no FM1 com Enviar ao FM1 ou Gravar sons no FM1.',
  },
  effectParameterHelp: {
    'Filter Type':
      'Escolhe o que o filtro mantém: o passa-baixas mantém os graves, o passa-altas os agudos e o passa-faixa uma faixa intermediária.',
    'Filter Cutoff':
      'Define a frequência a partir da qual o filtro atua, de cerca de 100 Hz em 0 a 20 kHz em 107. O efeito audível depende do tipo de filtro escolhido.',
    'Filter Resonance':
      'Realça as frequências ao redor do corte. Valores mais altos soam mais agudos e marcados.',
    'Reverb Space': 'Escolhe o caráter do espaço simulado: sala, salão ou placa brilhante.',
    'Reverb Decay': 'Define quanto tempo dura a cauda da reverberação.',
    'Reverb Mix': 'Equilibra o som seco e a reverberação. Em 0% você ouve apenas o som original.',
    'Delay Decay':
      'Define quanto de cada eco volta para o delay. Valores mais altos dão mais repetições antes de sumirem.',
    'Delay Rate':
      'Define o tempo entre os ecos. Valores mais altos os aproximam, de cerca de 0,8 segundo em 0 a 0,1 segundo em 100.',
    'Delay Mix': 'Equilibra o som seco e os ecos. Em 0% você ouve apenas o som original.',
    'Distortion Gain':
      'Controla a força com que o sinal alimenta a distorção. Valores mais altos adicionam mais saturação e harmônicos.',
    'Distortion Tone': 'Ajusta o brilho do som distorcido.',
    'Distortion Level':
      'Define o volume de saída depois da distorção, útil para igualar o volume sem o efeito.',
    'Distortion Type':
      'Escolhe como a distorção molda o som no firmware da Baud Girl. Clipagem suave, a original da M-VAVE, arredonda os picos; clipagem dura os corta retos para um som mais áspero; Foldback os dobra de volta para um timbre mais brilhante e metálico. Nenhuma mensagem MIDI o define, então ele é ouvido quando o som é gravado no FM1 com Enviar ao FM1 ou Gravar sons no FM1.',
    'Chorus Frequency':
      'Define a velocidade de ciclo do movimento do chorus, de cerca de 0,1 a 1 Hz.',
    'Chorus Depth':
      'Define até onde vai o movimento de afinação do chorus. Valores mais altos soam mais amplos e evidentes.',
    'Chorus Mix': 'Equilibra o som seco e o sinal com chorus.',
    'Phaser Frequency':
      'Define a velocidade de ciclo da varredura do phaser, de cerca de 0,5 a 6 Hz.',
    'Phaser Depth': 'Define a amplitude e a intensidade da varredura do phaser.',
    'Phaser Mix': 'Equilibra o som seco e o sinal com phaser.',
    'Bitcrush Bits':
      'Define para quantos níveis a onda é arredondada, de 16, que soa limpo, até 1. Um som baixo pode sumir nos valores mais baixos.',
    'Bitcrush Sample Rate':
      'Define com que frequência o som é amostrado, de 300 Hz a 44,1 kHz. Taxas baixas acrescentam harmônicos ásperos e metálicos.',
    'Bitcrush Mix': 'Equilibra o som limpo com o triturado. Em 0% você ouve só o som original.',
  },
  distortionType: {
    softClip: 'Clipagem suave',
    hardClip: 'Clipagem dura',
    foldback: 'Foldback',
    unknown: 'Desconhecido ({{value, number}})',
    noRecord: 'Este som não veio do FM1, então usa o tipo do preset sobre o qual for gravado.',
    otherFirmware:
      'Guardado para o firmware da Baud Girl: {{type}}. Este FM1 usa a própria distorção no lugar.',
  },
  bitcrush: {
    hertz: '{{value}}Hz',
    kilohertz: '{{value}}k',
    noRecord: 'Este som não veio do FM1, então usa o Bitcrush do preset sobre o qual for gravado.',
    otherFirmware:
      'Guardado para o firmware da Baud Girl a partir do FM-1_096: o Bitcrush está ligado. Este FM1 não o toca.',
  },
  effectOrder: {
    menu: 'Ações para {{effect}}',
    dragTitle:
      'Arraste para mudar em que ponto do caminho do som fica este efeito, o primeiro no alto à esquerda. Pelo teclado, pressione Espaço e depois as setas. A nova ordem é ouvida quando o som é gravado no FM1.',
    noRecord: 'Este som não veio do FM1, então usa a ordem do preset sobre o qual for gravado.',
    otherFirmware:
      'Guardado para o firmware da Baud Girl: uma ordem de efeitos alterada. Este FM1 toca os efeitos na própria ordem.',
  },
  knobChoices: {
    title: 'Knobs de controle em tempo real',
    knob: 'Knob {{number}}',
    assign: 'Atribuir {{parameter}} a um knob',
    assignHeading: 'Atribuir {{parameter}} a',
    assigned: 'Já atribuído',
    replaces: 'Substitui {{choice}}',
    help: 'Escolhe o que cada um dos quatro knobs do FM1 controla neste som, entre os oito ajustes do seu motor. A escolha é salva com o som e chega ao FM1 quando você o grava com Enviar ao FM1 ou Gravar sons no FM1.',
    noRecord: 'Este som não veio do FM1, então usa os knobs do preset sobre o qual for gravado.',
    fm: {
      brightness: 'Brilho',
      feedback: 'Realimentação',
      attack: 'Ataque',
      decay: 'Decaimento',
      release: 'Liberação',
      vibrato: 'Vibrato',
      lfoSpeed: 'Velocidade LFO',
      cutoff: 'Corte',
    },
    virtualAnalog: {
      cutoff: 'Corte',
      resonance: 'Ressonância',
      filterEnvelope: 'Envelope do filtro',
      filterDecay: 'Decaimento do filtro',
      shape: 'Forma',
      super: 'Super',
      detune: 'Desafinação',
      lfoToCutoff: 'LFO no corte',
    },
    eightBit: {
      drumDecay: 'Decaimento da bateria',
      bassArpeggio: 'Arpejo do baixo',
      leadArpeggio: 'Arpejo do lead',
      leadDecay: 'Decaimento do lead',
      leadArpSpeed: 'Velocidade do arpejo do lead',
      leadVibrato: 'Vibrato do lead',
      leadRelease: 'Liberação do lead',
      bassDecay: 'Decaimento do baixo',
    },
  },
  eightBit: {
    help: {
      drumPreset:
        'Um tambor do kit do próprio FM1 como ponto de partida para este. O nível dele não muda.',
      partPreset:
        'Um timbre de partida para esta parte: onda, sequência de ciclo e forma de cada nota. O arpejo, a oitava, o nível e o modo monofônico não mudam.',
      key: 'Coloca as duas partes numa tonalidade, então cada tecla toca o acorde que lhe cabe na escala. Em Off, cada parte toca o seu arpejo. A primeira tonalidade de um som tira o acorde e o padrão de cada parte do seu arpejo, como faz o FM1.',
      accidentals:
        'O que tocam as cinco teclas fora da escala. Borrowed faz de cada uma a fundamental de um acorde de fora da escala; Leading, a terça de um acorde maior que leva à tecla de cima.',
      voicing:
        'From Key começa cada acorde na tecla que você toca. Close mantém as notas de cada acorde dentro de uma oitava acima da tônica, então menos notas mudam entre acordes.',
      leadFollows:
        'Em Bass, o lead pega o acorde da última tecla de baixo que você tocou, então uma mão toca a progressão sob a outra.',
      arpSync:
        'Key começa cada arpejo quando sua tecla desce. Beat põe todos os passos de arpejo numa mesma grade no andamento, ou nos passos de um padrão que está tocando.',
      tone: 'Raw é a onda emulada pura. Smooth suaviza cada borda e passa o som pelos filtros de saída do console.',
      tuning:
        'Exact toca cada nota afinada. Chip usa só as alturas que o console conseguia gerar, o que desafina no alto do teclado.',
      drums: 'Doze tambores nas teclas F0 a E1. Escolha um para editá-lo.',
      drumDecay:
        'Deixa todos os tambores mais longos ou mais curtos de uma vez, mantendo as diferenças. Em 50, cada um soa pelo seu próprio decaimento.',
      choke:
        'Um tambor do grupo A, B ou C corta qualquer outro do seu grupo que ainda esteja soando, como um chimbal fechado corta um aberto.',
      snap: 'Um jato de ruído sob o tom, que faz um golpe soar como caixa.',
      sweep: 'Quanto a altura desce ou sobe enquanto a nota soa. Em 0, ela fica parada.',
      dutySequence:
        'Muda a largura de uma onda de pulso enquanto a nota soa, para dar movimento a um canal. Só age nas quatro ondas Pulse.',
      arpeggio:
        'O acorde que uma tecla toca nota por nota enquanto o som não tem tonalidade. User toca os passos do arpejo próprio.',
      chord:
        'Quais notas da escala cada tecla toca. Não é tocado com o padrão User, cujos passos escolhem as notas.',
      pattern:
        'A ordem em que as notas do acorde tocam, contadas a partir da mais grave. Off toca só a tecla.',
      noteEngine:
        'Auto-Arp toca o acorde da parte nota por nota. Auto-Chord toca suas notas juntas, até quatro.',
      userArpeggio:
        'Oito passos em semitons a partir da tecla que você toca, de −12 a +18. Um passo além de +18 mostra End e volta ao primeiro passo.',
      glide:
        'Quanto tempo a altura leva para deslizar até a próxima nota. Precisa do modo monofônico.',
    },
    drumPresets: {
      kick: 'Bumbo',
      snare: 'Caixa',
      noiseSnare: 'Caixa de ruído',
      rim: 'Aro',
      closedHat: 'Chimbal fechado',
      openHat: 'Chimbal aberto',
      metalHat: 'Chimbal metálico',
      crash: 'Crash',
      lowTom: 'Tom grave',
      midTom: 'Tom médio',
      highTom: 'Tom agudo',
      blip: 'Blip',
    },
    partPresets: {
      triangle: 'Baixo triangular',
      pulse: 'Lead de pulso',
      square: 'Quadrada',
      pluck: 'Pinçado',
      wobble: 'Wobble',
      sweep: 'Varredura',
      gbBass: 'Baixo GB',
      organ: 'Órgão',
      bell: 'Sino',
      pad: 'Pad suave',
    },
    starters: {
      console: {
        name: 'Console',
        description:
          'O kit do próprio FM1, um baixo triangular e um lead de pulso, pelos filtros do console.',
      },
      rawChip: {
        name: 'Chip cru',
        description:
          'O kit com um baixo de onda quadrada e um lead com varredura, cru e afinado como o chip.',
      },
      gameBoy: {
        name: 'Game Boy',
        description: 'O kit com as ondas de baixo e de sino do Game Boy.',
      },
      arpLead: {
        name: 'Lead arpejado',
        description:
          'Um baixo pinçado sob um lead quadrado que toca um arpejo maior rápido enquanto o som não tem tonalidade.',
      },
    },
    key: 'Tonalidade',
    partSetting: '{{setting}} de {{part}}',
    keySettings: 'Ajustes que seguem a tonalidade',
    scale: 'Escala',
    accidentals: 'Acidentes',
    voicing: 'Disposição',
    leadFollows: 'Lead segue',
    arpSync: 'Sincronia do arpejo',
    tone: 'Timbre',
    tuning: 'Afinação',
    drums: 'Bateria',
    drumsLevel: 'Nível da bateria',
    drumDecay: 'Decaimento da bateria',
    drum: 'Tambor',
    drumHeading: 'Tambor {{drum}}',
    wave: 'Onda',
    choke: 'Corte',
    pitch: 'Altura',
    sweep: 'Varredura',
    decay: 'Decaimento',
    level: 'Nível',
    snap: 'Estalo',
    bass: 'Baixo',
    lead: 'Lead',
    dutySequence: 'Sequência de ciclo',
    dutySequenceUnheard:
      'Uma sequência de ciclo só muda as quatro ondas Pulse, então nesta parte ela não é ouvida.',
    arpeggio: 'Arpejo',
    chord: 'Acorde',
    pattern: 'Padrão',
    arpSpeed: 'Velocidade do arpejo',
    noteEngine: 'Motor de notas',
    userArpeggio: 'Arpejo próprio',
    step: 'Passo {{step}}',
    vibrato: 'Vibrato',
    glide: 'Portamento',
    octave: 'Oitava',
    mono: 'Monofônico',
    initPatch: 'Inicializar',
    initPatchHelp: 'O preset 8-Bit vazio do próprio FM1. Efeitos desligados.',
    live: 'O envelope, o LFO e os efeitos tocam ao vivo. O resto é ouvido quando o som é gravado no FM1.',
    liveVoice:
      'Quase todos os ajustes tocam ao vivo. A onda, a sequência de ciclo e o arpejo de cada parte, e a tonalidade, são ouvidos quando o som é gravado no FM1.',
    noFirmware:
      'O modo ao vivo exige o firmware da Baud Girl FM-1_096 ou posterior e o MIDI ligado. Até lá, as mudanças são ouvidas quando o som é gravado no FM1.',
  },
  virtualAnalog: {
    help: {
      waveform:
        'A onda básica do oscilador. A senoide é suave, a dente de serra é brilhante e zumbida, a triangular fica entre as duas, e a quadrada é oca, mas mais dura que a senoide.',
      super:
        'Acrescenta mais seis cópias da onda em volta da escolhida. Aumente também a desafinação para abri-las num som denso, como um supersaw.',
      detune:
        'O quanto as cópias acrescentadas pelo Super se afastam em altura. Não faz nada enquanto o Super está em 0.',
      drift:
        'Desafina levemente cada nota, como fazem osciladores antigos. Na metade de cima, fica instável de propósito.',
      sub: 'Acrescenta uma onda quadrada uma oitava abaixo de cada nota, para dar peso.',
      noise: 'Mistura chiado à onda.',
      pwm: 'Varia a largura da onda quadrada para que o timbre se mova sozinho. Só funciona com a forma de onda quadrada.',
      filterType:
        'Que parte do som o filtro remove. O passa-baixa tira os agudos, suave em 12 dB ou íngreme em 24 dB; o passa-banda mantém uma faixa em torno do corte; o passa-alta tira os graves.',
      cutoff: 'A frequência a partir da qual o filtro age. Abaixe-a para escurecer o som.',
      resonance: 'Realça o som bem no corte, até o filtro assobiar.',
      filterEnvelope: 'O quanto o envelope próprio do filtro move o corte a cada nota.',
      filterDecay:
        'Quanto tempo dura o movimento do envelope do filtro. Curto, com bastante envelope, faz um som pinçado.',
      filterShape: 'Como é o movimento do envelope do filtro, da subida à descida.',
      filterVelocity: 'O quanto tocar mais forte abre o corte. O volume não muda.',
      keyTracking:
        'O quanto o corte acompanha as notas que você toca mais acima no teclado. Enquanto está ativo, o gráfico esboça o filtro para as três teclas acesas, as duas externas como curvas tracejadas da sua cor.',
      lfoToCutoff: 'O quanto o LFO move o corte.',
      level: 'O volume deste som em relação aos outros, cerca de 0,74 dB por passo.',
      velocityToLevel:
        'O quanto uma nota fica mais alta quando você toca mais forte. Em 0, todas as notas têm o mesmo volume.',
      mono: 'Toca uma nota por vez. Uma tecla nova assume a que está presa sem um novo ataque.',
      envelope:
        'Um ataque, decaimento, sustentação e liberação para o som todo enquanto está ativado. Arraste seus pontos ou seus faders. A liberação apaga uma nota em 0,1 segundo em 0 e em 2 segundos em 100. Aumente a sustentação ao ativá-lo, pois em 0 uma nota segurada é curta.',
    },
    oscillator: 'Oscilador',
    waveform: 'Forma de onda',
    waveforms: {
      sine: 'Senoide',
      saw: 'Dente de serra',
      triangle: 'Triangular',
      square: 'Quadrada',
    },
    super: 'Super',
    detune: 'Desafinação',
    drift: 'Deriva',
    sub: 'Sub',
    noise: 'Ruído',
    pwm: 'PWM',
    filter: 'Filtro',
    filterType: 'Tipo de filtro',
    filterTypes: {
      lowPass12: 'Passa-baixa 12 dB',
      lowPass24: 'Passa-baixa 24 dB',
      bandPass: 'Passa-banda',
      highPass: 'Passa-alta',
    },
    cutoff: 'Corte',
    resonance: 'Ressonância',
    filterEnvelope: 'Quantidade de envelope',
    filterDecay: 'Decaimento do envelope',
    filterShape: 'Forma do envelope',
    filterVelocity: 'Velocidade',
    keyTracking: 'Acompanhamento de teclado',
    keyTrackingNote: 'Dó{{octave}}',
    lfoToCutoff: 'LFO no corte',
    level: 'Nível',
    velocityToLevel: 'Velocidade no nível',
    mono: 'Monofônico',
    lfo: 'LFO',
    envelope: 'Envelope',
    attack: 'Ataque',
    decay: 'Decaimento',
    sustain: 'Sustentação',
    release: 'Liberação',
    noProgram:
      'Este som não está nos bancos A–D. As mudanças são ouvidas quando ele é gravado no FM1.',
    noFirmware:
      'O modo ao vivo exige o firmware da Baud Girl FM-1_086 ou posterior e o MIDI ligado. Até lá, as mudanças são ouvidas quando o som é gravado no FM1.',
    otherEngine:
      'O preset {{preset}} do FM1 não é Virtual Analog, então as mudanças não são enviadas. Elas são ouvidas quando o som é gravado no FM1.',
    readFailed:
      'O FM1 não respondeu sobre o preset {{preset}}, então as mudanças não são enviadas. Elas são ouvidas quando o som é gravado no FM1.',
    presets: 'Predefinições de som',
    initPatch: 'Inicializar',
    initPatchHelp: 'Onda dente de serra simples, filtro aberto. Efeitos desligados.',
    randomiseHelp: 'Som novo. Mantém nome, nível e efeitos.',
    presetOptions: {
      'super-saw': {
        name: 'Superserra',
        description: 'Serras desafinadas, chorus e reverb de salão.',
      },
      'mono-bass': {
        name: 'Baixo mono',
        description: 'Quadrada e sub, uma nota por vez.',
      },
      'filter-pluck': {
        name: 'Pinçado filtrado',
        description: 'Varredura curta de filtro, eco e sala pequena.',
      },
      'warm-pad': {
        name: 'Pad quente',
        description: 'Ataque lento, deriva suave e reverb de salão.',
      },
      'pulse-strings': {
        name: 'Cordas de pulso',
        description: 'Onda quadrada em movimento, chorus e reverb.',
      },
      'vibrato-lead': {
        name: 'Solo com vibrato',
        description: 'Uma nota por vez, vibrato atrasado e eco.',
      },
    },
  },
  ui: {
    drag: {
      cancelled: 'O movimento de {{name}} foi cancelado.',
      dropped: '{{name}} foi solto sobre {{target}}.',
      droppedInPlace: '{{name}} foi solto onde estava.',
      instructions:
        'Para mover um item, foque a alça dele e pressione Espaço ou Enter. Use as setas para movê-lo e pressione Espaço ou Enter para soltá-lo, ou Esc para cancelar.',
      over: '{{name}} está sobre {{target}}.',
      pickedUp: '{{name}} foi pego.',
      roleDescription: 'item reordenável',
      slotInstructions:
        'Para mover um som, foque a alça dele e pressione Espaço ou Enter. Use as setas para movê-lo e pressione Espaço ou Enter para soltá-lo, ou Esc para cancelar. Arrastado para a aba de um banco, o som é copiado para esse banco; “Copiar para…” no menu dele faz o mesmo pelo teclado.',
    },
    auditionGroup: 'Audição do operador {{number}}',
    mute: 'Silenciar',
    unmute: 'Ativar som',
    solo: 'Solo',
    unsolo: 'Desativar solo',
    auditionAction: '{{action}} o operador {{number}} para audição',
    auditionTemporary: '{{action}} temporariamente o operador {{number}}',
    auditionConnect: '{{action}} o operador {{number}}; conecte o MIDI para ouvir as alterações',
    operatorOutput: 'Nível de saída do operador {{number}}',
    oscillator: 'Oscilador',
    mode: 'Mode',
    coarse: 'Grosso',
    fine: 'Fino',
    detune: 'Desafinação',
    ratioEntry: 'Ratio',
    fixedFrequencyEntry: 'Frequência (Hz)',
    ratioEntryInvalid: 'Digite a relação como um número, por exemplo 3,5.',
    fixedFrequencyEntryInvalid: 'Digite a frequência em hertz, por exemplo 440.',
    ratioScopeHint: 'Arraste para os lados para mudar a relação. Segure Shift para mudar Fino.',
    frequencyScopeHint:
      'Arraste para os lados para mudar a frequência. Segure Shift para passos menores.',
    keyboardScaling: 'Escalonamento do teclado',
    breakpoint: 'Ponto de divisão',
    left: 'Esquerda',
    right: 'Direita',
    leftDepth: 'Profundidade esquerda',
    rightDepth: 'Profundidade direita',
    rateScaling: 'Escalonamento de taxa',
    leftCurve: 'Curva esquerda',
    rightCurve: 'Curva direita',
    velocity: 'Velocidade',
    ampModSensitivity: 'Sens. mod. amplitude',
    lfoWave: 'Forma de onda LFO',
    dx7Algorithm: 'Algoritmo DX7',
    unsavedBody: 'Salve esta cópia na sua biblioteca ou descarte-a e restaure o som salvo no FM1.',
    revertTitle: 'Descartar todas as edições desde o último salvamento e restaurar o som no FM1',
    keyboard: 'Teclado',
    pianoKeyboard: 'Teclado de piano',
    dragKeyboard: 'Mover o teclado',
    closeKeyboard: 'Fechar o teclado',
    keyLevel: 'Nível',
    phrase: 'Frase',
    play: 'Tocar',
    stop: 'Parar',
    playPhrase: 'Tocar a frase',
    stopPhrase: 'Parar a frase',
    tempo: 'Andamento',
    tempoValue: '{{tempo}} BPM',
    phrases: {
      pad: 'Colchão',
      electricPiano: 'Piano elétrico',
      bass: 'Baixo',
      lead: 'Melodia',
      arpeggio: 'Arpejo',
      velocityRamp: 'Rampa de dinâmica',
    },
    helpOpenFailed: 'Não foi possível abrir o guia. Recarregue a página e tente novamente.',
    keyboardOpenFailed: 'Não foi possível abrir o teclado. Recarregue a página e tente novamente.',
    shiftOctave: 'Deslocar oitava para {{direction}}',
    playNote: 'Tocar {{note}}',
    helpFor: 'Ajuda: {{label}}',
    rotaryTitle: '{{label}}: {{value}}. Arraste para cima ou para baixo para ajustar.',
    envelopePoint: '{{title}}, ponto {{point}}',
    envelopePointValue: 'Taxa {{rate}}, nível {{level}}',
    envelopeRate: '{{title}}, taxa {{point}}',
    envelopeLevel: '{{title}}, nível {{point}}',
    chooseAlgorithm: 'Algoritmo {{number}}. Escolher algoritmo',
    algorithmWireframe: 'Visualização 3D em wireframe',
    algorithmWireframeView: 'Algoritmo {{number}} em wireframe. Gire com as teclas de seta.',
    algorithmNumber: 'Algoritmo {{number}}',
    operatorSummary: 'Operador {{number}}, {{role}}',
    operatorSummaryWithAudition: 'Operador {{number}}, {{role}}, {{audition}}',
    operatorMuted: 'silenciado',
    operatorSoloed: 'em solo',
    operatorMenu: 'Ações do operador {{number}}',
    copyOperatorAction: 'Copiar o operador {{number}}',
    pasteOperatorAction: 'Colar o operador {{source}}',
    pasteOperatorFromPatchAction: 'Colar o operador {{source}} de “{{patch}}”',
    pasteOperatorEmpty: 'Colar',
    copyEnvelopeAction: 'Copiar o envelope do operador {{number}}',
    pasteEnvelopeAction: 'Colar o envelope do operador {{source}}',
    pasteEnvelopeFromPatchAction: 'Colar o envelope do operador {{source}} de “{{patch}}”',
    lfoWaves: {
      triangle: 'Triângulo',
      sawDown: 'Dente de serra descendente',
      sawUp: 'Dente de serra ascendente',
      square: 'Quadrada',
      sine: 'Senoidal',
      sampleAndHold: 'Sample & hold',
    },
    oscillatorModes: {
      ratio: 'Ratio',
      fixed: 'Fixa',
    },
    curves: {
      negativeLinear: '− Linear',
      negativeExponential: '− Exponencial',
      positiveExponential: '+ Exponencial',
      positiveLinear: '+ Linear',
    },
    directionDown: 'baixo',
    directionUp: 'cima',
    effects: {
      filter: 'Filtro',
      reverb: 'Reverberação',
      delay: 'Delay',
      distortion: 'Distorção',
      chorus: 'Chorus',
      phaser: 'Phaser',
      bitcrush: 'Bitcrush',
    },
    parameters: {
      depth: 'Profundidade',
      type: 'Tipo',
      cutoff: 'Corte',
      resonance: 'Ressonância',
      space: 'Espaço',
      decay: 'Decaimento',
      mix: 'Mix',
      rate: 'Taxa',
      gain: 'Ganho',
      tone: 'Timbre',
      level: 'Nível',
      frequency: 'Frequência',
      bits: 'Bits',
      sampleRate: 'Amostragem',
    },
    options: {
      lowPass: 'Passa-baixas',
      bandPass: 'Passa-faixa',
      highPass: 'Passa-altas',
      room: 'Sala',
      hall: 'Salão',
      plate: 'Placa',
    },
  },
  replacePatch: {
    replacing: 'Substituindo…',
    receive: 'Receber por MIDI…',
    action: 'Substituir som',
    title: 'Substituir {{slot}} “{{patch}}”?',
    warning:
      'O som deste slot será substituído pelo do arquivo, e seus efeitos FM1 voltarão aos valores padrão.',
  },
  receiveWizard: {
    title: 'Receber sons',
    help: {
      source:
        'Escolha o que está enviando. O editor só escuta: não envia nada para iniciar uma transferência.',
      listen: 'Mantenha esta etapa aberta até os sons chegarem.',
      review:
        'Clique em um som para ouvi-lo no FM1. Sua biblioteca continua como está até você substituir algo.',
      destination: 'Escolha para onde vão os sons.',
      sourceRead: 'Escolha o que ler do {{device}}. A leitura não muda nada nele.',
      read: 'Escolha o que ler e depois Ler. Nada muda no {{device}}.',
    },
    sourceLegend: 'O que está enviando',
    sources: {
      fm1: 'Um FM1 com a V16 da M-VAVE',
      fm1Hint: 'Um banco de 32 sons, enviado com GLOBE → Export.',
      patch: 'Um som de outro dispositivo',
      patchHint: 'Do Dexed, de um DX7 ou de outro editor.',
      library: 'Um banco da biblioteca',
      libraryHint: '32 sons da biblioteca DX7 do {{device}}.',
      track: 'O som de uma faixa',
      trackHint: 'O som que uma faixa DX7 do {{device}} toca.',
    },
    stepsHeading: 'Etapas',
    steps: {
      fm1Connect: 'Conecte o FM1 a este computador por USB. O Export só envia por USB.',
      next: 'Escolha Avançar, para que o editor esteja escutando antes de qualquer envio.',
      fm1Export: 'No FM1, abra GLOBE, escolha Export e depois um banco.',
      patchConnect:
        'Conecte o dispositivo, ou abra o Dexed ou o outro editor, com a saída MIDI chegando a este computador.',
      patchSend: 'Envie dele um som como dump DX7 de uma única voz.',
      readConnect: 'Conecte o {{device}} por USB e ative o MIDI, com ele como saída e entrada.',
      readNextBank: 'Escolha Avançar, um dos quatro bancos da biblioteca e depois Ler.',
      readNextTrack: 'Escolha Avançar, uma faixa DX7 e depois Ler.',
      readUnchanged: 'O editor só lê: nada muda no {{device}}.',
    },
    startFm1: 'Agora abra GLOBE no FM1, escolha Export e depois um banco.',
    startPatch: 'Agora envie o som como dump DX7 de uma única voz.',
    receiving: 'Recebendo…',
    listening: 'Ouvindo “{{input}}”. O editor não envia nada.',
    noMidi: 'O MIDI está offline. Ative-o online para escutar.',
    noInput: 'Escolha como entrada de monitoração o dispositivo que envia os sons.',
    noSysex:
      'Receber sons exige SysEx. Reconecte o MIDI e permita o acesso SysEx quando o navegador pedir.',
    received: '“{{patch}}” recebido. Escolha Avançar ou envie outro para recebê-lo no lugar.',
    receivedBank:
      'Banco de 32 sons recebido, começando por “{{patch}}”. Escolha Avançar para ouvi-los ou envie outro para recebê-lo no lugar.',
    timeout: 'Se o FM1 mostrar Receive Timeout, inicie o Export de novo com esta etapa aberta.',
    errors: {
      bankDamaged: 'Esse banco chegou danificado. Envie-o novamente.',
      bankDamagedFm1: 'Esse banco chegou danificado. Inicie o Export no FM1 de novo.',
      damaged: 'Esse som chegou danificado. Envie-o novamente.',
      format:
        'Isso não era um som nem um banco DX7. Envie o dump de uma única voz ou um banco de 32 vozes.',
    },
    receivedTitle: 'Sons recebidos',
    receivedPatchTitle: 'Som recebido',
    play: 'Tocar {{name}}',
    bankLegend: 'Banco a substituir',
    emptyBank: 'Vazio',
    bankWarning:
      'Cada som de “{{bank}}” será substituído pelos 32 recebidos, e seus efeitos FM1 voltarão aos valores padrão.',
    bankDiffers: 'Um dos 32 sons difere de “{{bank}}” e está marcado com um ponto.',
    bankDiffers_other:
      '{{count, number}} dos 32 sons diferem de “{{bank}}”, cada um marcado com um ponto.',
    bankMatches: 'Os 32 sons são iguais aos de “{{bank}}”.',
    differingPatch: 'Difere de “{{bank}}”',
    patchBankLegend: 'Banco',
    slotLabel: 'Slot a substituir',
    slotOption: '{{slot}} {{patch}}',
    patchWarning:
      '{{slot}} “{{patch}}” será substituído por “{{received}}”, e seus efeitos FM1 voltarão aos valores padrão.',
    noBanks:
      'Um som só pode substituir outro que já esteja em um banco. Adicione primeiro um banco com sons.',
    replace: 'Substituir',
    read: {
      bankLegend: 'Banco da biblioteca a ler',
      bank: 'Banco {{number}}',
      trackLegend: 'Faixa a ler',
      track: 'Faixa {{track}}',
      noDx7Tracks:
        'Nenhuma faixa do {{device}} usa DX7. Mude o motor de uma faixa para DX7 para ler o som dela.',
      noPorts:
        'Escolha o {{device}} como saída e entrada MIDI, com SysEx permitido, para ler dele.',
      readBank: 'Ler banco {{number}}',
      readTrack: 'Ler faixa {{track}}',
      reading: 'Lendo…',
      readBankDone: '32 sons lidos, começando por “{{patch}}”. Escolha Avançar para ouvi-los.',
      readVoiceDone: '“{{patch}}” lido. Escolha Avançar para ouvi-lo.',
      tryAgain: 'Tentar de novo',
      errors: {
        noReply: 'O {{device}} não respondeu. Verifique a conexão e tente de novo.',
        refused: 'O {{device}} recusou a leitura. Tente de novo.',
        sendFailed:
          'Não foi possível enviar o pedido ao {{device}}. Verifique a conexão MIDI dele.',
        unexpected: 'O que o {{device}} enviou não é um som nem um banco DX7. Tente de novo.',
        tracks: 'Não foi possível ler as faixas do {{device}}.',
      },
    },
  },
  bankFile: {
    legend: 'Bancos deste arquivo',
    help: 'Este arquivo contém um banco DX7.',
    help_other: 'Este arquivo reúne {{count, number}} bancos DX7. Escolha o que quer importar.',
    damagedBanks: 'Um deles está danificado e não pode ser importado.',
    damagedBanks_other: '{{count, number}} deles estão danificados e não podem ser importados.',
    bank: 'Banco {{number}}',
    option: '{{bank}}: {{contents}}',
    damaged: 'Danificado',
  },
  overwriteImport: {
    titleEmpty: 'Importar para “{{bank}}”',
    actionEmpty: 'Importar banco',
    action: 'Substituir conteúdo',
    play: 'Tocar {{name}}, som {{number}}',
    previewHelp:
      'Clique em um som para ouvi-lo no FM1. Seu banco continua igual até você substituí-lo.',
    previewTitle: 'Sons deste arquivo',
    title: 'Importar sobre “{{bank}}”?',
    warning: 'O conteúdo atual do banco será apagado e substituído pelos sons importados.',
  },
  fm1VaImport: {
    menuItem: 'Importar arquivo de presets da Baud Girl…',
    menuRead: 'Ler presets do FM1…',
    menuHeading: 'Baud Girl (FM-1+VA)',
    title: 'Importar arquivo de presets da Baud Girl',
    titleRead: 'Ler presets do FM1',
    help: 'Escolha um arquivo de presets do Device Manager da Baud Girl: um backup do “Back up everything” ou um preset salvo com “Save as a file”.',
    warning:
      'Cada banco importado substitui o banco que você escolher para ele, ou é adicionado como banco novo. Você pode desfazer isso.',
    partialFile:
      'Este arquivo contém um preset. Só a posição dele muda; as outras posições mantêm o som.',
    partialFile_other:
      'Este arquivo contém {{count, number}} presets. Só as posições deles mudam; as outras posições mantêm o som.',
    file: 'Arquivo de presets da Baud Girl',
    read: 'Ler do FM1',
    readUnavailable:
      'Para ler os presets do FM1, escolha-o como saída e entrada MIDI, com SysEx permitido. A leitura precisa do firmware da Baud Girl FM-1_079 ou posterior.',
    reading: 'Lendo o preset {{number, number}} de {{total, number}}…',
    stopReading: 'Parar a leitura',
    chooseFile: 'Escolha um arquivo de presets da Baud Girl',
    previewTitle: 'Bancos deste arquivo',
    previewHelp: 'Abra um banco para ouvir seus sons no FM1.',
    previewTitleFm1: 'Bancos no FM1',
    allMatch: 'Todos os sons aqui correspondem à sua biblioteca.',
    differs: 'Um ponto marca o único som que difere da sua biblioteca.',
    differs_other:
      'Um ponto marca cada um dos {{count, number}} sons que diferem da sua biblioteca.',
    differingPatch: 'Difere da sua biblioteca',
    bankHeading: 'Banco {{bank}} do FM1',
    newBank: 'Um banco novo',
    destination: 'Importar para',
    bankSwitch: 'Importar o banco {{bank}} do FM1',
    damagedPreset: 'Danificado',
    damagedPresets: 'Um preset está danificado. A posição dele mantém o som.',
    damagedPresets_other:
      '{{count, number}} presets estão danificados. As posições deles mantêm os sons.',
    absentPreset: 'Fora do arquivo',
    action: 'Importar um banco',
    action_other: 'Importar {{count, number}} bancos',
    imported: 'Banco {{banks}} importado do FM1.',
    imported_other: 'Bancos {{banks}} importados do FM1.',
    openFailed:
      'Não foi possível abrir a importação de presets da Baud Girl. Recarregue a página e tente novamente.',
    errors: {
      size: 'Este arquivo tem {{bytes, number}} bytes. Um arquivo de presets da Baud Girl contém de 1 a 128 presets de {{size, number}} bytes cada.',
      format: 'Este arquivo não é um arquivo de presets da Baud Girl.',
      damaged:
        'Nenhum preset deste arquivo pôde ser lido. Salve o arquivo de novo no Device Manager da Baud Girl e tente novamente.',
      unreadable: 'Não foi possível ler o arquivo.',
      readBusy:
        'O FM1 não consegue enviar seus presets enquanto o Sequencer está tocando. Pare-o e leia de novo.',
      readNoReply: 'O FM1 parou de responder. Verifique a conexão MIDI dele e leia de novo.',
      readStopped: 'A leitura parou porque as portas MIDI mudaram. Leia de novo.',
      readFailed:
        'O FM1 não conseguiu enviar seus presets. Leia de novo ou escolha um arquivo de presets da Baud Girl.',
    },
  },
  fm1VaWrite: {
    menuItem: 'Gravar sons no FM1…',
    title: 'Gravar sons no FM1',
    help: 'Grava os sons da sua biblioteca sobre os presets do FM1. Só os sons diferentes são gravados.',
    source: 'Gravar a partir de',
    bankSwitch: 'Gravar no banco {{bank}} do FM1',
    differs: 'Um som é diferente.',
    differs_other: '{{count, number}} sons são diferentes.',
    same: 'Todos os sons coincidem.',
    nothing: 'Não há nada para gravar.',
    virtualAnalogKept:
      'Um preset Virtual Analog é mantido: só um som Virtual Analog pode substituí-lo.',
    virtualAnalogKept_other:
      '{{count, number}} presets Virtual Analog são mantidos: só sons Virtual Analog podem substituí-los.',
    eightBitKept: 'Um preset 8-Bit é mantido: só um som 8-Bit pode substituí-lo.',
    eightBitKept_other:
      '{{count, number}} presets 8-Bit são mantidos: só sons 8-Bit podem substituí-los.',
    inexact:
      'Um som Virtual Analog ou 8-Bit não pode ser gravado exatamente, então o preset dele é mantido.',
    inexact_other:
      '{{count, number}} sons Virtual Analog ou 8-Bit não podem ser gravados exatamente, então os presets deles são mantidos.',
    eightBitPatch:
      'Um som foi lido de um preset 8-Bit e não pode ser gravado, então o preset dele é mantido.',
    eightBitPatch_other:
      '{{count, number}} sons foram lidos de presets 8-Bit e não podem ser gravados, então os presets deles são mantidos.',
    replaces: '{{number}} {{replaces}} → {{name}}',
    action: 'Gravar um som…',
    action_other: 'Gravar {{count, number}} sons…',
    confirmTitle: 'Substituir estes presets no FM1?',
    confirmWarning:
      'Cada preset é substituído na hora, e o FM1 não pode desfazer isso. Salve antes um backup com o “Back up everything” no Device Manager da Baud Girl.',
    confirm: 'Gravar um som',
    confirm_other: 'Gravar {{count, number}} sons',
    writing: 'Gravando o som {{number, number}} de {{total, number}}…',
    stop: 'Parar depois deste som',
    written: 'Um som foi gravado no FM1.',
    written_other: '{{count, number}} sons foram gravados no FM1.',
    stopped: 'Parado após {{count, number}} de {{total, number}} sons. O restante não mudou.',
    openFailed: 'Não foi possível abrir a gravação no FM1. Recarregue a página e tente novamente.',
    errors: {
      mismatch:
        'O preset {{number}} não foi lido de volta como gravado, então a gravação parou após {{count, number}} de {{total, number}} sons.',
      failed:
        'A gravação parou após {{count, number}} de {{total, number}} sons. Verifique a conexão MIDI do FM1.',
    },
  },
  shareLink: {
    loadFailed:
      'Não foi possível abrir os links de compartilhamento. Recarregue a página e tente novamente.',
    menuItem: 'Copiar link de compartilhamento',
    copied: 'Link de compartilhamento de “{{patch}}” copiado.',
    copyFailed:
      'Não foi possível copiar o link de compartilhamento: o navegador não permitiu usar a área de transferência.',
    title: 'Som compartilhado',
    intro:
      'Alguém compartilhou este som com um link. Ele só entra na sua biblioteca quando você o adiciona a um slot.',
    play: 'Tocar no FM1',
    playHelp: 'Tocar o envia para o buffer de edição do FM1, sem mudar os presets que ele guarda.',
    connectToPlay: 'Conecte o FM1 para tocá-lo.',
    presetPlaysOnFm1:
      'Este preset só toca no firmware da Baud Girl: adicione-o aos bancos A–D e depois grave-o no FM1 para ouvi-lo.',
    add: 'Adicionar à biblioteca…',
    origin: 'Link compartilhado',
    damaged:
      'Este link de compartilhamento está danificado ou incompleto. Peça-o de novo e copie-o inteiro.',
    newerVersion:
      'Este link de compartilhamento vem de uma versão mais nova do editor. Recarregue a página para abri-lo.',
  },
  changeToFm: {
    menuItem: 'Mudar para FM…',
    title: 'Mudar {{slot}} “{{patch}}” para FM?',
    warning:
      'Isso substitui o preset Virtual Analog desta posição por INIT VOICE, um som FM que você pode editar. Do som dele, só os efeitos do FM1 são mantidos. Desfazer o traz de volta.',
    name: 'Nome',
    fm1Note:
      'Se o FM1 guarda este preset Virtual Analog, gravar no FM1 o mantém lá: apague-o no FM1 para mudar o motor lá também.',
    action: 'Mudar para FM',
    changed: '{{slot}} mudou para FM como “{{patch}}”.',
    openFailed: 'Não foi possível abrir a mudança para FM. Recarregue a página e tente novamente.',
  },
  smk37Write: {
    menuItem: 'Gravar no SMK-37…',
    title: 'Gravar {{slot}} “{{patch}}” no SMK-37?',
    step: 'No SMK-37, selecione primeiro o preset a substituir na tela do sintetizador, onde aparece BANK A–D.',
    warning:
      'Isso substitui esse preset para sempre. O SMK-37 não consegue fazer backup dos presets, então não dá para desfazer.',
    action: 'Gravar som',
    writing: 'Gravando…',
    noOutput: 'Escolha o SMK-37 como saída MIDI e tente novamente.',
    sysexUnavailable: 'Permita SysEx ao ativar o MIDI e tente novamente.',
    failed: 'O som não foi gravado. Verifique se o SMK-37 está conectado e tente novamente.',
    written: '“{{patch}}” foi gravado no SMK-37.',
    openFailed:
      'Não foi possível abrir a gravação no SMK-37. Recarregue a página e tente novamente.',
  },
  fm1VaSend: {
    title: 'Enviar {{bank}} ao FM1',
    help: 'Grava {{bank}} sobre um dos bancos de presets do FM1. Só os sons diferentes são gravados.',
    destination: 'Gravar sobre',
    favouritesShort:
      'Favoritos tem um som, então os outros presets do banco do FM1 continuam como estão.',
    favouritesShort_other:
      'Favoritos tem {{count, number}} sons, então os outros presets do banco do FM1 continuam como estão.',
    bankTooltip:
      'Escolher um banco do FM1 sobre o qual gravar estes sons; só os diferentes são gravados',
    favouritesTooltip:
      'Escolher um banco do FM1 sobre o qual gravar os primeiros 32 favoritos; só os diferentes são gravados',
  },
  duplicates: {
    menuItem: 'Encontrar sons duplicados…',
    title: 'Sons duplicados',
    help: 'Sons cujos ajustes de voz são iguais, mesmo com outro nome. Os efeitos do FM1 não são comparados. Escolha um som para ir até ele e tocá-lo.',
    group: '{{name}} e uma cópia',
    group_other: '{{name}} e {{count, number}} cópias',
    effectsDiffer: 'Os efeitos do FM1 deles são diferentes.',
    settingsDiffer: 'Os ajustes de preset da Baud Girl deles são diferentes.',
    goTo: 'Ir para {{name}}, som {{number}} de {{bank}}',
    none: 'Nenhum duplicado: cada som dos seus bancos tem ajustes de voz próprios.',
    openFailed:
      'Não foi possível mostrar os sons duplicados. Recarregue a página e tente novamente.',
  },
  persistence: {
    retryLoading: 'Tentar novamente',
    continueSessionOnly: 'Continuar sem salvar',
    retrySaving: 'Tentar salvar novamente',
    technicalDetails: 'Detalhes técnicos',
    sessionOnlyTitle: 'Biblioteca somente para esta sessão',
    sessionOnlyBody:
      'Os dados existentes do navegador não foram alterados. As mudanças desta sessão serão perdidas quando a página for fechada.',
    conflictTitle: 'Outra aba mudou sua biblioteca',
    conflictBody:
      'As mudanças nesta aba continuam aqui, mas não foram salvas, então não substituem as da outra aba. Baixe um backup para mantê-las e depois recarregue para abrir a biblioteca como está salva.',
    saveErrorTitle: 'As mudanças não estão salvas com segurança',
    saveErrorBody:
      'As mudanças mais recentes continuam disponíveis aqui, mas o navegador não conseguiu salvá-las. Tente novamente quando o armazenamento estiver disponível.',
    loadErrors: {
      unavailable: {
        title: 'O armazenamento do navegador está indisponível',
        body: 'Não foi possível abrir a biblioteca salva. Seus dados não foram alterados.',
      },
      'read-failed': {
        title: 'Não foi possível ler a biblioteca salva',
        body: 'Pode ser um problema temporário de armazenamento. Nenhuma biblioteca substituta foi criada ou salva.',
      },
      incompatible: {
        title: 'A biblioteca salva é incompatível ou está danificada',
        body: 'O registro existente foi mantido intacto. Esta versão não pode abri-lo com segurança.',
      },
      'write-failed': {
        title: 'Não foi possível ler a biblioteca salva',
        body: 'Nenhuma biblioteca substituta foi criada ou salva.',
      },
    },
  },
  favourites: {
    title: 'Favoritos',
    tabTitle: 'Mostrar seus sons favoritos',
    toggle: 'Favorito: {{name}}',
    toggleSlot: 'Favorito: {{slot}} {{name}}',
    addTitle: 'Adicionar aos Favoritos',
    removeTitle: 'Remover dos Favoritos',
    added: '“{{patch}}” foi adicionado aos Favoritos.',
    removed: '“{{patch}}” foi removido dos Favoritos.',
    alreadyAdded: '“{{patch}}” já está nos Favoritos.',
    addFailed: 'Não foi possível adicionar o som aos Favoritos.',
    empty: 'Nenhum favorito ainda',
    emptyHelp: 'Selecione o coração de um som para adicioná-lo.',
    sendTitle: 'Enviar os primeiros 32 favoritos como banco e escolher o banco de destino no FM1',
    addFirst: 'Adicione um favorito antes de enviar os Favoritos',
    initNote:
      'Um banco comporta 32 sons, então o envio dos Favoritos preenche a última posição com INIT VOICE.',
    initNote_other:
      'Um banco comporta 32 sons, então o envio dos Favoritos preenche as últimas {{count, number}} posições com INIT VOICE.',
    leftOutNote:
      'Um banco comporta 32 sons, então só os primeiros 32 favoritos são enviados. O último fica aqui.',
    leftOutNote_other:
      'Um banco comporta 32 sons, então só os primeiros 32 favoritos são enviados. Os últimos {{count, number}} ficam aqui.',
    sent: 'Os Favoritos foram enviados. Escolha o destino no FM1.',
    sentFmLab:
      'Os Favoritos foram enviados. O FM Lab salvou o envio no banco de usuário em que está.',
    sentWithInit:
      'Os Favoritos foram enviados, com INIT VOICE na última posição. Escolha o destino no FM1.',
    sentWithInitFmLab:
      'Os Favoritos foram enviados, com INIT VOICE na última posição. O FM Lab salvou o envio no banco de usuário em que está.',
    sentWithInit_other:
      'Os Favoritos foram enviados, com INIT VOICE nas últimas {{count, number}} posições. Escolha o destino no FM1.',
    sentWithInitFmLab_other:
      'Os Favoritos foram enviados, com INIT VOICE nas últimas {{count, number}} posições. O FM Lab salvou o envio no banco de usuário em que está.',
    sentLeftOut:
      'Os primeiros 32 favoritos foram enviados; o último ficou de fora. Escolha o destino no FM1.',
    sentLeftOutFmLab:
      'Os primeiros 32 favoritos foram enviados; o último ficou de fora. O FM Lab salvou o envio no banco de usuário em que está.',
    sentLeftOut_other:
      'Os primeiros 32 favoritos foram enviados; os últimos {{count, number}} ficaram de fora. Escolha o destino no FM1.',
    sentLeftOutFmLab_other:
      'Os primeiros 32 favoritos foram enviados; os últimos {{count, number}} ficaram de fora. O FM Lab salvou o envio no banco de usuário em que está.',
    sendUnavailable:
      'Não foi possível preparar o envio dos Favoritos. Recarregue a página e tente novamente.',
    savedWithFavourites: '“{{patch}}” foi salvo na biblioteca e na cópia dele nos Favoritos.',
    savedWithBanks: '“{{patch}}” foi salvo nos Favoritos e nas posições de banco que o continham.',
  },
  toasts: {
    midiPanicSent: 'Pânico MIDI enviado. Todas as notas do canal de notas foram liberadas.',
    notifications: 'Ações concluídas',
    dismiss: 'Fechar notificação',
    undo: 'Desfazer',
    undone: 'Última alteração desfeita.',
    redone: 'Alteração refeita.',
    bankImported: 'Sons importados para “{{bank}}”.',
    bankCreatedFromCatalog: '“{{bank}}” foi criado a partir de “{{source}}” em {{collection}}.',
    bankCreatedFromFile: '“{{bank}}” foi criado a partir do arquivo “{{file}}”.',
    bankCreatedFromFileBank:
      '“{{bank}}” foi criado a partir do banco {{number}} do arquivo “{{file}}”.',
    bankDeleted: '“{{bank}}” foi excluído.',
    banksRestored: 'Os quatro bancos foram redefinidos com os sons de fábrica.',
    bankDownloadStarted: 'Baixando “{{bank}}”.',
    presetFileDownloadStarted: 'Baixando “{{name}}” como arquivo de presets da Baud Girl.',
    banksDownloadStarted: 'Baixando todos os bancos.',
    bankUpdated: '“{{bank}}” foi atualizado.',
    demoLoaded: 'Sons de demonstração carregados em “{{bank}}”.',
    patchSaved: '“{{patch}}” foi salvo na biblioteca.',
    patchCopied: '“{{patch}}” foi copiado para {{slot}} em “{{bank}}”.',
    patchesSwapped: '“{{patch}}” e “{{target}}” foram trocados.',
    patchReplaced: '{{slot}} foi substituído por “{{patch}}”.',
    operatorCopied: 'O operador {{number}} foi copiado.',
    bankDownloadStartedWithInit:
      'Baixando “{{bank}}”, com INIT VOICE no lugar do seu preset Virtual Analog ou 8-Bit.',
    bankDownloadStartedWithInit_other:
      'Baixando “{{bank}}”, com INIT VOICE no lugar dos seus {{count, number}} presets Virtual Analog ou 8-Bit.',
    banksDownloadStartedWithInit:
      'Baixando todos os bancos, com INIT VOICE no lugar de um preset Virtual Analog ou 8-Bit.',
    banksDownloadStartedWithInit_other:
      'Baixando todos os bancos, com INIT VOICE no lugar de {{count, number}} presets Virtual Analog ou 8-Bit.',
  },
  meta: {
    title: 'Editor e bibliotecário M-VAVE FM1',
    description:
      'Edite, organize e transfira sons para o sintetizador M-VAVE FM1, com importação de bancos SysEx do DX7.',
  },
  language: 'Idioma',
  common: {
    close: 'Fechar',
    cancel: 'Cancelar',
    settings: 'Configurações',
    channel: 'Canal {{number}}',
    loading: 'Carregando o editor…',
    loadingLibrary: 'Carregando a biblioteca',
    editorLoadErrorTitle: 'Não foi possível carregar o editor.',
    editorLoadErrorBody:
      'O aplicativo pode ter sido atualizado ou a conexão foi interrompida. Recarregue para usar a versão mais recente ou volte à biblioteca.',
    reloadApp: 'Recarregar aplicativo',
    backToLibrary: 'Voltar à biblioteca',
  },
  libraryViews: {
    label: 'Visualização da biblioteca',
    sounds: 'Sons',
    effects: 'Efeitos',
    effectsLoadFailed: 'Não foi possível abrir os efeitos. Recarregue a página e tente novamente.',
  },
  root: {
    skipToContent: 'Ir para o conteúdo principal',
    channelShort: 'Can. {{number}}',
    subtitle: 'editor e bibliotecário',
    intro: 'Edite, organize e transfira sons do FM1 ou <link>importe bancos SysEx do DX7</link>.',
    synthAlt: 'Painel frontal do sintetizador M-VAVE FM1',
    unsupportedTitle: 'Navegador não compatível.',
    unsupportedBody:
      'Este bibliotecário precisa de um navegador compatível com Web MIDI e SysEx, como Chrome, Edge, Firefox, Opera ou Vivaldi. O Chrome no Android também funciona.',
    localOnly: 'Seus sons ficam neste navegador',
    projectLinks: 'Links do projeto',
    firmwareLink: 'Firmwares do FM1',
    reportIssue: 'Relatar um problema',
    version: 'Versão {{version}}',
    disclaimer:
      'Projeto independente de código aberto. Não é afiliado nem endossado pela M-VAVE ou Yamaha.',
  },
  settings: {
    screenSaver: 'Protetor de tela',
    description: 'Escolha o idioma da interface, as portas MIDI e os canais.',
    output: 'Saída',
    inputMonitor: 'Entrada de monitoração',
    firmware: 'Firmware do FM1',
    firmwareChecking: 'Verificando…',
    firmwareUnidentified: 'Não identificado',
    firmwareDonner: 'Donner {{identity}}',
    firmwareMvave: 'M-VAVE {{identity}}',
    firmwareFm1Va: 'Baud Girl {{identity}}',
    firmwareOfficialOpen: 'M-VAVE Open {{identity}}',
    firmwareFmLab: 'FM Lab {{identity}}',
    firmwareDx747: 'DX747 {{identity}}',
    firmwareFelucca: 'Felucca {{identity}}',
    firmwareFeluccaOrSloop: 'Felucca ou SLOOP {{identity}}',
    firmwareNeedsInput:
      'Escolha o FM1 como entrada de monitoração para que o editor possa perguntar qual firmware ele usa.',
    noteChannel: 'Canal de notas',
    fxChannel: 'Canal de efeitos',
    defaultChannel: 'Padrão do FM1: canal 2',
    noDevice: 'Nenhum dispositivo encontrado',
    noDeviceSelected: 'Nenhum dispositivo selecionado',
  },
  help: {
    open: 'Ajuda: como usar o editor e bibliotecário FM1',
    title: 'Boas-vindas ao editor e bibliotecário FM1',
    guideTitle: 'Guia',
    close: 'Fechar ajuda',
    lead: 'Edite e organize sons para o seu M-VAVE FM1, direto no navegador.',
    quickSteps: {
      connect: 'Conecte o FM1 e ative MIDI online.',
      play: 'Clique em um som para ouvi-lo e dê um clique duplo para editá-lo.',
      send: '“Enviar ao FM1” passa um banco inteiro para o sintetizador.',
    },
    savedInBrowser: 'Seus bancos ficam salvos neste navegador. Faça backup em Ações da biblioteca.',
    unsupportedTitle: 'Este navegador não consegue se conectar ao FM1.',
    unsupportedBody:
      'Abra esta página no Chrome, Edge, Firefox, Opera ou Vivaldi em um computador, ou no Chrome no Android.',
    stillWorks: 'Mesmo assim, você pode navegar pelos sons e editá-los aqui.',
    fullGuide: 'Guia completo',
    start: 'Começar a editar',
    done: 'Fechar',
    stepsTitle: 'Primeiros passos',
    sections: 'Seções do guia',
    shortcutsTitle: 'Atalhos de teclado',
    shortcuts: {
      banks: 'Bancos de sons',
      editor: 'Editor de vozes',
      search: 'Ir para a busca',
      clearSearch: 'Limpar a busca',
      openSlot: 'Abrir o slot aceso',
    },
    steps: {
      connectTitle: 'Conecte seu FM1',
      connectBody: 'Conecte o FM1, ative MIDI online e permita o MIDI.',
      playTitle: 'Ouça e edite',
      playBody: 'Clique em um som para ouvi-lo. Clique duas vezes para editá-lo.',
      sendTitle: 'Enviar ao FM1',
      sendBody: 'Envie um banco pelo cabeçalho e escolha onde ele fica no FM1.',
      backupTitle: 'Mantenha um backup',
      backupBody: 'Esta é a única cópia: faça backup em Ações da biblioteca.',
    },
    firmwareTitle: 'Baud Girl (FM-1+VA)',
    firmwareBody:
      'Leia presets do FM1 e grave sons de volta em Ações da biblioteca. Sons Virtual Analog abrem no próprio editor.',
  },

  colorway: {
    legend: 'Cor do acabamento do FM1',
    option: 'Acabamento {{colour}} do FM1',
    black: 'Preto',
    purple: 'Roxo',
    orange: 'Laranja',
    blackGreen: 'Preto-verde',
    coolGray: 'Cinza frio',
    whiteBlue: 'Branco-azul',
    pink: 'Rosa',
    smkWhite: 'Branco',
  },
  editor: {
    selectedVoiceNotice:
      'Na V16, este som vai para a Voice selecionada na tela do FM1. As edições só tocam ao vivo no canal 1 ou All; para ouvi-lo, selecione a Voice do canal {{channel}}.',
    dx747Notice:
      'No DX747, este som vai para a parte do canal {{channel}}. Se nenhuma parte usar esse canal, nada acontece.',
    effectsSharedNotice:
      'No V16, as oito Voices compartilham os efeitos do FM1; eles não fazem parte deste patch. Volte à biblioteca e abra Efeitos para alterá-los ou recuperá-los. Pressione SAVE e escolha Globe no FM1 para mantê-los.',
    back: 'Voltar aos bancos',
    editName: 'Editar nome do som',
    patchName: 'Nome do som',
    unsaved: 'Alterações não salvas',
    presets: 'Predefinições de voz',
    presetsShort: 'Predefinições',
    presetOptions: {
      'soft-pad': {
        name: 'Pad suave',
        description: 'Envelopes lentos, chorus e salão.',
      },
      'bright-pluck': {
        name: 'Dedilhado brilhante',
        description: 'Decaimento nítido, sala curta e eco.',
      },
      'steady-organ': {
        name: 'Órgão estável',
        description: 'Sustentação uniforme, chorus e phaser.',
      },
      'gentle-motion': {
        name: 'Movimento suave',
        description: 'LFO atrasado, chorus e salão suave.',
      },
      'warm-filter': {
        name: 'Filtro quente',
        description: 'Filtro passa-baixas e sala pequena.',
      },
      'wide-space': {
        name: 'Espaço amplo',
        description: 'Chorus amplo e reverberação de salão.',
      },
    },
    undo: 'Desfazer',
    redo: 'Refazer',
    save: 'Salvar na biblioteca',
    moreSave: 'Mais opções de salvamento',
    resend: 'Reenviar ao FM1',
    revert: 'Reverter ao salvo',
    compare: 'Comparar com o salvo',
    showNotice: 'Mostrar aviso sobre o FM1',
    compareShort: 'Comparar',
    stopComparing: 'Parar de comparar e voltar às suas edições',
    comparingTitle: 'Tocando o som salvo',
    comparingBody: 'A edição está pausada. Pressione Esc ou Comparar para voltar às suas edições.',
    configuration: 'Configuração do som',
    global: 'Global',
    effects: 'Efeitos',
    pitchEnvelope: 'Envelope de afinação',
    pitchEnvelopePresets: 'Presets',
    pitchEnvelopePresetPlaceholder: 'Escolher…',
    pitchEnvelopePresetOptions: {
      flat: 'Plana',
      blipUp: 'Pico no ataque',
      attackDrop: 'Queda no ataque',
      scoop: 'Subida',
      releaseFall: 'Queda ao soltar',
    },
    effectPreset: 'Preset',
    effectPresetPlaceholder: 'Escolher…',
    effectPresetOptions: {
      warm: 'Quente',
      muffled: 'Abafado',
      telephone: 'Telefone',
      thin: 'Fino',
      resonant: 'Ressonante',
      lightDrive: 'Drive leve',
      warmDrive: 'Drive quente',
      crunch: 'Crocante',
      fuzz: 'Fuzz',
      smallRoom: 'Sala pequena',
      largeRoom: 'Sala grande',
      smallHall: 'Salão pequeno',
      largeHall: 'Salão grande',
      plate: 'Placa',
      slapback: 'Slapback',
      quickDelay: 'Delay curto',
      quickRepeats: 'Repetições rápidas',
      echo: 'Eco',
      subtleChorus: 'Chorus sutil',
      ensemble: 'Conjunto',
      chorusWash: 'Chorus envolvente',
      shimmer: 'Brilho',
      gentlePhase: 'Phaser suave',
      slowSweep: 'Varredura lenta',
      deepPhase: 'Phaser profundo',
      fastSwirl: 'Redemoinho rápido',
      sampler: 'Sampler',
      lofi: 'Lo-fi',
      eightBit: '8 bits',
      crushed: 'Esmagado',
    },
    lfoGlobal: 'LFO e global',
    oscillatorSync: 'Sincronização do oscilador',
    lfoSync: 'Sincronização LFO',
    lfoWave: 'Forma de onda LFO',
    lfoSpeed: 'Velocidade LFO',
    lfoDelay: 'Atraso LFO',
    pitchModDepth: 'Prof. modulação de afinação',
    ampModDepth: 'Prof. modulação de amplitude',
    pitchModSensitivity: 'Sens. modulação de afinação',
    transpose: 'Transposição',
    operator: 'Operador {{number}}',
    operators: 'Operadores',
    fmOperators: 'Operadores FM',
    minimisePanel: 'Minimizar {{panel}}',
    expandPanel: 'Expandir {{panel}}',
    outputLevel: 'Nível de saída',
    amplitudeEnvelope: 'Envelope de amplitude',
    algorithm: 'Algoritmo',
    feedback: 'Realimentação',
    carrier: 'Portadora',
    carrierShort: 'Por',
    modulator: 'Modulador',
    modulatorShort: 'Mod',
    output: 'Saída',
    rate: 'Velocidade {{number}}',
    level: 'Nível {{number}}',
    unsavedTitle: 'Alterações não salvas',
    keepEditing: 'Continuar editando',
    discard: 'Descartar alterações',
    saveAndReturn: 'Salvar e voltar',
    initVoice: 'Inicializar',
    initVoiceHelp: 'Onda senoidal simples. Efeitos desligados.',
    randomise: 'Aleatorizar',
    randomiseHelp: 'Nova voz. Mantém nome e efeitos.',
  },
  midi: {
    activityTitle:
      'Atividade MIDI: IN acende quando chega uma mensagem da entrada MIDI e OUT quando o editor envia uma.',
    feluccaBadgeLabel: 'Firmware Felucca da Hügelton Instruments, {{release}}',
    feluccaBadgeTitle:
      'O FM1 usa o firmware Felucca da Hügelton Instruments, {{release}}. Ele toca suas notas, mas ignora sons DX7, bancos e os controles de efeito.',
    feluccaOrSloopBadgeLabel: 'Firmware Felucca ou SLOOP, {{release}}',
    feluccaOrSloopBadgeTitle:
      'O FM1 usa o Felucca da Hügelton Instruments, ou o SLOOP, baseado nele. Os dois informam {{release}}, tocam suas notas, mas ignoram sons DX7, bancos e os controles de efeito.',
    fm1VaBadgeLabel: 'Firmware da Baud Girl, {{release}}',
    fm1VaBadgeTitle:
      'O FM1 usa o firmware da Baud Girl (FM-1+VA), {{release}}. Os sons que você toca chegam como alterações não salvas, então nunca sobrescrevem um preset.',
    donnerBadgeLabel: 'Firmware da Donner, {{release}}',
    donnerBadgeTitle:
      'O POCKET FM usa o firmware original da Donner, {{release}}, baseado na V15 da M-VAVE. Os sons que você toca vão para o buffer de edição dele.',
    mvaveBadgeLabel: 'Firmware da M-VAVE, {{release}}',
    mvaveBadgeTitle:
      'O FM1 usa o firmware original da M-VAVE, {{release}}. Os sons que você toca vão para o buffer de edição dele.',
    mvaveV16BadgeTitle:
      'O FM1 usa o firmware original da M-VAVE, {{release}}: oito Voices, cada uma no seu próprio canal, com um único grupo de FX compartilhado. Os sons que você toca vão para o buffer de edição dele.',
    officialOpenBadgeLabel: 'Firmware Open da M-VAVE, {{release}}',
    officialOpenBadgeTitle:
      'Firmware Open da M-VAVE, {{release}}, uma groovebox de oito faixas. Um som em que você clica ou que edita vai para a faixa do canal de notas quando essa faixa usa DX7. Ele ignora bancos DX7, e os controles de efeito não enviam nada, porque ele os trataria como mudanças nas faixas.',
    fmLabBadgeLabel: 'Firmware FM Lab, {{release}}',
    fmLabBadgeTitle:
      'O FM1 usa o FM Lab, {{release}}, um sintetizador DX7. Um som em que você clica ou que edita chega a ele como uma edição não salva, e um banco substitui o banco de usuário em que ele está. O editor não envia Program Change nem controles de efeito.',
    dx747BadgeLabel: 'Firmware DX747, {{release}}',
    dx747BadgeTitle:
      'O FM1 usa o DX747, {{release}}: até oito partes, cada uma em seu próprio canal. Um som em que você clica ou que edita vai para a parte do canal de notas. Ele não aceita bancos, e o editor não envia Program Change nem controles de efeito.',
    smk37BadgeLabel: 'Firmware SMK-37 da M-VAVE, {{release}}',
    smk37BadgeTitle:
      'Um teclado SMK-37 da M-VAVE, {{release}}. Os sons chegam a ele como edições não salvas.',
    panic: 'Pânico MIDI',
    panicHelp:
      'Pânico MIDI: envia um note-off para cada nota do canal de notas e interrompe as notas presas',
    panicUnavailable: 'Pânico MIDI: {{reason}}',
    online: 'MIDI online',
    offline: 'MIDI offline',
    offlineHint: 'Ative para alcançar o FM1',
    chooseOutput: 'Escolha uma saída MIDI',
    switchOnFirst: 'Ative o MIDI primeiro',
    closeSysexWarning: 'Fechar aviso de SysEx',
    connecting: 'Conectando…',
    errors: {
      insecureContext:
        'O Web MIDI precisa de uma conexão segura. Abra o editor por HTTPS ou localhost.',
      unsupportedBrowser:
        'Este navegador não é compatível com Web MIDI. Use um navegador como Chrome, Edge, Firefox, Opera ou Vivaldi.',
      permissionDenied:
        'O acesso MIDI foi bloqueado. Permita o acesso MIDI e SysEx para este site e conecte novamente. No Firefox, aceite o complemento de permissão do site quando ele for oferecido.',
      enableFailed:
        'Não foi possível iniciar o MIDI. Verifique a conexão do dispositivo e tente novamente.',
      disconnectFailed: 'Não foi possível desconectar o MIDI. Tente novamente.',
    },
    reconnectForSysex: 'Reconectar MIDI com SysEx',
    sysexRecovery:
      'Nenhum dado do banco foi enviado. Reconecte o MIDI e permita o acesso SysEx antes de tentar novamente.',
    sysexWarningTitle: 'O acesso SysEx não está disponível.',
    sysexWarningBody:
      'Não é possível enviar bancos nem sons. Desconecte o MIDI, conecte-o novamente e permita o acesso SysEx quando solicitado.',
    log: 'Registro MIDI',
    closeLog: 'Fechar registro MIDI',
    logOpenFailed: 'Não foi possível abrir o registro MIDI. Recarregue a página e tente novamente.',
    entries: 'Entradas recentes do registro MIDI',
    hideData: 'Ocultar dados',
    viewData: 'Ver dados',
    bytes: '{{count, number}} bytes',
    completeSysex: 'Mensagem SysEx completa',
    copied: 'Copiado',
    copyHex: 'Copiar hexadecimal',
    copyUnavailable: 'Cópia indisponível',
    downloadLog: 'Baixar registro',
  },
  banks: {
    addBankHelp: 'Dê um nome ao banco e, se quiser, uma descrição.',
    addBankSourceHelp: 'De onde devem vir os sons do novo banco?',
    addBankNamedTitle: 'Adicionar banco: “{{name}}”',
    addBankCatalogHelp: 'Escolha uma coleção e depois o banco para começar.',
    addBankFileHelp: 'Escolha um arquivo SysEx de banco DX7 padrão de 32 vozes.',
    addBankFileNoteFormat: 'Um banco DX7 padrão de 32 vozes em um arquivo .syx',
    addBankFileNoteSeveral:
      'Se o arquivo reunir vários bancos, você escolherá em seguida qual usar',
    addBankFileNotePrivacy: 'O arquivo é lido no seu navegador e não vai para nenhum outro lugar',
    addBankFileBankHelp: 'Escolha qual dos bancos do arquivo usar.',
    catalogSourceHint:
      'Bancos de fábrica da Yamaha, as predefinições do próprio FM1 e coleções de outros autores.',
    uploadSourceHint: 'Um banco SysEx DX7 padrão de 32 vozes do seu computador.',
    collections: 'Coleções',
    banksInCollection: 'Bancos de {{collection}}',
    collectionBanks: '{{count, number}} banco',
    collectionBanks_other: '{{count, number}} bancos',
    wizardBack: 'Voltar',
    wizardNext: 'Avançar',
    catalogSource: 'Escolher no catálogo de bancos DX7',
    creatingBank: 'Criando…',
    soundSource: 'Escolha uma fonte de som',
    uploadSource: 'Enviar seu próprio banco',
    empty: 'Vazio',
    importing: 'Importando…',
    restoring: 'Redefinindo…',
    catalogFactory: 'Sons de fábrica',
    catalogFm1Factory: 'Predefinições de fábrica do FM-1',
    import: 'Importar banco DX7…',
    moreActions: 'Ações da biblioteca',
    bankMenu: 'Ações para {{bank}}',
    patchMenu: 'Ações para {{slot}} {{name}}',
    bankInformation: 'Informações do banco',
    bankInformationMenu: 'Informações do banco…',
    bankInformationHelp: 'Edite o título e a descrição opcional deste banco.',
    download: 'Baixar este banco',
    downloadAll: 'Baixar bancos SysEx (.zip)',
    restoreAll: 'Redefinir para sons de fábrica…',
    sending: 'Enviando…',
    send: 'Enviar ao FM1',
    sendSmk37: 'Enviar ao SMK-37',
    bank: 'Banco {{bank}}',
    addBank: 'Adicionar banco…',
    addBankTitle: 'Adicionar banco',
    bankName: 'Nome do banco',
    bankNameRequired: 'Digite um nome para o novo banco.',
    chooseSysexFile: 'Escolher arquivo SysEx DX7',
    createBank: 'Criar banco',
    addBankFailed: 'Não foi possível criar o banco.',
    destination: 'Banco de destino',
    importFile: 'Importar arquivo de banco DX7',
    downloadTitle: 'Baixar “{{bank}}” como SysEx',
    importFirst: 'Importe primeiro o banco {{bank}}',
    deleteBank: 'Excluir banco',
    deleteBankMenu: 'Excluir banco…',
    deleteBankConfirm: 'Excluir “{{name}}” e todos os seus sons? Você pode desfazer esta ação.',
    sendTitle: 'Enviar as 32 vozes e escolher o banco de destino no FM1',
    sentStatus: '“{{bank}}” foi enviado. Escolha o destino no FM1.',
    sentStatusFmLab:
      '“{{bank}}” foi enviado. O FM Lab salvou o envio no banco de usuário em que está.',
    notSent: 'O banco não foi enviado. Abra o registro MIDI e tente novamente.',
    sendUnavailable:
      'Não foi possível preparar o banco para envio. Recarregue a página e tente novamente.',
    importFailed: 'Falha na importação.',
    restoreFailed: 'Não foi possível redefinir os bancos com os sons de fábrica. Tente novamente.',
    bankUnavailable:
      'Esse banco não está mais disponível. Feche esta caixa de diálogo e tente novamente.',
    catalogUnavailable:
      'Não foi possível baixar esse banco de sons. Verifique sua conexão e tente novamente.',
    fileErrors: {
      size: 'Este arquivo tem {{bytes, number}} bytes e não contém nenhum banco DX7 completo. Um arquivo de banco tem {{expected, number}} bytes, ou um múltiplo disso quando reúne vários bancos.',
      tooLarge:
        'Este arquivo é grande demais. Um arquivo de bancos pode reunir até {{count, number}} bancos DX7.',
      format: 'Este arquivo não é um banco Yamaha DX7 de 32 vozes.',
      damaged: 'Este arquivo parece estar danificado. Tente baixá-lo novamente.',
      voiceFormat:
        'Este arquivo não é um som DX7. Escolha um arquivo .syx que contenha um único som.',
      voiceGotBank:
        'Este arquivo é um banco DX7 de 32 vozes. Para carregá-lo, escolha “Importar banco DX7…” no menu do banco.',
    },
    exportFailed: 'Falha na exportação.',
    bulkExportFailed: 'Falha na exportação em massa.',
    gridTitle: 'Bancos de sons',
    gridDescription: 'Importe, edite e organize cada banco antes de transferi-lo ao FM1.',
    search: 'Buscar sons',
    noMatches: 'Nenhum som corresponde à busca',
    searchResults: 'Resultados da busca: “{{search}}”',
    sendFromSearch: 'Escolha um banco para enviá-lo ao FM1',
    bankEmpty: 'Este banco está vazio',
    emptyHelp:
      'Carregue o banco de demonstração ou importe seu próprio banco SysEx padrão do DX7 com 32 vozes.',
    loadDemo: 'Carregar banco de demonstração',
    editSelected: 'Editar',
    slotTitle: 'Clique para tocar {{name}} no FM1; clique duas vezes para editar',
    sendOffline:
      'O MIDI está offline, então “Enviar ao FM1” oferece primeiro colocá-lo online. Até lá, um clique em um som só o seleciona.',
    sendNoOutput:
      'Nenhuma saída MIDI foi escolhida, então “Enviar ao FM1” pede uma primeiro. Até lá, um clique em um som só o seleciona.',
    sendUnidentified:
      'Firmware não identificado: o FM1 recebe um banco DX7 simples, e os sons como alterações não salvas.',
    slotOfflineTitle:
      'O MIDI está offline, então um clique só seleciona {{name}}; clique duas vezes para editar',
    slotEditBufferTitle:
      'Clique para tocar {{name}} pelo buffer de edição do FM1; clique duas vezes para editar',
    slotEditTitle: 'Clique duas vezes ou pressione Enter para editar {{name}}',
    sendPatch: 'Enviar {{slot}} {{name}} ao FM1',
    auditioning: 'Testando',
    reorder: 'Reordenar {{name}}',
    reorderPatch: 'Reordenar {{slot}} {{name}}',
    moveEarlier: 'Mover para antes',
    menuOrder: 'Ordem',
    menuTransfer: 'Transferir',
    moveLater: 'Mover para depois',
    reorderTitle:
      'Arraste para reordenar, ou sobre um banco para copiar o som para lá; use as setas para reordenar quando estiver em foco',
    copySelected: 'Copiar para…',
    copyDialogTitle: 'Copiar {{name}}',
    copyTargetBank: 'Banco',
    copyTargetSlot: 'Slot',
    copyReplaces: 'Isso substitui “{{name}}” em {{slot}}. Você pode desfazer esta ação.',
    copyAction: 'Substituir {{slot}}',
    copyAndEditAction: 'Substituir {{slot}} e editar',
    copyToEditHint: 'Para editar este som, copie-o para um dos seus bancos.',
    copyFailed: 'Não foi possível copiar o som.',
    swapAction: 'Trocar com {{slot}}',
    swapHint: 'Para manter “{{name}}”, troque-os: ele vai para {{slot}}.',
    swapFailed: 'Não foi possível trocar os sons.',
    addBankOpenFailed:
      'Não foi possível abrir as opções do novo banco. Recarregue a página e tente novamente.',
    copyOpenFailed:
      'Não foi possível abrir as opções de cópia. Recarregue a página e tente novamente.',
    importPatchFile: 'Importar som…',
    receiveFromFm1: 'Receber do FM1…',
    downloadPatchFile: 'Baixar som',
    bankFileUnavailable:
      'Não foi possível ler arquivos de banco. Recarregue a página e tente novamente.',
    patchFileUnavailable:
      'Não foi possível abrir os arquivos de som. Recarregue a página e tente novamente.',
    receivePatchUnavailable:
      'Não foi possível receber sons. Recarregue a página e tente novamente.',
    presetFileInexact:
      '“{{name}}” não pode ser gravado exatamente como arquivo de presets da Baud Girl, então não foi baixado.',
    everywhere: {
      workspace: 'Seus bancos de sons',
      savedBanks: 'Bancos salvos',
      catalog: 'Outros bancos de sons DX7',
      play: 'Tocar {{name}} de {{origin}}',
      playTitle:
        'Clique para tocar {{name}} pelo buffer de edição do FM1; clique duas vezes para copiar e editar',
      copy: 'Copiar {{name}} para um banco',
      truncated:
        'Mostrando os primeiros {{shown}} de {{total}} resultados. Digite mais para refinar a busca.',
      loading: 'Buscando em outros bancos de sons DX7…',
      loadFailed:
        'Não foi possível buscar nos bancos salvos e em outros bancos de sons DX7. Recarregue a página e tente novamente.',
      playFailed: 'Não foi possível tocar o som.',
      copiesHidden: 'Sons duplicados não são mostrados.',
    },
    slotVirtualAnalogTitle:
      'Clique para selecionar {{name}} no FM1, que toca o preset Virtual Analog guardado ali',
    slotVirtualAnalogAddedTitle:
      '{{name}} é um preset Virtual Analog, que só toca a partir dos bancos A a D do FM1',
    slotEightBitTitle:
      'Clique para selecionar {{name}} no FM1, que toca o preset 8-Bit guardado ali',
    slotEightBitAddedTitle:
      '{{name}} é um preset 8-Bit, que só toca a partir dos bancos A a D do FM1',
    virtualAnalogPatch: 'Preset Virtual Analog',
    eightBitPatch: 'Preset 8-Bit',
    sentStatusWithInit:
      'O banco {{bank}} foi enviado, com INIT VOICE no lugar do seu preset Virtual Analog ou 8-Bit. Escolha o destino no FM1.',
    sentStatusWithInitFmLab:
      'O banco {{bank}} foi enviado, com INIT VOICE no lugar do seu preset Virtual Analog ou 8-Bit. O FM Lab salvou o envio no banco de usuário em que está.',
    sentStatusWithInit_other:
      'O banco {{bank}} foi enviado, com INIT VOICE no lugar dos seus {{count, number}} presets Virtual Analog ou 8-Bit. Escolha o destino no FM1.',
    sentStatusWithInitFmLab_other:
      'O banco {{bank}} foi enviado, com INIT VOICE no lugar dos seus {{count, number}} presets Virtual Analog ou 8-Bit. O FM Lab salvou o envio no banco de usuário em que está.',
    virtualAnalogInitNote:
      'Um banco DX7 não tem lugar para um preset Virtual Analog ou 8-Bit, então o deste banco é enviado como INIT VOICE.',
    virtualAnalogInitNote_other:
      'Um banco DX7 não tem lugar para presets Virtual Analog ou 8-Bit, então os {{count, number}} deste banco são enviados como INIT VOICE.',
    fmPatch: 'Som FM',
    fmTag: 'FM',
    virtualAnalogTag: 'VA',
    eightBitTag: '8B',
    engineTitle: '{{engine}}\n{{action}}',
  },
  namedBanks: {
    saving: 'Salvando…',
    title: 'Meus bancos salvos',
    intro: 'Escolha um banco salvo para carregar em “{{bank}}”.',
    saveCurrent: 'Salvar “{{bank}}”',
    snapshotHelp: 'Cria uma cópia independente dos 32 sons e de seus efeitos do FM1.',
    name: 'Nome do banco',
    namePlaceholder: 'ex.: Show – sábado',
    description: 'Descrição (opcional)',
    descriptionPlaceholder: 'Observações sobre este banco',
    save: 'Salvar banco',
    saveMenu: 'Salvar banco…',
    loadBank: 'Carregar banco…',
    editDetails: 'Editar detalhes',
    update: 'Atualizar detalhes',
    savedBanks: 'Bancos salvos',
    count: '{{count, number}} banco salvo',
    count_other: '{{count, number}} bancos salvos',
    search: 'Pesquisar bancos salvos',
    loading: 'Carregando bancos salvos…',
    empty: 'Ainda não há bancos salvos. Salve o banco selecionado para criar um.',
    noMatches: 'Nenhum banco salvo corresponde à pesquisa.',
    load: 'Carregar',
    updatedAt: 'Atualizado em {{date}}',
    rename: 'Editar {{name}}',
    download: 'Baixar {{name}} como SysEx',
    downloadAction: 'Baixar arquivo SysEx',
    duplicate: 'Duplicar {{name}}',
    duplicateAction: 'Duplicar banco',
    delete: 'Excluir {{name}}',
    deleteAction: 'Excluir banco',
    deleteConfirm: 'Excluir “{{name}}” permanentemente deste navegador?',
    loadConfirm: 'Substituir os 32 sons de “{{bank}}” por “{{name}}”?',
    replaceAction: 'Substituir sons',
    conflict:
      'Este banco salvo foi alterado ou excluído em outra aba. Suas edições continuam aqui. Recarregue os bancos salvos e reabra os detalhes para conferir a versão mais recente.',
    reload: 'Recarregar bancos salvos',
    operationFailed: 'A operação do banco salvo falhou.',
    openFailed: 'Não foi possível abrir os bancos salvos. Recarregue a página e tente novamente.',
    loadFailed: 'Não foi possível carregar os bancos salvos do armazenamento do navegador.',
    damagedBanks:
      'Alguns bancos salvos não puderam ser lidos e foram ocultados. Eles permanecem intactos no armazenamento do navegador.',
    saved: '“{{name}}” salvo.',
    updated: '“{{name}}” atualizado.',
    downloaded: '“{{name}}” baixado.',
    copied: '“{{name}}” criado.',
    deleted: '“{{name}}” excluído.',
    loaded: '“{{name}}” carregado em “{{bank}}”.',
    downloadedWithInit:
      '“{{name}}” foi baixado, com INIT VOICE no lugar do seu preset Virtual Analog ou 8-Bit.',
    downloadedWithInit_other:
      '“{{name}}” foi baixado, com INIT VOICE no lugar dos seus {{count, number}} presets Virtual Analog ou 8-Bit.',
  },
  backup: {
    fxPresets: 'Presets de FX',
    notInOlderBackup: 'Não incluído (backup antigo)',
    menuOtherFiles: 'Outros arquivos',
    menuHeading: 'Backup',
    download: 'Baixar backup',
    restore: 'Restaurar de um backup…',
    lastBackup: 'Último backup: {{date}}',
    downloaded: 'Baixando um backup dos seus bancos e bancos salvos.',
    downloadedWithoutSavedBanks:
      'Baixando um backup dos seus bancos. Não foi possível ler os bancos salvos, então eles não estão incluídos.',
    downloadedWithoutDamaged:
      'Baixando um backup. Alguns bancos salvos não puderam ser lidos, então não estão incluídos.',
    downloadedWithoutDamagedFx:
      'Baixando um backup. Os presets de FX que não puderam ser lidos não estão incluídos.',
    downloadedWithoutBanksAndFx:
      'Baixando um backup. Os bancos salvos e os presets de FX que não puderam ser lidos não estão incluídos.',
    unavailable: 'Não foi possível abrir os backups. Recarregue a página e tente novamente.',
    unavailableUnsaved:
      'Não foi possível preparar o backup. Mantenha esta aba aberta, porque suas últimas alterações não estão salvas, e tente novamente.',
    restoreTitle: 'Restaurar de um backup',
    restoreIntro: 'Escolha um arquivo criado com Baixar backup. Nada muda até você confirmar.',
    chooseFile: 'Escolher um arquivo de backup',
    reading: 'Lendo o backup…',
    backedUpAt: 'Data do backup',
    workspaceBanks: 'Bancos',
    patches: 'Sons',
    savedBanks: 'Bancos salvos',
    toAdd: 'Serão adicionados',
    alreadyHere: 'Já existem, mantidos',
    unreadable: 'Ilegíveis',
    workspaceEffect:
      'Seus bancos e todos os seus sons são substituídos pelos do backup. Desfazer na notificação seguinte os traz de volta.',
    savedBanksEffect:
      'Os bancos salvos só são adicionados. Um que já esteja neste navegador fica como está, e Desfazer não remove os adicionados.',
    fxPresetsEffect: 'Os presets de FX são adicionados. Os que já estão aqui são mantidos.',
    restoreAction: 'Restaurar backup',
    restoring: 'Restaurando…',
    restored: 'O backup de {{date}} foi restaurado.',
    errors: {
      format:
        'Este arquivo não é um backup deste app. Escolha um arquivo .json criado com Baixar backup.',
      newer:
        'Este backup foi criado por uma versão mais nova do app. Recarregue a página para atualizá-lo e tente novamente.',
      damaged:
        'Este backup está danificado e não pode ser restaurado. Tente outro arquivo de backup.',
      size: 'Este arquivo é grande demais para ser um backup deste app.',
      read: 'Não foi possível ler o arquivo. Escolha-o de novo.',
      restoreFailed:
        'O armazenamento do navegador não conseguiu concluir a restauração, então sua biblioteca não foi substituída. Os bancos salvos deste backup que já tinham sido adicionados foram mantidos.',
      restoreFxFailed:
        'Não foi possível salvar os presets de FX deste backup, então sua biblioteca não foi substituída e nenhum preset de FX foi adicionado.',
      restoreFxFailedBanksKept:
        'Não foi possível salvar os presets de FX deste backup, então sua biblioteca não foi substituída e nenhum preset de FX foi adicionado. Os bancos salvos deste backup foram adicionados antes e foram mantidos.',
    },
  },
  dx747Parts: {
    line: 'Parte {{part}} ({{name}})',
    lineLayer: 'Parte {{part}}, camada {{layer}} de {{layers}} ({{name}})',
    partHelp:
      'Um som que você clica ou abre vai para esta parte, no canal de notas {{channel}}, como edição não salva. Numa parte com várias camadas, ele substitui a camada selecionada no FM1; selecione outra lá para enviar a ela.',
    noPart: 'Nenhuma parte no canal {{channel}}',
    noPartHelp:
      'Nenhuma parte do DX747 usa o canal de notas {{channel}}, então os sons não são enviados. Escolha o canal de uma parte como canal de notas nas configurações MIDI, ou dê o canal {{channel}} a uma parte no FM1.',
    helpLabel: 'Partes do DX747',
    sent: '“{{name}}” enviado para a parte {{part}}.',
    sentLayer: '“{{name}}” enviado para a parte {{part}}, camada {{layer}} de {{layers}}.',
  },
  officialOpenTracks: {
    sent: '“{{name}}” enviado para a faixa {{track}}. Salve o projeto no FM1 para mantê-lo.',
    noTrack:
      'O canal de notas {{channel}} não chega a nenhuma faixa, então o som não foi enviado. O Open toca as faixas 1 a 7 nos canais 1 a 7 e a faixa 8 no canal 10: escolha um deles como canal de notas nas configurações MIDI.',
    notDx7:
      'A faixa {{track}} usa {{engine}}, que não aceita um som, então nada foi enviado. Coloque a faixa {{track}} em DX7 no FM1 ou escolha o canal de notas de uma faixa que use DX7.',
    unread:
      'O FM1 não informou qual motor a faixa {{track}} usa, então o som não foi enviado. Verifique se o FM1 está conectado e tente de novo.',
    sentSmk37:
      '“{{name}}” enviado para a faixa {{track}}. Salve o projeto no SMK-37 para mantê-lo.',
    notDx7Smk37:
      'A faixa {{track}} usa {{engine}}, que não aceita um som, então nada foi enviado. Coloque a faixa {{track}} em DX7 no SMK-37 ou escolha o canal de notas de uma faixa que use DX7.',
    unreadSmk37:
      'O SMK-37 não informou qual motor a faixa {{track}} usa, então o som não foi enviado. Verifique se o SMK-37 está conectado e tente de novo.',
  },
  attract: {
    pressAnyKey: 'PRESSIONE QUALQUER TECLA',
    switchOff: 'Desative o protetor de tela em Configurações ⋮',
  },
} as const
