/* =====================================================================
 *  라슈 컴퍼니 — 개요구축
 * ---------------------------------------------------------------------
 *  연느가 작성위원들을 훈련시키려고 만든 가상 전투 공간입니다.
 *  판마다 빈 보관함(전용 보관함)에서 시작해, 길을 고르며 인격 · E.G.O 기프트 ·
 *  교육위원을 모아 제5도상까지 오릅니다. 계획 문서는
 *  devlog/20261207_P05_outline_build.md — §0 「정한 것」 이 이 파일보다 앞섭니다.
 *
 *  엔진 쪽은 engine.js 의 「개요구축」 단락에 있습니다.
 *
 *  ■ 한 도상
 *    갈림길에서 카드 셋 가운데 하나를 고릅니다. 카드는 kinds 의 odds 로 저마다 굴립니다.
 *      1 ~ 5번째 선택    일반 셋
 *      6 · 7번째         일반 둘 + 셋째 칸에 도상 보스      (bossFrom)
 *      8번째             셋째 칸 보스, 나머지 둘은 막힌 카드 (bossMust)
 *    보스를 이기면 보상 → 편성 손보기 → 다음 도상. 마지막 도상이면 완주.
 *
 *  ■ 지면 판이 아주 끝납니다 — 그때의 편성으로 결과 카드를 세웁니다.
 *
 *  ■ 적 세기 — 도상마다 오르는 사다리(steps). 제1도상이 하한, 제5도상이 8장 수준(사용자 지침 2026-12-07).
 *    이름 · 그림 · 대사 · 기믹은 본편 적(data/foes.js)에서, 수치는 아래 steps 에서만 나옵니다.
 * ===================================================================== */
