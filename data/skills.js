/* ── 작성위원 12명의 고유 능력 ──────────────────────────────────
 *  동기화 1단계에 해금되고, 4·8·12단계에서 더 강해집니다 (TODO.md 「강화 수치」 참고).
 *
 *  kind: "active"  — 전투 중 방어 옆 손잡이로 직접 고름. 같은 적에게 한 번
 *                     (갑주만 8·12단계에서 두 번·세 번까지 — uses 참고)
 *        "passive" — 조건이 맞으면 자동 발동. 파티 카드에 스택으로 표시.
 *  short: 좁은 화면 카드에서 이름 대신 서는 글자(격노 → 💢). 염화 같은 인격 스택과 함께 서면
 *         두 줄로 넘어가서 — 없으면 이름 그대로.
 *
 *  tiers: 1·4·8·12단계에서의 수치. 능력마다 뜻이 다르므로 desc()가 값을
 *  받아 그 능력에 맞는 문장으로 풀어 씁니다 — 회색 설명 칸(.uskill)과
 *  동기화 화면에서 같은 desc()를 그대로 우려 씁니다.
 */
const UNIQUE_SKILLS = {
  cha_minjun: {
    /* v — 「준 피해」가 아니라 «자신 최대 체력»의 v%(사용자 지침 2026-09-02
     * — 준 피해 기준이던 것을 자신 체력 기준으로 바꿈). 다 차서 흘러넘친
     * 만큼은 다음 차례 공격력에 그대로 얹힙니다(engine.js swing() 의
     * _vampBonus). 12단계는 100% — 죽기 직전이면 통째로 채우고도 남는다. */
    name: "흡혈", kind: "active",
    tiers: { 1: 20, 4: 50, 8: 75, 12: 100 },
    desc: v => "강화 공격, 자신 체력의 " + v + "% 회복 · 넘친 만큼 다음 공격력 강화 · 같은 적에게 한 번"
  },
  kim_haju: {
    /* v — 받은 피해(방어·교정 등으로 경감되기 «전» 값)에 곱하는 배율(사용자
     * 지침 2026-09-02 — 원래는 자기 공격력 기반의 확정 치명타였음). */
    name: "반격", kind: "active",
    tiers: { 1: 1.3, 4: 1.5, 8: 1.8, 12: 2.2 },
    desc: v => "맞고 살아 있으면, 받은 피해(경감 전) × " + v + "로 반격 · 같은 적에게 한 번"
  },
  park_suo: {
    name: "회피", kind: "active",
    tiers: { 1: 1.3, 4: 1.5, 8: 1.8, 12: 2.2 },
    desc: v => "한 번 완전히 피하고, 다음 공격은 ×" + v + " 확정 치명타 · 같은 적에게 한 번"
  },
  song_hamin: {
    /* 12단계 기준 80% 경감이 되도록 전체를 끌어올림(사용자 지침 2026-09-02
     * — 원래 3/5/8/12였던 것을 같은 모양으로 키움) */
    name: "도발", kind: "active",
    tiers: { 1: 20, 4: 35, 8: 55, 12: 80 },
    desc: v => "노려지는 대상을 자신으로, 받는 피해 " + v + "% 감소 · 같은 적에게 한 번"
  },
  chu_minsu: {
    /* 12단계 기준 80% 경감이 되도록 전체를 끌어올림(사용자 지침 2026-09-02
     * — 원래 7/10/15/20을 그대로 4배) */
    name: "책임", kind: "active",
    tiers: { 1: 28, 4: 40, 8: 60, 12: 80 },
    desc: v => "아군이 받을 피해를 전부 대신 받고 " + v + "% 경감 · 같은 적에게 한 번"
  },
  lee_gyeongwon: {
    name: "겹살", kind: "active",
    tiers: { 1: -26, 4: -20, 8: -14, 12: -8 },
    desc: v => "공격을 두 번, 공격력은 " + Math.abs(v) + "% 감소 · 같은 적에게 한 번"
  },
  kim_duhyeon: {
    name: "강공", kind: "active",
    /* 받는 피해 배율(×2.0)은 끝까지 고정 — 위험은 그대로 지고 가는, 다듬어지지 않은 능력 */
    tiers: { 1: 1.5, 4: 1.8, 8: 2.1, 12: 2.5 },
    desc: v => "공격력 ×" + v + ", 받는 피해는 ×2.0 그대로 · 같은 적에게 한 번"
  },
  seong_siyun: {
    name: "갑주", kind: "active",
    /* %감소 → 완전무효 → 무효화 여러 번, 질적으로 다른 네 단계.
     * 8단계부터 "모든 액티브는 적 하나당 한 번" 규칙의 유일한 예외. */
    tiers: {
      1: { pct: 0.5, uses: 1 },
      4: { pct: 1,   uses: 1 },
      8: { pct: 1,   uses: 2 },
      12: { pct: 1,  uses: 3 }
    },
    desc: v => (v.pct >= 1
        ? "받는 피해 완전 무효 · 같은 적에게 " + v.uses + (v.uses > 1 ? "번까지" : "번")
        : "받는 피해 " + Math.round(v.pct * 100) + "% 감소 · 같은 적에게 한 번")
  },
  kim_taeseong: {
    name: "광신", short: "🙏", kind: "passive",
    tiers: { 1: 3, 4: 5, 8: 7, 12: 10 },
    desc: v => "처치할 때마다 공격력 " + v + "% 상승 · 이번 갈래 동안 누적"
  },
  yu_ain: {
    /* 스택당 공격력 상승률 2배(사용자 지침 2026-09-02) → 다시 2배(사용자 지침
     * 2026-09-06 — 파티가 3명이라 스택 상한이 낮아, 배임 등과 맞추려고 올림) */
    name: "보복", kind: "passive",
    tiers: { 1: 2, 4: 4, 8: 6, 12: 8 },
    /* 동기화 12단계 — 아군이 흐트러질 때도 반 스택(사용자 지침 2026-11-15, engine.js ALLY_STAGGER_RULE.retribLevel) */
    desc: (v, lv) => (lv >= 12
      ? "아군이 죽을 때마다 공격력 " + v + "% 상승, 흐트러질 때마다 그 절반 · 자신이 죽으면 초기화"
      : "아군이 죽을 때마다 공격력 " + v + "% 상승 · 자신이 죽으면 초기화")
  },
  lee_hanbeom: {
    /* 스택 하나당 +3%(사용자 지침 2026-09-02 — 원래 +1%에서 3배로)
     * → +6%(사용자 지침 2026-09-06 — 다시 2배로) */
    name: "격노", short: "💢", kind: "passive",
    tiers: { 1: 12, 4: 10, 8: 8, 12: 6 },
    desc: v => "잃은 체력 " + v + "%마다 추가 피해 6%"
  },
  lee_sojeong: {
    /* 스택 하나당 방어 +3(사용자 지침 2026-09-02 — 원래 +1에서 3배로) */
    name: "배임", kind: "passive",
    tiers: { 1: 12, 4: 10, 8: 8, 12: 6 },
    desc: v => "잃은 체력 " + v + "%마다 방어 +3"
  }
};

