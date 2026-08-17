import type { OpeningData } from '../types/chess.types';

export const OPENINGS_DATA: OpeningData[] = [
  // ==========================================
  // --- 1. ОТКРЫТЫЕ ДЕБЮТЫ (1. e4 e5) ---
  // ==========================================

  // 1. Итальянская партия
  {
    id: 'italian-game',
    name: 'Итальянская партия',
    eco: 'C50',
    category: 'open',
    playerColor: 'white',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Быстрое гармоничное развитие легких фигур и борьба за центральное поле d5.',
      'Прямое фигурное давление слона c4 на уязвимый пункт f7.',
      'Подготовка надежной короткой рокировки и центрального наката c2-c3 с d2-d4.'
    ],
    moves: [
      {
        moveSan: 'e4',
        from: 'e2',
        to: 'e4',
        explanation: 'Захват центра и открытие диагоналей для ферзя и белопольного слона.',
        arrows: [['e2', 'e4', 'rgb(59, 130, 246)']],
        highlightSquares: ['e4', 'd5']
      },
      {
        moveSan: 'e5',
        from: 'e7',
        to: 'e5',
        explanation: 'Симметричный ответ черных с контролем поля d4.'
      },
      {
        moveSan: 'Nf3',
        from: 'g1',
        to: 'f3',
        explanation: 'Развитие коня с немедленной атакой незащищенной пешки e5.',
        arrows: [['f3', 'e5', 'rgb(239, 68, 68)']]
      },
      {
        moveSan: 'Nc6',
        from: 'b8',
        to: 'c6',
        explanation: 'Черные защищают пешку e5 и контролируют центральные поля.'
      },
      {
        moveSan: 'Bc4',
        from: 'f1',
        to: 'c4',
        explanation: 'Главный ход: слон выходит на активную позицию, прицеливаясь в слабую пешку f7.',
        arrows: [['c4', 'f7', 'rgb(239, 68, 68)']]
      },
      {
        moveSan: 'Bc5',
        from: 'f8',
        to: 'c5',
        explanation: 'Giuoco Piano (тихая игра): черные зеркально развивают слона.'
      }
    ],
    blunderTraps: [
      {
        triggerMoveSan: 'd6',
        fenBefore: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
        blunderFeedback: 'Пассивный ход d6 перекрывает слона f8 и дает белым комфортный захват центра через d4!',
        refutationMoves: ['d4', 'exd4', 'Nxd4']
      }
    ]
  },

  // 2. Испанская партия (Ruy Lopez)
  {
    id: 'ruy-lopez',
    name: 'Испанская партия',
    eco: 'C60',
    category: 'open',
    playerColor: 'white',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Косвенное долговременное давление на пешку e5 через связку коня c6.',
      'Глубокая позиционная борьба за инициативу на обоих флангах.',
      'Планы с пешечным накатом c3-d4 и переводом коня b1-d2-f1-g3.'
    ],
    moves: [
      { moveSan: 'e4', from: 'e2', to: 'e4', explanation: 'Первый шаг к захвату центра.' },
      { moveSan: 'e5', from: 'e7', to: 'e5', explanation: 'Классический симметричный ответ черных.' },
      { moveSan: 'Nf3', from: 'g1', to: 'f3', explanation: 'Атака пешки e5.' },
      { moveSan: 'Nc6', from: 'b8', to: 'c6', explanation: 'Защита пешки e5.' },
      {
        moveSan: 'Bb5',
        from: 'f1',
        to: 'b5',
        explanation: 'Испанский слон связывает коня c6, оказывая давление на опору пункта e5.',
        arrows: [['b5', 'c6', 'rgb(239, 68, 68)']]
      },
      {
        moveSan: 'a6',
        from: 'a7',
        to: 'a6',
        explanation: 'Защита Морфи: черные сразу задают вопрос испанскому слону.'
      }
    ],
    blunderTraps: [
      {
        triggerMoveSan: 'f6',
        fenBefore: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
        blunderFeedback: 'Ход f6 грубо ослабляет диагональ e8-h5 и отнимает лучшее поле у коня g8, позволяя белым захватить инициативу ударом d4!',
        refutationMoves: ['d4', 'exd4', 'Nxd4']
      }
    ]
  },

  // 3. Защита двух коней
  {
    id: 'two-knights-defense',
    name: 'Защита двух коней',
    eco: 'C57',
    category: 'open',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Контратакующий ответ черных: немедленное нападение на пешку e4 вместо пассивной защиты.',
      'Острая тактическая борьба при ходе 4. Ng5 с жертвой пешки ради опережения в развитии.',
      'Быстрый перехват инициативы на ферзевом фланге.'
    ],
    moves: [
      { moveSan: 'e4', from: 'e2', to: 'e4', explanation: 'Захват центра белыми.' },
      { moveSan: 'e5', from: 'e7', to: 'e5', explanation: 'Симметричный ответ.' },
      { moveSan: 'Nf3', from: 'g1', to: 'f3', explanation: 'Развитие коня с нападением на e5.' },
      { moveSan: 'Nc6', from: 'b8', to: 'c6', explanation: 'Защита пешки e5.' },
      { moveSan: 'Bc4', from: 'f1', to: 'c4', explanation: 'Белые нацеливают слона на пункт f7.' },
      {
        moveSan: 'Nf6',
        from: 'g8',
        to: 'f6',
        explanation: 'Защита двух коней: черные контратакуют белую пешку e4.',
        arrows: [['f6', 'e4', 'rgb(59, 130, 246)']]
      }
    ],
    blunderTraps: [
      {
        triggerMoveSan: 'd6',
        fenBefore: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 4 3',
        blunderFeedback: 'Пассивный ход d6 допускает мощную атаку на пункт f7 ходом Ng5 с угрозой вилки на f7!',
        refutationMoves: ['Ng5', 'd5', 'exd5']
      }
    ]
  },

  // 4. Шотландская партия
  {
    id: 'scotch-game',
    name: 'Шотландская партия',
    eco: 'C45',
    category: 'open',
    playerColor: 'white',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Немедленное вскрытие центра на 3-м ходу (d2-d4).',
      'Получение простора для фигур и владение открытой вертикалью d.',
      'Быстрый перенос борьбы в открытый эндшпиль или острую фигурную игру.'
    ],
    moves: [
      { moveSan: 'e4', from: 'e2', to: 'e4', explanation: 'Старт в центр.' },
      { moveSan: 'e5', from: 'e7', to: 'e5', explanation: 'Ответ в центр.' },
      { moveSan: 'Nf3', from: 'g1', to: 'f3', explanation: 'Нападение на пешку e5.' },
      { moveSan: 'Nc6', from: 'b8', to: 'c6', explanation: 'Защита пешки e5.' },
      {
        moveSan: 'd4',
        from: 'd2',
        to: 'd4',
        explanation: 'Шотландский прорыв: прямой подрыв пешки e5 в центре.',
        arrows: [['d2', 'd4', 'rgb(59, 130, 246)']]
      },
      { moveSan: 'exd4', from: 'e5', to: 'd4', explanation: 'Черные вынуждены бить пешку.' }
    ],
    blunderTraps: []
  },

  // 5. Королевский гамбит
  {
    id: 'kings-gambit',
    name: 'Королевский гамбит',
    eco: 'C30',
    category: 'open',
    playerColor: 'white',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Жертва пешки f2-f4 ради скорейшего устранения пешки e5 и захвата центра d2-d4.',
      'Вскрытие полуоткрытой вертикали f для ладьи после рокировки.',
      'Яркая романтическая атака на короля черных.'
    ],
    moves: [
      { moveSan: 'e4', from: 'e2', to: 'e4', explanation: 'Захват центра.' },
      { moveSan: 'e5', from: 'e7', to: 'e5', explanation: 'Симметричный ответ.' },
      {
        moveSan: 'f4',
        from: 'f2',
        to: 'f4',
        explanation: 'Королевский гамбит! Белые жертвуют пешку ради захвата центра и темпа.',
        arrows: [['f2', 'f4', 'rgb(239, 68, 68)']]
      },
      { moveSan: 'exf4', from: 'e5', to: 'f4', explanation: 'Принятый королевский гамбит.' },
      {
        moveSan: 'Nf3',
        from: 'g1',
        to: 'f3',
        explanation: 'Критически важный ход: конь предотвращает опасный шах ферзем Qh4+.',
        highlightSquares: ['h4']
      },
      { moveSan: 'g5', from: 'g7', to: 'g5', explanation: 'Черные удерживают гамбитную пешку ценой ослабления королевского фланга.' }
    ],
    blunderTraps: []
  },

  // 6. Дебют четырех коней
  {
    id: 'four-knights-game',
    name: 'Дебют четырех коней',
    eco: 'C48',
    category: 'open',
    playerColor: 'white',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Максимально быстрое и симметричное гармоничное развитие всех коней.',
      'Плотная позиционная игра с акцентом на центральный контроль.',
      'Переход в испанские структуры через Bb5 или разгрузка центра ходом d4.'
    ],
    moves: [
      { moveSan: 'e4', from: 'e2', to: 'e4', explanation: 'Ход в центр.' },
      { moveSan: 'e5', from: 'e7', to: 'e5', explanation: 'Симметричный ответ.' },
      { moveSan: 'Nf3', from: 'g1', to: 'f3', explanation: 'Развитие коня.' },
      { moveSan: 'Nc6', from: 'b8', to: 'c6', explanation: 'Развитие коня черных.' },
      { moveSan: 'Nc3', from: 'b1', to: 'c3', explanation: 'Белые выводят второго коня.' },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Все 4 коня на доске — дебют четырех коней.' }
    ],
    blunderTraps: []
  },

  // ==========================================
  // --- 2. ПОЛУОТКРЫТЫЕ ДЕБЮТЫ (1. e4 ...) ---
  // ==========================================

  // 7. Сицилианская защита
  {
    id: 'sicilian-defense',
    name: 'Сицилианская защита',
    eco: 'B20',
    category: 'semi_open',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Асимметричная контригра: размен фланговой пешки "c" на центральную пешку "d".',
      'Вскрытие вертикали "c" для ладейного давления на ферзевом фланге.',
      'Острые динамические позиции с перевесом пешечной массы черных в центре.'
    ],
    moves: [
      { moveSan: 'e4', from: 'e2', to: 'e4', explanation: 'Белые начинают классическим ходом в центр.' },
      {
        moveSan: 'c5',
        from: 'c7',
        to: 'c5',
        explanation: 'Сицилианский подрыв: борьба за центр с фланга, избегая симметричных структур.',
        arrows: [['c7', 'c5', 'rgb(59, 130, 246)']]
      },
      { moveSan: 'Nf3', from: 'g1', to: 'f3', explanation: 'Белые готовят центральный прорыв d2-d4.' },
      { moveSan: 'd6', from: 'd7', to: 'd6', explanation: 'Контроль полей e5 и c5, подготовка вывода коня на f6.' },
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Белые вскрывают центр.' },
      { moveSan: 'cxd4', from: 'c5', to: 'd4', explanation: 'Ключевой размен: черные получают 2 центральные пешки против 1 у белых.' }
    ],
    blunderTraps: []
  },

  // 8. Французская защита
  {
    id: 'french-defense',
    name: 'Французская защита',
    eco: 'C00',
    category: 'semi_open',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Прочная пешечная цепь d5-e6 с постоянным подрывом белого центра ходом c7-c5.',
      'Фигурная игра по вертикали c и давление на основание пешечной цепи белых (пункт d4).',
      'Главная проблема черных — «плохой» французский белопольный слон на c8.'
    ],
    moves: [
      { moveSan: 'e4', from: 'e2', to: 'e4', explanation: 'Белые занимают центр.' },
      {
        moveSan: 'e6',
        from: 'e7',
        to: 'e6',
        explanation: 'Французский ход: подготовка надежного продвижения d7-d5.',
        arrows: [['e7', 'e6', 'rgb(59, 130, 246)']]
      },
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Белые создают идеальный пешечный центр.' },
      {
        moveSan: 'd5',
        from: 'd7',
        to: 'd5',
        explanation: 'Прямой контрудар по пешке e4.',
        arrows: [['d5', 'e4', 'rgb(239, 68, 68)']]
      },
      { moveSan: 'Nc3', from: 'b1', to: 'c3', explanation: 'Классическая система: защита пешки e4.' },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Черные усиливают давление на центр белых.' }
    ],
    blunderTraps: []
  },

  // 9. Защита Каро-Канн
  {
    id: 'caro-kann',
    name: 'Защита Каро-Канн',
    eco: 'B10',
    category: 'semi_open',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Создание сверхпрочного гранитного пешечного центра.',
      'В отличие от Французской защиты, белопольный слон c8 не заперт и выходит в игру.',
      'Надежный эндшпиль без органических слабостей в пешечной структуре.'
    ],
    moves: [
      { moveSan: 'e4', from: 'e2', to: 'e4', explanation: 'Белые начинают классическим ходом в центр.' },
      {
        moveSan: 'c6',
        from: 'c7',
        to: 'c6',
        explanation: 'Подготовка надежного удара по центру ходом d7-d5 без запирания слона c8.',
        arrows: [['c7', 'c6', 'rgb(59, 130, 246)']]
      },
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Белые захватывают полный пешечный центр.' },
      {
        moveSan: 'd5',
        from: 'd7',
        to: 'd5',
        explanation: 'Прямой контрудар по пешке e4.',
        arrows: [['d5', 'e4', 'rgb(239, 68, 68)']]
      },
      { moveSan: 'Nc3', from: 'b1', to: 'c3', explanation: 'Главная система: белые защищают пешку e4 конем.' },
      { moveSan: 'dxe4', from: 'd5', to: 'e4', explanation: 'Разгрузка центра и подготовка вывода слона на f5 или g4.' }
    ],
    blunderTraps: []
  },

  // 10. Скандинавская защита
  {
    id: 'scandinavian-defense',
    name: 'Скандинавская защита',
    eco: 'B01',
    category: 'semi_open',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Немедленный подрыв центра белых на первом же ходу (1... d5).',
      'Быстрое вскрытие вертикалей и развитие фигур без пешечных зажимов.',
      'Маневренная игра ферзем после раннего выхода в центр.'
    ],
    moves: [
      { moveSan: 'e4', from: 'e2', to: 'e4', explanation: 'Ход белых в центр.' },
      {
        moveSan: 'd5',
        from: 'd7',
        to: 'd5',
        explanation: 'Скандинавский контрудар: атака белой пешки e4.',
        arrows: [['d7', 'd5', 'rgb(239, 68, 68)']]
      },
      { moveSan: 'exd5', from: 'e4', to: 'd5', explanation: 'Белые принимают вызов и забирают пешку.' },
      {
        moveSan: 'Qxd5',
        from: 'd8',
        to: 'd5',
        explanation: 'Основная линия: ранний выход ферзя в центр.',
        arrows: [['d8', 'd5', 'rgb(59, 130, 246)']]
      },
      {
        moveSan: 'Nc3',
        from: 'b1',
        to: 'c3',
        explanation: 'Белые развивают коня с темпом, атакуя черного ферзя.',
        arrows: [['c3', 'd5', 'rgb(239, 68, 68)']]
      },
      { moveSan: 'Qa5', from: 'd5', to: 'a5', explanation: 'Классическое отступление ферзя на безопасную диагональ.' }
    ],
    blunderTraps: []
  },

  // 11. Защита Алехина
  {
    id: 'alekhine-defense',
    name: 'Защита Алехина',
    eco: 'B02',
    category: 'semi_open',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Провокационная стратегия: выманивание белых пешек вперед для их последующей контратаки.',
      'Черный конь приманивает белые пешки, растягивая их центр.',
      'Фигурный подрыв выдвинутого пешечного центра белых ходами d7-d6 и c7-c5.'
    ],
    moves: [
      { moveSan: 'e4', from: 'e2', to: 'e4', explanation: 'Белые захватывают центр.' },
      {
        moveSan: 'Nf6',
        from: 'g8',
        to: 'f6',
        explanation: 'Защита Алехина: конь немедленно атакует e4, провоцируя продвижение.',
        arrows: [['f6', 'e4', 'rgb(239, 68, 68)']]
      },
      {
        moveSan: 'e5',
        from: 'e4',
        to: 'e5',
        explanation: 'Белые прогоняют коня и захватывают пространство.',
        arrows: [['e4', 'e5', 'rgb(59, 130, 246)']]
      },
      { moveSan: 'Nd5', from: 'f6', to: 'd5', explanation: 'Конь занимает центральное поле.' },
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Белые укрепляют пространственный перевес.' },
      { moveSan: 'd6', from: 'd7', to: 'd6', explanation: 'Черные начинают немедленный подрыв белой пешечной цепи.' }
    ],
    blunderTraps: []
  },

  // 12. Защита Пирца-Уфимцева
  {
    id: 'pirc-defense',
    name: 'Защита Пирца-Уфимцева',
    eco: 'B07',
    category: 'semi_open',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Гипермодернистский подход против 1. e4: фианкетто слона на g7.',
      'Черные позволяют белым выстроить широкий пешечный дуэт e4/d4.',
      'Давление на центр ходами e7-e5 или c7-c5 с опорой на чернопольного слона.'
    ],
    moves: [
      { moveSan: 'e4', from: 'e2', to: 'e4', explanation: 'Белые занимают центр.' },
      { moveSan: 'd6', from: 'd7', to: 'd6', explanation: 'Гибкий подготовительный ход черных.' },
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Белые формируют сильный центр.' },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Нападение на пешку e4.' },
      { moveSan: 'Nc3', from: 'b1', to: 'c3', explanation: 'Защита центральной пешки.' },
      {
        moveSan: 'g6',
        from: 'g7',
        to: 'g6',
        explanation: 'Черные готовят фианкетто королевского слона на g7.'
      }
    ],
    blunderTraps: []
  },

  // ==========================================
  // --- 3. ЗАКРЫТЫЕ И ПОЛУЗАКРЫТЫЕ ДЕБЮТЫ (1. d4 ...) ---
  // ==========================================

  // 13. Ферзевый гамбит (Отказанный)
  {
    id: 'queens-gambit',
    name: 'Ферзевый гамбит',
    eco: 'D06',
    category: 'closed',
    playerColor: 'white',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Жертва фланговой пешки "c" ради уничтожения центрального форпоста черных d5.',
      'Быстрый захват центрального пространства пешками e2-e4.',
      'Мощное давление по полуоткрытой вертикали "c".'
    ],
    moves: [
      {
        moveSan: 'd4',
        from: 'd2',
        to: 'd4',
        explanation: 'Захват центра с надежной защитой ферзем.',
        arrows: [['d2', 'd4', 'rgb(59, 130, 246)']]
      },
      { moveSan: 'd5', from: 'd7', to: 'd5', explanation: 'Черные надежно отвечают в центр.' },
      {
        moveSan: 'c4',
        from: 'c2',
        to: 'c4',
        explanation: 'Ферзевый гамбит! Белые атакуют пешку d5 и предлагают размен.',
        arrows: [['c4', 'd5', 'rgb(239, 68, 68)']]
      },
      {
        moveSan: 'e6',
        from: 'e7',
        to: 'e6',
        explanation: 'Отказанный ферзевый гамбит: черные укрепляют центр ценой слона c8.'
      },
      { moveSan: 'Nc3', from: 'b1', to: 'c3', explanation: 'Наращивание фигурного давления на пункт d5.' },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Развитие коня и защита пешечной цепи.' }
    ],
    blunderTraps: []
  },

  // 14. Принятый ферзевый гамбит
  {
    id: 'queens-gambit-accepted',
    name: 'Принятый ферзевый гамбит',
    eco: 'D20',
    category: 'closed',
    playerColor: 'white',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Черные забирают пешку c4, временно сдавая центр ради быстрого и свободного развития фигур.',
      'Попытка цепляться за пешку c4 ходом b7-b5 ошибочна и наказывается белыми.',
      'Черные подрывают центр белых ходами c7-c5 или e7-e5.'
    ],
    moves: [
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Ход ферзевой пешки.' },
      { moveSan: 'd5', from: 'd7', to: 'd5', explanation: 'Ответ черных в центр.' },
      { moveSan: 'c4', from: 'c2', to: 'c4', explanation: 'Предложение гамбита.' },
      {
        moveSan: 'dxc4',
        from: 'd5',
        to: 'c4',
        explanation: 'Принятый гамбит: черные уступают центр в обмен на свободные диагонали.',
        arrows: [['d5', 'c4', 'rgb(59, 130, 246)']]
      },
      { moveSan: 'Nf3', from: 'g1', to: 'f3', explanation: 'Белые берут под контроль поле e5 и готовят отыгрыш пешки.' },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Развитие коня черных.' }
    ],
    blunderTraps: [
      {
        triggerMoveSan: 'b5',
        fenBefore: 'rnbqkbnr/ppp1pppp/8/8/2pP4/5N2/PP2PPPP/RNBQKB1R b KQkq - 1 3',
        blunderFeedback: 'Попытка удержать пешку ходом 3... b5? наказывается немедленным подрывом 4. a4! c6 5. axb5 cxb5 6. b3!, полностью разрушающим ферзевый фланг черных.',
        refutationMoves: ['a4', 'c6', 'axb5', 'cxb5', 'b3']
      }
    ]
  },

  // 15. Славянская защита
  {
    id: 'slav-defense',
    name: 'Славянская защита',
    eco: 'D10',
    category: 'closed',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Укрепление пешки d5 ходом c7-c6 без блокировки белопольного слона c8.',
      'Исключительная пешечная монолитность и устойчивость.',
      'Возможность комфортного вывода слона на f5 или g4.'
    ],
    moves: [
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Белые ставят пешку в центр.' },
      { moveSan: 'd5', from: 'd7', to: 'd5', explanation: 'Симметричный ответ черных.' },
      { moveSan: 'c4', from: 'c2', to: 'c4', explanation: 'Атака пункта d5.' },
      {
        moveSan: 'c6',
        from: 'c7',
        to: 'c6',
        explanation: 'Славянский ход: защита центра пешкой "c", оставляя дорогу слону c8.',
        arrows: [['c7', 'c6', 'rgb(59, 130, 246)']]
      },
      { moveSan: 'Nf3', from: 'g1', to: 'f3', explanation: 'Развитие коня.' },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Развитие коня черных с контролем центра.' }
    ],
    blunderTraps: []
  },

  // 16. Лондонская система
  {
    id: 'london-system',
    name: 'Лондонская система',
    eco: 'D02',
    category: 'closed',
    playerColor: 'white',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Универсальная, надежная схема расстановки фигур белых вне зависимости от ответа черных.',
      'Вывод темнопольного слона на активное поле f4 ДО закрытия пешечной цепи ходом e2-e3.',
      'Создание пешечного клина c3-d4-e3 и форпоста коня на e5.'
    ],
    moves: [
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Старт ферзевой пешкой.' },
      { moveSan: 'd5', from: 'd7', to: 'd5', explanation: 'Классический ответ черных.' },
      {
        moveSan: 'Bf4',
        from: 'c1',
        to: 'f4',
        explanation: 'Визитная карточка Лондона: слон выходит на активную позицию до хода e3.',
        arrows: [['c1', 'f4', 'rgb(59, 130, 246)']]
      },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Развитие коня черных.' },
      {
        moveSan: 'e3',
        from: 'e2',
        to: 'e3',
        explanation: 'Белые замыкают надежную гранитную пешечную цепь.'
      },
      { moveSan: 'c5', from: 'c7', to: 'c5', explanation: 'Черные контратакуют основание центра белых.' }
    ],
    blunderTraps: []
  },

  // 17. Староиндийская защита
  {
    id: 'kings-indian',
    name: 'Староиндийская защита',
    eco: 'E60',
    category: 'semi_closed',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Гипермодернизм: черные уступают центр на первых ходах, фианкеттируя слона на g7.',
      'Подготовка сокрушительного контрудара e7-e5 или c7-c5.',
      'Грандиозные пешечные штурмы на королевском фланге при закрытом центре.'
    ],
    moves: [
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Белые начинают первым ходом ферзевой пешки.' },
      {
        moveSan: 'Nf6',
        from: 'g8',
        to: 'f6',
        explanation: 'Контроль поля e4 и подготовка гибкого пешечного построения.'
      },
      { moveSan: 'c4', from: 'c2', to: 'c4', explanation: 'Белые захватывают пространство на ферзевом фланге.' },
      {
        moveSan: 'g6',
        from: 'g7',
        to: 'g6',
        explanation: 'Подготовка «староиндийского» слона на диагональ h8–a1.'
      },
      { moveSan: 'Nc3', from: 'b1', to: 'c3', explanation: 'Подготовка полного захвата центра ходом e2-e4.' },
      {
        moveSan: 'Bg7',
        from: 'f8',
        to: 'g7',
        explanation: 'Слон занимает идеальную позицию для будущей атаки центра белых.'
      }
    ],
    blunderTraps: []
  },

  // 18. Защита Грюнфельда
  {
    id: 'grunfeld-defense',
    name: 'Защита Грюнфельда',
    eco: 'D80',
    category: 'semi_closed',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Черные провоцируют белых занять весь центр пешками (c4, d4, e4), чтобы затем атаковать его фигурами.',
      'Удар по центру ходом c7-c5 и давление слона g7 по большой диагонали.',
      'Динамичные позиции с перевесом проходных пешек черных на ферзевом фланге.'
    ],
    moves: [
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Ход в центр.' },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Развитие коня.' },
      { moveSan: 'c4', from: 'c2', to: 'c4', explanation: 'Захват пространства белыми.' },
      { moveSan: 'g6', from: 'g7', to: 'g6', explanation: 'Подготовка фианкетто.' },
      { moveSan: 'Nc3', from: 'b1', to: 'c3', explanation: 'Белые готовят захват центра пешкой e4.' },
      {
        moveSan: 'd5',
        from: 'd7',
        to: 'd5',
        explanation: 'Удар Грюнфельда: немедленный подрыв центра до того, как белые сыграют e4.',
        arrows: [['d7', 'd5', 'rgb(239, 68, 68)']]
      }
    ],
    blunderTraps: []
  },

  // 19. Защита Нимцовича
  {
    id: 'nimzo-indian',
    name: 'Защита Нимцовича',
    eco: 'E20',
    category: 'semi_closed',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Связка коня c3 слоном Bb4 для предотвращения хода e2-e4.',
      'Готовность разменять слона на коня ценой порчи пешечной структуры белых (сдвоенные пешки c3/c4).',
      'Фигурная блокада сдвоенных пешек белых и давление на слабый пункт c4.'
    ],
    moves: [
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Первый ход ферзевой пешкой.' },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Контроль поля e4.' },
      { moveSan: 'c4', from: 'c2', to: 'c4', explanation: 'Пространство на ферзевом фланге.' },
      { moveSan: 'e6', from: 'e7', to: 'e6', explanation: 'Подготовка к выходу королевского слона.' },
      { moveSan: 'Nc3', from: 'b1', to: 'c3', explanation: 'Белые хотят сыграть e2-e4.' },
      {
        moveSan: 'Bb4',
        from: 'f8',
        to: 'b4',
        explanation: 'Защита Нимцовича: слон связывает коня c3 и берет пункт e4 под абсолютный контроль.',
        arrows: [['b4', 'c3', 'rgb(239, 68, 68)']]
      }
    ],
    blunderTraps: []
  },

  // 20. Новоиндийская защита
  {
    id: 'queens-indian',
    name: 'Новоиндийская защита',
    eco: 'E12',
    category: 'semi_closed',
    playerColor: 'black',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Применяется, когда белые играют 3. Nf3 вместо 3. Nc3, не пуская связку Нимцовича.',
      'Фианкетто ферзевого слона на b7 для контроля ключевого центрального поля e4.',
      'Сверхнадежная и гармоничная позиционная игра черных.'
    ],
    moves: [
      { moveSan: 'd4', from: 'd2', to: 'd4', explanation: 'Ход в центр.' },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Развитие коня.' },
      { moveSan: 'c4', from: 'c2', to: 'c4', explanation: 'Захват пространства.' },
      { moveSan: 'e6', from: 'e7', to: 'e6', explanation: 'Подготовка к развитию слона.' },
      { moveSan: 'Nf3', from: 'g1', to: 'f3', explanation: 'Белые развивают коня на f3.' },
      {
        moveSan: 'b6',
        from: 'b7',
        to: 'b6',
        explanation: 'Новоиндийский маневр: подготовка фианкетто слона на b7.',
        arrows: [['b7', 'b6', 'rgb(59, 130, 246)']]
      }
    ],
    blunderTraps: []
  },

  // ==========================================
  // --- 4. ФЛАНГОВЫЕ ДЕБЮТЫ (1. c4, 1. Nf3 ...) ---
  // ==========================================

  // 21. Английское начало
  {
    id: 'english-opening',
    name: 'Английское начало',
    eco: 'A10',
    category: 'flank_and_rare',
    playerColor: 'white',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Борьба за центр с фланга (контроль поля d5 пешкой c4).',
      'Гибкость: возможность перехода в сицилианские структуры с переменой цвета или ферзевый гамбит.',
      'Фианкетто слона на g2 с долговременным давлением по большой диагонали h1-a8.'
    ],
    moves: [
      {
        moveSan: 'c4',
        from: 'c2',
        to: 'c4',
        explanation: 'Английский ход: борьба за пункт d5 без движения центральных пешек.',
        arrows: [['c2', 'c4', 'rgb(59, 130, 246)']],
        highlightSquares: ['d5']
      },
      {
        moveSan: 'e5',
        from: 'e7',
        to: 'e5',
        explanation: '«Сицилианская защита за белых»: черные захватывают пространство в центре.'
      },
      { moveSan: 'Nc3', from: 'b1', to: 'c3', explanation: 'Белые усиливают контроль над пунктом d5.' },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Развитие коня черных.' },
      { moveSan: 'g3', from: 'g2', to: 'g3', explanation: 'Подготовка фианкетто слона на g2.' },
      { moveSan: 'd5', from: 'd7', to: 'd5', explanation: 'Черные вскрывают центр.' }
    ],
    blunderTraps: []
  },

  // 22. Дебют Рети
  {
    id: 'reti-opening',
    name: 'Дебют Рети',
    eco: 'A04',
    category: 'flank_and_rare',
    playerColor: 'white',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    strategicIdeas: [
      'Фланговое развитие фигур без раннего занятия центра пешками.',
      'Давление на центр черных с помощью двойного фианкетто (слоны на g2 и b2).',
      'Подрыв центра черных ходом c2-c4.'
    ],
    moves: [
      {
        moveSan: 'Nf3',
        from: 'g1',
        to: 'f3',
        explanation: 'Гибкий первый ход: контроль полей d4 и e5 без определения пешечной структуры.',
        arrows: [['g1', 'f3', 'rgb(59, 130, 246)']]
      },
      { moveSan: 'd5', from: 'd7', to: 'd5', explanation: 'Черные классически занимают центр пешкой.' },
      {
        moveSan: 'c4',
        from: 'c2',
        to: 'c4',
        explanation: 'Подрыв Рети: белые немедленно атакуют центральную пешку d5.',
        arrows: [['c4', 'd5', 'rgb(239, 68, 68)']]
      },
      { moveSan: 'c6', from: 'c7', to: 'c6', explanation: 'Черные надежно укрепляют центр.' },
      { moveSan: 'g3', from: 'g2', to: 'g3', explanation: 'Белые готовят фианкетто королевского слона.' },
      { moveSan: 'Nf6', from: 'g8', to: 'f6', explanation: 'Развитие коня черных.' }
    ],
    blunderTraps: []
  }
];