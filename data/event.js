/* =====================================================================
 *  라슈 컴퍼니 — 이벤트
 * ---------------------------------------------------------------------
 *  상점 맨 위의 [이벤트 교환소] 로 열립니다.
 *
 *  원고료·황금교본과 같은 급의 재화가 하나 더 있습니다. 다만 «이름이 고정이
 *  아닙니다» — 지금 서 있는 이벤트가 무엇이냐에 따라 화면에 적히는 이름이
 *  바뀝니다. 괴수살인괴수 기간에는 「칼날이빨」, 부산행 기간에는 「열차티켓」
 *  으로 보입니다. 속으로는 늘 같은 한 칸(S.event)입니다.
 *
 *  ■ 지금 서 있는 이벤트를 어떻게 정하는가
 *    data/story.js 의 CHAPTERS «맨 마지막 줄» 이 그 기간의 이야기입니다.
 *    본편이든 .5장이든 가리지 않습니다 — 맨 뒤에 붙은 것이 곧 최신 스토리입니다.
 *    아래 chapter 는 그 장의 title 과 «글자 그대로» 같아야 맞물립니다.
 *
 *  ■ 스토리를 새로 얹을 때 (중요)
 *    1. data/story.js 의 CHAPTERS 맨 뒤에 그 장을 얹습니다.
 *    2. 여기 EVENTS 에 그 장 몫의 줄을 하나 더 답니다 — 새 기간에 쓸 재화
 *       이름(cur)과 기간(from·days)을 정해서 적습니다.
 *       재화 이름을 새로 지었으면 아이콘도 한 장 그립니다 — tools/아이콘-도안.js 에
 *       cur 와 같은 이름으로 얹고 node tools/아이콘-굽기.js (빠뜨리면 check.js 가 짚습니다).
 *    3. 그러면 «저절로» 이벤트가 갈립니다. 모아 둔 이벤트 재화는 0으로
 *       초기화되고, 교환소에서 몇 개를 바꿨는지도 함께 지워져 한도가 다시 찹니다.
 *       이용자에게는 유리창에서 한 번 알립니다 —
 *       「새로운 이벤트 재화가 출시되었습니다 "…"! 기존 재화는 0으로 초기화됩니다.」
 *    아직 안 만든 장을 미리 적어 두어도 해롭지 않습니다 — CHAPTERS 맨 끝에
 *    그 장이 실제로 서기 전까지는 아무 일도 일어나지 않습니다.
 *
 *  ■ 기간 (우편함과 «같은 방식» 입니다 — 기기 시계를 봅니다)
 *      now    true 를 달면 «맨 마지막 장이 아니어도» 그 기간 동안 이 이벤트가 섭니다.
 *             복각처럼 이미 있는 장을 고쳐 쓴 판에 씁니다 — 기본은 맨 마지막 장 몫만
 *             서는데, 복각은 장을 맨 뒤에 붙이지 않아 영영 안 잡힙니다.
 *             기간이 끝나면 저절로 맨 마지막 장 몫으로 되돌아갑니다.
 *      from   시작한 날. "2026-08-29" 꼴입니다. 안 적으면 기한이 없습니다.
 *      days   며칠 동안. 안 적으면 아래 EVENT_RULE.days.
 *      start  시간 예약(사용자 지침 2026-12-09) — "2026-12-12" 또는 "2026-12-12 18:00".
 *             미리 배포해 두어도 이 시각이 되어야 섭니다. 지나면 «맨 마지막 장 몫» 과 겨뤄
 *             더 늦게 시작한 쪽이 섭니다(장 몫은 from 을 시작으로 봄). 기간(from 이 없으면 start 의 날짜
 *             + days)이 끝나도 다음 것이 설 때까지 그대로 서 있습니다 — 재화가 또 0으로 갈리지 않게.
 *             chapter 는 적지 않아도 됩니다(장을 마칠 때 «최신 장» 몫으로 더 주는 것만 그 장 제목을 봅니다).
 *             사람마다 그 시각이 지난 뒤 유리창에 들어오는 순간 재화가 0으로 갈리고 알림이 뜹니다.
 *    기간이 지나면 상점 맨 위의 교환소 손잡이가 «사라집니다». 이미 모아 둔
 *    재화는 없어지지 않고, 다음 이야기가 나올 때 0으로 갈립니다.
 *
 *  ■ 교환 물건 (goods)
 *      id     보관함에 남는 열쇠입니다. 한 번 정하면 바꾸지 마십시오 —
 *             바꾸면 그 물건을 몇 개 바꿨는지 잊고 한도가 다시 찹니다.
 *      name   화면에 적을 이름
 *      cost   이 기간 재화로 매기는 값 (한 번에 드는 값)
 *      limit  이 기간에 몇 번까지 바꿀 수 있는가. 0 이거나 안 적으면 무제한
 *      give   무엇을 주는가 — 우편(data/mail.js)과 «같은 말» 을 씁니다
 *               money           원고료
 *               codex           황금교본
 *               enk             엔케팔린 (상한을 넘겨서는 안 찹니다)
 *               enkCap          엔케팔린 캡슐
 *               fragBoxSelect   인격 파편 상자(선택)
 *               fragBoxRandom   인격 파편 상자(무작위)
 *               id              인격 — { who, star, title } 로 적습니다.
 *                               who 는 data/characters.js 의 영문 열쇠(kim_haju 등),
 *                               star·title 은 그 사람 ids 줄과 «글자 그대로» 같아야 합니다.
 *                               이미 지닌 인격이면 뽑기에서 겹쳤을 때와 똑같이
 *                               그 사람 몫 인격 파편으로 돌려받습니다.
 *               gift            E.G.O 기프트 — data/gifts.js 의 name 을 적습니다. 이미 지녔으면 원고료로 돌려받습니다.
 *      desc   한 줄 덧말. 없어도 됩니다
 *
 *  ■ 그 밖에
 *      line    상점 맨 위 띠에 얹히는 광고 문구
 *      banner  그 띠에 깔 그림
 *      desc    재화가 무엇인지 한 줄로 (교환소 위에 적힙니다)
 * ===================================================================== */