/* 동기화 1·4·8·12단계 — 고유 능력이 해금·강화되는 자리 */
const UNIQUE_SKILL_TIERS = [1, 4, 8, 12];

/* who의 지금 동기화 단계에서 적용할 능력 수치. 아직 1단계도 안 됐으면 null
 * (syncLevel은 engine.js 쪽 함수라 여기서는 값만 계산해 두고, 실제로 부를 때
 * 엔진 쪽에서 syncLevel(who)를 넘겨줍니다). */
function skillTierValue(skill, level) {
  if (!skill || !level) return null;
  const steps = UNIQUE_SKILL_TIERS.filter(t => t <= level);
  if (!steps.length) return null;
  const step = steps[steps.length - 1];
  return skill.tiers[step];
}

/* ── 연계 효과 ──────────────────────────────────────────────────
 *  작성위원 고유 능력과는 다른 자리입니다 — «누가 특정 인격을 장착하고,
 *  그 인격의 시너지가 발동 중이면, 전투 중 정해진 턴마다 같은 시너지
 *  인원 하나를 무작위로 뽑아 그 차례 공격력을 강화» 하는 자리(engine.js
 *  의 checkLinkSkills, beginTurn 끝에서 매 턴 검사합니다).
 *
 *  who          부르는 사람(작성위원 키). 편성에 있어야 합니다 — 다만 살아
 *               있어야 하는 것은 «낼 차례가 왔을 때» 뿐입니다(아래 참고).
 *  needTitle    who 가 이 인격을 장착하고 있어야 발동합니다.
 *  synergyName  이 이름의 편성 시너지(SYNERGIES 의 name)가 지금 발동 중이어야 합니다.
 *  pickTag      제목에 이 말이 든 «편성원»(작성위원·지원 다 포함, who 자신도 포함)
 *               중에서 무작위로 한 명을 뽑습니다.
 *  startTurn / every   startTurn 턴부터, every 턴마다. 그 차례에 who 가
 *               죽어 있으면 그냥 지나가지 않고 «빚»으로 남습니다(사용자
 *               지침 2026-09-02) — who 가 다시 살아나는 바로 다음 차례에
 *               곧바로 냅니다. 다음 주기(또 every 턴 뒤)까지 기다리지
 *               않습니다. engine.js checkLinkSkills() 의 _linkDue 참고.
 *  giftName / giftEvery  그 이름의 E.G.O 기프트를 지녔으면 every 대신 이 값을 씁니다.
 *  atkMult      뽑힌 사람의 이번 턴 공격력 배율(2면 두 배).
 *  advisorName / advisorMult  그 이름의 보조 교육위원을 세웠으면 atkMult
 *               대신 이 값을 씁니다. giftName/giftEvery(주기 단축)와는
 *               독립된 자리라 함께 걸 수 있습니다(engine.js checkLinkSkills).
 *  label        전투 로그에 "(라벨)" 로 붙는 짧은 이름. 안 적으면 "연계".
 *  callLines    who 가 선창하는 대사 — 배열이면 무작위로 하나.
 *  selfLine     뽑힌 사람이 who 자신일 때 하는 대답.
 *  otherLine    뽑힌 사람이 다른 사람일 때 하는 대답.
 *  whoPortrait  이 연계가 걸리는 동안 who 가 «다른 얼굴로» 말하게 합니다.
 *               안 적으면 평소 초상 그대로입니다. 선창(callLines)과,
 *               뽑힌 사람이 who 자신일 때의 대답(selfLine)에 걸립니다 —
 *               otherLine 은 다른 사람이 하는 말이라 걸리지 않습니다.
 *               needTitle 로 인격이 이미 걸러진 뒤라, 그 인격을 물고 있을
 *               때만 바뀝니다(engine.js checkLinkSkills).
 *  selfPortrait 뽑힌 사람이 who 자신일 때의 대답(selfLine)에만 쓰는 그림.
 *               안 적으면 whoPortrait 를 그대로 이어 씁니다 — 선창은 한
 *               얼굴로, 제가 받아 치는 대답은 다른 얼굴(강타 자세 등)로
 *               갈라 보이고 싶을 때 씁니다.
 */
