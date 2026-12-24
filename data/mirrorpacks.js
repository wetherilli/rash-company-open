/* =====================================================================
 *  「테마팩」 — 거울 던전(노말·하드·익스트림) 개편의 핵심 데이터
 * ---------------------------------------------------------------------
 *  ■ 왜 생겼나
 *    부산행·7장·7.5장까지 병합되면, 지금까지 만난 적이 전부 거울 던전
 *    무작위 뽑기 풀에 섞입니다. 장이 늘수록 풀이 계속 불어나므로,
 *    그대로 두면 거울 던전의 «실제 난이도»가 판이 나올 때마다 계속
 *    오르게 됩니다 — 이걸 막으려고 만든 것이 테마팩입니다.
 *
 *    무작위로 아무 적이나 셋 뽑는 대신, **미리 짜 둔 「적 셋짜리 묶음」**
 *    (잡졸 1 + 보스 2)을 통째로 골라 상대하는 방식으로 바꿉니다. 새 장이
 *    나오면 그 장(또는 그 테마)에 맞는 테마팩을 하나씩 더 만들어 풀에
 *    보태는 식으로 관리합니다 — 풀이 아무리 불어나도, «한 판에서 실제로
 *    상대하는 적 셋»의 세기는 항상 팩 하나 분량으로 고정됩니다.
 *
 *  ■ 이 파일이 담는 것 — 테마팩 데이터만입니다.
 *    실제로 이 데이터를 읽어 화면을 그리고 전투를 잇는 코드는
 *    engine.js 쪽(「테마팩 선택」 절 — openPackGate 부터)에 있습니다.
 *    이 파일은 오직 «어떤 팩이 있고, 무엇으로 이루어져 있는가»만 다룹니다.
 *
 *  ■ 팩 하나의 생김새
 *      { id: "pack01", name: "이름 없는 자들", foes: ["csa_fraud", "unknown_squad", "kim_junseong"] }
 *
 *    id     코드에서 가리킬 때 쓰는 짧은 열쇠. 순서(pack01, pack02 …)가
 *           곧 「몇 번 팩」인지를 말합니다 — 화면에도 이 번호를 씁니다.
 *    name   15자 이내의 짧은 이름. 화면(테마팩 선택 화면의 세 갈래)에
 *           그대로 뜹니다.
 *    bg     팩에 들어가 있는 동안(테마팩 선택 화면으로 돌아올 때까지)
 *           보여 줄 배경 그림(사용자 지침 2026-09-02). 이미 있는 그림
 *           중 그 팩의 장·적과 관련 있는 것을 그대로 재사용했습니다 —
 *           안 적으면 그냥 거울 던전 기본 배경(mirrorBG)을 씁니다.
 *    foes   FOES(data/foes.js) 열쇠 셋, **약한 것부터 강한 것 순서**로
 *           적습니다 — 팩 안에서 실제로 싸우는 순서이기도 합니다
 *           (사용자 지침 2026-09-02 — 가장 센 보스가 항상 맨 마지막에
 *           나오도록). 첫 번째가 잡졸(몸풀기), 둘째·셋째가 보스 둘입니다.
 *    railOnly  true 를 달면 «익스트림의 세 번째 팩 선택»에서만 나옵니다
 *           (아래 「거울굴절철도 팩」 참고) — 평소 무작위 풀에는 안 섞입니다.
 *    tier   railOnly 팩에만 적습니다 — 그 팩이 딸린 갈래의 열쇠
 *           («railLine1» 처럼). 그 갈래를 «완주해 본» 사람에게만 이 팩이
 *           나옵니다(S.mirrorDone). 열린 것만으로는 안 나옵니다 —
 *           종점은 직접 닿아 봐야 아는 것이라서입니다.
 *
 *  ■ 지금 들어 있는 것 — 본편(main, wip 제외) 기준 21팩 (v2.18.0)
 *    보통 15 · 거울굴절철도 팩(railOnly) 6 — 1호선 · 2호선 · 3호선 둘 · 4호선 둘.
 *    아래는 처음 짤 때(11팩)의 이야기입니다.
 *    2026-09-02 사용자 지침으로 열 팩을 처음 짰고, 부산행이 병합되면서(v1.12.0,
 *    2026-09-04) 그 장 몫인 pack12 「곁가지의 밤」이 하나 늘었습니다. 아직 남은
 *    wip(7장·7.5장)에서 새로 생길 보스는 **일부러 뺐습니다** — 그 장들이 실제로
 *    병합되면 그때 새 팩을 몇 개 더 보태면 됩니다(장마다 하나씩이 기본 그림입니다).
 *    **번호가 pack10 다음 pack12로 건너뜁니다** — pack11은 7장 꾸러미가 미리
 *    잡아 둔 자리라, 7장이 병합되면 그 자리가 메워집니다. id 는 보관함에
 *    「깬 팩」 기록으로 남으므로, 빈 자리를 메우겠다고 다시 번호를 매기지 마십시오.
 *
 *    본편 FOES 중 보스(`boss:true`)가 14마리뿐이라, 10팩×보스2 = 20자리를
 *    다 채우지 못합니다. 그래서 원래 잡졸이던 여섯 — **김준성(3장 기본형)·
 *    우생회 큰망치 심승휘·다시 끌려온 이형우·정체를 밝히지 않는 무리·
 *    북부 총기 협회 중화기반·관상용 괴수 B** — 를 수치가 세다는 이유로
 *    「보스」 자리에 끼워 넣었습니다.
 *    **확정(사용자 지침 2026-09-02)** — 이 여섯 중 **우생회 큰망치
 *    심승휘만** 실제로 `boss: true`를 붙였습니다(data/story.js). 강타·
 *    광역 패턴을 쓰고, 3장 본편의 그 전투도 함께 세지며, 2호선 순환의
 *    보스 뽑기 풀에도 새로 섞입니다. 나머지 다섯은 그대로 `boss` 없이
 *    남아 있습니다 — 팩 안에서 둘째 자리(더 약한 보스)로 서지만, 겉보기
 *    수치만 세고 강타·광역은 안 씁니다.
 *
 *    업적 킬 조건 일곱(윤희준·김준성·참깨라면·케빈·심승휘·데스리퍼·
 *    타나콘다, data/achievements.js) 전부 아래 열 팩 안에 들어갑니다.
 *    2장의 「올림피아드 참가자」는 안 썼습니다 — 2장에 이미 잡졸 자리(그림에서
 *    나온 환상체)가 하나면 충분해서 뺐습니다. 「공룡애호가 바이퍼」도 같은 까닭으로
 *    빠져 있었는데, 부산행 팩(pack12)이 노미러 가능한 적을 둘밖에 못 채워
 *    그 잡졸 자리를 빌려 갔습니다.
 *
 *  ■ 거울굴절철도 팩 (railOnly) — 익스트림 세 번째 선택 전용
 *    사용자 지침(2026-09-02) — 익스트림의 «세 번째(마지막)» 테마팩
 *    선택에서는, 보여 주는 셋 중 하나가 **반드시** 이 팩들 가운데 하나로
 *    고정됩니다(무작위로 어느 것이 나올지만 정합니다) — 그때 «이미 완주해 본
 *    갈래» 의 팩만 후보에 듭니다(tier · 사용자 지침 2026-09-12). 하나도 없으면
 *    그 자리도 평소 풀에서 채웁니다.
 *    나머지 두 자리는 평소처럼 일반 풀(아래 열 팩)에서 뽑습니다.
 *    노말·하드에서는, 그리고 익스트림의 1·2번째 선택에서는 절대 안
 *    나옵니다. 잡졸·보스는 자유롭게 골랐습니다(사용자 지침에는
 *    "잡졸1+보스1+쥬3피노/데이비드 피터스"만 정해져 있었습니다) —
 *    각 장의 가장 센 잡졸·보스를 하나씩 붙여, 「지금까지 만난 것 중
 *    가장 센 것들 + 진짜 종점」이라는 느낌을 주려 했습니다. 마음에
 *    안 들면 foes 만 바꾸면 됩니다.
 *
 *  ■ perk — 테마팩 특전 (사용자 지침 2026-10-14)
 *    그 팩을 «고르면» 얻고, 그 팩부터 «그 판이 끝날 때까지» 듣습니다(2026-10-21 — 예전엔 다 깨야
 *    얻었습니다). 그 팩을 넘지 못하고 갈림길로 돌아오면 그 팩의 특전은 빠집니다.
 *    { name, desc, effect }. effect 에 쓸 수 있는 열쇠는 engine.js packPerks 머리말에 있습니다.
 *    특전마다 아이콘을 한 장 그립니다 — tools/아이콘-도안.js 에 특전 이름 그대로
 *    (node tools/check.js 가 빠진 것을 짚습니다). 팩을 새로 지으면 특전도 함께 짓습니다.
 *    거울굴절철도 팩 넷은 익스트림 마지막 갈림길에만 서므로, 그 특전은 그 팩 셋을 치르는 동안만
 *    씁니다. 수치는 전부 처음 잡아 본 값입니다.
 *
 *  ■ 계단 — 거울 전용 수치 (사용자 지침 2026-10-21)
 *    거울 던전의 적은 더는 «본편 수치 × 배수» 로 서지 않습니다. 본편 적은 장이 늘수록
 *    점점 세지고(G안 2600 · 기가노토사우루스 2800), 그 수치를 그대로 곱하면 «어느 팩을
 *    만났느냐» 가 «어느 난이도에 들어왔느냐» 보다 몇 배 크게 갈렸습니다. 그래서 수치는
 *    아래 MIRROR_STEPS 에서만 나오고, 팩은 «누가 서는가»(이름·그림·대사·기믹)만 정합니다.
 *
 *      층       계단    노말   하드   익스트림
 *      저층부   1·2·3    ○      ○        ○      ← 첫 번째 갈림길
 *      중층부   4·5·6           ○        ○      ← 두 번째 갈림길
 *      상층부   7·8·9                    ○      ← 세 번째 갈림길
 *
 *    한 층의 세 계단은 팩 안의 세 자리입니다 — 첫째(잡졸) 1계단, 둘째 2계단, 셋째 3계단.
 *    모든 팩이 모든 층에 똑같이 나옵니다(같은 팩이 저층에서는 가볍게, 상층에서는 무겁게).
 *    적의 기믹(강타·광역·회복·되받아치기 …)과 보스 여부는 본편 것을 그대로 가져옵니다.
 *
 *    ▶ 새 팩을 지을 때 — 적 셋을 «잡졸 → 보스 → 큰보스» 차례로 적기만 하면 됩니다.
 *      수치는 따로 적지 않습니다. 본편에서 아무리 센 적이어도 거울에서는 계단 값으로 섭니다.
 *
 *  ■ 철도 — 거울굴절철도 전용 수치 (사용자 지침 2026-10-21)
 *    RAIL_STEPS 는 상층부보다 한 단 위입니다. 거울굴절철도 1~3호선과, 익스트림 마지막
 *    갈림길에 서는 철도 팩(railOnly)이 이 표를 씁니다 — 철도 팩은 잡졸 · 뒤 보스 · 종점.
 *    2호선의 순환·3호선의 통과로 오르는 세기는 «시작 배수 대비 몇 배» 로 이 값 위에 곱합니다
 *    (2호선 ×3.0→3.5 이면 ×1.17). 그래서 화면의 «×3.0» 눈금과 계단 삯은 예전 그대로입니다.
 *
 *  ■ 변조 — 적이 설 때마다 MIRROR_VARY 만큼 흔듭니다
 *    같은 계단이라도 적마다, 들어갈 때마다 값이 조금씩 다릅니다(인격 설계와 같은 까닭 —
 *    모든 갈래의 적이 똑같은 수치로 서면 만듦새가 떨어져 보입니다). 체력은 일의 자리에서
 *    반올림해 10 단위, 공격·방어는 정수입니다. 고정값이 아니므로 이어하기로 돌아오면
 *    다시 굴립니다.
 *
 *  ■ 심층 — 어비스 거울 던전의 4·5층 (사용자 지침 2026-10-23 · 이름 2026-10-30)
 *    1~3층은 익스트림 그대로(MIRROR_STEPS 1~9계단). 4·5층은 DEEP_STEPS 두 줄이고,
 *    거울굴절철도 팩도 거기서는 이 표를 탑니다(RAIL_PACK_ROLES 를 안 봅니다).
 *    «뒤섞인» 강화 선택지 — 1~3층은 계단 값에 DEEP_ENH_STAT 을 얹고, 기믹을
 *    DEEP_MIX_COUNT 만큼 빌려 입으며, 특전은 DEEP_ENH_PERK 로 키웁니다.
 *    층을 넘길 때마다 DEEP_PAY, 완주 삯은 engine.js 의 MIRROR_DEEP 이 정합니다.
 *    deepOnly: true 팩은 4·5층 갈림길에만 섭니다.
 * ===================================================================== */
