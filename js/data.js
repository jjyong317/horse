/* ÉTERNEL — 상품·퀴즈 데이터
   * Blue Eternity의 문구는 Figma 원본 그대로.
   * 다른 향의 상세 문구/노트는 Figma에 상세 화면이 없어 임시로 작성한 샘플입니다. */
window.ETERNEL_DATA = (function () {
  const IMG = 'assets/img/';
  const SIZES = [
    { ml: 30, price: 129000 },
    { ml: 50, price: 189000 },
    { ml: 100, price: 259000 },
  ];

  const perfumes = [
    {
      id: 'blue-eternity', no: '01', name: 'BLUE ETERNITY', kr: '푸른 영원', phonetic: '블루 이터니티',
      band: 'var(--scent-blue-eternity)', bandHex: '#091a28', pager: '#033966',
      img: IMG + 'blue-eternity.png',
      times: { dawn: IMG + 'blue-eternity-dawn.png', day: IMG + 'blue-eternity-day.png', night: IMG + 'blue-eternity.png' },
      tagline: '', desc: ['달빛이 내려앉은 밤바다, 끝없이 펼쳐진 푸른 수평선.', '깊고 맑은 물결이 오래도록 머무는 향입니다.'],
      notes: { top: ['베르가못', '시 솔트', '핑크 페퍼'], middle: ['아쿠아 노트', '아이리스', '재스민'], base: ['앰버', '화이트 머스크', '시더우드'] },
      facts: [['계열', '아쿠아 · 우디'], ['농도', '오 드 퍼퓸 (EDP)'], ['지속력', '6–8시간'], ['추천 시간', '저녁 · 밤']],
    },
    {
      id: 'silent-forest', no: '02', name: 'SILENT FOREST', kr: '고요한 숲', phonetic: '사일런트 포레스트',
      band: 'var(--scent-silent-forest)', bandHex: '#14251d', pager: '#14251d',
      img: IMG + 'silent-forest.png', tagline: '고요함을 품은 깊은 숲.',
      desc: ['안개가 걷히는 이른 숲, 이끼 위로 스미는 빛.', '촉촉한 나무 향이 조용히 감싸는 향입니다.'],
      notes: { top: ['유칼립투스', '시트러스'], middle: ['오크모스', '바이올렛 리프'], base: ['베티버', '파촐리', '시더우드'] },
      facts: [['계열', '그린 · 우디'], ['농도', '오 드 퍼퓸 (EDP)'], ['지속력', '5–7시간'], ['추천 시간', '아침 · 한낮']],
    },
    {
      id: 'golden-hour', no: '03', name: 'GOLDEN HOUR', kr: '황금빛 순간', phonetic: '골든 아워',
      band: 'var(--scent-golden-hour)', bandHex: '#392a1b', pager: '#392a1b',
      img: IMG + 'golden-hour.png', tagline: '황금빛으로 물드는 순간.',
      desc: ['사막 너머로 해가 기울며 모래가 금빛으로 물드는 시간.', '따뜻한 레진과 앰버가 길게 남는 향입니다.'],
      notes: { top: ['만다린', '사프란'], middle: ['오렌지 블라썸', '허니'], base: ['앰버', '벤조인', '바닐라'] },
      facts: [['계열', '앰버 · 오리엔탈'], ['농도', '오 드 퍼퓸 (EDP)'], ['지속력', '7–9시간'], ['추천 시간', '노을']],
    },
    {
      id: 'nocturnal-rose', no: '04', name: 'NOCTURNAL ROSE', kr: '밤에 피는 장미', phonetic: '녹터널 로즈',
      band: 'var(--scent-nocturnal-rose)', bandHex: '#301820', pager: '#301820',
      img: IMG + 'nocturnal-rose.png', tagline: '어둠 속에서 피어나는 우아함.',
      desc: ['달빛 아래 피어난 붉은 장미 정원.', '짙은 꽃잎과 스모키한 잔향이 어우러진 향입니다.'],
      notes: { top: ['블랙커런트', '핑크 페퍼'], middle: ['다마스크 로즈', '피오니'], base: ['우드', '머스크', '인센스'] },
      facts: [['계열', '플로럴 · 스모키'], ['농도', '오 드 퍼퓸 (EDP)'], ['지속력', '6–8시간'], ['추천 시간', '깊은 밤']],
    },
    {
      id: 'white-silence', no: '05', name: 'WHITE SILENCE', kr: '하얀 고요', phonetic: '화이트 사일런스',
      band: 'var(--scent-white-silence)', bandHex: '#39454f', pager: '#39454f',
      img: IMG + 'white-silence.png', tagline: '순백의 풍경에 머무는 고요.',
      desc: ['눈 덮인 설산 위, 차갑고 맑은 새벽 공기.', '깨끗한 머스크가 피부에 가볍게 머무는 향입니다.'],
      notes: { top: ['알데하이드', '레몬'], middle: ['화이트 티', '은방울꽃'], base: ['화이트 머스크', '캐시미어 우드'] },
      facts: [['계열', '머스크 · 프레시'], ['농도', '오 드 퍼퓸 (EDP)'], ['지속력', '4–6시간'], ['추천 시간', '새벽 · 아침']],
    },
  ];

  /* 캐러셀 순서 (Figma: White Silence · Silent Forest · [Blue Eternity] · Golden Hour · Nocturnal Rose) */
  const carouselOrder = ['white-silence', 'silent-forest', 'blue-eternity', 'golden-hour', 'nocturnal-rose'];

  const quiz = [
    {
      key: 'time', label: '시간', type: 'list', q: ['지금 머물고 싶은', '시간은 언제인가요?'], sub: '마음이 가는 시간을 하나 골라 주세요.',
      options: [
        { v: '새벽', d: '고요하게 깨어나는 순간', p: 'white-silence' },
        { v: '한낮', d: '햇살이 가득한 오후', p: 'silent-forest' },
        { v: '노을', d: '하루가 물드는 시간', p: 'golden-hour' },
        { v: '깊은 밤', d: '달빛 아래 머무는 시간', p: 'blue-eternity' },
      ],
    },
    {
      key: 'scene', label: '풍경', type: 'tiles', q: ['어떤 풍경이', '떠오르나요?'], sub: '눈을 감았을 때 가장 먼저 그려지는 곳이에요.',
      options: [
        { v: '달빛 바다', d: '끝없이 펼쳐진 푸른빛', img: IMG + 'scene-moon-sea.png', p: 'blue-eternity' },
        { v: '안개 숲', d: '고요함을 품은 깊은 숲', img: IMG + 'scene-forest.png', p: 'silent-forest' },
        { v: '황금 사막', d: '황금빛으로 물드는 순간', img: IMG + 'scene-desert.png', p: 'golden-hour' },
        { v: '장미 정원', d: '어둠 속에서 피어나는 우아함', img: IMG + 'scene-rose-garden.png', p: 'nocturnal-rose' },
      ],
    },
    {
      key: 'trail', label: '잔향', type: 'list', q: ['어떤 잔향을', '원하나요?'], sub: '향이 피부에 남는 정도를 골라 주세요.',
      options: [
        { v: '가볍고 맑게', d: '산뜻하게 스치는 향', p: 'white-silence' },
        { v: '은은하고 부드럽게', d: '가까이에서만 느껴지는 향', p: 'silent-forest' },
        { v: '깊고 오래가게', d: '하루 종일 곁에 머무는 향', p: 'blue-eternity' },
      ],
    },
  ];

  return { perfumes, carouselOrder, quiz, SIZES };
})();
