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
  /* 배경 — 가상 전투 공간 그림이 생기기 전까지 빌려 씁니다 */
  bg: "assets/scene/갈림길 틈이 보이는 공간.jpg",

  /* 열리는 때 — 이 장을 마치면(사용자 지침 2026-12-07). 적 구성(pools)은 이야기 진행과 상관없이 섭니다 */
  needChapter: "ch3",

  stages: 5,          // 도상 수 — 늘리려면 이 숫자만 (사용자 지침 — 앞으로 늘 수 있음)
  bossFrom: 6,        // 선택지 다섯을 마친 뒤 — 6번째 선택부터 셋째 칸에 보스
  bossMust: 8,        // 8번째 선택은 보스뿐(나머지 둘은 막힌 카드)

  /* 카드 종류 — odds 는 일반 칸에서 그 종류가 나올 몫(합 1).
   * reward 는 제1도상에서 이긴 뒤 보상 화면의 등급 — 도상마다 1씩 오릅니다(제2도상 전투 = 2등급), rest 는 휴식처럼 쓰러진 사람을 일으키고 편성을 손봄.
   * 이벤트는 내용이 생길 때까지 휴식과 똑같이 섭니다(사용자 지침 2026-12-07). */
  kinds: {
    battle: { name: "전투",      icon: "개요구축 - 전투",   odds: 0.4, fight: "battle", reward: 1 },
    elite:  { name: "정예 전투", icon: "개요구축 - 정예",   odds: 0.2, fight: "elite",  reward: 3 },
    rest:   { name: "휴식",      icon: "개요구축 - 휴식",   odds: 0.2, rest: true },
    event:  { name: "이벤트",    icon: "개요구축 - 이벤트", odds: 0.2, rest: true },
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
   *  id    인격 — 성급마다 점수(pts). 같은 사람은 한 장.
   *        이 판에서 이미 가진 인격도 섞여 나오고 «이미 획득했습니다» 로 섭니다.
   *        이미 가졌거나 그 사람의 ★★ 이상 인격이 하나라도 있으면 카드 아래에 [동기화 +1] 이 섭니다.
   *  gift  E.G.O 기프트 — 등급 + base 점 «안에서». topFrom 등급부터는 ★★★ 세 장(topN 은 이제 쓰지 않습니다).
   *        가진 것이 나오면 그 카드는 «강화» 로 바뀝니다. ★★★★ 조합 · 화석은 나오지 않습니다(나중에 이벤트로).
   *  adv   보조 교육위원 — 등급 + base 점 «안에서»(1등급 6점), 같은 사람은 한 장. topFrom 등급부터는 ★★★ 세 명.
   *        2등급의 7점은 가안입니다(지침은 1등급 6점 · 3등급부터 ★★★ 셋).
   *  compass  보상 화면마다 얻는 나침반 — 하나를 써서 한 줄을 다시 뽑습니다. */
  reward: {
    compass: 1,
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
  eventText: "가상 공간의 한 구석이 깜빡인다. 아직 아무것도 그려지지 않은 자리다."
};