"use strict";

/* 거울 던전 계단 — 3개씩 끊어 저층부 · 중층부 · 상층부. 팩 안의 자리 순서대로입니다. */
const MIRROR_STEPS = [
  /* 저층부 */
  { hp:  300, atk: 30, def:  6 },   // 1계단 — 잡졸
  { hp:  650, atk: 38, def:  7 },   // 2계단 — 보스
  { hp:  900, atk: 44, def:  8 },   // 3계단 — 큰보스
  /* 중층부 */
  { hp:  500, atk: 46, def:  9 },   // 4계단
  { hp: 1000, atk: 54, def: 10 },   // 5계단
  { hp: 1400, atk: 62, def: 11 },   // 6계단
  /* 상층부 */
  { hp:  750, atk: 64, def: 12 },   // 7계단
  { hp: 1500, atk: 74, def: 13 },   // 8계단
  { hp: 2100, atk: 86, def: 14 }    // 9계단
];
const MIRROR_LAYER_NAMES = ["저층부", "중층부", "상층부"];

/* 거울굴절철도 — 상층부보다 한 단 위. 어느 자리가 무엇인지는 engine.js 의 railRole 이 가릅니다. */
const RAIL_STEPS = {
  grunt: { hp:  800, atk: 66, def: 12 },   // 잡졸 (1호선 첫 역 · 3호선 앞 구간)
  front: { hp: 1500, atk: 76, def: 13 },   // 앞 구간 보스 (1호선 쉼표 전 · 2호선 순환)
  back:  { hp: 1900, atk: 84, def: 14 },   // 뒤 구간 보스 (1호선 쉼표 뒤 · 3호선 뒤 구간)
  final: { hp: 2600, atk: 94, def: 15 }    // 종점 · 중간역 (쥬3피노 · 데이비드 피터스 · 메뚜기 · 테리지노)
};
/* 철도 팩(익스트림 마지막 갈림길) 세 자리 */
const RAIL_PACK_ROLES = ["grunt", "back", "final"];