const LINK_SKILLS = [
  {
    id: "shinhaesuland_cha_minjun",
    who: "cha_minjun", needTitle: "신해수랜드 실장",
    synergyName: "퍼레이드의 열기",
    pickTag: "신해수랜드",
    startTurn: 2, every: 3,
    giftName: "탐하는 가시", giftEvery: 2,
    atkMult: 2,
    /* 「이정빈」보조 교육위원(7장 wip, "연계 효과 강화")을 세우면 배율이
     * 2배 → 2.5배로 오릅니다 — 이정빈이 아직 ADVISORS 에 없는 동안은
     * 그냥 조용히 안 걸립니다(탐하는 가시가 GIFTS 에 없던 동안과 같은 사정). */
    advisorName: "이정빈", advisorMult: 2.5,
    label: "가시꽃",
    callLines: ["피를 머금을 시간이다.", "준비해라.", "가시꽃을 피워낼 때군."],
    selfLine: "내가 직접 창을 들겠다.",
    otherLine: "받들겠습니다.",
    /* 「신해수랜드 실장」을 물고 이 연계를 낼 때만 혈귀가 된 얼굴로 말합니다
     * (사용자 지침 2026-09-11). 대사의 결이 평소 차민준과 아주 다른
     * 자리라(「피를 머금을 시간이다」), 평소 얼굴로 말하면 어긋납니다.
     * 7장이 나가면서 이 그림이 공개 저장소에도 올라가 있습니다. */
    whoPortrait: "assets/enemy/혈귀화한 차민준.png",
    /* 차민준이 제게 돌아온 차례를 받아 치는 대답(「내가 직접 창을 들겠다」)은
     * 강타 자세로 말합니다(사용자 지침 2026-09-11) — 선창은 혈귀 얼굴,
     * 창을 드는 대답은 7장 그 전투의 강타 그림입니다. */
    selfPortrait: "assets/enemy/혈귀화한 차민준(강타).png"
  }
];

