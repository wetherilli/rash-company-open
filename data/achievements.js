/* =====================================================================
 *  라슈 컴퍼니 — 업적
 * ---------------------------------------------------------------------
 *  유리창의 [업적] 으로 열립니다.
 *  조건을 채우면 그 자리에서 보상이 들어오고, 보관함에 남습니다.
 *
 *  ■ 적는 법 (영문 코드 없음. name 이 곧 구분입니다)
 *
 *    name    업적 제목
 *    desc    이용자에게 보여 줄 조건 한 줄
 *    reward  보상 이름 (화면에 그대로 적힙니다)
 *
 *    when    조건. 아래 것들을 함께 적으면 모두 맞아야 합니다.
 *      kill        쓰러뜨려야 하는 적 이름. 여러 개면 배열 — 그중 하나만 맞으면 됩니다.
 *                  이름이 그 말을 품고만 있어도 맞는 것으로 봅니다.
 *      clear       거울 던전을 «끝까지 돌았을 때» 만 봅니다. 갈래 이름을 적습니다 —
 *                  "mirror" · "mirrorHard" · "mirrorExtreme" · "railLine1" · "railLine2" 등.
 *                  갈래에 따라서는 «어떻게 끝냈는가» 까지 갈라 볼 수 있습니다 —
 *                  그럴 때는 갈래 열쇠 뒤에 콜론을 붙인 말을 그대로 적습니다
 *                  ("갈래열쇠:무엇"). 그 갈래가 제 자리에서 checkAchievements 를
 *                  그 말로 한 번 더 부릅니다.
 *                  where 처럼 여럿을 배열로 적으면 그중 하나만 맞으면 됩니다 —
 *                  clear: ["mirrorHard", "mirrorExtreme"]
 *                  적을 쓰러뜨리는 것과는 다른 사건이라, kill 과 같이 적지 마십시오.
 *                  "konzentrat" 는 던전이 아니라 «콘첸트라트 연결» 이라는 사건입니다
 *                  (engine.js 의 cloudLinkAchieve).
 *                  전투에서 나오는 사건 둘(2026-10-25, 8장) —
 *                    "allyDown:이름"   쓰러지면 지는 조력자(loseOnDown)가 쓰러져 그 전투를 졌다
 *                    "phaseClean:n"    페이즈를 가진 전투를 넘겼고(승리 · 각본 결말 · 설득 · 마무리 일격),
 *                                      n 페이즈에서 아무도 쓰러지지 않았다. kill · where 와 함께 적어
 *                                      어느 적인지 가릅니다 — { clear: "phaseClean:1", kill: "이창수", where: "story" }
 *      «하드 난이도 이상» 은 ["mirrorHard", "mirrorExtreme", "mirrorDeep"], «익스트림 난이도 이상» 은
 *      ["mirrorExtreme", "mirrorDeep"] 로 적습니다 — 어비스 거울 던전(v2.25.0)도 같은 조건으로 칩니다(사용자 지침 2026-10-30).
 *      where       "story" 본편 · "mirror" 거울 던전(하드·익스트림 포함)
 *                  · "mirrorHard" 하드만 · "mirrorExtreme" 익스트림만
 *                  · "outline" 개요구축 — 거울 던전과 따로 셉니다(사용자 지침 2026-12-07).
 *                    개요구축 안에서는 where 에 "outline" 을 적은 업적만 걸리고, "mirror" 는 개요구축을 치지 않습니다.
 *                    예 — { kill: "김연준", where: "outline" } «개요구축에서 김연준 처치»
 *                  여럿을 배열로 적으면 그중 하나만 맞으면 됩니다 —
 *                  where: ["mirrorHard", "mirrorExtreme"]
 *                  적지 않으면 어디서든.
 *      advisor     그 이름의 보조 교육위원을 세우고 있어야 합니다.
 *      party       그 작성위원이 편성에 있어야 합니다. 여럿이면 배열(모두 필요).
 *      titleHas    편성된 누군가의 인격 이름에 그 말이 들어 있어야 합니다.
 *      synergy     그 이름의 편성 시너지가 지금 발동 중이어야 합니다.
 *      gift        그 이름의 E.G.O 기프트를 장착하고 있어야 합니다(강화한 것도 침).
 *
 *    cat     (적지 않아도 됩니다) 업적 창의 분류 탭 — 편성 · 시너지 · 거울 · 철도 · 기타.
 *            보통은 when 에서 저절로 정해집니다(engine.js achieveCat): synergy → 시너지,
 *            party · titleHas · advisor → 편성, clear 가 railLine… → 철도,
 *            where · clear 가 mirror… → 거울, 그 밖 → 기타. 어색할 때만 cat: "기타" 처럼 덮습니다.
 *
 *    give    보상으로 주는 것
 *      support   지원 작성위원 — "제목|이름"
 *                이미 함께하는 사람이면 인격 선택권 1개로 돌아옵니다(engine.js SUPPORT_DUP, 사용자 지침 2026-11-20).
 *      id        작성위원의 인격 — { who: "열쇠", star: 3, title: "제목" }
 *                (data/characters.js SINNERS 의 열쇠·성급·제목 그대로)
 *                이미 지닌 인격이면 배정에서 겹쳤을 때와 같이 파편으로 돌아옵니다.
 *                data/characters.js 에서 그 인격 줄에 hidden: true 를 적어 두면
 *                «업적으로만 얻는 숨은 인격» 이 됩니다 — 배정·인격 교환에 안 나오고,
 *                얻기 전에는 노트·장착 화면·보관함 어디에도 뜨지 않습니다
 *                (engine.js 의 idHidden 머리말 참고).
 *      gift      E.G.O 기프트 — 이름 그대로. 이미 지녔으면 원고료로 돌아옵니다(우편과 같음)
 *      money     원고료
 *      codex     황금교본
 *      advisor   보조 교육위원 — "제목|이름". ADVISORS 에 hidden: true 로 적어 둔
 *                  «업적으로만 오는» 교육위원도 이 자리로 줍니다(그때부터 도감·
 *                  배정 화면에 보이기 시작합니다 — engine.js 의 advisorHidden).
 *                  이미 함께하는 사람이면 황금교본으로 돌아옵니다.
 *      syncModule  동기화 모듈 개수 — 보관함에서 써서, 작성위원 하나를 골라
 *                  그 사람의 동기화를 두 단계 올립니다 (engine.js 의 SYNC_MODULE)
 *      advisorTicket / giftTicket / idTicket   선택권 개수 — 보관함에서 써서, 아직 못 가진
 *                                   교육위원·기프트·인격 하나를 직접 골라 받습니다
 * ===================================================================== */