/* 변조 폭 — hp·atk 는 비율(±), def 는 정수(±) */
const MIRROR_VARY = { hp: 0.10, atk: 0.08, def: 1 };

/* ── 어비스 거울 던전(심층) — 「■ 심층」 참고 ── */
/* 4·5층 — 익스트림 상층부(MIRROR_STEPS 7~9계단) 위로 이어 적은 표(사용자 지침 2026-10-23).
 * 이은 법 — 체력은 계단 사이 늘어나는 폭을 한 칸씩 더 키우고(잡졸 +200·+250 → +300·+350,
 * 보스 +350·+500 → +650·+800, 큰보스 +500·+700 → +900·+1100), 공격은 상층부 때의 폭
 * (+18 · +20 · +24)을 그대로 두 번, 방어는 +3 대신 +2 씩(방어가 벽이 되지 않게).
 * 거울굴절철도 팩도 4·5층에서는 이 표를 탑니다(RAIL_PACK_ROLES 를 안 봅니다). */
const DEEP_STEPS = [
  /*  잡졸                          보스                            큰보스 */
  [ { hp: 1050, atk:  82, def: 14 }, { hp: 2150, atk:  94, def: 15 }, { hp: 3000, atk: 110, def: 16 } ],   // 4층
  [ { hp: 1400, atk: 100, def: 16 }, { hp: 2950, atk: 114, def: 17 }, { hp: 4100, atk: 134, def: 18 } ]    // 5층
];
/* 1~3층 강화 선택지의 «조금 더 세게» — 그 계단 값에 곱하고(체력·공격) 더합니다(방어) */
const DEEP_ENH_STAT = { hp: 1.2, atk: 1.1, def: 1 };
/* 강화 선택지가 빌려 입는 기믹 수 — 1~3층 · 4·5층 */
const DEEP_MIX_COUNT = { upper: 1, deep: 2 };

/* ── 빌려 입은 기믹의 대사 (사용자 지침 2026-11-14) ─────────────────
 *  예전에는 빌려 준 적의 대사를 그대로 가져와 — 관상용 괴수가 「전원! 입수다!」 를 외치고,
 *  집사가 「크르르… 르륵!」 하고 울었습니다. 이제 빌린 짓에는 «빌려 입은 쪽의 말투» 로
 *  고른 기본 대사가 섭니다. 빌려 준 쪽의 알림 줄(…Warn · takeHit)도 가져오지 않습니다 —
 *  그 줄들은 그 적의 몸(혀 · 포장지 · 날개)을 그리고 있어, 엔진의 기본 알림이 대신 섭니다.
 *
 *  말투 셋 — DEEP_MIX_VOICE 에 적이 없으면 «예삿말» 입니다.
 *    예삿말  반말 · 하게체로 말하는 사람
 *    존대    -습니다 · -요 로 말하는 사람(집사 · 보건선생님 · 기록관 · 교장 …)
 *    괴수    말하지 않는 것 — 울음 · 소리만
 *  줄마다 배열이면 그중 하나가 무작위로 나옵니다. 기믹 key 는 engine.js 의 DEEP_MIX_KINDS 와 같습니다
 *  (ramp 는 대사 없이 알림 줄만 있어 여기 없습니다).
 *
 *  stagger · staggerEnd — 흐트러짐(engine.js STAGGER_RULE, 사용자 지침 2026-11-15). 빌려 입는 기믹이 아니라
 *  «모든 적» 이 씁니다 — 흐트러질 때(stagger) · 페이즈가 바뀌어 흐트러짐이 풀릴 때(staggerEnd).
 *  적에 staggerLine · staggerEndLine 을 적으면 그것이 이깁니다. 새로 들어오는 적은 제 대사를 따로 적습니다. */
const DEEP_MIX_LINES = {
  예삿말: {
    aoe:      ["한꺼번에 쓸어 주지.", "전부 엎드려라.", "다 같이 쓰러져라."],
    heal:     ["아직 안 끝났어.", "이 정도로는 안 쓰러진다.", "다시 붙이면 그만이야."],
    counter:  ["어디 쳐 봐.", "그 손, 그대로 돌려주지."],
    evade:    ["그렇게 휘둘러서 맞겠냐.", "느려."],
    first:    ["먼저 간다.", "기다려 줄 생각 없어."],
    firstAoe: ["손쓸 틈은 없어.", "먼저 다 쓸어 버리지."],
    take:     ["너, 이리 와.", "하나는 데려가야겠어."],
    break:    ["웅크린다고 버틸 것 같아?", "숨어 봐야 소용없어."],
    rage:     ["이제 장난은 끝이다.", "…가만 안 둬."],
    stagger:    ["켁!", "제길…", "크윽, 이게…!", "윽… 다리가…"],
    staggerEnd: ["다시 해봐.", "이제부터가 진짜다.", "어림없지."],
    phase:      ["아직 안 끝났다고 했지.", "좋아, 이제 진짜로 간다."]   // 빌려 입은 페이즈에 들 때(2026-12-21)
  },
  존대: {
    aoe:      ["모두 함께 받으시지요.", "한 분도 빠짐없이요."],
    heal:     ["아직 끝나지 않았습니다.", "잠시, 추스르겠습니다."],
    counter:  ["먼저 치시지요.", "그 손, 그대로 돌려드리겠습니다."],
    evade:    ["그래서는 닿지 않습니다.", "조금 느리시군요."],
    first:    ["먼저 실례하겠습니다.", "기다려 드릴 수는 없습니다."],
    firstAoe: ["손쓰실 틈은 드리지 않겠습니다.", "먼저, 모두 정리하겠습니다."],
    take:     ["한 분만 모셔 가겠습니다.", "이쪽으로 오시지요."],
    break:    ["웅크리신다고 버티실 수는 없습니다.", "숨으셔도 소용없습니다."],
    rage:     ["…이제 사양하지 않겠습니다.", "더는 참지 않겠습니다."],
    stagger:    ["아프군요.", "…이런.", "제법이시군요…", "윽… 실례했습니다."],
    staggerEnd: ["추태를 보였군요.", "다시 가겠습니다.", "이번에는 실수하지 않겠습니다."],
    phase:      ["…여기서부터는 진심으로 상대하겠습니다.", "아직 보여 드리지 않은 것이 있습니다."]
  },
  괴수: {
    aoe:      ["크아아아—!", "쿠오오오오!"],
    heal:     ["그르르… 르르…", "…크르릉."],
    counter:  ["…그르르.", "크륵."],
    evade:    ["…….", "스스슥."],
    first:    ["크앙!", "캬악!"],
    firstAoe: ["크아아아아앙—!", "쿠오오오—!"],
    take:     ["그르르르…", "캬아악—!"],
    break:    ["쿠웅—!", "크오오!"],
    rage:     ["크아아아아아아—!!", "쿠오오오오오!!!"],
    stagger:    ["끼에엑!", "크르륵…!", "쿠어…", "캬앙—!"],
    staggerEnd: ["크아앙!", "쿠오오오…!", "그르르르르—!"],
    phase:      ["크르르르… 쿠오오오오—!", "캬아아아아악—!"]
  }
};
/* 적 열쇠(FOES) → 말투. 여기 없는 적은 예삿말입니다.
 * 거울 던전 팩에 새 적을 넣으면 여기도 봐 주십시오 — 괴수나 존대인데 빠지면 반말로 떠듭니다. */