/* ── 연계 추가타 ────────────────────────────────────────────────
 *  위 「연계 효과」와 발동 조건은 같은 결입니다(who 가 needTitle 을 장착하고
 *  synergyName 이 발동 중이면, startTurn 턴부터 every 턴마다) — 하지만
 *  효과가 다릅니다. 연계 효과는 «뽑힌 사람의 다음 차례»를 강화하지만,
 *  이건 who 가 «자기 공격을 마친 직후» 곧바로 다른 편성원 하나를 뽑아
 *  그 자리에서 추가 공격을 한 번 더 꽂아 넣습니다 — 뽑힌 사람의 이번
 *  차례 행동(공격이든 방어든)과는 무관한 «덤» 입니다.
 *  (engine.js 의 resolveTurn() 안 checkLinkBonus() 가 who 의 공격이
 *  끝날 때마다 검사합니다.)
 *
 *  who / needTitle / synergyName / startTurn / every  — 위 LINK_SKILLS 와 같은 뜻.
 *  pickTag       이 말이 제목에 든 «편성원»(who 자신은 이미 다른 인격을
 *                장착 중이라 보통 저절로 빠집니다) 중에서 무작위로 뽑습니다.
 *  callLines     who 가 선창하는 대사 — 배열이면 무작위로 하나.
 *  replyLines    { 편성원 키: 대답 } — 캐릭터마다 다른 대답을 미리 걸어
 *                둘 자리입니다(지금은 다 defaultReply 뿐입니다).
 *  defaultReply  replyLines 에 없는 사람이 하는 기본 대답.
 *  label         전투 로그에 "(라벨)" 로 붙는 짧은 이름.
 *
 *  ■ 흑수들의 왕 — 3명째부터 보복까지 (사용자 지침 2026-09-02)
 *    「흑수들의 왕」 시너지가 need(2명)를 넘어 3명 이상으로 걸려 있으면,
 *    이 추가타를 치는 사람도 그 순간만큼은 유아인이 「보복」으로 지금
 *    받고 있는 공격력 상승률을 그대로 받습니다. 이 문턱은 SYNERGIES 의
 *    need 와는 별개(need 는 시너지 자체가 서는 문턱, 이건 그 위에 얹는
 *    보너스 문턱)라 engine.js checkLinkBonus() 에서 activeSynergies() 의
 *    count 를 직접 다시 봅니다 — data 쪽에는 별도 필드를 두지 않았습니다.
 */
const LINK_BONUS_ATTACKS = [
  {
    id: "heuksu_yu_ain",
    who: "yu_ain", needTitle: "B구역 군주",
    synergyName: "흑수들의 왕",
    pickTag: "흑수",
    startTurn: 2, every: 3,
    label: "흑수",
    callLines: ["흑수여.", "물어뜯어라."],
    /* 불려 나온 사람의 대답 — 사람 열쇠마다. 그 사람이 흑수 인격을 낀 때만 불리므로 인격별 대사(8장).
     * 여럿이면 하나를 고릅니다. 김태성의 둘째 대사는 원작에 여는 따옴표만 있어 하나만 넣었습니다. */
    replyLines: {
      lee_hanbeom: ["혈천하, 계무난도!", "혈전, 염화!"],
      kim_taeseong: "이번에도!",
      seong_siyun: "이번에도, 튕겼네요.",
      cha_minjun: "물론이지!"          // 「흑수 권」(사용자 지침 2026-12-30)
    },
    defaultReply: "수행합니다."
  }
];

/* ── 연계 호령 ──────────────────────────────────────────────────
 *  위 둘과 발동 조건은 같은 결입니다(who 가 needTitle 을 장착하고
 *  synergyName 이 발동 중이면, startTurn 턴부터 every 턴마다) — 다른 것은
 *  «누구에게 걸리나» 와 «무엇이 걸리나» 입니다.
 *
 *    연계 효과   한 명을 무작위로 뽑아 그 차례 공격력을 올린다 (대답 있음)
 *    연계 추가타 한 명을 무작위로 뽑아 그 자리에서 덤 공격을 한 대 꽂는다 (대답 있음)
 *    연계 호령   태그를 두른 «전원» 에게 그 차례 효과를 건다 (대답 없음)
 *
 *  뽑기가 없으니 대답할 사람도 없습니다 — who 가 한마디 외치고 그걸로 끝,
 *  효과는 조용히 걸립니다(engine.js 의 checkLinkOrders, 턴 머리에서
 *  checkLinkSkills 바로 뒤에 이어 부릅니다).
 *
 *  who / needTitle / synergyName / startTurn / every  — 위 LINK_SKILLS 와 같은 뜻.
 *               startTurn 턴에 죽어 있으면 그냥 지나가지 않고 «빚»으로 남아,
 *               살아 돌아온 바로 다음 차례에 냅니다(LINK_SKILLS 와 같은 규칙).
 *  tag          제목에 이 말이 든 «편성원 전원»(who 자신도 포함 — 선장도 제
 *               몸을 깎습니다) 에게 걸립니다. 살아 있는 사람만.
 *  effect       걸리는 것. 지금 읽는 키는 하나입니다 —
 *                 crit: true  이번 차례 공격이 «확정 치명타» 가 된다.
 *                             배율은 평소 치명타와 같은 critMult() 를 씁니다
 *                             (회피 보상처럼 따로 배율을 품지는 않습니다).
 *               엔진이 인격 이름이 아니라 이 키를 보도록 해 두었으니, 결이
 *               같은 호령을 다른 장에서 또 얹기 쉽습니다.
 *  giftName / giftEvery  그 이름의 E.G.O 기프트를 지녔으면 every 대신 이 값을
 *               씁니다(LINK_SKILLS 와 같은 자리). 기프트 쪽 effect 에는 아무것도
 *               안 적어도 됩니다 — 이름으로만 찾아 쓰는 자리입니다.
 *  label        전투 로그에 "(라벨)" 로 붙는 짧은 이름. 안 적으면 "호령".
 *  callLines    who 가 선창하는 대사 — 배열이면 무작위로 하나.
 */