/* 개요구축 업적의 보상 — 모두 같습니다(사용자 지침 2026-12-10). event 는 그때 서 있는 이벤트의 재화로 들어옵니다 */
const OL_ACH_GIVE   = { money: 200, event: 100 };
const OL_ACH_REWARD = "원고료 200 · 이벤트 재화 100";

const ACHIEVEMENTS = [
  {
    name: "바다도마뱀의 구출",
    desc: "이형우 보조 교육위원을 세운 채로 융합된 아라온호 추진팀 윤희준을 쓰러뜨린다.",
    reward: "지원 작성위원 ★★ 아라온호 추진팀 윤희준",
    when: { kill: "윤희준", advisor: "이형우" },
    give: { support: "아라온호 추진팀|윤희준" }
  },
  {
    name: "우생회의 거울",
    desc: "김태성을 편성한 채로, 하드 난이도 이상의 거울 던전에서 김준성을 쓰러뜨린다.",
    reward: "지원 작성위원 ★★★ 쥐는 자 김준성",
    when: { kill: "김준성", where: ["mirrorHard", "mirrorExtreme", "mirrorDeep"], party: "kim_taeseong" },
    give: { support: "쥐는 자|김준성" }
  },
  {
    name: "영덕의 밤을 불태우는",
    desc: "영덕의 요리사 시너지가 발동한 채로, 거울 던전에서 뒤틀린 참깨라면을 쓰러뜨린다.",
    reward: "지원 작성위원 ★★ 영덕의 요리사 이유현",
    when: { kill: "참깨라면", where: "mirror", synergy: "영덕의 요리사" },
    give: { support: "영덕의 요리사|이유현" }
  },
  {
    name: "산산이 부서진",
    desc: "익스트림 난이도 이상의 거울 던전을 끝까지 돈다.",
    reward: "지원 작성위원 ★★★ L사 비포팀 정윤하",
    when: { clear: ["mirrorExtreme", "mirrorDeep"] },
    give: { support: "L사 비포팀|정윤하" }
  },
  {
    name: "번개는 이제 그만!",
    desc: "하드 난이도 이상의 거울 던전에서 머리 없는 드래곤 케빈을 쓰러뜨린다.",
    reward: "지원 작성위원 ★★★ 모나크 버틀러 오은성",
    when: { kill: "케빈", where: ["mirrorHard", "mirrorExtreme", "mirrorDeep"] },
    give: { support: "모나크 버틀러|오은성" }
  },
  {
    name: "큰 망치의 길",
    desc: "「망치」가 든 인격을 편성한 채로, 거울 던전에서 우생회 큰망치 심승휘를 쓰러뜨린다.",
    reward: "지원 작성위원 ★★★ 우생회 큰망치 심승휘",
    when: { kill: "심승휘", where: "mirror", titleHas: "망치" },
    give: { support: "우생회 큰망치|심승휘" }
  },
  {
    name: "괴물들의 밤",
    desc: "I사 시너지가 발동한 채로, 하드 난이도 이상의 거울 던전에서 데스리퍼를 쓰러뜨린다.",
    reward: "지원 작성위원 ★★ I사 선봉3팀 이유건",
    /* synergy 는 시너지의 «이름» 으로 찾습니다. I사 태그의 이름은 「우주정복의 의지」입니다. */
    when: { kill: "데스리퍼", where: ["mirrorHard", "mirrorExtreme", "mirrorDeep"], synergy: "우주정복의 의지" },
    give: { support: "I사 선봉3팀|이유건" }
  },
  {
    /* 종점에서 무엇을 만나는지는 적지 않습니다 — 직접 닿아야 압니다.
     * clear 는 «끝까지 돌았을 때» 만 봅니다 (kill 과 같이 적지 마십시오). */
    name: "익숙한 전화벨",
    desc: "거울굴절철도 1호선을 끝까지 돈다.",
    reward: "지원 작성위원 ★★★ 이집티쿠스 모니터",
    when: { clear: "railLine1" },
    give: { support: "이집티쿠스|모니터" }
  },
  {
    /* 1호선과 마찬가지로 종착역에 무엇이 서 있는지는 적지 않습니다 — 닿아야 압니다.
     * 순환을 몇 바퀴 돌든, 종착역을 넘겨야만 clear 가 섭니다 (mirrorClear 참고). */
    name: "가상생물학의 정수",
    desc: "거울굴절철도 2호선을 종착역까지 끝낸다.",
    reward: "지원 작성위원 ★★★ 남부협회 수산시장 낚시꾼 표성우",
    when: { clear: "railLine2" },
    give: { support: "남부협회 수산시장 낚시꾼|표성우" }
  },
  {
    name: "망해버린 시리즈",
    desc: "가면라이더 시너지가 발동한 채로, 하드 난이도 이상의 거울 던전에서 타나콘다를 쓰러뜨린다.",
    reward: "지원 작성위원 ★★ G사 촬영전문가 박준정",
    /* synergy 는 시너지의 «이름» 으로 찾습니다 — data/characters.js SYNERGIES 의 "가면라이더 연계기" */
    when: { kill: "타나콘다", where: ["mirrorHard", "mirrorExtreme", "mirrorDeep"], synergy: "가면라이더 연계기" },
    give: { support: "G사 촬영전문가|박준정" }
  },
  {
    name: "실험은 계속된다",
    desc: "하드 난이도 이상의 거울 던전에서 김연준을 쓰러뜨린다.",
    reward: "지원 작성위원 ★★★ 개화 E.G.O :: 스테고우로스 하축론",
    when: { kill: "김연준", where: ["mirrorHard", "mirrorExtreme", "mirrorDeep"] },
    give: { support: "개화 E.G.O :: 스테고우로스|하축론" }
  },
  {
    name: "아픈 사람은 보건실로",
    desc: "하드 난이도 이상의 거울 던전에서 신해수랜드 보건선생님 박상원을 쓰러뜨린다.",
    reward: "지원 작성위원 ★★★ 신해수랜드 보건선생님 박상원",
    when: { kill: "박상원", where: ["mirrorHard", "mirrorExtreme", "mirrorDeep"] },
    give: { support: "신해수랜드 보건선생님|박상원" }
  },
  {
    /* G안이 noMirror 였을 때는 이 업적이 절대 달성 불가능했습니다 —
     * 사용자 지침(2026-09-01)으로 noMirror 를 떼며 풀렸습니다(위 FOES 의
     * shinhaesuland_gan 주석 참고). G안은 mirrorExtreme 의 무작위 보스
     * 자리에 뽑힐 수 있으므로, 「퍼레이드의 열기」를 켠 채로 익스트림을
     * 돌다 만나면 채워집니다 — 다만 뽑기 운이 필요합니다.
     *
     * 자리는 원래 거울굴절철도였는데 사용자 지침(2026-09-06)으로
     * 익스트림 거울 던전으로 옮겼습니다. 보상도 지원 작성위원 신해수에서
     * «숨은 인격» 이소정으로 갈았습니다(위 SINNERS.lee_sojeong 참고) —
     * 신해수는 아래 「교장실에서는 정숙」이 대신 맡습니다. */
    name: "퍼레이드를 끝내러 왔다",
    desc: "「퍼레이드의 열기」(신해수랜드 시너지)가 발동한 채로, 익스트림 난이도 이상의 거울 던전에서 신해수랜드의 여왕 G안을 쓰러뜨린다.",
    reward: "★★★ P사 익룡무리 타격대 이소정",
    when: { kill: "G안", where: ["mirrorExtreme", "mirrorDeep"], synergy: "퍼레이드의 열기" },
    give: { id: { who: "lee_sojeong", star: 3, title: "P사 익룡무리 타격대" } }
  },
  {
    /* 사용자 지침(2026-09-06) — 신해수(지원 작성위원)의 새 자리입니다.
     * 본편 7장 교장실에서 「이런 일을 벌인 너를 용서할 수 없다」를 고르면
     * 붙는 선택지 보스(FOES.shinhaesu_principal, 위)를 이겨야 열립니다.
     * 「그래, 불필요한 싸움은 하지 말자」쪽으로 지나가면 안 열립니다 —
     * 그 갈림길에만 달린 보상입니다.
     *
     * kill 은 이름을 «품고만 있어도» 맞는 것으로 보므로(engine.js
     * achieveMatches 참고), "신해수"라고만 적으면 「신해수랜드…」가 든
     * 김희재·박상원·G안까지 전부 걸립니다. 그래서 이 개체에만 있는
     * 「교장 신해수」로 적었습니다. where:"story" 도 함께 달아 두었지만,
     * shinhaesu_principal 은 noMirror:true 라 어차피 본편에만 섭니다. */
    name: "교장실에서는 정숙",
    desc: "본편에서 신해수랜드의 교장 신해수를 쓰러뜨린다.",
    reward: "지원 작성위원 ★★★ 신해수랜드 교장선생님 신해수",
    when: { kill: "교장 신해수", where: "story" },
    give: { support: "신해수랜드 교장선생님|신해수" }
  },
  {
    name: "기차 여행의 목적지",
    desc: "거울굴절철도 3호선을 종착역까지 끝낸다.",
    reward: "지원 작성위원 ★★★ C사 미군 특수부대 이재호",
    when: { clear: "railLine3" },
    give: { support: "C사 미군 특수부대|이재호" }
  },
  {
    name: "메뚜기의 재앙",
    desc: "거울굴절철도 3호선을 급행으로(×4.0 이상) 끝낸다.",
    reward: "보조 교육위원 ★★★ 아라온호 찬탈자 이형우",
    when: { clear: "railLine3:k40" },
    give: { advisor: "아라온호 찬탈자|이형우" }
  },
  {
    name: "눈먼 공포",
    desc: "거울굴절철도 3호선을 무정차로(×6.0) 끝낸다.",
    reward: "보조 교육위원 선택권 1개",
    when: { clear: "railLine3:k60" },
    give: { advisorTicket: 1 }
  },
  {
    /* 사용자 지침(2026-09-19). 싸움이 아니라 «연결» 이라는 사건이라 clear 자리에
     * "konzentrat" 를 적습니다 — engine.js 의 cloudLinkAchieve 가 그 말로
     * checkAchievements 를 부릅니다. 구름을 확인한 뒤에만 부르니(구름 것을 끌어와
     * 합칠 때 선택권이 사라지지 않게), 이미 연결해 둔 판도 다음에 켤 때 받습니다. */
    name: "더 넓은 세상으로",
    desc: "라슈 컴퍼니 계정을 콘첸트라트와 연동한다.",
    reward: "E.G.O 기프트 선택권 1개",
    when: { clear: "konzentrat" },
    give: { giftTicket: 1 }
  },
  {
    name: "꺾여버린 날개",
    desc: "하드 난이도 이상의 거울 던전에서 로단을 쓰러뜨린다.",
    reward: "지원 작성위원 ★★★ N사 E.G.O :: 불꽃날개 윤지호",
    when: { kill: "로단", where: ["mirrorHard", "mirrorExtreme", "mirrorDeep"] },
    give: { support: "N사 E.G.O :: 불꽃날개|윤지호" }
  },
  {
    name: "도시의 별까지",
    desc: "제1발톱 대행자 김하주를 편성한 채로, 하드 난이도 이상의 거울 던전을 완주한다.",
    reward: "지원 작성위원 ★★★ 제1발톱 수행자 장원준",
    when: { clear: ["mirrorHard", "mirrorExtreme", "mirrorDeep"], party: "kim_haju", titleHas: "제1발톱" },
    give: { support: "제1발톱 수행자|장원준" }
  },
  /* ── 숨은 업적 (사용자 지침 2026-09-23) ────────────────────────
   *  7.5장 본편의 로단은 «버티기만 하면» 넘어가는 전투이고, 화면에도
   *  「쓰러뜨릴 수 없다」고만 적힙니다. 그런데도 21턴을 기다리지 않고
   *  20%까지 눌러 물러나게 만든 사람에게만 주는 몫입니다.
   *  kill 로는 못 잡습니다 — 쓰러뜨린 것이 아니라 물러나게 만든 것이라
   *  victory() 가 아니라 scriptedEnd() 를 지나갑니다. 그래서 그 전투
   *  장면의 scriptedAchieve 가 실어 보내는 말을 clear 로 받습니다
   *  (engine.js 의 scriptedEnd · achieveMatches 참고).
   *
   *  where 는 적지 않아도 됩니다 — 이 말은 그 전투 장면 하나만 보냅니다.
   *  거울 던전의 로단은 scriptedAchieve 가 없는 평범한 전투라, 거기서
   *  쓰러뜨려도 이 업적은 걸리지 않습니다(그쪽은 「꺾여버린 날개」 몫).
   *
   *  보상은 «숨은 인격» 입니다 (사용자 지침 2026-09-23) — 이한범의
   *  ★★★ 3.4성급 「L사 E.G.O :: 로단」. 위 SINNERS 쪽에 hidden: true 로
   *  적어 두었으므로, 이 업적을 따기 전에는 노트에도 장착 화면에도
   *  그런 인격이 있다는 낌새조차 없습니다. */
  {
    name: "눌러버린 날개",
    desc: "7.5장에서, 버티는 대신 로단을 끝까지 밀어붙여 물러나게 만든다.",
    reward: "인격 ★★★ L사 E.G.O :: 로단 (이한범)",
    when: { clear: "rodan_pressed" },
    give: { id: { who: "lee_hanbeom", star: 3, title: "L사 E.G.O :: 로단" } }
  },
  {
    name: "어둠 속의 눈동자",
    desc: "익스트림 난이도 이상의 거울 던전에서 기가노토사우루스를 쓰러뜨린다.",
    reward: "지원 작성위원 ★★★ 흑수 구 필두 짹G",
    when: { kill: "기가노토사우루스", where: ["mirrorExtreme", "mirrorDeep"] },
    give: { support: "흑수 구 필두|짹G" }
  },
  {
    name: "돔배기 회먹기",
    desc: "김두현과 이한범을 편성한 채로, 익스트림 난이도 이상의 거울 던전에서 제3발톱 큰형님 이서진을 쓰러뜨린다.",
    reward: "지원 작성위원 ★★★ 제2발톱 솔다토 김승채",
    when: { kill: "제3발톱 큰형님 이서진", where: ["mirrorExtreme", "mirrorDeep"], party: ["kim_duhyeon", "lee_hanbeom"] },
    give: { support: "제2발톱 솔다토|김승채" }
  },
  {
    /* 1·2·3호선과 같게 — 종점에 무엇이 서 있는지는 적지 않습니다. */
    name: "편도 승차권",
    desc: "거울굴절철도 4호선을 종점까지 끝낸다.",
    /* 김강민은 「공룡의날 순회공연」 으로 옮겼습니다(사용자 지침 2026-11-20). 이미 받은 분은 그대로입니다. */
    reward: "인격 ★★★ 태백층군 발굴캠프 (이한범)",
    when: { clear: "railLine4" },
    give: { id: { who: "lee_hanbeom", star: 3, title: "태백층군 발굴캠프" } }
  },
  {
    /* 사용자 지침(2026-11-20) — 「공룡의 날」 시너지(공룡의날 인격 2명)를 켠 채 어비스 거울 던전을 끝까지 */
    name: "공룡의날 순회공연",
    desc: "「공룡의 날」 시너지가 발동한 채로 어비스 거울 던전을 끝까지 마친다.",
    reward: "지원 작성위원 ★★★ 공룡의날 래퍼 김강민",   /* 이미 함께하면 인격 선택권 — 모든 지원 작성위원 공통(SUPPORT_DUP)이라 따로 적지 않음 */
    when: { clear: "mirrorDeep", synergy: "공룡의 날" },
    /* 「편도 승차권」 으로 이미 받은 분께는 인격 선택권 — 지원 작성위원 중복은 늘 그렇습니다(SUPPORT_DUP) */
    give: { support: "공룡의날 래퍼|김강민" }
  },
  {
    name: "정시 운행",
    desc: "거울굴절철도 4호선을 100턴 안에 끝낸다.",
    reward: "동기화 모듈 1개",
    when: { clear: "railLine4:t100" },
    give: { syncModule: 1 }
  },
  {
    /* 「아무도」 보다 한 칸 아래 — 사용자 지침 2026-10-21 */
    name: "빈자리는 셋까지",
    desc: "거울굴절철도 4호선을 내린 사람 셋 이하로 끝낸다.",
    reward: "보조 교육위원 ★★★ 태백층군 발굴팀원 이승찬",
    when: { clear: "railLine4:few3" },
    give: { advisor: "태백층군 발굴팀원|이승찬" }
  },
  {
    /* 턴수 둘에 더해, 이 갈래의 성격인 «사람» 도 한 자리 셉니다
     * (2026-10-19 에 Claude 가 제안하고 사용자가 확정). */
    name: "한 사람도 내리지 않았다",
    desc: "거울굴절철도 4호선을 아무도 쓰러지지 않고 끝낸다.",
    reward: "보조 교육위원 선택권 1개",
    when: { clear: "railLine4:nofall" },
    give: { advisorTicket: 1 }
  },
  {
    name: "바닥에 닿는 소리",
    desc: "어비스 거울 던전을 다섯 층까지 끝까지 내려간다.",
    reward: "보조 교육위원 선택권 1개 · E.G.O 기프트 선택권 1개",
    when: { clear: "mirrorDeep" },
    give: { advisorTicket: 1, giftTicket: 1 }
  },
  {
    /* 어비스 안에서 넘긴 거울굴절철도 팩을 판을 넘어 셉니다(S.mirrorDone 「mirrorDeep:rail:팩id」).
     * 한 판에 철도 팩은 많아야 셋(3층 · 4층 · 5층)이라 적어도 두 판입니다.
     * engine.js SCENE_EXT.deepPackDone 이 넷째에 checkAchievements(null, "mirrorDeep:rails4") 를 부릅니다. */
    name: "거울에 비친 철도",
    desc: "어비스 거울 던전에서 서로 다른 거울굴절철도 테마팩을 네 가지 이상 넘는다.",
    reward: "E.G.O 기프트 ★★★ 깨끗한 비늘 브러쉬",
    when: { clear: "mirrorDeep:rails4" },
    give: { gift: "깨끗한 비늘 브러쉬" }
  },
  {
    /* 화석 탐사(v2.26.0) — 생물군 세트 완성 보상(화석 기프트)을 다섯 가지 받으면.
     * 이름은 캄브리아기 대폭발에서(사용자 지침 2026-11-05). 기프트를 «지닌» 수가 아니라
     * 받은 현장 수(S.dig.paid)로 셉니다 — 합성 재료로 쓰고 나서도 모은 것은 모은 것이라서.
     * engine.js 의 digAchieveCheck 가 다섯째에 checkAchievements(null, "dig:gifts5") 를 부릅니다. */
    name: "라거슈타트 대폭발!",
    desc: "화석 탐사에서 생물군 세트 완성 보상을 다섯 가지 모은다.",
    reward: "동기화 모듈 1개",
    when: { clear: "dig:gifts5" },
    give: { syncModule: 1 }
  },
  {
    name: "유리의 복수",
    desc: "거울 던전에서 꿰뚫는 혀를 쓰러뜨린다.",
    reward: "인격 ★★ 구C사 연구원 이경원",
    when: { kill: "꿰뚫는 혀", where: ["mirror", "mirrorHard", "mirrorExtreme", "mirrorDeep"] },
    give: { id: { who: "lee_gyeongwon", star: 2, title: "구C사 연구원" } }
  },
  {
    name: "포장지 덜 뜯었는데?",
    desc: "「섞인 것」 시너지를 발동한 채로 익스트림 난이도 이상의 거울 던전에서 구C사 이사 원대한을 쓰러뜨린다.",
    reward: "지원 작성위원 ★★★ 구C사 E.G.O :: 꿰뚫린 혀 원대한",
    /* synergy 는 시너지의 «이름» — data/characters.js SYNERGIES 의 "섞인 것" (사용자 지침 2026-11-14) */
    when: { kill: "구C사 이사 원대한", where: ["mirrorExtreme", "mirrorDeep"], synergy: "섞인 것" },
    give: { support: "구C사 E.G.O :: 꿰뚫린 혀|원대한" }
  },
  {
    name: "이른 이별",
    desc: "아멜리아가 쓰러져 전투에서 진다.",
    reward: "E.G.O 기프트 ★★ 잃어버린 돋보기",
    when: { clear: "allyDown:아멜리아" },
    give: { gift: "잃어버린 돋보기" }
  },
  {
    name: "총알값 아까운 놈들",
    desc: "이야기에서 이창수를 상대로, 1페이즈에 아무도 쓰러지지 않고 넘어선다.",
    reward: "E.G.O 기프트 ★★ 식지 않은 총열",
    when: { clear: "phaseClean:1", kill: "이창수", where: "story" },
    give: { gift: "식지 않은 총열" }
  },
  {
    name: "초절정맹호",
    desc: "익스트림 난이도 이상의 거울 던전에서 제2발톱 카포IIII 이창수를 쓰러뜨린다.",
    reward: "지원 작성위원 ★★★ 제1발톱 전령 김태민",
    when: { kill: "이창수", where: ["mirrorExtreme", "mirrorDeep"] },
    give: { support: "제1발톱 전령|김태민" }
  },
  /* 사용자 지침(2026-12-20) — 이름 · 조건 · 보상 모두. 뒤틀린 바이퍼는 테마팩 「축제를 망치는 자」 의 둘째 자리. */
  {
    name: "우승은 나야",
    desc: "「이한범의 지질망치」를 장착한 채로, 익스트림 난이도 이상의 거울 던전에서 뒤틀린 바이퍼를 쓰러뜨린다.",
    reward: "지원 작성위원 ★★ 공룡의날 대리 조윤슬",
    when: { kill: "뒤틀린 바이퍼", where: ["mirrorExtreme", "mirrorDeep"], gift: "이한범의 지질망치" },
    give: { support: "공룡의날 대리|조윤슬" }
  },
  /* 사용자 지침(2026-11-20) — 어비스 거울 던전에서 «B구역» 시너지를 켠 채 지와 처치, 보상 E.G.O 기프트 선택권.
   * «B구역» 이 든 시너지는 「흑수들의 왕」(tag 흑수 · B구역) 하나라 그것으로 겁니다. 지와는 어비스 4층 팩 「죽음의 문답」 의 큰보스.
   * 이름도 사용자 지침. */
  {
    name: "뭘 물어보겠다고?",
    desc: "어비스 거울 던전에서 「흑수들의 왕」 시너지가 발동한 채 옥룡 지와를 쓰러뜨린다.",
    reward: "E.G.O 기프트 선택권 1개",
    when: { kill: "지와", where: "mirrorDeep", synergy: "흑수들의 왕" },
    give: { giftTicket: 1 }
  },
  /* 사용자 지침(2026-11-28) — 어비스 영원 15층. 이름도 사용자 지침.
   * «닿는다» 는 처음 닿은 층 원고료와 같은 결로 «그 층을 넘겼을 때» 입니다.
   * engine.js SCENE_EXT.deepPackDone 이 15층 이상을 넘기면 checkAchievements(null, "mirrorDeep:floor15") 를 부릅니다. */
  {
    name: "빛이 들지 않는 곳",
    desc: "어비스 거울 던전을 15층까지 내려간다.",
    reward: "지원 작성위원 ★★★ B구역 등업게시판 이종희",
    when: { clear: "mirrorDeep:floor15" },
    give: { support: "B구역 등업게시판|이종희" }
  },
  /* 사용자 지침(2026-11-29) — 영원 모드 주간 랭킹 1~3위. 이름 · 보상도 사용자 지침.
   * 순위는 주가 지나야 정해지므로, 새 주에 처음 켤 때 지난주 순위를 보는 engine.js rankPrizeCheck 가
   * 3위 안이면 checkAchievements(null, "rankTop3") 를 부릅니다 — 주간 상품과 같은 자리입니다. */
  {
    name: "내가 최고야",
    desc: "영원 모드 주간 랭킹에서 순위권(1~3위)에 든다.",
    reward: "E.G.O 기프트 선택권 1개",
    when: { clear: "rankTop3" },
    give: { giftTicket: 1 }
  },

  /* ── 개요구축 업적 (사용자 지침 2026-12-10) ──────────────────────────
   *  [업적 - 개요구축] 창에 따로 섭니다 — 위 업적 창 · 달성도와 섞이지 않습니다
   *  (where 에 "outline" 을 적은 업적은 모두 그쪽으로 — engine.js achieveIsOutline).
   *  clear: "outline:clear" — 개요구축 제5도상까지 완주한 순간(outlineEnd). 그때의 편성으로 봅니다.
   *  synergy 를 배열로 적으면 그중 하나만 발동해도 됩니다.
   *  noDown: true   — 이번 판에 한 번도 쓰러진 사람이 없어야 합니다(OUTLINE.downs — 이 판 이전에 시작한 판은 치지 않음).
   *  turnsMax: n    — 완주까지 n 턴 이내.
   *  noReroll: true — 이번 판에 보상 [다시 뽑기](나침반)를 한 번도 쓰지 않았어야 합니다(OUTLINE.rerolls). */
  {
    name: "섞인 채로",
    desc: "「섞인 것」 시너지를 발동한 상태로 제5도상 클리어",
    reward: OL_ACH_REWARD,
    when: Object.assign({ where: "outline", clear: "outline:clear", synergy: "섞인 것" }),
    give: OL_ACH_GIVE
  },
  {
    name: "축제의 날",
    desc: "「공룡의 날」 시너지를 발동한 상태로 제5도상 클리어",
    reward: OL_ACH_REWARD,
    when: Object.assign({ where: "outline", clear: "outline:clear", synergy: "공룡의 날" }),
    give: OL_ACH_GIVE
  },
  {
    name: "숨겨진 길",
    desc: "「우생회」 또는 「제1발톱」 시너지를 발동한 상태로 제5도상 클리어",
    reward: OL_ACH_REWARD,
    when: Object.assign({ where: "outline", clear: "outline:clear", synergy: ["우생회","제1발톱"] }),
    give: OL_ACH_GIVE
  },
  {
    name: "다시 극지로",
    desc: "「아라온호」 시너지를 발동한 상태로 제5도상 클리어",
    reward: OL_ACH_REWARD,
    when: Object.assign({ where: "outline", clear: "outline:clear", synergy: "아라온호" }),
    give: OL_ACH_GIVE
  },
  {
    name: "신해수남고의 추억",
    desc: "신해수랜드 시너지(「퍼레이드의 열기」)를 발동한 상태로 제5도상 클리어",
    reward: OL_ACH_REWARD,
    when: Object.assign({ where: "outline", clear: "outline:clear", synergy: "퍼레이드의 열기" }),
    give: OL_ACH_GIVE
  },
  {
    name: "저택의 기억",
    desc: "「모나크」 시너지를 발동한 상태로 제5도상 클리어",
    reward: OL_ACH_REWARD,
    when: Object.assign({ where: "outline", clear: "outline:clear", synergy: "모나크" }),
    give: OL_ACH_GIVE
  },
  {
    name: "폐장시간이랍니다",
    desc: "「제4발톱」 시너지를 발동한 상태로 제5도상 클리어",
    reward: OL_ACH_REWARD,
    when: Object.assign({ where: "outline", clear: "outline:clear", synergy: "제4발톱" }),
    give: OL_ACH_GIVE
  },
  {
    name: "고작 이정도로?",
    desc: "누구도 쓰러지지 않고 제5도상 클리어",
    reward: OL_ACH_REWARD,
    when: Object.assign({ where: "outline", clear: "outline:clear" }, { noDown: true }),
    give: OL_ACH_GIVE,
    cat: "기타"
  },
  {
    name: "쾌속주행",
    desc: "100턴 이내에 마감전야 클리어",
    reward: OL_ACH_REWARD,
    when: Object.assign({ where: "outline", clear: "outline:clear" }, { turnsMax: 100 }),
    give: OL_ACH_GIVE,
    cat: "기타"
  },
  {
    name: "주는대로",
    desc: "보상을 새로고친 적 없이 제5도상 클리어",
    reward: OL_ACH_REWARD,
    when: Object.assign({ where: "outline", clear: "outline:clear" }, { noReroll: true }),
    give: OL_ACH_GIVE,
    cat: "기타"
  },
  {
    /* 원고 끝 «추가 업적». 사진 평가가 완벽함이면 SCENE_EXT.photoReview 가 checkAchievements(null, "ch2PhotoPerfect") 를 부릅니다 */
    name: "완벽한 포트폴리오",
    desc: "2장에서 사진 목록에 완벽함 평가를 받는다.",
    reward: "E.G.O 기프트 ★★★ 룡MBTI 주민증",
    when: { clear: "ch2PhotoPerfect" },
    give: { gift: "룡MBTI 주민증" }
  },
];