const DEEP_MIX_VOICE = {
  존대: ["garret", "baksangwon", "gimhuijae", "shinhaesu_principal", "cartel_capo",
         "fused_yunhuijun"],   /* 교본에 삼켜졌어도 배를 밀던 사람 — 존대로(사용자 지침 2026-11-14) */
  괴수: ["piercing_tongue", "hwangjeo_phantasm", "geugya_remnant", "twisted_shrimp",
         "deathleaper", "monarch_a", "monarch_b", "tanaconda",
         "kevin",            /* 제 강타 대사가 사람 말 같은 것은 내레이션이 섞인 것 — 빌려 입는 것은 울음으로 */
         "zombie_horde", "ju3pino", "hyeolgwi", "rail3_locust", "rail3_therizino",
         "rodan_toy", "giganotosaurus", "mutadon", "rail4_quetzal", "rail4_dirrex",
         /* 흐트러짐 대사가 모든 적에게 서면서 더한 몫(2026-11-15) — 우는 것 · 실기 시험의 같은 것 */
         "monarch_c", "tanaconda_shadow",
         "ju3pino_test", "rail3_locust_test", "rail3_therizino_test",
         /* 8장 공룡 셋(사용자 지침 2026-11-20 — «윽… 다리가…» 로 말하던 것). 8장이 병합되기 전에는 FOES 에 없어도 해가 없습니다 */
         "pyroraptor", "arctic_trex", "jugong_trex"]
};
/* 강화 선택지의 특전 — 비율은 이만큼 곱하고, 횟수·칸은 1 더합니다(deepEnhancePerk) */
const DEEP_ENH_PERK = { mult: 1.5, plus: 1 };
/* 층을 넘길 때마다 받는 몫. firstMoney 는 «그 층에 처음 닿았을 때만» 나옵니다.
 * 완주 삯은 MIRROR_DEEP 의 bonus · codex · fragBoxSelect · event (mirrorClear 가 줍니다). */
/* ── 영원 — 어비스 6층부터 끝없이 (사용자 지침 2026-11-28) ─────────────────
 *  5층을 넘긴 뒤 [더 내려가기] 를 고르면 6층부터 이어집니다. 다 내려갔으면 갈림길의 [여기서 마치기].
 *  수치 — 5층(DEEP_STEPS 의 끝 줄)에서 층마다 체력 × growth.hp · 공격 × growth.atk (체력 50 단위).
 *    방어는 10층까지 층마다 defEarly(10층 큰보스 30, 2026-12-28 부터 23), 그 뒤로는 defLate 씩. 상한은 없습니다.
 *  기믹 — 모든 선택지가 «뒤섞인» 것이고, 빌려 입는 수는 mix 표(그 층 이상에서 n).
 *  갈림길 칸(fork) — 층마다 chance 로 서고, 서면 잡졸 · 보스 자리 가운데 하나(반반)가 전투 대신 카드 셋이 됩니다.
 *    카드마다 결과를 미리 굴려 둡니다(odds — 특전 · 회복 · 조력자). 화면에는 이름만 보입니다.
 *    특전은 «이번 판에 아직 안 가진» 테마팩 특전 하나(남은 것이 없으면 회복). 조력자는 allies 가운데 하나로,
 *    그 층의 큰보스를 쓰러뜨릴 때까지 함께 갑니다. 카드 이름 · 그림은 8-2 갈림길 것 그대로. */