/* 기간이 갈려도 그대로인 것들 */
const EVENT_RULE = {
  shop:  "이벤트 교환소",
  days:  28,             // from 만 적고 days 를 안 적었을 때 쓰는 기간(날)
  /* 편성에 «가장 새로 선 특정 배정» 의 대상 인격을 세워 두면, 한 명당 이 비율(%)
   * 만큼 더 받습니다. 교환소 맨 위 알림에 이 수가 그대로 적힙니다. */
  bonusPct: 20,
  /* 스토리 장을 마칠 때 들어오는 몫.
   *   latest — «지금 이벤트가 걸린 장» 을 마쳤을 때 — 그 이벤트의 chapter 제목으로 찾습니다.
   *            복각(now)이면 그 장, 아니면 맨 마지막 장입니다(engine.js eventStoryGain)
   *   story  — 그 밖의 장을 마쳤을 때
   *   first  — 그 장을 처음 마쳤을 때 / again — 다회차로 다시 마쳤을 때
   * 거울 던전 쪽 몫은 engine.js 의 MIRROR_TIERS 각 갈래에 event 로 적혀 있습니다. */
  gain: {
    story:  { first: 50,  again: 10 },
    latest: { first: 100, again: 30 }
  },
  /* 어느 이벤트도 서 있지 않을 때 재화를 부를 이름.
   * 이 상태에서는 상점에 교환소 손잡이가 아예 나오지 않습니다. */
  noCur: "이벤트 재화"
};