const LINK_ORDERS = [
  {
    id: "araon_seong_siyun",
    who: "seong_siyun", needTitle: "아라온호 선장",
    synergyName: "아라온호",
    tag: "아라온호",
    startTurn: 2, every: 3,
    giftName: "길잃은 나침반", giftEvery: 2,
    label: "깎아내기",
    effect: { crit: true },
    callLines: ["여러분 스스로를 깎아낼 시간입니다!"]
  }
];

/* ── 연계 반격 ──────────────────────────────────────────────────
 *  위 셋과 달리 «정해진 턴마다» 가 아니라 «편성원이 한 일» 로 걸립니다
 *  (사용자 지침 2026-10-23). 제목에 tag 가 든 편성원이 need 명 이상
 *  서 있고, 그중 살아 있는 사람이 «지난 차례에 모두 방어(guard)» 를
 *  골랐으면, 이번 차례 그 사람들의 공격력에 atkMult 를 곱합니다.
 *  첫 턴은 «지난 차례» 가 없으니 걸리지 않습니다.
 *  (engine.js 의 checkLinkGuards, 턴 머리에서 연계 호령 바로 뒤에 부릅니다.)
 *
 *  tag / need   제목에 tag 가 든 편성원(작성위원·지원 다 포함)이 need 명 이상.
 *  atkMult      이번 차례 공격력 배율. 연계 효과(_linkMult)와 같은 자리에 곱해집니다.
 *  label        전투 로그에 "(라벨)" 로 붙는 짧은 이름.
 *  callers      발동하는 차례 머리에 한마디 할 사람 — 위에서부터 보고,
 *               그 사람이 tag 를 두른 채 살아 서 있으면 그 사람이 말합니다.
 *               아무도 없으면 fallback 이 말합니다(편성에 없어도 됩니다 —
 *               이름만 적으면 battleSay 가 초상을 찾아 세웁니다).
 */
const LINK_GUARDS = [
  {
    id: "claw3_ledger",
    tag: "제3발톱", need: 3,
    atkMult: 1.2,
    label: "장부",
    callers: [
      { who: "yu_ain",      line: "장부를 펼칠 필요도 없겠군." },
      { who: "seong_siyun", line: "장부에서 한 줄... 지워드리면 될까요?" }
    ],
    fallback: { who: "이서진", line: "전원 처형이다!" }
  }
];

/* ── 일제 사격 ──────────────────────────────────────────────────
 *  전투가 열리는 자리(1턴 머리 전)에 한 번만 걸립니다(사용자 지침
 *  2026-10-23). 제목에 tag 가 든 편성원이 need 명 이상 서 있으면,
 *  callers 중 먼저 서 있는 사람이 한마디 하고, tag 를 두른 살아 있는
 *  편성원이 한 사람씩 적에게 한 대씩 쏩니다. 차례 행동과는 무관한 «덤» 입니다.
 *  피해 셈은 연계 추가타와 같습니다(공격력 + 0~3 − 적 방어, 치명타는 평소 확률).
 *  (engine.js 의 openingVolley, startBattleFight 가 beginTurn 앞에서 부릅니다.)
 *
 *  tag / need / label / callers — 위 LINK_GUARDS 와 같은 뜻. fallback 은 없으면
 *               말없이 쏩니다.
 */
const LINK_VOLLEYS = [
  {
    id: "north_gun_volley",
    tag: ["총기 협회", "총기협회"], need: 3,
    label: "일제사격",
    callers: [
      { who: "yu_ain", line: "일단 한 대 맞고 시작하시죠." }
    ]
  }
];