const ETERNAL_RULE = {
  growth: { hp: 1.15, atk: 1.08 },
  defEarly: 2.4, defEarlyUntil: 10, defLate: 1,
  /* 예약된 사다리 — start 부터 위의 두 줄 대신 이것을 씁니다(engine.js eternalLadder, 사용자 지침 2026-12-24).
   * 주간 랭킹이 갈리는 월요일 0시에 맞춰, 한 주 안에 두 사다리의 기록이 섞이지 않게 했습니다.
   * 체력은 조금 · 공격을 더 가파르게, 방어는 약한 덱에만 벽이 되어 낮춤 */
  next: { start: "2026-12-28",
          growth: { hp: 1.16, atk: 1.10 },
          defEarly: 1, defEarlyUntil: 10, defLate: 0.5 },
  mix: [ { from: 6, n: 2 }, { from: 11, n: 3 }, { from: 16, n: 4 } ],
  /* 주간 랭킹 상품 — 지난주 1·2·3등에게, 그 주가 지난 뒤 처음 켤 때 한 번(보관함 정리 창으로).
   * 순서대로 1등 · 2등 · 3등. 적는 법은 data/mail.js 의 give 와 같습니다. 액수는 사용자가 정합니다(2026-11-29) */
  prize: [
    { fragBoxSelect: 30, advisorTicket: 1 },
    { fragBoxSelect: 20, giftTicket: 1 },
    { fragBoxRandom: 20 }
  ],
  /* 층을 넘길 때의 몫 — 그 층 이상에서 이 줄(DEEP_PAY 대신). 안 2(사용자 지침 2026-11-28 — 6층이 5층보다 어려운데
   * 1~5층 평균(교본 3 · 상자 6)의 3분의 1이라 짜다는 것). firstMoney 는 그 층에 처음 닿았을 때만 */
  pay: [ { from: 6,  codex: 3, fragBox: 6,  firstMoney: 300 },
         { from: 11, codex: 4, fragBox: 8,  firstMoney: 300 },
         { from: 16, codex: 5, fragBox: 10, firstMoney: 300 } ],
  fork: {
    chance: 0.7,
    odds: { perk: 0.6, heal: 0.3, ally: 0.1 },
    allies: ["베르렐리우스", "하축론", "이서진"],
    cards: [
      { id: 1, name: "고드름이 자라있는 통로", img: "assets/scene/갈림길 고드름이 자라있는 통로.jpg",
        lines: ["유리로 된 고드름이 천장에서 바닥까지 자라 있다.", "부러뜨리며 지나갈 때마다 저 아래에서 같은 소리가 되돌아온다."] },
      { id: 2, name: "얼음 속에 갇혀있는 공룡", img: "assets/scene/갈림길 얼음 속에 갇혀있는 공룡.jpg",
        lines: ["깨진 거울 속에 공룡 한 마리가 굳어 있다.", "눈만은 아직 이쪽을 따라 움직인다."] },
      { id: 3, name: "망가진 전기울타리", img: "assets/scene/갈림길 망가진 전기울타리.jpg", wx: "snow",
        lines: ["끊어진 울타리 너머로 푸른 불꽃이 튄다.", "무엇을 가두려던 것인지, 이제는 아무도 기억하지 못한다."] },
      { id: 4, name: "부서진 사원증", img: "assets/scene/갈림길 부서진 사원증.jpg",
        lines: ["바닥에 사원증 조각이 흩어져 있다.", "맞춰 보아도 얼굴 자리만은 끝내 비어 있다."] },
      { id: 5, name: "폭발한 사무실", img: "assets/scene/갈림길 폭발한 사무실.jpg",
        lines: ["책상과 서류가 터져 나간 그대로 공중에 멈춰 있다.", "시계만 거꾸로 돌고 있다."] },
      { id: 6, name: "낙서가 가득한 회의실", img: "assets/scene/갈림길 낙서가 가득한 회의실.jpg",
        lines: ["화이트보드마다 같은 글씨가 빽빽하다. «더 아래로.»", "누가 썼는지는 알 수 없다."] },
      { id: 7, name: "폐쇄된 실험실", img: "assets/scene/갈림길 폐쇄된 실험실.jpg",
        lines: ["봉인 테이프가 안쪽에서 찢겨 있다.", "시험관 속 액체가 이쪽 발소리에 맞춰 출렁인다."] },
      { id: 8, name: "틈이 보이는 공간", img: "assets/scene/갈림길 틈이 보이는 공간.jpg",
        lines: ["거울과 거울 사이에 손가락 하나 들어갈 틈이 있다.", "그 틈으로 다른 층의 빛이 새어 든다."] },
      { id: 9, name: "놓쳐버린 돋보기", img: "assets/scene/갈림길 놓쳐버린 돋보기.jpg",
        lines: ["금테 돋보기 하나가 유리 바닥 위를 구른다.", "비춰 보면 바닥 아래가 한 겹 더 보인다."] }
    ],
    tails: {
      perk: "유리 조각 하나가 손에 박히듯 쥐어진다. 차갑지 않다.",
      heal: "깨진 틈으로 바람이 든다. 숨이 한결 가벼워진다."
    }
  }
};

/* 행운의 클로버 — 영원에서 이미 지닌 팩(합성 특전의 재료 포함)에 다시 들어서면 특전 대신 받습니다(사용자 지침 2026-11-28).
 * 하나마다 층 보상(황금교본 · 선택 상자 · 처음 닿은 층 원고료)이 payUp 만큼 늡니다 — 여럿이면 더해지되 max 개까지(사용자 지침 2026-11-28 — 상한).
 * 테마팩 특전과 같은 결로 고를 때 얻고, 그 팩을 넘지 못하면 잃습니다. 아이콘은 assets/icon/<name>.png */
const MIRROR_CLOVER = { name: "행운의 클로버", payUp: 0.20, max: 5 };   // 5개 = +100%

const DEEP_PAY = {
  codex:      1,
  fragBox:    2,
  firstMoney: 100
};