const OUTLINE_RULE = {
  name: "개요구축",
  /* 완성될 때까지 화면의 제목(운전석 · 돌입 준비 창)에 취소선과 «(beta)» 를 붙입니다(사용자 지침 2026-12-07).
   * 다 지으면 false 로 — engine.js 의 outlineTitleHTML */
  beta: true,
  sub: "",   /* 부제는 두지 않습니다 — 비우면 운전석 칸 · 돌입 준비 띠 · 기록 첫 줄에서 빠집니다(사용자 지침 2026-12-08) */
  /* 돌입 준비 창 맨 위의 개략 설명(사용자 지침 2026-12-08 — 글은 사용자). HTML 로 들어갑니다 */
  /* 돌입 준비 창의 [다시 뽑기] — 시작 인격 셋 · 기프트 셋을 통째로 다시 굴립니다. 하루(기기 날짜)에 이만큼(사용자 지침 2026-12-08) */
  rerollPerDay: 3,
  about: "황금교본에 의해 뒤틀려버린 연느가 만들어낸 자아심도를, 라슈 컴퍼니의 작성위원들이 황금교본의 힘을 빌려 따라 내려가는 " +
         "<b>&lt;덱 빌딩 로그라이크&gt;</b> 갈래입니다.",
  /* 배경 — 가상 전투 공간 그림이 생기기 전까지 빌려 씁니다 */
  bg: "assets/scene/갈림길 틈이 보이는 공간.jpg",
  /* 도상마다 바뀌는 배경(사용자 지침 2026-12-08 — 깊어질수록 달라지게, 제10도상까지 미리).
   *  이름만 적습니다 — 그림은 assets/scene/<이름>.jpg. 파일이 아직 없으면 위의 bg 를 그대로 씁니다
   *  (engine.js 의 outlineBackdrop 이 불러 보고 없으면 넘어감). 그림을 넣기만 하면 걸립니다.
   *  도상이 이 줄보다 많아지면 마지막 것을 씁니다. 프롬프트는 아티팩트 «개요구축 배경 프롬프트». */
  stageArt: ["개요구축 제1도상", "개요구축 제2도상", "개요구축 제3도상", "개요구축 제4도상", "개요구축 제5도상",
             "개요구축 제6도상", "개요구축 제7도상", "개요구축 제8도상", "개요구축 제9도상", "개요구축 제10도상"],
  restArt: "개요구축 휴식",   // 휴식 칸 — 없으면 그 도상 배경

  /* 주간 랭킹(사용자 지침 2026-12-08) — 마지막 도상까지 완주한 판만, 적은 턴 순(같으면 먼저 올린 사람).
   *  콘첸트라트(outlineRankPut · outlineRankList)에 오르고, 지난주 1·2·3등에게 상품을 그 주가 지난 뒤 처음 켤 때 한 번.
   *  적는 법은 data/mail.js 의 give 와 같습니다. 액수는 사용자가 정합니다 — 영원 모드(ETERNAL_RULE.prize)와 같게(사용자 2026-12-08) */
  prize: [
    { fragBoxSelect: 30, advisorTicket: 1 },
    { fragBoxSelect: 20, giftTicket: 1 },
    { fragBoxRandom: 20 }
  ],

  /* 열리는 때 — 이 장을 마치면(사용자 지침 2026-12-07). 적 구성(pools)은 이야기 진행과 상관없이 섭니다 */
  needChapter: "ch3",

  stages: 5,          // 도상 수 — 늘리려면 이 숫자만 (사용자 지침 — 앞으로 늘 수 있음)
  bossFrom: 6,        // 선택지 다섯을 마친 뒤 — 6번째 선택부터 셋째 칸에 보스
  bossMust: 8,        // 8번째 선택은 보스뿐(나머지 둘은 막힌 카드)

  /* 카드 종류 — odds 는 일반 칸에서 그 종류가 나올 몫(합 1).
   * reward 는 제1도상에서 이긴 뒤 보상 화면의 등급 — 도상마다 1씩 오릅니다(제2도상 전투 = 2등급), rest 는 휴식처럼 쓰러진 사람을 일으키고 편성을 손봄.
   * 이벤트는 아래 places 의 장소 하나로 섭니다(사용자 지침 2026-12-08). */
  kinds: {
    battle: { name: "전투",      icon: "개요구축 - 전투",   odds: 0.4, fight: "battle", reward: 1 },
    elite:  { name: "정예 전투", icon: "개요구축 - 정예",   odds: 0.2, fight: "elite",  reward: 3 },
    rest:   { name: "휴식",      icon: "개요구축 - 휴식",   odds: 0.2, rest: true },
    event:  { name: "이벤트",    icon: "개요구축 - 이벤트", odds: 0.2, event: true },
    boss:   { name: "도상 보스", icon: "원고료",            fight: "boss", reward: 4 }
  },

  /* 시작 — 무작위 2성 작성위원 인격 셋 가운데 하나 */
  startStar: 2,
  startPick: 3,
  /* 보조 교육위원은 이만큼까지 지닙니다 — 지닌 사람이 모두 서고, 새로 얻으면 교체(사용자 지침 2026-12-08) */
  advMax: 2,

  /* 적 수치 — 도상마다 한 줄(사용자 지침 2026-12-07).
   *  제1도상이 하한(0장 잡배놈들 · 1장 원대한 무렵, 정예는 그 사이), 제5도상이 8장 수준
   *  (8장 잡졸 620/46/14 · 8장 보스 3,200~3,600/72~82/20, 정예는 그 사이).
   *  가운데 셋은 체력 · 공격은 같은 «비율» 로(곱셈 — 한 도상에 약 ×1.4~1.7), 방어는 같은 «폭» 으로 채웠습니다.
   *  도상이 늘어 표보다 길어지면 마지막 줄을 씁니다 — 그때는 줄을 더 적으십시오.
   *  설 때마다 거울 던전처럼 조금씩 흔들립니다(MIRROR_VARY). */
  steps: [
    /* 제1도상 */ { battle: { hp: 80,  atk: 12, def: 4 },  elite: { hp: 200,  atk: 16, def: 5 },  boss: { hp: 460,  atk: 22, def: 6 } },
    /* 제2도상 */ { battle: { hp: 130, atk: 17, def: 7 },  elite: { hp: 330,  atk: 22, def: 8 },  boss: { hp: 750,  atk: 30, def: 10 } },
    /* 제3도상 */ { battle: { hp: 220, atk: 23, def: 9 },  elite: { hp: 550,  atk: 31, def: 11 }, boss: { hp: 1230, atk: 41, def: 13 } },
    /* 제4도상 */ { battle: { hp: 370, atk: 33, def: 12 }, elite: { hp: 910,  atk: 43, def: 14 }, boss: { hp: 2020, atk: 57, def: 17 } },
    /* 제5도상 */ { battle: { hp: 620, atk: 46, def: 14 }, elite: { hp: 1500, atk: 60, def: 17 }, boss: { hp: 3300, atk: 78, def: 20 } }
  ],

  /* 누가 서는가 — 도상마다 한 줄(사용자 지침 2026-12-07). data/foes.js 의 열쇠.
   *  이야기에서 그 적이 나오는 무렵에 맞춰 나눴고, 수치는 steps 에서만 나오므로 어느 장의 적이든 섭니다.
   *  적은 겹쳐도 되고 두 도상에 걸쳐도 됩니다. 정예 칸에 본편 보스가 서도 됩니다(보스 표시가 떠도 괜찮음).
   *  빼 둔 것 — 그림이 없는 적(바이퍼 · 뒤틀린 바이퍼 · 황저 · 심승휘 · 설익은 로포),
   *  본편 연출에 묶였거나 noMirror 인 적, 국면(phases)으로 가는 결전 보스(이창수 · 유아인),
   *  제 기준 수치에 기대는 쥬공티렉스. 김연준은 나중에 다른 모습의 보스로 따로 들어옵니다.
   *  도상이 표보다 많아지면 마지막 줄을 씁니다. tools/check.js 가 열쇠 · 그림을 짚습니다. */
  pools: [
    /* 제1도상 — 0 ~ 2장 */
    { battle: ["csa_fraud", "csa_grunt", "olympiad_rival", "hwangjeo_phantasm"],
      elite:  ["creationist", "kim_junseong"],
      boss:   ["won_daehan", "piercing_tongue"] },
    /* 제2도상 — 3 ~ 4장 */
    { battle: ["creationist", "geugya_remnant", "hwangjeo_phantasm"],
      elite:  ["kim_junseong", "cartel_thug"],
      boss:   ["kim_junseong_crab", "ramen_twisted", "twisted_shrimp"] },
    /* 제3도상 — 5 ~ 5.5장 */
    { battle: ["cartel_thug", "fused_yunhuijun", "fused_ihyeongwu", "nbga_gunner"],
      elite:  ["nbga_heavy", "unknown_squad", "cartel_capo"],
      boss:   ["lee_seojin_shark", "twisted_mosasaur", "deathleaper"] },
    /* 제4도상 — 6 ~ 6.5장 (+ 7장 잡졸) */
    { battle: ["monarch_a", "monarch_b", "gsa_riders", "hyeolgwi"],
      elite:  ["zombie_horde", "garret", "gsa_riders"],
      boss:   ["tanaconda", "kevin", "garret"] },
    /* 제5도상 — 7 ~ 8장 */
    { battle: ["mutadon", "duel_challenger", "pyroraptor", "hyeolgwi"],
      elite:  ["gimhuijae", "baksangwon", "heuksu_gu"],
      boss:   ["giganotosaurus", "shinhaesuland_gan", "arctic_trex", "lee_seojin_codered"] }
  ],

  /* 뒤섞인 버릇 — 정예부터 어비스 거울 던전의 «뒤섞인» 갈래처럼 다른 적의 기믹을 빌려 입습니다(사용자 지침 2026-12-07).
   *  도상마다 한 줄, 칸마다 빌려 입는 가짓수. 빌려 주는 쪽은 익스트림 거울 던전의 테마팩 적 전부
   *  (이야기 진행과 상관없이 — 철도 종점 팩은 빼고, 어비스 전용 팩은 mixDeepFrom 도상부터). 제가 이미 가진 기믹은 안 빌립니다.
   *  수치는 덧얹지 않습니다(사다리가 맡음). 무엇을 빌릴지는 그 칸에 들어갈 때 정해 이어하기에도 그대로입니다. */
  mix: [
    /* 제1도상 */ { elite: 1, boss: 1 },
    /* 제2도상 */ { elite: 1, boss: 1 },
    /* 제3도상 */ { elite: 1, boss: 2 },
    /* 제4도상 */ { elite: 2, boss: 2 },
    /* 제5도상 */ { elite: 2, boss: 3 }
  ],
  /* 버릇을 빌려 주지 않는 적 — 김연준은 나중에 다른 모습의 보스로 따로 들어옵니다(사용자 지침 2026-12-07) */
  mixSkip: ["kim_yeonjun_busan"],
  /* 이 도상부터는 어비스 전용 팩의 적도 버릇을 빌려 줍니다(사용자 지침 2026-12-07) */
  mixDeepFrom: 4,

  /* 보상 화면 (사용자 지침 2026-12-07) — 인격 · E.G.O 기프트 · 교육위원 가운데 «하나» 를 받습니다.
   *  분류를 먼저 고르고, 그 분류의 카드 «세 장» 가운데 하나를 고릅니다(사용자 지침 2026-12-08 — 장 수는 언제나 셋).
   *  세 장의 성급 짝은 점수 합이 «등급 + base» 를 넘지 않는 것 가운데 가장 큰 것(engine.js outlineStarCombo).
   *  예) 인격 1등급 4점 → ★ · ★ · ★★ / 기프트 1등급 4점 → ★ · ★ · ★★ / 교육위원 1등급 6점 → ★★ · ★★ · ★★
   *  id    인격 — 성급마다 점수(pts). 같은 사람은 한 장. 첫 장은 언제나 지금 편성에 선 작성위원 한 사람의 인격(사용자 지침 2026-12-08).
   *        이 판에서 이미 가진 인격도 섞여 나오고 «이미 획득했습니다» 로 섭니다.
   *        이미 가졌거나 그 사람의 ★★ 이상 인격이 하나라도 있으면 카드 아래에 [동기화 +1] 이 섭니다.
   *  gift  E.G.O 기프트 — 등급 + base 점 «안에서». topFrom 등급부터는 ★★★ 세 장(topN 은 이제 쓰지 않습니다).
   *        가진 것이 나오면 그 카드는 «강화» 로 바뀝니다. ★★★★ 조합 · 화석은 나오지 않습니다(나중에 이벤트로).
   *  adv   보조 교육위원 — 등급 + base 점 «안에서»(1등급 6점), 같은 사람은 한 장. topFrom 등급부터는 ★★★ 세 명.
   *        2등급의 7점은 가안입니다(지침은 1등급 6점 · 3등급부터 ★★★ 셋).
   *  compass  보상 화면마다 얻는 나침반 — 하나를 써서 한 줄을 다시 뽑습니다. */
  reward: {
    compass: 1,
    sync2From: 7,   // 이 등급부터 인격 카드 아래 동기화 칸이 두 단계씩(상한에 닿으면 한 단계) — 사용자 지침 2026-12-08
    rerollCost: 1,
    id:   { pts: { 1: 1, 2: 2, 3: 4 }, base: 3 },
    gift: { pts: { 1: 1, 2: 2, 3: 3 }, base: 3, topFrom: 6, topN: 3 },
    adv:  { pts: { 2: 2, 3: 3 }, base: 5, topFrom: 3, topN: 3 }
  },
  /* 이 갈래에서만 쓰는 자원 */
  compassName: "나침반",
  compassIcon: "개요구축 - 나침반",

  /* 휴식 칸의 글 */
  restText: "가상 공간의 소음이 잦아든다. 쓰러졌던 사람들이 하나둘 다시 일어선다.",
  eventText: "가상 공간의 한 구석이 깜빡인다. 아직 아무것도 그려지지 않은 자리다.",

  /* 시작 — 기본 편성 창에서 인격과 함께 이 성급의 E.G.O 기프트 셋 가운데 하나를 고릅니다(사용자 지침 2026-12-08) */
  startGiftStar: 1,

  /* 이벤트 장소 (사용자 지침 2026-12-08)
   *  이벤트 칸에 들어서면 기록 칸을 비우고 배경을 그 장소로 바꿉니다. 나가면 도상 배경으로.
   *  장소 설명 한 줄 → 관련 인물의 대사 한 줄 → 선택지.
   *  group 마다 odds 로 먼저 굴리고(합 1), 그 group 안에서 고르게 하나를 굴립니다.
   *  굴린 장소와 그 안에서 뽑은 후보는 OUTLINE.node.ev 에 담겨 이어하기에도 그대로입니다.
   *  art 는 개요구축용 그림 이름(assets/scene/<art>.jpg) — 파일이 아직 없으면 bg(본편 배경)를 빌립니다.
   *
   *  선택지 act — 엔진은 engine.js 「개요구축 — 이벤트」 의 outlineEventAct 가 맡습니다.
   *    synId       지금 편성(작성위원 · 지원 · 교육위원)의 이름이 걸리는 시너지에 속하는 인격 셋 가운데 하나를 고름
   *    synSup      그 시너지에 속하는 지원 작성위원 하나가 합류
   *    sync        편성에 선 작성위원 한 명을 골라 동기화 n 단계(상한까지)
   *    adv         교육위원(advisorId — "제목|이름") 합류. 두 칸이 차 있으면 바꿀 사람을 고름
   *    id          인격(who · title) 획득(또는 교체) — 숨은 인격도 됩니다
   *    fight       foes 가운데 하나와 싸움. 수치는 ladder(steps 의 그 칸) 사다리. 이기면 ★gift 기프트 n 종(가진 것은 1단계 강화)
   *    supPick     tags(제목에 든 말) · names(이름)에 맞는 지원 작성위원 가운데 골라 합류
   *    supRand     tags 에 맞는 지원 작성위원 하나가 무작위로 합류
   *    fall        편성에 선 작성위원 한 명이 무작위로 쓰러지고(휴식에서 일어남), 다음 보상에 force 가 반드시 섬
   *    trade       무작위 E.G.O 기프트 하나를 잃고, tags 에 맞는 지원 작성위원이 합류
   *    force       다음 보상 화면에 force 가 반드시 섬 — { ids: [말…] } · { advs: [말…] } · synergy: 시너지 이름이면 그 시너지의 말
   *    advPick     tags 에 맞는 교육위원 가운데 하나를 고름
   *    fossil      화석 기프트 셋 가운데 하나 — 같은 것이 있으면 강화, 다른 화석이 있으면 교체
   *    leave       안부만 — 편성을 손보고 떠남
   *  지원 작성위원은 합류하면 바로 셋째 칸에 섭니다. 이미 다른 지원 작성위원이 서 있으면 교체(둘 설 수 없음, 여러 명 지닐 수는 있음).
   *  fromStage   (장소) 이 도상부터 굴립니다 — 제1도상에 ★★★ 지원 작성위원 · 기가노토 같은 정예 전투가 서지 않게(사용자 지침 2026-12-09)
   *  firstStar   (선택지) 제1도상에서는 이 성급까지의 인격 · 지원 작성위원만 섭니다(synId · synSup — 사용자 지침 2026-12-09)
   *  disabled 가 되는 때 — 받을 것이 없을 때(후보가 없거나 기프트가 없거나 · 서 있는 사람이 하나뿐인데 쓰러뜨려야 할 때). */
  placeGroups: { merc: 0.7, special: 0.2, fossil: 0.1 },
  places: {
    merc: { group: "merc", name: "H사 용병 사무소", art: "개요구축 이벤트 - H사 용병 사무소", bg: "assets/scene/H사 거리.jpg",
      text: "다양한 사람들이 모여있다. 필요한 사람을 만날 수도 있을지 모른다.",
      who: "이형우", line: "제가 사람을 찾아볼게요.",
      choices: [
        { label: "필요한 사람을 적어서 낸다.", sub: "현재 시너지에 속하는 인격 하나를 선택해서 얻습니다.", act: "synId", n: 3, firstStar: 2 },
        { label: "필요한 사람을 찾아본다.", sub: "현재 시너지에 속하는 지원 작성위원이 합류합니다.", act: "synSup", firstStar: 2 },
        { label: "훈련을 도와줄 사람을 찾아본다.", sub: "편성에 서 있는 한 명을 선택하여 동기화 2단계 증가.", act: "sync", n: 2 }
      ] },

    pcorp: { group: "special", name: "P사 익룡무리 접선지역", art: "개요구축 이벤트 - P사 익룡무리 접선지역", bg: "assets/scene/P사 광장.jpg",
      text: "P사의 익룡무리 전투원들이 장비를 점검하고 있다.",
      who: "최", portrait: "assets/portrait/부장 최.png", line: "여기서 만나니 반갑군요.",
      choices: [
        { label: "P사의 지혜를 빌리고 싶다고 한다.", sub: "P사 익룡무리 부장 최가 교육위원으로 합류합니다.", act: "adv", adv: "P사 익룡무리 부장|최" },
        { label: "P사의 지원을 받고 싶다고 한다.", sub: "숨겨진 ★★★ 이소정 「P사 익룡무리 타격대」 인격을 얻습니다(또는 교체).", act: "id", who: "lee_sojeong", title: "P사 익룡무리 타격대" },
        { label: "안부만 전하고 떠난다.", sub: "편성을 손볼 수 있습니다.", act: "leave" }
      ] },

    fence: { group: "special", fromStage: 2, name: "무력화된 전기울타리", art: "개요구축 이벤트 - 무력화된 전기울타리", bg: "assets/scene/갈림길 망가진 전기울타리.jpg",
      text: "커다란 공룡이 어둠 속에서 우리를 바라본다.",
      who: "성시윤", line: "아무래도 이미, 사냥당하고 있는 것 같은데요?",
      choices: [
        { label: "맞선다.", sub: "정예 전투 — 이기면 무작위 ★★★ E.G.O 기프트 2종(가진 것은 1단계 강화).", act: "fight",
          foes: ["arctic_trex", "giganotosaurus", "ju3pino", "jugong_trex", "rail4_quetzal"], ladder: "elite", gift: 3, n: 2 }
      ] },

    eugenics: { group: "special", fromStage: 2, name: "우생회 집회장소", art: "개요구축 이벤트 - 우생회 집회장소", bg: "assets/scene/P사 우생회.jpg",
      text: "촛불이 여기저기 켜져있고, 우생회의 열성신도들이 <내안의물고기>를 읽고있다.",
      who: "김준성", line: "네가 여길 찾아올 줄은 몰랐는데.",
      choices: [
        { label: "우생회의 도움을 받고싶다고 한다.", sub: "우생회 또는 김준성 지원 작성위원을 선택해서 합류합니다.", act: "supPick", tags: ["우생회"], names: ["김준성"] },
        { label: "제1발톱의 이름을 빌리고 싶다고 한다.", sub: "제1발톱 지원 작성위원이 합류합니다.", act: "supRand", tags: ["제1발톱"] },
        { label: "안부만 전하고 떠난다.", sub: "편성을 손볼 수 있습니다.", act: "leave" }
      ] },

    claw2: { group: "special", fromStage: 2, name: "제2발톱 회의장", art: "개요구축 이벤트 - 제2발톱 회의장", bg: "assets/scene/갈림길 낙서가 가득한 회의실.jpg",
      text: "엄숙한 분위기에 공기가 짓눌린다.",
      who: "이창수", line: "여기서 뭣혀냐.",
      choices: [
        { label: "제2발톱의 도움을 받고싶다고 한다.", sub: "편성된 인격 중 한 명이 쓰러지고, 다음 보상에 제2발톱 인격 · 교육위원이 반드시 섭니다.", act: "fall",
          force: { ids: ["제2발톱"], advs: ["제2발톱"] } },
        { label: "상납할 물건이 있다고 한다.", sub: "무작위 E.G.O 기프트 하나를 잃고, 제2발톱 지원 작성위원이 합류합니다.", act: "trade", tags: ["제2발톱"] }
      ] },

    claw3: { group: "special", name: "제3발톱 수산시장", art: "개요구축 이벤트 - 제3발톱 수산시장", bg: "assets/scene/5장 바다 배경.jpg",
      text: "비릿한 냄새가 난다. 벼룩파리가 날린다.",
      who: "성시윤", line: "오고싶지 않은 곳이었는데.",
      choices: [
        { label: "의리를 보여준다.", sub: "다음 보상에 제3발톱 인격이 반드시 섭니다.", act: "force", force: { ids: ["제3발톱"] } },
        { label: "제3발톱의 지휘를 받는다.", sub: "제3발톱 이름이 붙은 교육위원 하나를 선택해서 얻습니다.", act: "advPick", tags: ["제3발톱"] },
        { label: "안부만 전하고 떠난다.", sub: "편성을 손볼 수 있습니다.", act: "leave" }
      ] },

    oldc: { group: "special", name: "구C사 비밀연구실", art: "개요구축 이벤트 - 구C사 비밀연구실", bg: "assets/scene/구C사 지하실.jpg",
      text: "인큐베이터 안에서 무언가가 꿈틀거린다.",
      who: "김두현", line: "이사님의 연구실이야. 건드리지 않는 게 좋겠는데.",
      choices: [
        { label: "연구자료를 뒤져본다.", sub: "다음 보상에 「섞인 것」 시너지에 해당하는 인격이 반드시 섭니다.", act: "force", force: { synergy: "섞인 것" } },
        { label: "안부만 전하고 떠난다.", sub: "편성을 손볼 수 있습니다.", act: "leave" }
      ] },

    fossil: { group: "fossil", name: "화석처리실", art: "개요구축 이벤트 - 화석처리실", bg: "assets/scene/갈림길 폐쇄된 실험실.jpg",
      text: "교육위원들이 분주하게 화석을 처리하고 있다.",
      who: "도규민", line: "화석 처리 진행 중인데, 필요한 것이 있다면 일단 들고가셔도 됩니다.",
      choices: [
        { label: "괜찮아보이는 것을 찾는다.", sub: "화석 E.G.O 기프트 셋 가운데 하나를 가져갑니다. 같은 것이 있으면 강화, 다른 화석이 있으면 교체.", act: "fossil", n: 3 },
        { label: "안부만 전하고 떠난다.", sub: "편성을 손볼 수 있습니다.", act: "leave" }
      ] }
  }
};