const EVENTS = [
  {
    id:      "kaiju",              /* 보관함에 남는 열쇠 — 바꾸지 마십시오 */
    chapter: "괴수살인괴수",       /* data/story.js 의 그 장 title 과 같아야 합니다 */
    cur:     "칼날이빨",
    desc:    "괴수를 죽인 괴수가 남기고 간 것.",
    line:    "괴수의 잔재는 또다른 거름이 된다.",   /* 상점 맨 위 띠에 얹히는 광고 문구 */
    banner:  "assets/scene/배수로 내부.jpg",
    from:    "2026-08-29",         /* ← 기간을 늘리거나 줄이려면 여기와 days 를 고칩니다 */
    days:    7,
    goods: [
      { id: "kaiju_box_select", name: "인격 파편 상자 (선택) 10개",
        cost: 30, limit: 30, give: { fragBoxSelect: 10 } },
      { id: "kaiju_box_random", name: "인격 파편 상자 (무작위) 5개",
        cost: 10, limit: 30, give: { fragBoxRandom: 5 } },
      { id: "kaiju_cap",        name: "엔케팔린 캡슐 1개",
        cost: 10, limit: 6,  give: { enkCap: 1 } },
      { id: "kaiju_codex",      name: "황금교본 5권",
        cost: 10, limit: 5,  give: { codex: 5 } },
      /* 횟수 제한 없음 — 남은 재화를 털어 넣는 자리입니다 */
      { id: "kaiju_money",      name: "원고료 5",
        cost: 1,  limit: 0,  give: { money: 5 } },
      /* 인격 — 한 번씩만입니다. 이미 지닌 인격이면 뽑기에서 겹쳤을 때와 똑같이
       * 그 사람 몫 인격 파편으로 돌려받습니다. */
      { id: "kaiju_id_duhyeon", name: "김두현 — G사 4등급 가면라이더",
        cost: 200, limit: 1,
        give: { id: { who: "kim_duhyeon", star: 3, title: "G사 4등급 가면라이더" } } },
      { id: "kaiju_id_haju",    name: "김하주 — 살수 아티스트",
        cost: 300, limit: 1,
        give: { id: { who: "kim_haju", star: 3, title: "살수 아티스트" } } }
    ]
  },

  /* v1.12.0(2026-09-04)에 「부산행」이 CHAPTERS 맨 끝에 서면서 이 기간이 열렸습니다 —
   * 칼날이빨은 그 자리에서 0으로 지워지고, 교환 횟수도 다시 찹니다. */
  {
    id:      "busan",
    chapter: "부산행",
    cur:     "열차티켓",
    desc:    "어디로 가는지는 적혀 있지 않다.",
    line:    "이 열차는 되돌아가지 않는다.",
    banner:  "assets/scene/고속열차 내부.jpg",
    from:    "2026-09-04",         /* 부산행이 올라간 날부터 7일간 — 사이에 빈 날을 두지 않습니다 */
    days:    7,
    goods: [
      { id: "busan_box_select", name: "인격 파편 상자 (선택) 10개",
        cost: 30, limit: 30, give: { fragBoxSelect: 10 } },
      { id: "busan_box_random", name: "인격 파편 상자 (무작위) 5개",
        cost: 10, limit: 30, give: { fragBoxRandom: 5 } },
      { id: "busan_cap",        name: "엔케팔린 캡슐 1개",
        cost: 10, limit: 6,  give: { enkCap: 1 } },
      { id: "busan_codex",      name: "황금교본 5권",
        cost: 10, limit: 5,  give: { codex: 5 } },
      { id: "busan_money",      name: "원고료 5",
        cost: 1,  limit: 0,  give: { money: 5 } },
      /* 인격 — 한 번씩만입니다. 이미 지닌 인격이면 그 사람 몫 파편으로 돌려받습니다.
       * 이 장에서 새로 난 셋 가운데 둘을 세웠습니다(지난 기간과 같은 값 200·300). */
      { id: "busan_id_hamin",   name: "송하민 — 남부협회 분석관",
        cost: 200, limit: 1,
        give: { id: { who: "song_hamin", star: 3, title: "남부협회 분석관" } } },
      { id: "busan_id_minjun",  name: "차민준 — 남부협회 2과",
        cost: 300, limit: 1,
        give: { id: { who: "cha_minjun", star: 3, title: "남부협회 2과" } } }
    ]
  },
  {
    id:      "bumblebee",          /* 보관함에 남는 열쇠 — 바꾸지 마십시오 */
    /* ⚠ 장 이름이 아닙니다 — 고치지 마십시오.
     * 이 장의 이름은 「호감이 끝나는」이고, 차민준은 주인공입니다.
     * 다만 CHAPTERS 의 `title` 칸에는 (0장만 빼고) 주인공이 들어가 있고,
     * engine.js:1724 가 `e.chapter === c.title` 로 글자를 맞춰 보는 열쇠라
     * 여기에는 «title 칸에 든 글자» 를 그대로 적어야 합니다. 화면에는
     * 안 나옵니다. 장 이름을 적으면 이벤트가 조용히 안 열립니다. */
    chapter: "호감이 끝나는",
    cur:     "범블비",
    desc:    "노란색 자동차 변신로봇이다.",
    line:    "아련한 추억을 무엇으로 바꿀 수 있을까.",   /* 상점 맨 위 띠에 얹히는 광고 문구 */
    banner:  "assets/scene/신해수랜드 대치중.jpg",
    from:    "2026-09-11",         /* 7장을 올린 날부터 — 부산행과 하루 겹칩니다 */
    /* 처음엔 7일(~09-18)이었습니다. 7.5장 병합이 한 주 미뤄지면서(그림 준비 —
     * 사용자 지침 2026-09-18) 14일로 늘려 09-25 0시까지 엽니다. 우편함의
     * 「이벤트 기간 연장 보상」(범블비 100)이 이 연장 몫입니다. */
    days:    14,
    goods: [
      { id: "bee_box_select", name: "인격 파편 상자 (선택) 10개",
        cost: 30, limit: 30, give: { fragBoxSelect: 10 } },
      { id: "bee_box_random", name: "인격 파편 상자 (무작위) 5개",
        cost: 10, limit: 30, give: { fragBoxRandom: 5 } },
      { id: "bee_cap",        name: "엔케팔린 캡슐 1개",
        cost: 10, limit: 6,  give: { enkCap: 1 } },
      { id: "bee_codex",      name: "황금교본 5권",
        cost: 10, limit: 5,  give: { codex: 5 } },
      { id: "bee_money",      name: "원고료 5",
        cost: 1,  limit: 0,  give: { money: 5 } },
      /* 인격 — 한 번씩만입니다. 이 장에서 새로 난 셋 가운데 둘로,
       * 값은 지난 두 기간과 같은 200·300 입니다. 이소정 「P사 익룡무리
       * 타격대」는 hidden(업적으로만 얻는 숨은 인격)이라 뺐습니다. */
      { id: "bee_id_duhyeon", name: "김두현 — 신해수랜드 기록관",
        cost: 200, limit: 1,
        give: { id: { who: "kim_duhyeon", star: 3, title: "신해수랜드 기록관" } } },
      { id: "bee_id_hamin",   name: "송하민 — P사 익룡무리 과장",
        cost: 300, limit: 1,
        give: { id: { who: "song_hamin", star: 3, title: "P사 익룡무리 과장" } } }
    ]
  },

  /* v2.9.0(2026-10-07)에 7.5장 「권모술수가 난무하는」이 CHAPTERS 맨 끝에 서면서
   * 열린 기간입니다. 재화 이름 「모스라」와 기간(처음엔 다음 주 금요일 10-16 까지)은
   * 사용자 지침(2026-10-07)입니다. */
  {
    id:      "mothra",             /* 보관함에 남는 열쇠 — 바꾸지 마십시오 */
    /* 7.5장은 title 칸에 장 이름이 그대로 들어 있습니다(주인공 이름이 아닙니다) */
    chapter: "권모술수가 난무하는",
    cur:     "모스라",
    desc:    "날개에서 떨어진 빛나는 비늘가루.",
    line:    "꺾인 날개 위로, 또 다른 날개가 내려앉는다.",
    banner:  "assets/scene/공격받은 메카고질라.jpg",
    from:    "2026-10-07",
    /* 처음엔 10일(~10-16 금)이었습니다. 코드레드 병합이 그림 준비로 다음 주
     * 수요일(10-21) 무렵으로 미뤄지면서(사용자 지침 2026-10-16) 15일로 늘려
     * 10-22 0시까지 엽니다. 우편함의 「이벤트 기간 연장 보상」(모스라 100)이
     * 이 연장 몫입니다. */
    days:    15,
    goods: [
      { id: "mothra_box_select", name: "인격 파편 상자 (선택) 10개",
        cost: 30, limit: 30, give: { fragBoxSelect: 10 } },
      { id: "mothra_box_random", name: "인격 파편 상자 (무작위) 5개",
        cost: 10, limit: 30, give: { fragBoxRandom: 5 } },
      { id: "mothra_cap",        name: "엔케팔린 캡슐 1개",
        cost: 10, limit: 6,  give: { enkCap: 1 } },
      { id: "mothra_codex",      name: "황금교본 5권",
        cost: 10, limit: 5,  give: { codex: 5 } },
      { id: "mothra_money",      name: "원고료 5",
        cost: 1,  limit: 0,  give: { money: 5 } },
      /* 인격 — 한 번씩만입니다. 이번에는 «기존 인격» 을 겁니다(사용자 지침
       * 2026-10-07). 새로 선 교육위원 강호영·이형우가 E.G.O 인격을 키우므로
       * E.G.O 둘로 맞췄습니다. 값은 지난 기간들과 같은 200·300 입니다. */
      { id: "mothra_id_hanbeom",   name: "이한범 — LST E.G.O :: 워커리",
        cost: 200, limit: 1,
        give: { id: { who: "lee_hanbeom", star: 3, title: "LST E.G.O :: 워커리" } } },
      { id: "mothra_id_gyeongwon", name: "이경원 — LST E.G.O :: 악어괴인",
        cost: 300, limit: 1,
        give: { id: { who: "lee_gyeongwon", star: 3, title: "LST E.G.O :: 악어괴인" } } }
    ]
  },

  /* v2.15.0 에 7.5장 「코드레드」가 CHAPTERS 맨 끝에 서면서 열린 기간입니다.
   * 재화 이름 「노리개」와 기간(10-21 ~ 10-27 화, 10-28 0시에 닫힘)은 사용자 지침(2026-10-20) —
   * 한 주짜리입니다. */
  {
    id:      "norigae",            /* 보관함에 남는 열쇠 — 바꾸지 마십시오 */
    chapter: "코드레드",
    cur:     "노리개",
    desc:    "선발전 참가자들이 허리춤에 매달고 다니는 작은 표식.",
    line:    "붉은 경보가 울리는 밤, 발톱을 세운다.",
    banner:  "assets/scene/H사 전경.jpg",
    from:    "2026-10-21",
    /* 처음엔 7일(~10-27 화)이었습니다. 거울굴절철도 4호선이 나간 날(2026-10-27) 다음 주까지
     * 늘렸습니다(사용자 지침) — 14일, 11-03(화)까지 열고 11-04 0시에 닫힙니다.
     * 우편함의 「거울굴절철도 4호선 출시 기념 지급」(원고료 200 · 노리개 100)과 함께입니다. */
    days:    14,
    goods: [
      { id: "norigae_box_select", name: "인격 파편 상자 (선택) 10개",
        cost: 30, limit: 30, give: { fragBoxSelect: 10 } },
      { id: "norigae_box_random", name: "인격 파편 상자 (무작위) 5개",
        cost: 10, limit: 30, give: { fragBoxRandom: 5 } },
      { id: "norigae_cap",        name: "엔케팔린 캡슐 1개",
        cost: 10, limit: 6,  give: { enkCap: 1 } },
      { id: "norigae_codex",      name: "황금교본 5권",
        cost: 10, limit: 5,  give: { codex: 5 } },
      { id: "norigae_money",      name: "원고료 5",
        cost: 1,  limit: 0,  give: { money: 5 } },
      /* 인격 — 모스라 때처럼 «기존 인격» 둘. 새로 선 「제3발톱 특정 배정」과 결을 맞춰
       * 제3발톱 ★★★ 둘로 골랐습니다(혼자 정한 것 — TODO.md). 값은 지난 기간들과 같은 200·300 —
       * 둘은 성능이 같아(3.0성급, 실효 57.7) 서열대로 작은형님을 300 으로 두었습니다(사용자 지침 2026-10-20) */
      { id: "norigae_id_taeseong", name: "김태성 — 제3발톱 작은아우",
        cost: 200, limit: 1,
        give: { id: { who: "kim_taeseong", star: 3, title: "제3발톱 작은아우" } } },
      { id: "norigae_id_siyun",   name: "성시윤 — 제3발톱 작은형님",
        cost: 300, limit: 1,
        give: { id: { who: "seong_siyun", star: 3, title: "제3발톱 작은형님" } } }
    ]
  },
  {
    id:      "gene",                       /* 보관함에 남는 열쇠 — 바꾸지 마십시오 */
    chapter: "공식 설정에 속하지 못하는",   /* data/story.js 의 1장 title 과 같아야 합니다 */
    cur:     "유전자",
    desc:    "섞느라 덜어낸 것. 지하실에 아직 남아 있었다.",
    line:    "순수하지 않은 것일수록, 많이 남는다.",
    banner:  "assets/scene/구C사 지하실.jpg",
    /* 1장은 «맨 마지막 장» 이 아닙니다 — 복각이라 장을 맨 뒤에 붙이지 않았으니까요.
     * now 가 없으면 curEvent() 가 영영 이것을 못 잡습니다(2026-11-14 에 그랬습니다).
     * 8장(v3.0.0)과 함께 내려갑니다 — now 를 걷어 「사원증」 이 서고, 남은 유전자는 1개에 원고료 5로
     * 돌려줍니다(교환소 값 그대로, engine.js eventRefund — 사용자 지침 2026-11-20). */
    refund:  { money: 5 },
    from:    "2026-11-14",                 /* 복각이 나간 날 */
    days:    14,
    /* 원고 «울티마/안킬로라노돈/타나콘다/구C사를 편성하면 추가 획득».
     * bonusTag 로 제 대상을 직접 적습니다 — 안 적으면 «맨 앞 특정 배정» 을 보는데,
     * 그건 배정 차례에 매여 있어 배정을 하나 얹으면 말없이 딴 데로 갑니다. */
    bonusTag: ["울티마", "안킬로라노돈", "타나콘다", "구C사"],
    goods: [
      { id: "gene_box_select", name: "인격 파편 상자 (선택) 10개",
        cost: 30, limit: 30, give: { fragBoxSelect: 10 } },
      { id: "gene_box_random", name: "인격 파편 상자 (무작위) 5개",
        cost: 10, limit: 30, give: { fragBoxRandom: 5 } },
      { id: "gene_cap",        name: "엔케팔린 캡슐 1개",
        cost: 10, limit: 6,  give: { enkCap: 1 } },
      /* 지질망치 — 원고 «지질망치도 이제 이벤트 교환소에서 교환 가능».
       * 열쇠는 **digBrush** 입니다. brush 라고 적었더니 엔진이 모르는 말이라
       * 아이콘도 안 뜨고 사도 안 들어왔습니다(2026-11-14). */
      { id: "gene_brush",      name: "지질망치 5개",
        cost: 10, limit: 3,  give: { digBrush: 5 } },   /* 20 → 3회 (사용자 지침 2026-11-14 — 지질망치를 크게 줄이며) */
      { id: "gene_money",      name: "원고료 5",
        cost: 1,  limit: 0,  give: { money: 5 } },
      /* 인격 둘 — 한 번씩만. 이미 지녔으면 파편으로 돌려받습니다(교환소 규칙 그대로) */
      { id: "gene_id_hanbeom", name: "이한범 — 구C사 연구원",
        cost: 150, limit: 1,
        give: { id: { who: "lee_hanbeom", star: 2, title: "구C사 연구원" } } },
      { id: "gene_id_duhyeon", name: "김두현 — 개화 E.G.O :: 울티마",
        cost: 300, limit: 1,
        give: { id: { who: "kim_duhyeon", star: 3, title: "개화 E.G.O :: 울티마" } } }
    ]
  },
  {
    id:      "idcard",             /* 보관함에 남는 열쇠 — 바꾸지 마십시오 */
    chapter: "후일담",             /* 8장 마지막 부분 8-6 의 title — 위 ⚠ */
    cur:     "사원증",
    desc:    "H사 직원의 사원증. 선발전이 끝나면 주인이 바뀐다.",
    line:    "이름표는 남는다. 주인이 바뀌어도.",
    banner:  "assets/scene/H사 전경.jpg",
    bonusTag: ["B구역", "흑수"],   /* 특정 배정 「B구역의 흑수」 와 같은 대상 */
    refund:  { money: 5 },        /* 물감으로 넘어갈 때 남은 사원증 1개에 원고료 5(사용자 지침 2026-12-10) */
    /* 12월 11일까지(사용자 지침 2026-11-20) — 공개판에 나가는 11-21 부터 21일, 12-12 0시에 닫힙니다.
     * from 은 끝나는 날을 셈하는 데만 씁니다(여는 것은 8장이 맨 마지막 장이 되는 순간). */
    from:    "2026-11-21",
    days:    21,
    goods: [
      { id: "idcard_box_select", name: "인격 파편 상자 (선택) 10개",
        cost: 30, limit: 30, give: { fragBoxSelect: 10 } },
      { id: "idcard_box_random", name: "인격 파편 상자 (무작위) 5개",
        cost: 10, limit: 30, give: { fragBoxRandom: 5 } },
      { id: "idcard_cap",        name: "엔케팔린 캡슐 1개",
        cost: 10, limit: 6,  give: { enkCap: 1 } },
      { id: "idcard_codex",      name: "황금교본 5권",
        cost: 10, limit: 5,  give: { codex: 5 } },
      { id: "idcard_money",      name: "원고료 5",
        cost: 1,  limit: 0,  give: { money: 5 } },
      /* 인격 둘 — 사용자 지침(2026-11-20): 이경원 「흑수 구」 200 · 김태성 「흑수 유」 300 */
      { id: "idcard_id_gyeongwon", name: "이경원 — 흑수 구",
        cost: 200, limit: 1,
        give: { id: { who: "lee_gyeongwon", star: 3, title: "흑수 구" } } },
      { id: "idcard_id_taeseong", name: "김태성 — 흑수 유",
        cost: 300, limit: 1,
        give: { id: { who: "kim_taeseong", star: 3, title: "흑수 유" } } }
    ]
  },

  /* 물감 — 사원증 다음(사용자 지침 2026-12-10). 장에 매이지 않고 start 시각에 섭니다(시간 예약).
   * 12-12 0시부터 9일 — 12-21 0시에 닫힙니다(일요일까지). 특정 배정 「제4발톱 특정 배정」과 같은 대상에 덤.
   * 7일(12-19 0시)이던 것을 2장 복각이 늦어져 일요일(12-20)까지 늘렸습니다(사용자 지침 2026-12-18). */
  {
    id:      "paint",              /* 보관함에 남는 열쇠 — 바꾸지 마십시오 */
    start:   "2026-12-12",
    cur:     "물감",
    desc:    "마르지 않은 물감. 무엇을 칠했는지는 묻지 않는 편이 좋다.",
    line:    "칠해진 것은 지워지지 않는다. 덧칠될 뿐.",
    banner:  "assets/scene/갈림길 낙서가 가득한 회의실.jpg",
    bonusTag: ["제4발톱", "아티스트"],
    refund:  { money: 5 },        /* 털뭉치로 넘어갈 때 남은 물감 1개에 원고료 5(사용자 지침 2026-12-19) */
    days:    9,
    goods: [
      { id: "paint_box_select", name: "인격 파편 상자 (선택) 10개",
        cost: 30, limit: 30, give: { fragBoxSelect: 10 } },
      { id: "paint_box_random", name: "인격 파편 상자 (무작위) 5개",
        cost: 10, limit: 30, give: { fragBoxRandom: 5 } },
      { id: "paint_cap",        name: "엔케팔린 캡슐 1개",
        cost: 10, limit: 6,  give: { enkCap: 1 } },
      { id: "paint_codex",      name: "황금교본 5권",
        cost: 10, limit: 5,  give: { codex: 5 } },
      { id: "paint_money",      name: "원고료 5",
        cost: 1,  limit: 0,  give: { money: 5 } },
      /* 인격 둘 — 사용자 지침(2026-12-10): ★★ 김하주 「공룡의날 P.E.T」 · ★★★ 유아인 「제4발톱 야수파 스튜던트」 */
      { id: "paint_id_haju",    name: "김하주 — 공룡의날 P.E.T",
        cost: 100, limit: 1,
        give: { id: { who: "kim_haju", star: 2, title: "공룡의날 P.E.T" } } },
      { id: "paint_id_ain",     name: "유아인 — 제4발톱 야수파 스튜던트",
        cost: 300, limit: 1,
        give: { id: { who: "yu_ain", star: 3, title: "제4발톱 야수파 스튜던트" } } }
    ]
  },
  /* 털뭉치 — 물감 다음(사용자 지침 2026-12-19: 이름 · ★★ 유아인과 ★★ 튀김소보로를 150씩 · ★★★ 은 걸지 않음).
   * 나머지 다섯 줄은 늘 서던 것 그대로입니다.
   * 12-21 0시(물감이 닫히는 때)부터 7일 — 12-28 0시에 닫힙니다. */
  {
    id:      "fur",                /* 보관함에 남는 열쇠 — 바꾸지 마십시오 */
    chapter: "합류할 수 없는",     /* data/story.js 의 2장 title 과 같아야 합니다 */
    now:     true,                 /* 복각이라 맨 뒤 장이 아닙니다 */
    cur:     "털뭉치",
    desc:    "공룡탈 안쪽에서 빠진 것. 축제가 끝나면 바닥에 잔뜩 굴러다닌다.",
    line:    "축제는 끝나도, 털은 남는다.",
    banner:  "assets/scene/국립과학관 공룡홀.jpg",
    from:    "2026-12-21",
    days:    7,
    bonusTag: ["공룡의날"],
    goods: [
      { id: "fur_box_select", name: "인격 파편 상자 (선택) 10개",
        cost: 30, limit: 30, give: { fragBoxSelect: 10 } },
      { id: "fur_box_random", name: "인격 파편 상자 (무작위) 5개",
        cost: 10, limit: 30, give: { fragBoxRandom: 5 } },
      { id: "fur_cap",        name: "엔케팔린 캡슐 1개",
        cost: 10, limit: 6,  give: { enkCap: 1 } },
      { id: "fur_codex",      name: "황금교본 5권",
        cost: 10, limit: 5,  give: { codex: 5 } },
      { id: "fur_money",      name: "원고료 5",
        cost: 1,  limit: 0,  give: { money: 5 } },
      { id: "fur_id_ain",     name: "유아인 — 공룡의날 부장",
        cost: 150, limit: 1,
        give: { id: { who: "yu_ain", star: 2, title: "공룡의날 부장" } } },
      { id: "fur_gift_soboro", name: "E.G.O 기프트 ★★ 튀김소보로",
        cost: 150, limit: 1,
        give: { gift: "튀김소보로" } }
    ]
  }
];