const MIRROR_PACKS = [
  { id: "pack01", name: "이름 없는 자들", bg: "assets/scene/구C사 지하실.jpg",
    foes: ["csa_fraud", "unknown_squad", "kim_junseong"],
    perk: { name: "쥐어진 광신", desc: "김태성이 광신 5를 얻는다.", effect: { kills: 5 } } },
  { id: "pack02", name: "저녁을 방해하는 자들", bg: "assets/scene/K사 앞.jpg",
    /* 1장 복각 — 원대한이 섰던 자리를 꿰뚫는 혀로 갈았습니다. 원대한은 이제 어비스
     * 전용 팩 「지하실의 혼종」에서만 만납니다(업적 「포장지 덜 뜯었는데?」가 그 길입니다). */
    foes: ["csa_grunt", "ramen_twisted", "piercing_tongue"],
    perk: { name: "식지 않은 참깨라면", desc: "전투에 이겼을 때의 회복이 25%에서 50%로 는다.", effect: { winHeal: 0.50 } } },
  { id: "pack03", name: "축제를 망치는 자", bg: "assets/scene/올림피아드 환상체 난입.jpg",
    /* bgs — 자리마다 다른 배경(engine.js packBG · 사용자 지침 2026-12-19) */
    bgs: ["assets/scene/과학관 복도 낙서.jpg", "assets/scene/올림피아드 뒤틀림.jpg", "assets/scene/올림피아드 환상체 난입.jpg"],
    foes: ["hwangjeo_phantasm", "viper_twisted", "hwangjeo"],
    perk: { name: "축제의 여운", desc: "전원의 치명타 확률 +20%p, 치명타 배율 +0.3.", effect: { crit: 0.20, critMult: 0.3 } } },
  { id: "pack04", name: "우생회의 그림자", bg: "assets/scene/P사 우생회.jpg",
    foes: ["creationist", "sim_seunghwi", "kim_junseong_crab"],
    perk: { name: "휘두를 때를 아는 것", desc: "독촉의 배수가 1.5에서 2.0으로 오른다.", effect: { push: 0.5 } } },
  { id: "pack05", name: "동심의 괴물들", bg: "assets/scene/F사 내부.jpg",
    foes: ["geugya_remnant", "ropo_incomplete", "twisted_shrimp"],
    perk: { name: "빛새우의 잔광", desc: "전원의 방어력 +30%, 최대 체력 +15%.", effect: { all: { def: 0.30, hp: 0.15 } } } },
  { id: "pack06", name: "전원 입수다", bg: "assets/scene/대양 구 핀벤져스 지부.jpg",
    foes: ["cartel_thug", "cartel_capo", "lee_seojin_shark"],
    perk: { name: "입수 구호", desc: "매 전투 1턴에 전원의 공격력 +100%, 전투 시작 관리력 +1.", effect: { firstTurnAtk: 1.00, manage: 1 } } },
  { id: "pack07", name: "아라온호의 승선자", bg: "assets/scene/아라온호 조우.jpg",
    foes: ["fused_yunhuijun", "fused_ihyeongwu", "twisted_mosasaur"],
    perk: { name: "닻을 올려라", desc: "전투 시작 관리력 +1, 최대 관리력 +1.", effect: { manage: 1, manageMax: 1 } } },
  { id: "pack08", name: "괴물사냥꾼들", bg: "assets/scene/G사 골목.jpg",
    foes: ["nbga_gunner", "nbga_heavy", "deathleaper"],
    perk: { name: "사냥꾼의 조준", desc: "보스와 싸울 때 공격력 +15%, 보스에게 주는 치명타 피해 +30%.", effect: { bossAtk: 0.15, bossCritDmg: 0.30 } } },
  { id: "pack09", name: "괴수 소동", bg: "assets/scene/모나크 저택.jpg",
    foes: ["monarch_a", "garret", "kevin"],
    perk: { name: "집사의 예법", desc: "교정으로 줄이는 피해 +15%p, 전투 시작 관리력 +1.", effect: { correct: 0.15, manage: 1 } } },
  { id: "pack10", name: "하수로를 따라", bg: "assets/scene/배수로 내부.jpg",
    foes: ["gsa_riders", "monarch_b", "tanaconda"],
    perk: { name: "합체 필살", desc: "전원의 고유 능력(액티브) 사용 횟수 +1.", effect: { skillUses: 1 } } },
  { id: "pack12", name: "곁가지의 밤", bg: "assets/scene/고속열차 내부 (전투).jpg",
    foes: ["viper", "zombie_horde", "kim_yeonjun_busan"],
    perk: { name: "실험은 계속된다", desc: "4턴마다 전원이 체력 15%를 회복한다.", effect: { healEvery: 4, healRatio: 0.15 } } },

  /* ── 거울굴절철도 팩 — 익스트림 세 번째 선택 전용 ──
   *  tier 에 그 팩이 딸린 갈래를 적습니다(2026-09-12에 더한 칸) — 그 갈래가
   *  아직 안 열렸으면 이 팩도 안 나옵니다. 갈래가 늘어도 engine.js 는
   *  안 고쳐도 되게 하려는 몫입니다(drawPackChoices 참고). */
  { id: "rail1pack", name: "익숙한 벨소리", railOnly: true, tier: "railLine1",
    bg: "assets/scene/거울굴절철도1호선.jpg",
    foes: ["monarch_a", "tanaconda", "ju3pino"],
    perk: { name: "정시 발차", desc: "매 전투를 관리력이 가득 찬 채로 시작한다.", effect: { manageFull: true } } },
  { id: "rail2pack", name: "괴악한 복원", railOnly: true, tier: "railLine2",
    bg: "assets/scene/거울굴절철도2호선.jpg",
    foes: ["gsa_riders", "kevin", "david_peters"],
    perk: { name: "잘못 맞춘 뼈", desc: "전원의 공격력 +25%, 방어력 -10%.", effect: { all: { atk: 0.25, def: -0.10 } } } },
  { id: "pack11", name: "신해수랜드의 소동", bg: "assets/scene/신해수랜드 대치중.jpg",
    foes: ["hyeolgwi", "baksangwon", "shinhaesuland_gan"],
    perk: { name: "피의 축복", desc: "공격할 때마다 자기 최대 체력의 3%를 회복한다.", effect: { hitHeal: 0.03 } } },
  { id: "rail3pack1", name: "두 번 우는 것", railOnly: true, tier: "railLine3",
    bg: "assets/scene/거울굴절철도3호선중간역.jpg",
    foes: ["geugya_remnant", "deathleaper", "rail3_locust"],
    perk: { name: "먼저 우는 쪽", desc: "적의 선공으로 받는 피해 -25%.", effect: { firstCut: 0.25 } } },
  { id: "rail3pack2", name: "감은 눈", railOnly: true, tier: "railLine3",
    bg: "assets/scene/거울굴절철도3호선종착역.jpg",
    foes: ["hwangjeo_phantasm", "tanaconda", "rail3_therizino"],
    perk: { name: "감은 눈으로 본 것", desc: "광역 공격에 방어를 고르면 그 피해를 20% 더 줄인다.", effect: { aoeGuardCut: 0.20 } } },
  { id: "pack15", name: "숨겨둔 로단", bg: "assets/scene/공격받은 메카고질라.jpg",
    foes: ["olympiad_rival", "gimhuijae", "rodan_toy"],
    perk: { name: "꺾이지 않는 날개", desc: "광역 공격으로 받는 피해 -20%.", effect: { aoeCut: 0.20 } } },
  /* ⚠ 2026-10-14 에 다시 갈랐습니다(사용자 지침) — «한 팩에 초대형 보스는 하나만».
   * 이서진(2500)과 기가노토사우루스(2800)를 스토리에 맞춰 크게 올리고 나니, 둘이 한 팩에
   * 서던 「돌아온 원한」이 체력 합 5490 으로 거울 던전에서 가장 무거운 팩(G안 팩 4140)을
   * 넘겼고, 나머지 팩(합 1900)과는 세 배 차이가 났습니다. 그래서 둘을 갈랐습니다 —
   *
   *   pack13 「H사의 첫 밤」  바이퍼 190 → 분탕을 원하는 여자 520 → 기가노토사우루스 2800   합 3510
   *   pack14 「돌아온 원한」  뮤타돈 400 → 흑수 구 980 → 제3발톱 큰형님 이서진 2500        합 3880
   *
   * 둘 다 G안 팩 아래이고, 서로는 비슷합니다. 업적도 하나씩 갈립니다 — 「어둠 속의 눈동자」
   * (기가노토사우루스)는 pack13, 「돔배기 회먹기」(이서진)는 pack14.
   * 팩 이름은 그대로 두고 내용을 이름에 맞췄습니다: 첫 밤 = H사에 닿자마자 덤빈 상대와 그 밤의
   * 주인, 원한 = 디아의 흑수와 돔배기 값을 받으러 온 이서진.
   *
   * 분탕을 원하는 여자는 보스 판정이 없지만 둘째(약한 보스) 자리에 섭니다 — 본편에도 그런
   * 팩이 여럿 있습니다(mirrorpacks.js 머리말). 2장 「공룡애호가 바이퍼」는 부산행 팩(pack12)에
   * 이어 여기서도 빌려, 같은 잡졸이 두 팩에 겹칩니다(코드레드 자체 잡졸은 뮤타돈 하나뿐).
   * 거울 던전의 이서진은 스토리와 달리 끝까지 눕히는 보통 전투입니다(spare·endAt 은 장면 몫). */
  { id: "pack13", name: "H사의 첫 밤", bg: "assets/scene/메카고질라 갑판 낮.jpg",
    foes: ["viper", "duel_challenger", "giganotosaurus"],
    perk: { name: "군주의 자격", desc: "유아인이 서 있는 동안 전원의 공격력 +20%, 방어력 +20%.",
            effect: { whileWho: "yu_ain", all: { atk: 0.20, def: 0.20 } } } },
  { id: "pack14", name: "돌아온 원한", bg: "assets/scene/공격받은 메카고질라.jpg",
    foes: ["mutadon", "heuksu_gu", "lee_seojin_codered"],
    /* 죽어도 초기화되지 않습니다 — 보복이 2에서 시작하고 그 아래로 안 내려갑니다(사용자 지침 2026-10-14) */
    perk: { name: "돔배기 값", desc: "유아인의 보복이 2에서 시작하고, 쓰러져도 2 아래로 내려가지 않는다.",
            effect: { retribFloor: 2 } } },
  { id: "rail4pack1", name: "데려가는 그늘", railOnly: true, tier: "railLine4",
    bg: "assets/scene/거울굴절철도4호선중간보스.jpg",
    foes: ["mutadon", "heuksu_gu", "rail4_quetzal"],
    perk: { name: "남은 사람의 몫", desc: "쓰러진 아군 하나마다 남은 전원의 공격력 +15%.", effect: { fallAtk: 0.15 } } },
  { id: "rail4pack2", name: "댐 앞 종점", railOnly: true, tier: "railLine4",
    bg: "assets/scene/거울굴절철도4호선종점.jpg",
    foes: ["duel_challenger", "giganotosaurus", "rail4_dirrex"],
    perk: { name: "망치를 든 구조대", desc: "N사 인격의 공격력 +100%.", effect: { tagged: { tag: "N사", atk: 1.00 } } } },
  /* ── 어비스 거울 던전 전용 — 심층 4·5층 갈림길에만 섭니다(deepOnly) ── */
  { id: "deep01", name: "다른 세계의 마왕", deepOnly: true, bg: "assets/scene/모나크 저택 옥상.jpg",
    foes: ["zombie_horde", "rodan_toy", "deep_mawang_lee"],
    perk: { name: "입에 담지 못할 이름", desc: "전원의 공격력 +40%.", effect: { all: { atk: 0.40 } } } },
  { id: "deep02", name: "호감이 끝나는", deepOnly: true, bg: "assets/scene/신해수랜드 4층.jpg",
    foes: ["kim_yeonjun_busan", "shinhaesuland_gan", "deep_cha_minjun"],
    perk: { name: "붉게 물든 랜스", desc: "전원의 치명타 확률 +25%p, 보스에게 주는 치명타 피해 +50%.",
            effect: { crit: 0.25, bossCritDmg: 0.50 } } },
  { id: "deep03", name: "방과 후의 교무실", deepOnly: true, bg: "assets/scene/신해수랜드 교장실.jpg",
    foes: ["hyeolgwi", "baksangwon", "shinhaesu_principal"],
    perk: { name: "보건실 열쇠", desc: "공격할 때마다 자기 최대 체력의 6%를 회복하고, 전투에 이기면 60%를 회복한다.",
            effect: { hitHeal: 0.06, winHeal: 0.60 } } },
  /* 어비스 전용 — 심층 4·5층 갈림길에만 섭니다. 1장의 셋이 그대로 올라왔습니다. */
  { id: "deep_csa", name: "지하실의 혼종", deepOnly: true, bg: "assets/scene/구C사 지하실.jpg",
    foes: ["csa_grunt", "piercing_tongue", "won_daehan"],
    /* 절반 · 강화면 가득(사용자 지침 2026-11-14). 강화는 ×1.5 셈을 안 타고 enhEffect 가 덮습니다 */
    perk: { name: "덜 뜯은 포장지", desc: "고유 능력을 쓸 때마다 전원이 최대 체력의 50%를 회복한다.",
            effect: { uniqueHeal: 0.5 }, enhEffect: { uniqueHeal: 1 } } },
  { id: "pack16", name: "설원의 왕", bg: "assets/scene/설원.jpg",
    foes: ["mutadon", "pyroraptor", "arctic_trex"],
    perk: { name: "만년한철", desc: "전원의 공격력 +20%, 치명타 배율 +100%.",
            effect: { all: { atk: 0.20 }, critMult: 1.0 } } },
  { id: "pack17", name: "잃어버린 세계", bg: "assets/scene/한대기후 지역 폐쇄된 카페.jpg",
    foes: ["mutadon", "pyroraptor", "jugong_trex"],
    perk: { name: "들리지 않는 무전기", desc: "B구역 · 흑수 인격의 방어력 +50%.",
            effect: { tagged: { tag: ["B구역", "흑수"], def: 0.50 } } } },
  { id: "pack18", name: "호랑이를 잡는 법", bg: "assets/scene/H사 매니저실 입구.jpg",
    foes: ["pyroraptor", "claw2_soldato", "lee_changsu"],
    perk: { name: "가속탄", desc: "제2발톱 인격이 얻는 공격력 증가분(히트)이 2배.",
            effect: { stackMult: { heat: 2 } } } },

  /* ── 어비스 거울 던전 전용 — 심층 4·5층 갈림길에만(deepOnly — v2.25.0 에 본편으로) ── */
  { id: "deep04", name: "죽음의 문답", bg: "assets/scene/심판의 방.jpg", deepOnly: true,
    foes: ["heuksu_gu", "jjaekg", "jiwa_mirror"],
    perk: { name: "만화경", desc: "연계로 생기는 효과가 2배 — 연계 효과의 공격 몫 · 연계 추가타 피해.",
            effect: { linkBoost: 1 } } },
  { id: "deep05", name: "모든 것으로부터 거부", bg: "assets/scene/H사 매니저실.jpg", deepOnly: true,
    foes: ["pyroraptor", "rail4_quetzal", "yu_ain_longing"],
    perk: { name: "정신조작체", desc: "모든 E.G.O 인격이 시너지 효과를 2배로 받는다.",
            effect: { egoSynergy: 1 } } }
];

/* ── 특전 합성 (사용자 지침 2026-11-23) ─────────────────────────
 *  한 판에 재료 특전 둘을 함께 들면, 그 둘이 사라지고 합쳐진 특전 하나가 섭니다.
 *  따로 저장하지 않습니다 — 들고 있는 팩 특전을 읽을 때마다(engine.js packPerks) 짝을 맞춰 바꿉니다.
 *  그래서 재료 팩을 다 깨기 전에 지거나 나가 그 특전이 빠지면, 합쳐진 특전도 저절로 풀립니다.
 *
 *  ■ 칸
 *    id      열쇠 — 도감의 「합쳐 본 조합」 기록(S.mirrorDone 의 「fuse:<id>」)에도 씁니다
 *    parts   재료 팩 id 둘 (MIRROR_PACKS 의 id)
 *    deep    true 면 어비스 거울 던전에서만 합쳐집니다 — 거울굴절철도 팩 특전이 든 조합
 *            (사용자 지침 — 철도 팩은 익스트림에서 한 판에 하나뿐이라, 둘째 철도 팩을 만나는 어비스의 몫).
 *            어비스 전용 팩(deepOnly)이 재료면 적지 않아도 어비스에서만 맞춰집니다.
 *    perk    합쳐진 특전 { name, desc, effect } — effect 칸은 테마팩 특전과 같습니다.
 *            아이콘은 assets/icon/<이름>.png (tools/아이콘-도안.js).
 *            enhEffect 를 적으면 어비스 강화 셈 대신 그 값이 덮습니다(deepEnhancePerk).
 *  ■ 재료 중 하나라도 어비스 «뒤섞인» 강화 선택지였으면 합쳐진 특전도 강화된 것으로 섭니다.
 *
 *  ■ 피해를 줄이거나 무효로 하는 몫은 키우지 않습니다 (사용자 지침 2026-11-23 — 긴장감).
 *    합쳐도 감소율은 재료의 값 그대로이고, 더 주고 싶으면 «횟수» 로만 줍니다 —
 *    firstNullify(판당 n번 선공 무효) · aoeFirstCut(매 전투 첫 광역 한 번만). 더해지는 힘은 공격 · 회복 · 관리력 쪽. */
const PERK_FUSES = [
  { id: "transfusion", parts: ["pack11", "deep03"],
    perk: { name: "수혈 동의서", desc: "공격할 때마다 자기 최대 체력의 8%를 회복하고, 전투에 이기면 80%를 회복한다.",
            effect: { hitHeal: 0.08, winHeal: 0.80 } } },
  { id: "nightsnack", parts: ["pack02", "pack12"],
    perk: { name: "야식 실험", desc: "3턴마다 전원이 체력 15%를 회복하고, 전투에 이기면 60%를 회복한다.",
            effect: { healEvery: 3, healRatio: 0.15, winHeal: 0.60 } } },
  { id: "unwrap", parts: ["pack10", "deep_csa"],
    perk: { name: "뜯고 또 뜯고", desc: "고유 능력(액티브) 사용 횟수 +2, 고유 능력을 쓸 때마다 전원이 최대 체력의 50%를 회복한다.",
            effect: { skillUses: 2, uniqueHeal: 0.5 }, enhEffect: { uniqueHeal: 1 } } },
  { id: "finale", parts: ["pack03", "deep02"],
    perk: { name: "축제의 피날레", desc: "전원의 치명타 확률 +50%p, 치명타 배율 +0.5, 보스에게 주는 치명타 피해 +50%.",
            effect: { crit: 0.50, critMult: 0.5, bossCritDmg: 0.50 } } },
  { id: "arrowhead", parts: ["pack16", "pack08"],
    perk: { name: "한철 화살촉", desc: "전원의 공격력 +20%, 보스와 싸울 때 공격력 +30%, 치명타 배율 +100%, 보스에게 주는 치명타 피해 +50%.",
            effect: { all: { atk: 0.20 }, bossAtk: 0.30, critMult: 1.0, bossCritDmg: 0.50 } } },
  { id: "fullboard", parts: ["pack07", "rail1pack"], deep: true,
    perk: { name: "만석 출항", desc: "매 전투를 관리력이 가득 찬 채로 시작하고, 최대 관리력 +2.",
            effect: { manageFull: true, manageMax: 2 } } },
  { id: "divein", parts: ["rail3pack1", "pack06"], deep: true,
    perk: { name: "먼저 뛰어드는 쪽", desc: "적의 선공 피해 -40%, 이번 판 1번은 선공 무효. 매 전투 1턴 전원 공격력 +150%, 시작 관리력 +1.",
            effect: { firstCut: 0.40, firstNullify: 1, firstTurnAtk: 1.5, manage: 1 } } },
  { id: "whiptea", parts: ["pack09", "pack04"],
    perk: { name: "채찍과 찻잔", desc: "교정으로 줄이는 피해 +15%p, 독촉의 배수가 1.5에서 2.5로 오르고, 전투 시작 관리력 +1.",
            effect: { correct: 0.15, push: 1.0, manage: 1 } } },
  { id: "blindflight", parts: ["pack15", "rail3pack2"], deep: true,
    perk: { name: "눈을 감고 나는 법", desc: "광역 피해 -20%, 방어를 고르면 20% 더. 매 전투 첫 광역은 방어 없이도 최소 -60%.",
            effect: { aoeCut: 0.20, aoeGuardCut: 0.20, aoeFirstCut: 0.6 } } },
  { id: "rightbone", parts: ["pack05", "rail2pack"], deep: true,
    perk: { name: "바로 맞춘 뼈", desc: "전원의 공격력 +25%, 방어력 +30%, 최대 체력 +15%.",
            effect: { all: { atk: 0.25, def: 0.30, hp: 0.15 } } } },
  { id: "monarch", parts: ["pack13", "pack14"],
    perk: { name: "H사의 군주", desc: "유아인이 서 있는 동안 전원 공격력 +35%, 방어력 +20%. 보복이 3에서 시작하고 3 아래로 안 내려간다.",
            effect: { whileWho: "yu_ain", all: { atk: 0.35, def: 0.20 }, retribFloor: 3 } } },
  { id: "zealname", parts: ["pack01", "deep01"],
    perk: { name: "이름을 부르는 광신", desc: "김태성의 광신 8 (재료 몫과 합쳐), 전원의 공격력 +40%.",
            effect: { kills: 8, all: { atk: 0.40 } } } },
  { id: "rescue", parts: ["rail4pack1", "rail4pack2"], deep: true,
    perk: { name: "끝까지 남는 구조대", desc: "N사 인격의 공격력 +130%. 쓰러진 아군 하나마다 남은 전원의 공격력 +25%.",
            effect: { tagged: { tag: "N사", atk: 1.30 }, fallAtk: 0.25 } } },
  { id: "hotline", parts: ["pack18", "pack17"],
    perk: { name: "제2발톱 직통 무전", desc: "제2발톱 인격이 얻는 공격력 증가분(히트)이 3배. B구역 · 흑수 인격의 방어력 +50%.",
            effect: { stackMult: { heat: 3 }, tagged: { tag: ["B구역", "흑수"], def: 0.50 } } } },
  { id: "kaleido", parts: ["deep04", "deep05"],
    perk: { name: "깨진 만화경", desc: "연계로 생기는 효과가 2.5배. 모든 E.G.O 인격이 시너지 효과를 2.5배로 받는다.",
            effect: { linkBoost: 1.5, egoSynergy: 1.5 } } }
];
