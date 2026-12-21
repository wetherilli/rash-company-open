/* =====================================================================
 *  라슈 컴퍼니 — 스토리 (0장 ~ 4장)
 * ---------------------------------------------------------------------
 *  ■ 장면 서식
 *    { t:"n",      text:"..." }                    나레이션
 *    { t:"d",      who:"kim_duhyeon", text:"..." } 대사 (who = SINNERS 키 또는 그냥 이름)
 *    { t:"place",  img:"...", name:"..." }         장소 전환 (그림 + 지명)
 *    { t:"recall", name:"회상 제목", scenes:[...] } 회상 (화면 색이 바뀝니다)
 *    { t:"battle", foe:"foe_id", lose:"story" }    전투. lose:"story" 면 져도 진행됨
 *    { t:"gain",   who:"...", star:3, title:"..." } 인격 지급
 *    { t:"party",  text:"..." }                    편성 화면 열기
 *    { t:"TODO",   note:"..." }                    아직 안 쓴 부분 — 게임에서 회색으로 표시
 *
 *  ■ 장에 붙는 소개
 *    summary  한 줄. 그 장이 어떤 장인지 짧게.
 *    pitch    세 줄. 운전석의 「다음으로 추천」에 선 이야기 칸에만 붙습니다.
 *             «들어가 볼 마음이 들게» 하는 자리라, 이야기의 반전은 적지 않고
 *             누가 어디로 가서 무엇을 하려는지 — 들머리까지만 적습니다.
 *             안 적으면 summary 한 줄이 대신 섭니다.
 *    skip     true 면 «그 장을 마친 사람에게» [스토리 넘기기] 손잡이가 섭니다
 *             (사용자 지침 2026-11-17 — engine.js 의 storySkipTo 머리말에 어디로
 *             보내는지 적혀 있습니다). 아직 안 나간 장(wip/)에는 적지 않습니다 —
 *             옮겨 붙일 때 멈추는 자리를 눈으로 보고 그때 적습니다(wip/README.md).
 *    glassNote 한 줄. 유리창(메인 화면)에 그 장의 배경이 걸렸을 때 뜨는 나레이션입니다
 *             (사용자 지침 2026-09-12). 배경 낱장마다가 아니라 «장 한 묶음에 한 줄» 입니다 —
 *             [설정] 의 유리창 배경 묶음과 같은 단위입니다. 안 적으면 그 줄만 비고
 *             교육위원 한마디는 그대로 뜹니다. 거울 갈래 쪽 줄은 engine.js 의
 *             MIRROR_RULE·MIRROR_HARD·… 에 같은 이름으로 적혀 있습니다.
 *
 *  ■ 채워 넣는 법
 *    { t:"TODO" } 를 지우고 그 자리에 { t:"d", ... } 를 넣으면 바로 반영됩니다.
 *    원작 문서에 대사가 없던 자리에만 넣어 두었습니다.
 *
 *  ■ 어느 장면에나 붙일 수 있는 것
 *
 *    shake: true      그 줄에서 화면이 흔들립니다. "hard" 면 크게.
 *
 *    alt: [ ... ]     조건이 맞으면 «그 줄을 대신합니다». 먼저 맞는 하나만.
 *    extra: [ ... ]   조건이 맞으면 «그 줄 뒤에 덧붙습니다». 맞는 것이 여럿이면 차례로.
 *
 *      { t:"d", who:"seong_siyun", text:"…그만해.",
 *        alt: [ { when: { equip: { who:"seong_siyun", titleHas:"아라온호 선장" } },
 *                 text: "아니, 모든 것은 내 덕이다." } ] }
 *
 *      { t:"d", who:"park_suo", text:"I사...?",
 *        extra: [ { when: { titleHas:"I사" }, text: "역시 그랬군요." } ] }
 *
 *    when 에 적을 수 있는 것
 *      titleHas  편성한 누군가의 인격 이름에 그 말이 들어 있으면 맞습니다.
 *                → «그 사람» 이 말합니다 (who 를 따로 안 적었을 때)
 *      equip     { who:"열쇠", titleHas:"말" } — 그 사람이 그 인격을 껴야 합니다
 *      party     그 사람이 편성에 있어야 합니다. 여럿이면 배열(모두 필요)
 *      advisor   그 이름의 보조 교육위원을 세워야 합니다
 *      synergy   그 이름의 편성 시너지가 발동 중이어야 합니다
 *      flag      S.flags 에 그 표가 서 있어야 합니다
 *
 *    여럿을 함께 적으면 모두 맞아야 합니다.
 *    who 를 적으면 그 사람이 말하고, 안 적으면 걸린 사람 → 원래 화자 순으로 찾습니다.
 * ===================================================================== */

/* ── 설정 ─────────────────────────────────────────────────────
 *  시작할 때 지급할 2성 인격 (한 줄만 바꾸면 됩니다)
 */
const STARTER_ID = { who: "lee_hanbeom", star: 2, title: "L사 비포팀" };

/* 뽑기 재화 이름 — 마음에 안 드시면 여기만 고치세요 */
const CURRENCY = "원고료";

/* ── 이야기 특전 (8장~) ───────────────────────────────────────
 *  장 안에서 얻어 그 장(묶음이면 그 부분) 동안만 듣는 특전입니다.
 *  열쇠 하나에 { name, desc, effect } — effect 는 테마팩 특전과 같은 칸을 씁니다
 *  (engine.js 의 packPerks · storyPerks 머리말). 아이콘은 assets/icon/<name>.png.
 *  장면에서는 { t:"perk", id:"열쇠" } · { t:"perk", ids:[…] } 로 줍니다.
 *
 *  준비 중인 장의 특전은 wip/<장>/package.js 에 「@wip into: data/story.js · STORY_PERKS」 로.
 */
const STORY_PERKS = {
  ch8_ice: {
    name: "만년한철",
    desc: "공격력 +10%, 치명타 배율 +100%.",
    effect: { all: { atk: 0.10 }, critMult: 1.0 }
  },
  ch8_badge: {
    name: "부매니저 징표",
    desc: "보스를 상대할 때 공격력 +30%. 지원 작성위원은 +50%.",
    effect: { bossAtk: 0.30, bossAtkSupport: 0.50 }
  },
  ch8_ballot: {
    name: "잊혀진 투표용지",
    desc: "상대하는 보스의 방어력 −50%. 체포를 쓰면 방어력을 0으로 한다.",
    effect: { bossDefCut: 0.5, arrestZero: true }
  }
};

/* ── 적 ───────────────────────────────────────────────────────
 *  적(FOES)은 data/foes.js 로 따로 나갔습니다. 이야기 쪽에서는
 *  { t:"battle", foe:"열쇠" } 처럼 열쇠 글자로만 부릅니다.
 */

/* ── 장 ───────────────────────────────────────────────────────
 *  title    이야기 제목 — 「공식 설정에 속하지 못하는」 처럼. 장의 주인공(작성위원) 이름을 적지 않습니다
 *           (사용자 지침 2026-11-09 — 예전 본편은 title 이 «김두현», 제목이 subtitle 에 있었습니다).
 *           주인공은 lead 에 열쇠로 적습니다.
 *  subtitle 한 줄 소개(있으면) — 제목 밑에 붙는 말. 이야기 제목을 여기 적지 않습니다.
 *           지금 이것을 쓰는 장은 하나도 없습니다(사용자 지침 2026-11-20 — 8-1 · 8-2 에만 붙어 있어
 *           여섯 칸 중 둘만 한 줄이 길었습니다). 엔진 쪽 자리는 그대로이니 적으면 그대로 섭니다.
 *  partNote 장 묶음에만 — 부분 고르기 창 맨 위의 안내 상자(engine.js partNoteHTML). 글 줄을 배열로 적습니다.
 *           「누가 반드시 편성되어야 하는가」 처럼 장 전체에 걸리는 말을 여기 한 번만 적고,
 *           부분마다 되풀이하지 않습니다 — 되풀이하면 그 줄이 빠진 부분이 곧 스포일러가 됩니다.
 *  require  그 장에 반드시 편성되어야 하는 사람 — 전투가 있는 부분에만 적습니다(chapterNeeds).
 *  data/event.js 의 chapter 는 이 title 과 같아야 합니다(curEvent). */
const CHAPTERS = [

/* ═══════════════ 0장 ═══════════════════════════════════════ */
{
  id: "ch0", no: "0장", title: "돌아갈 수 없는", lead: "manager", skip: true,
  img: "assets/scene/메카고질라 내부.jpg",
  glassNote: "K사 앞은 언제든 한적하다. 카페에 들러볼까?",
  summary: "관리자가 되다.",
  pitch: ["K사 입사를 꿈꾸던 사원 왕지성.", "길잡이 베르렐리우스가 그를 메카고질라에 태운다.", "신생 L사의 관리자가 되는 날."],
  scenes: [
    { t: "place", img: "assets/scene/K사 앞.jpg", name: "K사 앞" },
    { t: "n", text: "왕지성은 K사 입사를 꿈꾸던 사원이었다." },
    { t: "d", who: "manager", text: "꼭 공부를 열심히 해서 K사의 수석 연구원이 되어야지!" },

    { t: "n", text: "어느 날, 길잡이 베르렐리우스가 그를 메카고질라에 태우고 신생 L사를 이끌도록 한다." },
    { t: "d", who: "guide", text: "이런 곳에서 시간을 버리고 있었나, 일단 타도록, 네가 할일이 아주 많아." },

    { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 내부" },
    { t: "n", text: "글을 매번 망쳐도 다시 세워놓는 신비한 능력. 노란테는 그것을 전투에 쓰기로 한다." },
    { t: "d", who: "manager", text: "이 힘으로, 작성위원들을 정상화하는 거야.", note: "능력을 자각하는 순간 — 노란테의 독백" },

    /* 튜토리얼 */
    { t: "party", text: "작성위원 셋을 골라 편성하십시오." },
    { t: "battle", foe: "csa_fraud", tutorial: true },

    { t: "gain", starter: true },
    { t: "n", text: "길잡이가 인격 하나를 던져준다." },
    { t: "d", who: "guide", text: "없는 것보단 낫겠지, 노란테." }
  ]
},

/* ═══════════════ 1장 ═══════════════════════════════════════ */
{
  id: "ch1", no: "1장", title: "공식 설정에 속하지 못하는", lead: "kim_duhyeon", skip: true,
  img: "assets/scene/구C사 지하실.jpg",
  place: "구C사",
  glassNote: "구C사의 지하는 아직도 눅눅하다. 여기서 유리 양을 잃었다.",
  summary: "첫 임무는 파국을 맞는다.",
  pitch: ["첫 임무는 구C사 지부에 남겨진 황금교본을 찾는 것.",
          "혼돈 전쟁 때 몰락한 지부 지하에는 아직 무언가가 남아 있다.",
          "순조롭던 일이 한순간에 뒤집힌다."],
  scenes: [
    { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 내부" },
    { t: "n", text: "메카고질라는 덜컹거리기는 했지만, 작성위원들을 위한 시설은 부족함이 없었다," },
    { t: "n", text: "관리자를 위한 방과 다른 작성위원들을 위한 방들도 있었고, 모여서 회의를 할 회의실, 식사를 할 거실." },
    { t: "n", text: "방문하는 교육위원들과 지원 작성위원들을 불러올 여유 공간까지." },
    { t: "n", text: "그 많은 시설이 어떻게 이족보행형 기계괴수 안에 들어있는지는 차치하고." },
    { t: "n", text: "탑승감은 안정적이었다." },

    { t: "d", who: "guide", text: "그래. 왕지성, 그리고… 작성위원들." },
    { t: "d", who: "guide", text: "먼저 우리 일을 가르쳐주겠다." },
    { t: "d", who: "manager", text: "강제로 끌고와놓고…" },
    { t: "d", who: "guide", text: "그렇다고 내가 너를 그 앞에 두었다가는…" },
    { t: "d", who: "guide", text: "그 잡배놈들에게 두들겨 맞았을지도 모르는 것이었는데." },
    { t: "d", who: "manager", text: "아이 뭐." },
    { t: "d", who: "manager", text: "제가 무슨 말을 하겠어요." },
    { t: "d", who: "guide", text: "하. 그런걸로 하지." },
    { t: "d", who: "cha_minjun", text: "계약 관계가 아니었다고 해도- 난 지성이형을 도왔을 거야." },
    { t: "d", who: "하축론", text: "필요 이상이야." },
    { t: "n", text: "메카고질라의 움직임이 멈췄다." },
    { t: "d", who: "guide", text: "도착했으니… 다시 설명하지." },
    { t: "d", who: "guide", text: "라거슈타트. 그래, 과거에는 핀벤져스였던 것. 그때의 라이브 강습팀이었던 LST는. 충분히 유능했다." },
    { t: "d", who: "guide", text: "하지만 지금의 라거슈타트는 유약한 관리자와, 미약한 작성위원들…" },
    { t: "d", who: "guide", text: "그리고 한참 더 훈련이 필요한 교육위원들로 구성되어 있지." },
    { t: "d", who: "cha_minjun", text: "저기, 미약한 작성위원이라는 건 누굴 말하는 건가요? 일단 저는 아닌 것 같은데?" },
    { t: "d", who: "kim_duhyeon", text: "누가봐도 형이야." },
    { t: "d", who: "guide", text: "하아." },
    { t: "d", who: "seong_siyun", text: "아무리 그래도, 면전에서 그렇게 이야기하는 건 좀 그렇지 않나요." },
    { t: "d", who: "chu_minsu", text: "그래보이긴 하군." },
    { t: "d", who: "guide", text: "자기가 자기 글을 온전히 쓸 수 있다." },
    { t: "d", who: "guide", text: "그리고 빠르게 그걸 처리하는 것이 당시 LST 강습팀이었지…" },
    { t: "d", who: "guide", text: "그게 가능한 인원은… 지금으로서는 보이지 않는군." },
    { t: "d", who: "cha_minjun", text: "크흠..!" },
    { t: "d", who: "lee_hanbeom", text: "뭐, 틀린 말씀은 아입니다." },
    { t: "d", who: "guide", text: "그래서 너희에게 필요한 것이… 당시 핀벤져스의 정수이자. LST 강습팀의 힘의 원천이었던" },
    { t: "d", who: "guide", text: "황금교본." },
    { t: "d", who: "guide", text: "그게 우리의 여정이 갖는… 가장 주된 목표다." },
    { t: "n", text: "무언가가 느껴진다." },
    { t: "d", who: "manager", text: "…느껴지네." },
    { t: "n", text: "따뜻하고… 눈부신." },
    { t: "d", who: "lee_hanbeom", text: "…뭐가…?" },
    { t: "d", who: "manager", text: "황금교본이라는 거. 따뜻해." },
    { t: "n", text: "무언가 느껴진다. 이 메카고질라 밖. 저 지하에." },
    { t: "d", who: "guide", text: "긴 설명은 필요 없을 것 같군." },
    { t: "d", who: "guide", text: "전원 하차." },

    { t: "place", img: "assets/scene/구C사 지부 지상.jpg", name: "구C사 지부 지상" },
    { t: "n", text: "메카고질라에서 내리자마자, 빨간 머리에, 한쪽 눈을 가린 여성이 나타난다." },
    { t: "d", who: "유리", text: "안녕하세요, 여러분을 도와드릴 라거슈타트 비포 팀의 유리입니다…" },
    { t: "d", who: "유리", text: "저희 부서는 라거슈타트 여러분들이 업무를 처리할 때 미리 준비하는 역할이에요." },
    { t: "n", text: "눈병인지 혹은 상처를 입었는지 한 쪽 눈은 가려져있다." },
    { t: "n", text: "붉은 머리카락에, 피폐해보이는 눈빛이 묘하게 매력적이…" },
    { t: "d", who: "park_suo", text: "…예쁘다." },
    { t: "d", who: "kim_duhyeon", text: "반했나보네." },
    { t: "d", who: "park_suo", text: "…아니거든." },
    { t: "n", text: "유리가 길잡이에게 나름대로 정중한 인사를 건넸다." },
    { t: "d", who: "유리", text: "짧은시선…아니, 보라후드님… 저희 사무소에 일을 맡겨주셔서 감사합니다." },
    { t: "d", who: "guide", text: "필요한 일이었으니까." },
    { t: "d", who: "seong_siyun", text: "짧은시선? 보라후드?" },
    { t: "d", who: "cha_minjun", text: "색을 받은 해결사들에게만 주어지는 별명같은 거야." },
    { t: "d", who: "cha_minjun", text: "그 중에서도 우리 길잡이를 맡고있는 베르렐리우스님은~" },
    { t: "d", who: "cha_minjun", text: "보라색의 색을 받은!" },
    { t: "n", text: "차민준의 입을 이한범이 막았다." },
    { t: "d", who: "lee_hanbeom", text: "민준 형, 말이 너무 많아요." },
    { t: "d", who: "lee_hanbeom", text: "그럼, 이제 진입하죠." },
    { t: "n", text: "한범군은 길잡이를 보고 고개를 끄덕였다." },
    { t: "d", who: "guide", text: "다녀오도록." },
    { t: "n", text: "길잡이는 다시 메카고질라로 돌아갔고." },
    { t: "n", text: "노란테와 작성위원들. 그리고 유리 양은 천천히 지하로 내려갔다." },

    { t: "place", img: "assets/scene/구C사 지하실.jpg", name: "구C사 지부 지하" },
    { t: "d", who: "유리", text: "저희 임무는 여기 구C사 지부에 남겨진 황금교본을 찾는 것이에요." },
    { t: "d", who: "seong_siyun", text: "구C사라면... 혼돈 전쟁 때 몰락한 곳이잖아요." },
    { t: "d", who: "seong_siyun", text: "왜 그런 곳에 황금교본이 있죠?" },
    { t: "d", who: "유리", text: "과거 핀벤져스가 라거슈타트로 넘어오면서, 정말 많은 혼란이 있었어요." },
    { t: "d", who: "유리", text: "지금의 라거슈타트는 분명 강하긴 하지만… 기존에 가지고 있던 많은 기능과 이권을 잃었죠." },
    { t: "d", who: "kim_taeseong", text: "그래서 인터넷에 그렇게 빌런들이 판치는 거에요." },
    { t: "d", who: "kim_taeseong", text: "원래 같았으면은~" },
    { t: "d", who: "lee_hanbeom", text: "그런 단순한 문제는 아니기는 하지만." },
    { t: "d", who: "lee_hanbeom", text: "그때 라거슈타트가 다시 확보하지 못한 영역들에, 그 힘을 탐하는 이들이 몰려들고 자리를 잡았다고 생각하면 쉽습니다." },
    { t: "d", who: "song_hamin", text: "뭔가 이상한 게 튀어나올 수도 있단 말이지?" },
    { t: "n", text: "지하라서 그런지 복도는 어둡고 스산한 분위기였다." },
    { t: "d", who: "manager", text: "으스스한데…" },
    { t: "d", who: "lee_hanbeom", text: "첨삭에 대해 설명 들으셨나요?" },
    { t: "d", who: "manager", text: "첨삭?" },
    { t: "d", who: "lee_hanbeom", text: "작성위원들이 글을 망치고 쓰러져도, 관리자의 능력으로 첨삭하면 다시 살려낼 수 있어요." },
    { t: "d", who: "manager", text: "그러니까.. 나만 안 다치면 된다고?" },
    { t: "d", who: "lee_hanbeom", text: "그래서 더 적절한 능력인 거죠." },

    { t: "d", who: "유리", text: "구C사에서 진행했던 프로젝트라면… 카오스 이펙트였던가요?" },
    { t: "d", who: "kim_duhyeon", text: "…하필이면." },
    { t: "d", who: "seong_siyun", text: "순수한 고생물의 힘이 아니라 서로 섞이고 혼란스러운 형태로 만든 힘이라고 들었어요." },
    { t: "d", who: "kim_duhyeon", text: "…" },
    { t: "d", who: "cha_minjun", text: "딱 두현이 팔 아니야?" },
    { t: "d", who: "kim_duhyeon", text: "이걸 잘 맞춘다고 해야되나." },
    { t: "d", who: "seong_siyun", text: "그리고 저것도 그런 것 같네요." },
    { t: "n", text: "어둠 속에서 등장한 기괴하게 생긴 경비가 나타났다." },
    { t: "d", who: "구C사 군인", text: "뭐야." },
    { t: "d", who: "cha_minjun", text: "우리는 라슈…" },
    { t: "d", who: "song_hamin", text: "잠깐… 누군줄 알고 우리 신분을 막 밝히는 거야.." },
    { t: "d", who: "cha_minjun", text: "아, 그런가?" },
    { t: "d", who: "구C사 군인", text: "라슈?" },
    { t: "d", who: "구C사 군인", text: "뭐하는 녀석인지는 몰라도 여긴 내가 선점한 곳이야…" },
    { t: "d", who: "구C사 군인", text: "저리 꺼지라고." },
    { t: "d", who: "manager", text: "입이.. 험한 친구네…" },
    { t: "d", who: "유리", text: "다른 길은 없어요." },
    { t: "d", who: "park_suo", text: "싸워야겠지…?" },

    { t: "battle", foe: "csa_grunt" },

    { t: "d", who: "구C사 군인", text: "…너." },
    { t: "n", text: "군인은 쓰러진 채로 김두현을 바라봤다." },
    { t: "d", who: "kim_duhyeon", text: "…" },
    { t: "d", who: "구C사 군인", text: "너, 그때 전장에 있었어." },
    { t: "d", who: "kim_duhyeon", text: "그래." },

    /* 회상 — 옛 1장에도 있던 자리입니다. 원고가 줄을 더 채웠습니다. */
    { t: "recall", name: "김두현 — 하나가 되기까지", img: "assets/scene/구C사 지하실.jpg", scenes: [
      { t: "n", text: "두현군은 자신의 글을 첨삭받으면서, 자신이 울티마사우루스와 하나가 되기까지의 과정을 떠올린다." },
      { t: "d", who: "???", text: "조금 더 강하게." },
      { t: "n", text: "처음에는 컨셉이었다가," },
      { t: "d", who: "???", text: "이 컨셉아트를 보면…" },
      { t: "n", text: "그리고는 결국 하나가 되기까지." },
      { t: "d", who: "kim_duhyeon", text: "내 팔이 이상해..." },
      { t: "n", text: "원래 어떤 모습이었는지는 기억조차 나지 않는다." },
      { t: "n", text: "계속해서 섞이고, 흔들리고," },
      { t: "d", who: "???", text: "강해지는 거란다, 두현아." },
      { t: "n", text: "두현군의 팔에는 각룡의 힘이." },
      { t: "n", text: "또 그 위에는 수각류의 힘이." },
      { t: "n", text: "검룡의 각이." },
      { t: "d", who: "???", text: "그래… 그정도면 준비는… 다 된 것 같구나." },
      { t: "n", text: "두현군은 그 뒤로 여러 여정에 올랐다." }
    ]},

    { t: "d", who: "구C사 군인", text: "그때… 이사님과 같이 있던 녀석이잖아." },
    { t: "d", who: "kim_duhyeon", text: "그래." },
    { t: "d", who: "cha_minjun", text: "군인이었어 너?" },
    { t: "d", who: "kim_duhyeon", text: "그건 아니야." },
    { t: "d", who: "구C사 군인", text: "네가 한 일을 기억해…" },
    { t: "d", who: "kim_duhyeon", text: "그건, 내가 한 일이 아니야." },
    { t: "d", who: "구C사 군인", text: "너는… 너는!!!" },
    { t: "n", text: "군인은 곧 자신의 흥분을 주체하지 못했고," },
    { t: "n", text: "이미 큰 부상을 입은 몸은 곧 멈추었다." },
    { t: "d", who: "cha_minjun", text: "죽은… 건가?" },
    { t: "d", who: "seong_siyun", text: "…별로 유쾌하진 않네요." },
    { t: "d", who: "chu_minsu", text: "아주 남의 일은 아니니까." },
    { t: "d", who: "seong_siyun", text: "그런 관점에서 보단…" },
    { t: "d", who: "유리", text: "…" },
    { t: "d", who: "유리", text: "이쪽이에요." },
    { t: "n", text: "건물의 약도를 가지고 있는 유리가 길을 열었다." },
    { t: "d", who: "park_suo", text: "유리… 누나?" },
    { t: "d", who: "유리", text: "누나요?" },
    { t: "d", who: "park_suo", text: "그… 너무 앞서 나가지 말아요. 위험할 수도 있으니까요." },
    { t: "d", who: "유리", text: "…제 몸 정도는 챙길 수 있어요." },
    { t: "d", who: "seong_siyun", text: "구C사면, 실험에 사용된 공룡들이 안을 돌아다니는 중일 가능성도 있어요." },
    { t: "d", who: "유리", text: "그래요." },
    { t: "n", text: "검은 무언가가 그림자를 가른다." },
    { t: "n", text: "그림자 안에서 튀어나온 뾰족한 것이 눈 앞으로 날아온다." },

    /* 컷씬 — 펼침 · 관통 소리 · 걷음 (원고의 [컷씬 - 꿰뚫는 혀, 유리] 두 줄) */
    { t: "cut", img: "assets/cut/꿰뚫는 혀, 유리.png", sound: "assets/sound/효과음 관통.mp3" },
    { t: "d", who: "유리", text: "아, 아아..." },
    { t: "d", who: "park_suo", text: "안돼!!!" },
    { t: "n", text: "유리 양의 심장을 꿰뚫었다." },
    { t: "d", who: "유리", text: "아…" },
    { t: "cut" },

    { t: "d", who: "park_suo", text: "정신 차려요." },
    { t: "d", who: "park_suo", text: "그래요, 지성이형, 형이 살릴 수 있죠?" },
    { t: "n", text: "손을 뻗어봐도, 아무것도 느껴지지 않는다." },
    { t: "d", who: "manager", text: "…못해." },
    { t: "d", who: "lee_hanbeom", text: "라거슈타트 작성위원만… 첨삭할 수 있어요." },
    { t: "d", who: "park_suo", text: "…그러면." },
    { t: "d", who: "park_suo", text: "이렇게 죽는 거에요?" },
    { t: "n", text: "유리의 몸이 천천히 멈춘다." },
    { t: "d", who: "park_suo", text: "뭔가 방법이…" },
    { t: "d", who: "kim_duhyeon", text: "매번 이런 식이군." },
    { t: "n", text: "그리고 그것이 이번에는 우리를 돌아봤다." },

    { t: "battle", foe: "piercing_tongue" },

    { t: "d", who: "park_suo", text: "죽어. 이 괴물!" },
    { t: "d", who: "lee_hanbeom", text: "이미 그 녀석은 죽었습니다. 수오군." },
    { t: "d", who: "manager", text: "이제 그만해도…" },
    { t: "d", who: "kim_duhyeon", text: "…" },
    { t: "d", who: "원대한", text: "그래. 화풀이를 해봐야 달라지는 것도 없답니다." },
    { t: "d", who: "kim_duhyeon", text: "… 역시 여기 있었군요." },
    { t: "d", who: "원대한", text: "놓고 간 것이 있었으니까요-" },
    { t: "n", text: "구C사에서 두현군의 상사였던 구C사의 이사, 원대한이 나타났다." },
    { t: "d", who: "kim_duhyeon", text: "번지르르한 소리를 늘어놓을 뿐. 수는 우리가 더 많아." },
    { t: "d", who: "원대한", text: "포장지는 다 까봐야 하지 않겠어?" },
    { t: "d", who: "원대한", text: "그리고 이 시설에서 너희가 찾던 것." },
    { t: "d", who: "manager", text: "…황금교본" },
    { t: "n", text: "따뜻하고 나를 끌어들이던 느낌." },
    { t: "n", text: "그것이 원대한의 손에 있었다." },
    { t: "d", who: "원대한", text: "나한테 있는 걸?" },
    { t: "n", text: "김두현이 천천히 공룡의 머리로 된 팔을 들어올려, 원대한을 겨누었다." },
    { t: "d", who: "kim_duhyeon", text: "그거 내놓으세요." },

    /* 각본 전투 — 이겨도 져도 이야기는 그대로 갑니다. 10턴째에 원대한이 사라집니다. */
    /* leaveTurn 은 **이 장면에만** 답니다 — 적(FOES)에 달면 거울 던전에서도
     * 물러나 버려서 업적 「포장지 덜 뜯었는데?」가 불가능해집니다. */
    /* spare — 이겨도 「격파」라 적지 않고 쓰러지는 연출(foeFalls)도 쓰지 않습니다.
     * 10턴 안에 쓰러뜨려도 원대한이 패배하는 꼴이 되면 안 됩니다(사용자 지침 2026-11-14) —
     * 어느 쪽으로 끝나든 아래 endText 하나로 「등을 돌린다」가 됩니다.
     * 10턴을 버티면 leaveTurn 이 foeLeaves 로 같은 자리에 데려갑니다. */
    { t: "battle", foe: "won_daehan", lose: "story", leaveTurn: 10, spare: true,
      endText: "원대한은 황금교본을 챙겨 들고, 더 상대할 가치가 없다는 듯 등을 돌린다." },

    { t: "d", who: "원대한", text: "아직은… 네 이빨이 여기 닿지는 못하는 것 같구나." },
    { t: "d", who: "원대한", text: "조금 더." },
    { t: "d", who: "원대한", text: "조금 더 포장지를 뜯어보세요.." },
    { t: "n", text: "황금교본은 원대한의 손에 넘어갔다." },
    { t: "d", who: "manager", text: "렐상한테는 뭐라고 하지?" },
    { t: "d", who: "lee_hanbeom", text: "하던대로 하시죠." },

    { t: "place", img: "assets/scene/구C사 지부 지상.jpg", name: "지상" },
    { t: "n", text: "지상에 올라와," },
    { t: "n", text: "메카고질라의 출입구에 앉아있는 길잡이의 표정이 유쾌하지는 않았다." },
    { t: "n", text: "길잡이는 그저," },
    { t: "d", who: "guide", text: "그럴 줄 알았다." }
    /* 옛 1장이 끝에 주던 김두현 「N사 작은망치」는 **뺐습니다**(사용자 지침 2026-11-14).
     * 원고의 1장은 「그럴 줄 알았다」로 끝납니다 — 파국으로 끝나는 장이 인격 하나를
     * 쥐여 주며 끝나지 않습니다. 그 인격은 배정에 그대로 있습니다. */
  ]
},

/* ═══════════════ 2장 ═══════════════════════════════════════ */
{
  id: "ch2", no: "2장", title: "합류할 수 없는", lead: "song_hamin", skip: true,
  img: "assets/scene/공룡의날 광장.jpg",
  place: "국립과학관 / 공룡의 날",
  glassNote: "축제 소리가 멀리서 들려온다. 저 인파 어딘가에 한범군이 서 있었다.",
  summary: "첫 번째 황금교본을 손에 넣는다.",
  pitch: ["새 황금교본이 공룡 올림피아드의 우승 상품으로 걸린다.",
          "축제가 한창인 공룡의 날, 작성위원들은 저마다의 자리를 맡는다.",
          "첫 번째 황금교본을 두고 겨루는 자리."],
  scenes: [
    /* 원고/2장 스토리.md 를 문단 그대로 옮겼습니다(2026-12-18). 사진 고르기 · 평가 · 끝의 ??? 는 맨 아래 EXT ② */
    { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 내부" },
    { t: "n", text: "보기좋게 임무를 실패한 신생 L사." },
    { t: "n", text: "게다가 바로 앞에서 물건을 빼앗기다니." },
    { t: "d", who: "guide", text: "그래, 정말 잘했군." },
    { t: "d", who: "manager", text: "그, 미안하긴 하지만…" },
    { t: "d", who: "guide", text: "적어도… 더 잘할 거라고 생각했다." },
    { t: "d", who: "manager", text: "제가 무슨 말을 하겠습니까…" },
    { t: "d", who: "lee_hanbeom", text: "마지막에 나타난 원대한… 그 자는 확실히 강했습니다." },
    { t: "d", who: "lee_hanbeom", text: "지금의 라슈 컴퍼니로서는 상대할 수 없는 수준이었어요." },
    { t: "d", who: "manager", text: "그래, 우리가 약해서가 아니야." },
    { t: "d", who: "manager", text: "어, 그 맨날 뭐라 하기만 하고." },
    { t: "d", who: "kim_duhyeon", text: "이사님은 제5발톱의 간부기도 해요." },
    { t: "d", who: "seong_siyun", text: "발톱이요?" },
    { t: "d", who: "kim_duhyeon", text: "그… 고생물 세계를 어지럽히는 5개의 범죄 조직 중 하나야." },
    { t: "d", who: "guide", text: "확실히… 그들이라면 어려운 상대였긴 했겠군." },
    { t: "n", text: "길잡이는 잠시 생각에 잠겼다." },
    { t: "d", who: "lee_hanbeom", text: "황금교본을 노리는 세력이… 또 있을 수 있다는 걸 모르지는 않았지만…" },
    { t: "d", who: "guide", text: "앞으로 더 바빠지겠군." },
    { t: "d", who: "하축론", text: "뭐, 감안해야지." },
    { t: "d", who: "seong_siyun", text: "이제 어디로 가죠?" },
    { t: "d", who: "하축론", text: "이미 전달은 받았어. 대전이야." },
    { t: "d", who: "seong_siyun", text: "오…" },
    { t: "d", who: "cha_minjun", text: "그렇다면!" },
    { t: "d", who: "guide", text: "그래, 일정에 맞춰 <공룡의 날>에 간다." },
    { t: "d", who: "guide", text: "그곳의 공룡 올림피아드에서, 우승상품으로 황금교본을 내걸었거든." },
    { t: "d", who: "lee_hanbeom", text: "그렇군요." },
    { t: "d", who: "guide", text: "우리 쪽에서는 한범이가 나간다." },
    { t: "d", who: "lee_hanbeom", text: "그게 아니여도, 대구에서 여까지 오는데 다른 이유는 없죠." },
    { t: "d", who: "lee_hanbeom", text: "나가지 말라고 하셨어도 나갔을 겁니다." },
    { t: "d", who: "guide", text: "좋은 자세군." },
    { t: "d", who: "guide", text: "다른 친구들은 한범군을 잘 도와주도록 하고." },
    { t: "d", who: "guide", text: "하민아?" },
    { t: "d", who: "song_hamin", text: "네." },
    { t: "d", who: "guide", text: "사진을 부탁하지." },
    { t: "d", who: "song_hamin", text: "넵." },
    { t: "n", text: "송하민은 카메라에 공룡의 날을 담는다." },
    { t: "place", img: "assets/scene/국립과학관 공룡홀.jpg", name: "국립과학관 · 공룡의 날" },
    { t: "n", text: "무엇을 찍을까?" },
    { t: "n", box: true, text: "사진을 3장 찍는다 — 찍은 사진의 점수에 따라 길잡이의 반응이 달라진다. — 길잡이의 좋은 반응을 이끌어내면 업적을 얻을 수 있다. — 결과 평가는 사진을 모두 찍은 뒤에 공개된다." },
    /* ── 첫번째 사진 ── */
    { t: "label", id: "ch2ph1" },
    { t: "photoPick", round: 1, title: "첫번째 사진",
      shots: [
        { who: "이형우", text: "부스 준비에 집중하는 이형우", score: 80, go: "ch2ph1a" },
        { who: "seong_siyun", text: "준비물을 한달음 들고온 성시윤", score: 100, go: "ch2ph1b" },
        { who: "kim_taeseong", text: "길잡이를 찾아다니는 김태성", score: 20, go: "ch2ph1c" },
        { who: "kim_haju", text: "그림을 살펴보고 있는 김하주", score: 0, go: "ch2ph1d" } ] },
    { t: "label", id: "ch2ph1a" },
    { t: "place", img: "assets/scene/공룡의날 부스 준비.jpg", name: "부스 준비" },
    { t: "d", who: "이형우", text: "이쪽 벽은 이렇게 채우고…" },
    { t: "n", text: "이형우 교육위원이 우드락을 자르고 있다." },
    { t: "d", who: "song_hamin", text: "이형우 교육위원님…? 수고가 많으십니다." },
    { t: "d", who: "이형우", text: "사진 찍어요?" },
    { t: "n", text: "이형우가 자세를 잡는다." },
    { t: "photoSnap", to: "ch2ph2" },
    { t: "label", id: "ch2ph1b" },
    { t: "place", img: "assets/scene/공룡의날 부스 준비.jpg", name: "부스 준비" },
    { t: "d", who: "seong_siyun", text: "우드락 8개하고, 블루텍…" },
    { t: "n", text: "시윤군이 우드락과 종이들을 안고 뒤뚱뒤뚱 걸어온다." },
    { t: "d", who: "song_hamin", text: "제가 좀 도와줄게요." },
    { t: "n", text: "나눠들어서 좀 도와줘야지." },
    { t: "d", who: "seong_siyun", text: "아, 감사합니다." },
    { t: "photoSnap", to: "ch2ph2" },
    { t: "label", id: "ch2ph1c" },
    { t: "place", img: "assets/scene/국립과학관 공룡홀.jpg", name: "국립과학관 · 공룡의 날" },
    { t: "d", who: "kim_taeseong", text: "준성이가 어디로 갔지?" },
    { t: "n", text: "부스 운영에 참여하지 않고 여기저기 싸돌다니고 있는 김태성을 찾았다." },
    { t: "d", who: "kim_taeseong", text: "렐상 어디 계신지 아시나요?" },
    { t: "d", who: "song_hamin", text: "아, 조금 늦으신다고 하셨어요." },
    { t: "photoSnap", to: "ch2ph2" },
    { t: "label", id: "ch2ph1d" },
    { t: "place", img: "assets/scene/과학관 복도 낙서.jpg", name: "과학관 복도" },
    { t: "d", who: "kim_haju", text: "이상하네…" },
    { t: "n", text: "김하주는 벽면에 붙어있는 이상한 그림을 살펴보고 있다." },
    { t: "d", who: "song_hamin", text: "하주 형?" },
    { t: "d", who: "kim_haju", text: "이상한 그림이야." },
    { t: "n", text: "벽에는 기괴한 수인 그림이 붙어있다." },
    { t: "d", who: "song_hamin", text: "어린 아이들도 많이 찾아오는 공룡의날에 이게 무슨 짓일까요?" },
    { t: "d", who: "kim_haju", text: "무언가 의도가 있는 것 같아." },
    { t: "photoSnap", to: "ch2ph2" },
    /* ── 두번째 사진 ── */
    { t: "label", id: "ch2ph2" },
    { t: "place", img: "assets/scene/국립과학관 공룡홀.jpg", name: "국립과학관 · 공룡의 날" },
    { t: "photoPick", round: 2, title: "두번째 사진",
      shots: [
        { who: "park_suo", text: "카드를 나눠주고 있는 박수오", score: 80, go: "ch2ph2a" },
        { who: "manager", text: "사람들 앞에서 강연하는 노란테", score: 100, go: "ch2ph2b" },
        { who: "김연준", text: "사람들 앞에서 강연하는 김연준", score: 0, go: "ch2ph2c" },
        { who: "kim_duhyeon", text: "바닥에 붙어있는 그림을 살펴보는 김두현", score: 0, go: "ch2ph2d" },
        /* 사용자가 보내 준 다섯째(2026-12-18) — 2판에도 김태성 사진이 생겨 «김태성 사진만 세 장» 갈래가 열립니다 */
        { who: "kim_taeseong", text: "몰래 곤충을 잡으러 다녀온 태성군", score: 0, go: "ch2ph2e" } ] },
    { t: "label", id: "ch2ph2a" },
    { t: "place", img: "assets/scene/공룡의날 오픈마이크.jpg", name: "오픈마이크 행사장" },
    { t: "d", who: "park_suo", text: "안녕하세요, 라거슈타트입니다~" },
    { t: "n", text: "수오군이 라거슈타트 기념카드를 방문객들에게 나눠주고 있다." },
    { t: "d", who: "song_hamin", text: "수오가 나눠주고 있는 모습을 보니, 카드가 정말 하얗네." },
    { t: "d", who: "song_hamin", text: "그와 별개로 일은 잘 하는군." },
    { t: "photoSnap", to: "ch2ph3" },
    { t: "label", id: "ch2ph2b" },
    { t: "place", img: "assets/scene/공룡의날 오픈마이크.jpg", name: "오픈마이크 행사장" },
    { t: "d", who: "manager", text: "안녕하세요, K사 왕지성입니다." },
    { t: "n", text: "오픈마이크 행사장에 왕지성 행정고문이 올라온다." },
    { t: "d", who: "manager", text: "이번 강연 주제는," },
    { t: "d", who: "manager", text: "내가 모든 것을 가르쳐줄게- 공룡 다큐멘터리!" },
    { t: "d", who: "song_hamin", text: "지성이형도 이제 어른스러?워졌구나." },
    { t: "d", who: "manager", text: "공룡 다큐멘터리를 처음 보시는 분들을 위해서!" },
    { t: "photoSnap", to: "ch2ph3" },
    { t: "label", id: "ch2ph2c" },
    { t: "place", img: "assets/scene/공룡의날 오픈마이크.jpg", name: "오픈마이크 행사장" },
    { t: "d", who: "김연준", text: "으 떨려~" },
    { t: "n", text: "오픈마이크 행사장에 남부협회 김연준이 올라와 마이크를 잡는다." },
    { t: "d", who: "김연준", text: "안녕하세요!" },
    { t: "d", who: "김연준", text: "남부협회 김연" },
    { t: "d", who: "김연준", text: "준입니다!" },
    { t: "d", who: "song_hamin", text: "남부협회 소속의 김연준 씨구나." },
    { t: "d", who: "manager", text: "언젠가 라거슈타트에 도움을 줄지도 몰라." },
    { t: "n", text: "아직 김연준은 라거슈타트 소속이 아니다." },
    { t: "n", text: "적어도 아직은." },
    { t: "photoSnap", to: "ch2ph3" },
    { t: "label", id: "ch2ph2d" },
    { t: "place", img: "assets/scene/과학관 복도 낙서.jpg", name: "과학관 복도" },
    { t: "d", who: "song_hamin", text: "뭐 하고 있는 거야?" },
    { t: "d", who: "kim_duhyeon", text: "아, 하민 형. 이거 와서 봐봐." },
    { t: "n", text: "두현군이 바닥에 쪼그려 앉아 그림을 살펴본다." },
    { t: "n", text: "그림 속에는 이상한 수인 그림이 그려져있다." },
    { t: "d", who: "park_suo", text: "퍽 이상한 그림이네." },
    { t: "d", who: "kim_duhyeon", text: "왜 이런 걸 그린 거지?" },
    { t: "photoSnap", to: "ch2ph3" },
    { t: "label", id: "ch2ph2e" },
    { t: "place", img: "assets/scene/과학관 공룡정원.jpg", name: "공룡 정원" },
    { t: "d", who: "song_hamin", text: "뭐지...?" },
    { t: "n", text: "수풀 속에서 무언가 움직인다." },
    { t: "d", who: "kim_taeseong", text: "앗." },
    { t: "d", who: "song_hamin", text: "태성군..." },
    { t: "d", who: "kim_taeseong", text: "제가 잡은 벌러지들 보실래요?" },
    { t: "d", who: "song_hamin", text: "렐상이 찾고 있어요." },
    { t: "d", who: "kim_taeseong", text: "눼에..." },
    { t: "photoSnap", to: "ch2ph3" },
    /* ── 세번째 사진 ── */
    { t: "label", id: "ch2ph3" },
    { t: "place", img: "assets/scene/국립과학관 공룡홀.jpg", name: "국립과학관 · 공룡의 날" },
    { t: "photoPick", round: 3, title: "세번째 사진",
      shots: [
        { who: "kim_taeseong", text: "인류관에서 농땡이를 피우는 김태성", score: 20, go: "ch2ph3a" },
        { who: "lee_sojeong", text: "그림을 그려주고 있는 이소정", score: 80, go: "ch2ph3b" },
        { who: "yu_ain", text: "자리정리중인 유아인", score: 30, go: "ch2ph3c" },
        { who: "cha_minjun", text: "기자와 인터뷰를 하고 있는 차민준", score: 100, go: "ch2ph3d" } ] },
    { t: "label", id: "ch2ph3a" },
    { t: "place", img: "assets/scene/과학관 인류관.jpg", name: "인류관" },
    { t: "d", who: "kim_taeseong", text: "으흐흐…" },
    { t: "d", who: "song_hamin", text: "뭐하고 있니…?" },
    { t: "n", text: "과학관 내부를 둘러보던 중, 인류관 의자에 앉아 릴스를 보고 있는 김태성을 발견한다." },
    { t: "d", who: "kim_taeseong", text: "할 게 없어요." },
    { t: "d", who: "song_hamin", text: "렐상이 찾고 있을 걸…" },
    { t: "d", who: "song_hamin", text: "여기서 이러지 말고 얼른 가봐" },
    { t: "photoSnap", to: "ch2phEnd" },
    { t: "label", id: "ch2ph3b" },
    { t: "place", img: "assets/scene/공룡의날 로비 인터뷰.jpg", name: "과학관 로비" },
    { t: "d", who: "lee_sojeong", text: "잠시만 기다려주세요!" },
    { t: "n", text: "카드가 다 떨어졌는지 즉석 리퀘스트로 전환하여 일을 진행하는듯하다." },
    { t: "d", who: "song_hamin", text: "둘이서 그림 그리는 거 힘들지 않아?" },
    { t: "d", who: "seong_siyun", text: "그래도 해야죠." },
    { t: "d", who: "lee_sojeong", text: "카드를 너무 팍팍 나눠줬어요…" },
    { t: "n", text: "소정양이 웅얼거렸다." },
    { t: "photoSnap", to: "ch2phEnd" },
    { t: "label", id: "ch2ph3c" },
    { t: "place", img: "assets/scene/공룡의날 로비 인터뷰.jpg", name: "과학관 로비" },
    { t: "d", who: "yu_ain", text: "그 페트병은 이리줘." },
    { t: "d", who: "park_suo", text: "넵." },
    { t: "n", text: "아인군이 자리에서 빈 페트병과 빈 종이컵들을 수거하고 있다." },
    { t: "d", who: "guide", text: "솔선수범… 하고 있구만." },
    { t: "d", who: "yu_ain", text: "누군가는 해야되는 일이니까요." },
    { t: "d", who: "guide", text: "다만… 왜 쓰레기 치우는 걸 찍고 있는 건지…" },
    { t: "d", who: "song_hamin", text: "아 그런가요?" },
    { t: "photoSnap", to: "ch2phEnd" },
    { t: "label", id: "ch2ph3d" },
    { t: "place", img: "assets/scene/공룡의날 로비 인터뷰.jpg", name: "과학관 로비" },
    { t: "d", who: "cha_minjun", text: "후훗." },
    { t: "n", text: "꽤 큰 카메라를 들고 있는 카메라맨과 기자가 보인다." },
    { t: "d", who: "song_hamin", text: "저기는 뭐하는 중이지?" },
    { t: "n", text: "놀랍게도 카메라가 비추는 것은 차민준이었다." },
    { t: "d", who: "cha_minjun", text: "안녕하세요! 라거슈타트 대폭발!" },
    { t: "d", who: "기자", text: "안녕하세요, 간단하게 소개 부탁드립니다!" },
    { t: "d", who: "song_hamin", text: "이건 렐상이 알면 특종이라고 하겠는걸?" },
    { t: "photoSnap", to: "ch2phEnd" },
    { t: "label", id: "ch2phEnd" },
    { t: "place", img: "assets/scene/국립과학관 공룡홀.jpg", name: "국립과학관 · 공룡의 날" },
    { t: "d", who: "lee_hanbeom", text: "으아아아!" },
    { t: "d", who: "lee_hanbeom", text: "늦어버렸…다." },
    { t: "n", text: "어디론가 허겁지겁 뛰어가는 이한범을 발견했다." },
    { t: "d", who: "song_hamin", text: "뭐지?" },
    { t: "d", who: "manager", text: "일단 따라가보자." },
    { t: "d", who: "song_hamin", text: "설마 올림피아드에 무슨 일이 있나?" },
    { t: "place", img: "assets/scene/올림피아드 경연장.jpg", name: "올림피아드 대회장" },
    { t: "n", text: "올림피아드 장에 도착한 이한범." },
    { t: "n", text: "늦기는 했지만, 겨우 참가등록을 잘 마치고 대회에 참여하기로 한듯했다." },
    { t: "d", who: "kim_taeseong", text: "한범형 화이팅~" },
    { t: "d", who: "park_suo", text: "와아~" },
    { t: "n", text: "올림피아드에서는 방금 초등부 대회를 마치고, 학생들이 빠져나오고 있었다." },
    { t: "d", who: "lee_hanbeom", text: "드디어 올 것이 왔군." },
    { t: "d", who: "lee_hanbeom", text: "올림피아드 두 번 우승한, 나의 저력을 보여주지." },
    { t: "n", text: "이한범이 지질망치를 꺼내들었다." },
    { t: "d", who: "park_suo", text: "…?" },
    { t: "d", who: "kim_duhyeon", text: "??" },
    { t: "d", who: "cha_minjun", text: "???" },
    { t: "d", who: "kim_taeseong", text: "참가자들 대가리를 깨려는 건가요? 야호~" },
    { t: "party", text: "올림피아드에 나설 편성을 정하십시오." },
    { t: "battle", foe: "olympiad_rival" },
    { t: "d", who: "lee_hanbeom", text: "이정도는 가뿐하지." },
    { t: "d", who: "kim_taeseong", text: "야호~" },
    { t: "battle", foe: "olympiad_rival" },
    { t: "d", who: "lee_hanbeom", text: "방금은 조금 위험했을지도?" },
    { t: "d", who: "cha_minjun", text: "역시 한범이야!" },
    { t: "n", text: "연속된 대결에 힘들었지만, 마지막 상대는." },
    { t: "d", who: "lee_hanbeom", text: "드디어 결승이다." },
    { t: "n", text: "공룡애호가 바이퍼." },
    { t: "d", who: "공룡애호가 바이퍼", text: "으… 이번에는 반드시…" },
    { t: "d", who: "공룡애호가 바이퍼", text: "우승하겠어." },
    { t: "battle", foe: "viper" },
    { t: "n", text: "올림피아드의 우승자가 가려지는 순간이었다." },
    { t: "d", who: "lee_hanbeom", text: "끝이다!" },
    { t: "d", who: "공룡애호가 바이퍼", text: "이대로 집에 돌아갈 수는 없어..." },
    { t: "n", text: "하지만 바이퍼는 결과에 승복하지 않는다." },
    { t: "n", text: "무대로 뛰어가더니," },
    { t: "n", text: "상품으로 전시되어 있던 황금교본을 낚아챈다." },
    { t: "d", who: "manager", text: "뭐야." },
    { t: "d", who: "바이퍼", text: "이건 내꺼야." },
    { t: "n", text: "바이퍼의 손에 들린 황금교본이 손을 통과하고, 흘러내린다. 하지만 바닥에 떨어지지 않고," },
    { t: "n", text: "바이퍼의 몸을 뒤덮는다." },
    { t: "d", who: "바이퍼", text: "아." },
    { t: "n", text: "바이퍼의 등에서 비늘이 돋아나고," },
    { t: "n", text: "덩치도 점점 커진다." },
    { t: "n", text: "녹아내린 황금교본은 더 이상 그 형체가 남아있지 않았다." },
    { t: "n", text: "뒤틀림." },
    { t: "place", img: "assets/scene/올림피아드 뒤틀림.jpg", name: "올림피아드 대회장" },
    { t: "d", who: "lee_hanbeom", text: "곤란하게 됐군요." },
    { t: "d", who: "park_suo", text: "괴물로… 변하는 건가?" },
    { t: "d", who: "lee_hanbeom", text: "황금교본에는 정말 강력한 힘이 있어요." },
    { t: "d", who: "lee_hanbeom", text: "황금교본은 순수한 마음으로 지식을 나누려는 사람들에게 있으면 정말 유용하고 강력한 도구지만." },
    { t: "d", who: "lee_hanbeom", text: "그렇지 않은 사람들에게는." },
    { t: "d", who: "park_suo", text: "독이구나." },
    { t: "d", who: "chu_minsu", text: "어울리지 않는 곳에선, 어울리지 못하는 모습으로 나타나는 법." },
    { t: "n", text: "점점 커져가는 바이퍼의 모습이 점점 고정되어 가고 있었다." },
    { t: "d", who: "cha_minjun", text: "변신이 끝났나봐." },
    { t: "n", text: "커다란 뱀의 모습." },
    { t: "d", who: "lee_hanbeom", text: "마지막 결승전을 시작하죠." },
    { t: "d", who: "뒤틀린 바이퍼", text: "크오오오오!" },
    { t: "battle", foe: "viper_twisted" },
    { t: "n", text: "뒤틀린 바이퍼의 그 거대하게 변한 몸이 쓰러진다." },
    { t: "n", text: "바이퍼는 점점 원래의 모습으로 돌아오고 있었다." },
    { t: "n", text: "튀김소보로를 머리에 쓴 D사의 징수직 요원들이 바이퍼를 체포할 준비를 하고 있었다." },
    { t: "d", who: "kim_taeseong", text: "빠르게도 오는군요~" },
    { t: "d", who: "park_suo", text: "태성군…" },
    { t: "d", who: "manager", text: "난리도 아니었네." },
    { t: "n", text: "어디선가 괴악한 소리가 들려온다." },
    { t: "d", who: "kim_haju", text: "그 녀석인가." },
    { t: "d", who: "kim_haju", text: "얼른 황금교본을 가서 잡아 한범아." },
    { t: "d", who: "lee_hanbeom", text: "에?" },
    { t: "n", text: "황금교본을 주우려던 한범군 앞에 이상하게 생긴 환상체가 내려앉는다." },
    { t: "d", who: "lee_hanbeom", text: "얼레?" },
    { t: "d", who: "kim_duhyeon", text: "아까 봤던 그림…하고 비슷하게 생겼네." },
    { t: "d", who: "park_suo", text: "그러게…" },
    { t: "d", who: "황저", text: "괴물 녀석을 처리해준 것은 고맙지만." },
    { t: "d", who: "황저", text: "이거는 내가 가져가도 될까?" },
    { t: "d", who: "yu_ain", text: "황저…!" },
    { t: "d", who: "manager", text: "?" },
    { t: "d", who: "manager", text: "아는 녀석이야?" },
    { t: "d", who: "yu_ain", text: "과거 H사에서 유명했던 분탕 종자 녀석이에요." },
    { t: "d", who: "lee_hanbeom", text: "과거 제2발톱에서 활동했지만. 지금은 파문당한 모양이더군요." },
    { t: "d", who: "kim_haju", text: "저런 녀석들이 다 그렇지." },
    { t: "n", text: "황저는 바닥에서 황금교본을 주워들고." },
    { t: "n", text: "자신의 그림에서 환상체를 꺼내놓았다." },
    { t: "d", who: "황저", text: "준비가 충분했으면 좋겠군." },
    { t: "place", img: "assets/scene/올림피아드 환상체 난입.jpg", name: "올림피아드 대회장" },
    { t: "n", text: "D사 직원들이 우왕좌왕하는 사이," },
    { t: "n", text: "환상체들이 작성위원들과 관람객들에게 달려들기 시작했다." },
    { t: "d", who: "manager", text: "가보자." },
    { t: "n", text: "대회장 곳곳에 그려놓은 황저의 그림에서 괴악한 환상체들이 연달아 등장한다." },
    { t: "party", text: "환상체를 막아 설 편성을 정하십시오." },
    { t: "battle", foe: "hwangjeo_phantasm" },
    { t: "d", who: "yu_ain", text: "이제 네 차례다!" },
    { t: "n", text: "아인군의 자신의 펜을 이번에는 황저에게 겨누었다." },
    { t: "battle", foe: "hwangjeo" },
    { t: "d", who: "황저", text: "이대로 끝낼 수는 없어…" },
    { t: "d", who: "yu_ain", text: "순순히 체포되시지." },
    { t: "n", text: "한범군은 잽싸게 황금교본을 주워들었다." },
    { t: "d", who: "황저", text: "아니야…" },
    { t: "n", text: "황저는 품속에서 마지막 남은 낙서를 던졌다." },
    { t: "n", text: "낙서 안의 환상체는 작고 약했지만." },
    { t: "n", text: "우리들의 눈을 돌리기에 충분했다." },
    { t: "d", who: "yu_ain", text: "윽." },
    { t: "d", who: "manager", text: "괜찮아." },
    { t: "d", who: "lee_hanbeom", text: "맞아." },
    { t: "d", who: "manager", text: "이번에는 어쨌든 황금교본을 손에 넣었잖아?" },
    { t: "n", text: "마침내 신생 L사는 첫 번째 황금교본을 손에 넣는다." },
    /* 빠뜨리면 안 되는 끝맺음 둘 — NOTES.md 「갈아 끼워도 남아야 하는 것」 */
    { t: "n", text: "- 새로운 인격 획득 -" },
    { t: "gain", who: "song_hamin", star: 2, title: "L사 에프터팀" },
    { t: "codex", n: 1 },
    { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 내부" },
    { t: "n", text: "소동이 끝나고…" },
    { t: "n", text: "송하민이 사흘간 찍은 사진들을 길잡이에게 보여준다." },
    { t: "d", who: "song_hamin", text: "오늘 찍은 그림입니다." },
    { t: "d", who: "guide", text: "그래, 어디 한 번 보자." },
    { t: "n", text: "길잡이가 하민군의 카메라를 집어들고 사진을 하나씩 살펴본다." },
    { t: "photoReview" },
    { t: "label", id: "ch2rv_perfect" },
    { t: "n", text: "길잡이의 표정이 긍정적인듯하다." },
    { t: "d", who: "guide", text: "완벽하군." },
    { t: "d", who: "song_hamin", text: "감사합니다." },
    { t: "d", who: "guide", text: "이번 공룡의날 보고글은 시윤군한테 맡기면 되겠지." },
    { t: "d", who: "seong_siyun", text: "네?" },
    { t: "d", who: "guide", text: "드라이브에 사진들 올려둘테니 다음주까지 개요를 부탁하지." },
    { t: "d", who: "seong_siyun", text: "넵…" },
    { t: "jump", to: "ch2rvEnd" },
    { t: "label", id: "ch2rv_good" },
    { t: "n", text: "길잡이의 표정이 나쁘지 않다." },
    { t: "d", who: "guide", text: "흠… 괜찮군." },
    { t: "d", who: "song_hamin", text: "그래도 잘 찍었죠?" },
    { t: "d", who: "guide", text: "이정도면 괜찮은 영상이 나오겠어." },
    { t: "d", who: "song_hamin", text: "감사합니다." },
    { t: "d", who: "guide", text: "내가 고맙지." },
    { t: "jump", to: "ch2rvEnd" },
    { t: "label", id: "ch2rv_ok" },
    { t: "n", text: "길잡이의 표정이 조금 아쉽다." },
    { t: "d", who: "guide", text: "조금 아쉽군." },
    { t: "d", who: "song_hamin", text: "하하…" },
    { t: "d", who: "guide", text: "다음에는 학생들 위주로 좀 찍어봐." },
    { t: "d", who: "song_hamin", text: "알겠습니다." },
    { t: "jump", to: "ch2rvEnd" },
    { t: "label", id: "ch2rv_taeseong" },
    { t: "d", who: "guide", text: "…아니…" },
    { t: "d", who: "song_hamin", text: "형님, 취향에 맞춰서 찍어왔습니다." },
    { t: "d", who: "guide", text: "이렇게 찍어오면…" },
    { t: "d", who: "guide", text: "큼, 일단 글 쓸 때 애로사항은 많겠지만…" },
    { t: "d", who: "guide", text: "…일단 챙겨두지." },
    { t: "d", who: "guide", text: "…수고했다." },
    { t: "n", text: "길잡이는 사진들을 자신이 가지고 있는 스마트폰에 옮겨두고는" },
    { t: "n", text: "그걸로는 충분하지 않았는지 하드디스크에 옮겨놓고" },
    { t: "n", text: "클라우드에도 올려놓았다." },
    { t: "jump", to: "ch2rvEnd" },
    { t: "label", id: "ch2rv_bad" },
    { t: "n", text: "길잡이의 표정이 좋지 않다." },
    { t: "d", who: "guide", text: "이것보다는, 더 잘할 줄 알았는데." },
    { t: "d", who: "song_hamin", text: "죄송합니다…" },
    { t: "d", who: "guide", text: "뭐, 내가 잘 가르쳐주지 않은 탓이겠지." },
    { t: "d", who: "guide", text: "수고했다." },
    { t: "n", text: "길잡이는 조금 불만스러운 표정이었지만, 언제나처럼 작성위원들을 탓하지는 않았다." },
    { t: "label", id: "ch2rvEnd" },
    { t: "dark" },
    { t: "place", img: "assets/scene/국립과학관 하역장 밤.jpg", name: "국립과학관 · 행사 후" },
    { t: "n", text: "황저는 큰 상처를 입고 몸을 추스르고 있었다." },
    { t: "d", who: "황저", text: "이대로 끝낼 순 없어…" },
    { t: "n", text: "그의 손에는 괴악한 그림들이 여전히 힘을 보전한 채 일렁이고 있었다." },
    { t: "d", who: "황저", text: "그래, 아직 기회가." },
    { t: "n", text: "뒤에서 누군가의 찰진 목소리가 들려온다." },
    { t: "masked", name: "제2발톱 카포 콰트로 이창수", who: "이창수", text: "아주 일을 크게 벌여부렸어?" },
    { t: "n", text: "붉은 제복과 이글거리는 지수성도." },
    { t: "d", who: "황저", text: "아… 너는!" },
    { t: "masked", name: "제2발톱 카포 콰트로 이창수", who: "이창수", text: "너…?" },
    { t: "n", text: "그의 표정이 팍 어그러진다." },
    { t: "masked", name: "제2발톱 카포 콰트로 이창수", who: "이창수", text: "하, 살려줄려고 혀도, 카포에게 너라… 아가리를 뽑아야 쓰것제?" },
    { t: "n", text: "화약 냄새를 휘감은 지수성도가 황저의 심장을 꿰뚫는다." },
    { t: "d", who: "황저", text: "컥… 크…" },
    { t: "n", text: "황저의 몸에서 온기가 빠져나간다." },
    { t: "n", text: "축 늘어지는 모습을 보고 그는 미소를 짓는다.." },
    { t: "masked", name: "제2발톱 카포 콰트로 이창수", who: "이창수", text: "흐흐. 수고 많았어잉." },
    { t: "n", text: "그는 바닥에서 황저가 그린 그림들을 쓸어담더니 주머니에 꼬깃꼬깃 집어넣었다." },
    { t: "masked", name: "제2발톱 카포 콰트로 이창수", who: "이창수", text: "이건 잘 쓸게." }
  ]
},

/* ═══════════════ 3장 ═══════════════════════════════════════ */
{
  id: "ch3", no: "3장", title: "대응하지 않는", lead: "kim_taeseong", skip: true,
  img: "assets/scene/P사 광장.jpg",
  place: "P사",
  glassNote: "치우고 난 광장에도 탄 냄새는 남는다.",
  summary: "두 번째 황금교본.",
  pitch: ["P사 한복판에서 창조론자들의 대규모 테러가 벌어진다.", "태성군은 오래 묻어 두었던 기억을 떠올린다.", "두 번째 황금교본이 걸린 자리."],
  scenes: [
    { t: "place", img: "assets/scene/P사 광장.jpg", name: "P사" },
    { t: "n", text: "갑자기 P사 한복판에서 창조론자들의 대규모 테러가 일어난다." },
    { t: "d", who: "창조론자", text: "뼈에서 살을!." },
    { t: "d", who: "창조론자", text: "피에서 구원을!." },
    { t: "battle", foe: "creationist" },

    { t: "recall", name: "김태성 — 준성군", scenes: [
      { t: "n", text: "태성군은 과거 창조론자들에게 극단적인 공격을 계획했던 준성군과의 기억을 떠올린다." },
      { t: "d", who: "김준성", text: "오픈 채팅방에 배리나 폭격기를 보내서 모두를 쓸어버려야해." },
      { t: "d", who: "kim_taeseong", text: "여기서는 할매와 할배를 쓰죠." },
    ]},

    { t: "n", text: "P사 병력과 창조론자들의 대립 속에서, 준성군은 승휘군과 함께 우생회라는 조직을 이끌고 다시 나타나 창조론자들의 병력을 쓸어버린다." },
    { t: "d", who: "김준성", text: "쥐어주는 건 나야." },

    { t: "n", text: "준성군은 태성군에게 무려 200mm 크기의 헤라클레스장수풍뎅이를 주면서 합류를 제안한다." },
    { t: "choice", prompt: "합류 제안을 받아들이겠습니까?", note: "원작은 거절. 선택지를 없애려면 이 장면을 지우세요.", options: [
      { text: "거절한다", goto: "refuse" },
      { text: "…받아든다", goto: "refuse", flag: "took_beetle" }
    ]},
    { t: "label", id: "refuse" },
    { t: "d", who: "kim_taeseong", text: "하지만 이걸 받든 말든 나는 이제 렐상이랑 갈거야." },
    { t: "d", who: "김준성", text: "네 편한대로 하면 되는 거야." },
    { t: "d", who: "김준성", text: "거미줄의 끝에서 우리는 다시 만나게 될테니까." },

    { t: "n", text: "거절하고 얼마 지나지 않아, 황금교본이 우생회 P사 지부에 있다는 정보를 입수하게 된다." },

    { t: "place", img: "assets/scene/P사 우생회.jpg", name: "우생회 P사 지부" },
    { t: "n", text: "지부로 들어온 작성위원들은 황금교본을 찾다가," },
    { t: "d", who: "심승휘", text: "아아, 이 망치를 휘두를 때가 왔군." },
    { t: "n", text: "우생회의 큰망치, 심승휘를 마주하고 추격을 받는다." },
    { t: "battle", foe: "sim_seunghwi" },
    { t: "n", text: "추격을 따돌리고 준성군을 발견한다." },

    { t: "battle", foe: "kim_junseong" },
    { t: "n", text: "전투는 순조롭게 진행되지만, 위기의 순간 준성군은 E.G.O를 '게'화한다." },
    { t: "battle", foe: "kim_junseong_crab", lose: "story",
      endText: "불완전한 '게'화 E.G.O는 그럼에도 작성위원들을 압도한다." },
    { t: "n", text: "'게'화 E.G.O :: 사지동물 김준성은 아직은 많이 불완전했지만, 작성위원들을 충분히 압도했다." },

    { t: "n", text: "그러나 갑자기 나타난 아일군이 준성군을 제압하고," },
    { t: "n", text: "작성위원들에게 황금교본을 돌려준다." },
    { t: "d", who: "데미안 이아일", text: "아직은, 버거워보이네." },
    { t: "d", who: "manager", text: "... 뭐야?" },
    { t: "d", who: "데미안 이아일", text: "노란테, 아직 길을 찾는 법을 모르는구나." },
    { t: "n", text: "아일군의 목적은 대체 뭘까?" },

    { t: "n", text: "아일군이 떠난 직후 김준성은 다시 깨어났다. 하지만 부상이 너무 심해서인지, 무슨 이유에서인지 모르겠으나 작성위원들과 싸우는 걸 포기하고 심승휘와 함께 어디론가 향해가고 있다……" },
    { t: "n", text: "왠지 다시 만날 것 같은 느낌이다." },

    { t: "n", text: "- 새로운 인격 획득 -" },
    { t: "gain", who: "kim_taeseong", star: 3, title: "쥐어진 자" },
    /* 보조 교육위원 지급 — 위치를 옮기거나 지우셔도 됩니다 */
    { t: "n", text: "- 새로운 교육위원 획득 -" },
    { t: "advisor", name: "이형우", title: "N사 이단심문관" },
    { t: "codex", n: 2 }
  ]
},

/* ═══════════════ 3.5장 ═════════════════════════════════════
 *  ■ 곁가지 이야기(.5장)입니다 — side: true
 *      · 3장을 마치면 열립니다
 *      · 건너뛰어도 4장에 갈 수 있습니다
 *      · 마치면 황금교본 한 권
 *      · 싸움이 없습니다
 *
 *  원작 문서에 있는 것은 이 두 문장이 전부입니다.
 *      「N사 중간관리자 이형우는 영덕에서의 밤을 맞아 '짧은시선' 길잡이에게
 *        저녁을 대접하려고 한다. 하지만 너도나도 음식을 준비하기 시작하고
 *        요리대결이 시작된다. 수감자들은 다양한 음식으로 길잡이의 마음을
 *        얻으려 하지만 결국 길잡이는 참께라면 한 봉지와 맥주 한 캔을 마시고
 *        잠들어 버린다.」
 *  그래서 나레이션만 원문대로 옮기고, 대사는 전부 TODO 로 비워 두었습니다.
 *
 *  ■ 이 장의 뼈대는 「무엇을 해도 소용없다」는 농담입니다.
 *    점수는 결말을 바꾸지 않습니다. 맺음말 한 줄과 원고료만 정합니다.
 *    무엇을 내든 길잡이는 참깨라면을 먹고 잠듭니다. 그것이 원작입니다.
 *
 *  ■ 숨겨 둔 사고 셋 — 고르기 전에는 아무 낌새도 없어야 합니다.
 *      · 오이 + 이형우 교육위원        → 이형우가 오이 알레르기
 *      · 포도 + 지원 작성위원 이유건    → 이유건이 포도 알레르기
 *      · 영덕 대게·꽃게 + 김하주 작성위원 → 김하주가 갑각류 알레르기
 *    이유건은 아직 SUPPORTS 에 없습니다. 만들어 넣으면 그때부터 터집니다.
 *    갑각류는 대게와 꽃게 «둘 다» 에 걸어 두었습니다 — 하나만 걸면 앞뒤가 안 맞습니다.
 * ══════════════════════════════════════════════════════════ */
{
  id: "ch3_5", no: "3.5장", title: "영덕의 밤", side: true, skip: true,
  img: "assets/scene/영덕 평상시.jpg",
  place: "영덕",
  glassNote: "영덕의 밤은 여전히 고소하다. 갑판이 또 부엌이 될 것 같다.",
  summary: "차려도 소용없는 상.",
  pitch: ["N사 중간관리자 이형우가 길잡이에게 저녁을 대접하려 한다.", "너도나도 상을 차리기 시작하고, 일은 요리 대결로 번진다.", "차려도 소용없는 상."],
  scenes: [
    { t: "place", img: "assets/scene/영덕 평상시.jpg", name: "영덕 — 메카고질라 갑판" },

    { t: "n", text: "N사 중간관리자 이형우는 영덕에서의 밤을 맞아 '짧은시선' 길잡이에게 저녁을 대접하려고 한다." },
    { t: "d", who: "이형우", text: "길잡이님. 오늘은 제가 상을 좀 봤습니다." },
    { t: "d", who: "guide", text: "…굳이." },
    { t: "d", who: "이형우", text: "영덕까지 왔는데 그냥 지나가면 섭섭하지 않습니까." },
    { t: "d", who: "guide", text: "섭섭한 쪽은 네가 아니고?" },

    { t: "n", text: "하지만 너도나도 음식을 준비하기 시작하고 요리대결이 시작된다." },
    { t: "d", who: "yu_ain", text: "어? 뭐 하시는 거예요? 저도 할래요." },
    { t: "d", who: "이형우", text: "아니, 이건 제가—" },
    { t: "d", who: "song_hamin", text: "이거 찍어도 되죠?" },
    { t: "d", who: "lee_hanbeom", text: "불은 제가 봅니다. 엔진 다루던 손입니다." },
    { t: "d", who: "manager", text: "…이럴 줄 알았어." },
    { t: "n", text: "말릴 새도 없이 갑판이 부엌이 되었다." },

    /* 누구를 세워 두었느냐로 차림이 달라집니다. 여기서 한 번 고칠 기회를 줍니다. */
    { t: "party", text: "누구에게 칼을 쥐어 줄지 정하십시오." },

    { t: "cook",
      judge: "베르렐리우스",
      rounds: 2,
      offer: 5,          // 재료 열셋 중 다섯만 꺼내 놓고, 그중 둘을 고릅니다
      intro: "영덕의 밤. 갑판에 상이 펴진다.",
      pay: 20,
      img:     "assets/scene/영덕 평상시.jpg",       // 상을 차리는 동안
      failImg: "assets/scene/영덕 불타는 중.jpg",    // 상이 한 번 엎어진 뒤로는

      /* ── 재료 ────────────────────────────────────────────
       * name 만 손잡이에 뜹니다. text·judge 는 고른 뒤에 나옵니다.
       * ★ 오이와 포도에 숨겨 둔 사고가 걸려 있습니다.
       *   손잡이와 text 에는 그 낌새를 절대 적지 마십시오. */
      ingredients: [
        { name: "영덕 대게", score: 3,
          text: "영덕까지 와서 이걸 안 올리면 온 뜻이 없다. 김이 오른다.",
          judge: "…그래. 이건 인정하지.",
          withMember: {
            name: "김하주", score: -8,
            head: "상이 엎어진다.",
            text: "한 젓가락 들던 김하주가 그대로 굳는다. 목덜미가 벌겋게 올라온다.",
            say: "…어, 잠깐만요. 이거 좀.",
            reveal: "아무도 몰랐다. 김하주는 갑각류를 먹으면 안 되는 사람이었다.",
            judge: "먹이기 전에 물어는 봤어야지.",
            flag: "갑각류참사"
          } },

        { name: "꽃게", score: 2,
          text: "대게가 없으면 꽃게라도. 껍질 깨는 소리가 요란하다.",
          judge: "손이 많이 가는군.",
          withMember: {
            name: "김하주", score: -8,
            head: "상이 엎어진다.",
            text: "국물을 뜬 김하주의 숟가락이 멈춘다. 얼굴이 부어오르기 시작한다.",
            say: "…이것도 그거였네요.",
            reveal: "아무도 몰랐다. 김하주는 갑각류를 먹으면 안 되는 사람이었다.",
            judge: "게든 새우든, 저 사람 앞에서는 좀 치워라.",
            flag: "갑각류참사"
          } },

        { name: "물가자미", score: 2,
          text: "영덕 사람이면 대게보다 이걸 친다던데. 자신은 없지만 굽는다.",
          judge: "…뼈가 많군. 나쁘진 않아." },

        { name: "문어", score: 2,
          text: "삶는 동안 아무도 말이 없었다. 다리가 오그라드는 것을 다들 보고 있었다.",
          judge: "문어는… 오래 보관하지 않는 것이 좋지…" },

        { name: "오이", score: -1,
          text: "누가 냉장고에서 꺼내 왔다. 상을 초록으로 채우면 그럴듯해 보이기는 한다.",
          judge: "…이걸 왜 올렸지.",
          flag: "오이",
          withAdvisor: {
            name: "이형우", score: -8,
            head: "상이 엎어진다.",
            text: "상을 차린 이형우가 제 손으로 집어 들었다가, 한 입 만에 자리에서 물러난다.",
            say: "…죄송합니다. 잠깐만 나갔다 오겠습니다.",
            reveal: "제가 차린 상이라 말을 못 했다. 이형우는 오이를 못 먹는다.",
            judge: "차린 사람이 못 먹는 상을 차렸군.",
            flag: "오이참사"
          } },

        { name: "포도", score: 1,
          text: "후식이라며 누가 씻어 왔다. 밤바다 앞에서 포도는 조금 뜬금없다.",
          judge: "…밥은 어디 갔나.",
          flag: "포도",
          withSupport: {
            name: "이유건", score: -8,
            head: "상이 엎어진다.",
            text: "거들던 이유건이 한 알을 집어 들고는, 곧 숨을 몰아쉰다.",
            say: "…저, 이거 제가 좀.",
            reveal: "아무도 묻지 않았다. 이유건은 포도를 먹으면 안 되는 사람이었다.",
            judge: "오늘 상은 사람을 골라 가며 쓰러뜨리는군.",
            flag: "포도참사"
          } },

        { name: "냉장고 안쪽의 무언가", score: 0,
          text: "언제부터 있었는지 아무도 모른다. 봉지에는 아무것도 적혀 있지 않다.",
          judge: "……." },

        /* 아래 넷은 사고가 아니라, 그 사람이 있으면 «한마디 하고 지나가는» 것들입니다.
         * 점수는 깎이지 않고 상도 엎어지지 않습니다. react 에 적습니다. */
        { name: "사과", score: 1,
          text: "붉고 반듯한 것이 하나 굴러 나왔다.",
          judge: "…이건 후식인가, 반찬인가.",
          react: [
            { name: "박수오",
              text: "박수오가 그것을 한참 들여다본다.",
              say: "…사과에 먹힌 유리를 아시오?" }
          ] },

        { name: "가지", score: 1,
          text: "물러지기 직전의 것을 겨우 건졌다. 기름을 먹이면 그럴듯해진다.",
          judge: "…흐물거리는군." },

        { name: "바나나", score: 0,
          text: "누가 배 안에서 들고 왔다. 상 위에 놓으니 유난히 노랗다.",
          judge: "여기가 어디라고 생각하나." },

        { name: "냉면", score: 2,
          text: "면을 삶아 찬물에 헹군다. 영덕까지 와서 굳이 이것을.",
          judge: "…차가운 건 좋군.",
          react: [
            { name: "하축론",
              text: "운전석 쪽에서 하축론이 얼굴을 내밀었다가, 도로 집어넣는다.",
              say: "으 나쁜 기억이 떠올라..." }
          ] },

        { name: "치즈가루", score: 1,
          text: "무엇에든 뿌리면 된다는 얼굴로 누가 통을 흔든다.",
          judge: "…뿌린다고 다 되는 건 아니다." },

        { name: "돔배기", score: 2,
          text: "상어고기를 토막 내어 올린다. 이 동네에서는 흔한 상이다.",
          judge: "…제사상에서나 보던 것인데.",
          react: [
            { name: "성시윤",
              text: "성시윤이 젓가락을 내려놓는다.",
              say: "…나쁜 기억이 떠오르는군요." }
          ] }
      ],

      /* ── 솜씨 ────────────────────────────────────────────
       * 사람 열쇠로 적습니다. 점수를 적지 않으면 그 사람이 낀 인격의 별이 점수가 됩니다.
       * 인격 제목으로 적으면 그 인격을 꼈을 때만 쓰입니다 —
       *   "그늘의 아이": { dish: "...", line: "..." }  처럼. */
      cooks: {
        park_suo:     { dish: "정체를 알 수 없는 붉은 국물", line: "이건 먹는 게 아니라 이해하는 겁니다." },
        lee_hanbeom:  { dish: "불맛이 지나치게 강한 구이", line: "화력은 제가 압니다." },
        cha_minjun:   { dish: "모양만은 그럴듯한 한 접시", line: "형, 이거 사진부터 찍어요!" },
        lee_sojeong:  { dish: "차림표까지 만들어 온 정식", line: "설명은 여기 적어 뒀어요." },
        chu_minsu:    { dish: "지시대로 정확히 썬 회", line: "몇 점을 뜰지만 말해 주시오." },
        yu_ain:       { dish: "보기에는 화려한 무언가", line: "자, 오늘의 요리는—" },
        lee_gyeongwon:{ dish: "말없이 끓인 탕", line: "…드세요." },
        seong_siyun:  { dish: "간이 정확히 맞은 조림", line: "계량은 했습니다." },
        song_hamin:   { dish: "먹기보다 찍기 좋은 상차림", line: "일단 그림은 나오네요." },
        kim_taeseong: { dish: "재료를 아까워하다 만 볶음", line: "이거 다 써도 되는 거예요?" },
        kim_haju:     { dish: "그릇까지 골라 담은 한 상", line: "담는 게 반이에요, 반." },
        kim_duhyeon:  { dish: "손질이 지나치게 정교한 회", line: "뼈는 이렇게 발라야 합니다." }
      },
      fallback: { dish: "설명하기 어려운 접시", line: "…일단 만들어는 봤습니다." },

      /* 이형우 교육위원을 세웠으면 — 그가 차린 상이니까 */
      advisor: { name: "이형우", bonus: 2, text: "이형우가 부엌을 돌며 간을 봐 준다. 상이 눈에 띄게 나아진다." },

      /* 점수대별 맺음말. 결말은 어차피 하나입니다. */
      tiers: [
        { over: 12, text: "갑판 위에 제법 그럴듯한 상이 차려졌다. 영덕에서도 이만한 상은 드물 것이다." },
        { over:  6, text: "먹을 만한 것이 몇 가지는 올라왔다. 그만하면 되었다고들 했다." },
        { over:  0, text: "상은 채워졌다. 채워지기만 했다." },
        { over: -99, text: "누구도 이것을 상이라 부르지 않았다." }
      ]
    },

    { t: "n", text: "수감자들은 다양한 음식으로 길잡이의 마음을 얻으려 하지만 결국 길잡이는 참깨라면 한 봉지와 맥주 한 캔을 마시고 잠들어 버린다." },
    { t: "d", who: "guide", text: "…이게 제일 낫군." },
    { t: "d", who: "이형우", text: "길잡이님." },
    { t: "d", who: "yu_ain", text: "저희 세 시간 했는데요." },
    { t: "n", text: "대답은 없었다. 길잡이는 이미 자고 있었다." },

    /* 사고가 있었든 없었든, 여기서부터는 불이 붙습니다 */
    { t: "place", img: "assets/scene/영덕 불타는 중.jpg", name: "영덕 — 갑판, 불붙은 상" },
    { t: "n", text: "그리고 아무도 치우지 않은 냄비가, 혼자 끓기 시작했다." },
    { t: "d", who: "kim_taeseong", text: "…저거 아까부터 불 꺼 놨는데요." },
    { t: "d", who: "lee_hanbeom", text: "물러서십시오." },
    { t: "n", text: "먹다 만 참깨라면이 국물째 일어섰다. 상에 오르지 못한 것들이 그 안에 엉겨 있었다." },
    { t: "battle", foe: "ramen_twisted" },
    { t: "n", text: "냄비가 잠잠해졌다. 길잡이는 그동안에도 깨지 않았다." },
    { t: "d", who: "manager", text: "…이건 못 본 걸로 하자." },

    { t: "n", text: "엎어진 국물 사이에서 무언가가 반짝였다." },
    { t: "d", who: "kim_taeseong", text: "어? 이거 뭐지." },
    { t: "n", text: "태성군이 젓가락으로 건져 올린 것은, 국물에 절어 있는 황금교본이었다." },
    { t: "d", who: "kim_taeseong", text: "이거… 황금교본 아니에요?" },
    { t: "d", who: "lee_hanbeom", text: "라면 안에 들어 있었다고요?" },
    { t: "d", who: "kim_taeseong", text: "그러니까 아까 그게 이것 때문에…" },
    { t: "n", text: "먹다 만 라면이 왜 일어섰는지, 그제야 알 것 같았다." },
    { t: "d", who: "manager", text: "…길잡이는 알고 있었을까." },
    { t: "n", text: "잠든 길잡이는 아무 말도 하지 않았다." },
    { t: "d", who: "kim_taeseong", text: "일단… 닦아서 가져갈게요." },
    { t: "codex", n: "곁가지" },

    { t: "end", text: "3.5장 종료 — 그래도 밤은 지나간다." }
  ]
},

/* ═══════════════ 4장 ═══════════════════════════════════════
 *  초안입니다. 나레이션은 원작 문서 그대로 옮겼고,
 *  원문에 없던 대사만 TODO 로 비워 두었습니다.
 * ══════════════════════════════════════════════════════════ */
{
  id: "ch4", no: "4장", title: "동심이 변하지 않는", lead: "park_suo", skip: true,
  img: "assets/scene/F사 내부.jpg",
  place: "F사",
  glassNote: "진열장의 불은 밤에도 꺼지지 않는다. 화석은 아무것도 묻지 않는다.",
  summary: "세 번째 황금교본. 그리고 극야의 기억.",
  pitch: ["정박지 근처에서 F사의 무료 화석 나눔 행사가 열린다.", "본사에 와서 전시를 구경하라는 초대에 응하면서.", "세 번째 황금교본, 그리고 극야의 기억."],
  scenes: [
    { t: "place", img: "assets/scene/메카고질라 정박지.jpg", name: "메카고질라 정박지" },
    { t: "n", text: "길잡이 베르렐리우스가 잠든 사이, 정박지 근처에서 F사가 진행하는 무료 화석 나눔 행사가 시작된다." },
    { t: "d", who: "로포", text: "하하, 무료 화석 보고 가세요~" },
    { t: "d", who: "로포", text: "희귀한 화석들이 가득합니다~!" },
    { t: "d", who: "kim_taeseong", text: "이거 다 진짜에요?" },
    { t: "d", who: "로포", text: "아 물론이죠." },
    { t: "n", text: "행사를 진행하는 로포는 본사에 와서 전시를 구경할 것을 제안한다." },
    { t: "d", who: "로포", text: "이참에 라거슈타트 여러분들 저희 회사에 와보시는 건 어떤가요?" },
    { t: "d", who: "manager", text: "이런 기회가 또 어디 있겠어." },
    { t: "n", text: "교육에도 좋을 것으로 생각하고, 노란테는 작성위원들과 F사 본사에 방문한다." },

    { t: "place", img: "assets/scene/F사 내부.jpg", name: "F사 본사" },
    { t: "n", text: "로포는 F사의 다양한 화석들을 보여주고, 자신의 피규어 컬렉션을 자랑한다." },
    { t: "d", who: "로포", text: "이건 제가 가장 아끼는 쥬라기공원 한정판 렉시의 올리버쌤입니다! 그리고 이쪽은" },
    { t: "d", who: "로포", text: "제가 지난번에 쥬라기공원 기념품 판매점에서 애걸복걸하여 겨우 얻어낸" },
    { t: "d", who: "로포", text: "소중한 쥬라기월드 블루 입간판이죠 너무 이쁘지 않습니까?" },
    { t: "d", who: "로포", text: "그리고 이쪽으로 오시면 제가 소중하게 생각하는 최공의 수집품인" },
    { t: "d", who: "로포", text: "그리고 이쪽은" },
    { t: "n", text: "로포의 수집품 가운데에는 커다란 수조가 있었다." },
    { t: "d", who: "park_suo", text: "이건 뭐죠?" },
    { t: "n", text: "그 안에 들어 있는 것은, 커다란 빛새우였다." },
    { t: "d", who: "park_suo", text: "새우? 빛새우?" },
    { t: "d", who: "park_suo", text: "과거 S사에 있던 빛새우잖아요." },
    { t: "n", text: "수오군은 미심쩍은 답변을 받는다." },
    { t: "d", who: "로포", text: "아하 이거는 말이죠" },

    /* 회상 */
    { t: "recall", name: "박수오 — 극야", img: "assets/scene/구C사 지하실.jpg", scenes: [
      { t: "n", text: "수오군이 S사를 떠난 뒤, S사는 몰락했다." },
      { t: "n", text: "그 안에 있던 수많은 가상생물들이 풀려나, 도시가 초토화되었다." },
      { t: "n", text: "사람들은 그 밤을 「극야」라 불렀다." },
      { t: "d", who: "로포", text: "그때 거기에 계셨구나!" },
      { t: "n", text: "빛새우는 그곳 현장에서 생포된 개체였던 것이다." },
      { t: "d", who: "park_suo", text: "그런 물건을 왜 수집품으로..." }
    ]},

    { t: "n", text: "로포는 수오군을 따로 불러낸다." },
    { t: "d", who: "로포", text: "그럼 수오군은 그때 S사의 기치에도 동의하는 거네요?" },
    { t: "d", who: "park_suo", text: "그건 그렇.. 소..." },
    { t: "d", who: "로포", text: "S사에서 수오군은 뭘 하고 싶었나요?" },
    { t: "d", who: "park_suo", text: "강한 생명체를 만들고 싶었죠." },
    { t: "d", who: "로포", text: "S사가, 강한 생명체를 만들던가요?" },
    { t: "d", who: "park_suo", text: "S사는,,, 자연에 어울리는 생명체를 만들려고 했죠." },
    { t: "n", text: "S사는 가상생물에게 이야기를 주었다." },
    { t: "n", text: "강한 생명체든, 약한 생명체든, 진화의 이야기속에서 살아숨쉬도록 하는 것이 가장 큰 목표였다." },
    { t: "d", who: "park_suo", text: "그리고 그때 나는 어렸고, 강한 생명체를 동경했죠." },
    { t: "d", who: "로포", text: "F사가 화석을 수집하는 것은, 과거 생명체들을 통해 S사의 특이점을 복원하기 위함이지요." },
    { t: "d", who: "로포", text: "괴수로 설정놀음이나 하는 G사와는 달리, 진정한 최강의 생명체를 만들기 위해서라고." },
    { t: "d", who: "로포", text: "언제까지 바보같은 애들 장난에 있을거에요?" },
    { t: "d", who: "로포", text: "우리는 진짜 과학을 해야되는 거 아닌가요?" },
    { t: "d", who: "park_suo", text: "그건 그렇지만..." },
    { t: "d", who: "로포", text: "S사가 왜 망했습니까?" },
    { t: "d", who: "로포", text: "그런 바보같은 생각 때문에 다른 날개들과 경쟁은 커녕 부서지기만 했잖아요." },
    { t: "d", who: "로포", text: "나는 내가 찾은 새로운 수집품의 진정한 완전생물을 만들겁니다." },
    { t: "n", text: "수오군은 로포의 수집품 속에서 무언가 이상한 것을 발견한다." },
    { t: "d", who: "park_suo", text: "황금 교본..." },
    { t: "n", text: "수오군은 수집품들 사이에서 황금교본을 발견한다." },
    { t: "d", who: "park_suo", text: "우리를 속이려고 한 거에요?" },
    { t: "d", who: "로포", text: "우리는 대화가 좀 될 줄 알았는데..." },
    { t: "d", who: "로포", text: "속이다니요~" },
    { t: "d", who: "로포", text: "이게 진짜 과학이죠." },
    { t: "d", who: "park_suo", text: "이건 그런 곳에 쓰일 물건이 아니에요!" },
    { t: "n", text: "수오군이 황금교본을 향해 손을 뻗는다." },

    { t: "n", text: "황금교본을 발견한 수오군을 막으려다, 둘 사이에 몸싸움이 벌어진다." },
    { t: "d", who: "로포", text: "잠시만!!! 잠시만!!!" },
    { t: "d", who: "park_suo", text: "이 배신자! 넌 과학자도 아니야!" },
    { t: "n", text: "황금교본은 빛새우가 들어 있는 수조에 떨어져 —" },
    { t: "d", who: "park_suo", text: "어?" },
    { t: "n", text: "빛새우와 융합해, 뒤틀려 버린다." },

    { t: "place", img: "assets/scene/F사 내부.jpg", name: "F사 본사 지하" },
    { t: "n", text: "빛새우는 S사의 「극야」를 재현하려는 수준의 난동을 부리며 F사 본사 지하를 쑥대밭으로 만든다." },
    { t: "battle", foe: "geugya_remnant" },
    { t: "battle", foe: "geugya_remnant" },
    { t: "battle", foe: "twisted_shrimp" },
    { t: "n", text: "흔들림이 겨우 멎는다." },
    { t: "d", who: "manager", text: "다들 괜찮아?" },
    { t: "d", who: "로포", text: "이럴수가..." },
    { t: "d", who: "park_suo", text: "진짜 큰일 날 뻔했네." },

    { t: "n", text: "수오군은 기억해낸다. S사의 목적은 결코 최강의 생물을 만들기 위한 것이 아니었다." },
    { t: "n", text: "가상이라지만, 생물들이 조화롭게 살아가는 생태계를 만들어가는 것이었음을." },
    { t: "d", who: "park_suo", text: "너의 그런 낡은 생각으로는 생물은 무슨 돌덩어리 하나 이해할 수 없어, 로포." },
    { t: "d", who: "로포", text: "꼬맹이 주제에!" },
    { t: "n", text: "수오군은 다시 한 번 날아오른다." },
    { t: "n", text: "- 새로운 인격 획득 -" },
    { t: "gain", who: "park_suo", star: 2, title: "S사 콘테스트 참가자" },

    { t: "n", text: "로포는 황금교본을 들고 다시 나타난다." },
    { t: "d", who: "로포", text: "이 물건으로 어떻게든 되겠지!" },
    { t: "d", who: "cha_minjun", text: "뭘 하려는 거지?" },
    { t: "n", text: "로포는 황금교본을 집어삼키더니, 몸이 터질듯이 빛나기 시작했다." },
    { t: "d", who: "manager", text: "그래봤자일거야." },
    { t: "d", who: "song_hamin", text: "그래도 황금교본의 힘을 생각하면..." },
    { t: "n", text: "그러나 교본의 힘을 온전히 받아들이지 못한, 겨우 머리만 목도리 딜로포사우루스로 변한 불완전한 모습이었다." },
    { t: "d", who: "로포", text: "훨씬.. 강해졌다!" },
    { t: "d", who: "chu_minsu", text: "훨씬은 아닌 것 같지만." },
    { t: "battle", foe: "ropo_incomplete" },
    { t: "n", text: "제압당한 로포가 바닥에 쓰러진다." },
    { t: "d", who: "park_suo", text: "허접하구나!" },

    { t: "n", text: "뒤늦게 나타난 길잡이." },
    { t: "d", who: "manager", text: "오래도 잔다~" },
    { t: "d", who: "guide", text: "네가 애들 관리를 조금만 잘 했어도 없었을 일이지만, 말이지." },
    { t: "d", who: "park_suo", text: "죄송합니다." },
    { t: "n", text: "그러나 박수오의 변화된 눈빛을 보며 그래도 길잡이는 살짝 미소를 짓는다.." },
    { t: "d", who: "guide", text: "그래도 소득은..." },
    { t: "d", who: "guide", text: "있었던 것 같군." },
    { t: "n", text: "F사 대표, 엘고가 수행원들과 함께 난장판에 도착한다." },
    { t: "d", who: "guide", text: "이제야, 오십니까?" },
    { t: "d", who: "엘고", text: "연구원 하나가 사고를 쳤다길래 왔을 뿐." },
    { t: "d", who: "guide", text: "우리 애들이 피해를 좀 봤습니다." },
    { t: "d", who: "엘고", text: "우리쪽의 책임만은 아닌 것 같긴 하지만." },
    { t: "d", who: "엘고", text: "이번에는 우리쪽에서 양보하지, 신생 L사에서 황금교본은 가져가되, 저 녀석은 아직 쓸 곳이 있으니 F사에서 데려가겠다." },
    { t: "n", text: "엘고는 쓰러진 로포를 가리켰다." },
    { t: "d", who: "guide", text: "그럼, 그렇게 하지." },
    { t: "n", text: "길잡이는 그렇게 교본을 회수하고, 작성위원들을 혼내며 다시 메카고질라로 돌아간다." },
    { t: "d", who: "guide", text: "수고했다, 노란테." },
    { t: "d", who: "guide", text: "매카고질라로 가자." },
    { t: "codex", n: 3 },

    { t: "place", img: "assets/scene/구C사 지하실.jpg", name: "F사 어딘가" },
    { t: "n", text: "어두운 지하실." },
    { t: "d", who: "로포", text: "엘고님, 제가 잘못했습니다... 제발..." },
    { t: "d", who: "엘고", text: "네 쓸모는 이미 정해졌다." },
    { t: "d", who: "제4발톱 마에스트로", text: "이 녀석인가? 괴수를 만드는 건 잘할지도 모르겠군." },
    { t: "d", who: "로포", text: "엘고님, 제가 잘못했습니다..! 제발...!" },
    { t: "d", who: "로포", text: "한번만! 한번ㅁ..." },
    { t: "d", who: "제4발톱 마에스트로", text: "발톱들과 함께하는 것을 너무 두려워말라고. 너도 네가 필요한 곳에 있는 게 더 행복할테지." },
    { t: "d", who: "엘고", text: "네 수집품은 전부 태워버릴거니까, 그렇게 알고." },
    { t: "d", who: "로포", text: "엘고님, 제가 잘못했습니다..! 제발...!" },
    { t: "end", text: "4장 종료 — 바다가 기다린다." }
  ]
},

/* ═══════════════ 5장 ═══════════════════════════════════════
 *  초안입니다. 원작 문서의 5장 줄거리를 그대로 따라 짜 두었고,
 *  대사는 아직 손볼 여지가 많습니다. 고칠 때는 이 장만 보면 됩니다.
 */
{
  id: "ch5", no: "5장", title: "바다로 갈 수 없는", lead: "seong_siyun", skip: true,
  img: "assets/scene/5장 바다 배경.jpg",
  place: "U사",
  glassNote: "파도 소리가 갑판까지 올라온다. 바다는 여전히 아무 말이 없다.",
  summary: "네 번째 황금교본. 바다 위의 요새와, 바다로 갈 수 없는 사람들.",
  pitch: ["다음 행선지는 바다 위의 요새, U사.", "해양행 소식을 들은 뒤로 노란테는 자꾸 일을 그르친다.", "네 번째 황금교본과, 바다로 갈 수 없는 사람들."],
  require: ["seong_siyun"],         // 이 사람이 편성되어 있어야 들어갈 수 있습니다
  scenes: [
    { t: "place", img: "assets/scene/메카고질라 갑판 낮.jpg", name: "메카고질라 — 개조 중인 갑판" },
    { t: "n", text: "다음 행선지는 바다 위의 요새, U사였다." },
    { t: "n", text: "노란테는 요즘 일을 자꾸 그르쳤다. 서류를 두 번 내고, 이름을 잘못 부르고, 결재를 빠뜨렸다." },
    { t: "d", who: "manager", text: "…미안. 다시 할게." },
    { t: "d", who: "song_hamin", text: "관리자님, 오늘만 세 번째인데." },
    { t: "n", text: "해양으로 간다는 말을 들은 뒤로 계속 그랬다. 본인만 모르는 척했다." },
    { t: "d", who: "manager", text: "…바다가 삼킨 교육위원들도 한 두명이 아닌데, 길잡이는 계속 나를 압박하기만 하고, 나도 어떻게 해야되는지 모르겠다고.." },
    { t: "d", who: "manager", text: "형우도 저렇게 잘하는데 바다에 끌려갔다왔고," },
    { t: "d", who: "manager", text: "유현이도 다른 전 교육위원들도 바다로 끌려가서 어떻게 되었는지 모르겠어. 희준이도... 다 사라졌잖아." },
    { t: "d", who: "manager", text: "나는 이 난간 너머로는 절대 넘어가지 않을거야." },

    { t: "n", text: "그리고 바다를 걱정하는 다른 사람도 있었다." },
    { t: "d", who: "seong_siyun", text: "길잡이님. 들어가기 전에 한 번 더 말씀드릴게요." },
    { t: "d", who: "seong_siyun", text: "바다는, 여러분이 생각하시는 그런 곳이 아닙니다." },
    { t: "d", who: "guide", text: "알고 있다." },
    { t: "d", who: "seong_siyun", text: "알고 계신 걸로는 부족합니다." },
    { t: "d", who: "guide", text: "그럼 네가 아는 만큼 조심하면 되겠군. 일정은 바뀌지 않아." },
    { t: "n", text: "시윤군은 더 말하지 않았다. 계획에 차질이 생기는 것을 가장 싫어하는 사람이었으니까." },
    { t: "d", who: "seong_siyun", text: "작년에 이곳에 왔을 때는," },
    { t: "d", who: "seong_siyun", text: "지금과는 많이 달랐는데..." },
    { t: "d", who: "guide", text: "그래, 네가 본 것이 맞다. 커다란 뒤틀림이 이곳에 도래한 상태지." },
    { t: "d", who: "seong_siyun", text: "그걸 알면서... 지금의 라거슈타트는 이곳을 넘어서기에는 너무 약해요." },
    { t: "d", who: "guide", text: "네 말이 틀리지 않았을 수도 있지." },
    { t: "d", who: "seong_siyun", text: "그럼 어째서...?" },
    { t: "d", who: "guide", text: "한때는 나도 그런 생각을 했단다. 작성위원들이, 교육위원들이 충분히 성장해서 내가 필요없는 날이 올거라고." },
    { t: "d", who: "seong_siyun", text: "그래요, 몇년은 더 준비해야되는 일이라고요. 바다는... 그렇게 쉬운 곳이 아니라고요." },
    { t: "d", who: "guide", text: "그리고 그때가 되면 여기에 다시 올 것이라고." },
    { t: "d", who: "guide", text: "넘어서지 못하면," },
    { t: "d", who: "guide", text: "우리는 여기서 계속 발을 동동 구르고만 있겠지." },

    { t: "place", img: "assets/scene/5장 바다 배경.jpg", name: "U사 — 뒷골목" },
    { t: "n", text: "U사는 바다 위에 지어진 요새였다. 그리고 그 요새를 둘러싼 대양에는" },
    { t: "n", text: "바다와 자연을 사랑하는 온갖 범죄조직들이 떠 있었다." },
    { t: "d", who: "manager", text: "범죄조직?" },
    { t: "d", who: "lee_hanbeom", text: "이 U사의 뒷골목을 쥔 건 제3발톱, 「현생동물 카르텔」이랍니다." },
    { t: "d", who: "lee_hanbeom", text: "발톱들이라고 부르는 범죄조직은, U사, F사 같은 날개들의 영향권 밖에서 범죄를 일삼는 놈들이죠." },
    { t: "d", who: "kim_taeseong", text: "현생동물…? 그럼 우리 쪽 얘기는 아예 안 통하는 거네요." },
    { t: "d", who: "lee_hanbeom", text: "멸종한 건 취급 안 한다더군요. 취향 참." },
    { t: "d", who: "kim_taeseong", text: "우리는 뭘 하면 되나요?" },
    { t: "d", who: "lee_hanbeom", text: "우리 사전 조사팀, 비포팀이 이미 투입되어 있습니다. 위치를 알아내면, 우리에게 연락하겠죠." },

    { t: "n", text: "L사 비포 팀의 윤하군이 U사에 숨겨진 황금교본의 위치를 알아내는 데 성공했다는 연락이 왔다." },
    { t: "n", text: "다만 연락은 거기서 끊겼다." },
    { t: "d", who: "manager", text: "…윤하야?" },
    { t: "n", text: "연락이 온 곳에 도착했을 때, 윤하는 제3발톱의 조직원들에게 둘러싸여 있었다." },
    { t: "d", who: "정윤하", text: "관리자님! 저 괜찮아요! 괜찮은데—" },
    { t: "d", who: "정윤하", text: "이 사람들이 자꾸 저더러 곤충학을 전공하래요!" },
    { t: "d", who: "chu_minsu", text: "그건 안 괜찮은데." },
    { t: "d", who: "kim_taeseong", text: "윤하형, 내가 왔어!" },
    { t: "d", who: "lee_hanbeom", text: "일단, 윤하군을 구하는 것부터 하죠." },
    { t: "battle", foe: "cartel_thug" },
    { t: "battle", foe: "cartel_thug" },
    { t: "battle", foe: "cartel_capo" },

    { t: "n", text: "카르텔을 제압하고 윤하군을 구출하는 데 성공했다." },
    { t: "d", who: "정윤하", text: "교본은 여기 없어요. 바다 한가운데, 구 핀벤져스 지부예요." },
    { t: "d", who: "lee_hanbeom", text: "역시 그랬군요." },
    { t: "d", who: "정윤하", text: "발톱들의 추격이 이어질거에요." },
    { t: "d", who: "lee_hanbeom", text: "그것 역시 예상했습니다." },
    { t: "d", who: "정윤하", text: "이제 그들의 눈에 띄는 행동을 하면, 어김없이 찾아와서 훼방을 놓을 겁니다." },
    { t: "d", who: "lee_hanbeom", text: "그것도, 뻔하죠." },
    { t: "d", who: "lee_hanbeom", text: "일단 네가 말한 지부로 가보는 게 좋겠네요." },

    { t: "place", img: "assets/scene/대양 구 핀벤져스 지부.jpg", name: "대양 — 구 핀벤져스 지부" },
    { t: "n", text: "지부는 L사 인원들이 도착하자마자, 아니 들어가기 직전에." },
    { t: "n", text: "거대한 모사사우루스에게 한입에 꿀꺽 삼켜져 버렸다." },
    { t: "d", who: "kim_duhyeon", text: "…방금." },
    { t: "d", who: "kim_duhyeon", text: "건물이. 통째로." },
    { t: "d", who: "park_suo", text: "저건 현생종이 아니야." },
    { t: "d", who: "seong_siyun", text: "…." },

    { t: "d", who: "이형우", text: "시윤군. 저거, 나 예전에 U사에서 본 적 있어." },
    { t: "d", who: "seong_siyun", text: "일단 적어도, 일반적인 현상은 아니군요." },
    { t: "d", who: "이형우", text: "N사의 연구원들이 대규모로 투입된 작전이었지." },
    { t: "d", who: "seong_siyun", text: "저건, 일종의 뒤틀림이에요. 형우님. 회상 따위를 할 때가..." },
    { t: "recall", name: "이형우 — 아라온호", img: "assets/scene/아라온호 조우.jpg", scenes: [
      { t: "n", text: "N사에서 선원들을 납치해 해양으로 향하는 배를 몰던 사람이 있었다." },
      { t: "d", who: "이형우", text: "강호영. 그 사람은 아라온호를 타고" },
      { t: "d", who: "이형우", text: "극지에 남아 있다는 모사사우루스를 쫓았어." },
      { t: "n", text: "돌아온 사람은 아무도 없었다. 배가 돌아왔다는 기록만 남았다." },
      { t: "d", who: "이형우", text: "N사에서는 그런 일들을 많이 후원했고, 많은 사람들이 해양학으로 빠져들었지." },
    ]},
    { t: "d", who: "seong_siyun", text: "그런 이야기, 저는 안 믿습니다." },
    { t: "d", who: "이형우", text: "나도 안 믿었지." },
    { t: "d", who: "seong_siyun", text: "지금은 형우 교육위원님도 여기 계시잖아요. 그거면 됐죠." },
    { t: "d", who: "이형우", text: "그런거겠지...?" },

    { t: "place", img: "assets/scene/메카고질라 정박지.jpg", name: "U사 — 포구의 밥집" },
    { t: "n", text: "한범군과 두현군은 돔베기에 막걸리 한잔을 때리려던 참이었다." },
    { t: "d", who: "lee_hanbeom", text: "이거, 상어입니다. 상어." },
    { t: "d", who: "kim_duhyeon", text: "형, 저 이런 거 처음 먹어봐요." },
    { t: "d", who: "lee_hanbeom", text: "어서 한 점씩 먹죠." },
    { t: "d", who: "lee_hanbeom", text: "기다리는 게 있으니까요." },
    { t: "n", text: "그리고 냄새를 맡고 바다 건너에서 무언가가 쫓아왔다." },
    /* 이서진의 곡은 그의 첫 대사부터 (사용자 지침 2026-11-26). 전투에 들어서도
     * FOES.lee_seojin_shark 의 bgm 이 같은 곡을 가리켜 끊기지 않고, 그가 바다로
     * 돌아간 뒤(아래 «이겼군요») 비전투로 물립니다. */
    { t: "d", who: "제3발톱 작은형님 이서진", text: "…상어고기 냄새가 나는데.", bgm: "이서진" },
    { t: "d", who: "lee_hanbeom", text: "왔군요." },
    { t: "d", who: "제3발톱 작은형님 이서진", text: "상을 차렸으면 값을 치러야지." },
    { t: "n", text: "제3발톱 작은형님이자, 현생동물 카르텔 어류파의 두목, 이서진이었다." },
    { t: "battle", foe: "lee_seojin_shark", lose: "story",
      endText: "상어 지식이 머릿속으로 밀려 들어온다. 이대로는 전부 처형당한다." },
    { t: "n", text: "이서진의 공격으로 거의 전멸에 가까운 피해를 입었고," },
    { t: "n", text: "교육위원이고 작성위원이고 할 것 없이 모두 쓰러져버렸다." },
    { t: "d", who: "manager", text: "…첨삭을 한 번만 더 하면..." },
    { t: "d", who: "제3발톱 작은형님 이서진", text: "뭔가 이 시계가 돌아가면 다시 다 일어나는 것 같은데?" },
    { t: "d", who: "제3발톱 작은형님 이서진", text: "신기한 능력이지만, 이제 재미가 없어." },
    { t: "d", who: "seong_siyun", text: "그건 안돼... 노란테님은..." },
    { t: "n", text: "이서진은 점점 노란테를 향해 다가왔고," },
    { t: "n", text: "결국 노란테 앞에 왔다." },
    { t: "d", who: "lee_hanbeom", text: "노란테, 머리에 있는 시계 뒤쪽을 보면, 숨겨진 버튼이 있습니다." },
    { t: "d", who: "manager", text: "…자폭이야...?" },
    { t: "d", who: "lee_hanbeom", text: "그리고 다른 세계선의 라거슈타트가 이어가겠죠. 이것까지가, 우리가 예상한 이야기입니다." },
    { t: "d", who: "제3발톱 작은형님 이서진", text: "뭘 쫑알거리는 거야?" },
    { t: "n", text: "그때 낯선 목소리가 끼어들었다." },
    { t: "d", who: "과학드림", text: "잠깐. 그 영상, 제가 좀 찍어도 될까요?" },
    { t: "d", who: "제3발톱 작은형님 이서진", text: "…." },
    { t: "d", who: "과학드림", text: "「상어를 지키자면서 상어를 잡아먹는 조직」. 조회수 잘 나오겠는데요." },
    { t: "n", text: "쪽빛 유튜버였다." },
    { t: "d", who: "제3발톱 작은형님 이서진", text: "아니, 과학드림 선생님, 여기는 어쩐 일로..." },
    { t: "d", who: "과학드림", text: "제가 이쪽에 볼 일이 있어서요." },
    { t: "d", who: "제3발톱 작은형님 이서진", text: "쳇, 제3발톱은 반드시 기억한다. 나중에 꼭 갚게 될 거야." },
    { t: "n", text: "이서진은 다시 바다로 돌아갔다." },
    { t: "d", who: "lee_hanbeom", text: "이겼군요. 이 개입은 예상하지 못했지만.", bgm: "비전투" },   // 이서진의 곡은 여기까지
    { t: "d", who: "kim_duhyeon", text: "…무력으로 이긴 게 아니잖아." },
    { t: "d", who: "lee_hanbeom", text: "이긴 건 이긴 거야..." },

    { t: "place", img: "assets/scene/메카고질라 갑판 밤.jpg", name: "메카고질라 — 밤" },
    { t: "n", text: "시윤군은 아라온호 이야기를 믿지 않았다." },
    { t: "d", who: "seong_siyun", text: "극지에 모사사우루스를 찾아다니는 배라니, 그런 게 어디 있습니까." },
    { t: "n", text: "그러나 노란테는 잠을 이루지 못했다. 배가 사람을 싣고 나가서, 사람 없이 돌아왔다는 대목에서." },
    { t: "d", who: "manager", text: "…선원들은, 어디로 간 거지. 잠 안오게 무서운 이야기네." },
    { t: "d", who: "seong_siyun", text: "뭘 그런걸 무서워해요?" },
    { t: "d", who: "manager", text: "…그런 거지? 괜히 불안하네.." },
    { t: "d", who: "seong_siyun", text: "그래도 여기까지 왔잖아요. 할 수 있어요." },

    { t: "place", img: "assets/scene/아라온호 조우.jpg", name: "대양 — 조우" },
    { t: "n", text: "다음날, 쪽빛 유튜버가 모사사우루스 영상을 만들겠다며 L사에 협력을 요청해 왔다." },
    { t: "d", who: "과학드림", text: "자료조사는 여러분이 제일 잘하시잖아요." },
    { t: "d", who: "manager", text: "그렇긴 하죠?" },
    { t: "n", text: "곧 메카고질라는 모사사우루스와, 그리고 그것을 쫓던 아라온호와 마주쳤다." },
    { t: "d", who: "manager", text: "…아라온호." },
    { t: "d", who: "이형우", text: "…저 배야." },
    { t: "d", who: "강호영", text: "형우냐." },
    { t: "d", who: "강호영", text: "내려와. 여기가 네 자리다." },
    { t: "d", who: "이형우", text: "아니에요." },
    { t: "d", who: "seong_siyun", text: "듣지 마세요!" },
    { t: "d", who: "강호영", text: "네가 있어야 할 곳은 여기다!" },
    { t: "d", who: "이형우", text: "...하지만" },
    { t: "d", who: "강호영", text: "하지만 뭐?" },
    { t: "d", who: "이형우", text: "이제 해양의 일을 더 하고 싶지 않아요." },
    { t: "d", who: "강호영", text: "그들이 너를 약하게 만들었구나. 이 모사사우루스가 보이지 않아?" },
    { t: "d", who: "이형우", text: "…하지만..." },
    { t: "d", who: "강호영", text: "여기가. 네가 있을 자리란다 형우야. 이 안이... 이 강대한 괴수가..." },
    { t: "d", who: "강호영", text: "너의 진정한 자리라고." },
    { t: "n", text: "이형우는 아라온호 선장 강호영에게 선동되어 해양으로 떨어졌다.", fx: "splash" },
    { t: "d", who: "강호영", text: "너를 깎아내라!" },
    { t: "d", who: "seong_siyun", text: "형우 씨!" },
    { t: "n", text: "시윤군이 뛰어들려는 것을, 관리자가 막아섰다." },
    { t: "d", who: "manager", text: "안 돼. 들어가면 안 돼." },
    { t: "d", who: "seong_siyun", text: "…비키세요." },
    { t: "d", who: "manager", text: "안 된다고!" },
    { t: "n", text: "그것은, 모두가 알았고, 시윤군도 알았다." },

    { t: "place", img: "assets/scene/아라온호 조우.jpg", name: "대양 — 모사사우루스" },
    { t: "n", text: "어느새 강호영과 하나가 된 모사사우루스는, 이형우와 이유현과 선원들을 융합한 채 뒤틀려 있었다." },
    { t: "n", text: "황금교본은 그만큼 위험한 물건이었다." },
    { t: "d", who: "과학드림", text: "…이대로는 영상을 못 만듭니다." },
    { t: "d", who: "guide", text: "그럼 만들 수 있게 만들어야지요." },
    { t: "battle", foe: "fused_yunhuijun" },
    { t: "d", who: "강호영", text: "네 탓이군, 성시윤." },
    { t: "battle", foe: "fused_ihyeongwu" },
    { t: "d", who: "강호영", text: "네 탓이군, 성시윤." },
    /* 성시윤이 「아라온호 선장」을 끼고 있으면 대사가 통째로 바뀝니다.
     * 선장의 자리를 제 것으로 받아들인 사람은 이 말에 눌리지 않습니다. */
    { t: "d", who: "seong_siyun", text: "…그만해.",
      alt: [ { when: { equip: { who: "seong_siyun", titleHas: "아라온호 선장" } },
               text: "아니, 모든 것은 내 덕이다." } ] },
    { t: "d", who: "kim_haju", text: "듣지 마요, 시윤 씨." },
    { t: "d", who: "lee_sojeong", text: "저 사람 말은 원래 저래요. 사람을 배에 태우려면 저렇게 말해야 되거든요." },
    { t: "n", text: "L사 인원들의 배려와 이해 속에서, 시윤군은 조금씩 자기 자리를 찾아갔다." },
    { t: "battle", foe: "twisted_mosasaur" },

    { t: "n", text: "그리고 마침내, 노란테는 난간을 넘었다." },
    { t: "d", who: "manager", text: "형우야. 손." },
    { t: "d", who: "이형우", text: "…관리자님?" },
    { t: "d", who: "manager", text: "손 달라고!" },
    { t: "n", text: "노란테는 이형우의 손을 잡아 메카고질라로 끌어올리는 데 성공했다." },
    { t: "n", text: "그리고 시윤군을 도와, 뒤틀린 모사사우루스를 원래의 모습으로 다시 그려냈다." },
    { t: "d", who: "seong_siyun", text: "…선장님." },
    { t: "d", who: "강호영", text: "승선을, 환영한다." },
    { t: "d", who: "강호영", text: "아니, 내가 환영 받아야겠구나." },

    { t: "n", text: "- 새로운 인격 획득 -" },
    { t: "gain", who: "seong_siyun", star: 2, title: "L사 부작성위원장" },
    { t: "n", text: "- 새로운 교육위원 획득 -" },
    { t: "advisor", name: "강호영", title: "U사 해양의 왕" },
    { t: "codex", n: 4 },

    { t: "place", img: "assets/scene/메카고질라 갑판 낮.jpg", name: "메카고질라 — 갑판" },
    { t: "d", who: "과학드림", text: "이번 영상은 대박입니다. 제가 장담하죠." },
    { t: "d", who: "guide", text: "그 말을 믿어도 되나요?" },
    { t: "d", who: "과학드림", text: "쪽빛은 거짓말을 안 합니다." },
    { t: "n", text: "노란테는 난간에 기대어 바다를 오래 내려다보았다. 이제는 볼 수 있었다." },
    { t: "end", text: "5장 종료 — 다음 시즌을 기대해주세요." }
  ]
},

/* ═══════════════ 5.5장 ═════════════════════════════════════
 *  ■ 곁가지 이야기(.5장) — side: true
 *      · 5장을 마치면 열립니다 · 건너뛰어도 6장에 갑니다 · 마치면 황금교본
 *
 *  원작 문서에 있는 것은 두 문단입니다. 나레이션은 그대로 옮겼고,
 *  원문에 없던 대사만 TODO 로 비워 두었습니다.
 *
 *  ■ 이 장의 뼈대는 제목 그대로 「육참골탄」입니다.
 *    살을 내주고 뼈를 끊는다 — 포격을 맞은 쪽이 화를 내며 쳐들어갔는데,
 *    맞은 이유가 그쪽이 우리 대신 더 큰 것을 막고 있었기 때문이었다는 이야기.
 *    끝까지 «누가 나쁜 놈인가» 를 틀리게 잡고 가야 반전이 삽니다.
 *
 *  ■ 원작에서 바꾼 것 (2026-08-25 사용자 결정)
 *    · 이단심문관 «엑따» 는 뺍니다.
 *    · 북부 총기 협회 대장은 «경성피스톨». 원작에 없던 인물입니다.
 *      본부 끝에 없다가, 데스리퍼를 잡은 뒤에 나타나 까닭을 밝힙니다 —
 *      「그 끝에 있던 것은 우두머리가 아니었다」는 원작을 지키려는 것입니다.
 *    · 오르도제노스는 이름 없는 무리로 둡니다.
 *      처음 만날 때는 who 를 "???" 로 두고, 밝혀진 뒤부터 "오르도제노스" 로 적습니다.
 *      이름이 밝혀지는 자리는 아래 «이름이 붙는 자리» 표시가 있는 곳입니다.
 * ══════════════════════════════════════════════════════════ */
{
  id: "ch5_5", no: "5.5장", title: "육참골탄", side: true, skip: true,
  img: "assets/scene/G사 골목.jpg",
  place: "G사 외곽",
  glassNote: "포탄 자국이 아직 메워지지 않았다.",
  summary: "살을 내주고 뼈를 끊는다.",
  pitch: ["다음 황금교본을 찾아 G사 둥지로 향하는 메카고질라.", "괴수들의 기업을 앞두고 승무원들은 저마다 들떠 있다.", "살을 내주고 뼈를 끊는다."],
  scenes: [
    { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 내부" },
    { t: "n", text: "G사 둥지로 다음 황금교본을 찾으러 가는 메카고질라와 승무원들." },
    { t: "d", who: "guide", text: "다음 목적지는, G사다." },
    { t: "d", who: "guide", text: "다들 그렇게 괴물딱지들을 좋아하니, 들어는 봤겠지." },
    { t: "d", who: "kim_duhyeon", text: "G사로 간다고요? 그럼 가메라하고, 토쿠르 막토하고... 또..." },
    { t: "d", who: "cha_minjun",  text: "너무 재미있겠다!! 괴수들의 기업이잖아요!" },
    { t: "d", who: "cha_minjun",  text: "경원군이 좋아하는 고질라도 볼 수 있겠네요!" },
    { t: "d", who: "lee_gyeongwon", text: "맞아요, 그렇겠...죠..." },

    /* ── 포격 ─────────────────────────────────────────── */
    { t: "place", img: "assets/scene/공격받은 메카고질라.jpg", name: "G사 외곽 — 상륙 지점" },
    { t: "n", text: "메카고질라가 흔들린다.", shake: true },
    { t: "n", text: "대구경 화포가 발사되는 소리가 들리고, 조금 뒤에" },
    { t: "n", text: "쿵. 쿵.", shake: "hard" },
    { t: "n", text: "포탄이 날아와 메카고질라에 꽂힌다.", shake: "hard" },
    { t: "d", who: "cha_minjun",  text: "이게 무슨 소리지...?" },
    { t: "d", who: "lee_hanbeom", text: "정비가 필요할 것 같군요." },
    { t: "d", who: "guide", text: "또 일정이 늦어지는군." },
    { t: "d", who: "guide", text: "또 어떤 잡배놈들이..." },
    { t: "d", who: "lee_hanbeom", text: "일단, 저희 멈춰서 정비에 들어가야할 것 같습니다." },
    { t: "n", text: "G사 외곽에 상륙한 메카고질라는 포격을 맞고 잠시 정비에 들어간다." },
    { t: "d", who: "lee_hanbeom", text: "문제가 많군요." },
    { t: "d", who: "chu_minsu",   text: "수리비가 많이 나오지는 않을까...?" },
    { t: "d", who: "guide", text: "또 공금을 써야하는 것은 아니라고 말해줬으면 하는데..." },
    { t: "d", who: "manager", text: "일단 메카고질라를 공격한 범인을 찾아야 포격도 멈출 것 같네." },
    { t: "n", text: "L사 인원들은 그 범인을 찾아 내린다." },
    { t: "place", img: "assets/scene/G사 골목.jpg", name: "G사 골목" },

    /* ── ??? 와의 첫 조우 — 먼저 싸우고, 그 다음에 오해가 풀린다 ──
     * 아직 이름을 밝히지 않습니다. who 를 "???" 로 둡니다. */
    { t: "n", text: "길 한가운데, 중장갑을 입은 병력이 나타난다." },
    /* I사 인격을 낀 사람이 편성에 있으면 «그 사람이» 한마디 받습니다 */
    { t: "d", who: "park_suo", text: "I사...?",
      extra: [ { when: { titleHas: "I사" }, text: "역시 그랬군요." } ] },
    { t: "d", who: "???",      text: "신원을 밝혀라, 밝히지 않으면 즉각 사살하겠다." },
    { t: "n", text: "정체불명의 병력이 총구를 우리쪽으로 겨눈다." },
    { t: "d", who: "manager",  text: "저, 우리 말로하면 안될까?" },

    /* 각본 전투입니다. 이기는 싸움이 아니라, 서로 오해했다는 것을 보여 주는 자리입니다.
     * 체력이 20% 아래로 떨어지면 저쪽이 손을 놓고 endText 가 나옵니다. */
    { t: "battle", foe: "unknown_squad", lose: "story",
      endText: "상대가 총을 내린다. 처음부터 겨누고 있던 것은 이쪽이 아니었다." },

    { t: "d", who: "???",      text: "뭐야, 총기협회 놈들이 아니었잖아." },
    { t: "d", who: "lee_hanbeom", text: "우리는 라거슈타트의 작성위원들이에요. 왜 총을 쏜 거죠?" },
    { t: "d", who: "???",      text: "이곳에 위험한 괴수가 풀려났기 때문이지." },
    { t: "d", who: "park_suo", text: "... 당신들 오르도제노스군요." },

    /* ── 이름이 붙는 자리 ─────────────────────────────
     * 여기서부터 who 를 "오르도제노스" 로 적습니다. */
    { t: "n", text: "인류제국 이단심문소의 제노스 — 외계생물 — 전담부서, 오르도제노스." },
    { t: "d", who: "오르도제노스", text: "그렇다, 우리는 I사의 포획2팀 오르토제노스." },
    { t: "d", who: "yu_ain",  text: "길고 거창한 이름이네요." },
    { t: "d", who: "오르도제노스", text: "G사 놈들, 우리에게 크로스오버를 하자고 해놓고, 정작 자기들은 날랐어." },
    { t: "n", text: "G사에서 작품에 크로스오버를 하자는 제안을 해서 G사 둥지로 이주했지만, 정작 제작이 취소되는 바람에 발이 묶여버린 형국이었다." },
    { t: "d", who: "오르도제노스", text: "괴수는 탈출했고, 이 지역 민병대는 우리에게 계속 총을 겨누고 있고," },
    { t: "d", who: "오르도제노스", text: "괴수를 두고 가는 것은 금기이니, 달리 방법도 없지." },
    { t: "d", who: "kim_duhyeon", text: "크로스오버가 취소...?" },
    { t: "d", who: "manager",  text: "전부터 기대하던 이벤트였는데..." },
    { t: "d", who: "song_hamin",  text: "그보다, 중갑이 잘 보이게 좀 각도 좀 만들어봐요." },

    /* ── 화살이 엉뚱한 곳을 가리킨다 ───────────────────── */
    { t: "d", who: "오르도제노스", text: "아마도 그쪽의 거대 강철 괴수를 공격한 것은 총기협회 놈들일 겁니다." },
    { t: "d", who: "오르도제노스", text: "우리와도 그렇고, 우리 일을 방해하는 것도 그렇고." },
    { t: "d", who: "오르도제노스", text: "이 지역에서 그런 일을 벌일 놈들도 그놈들 뿐이죠." },
    { t: "d", who: "manager", text: "정황이 그렇다고 말해주네요." },
    { t: "d", who: "lee_sojeong", text: "총기협회가요...? 좀 이상한데." },
    { t: "d", who: "manager",  text: "일단 그쪽으로 가보자, 뭔가 단서를 찾을 수 있겠지...." },

    /* ── 본부 습격 ────────────────────────────────────── */
    { t: "place", img: "assets/scene/G사 골목.jpg", name: "북부 총기 협회 본부" },
    /* 총기 협회 인격을 낀 사람이 있으면 «그 사람이» 알아봅니다.
     * 「북부」에 매이지 않도록 시너지와 같은 말로 찾습니다. */
    { t: "n", text: "L사는 북부 총기 협회의 본부로 쳐들어갔다.",
      extra: [ { when: { titleHas: "총기 협회" }, text: "낯익은데..." } ] },
    { t: "battle", foe: "nbga_gunner" },
    { t: "d", who: "경성피스톨", text: "이건 누구야, 우리 영역에 발을 들이다니, 썩 꺼져!" },
    { t: "d", who: "kim_taeseong", text: "얼굴도 안 비치고, 이런 사람들을 겁쟁이라고 하죠?" },
    { t: "d", who: "경성피스톨", text: "중화기를 준비해라." },
    { t: "battle", foe: "nbga_heavy" },
    { t: "d", who: "lee_sojeong", text: "잠깐, 뭔가 이상해." },
    { t: "d", who: "seong_siyun", text: "저쪽, 제대로 싸우고 있지 않잖아요?" },

    /* ── 반전 ─────────────────────────────────────────── */
    { t: "n", text: "그 끝에 있던 것은 북부 총기 협회의 우두머리가 아니었다." },
    { t: "d", who: "경성피스톨", text: "뒤에서 공격을, 지금 상황이 어떤지 알기나 해?." },
    { t: "d", who: "seong_siyun", text: "하, 역시 그랬군요." },
    { t: "d", who: "manager",  text: "일단 저 괴물부터 정리하자...." },
    /* 티라니드는 골목까지 나와 있습니다 — 공격받은 G사 골목에서 붙습니다 */
    { t: "place", img: "assets/scene/공격받은 G사 골목.jpg", name: "공격받은 G사 골목" },
    { t: "battle", foe: "deathleaper" },

    { t: "n", text: "I사의 암살자형 티라니드, 데스리퍼." },
    { t: "d", who: "park_suo", text: "이건, I사 포획팀이 찾전 그 녀석이군요." },

    /* ── 경성피스톨이 나타나 까닭을 밝힌다 ───────────────── */
    { t: "d", who: "경성피스톨", text: "뭐야, 그런거였어? I사 놈들 물건이었다고?" },
    { t: "n", text: "그저 북부 총기 협회는 민간 지역으로 들어오는 티라니드를 제압하고 있던 것이었다." },
    { t: "d", who: "경성피스톨", text: "사과하겠네, 우리는 또다른 거대 괴수인줄로만 알았어." },
    { t: "d", who: "driver", text: "또 메카고질라가 망가졌어." },
    { t: "d", who: "manager", text: "아, 아니에요, 뭐 그런 실수 할 수도 있죠." },
    { t: "d", who: "오르도제노스", text: "우리가 찾던 게 같은 것이었다니." },
    { t: "d", who: "경성피스톨", text: "미안하게 됐소, 깡통 양반." },
    { t: "d", who: "kim_haju",  text: "뭔, 결국 다 착한 사람들이었네." },
    { t: "d", who: "경성피스톨", text: "사과의 의미라고 하면 뭐하지만, 우리가 본부에 보관하던 비급 같은 건데, 이걸 주겠네.." },
    { t: "d", who: "kim_taeseong", text: "황금교본...?" },
    { t: "d", who: "manager", text: "이거, 너무 흔한 거 아니야?" },
    { t: "d", who: "manager", text: "뭐 아무렴, 우리에게 좋은 게 좋은 거겠지?" },
    { t: "n", text: "I사 포획팀과 총기협회의 사람들이 한 잔 하는 동안, 관리자는 작성위원들을 데리고 메카고질라로 돌아갔다." },

    { t: "codex", n: "곁가지" },

    { t: "end", text: "5.5장 종료 — 육참, 골 탄!." }
  ]
}

,

/* ══════════════════════════════════════════════════════════
 *  6장 — 이경원 / G사 / 기대가 어긋나는
 * ----------------------------------------------------------
 *  이 장의 축은 제목 그대로입니다. 세 번 어긋납니다.
 *
 *    L사      돈 주고 계약했으니 받으면 끝  →  줄 사람이 죽어 있다
 *    경원군   안 좋아한다고 해 놓고        →  죽었다는 말에 무너진다
 *    세리자와 경원군이 좋아해 주기를        →  끝내 받지 못한다
 *
 *  ■ 세리자와는 한 번도 «지금» 나오지 않습니다.
 *    이미 죽은 사람이고, 회상으로만 목소리가 남아야 어긋남이 삽니다.
 *    나중에 고칠 때도 그를 살려 내지 마십시오.
 *
 *  ■ 괴수를 셋으로 갈라 두었습니다
 *    A  빠르고 무르다      잡졸
 *    B  느리고 두껍다      잡졸
 *    C  길잡이를 기다리는 자리. 이길 수 없습니다 (lose:"story")
 *    A·B 를 번갈아 세워 «또 같은 것» 이라는 느낌을 덜었습니다.
 *
 *  ■ 이 장에서 처음 쓰는 틀 두 가지
 *    { t: "ally", join: "베르렐리우스" }   조력자가 넷째로 선다 (data/allies.js)
 *    joinIn                                 적 체력이 내려가면 다른 것이 끼어든다
 *
 *  ■ 잡담
 *    extra / alt 로 «그 사람이 편성에 있을 때만» 나오는 줄을 깔아 두었습니다.
 *    비중이 적은 위원들 위주입니다 — 소정양·민수군·아인군·하민군·하주양·시윤군·한범군.
 *    편성을 바꿔 가며 다시 읽을 거리로 둔 것이니, 이야기의 뼈대에는 걸지 마십시오.
 * ══════════════════════════════════════════════════════════ */
{
  id: "ch6", no: "6장", title: "기대가 어긋나는", lead: "lee_gyeongwon", skip: true,
  img: "assets/scene/모나크 저택.jpg",
  place: "G사",
  glassNote: "불을 꺼 두어도 이 집은 비싸 보인다.",
  summary: "다섯 번째 황금교본. 괴수의 기업과, 이미 끝나 있던 장례식.",
  pitch: ["창밖으로 도시가 물러나고 커다란 것들의 그림자가 늘어선다.", "G사와 연이 닿는 작성위원은 경원군뿐이다.", "다섯 번째 황금교본과, 이미 끝나 있던 장례식."],
  require: ["lee_gyeongwon"],       // 이 장은 경원군의 차례입니다
  scenes: [

  /* ── 메카고질라 안 ─────────────────────────────────────── */
  { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 · 이동 중" },
  { t: "n", text: "창밖으로 도시가 물러나고, 대신 커다란 것들의 그림자가 늘어서기 시작했다." },
  { t: "d", who: "lee_gyeongwon", text: "혹시, 작성위원 중에 G사와 관련 있는 사람… 없나요…" },
  { t: "n", text: "아무도 손을 들지 않았다. 경원군은 그럴 줄 알았다는 얼굴로 고개를 숙였다." },
  { t: "d", who: "lee_gyeongwon", text: "…아, 네. 그럼 이번은 제 차례네요." },

  { t: "d", who: "manager", text: "G사가 어떤 데야?" },
  { t: "d", who: "kim_taeseong", text: "괴수의 기업입니다. 괴수를 만들어내고…" },
  { t: "d", who: "kim_duhyeon", text: "그 괴수로 미디어를 만들죠. 영화, 특촬, 굿즈까지." },
  { t: "n", text: "괴수를 만드는 것과 괴수로 돈을 버는 것. 그 둘 사이에 G사가 있었다." },

  /* 잡담 — 편성한 사람에 따라 한마디씩 붙습니다 */
  { t: "n", text: "차 안이 잠시 조용해졌다.",
    extra: [
      { when: { party: "lee_sojeong" }, who: "lee_sojeong",
        text: "괴수 영화. 크고, 어둡고, 시끄러운 걸 두 시간 보는 일이지. 그걸로 먹고사는 회사가 있다니." },
      { when: { party: "chu_minsu" }, who: "chu_minsu",
        text: "괴수를 «만든다» 는 게 어디까지를 말하는 거지. 설계도가 있다는 뜻인가?" },
      { when: { party: "song_hamin" }, who: "song_hamin",
        text: "촬영장 견학 같은 거 안 시켜주려나. 카메라 들고 올 걸 그랬어요." },
      { when: { party: "yu_ain" }, who: "yu_ain",
        text: "괴수물은 결국 사람 이야기죠. 큰 게 부수는 걸 보러 가는 게 아니라." }
    ] },

  /* ── 계약 이야기 ───────────────────────────────────────── */
  { t: "d", who: "guide", text: "이번 건은… 이미 이야기가 끝나 있습니다." },
  { t: "n", text: "길잡이가 서류를 한 장 넘겼다. 넘기는 손이 평소보다 느렸다." },
  { t: "d", who: "guide", text: "G사 핵심 간부, 고질라의 여인 «세리자와». 그분이 G사의 황금교본을 갖고 계십니다." },
  { t: "d", who: "guide", text: "이미 «라거슈타트 IN» 계약을 마쳤습니다. 가서 받아 오기만 하면 됩니다." },
  { t: "d", who: "manager", text: "어, 그럼 이번엔 안 싸워도 되는 거예요?" },
  { t: "d", who: "guide", text: "…그렇습니다. 대신." },
  { t: "n", text: "길잡이가 잠깐 말을 골랐다." },
  { t: "d", who: "guide", text: "공금이 상당히 나갔습니다. 상당히." },
  { t: "d", who: "manager", text: "얼마나요?" },
  { t: "d", who: "guide", text: "…묻지 마십시오." },
  { t: "n", text: "묻지 말라는 말이 답이었다.",
    extra: [
      { when: { party: "kim_haju" }, who: "kim_haju",
        text: "얼마길래 저래. 우리 회식비는 그렇게 깎더니." },
      { when: { party: "lee_hanbeom" }, who: "lee_hanbeom",
        text: "돈으로 되는 일이면 싼 겁니다. 지금까지가 안 그랬으니까." }
    ] },

  /* ── 경원군에게 묻는다 ─────────────────────────────────── */
  { t: "n", text: "경원군은 아까부터 창밖만 보고 있었다." },
  { t: "d", who: "manager", text: "경원군, 그 세리자와라는 사람하고 어떤 관계야?" },
  { t: "d", who: "lee_gyeongwon", text: "한때는 좋아했었는데, 이제 변해서 안 좋아해요." },
  { t: "d", who: "manager", text: "그런데 왜 뭘 걱정하는 거야? 그 사람이 변해서 떠난 거야?" },
  { t: "d", who: "lee_gyeongwon", text: "… 상관 없잖아요. 님하고는." },
  { t: "n", text: "그 뒤로 경원군은 한마디도 하지 않았다.",
    extra: [
      { when: { party: "cha_minjun" }, who: "cha_minjun",
        text: "(경원이 저러는 거 오랜만인데.)" },
      { when: { party: "seong_siyun" }, who: "seong_siyun",
        text: "…묻지 않는 편이 나을 때가 있습니다. 저도 그랬으니까요." }
    ] },

  /* ── 도착 ─────────────────────────────────────────────── */
  { t: "place", img: "assets/scene/모나크 저택.jpg", name: "G사 · 모나크 저택" },
  { t: "n", text: "모나크. 세리자와가 조용히 괴수 이야기를 만들어내던 커다란 저택이었다." },
  { t: "n", text: "문 앞에 검은 천이 걸려 있었다. 축제가 아니었다." },
  { t: "d", who: "manager", text: "…이거, 장례식인데." },
  { t: "d", who: "guide", text: "…본사에 연락해 보겠습니다. 여러분은 먼저 들어가 계십시오." },
  { t: "n", text: "길잡이는 그렇게 말하고 문 밖에 남았다. 그 등이 오늘따라 작아 보였다." },

  /* ── 가렛 ─────────────────────────────────────────────── */
  { t: "place", img: "assets/scene/모나크 저택 내부.jpg", name: "모나크 저택 · 안" },
  { t: "n", text: "안에는 저택을 관리하는 버틀러들이 줄지어 서 있었다. 그리고 그들을 다스리는 사람이 하나." },
  { t: "d", who: "가렛", text: "…경원 도련님." },
  { t: "n", text: "치프버틀러 가렛이었다. 그녀는 경원군을 보자마자 앞치마를 여몄다." },
  { t: "d", who: "가렛", text: "돌아오셨군요. 정말로, 돌아오셨군요.",
    alt: [ { when: { equip: { who: "lee_gyeongwon", titleHas: "모나크 백룡야행" } },
             who: "가렛",
             text: "…그 옷을. 아직도 그 옷을 입고 계시는군요." } ] },
  { t: "d", who: "lee_gyeongwon", text: "…가렛." },
  { t: "d", who: "가렛", text: "조금만. 조금만 더 일찍 오셨더라면." },
  { t: "n", text: "가렛은 거기서 말을 끊었다. 끊고 나서 한 번 웃었다." },
  { t: "d", who: "가렛", text: "아닙니다. 도련님의 선택이었으니까요. 저는 그것을 존중합니다." },

  /* ── 죽음 ─────────────────────────────────────────────── */
  { t: "n", text: "세리자와는 오래 앓았다고 했다." },
  { t: "n", text: "자신에게 영감을 주던 사람이, 자신의 캐릭터를 사랑하던 사람이 떠난 뒤부터 이야기가 망가지기 시작했고," },
  { t: "n", text: "이야기가 망가지자 몸이 따라 망가졌다고." },
  { t: "d", who: "lee_gyeongwon", text: "…" },
  { t: "d", who: "lee_gyeongwon", text: "…거짓말이지." },

  { t: "recallStart" },
  { t: "d", who: "세리자와", text: "경원군이 자기 영화를 좋아해주길 바랬어." },
  { t: "d", who: "세리자와", text: "그래도 고질라 시리즈는 계속 되어야 하잖아." },
  { t: "d", who: "lee_gyeongwon", text: "엠파이어 같은 쓰레기 영화를?" },
  { t: "d", who: "lee_gyeongwon", text: "그런 영화를 만들면 좋아해줄 거라고 생각했단 말이야???" },
  { t: "d", who: "lee_gyeongwon", text: "됐어… 내 고질라는 이미 오래 전에 죽었어…" },
  { t: "recallEnd" },

  { t: "n", text: "그 말을 하고 나온 것이 마지막이었다. 그리고 오늘, 그 말이 사실이 되어 있었다." },
  { t: "n", text: "경원군은 관 앞에서 오래 서 있었다. 아무도 말리지 않았다." },

  /* ── 노란테의 결정 ─────────────────────────────────────── */
  { t: "d", who: "manager", text: "…계약서대로면 물건을 받아야 하는데." },
  { t: "d", who: "manager", text: "줄 사람이 없네." },
  { t: "n", text: "노란테는 잠깐 셈을 했다. 나간 공금, 길잡이의 얼굴, 빈손으로 돌아가는 길." },
  { t: "d", who: "manager", text: "…찾자. 저택 안에 있을 거야." },
  { t: "d", who: "manager", text: "그렇게라도 해야지… 길잡이님한테 안 혼나려면…" },
  { t: "n", text: "장례식장에서 물건을 뒤지자는 말이었다. 좋은 얼굴은 아무도 아니었지만, 반대하는 사람도 없었다.",
    extra: [
      { when: { party: "cha_minjun" }, who: "cha_minjun",
        text: "오, 보물찾기네요? 이런 건 제가 좀 하는데." },
      { when: { party: "kim_haju" }, who: "kim_haju",
        text: "…야. 여기 장례식장이야." },
      { when: { party: "park_suo" }, who: "park_suo",
        text: "책은 사람이 마지막까지 손에 쥐고 있던 곳에 있소. 침실부터 봅시다." }
    ] },

  /* ── 번개 ─────────────────────────────────────────────── */
  { t: "n", text: "그때 창이 하얗게 터졌다." },
  { t: "flash", text: "번개였다. 소리가 늦게 왔고, 늦게 온 만큼 크게 왔다." },
  { t: "place", img: "assets/scene/모나크 저택 내부 불꺼짐.jpg", name: "모나크 저택 · 불이 꺼지다" },
  { t: "n", text: "조명이 한 줄씩 꺼졌다. 꺼진 자리마다 복도가 조금씩 어긋났다." },
  { t: "n", text: "문이 있던 자리에 벽이 있고, 벽이 있던 자리에 계단이 있었다. 장례식장은 순식간에 난장판이 되었다." },
  { t: "d", who: "cha_minjun", text: "오히려 좋아! 지금이야말로 황금교본 찾을 기회잖아요!" },
  { t: "d", who: "kim_duhyeon", text: "…민준이 형." },
  { t: "d", who: "cha_minjun", text: "왜, 틀린 말 했어?" },

  /* ── 잡졸 A ───────────────────────────────────────────── */
  { t: "n", text: "그리고 어긋난 복도 저쪽에서, 무언가가 걸어 나왔다." },
  { t: "battle", foe: "monarch_a" },

  { t: "n", text: "쓰러진 것의 뒷다리에 촬영용 표식이 붙어 있었다. 사람을 해치지 않도록 만들어진 것이었다." },
  { t: "d", who: "kim_taeseong", text: "…사람을 물면 안되는 물건일 텐데요…" },
  { t: "d", who: "manager", text: "그런데 물었잖아." },
  { t: "n", text: "",
    extra: [
      { when: { party: "chu_minsu" }, who: "chu_minsu",
        text: "설계가 잘못된 게 아니라, 설계를 «누가 고친» 거겠지." },
      { when: { party: "lee_sojeong" }, who: "lee_sojeong",
        text: "이런걸 무섭다고 하는 건가. 그냥 무섭다는 말밖에 하지 못하는 사람들 같군." },
      { when: { party: "song_hamin" }, who: "song_hamin",
        text: "이거 찍어두면 나중에 증거 되지 않을까요. …손 떨려서 흔들리겠지만." }
    ] },

  /* ── 잡졸 B ───────────────────────────────────────────── */
  { t: "n", text: "다음 것은 문을 부수고 들어오지 않았다. 문이 그것에 비해 작았을 뿐이다." },
  { t: "battle", foe: "monarch_b" },

  { t: "n", text: "복도가 다시 조용해졌다. 조용해진 것이 더 나빴다." },
  { t: "d", who: "kim_duhyeon", text: "…계속 나와요. 끝이 있긴 한 겁니까." },
  { t: "n", text: "",
    extra: [
      { when: { party: "yu_ain" }, who: "yu_ain",
        text: "숫자를 보내는 건 아끼는 게 있다는 뜻입니다. 안쪽에." },
      { when: { party: "lee_hanbeom" }, who: "lee_hanbeom",
        text: "이 정도 물량을 굴리려면 동력이 어딘가 있을 텐데. 아래겠군요." }
    ] },

  /* ── 지하 ─────────────────────────────────────────────── */
  { t: "place", img: "assets/scene/구C사 지하실.jpg", name: "모나크 저택 · 지하" },
  { t: "n", text: "계단은 아래로만 이어졌다. 내려갈수록 공기가 마르고, 종이 냄새가 났다." },
  { t: "n", text: "그리고 그 끝에, 사람이라고 부르기 어려운 것이 앉아 있었다." },
  { t: "d", who: "로포", text: "…어어? 이게 누구십니까." },
  { t: "d", who: "로포", text: "수오 씨! 수오 씨 아니십니까?! 저예요 저, 로포!" },
  { t: "n", text: "목도리 딜로포사우루스였던 것이, 이제는 어디부터가 목도리인지 알 수 없게 되어 있었다." },
  { t: "d", who: "park_suo", text: "…나는 당신과 이름을 부를 만큼 가깝게 지낸 기억이 없소." },
  { t: "d", who: "로포", text: "에이~ 섭섭하게 왜 그러십니까~" },

  { t: "d", who: "lee_gyeongwon", text: "…이상해." },
  { t: "d", who: "lee_gyeongwon", text: "장례식이 너무 빨라. 오래 앓다 가신 분인데, 부고가 어제였어." },
  { t: "d", who: "lee_gyeongwon", text: "그리고 왜 «네가» 여기 있어?" },
  { t: "n", text: "경원군이 목소리를 높인 것은 처음이었다." },
  { t: "d", who: "lee_gyeongwon", text: "말해. 여기서 무슨 일이 있었어." },

  { t: "d", who: "로포", text: "아~ 그거요? 네, 저 벌써 찾았습니다. 황금교본." },
  { t: "d", who: "manager", text: "뭐?" },
  { t: "d", who: "로포", text: "그리고 그걸로 만들었지요. 수오 씨가 보면 진짜 놀랄 걸 만들었— 아니, 놀랄 거야. 놀랄 걸." },
  { t: "d", who: "kim_duhyeon", text: "네가 만들어봐야 또 허접한 거겠지. 지난번처럼." },
  { t: "d", who: "로포", text: "…" },
  { t: "n", text: "로포는 잠깐 조용해졌다가, 웃었다. 웃음이 멈추지 않았다." },
  { t: "d", who: "로포", text: "하하, 하하하! 그럼요, 그렇게 생각하십시오! 계속 그렇게! 그렇게 생각하고 있어! 끝까지!" },
  { t: "d", who: "로포", text: "저는 여기서 할 일 다 했거든요. 그럼 이만~ 이만, 이만." },
  { t: "n", text: "로포는 벽 안으로 들어가듯 사라졌다." },
  { t: "d", who: "park_suo", text: "…거기 서시오!" },
  { t: "n", text: "박수오가 쫓으려 했지만, 그 앞을 무언가가 가로막았다. 하나가 아니었다." },

  /* ── 괴수 C · 이길 수 없는 자리 ────────────────────────── */
  { t: "n", text: "그리고 앞의 것들이 스스로 길을 비켰다. 비켜서 생긴 자리에, 다른 것이 들어왔다." },
  { t: "battle", foe: "monarch_c", lose: "story",
    endText: "…아무리 베어도 줄지 않는다. 뒤에서 계속 밀려 들어온다." },

  { t: "n", text: "숨이 찼다. 하나를 넘기면 둘이 들어왔다." },
  { t: "d", who: "manager", text: "…관리력이, 안 남았어." },
  { t: "d", who: "kim_taeseong", text: "관리자님, 뒤에 계세요…" },
  { t: "d", who: "lee_gyeongwon", text: "…여기서 끝인가." },
  { t: "n", text: "작성위원들은 등을 맞대고 섰다. 그것 말고 할 수 있는 것이 없었다.",
    extra: [
      { when: { party: "lee_sojeong" }, who: "lee_sojeong",
        text: "여기서 끝나는 건가. 시시하군." },
      { when: { party: "kim_haju" }, who: "kim_haju",
        text: "여기서 죽으면 밥값이 아깝잖아. 아깝다고." },
      { when: { party: "chu_minsu" }, who: "chu_minsu",
        text: "계산이 안 맞아. 이건 어떻게 해도 안 맞아." }
    ] },

  /* ── 길잡이 ───────────────────────────────────────────── */
  { t: "n", text: "그때 위층에서 문이 열렸다." },
  { t: "n", text: "한 번도 싸운 적 없는 사람이, 계단을 내려오고 있었다." },
  { t: "d", who: "guide", text: "…본사와 이야기가 끝났습니다." },
  { t: "d", who: "manager", text: "길잡이님?!" },
  { t: "ally", join: "베르렐리우스" },
  { t: "n", text: "길잡이가 한 걸음 내디뎠다. 그 한 걸음에 앞줄이 무너졌다." },

  /* 조금 전까지 «아무리 베어도 줄지 않던» 그 무리다. 이번에는 미는 쪽이 바뀌었다. */
  { t: "battle", foe: "monarch_c" },
  { t: "n", text: "숨 돌릴 틈도 없이, 다음 무리가 밀고 들어왔다. 결과는 같았다." },
  { t: "battle", foe: "monarch_c" },

  { t: "battle", foe: "monarch_b" },

  { t: "n", text: "길잡이는 숨도 고르지 않았다." },
  { t: "d", who: "kim_duhyeon", text: "…저 사람 뭐야." },
  { t: "d", who: "lee_hanbeom", text: "…내가 만든 엔진보다 저 사람이 셉니다.",
    alt: [ { when: { party: "kim_haju" }, who: "kim_haju",
             text: "…저래놓고 우리 회식비를 깎았다고?" } ] },
  { t: "d", who: "guide", text: "옥상입니다." },
  { t: "d", who: "guide", text: "위에서 무언가가 벌어지고 있습니다. 길은 열어 두었습니다." },
  { t: "d", who: "manager", text: "길잡이님은요?" },
  { t: "d", who: "guide", text: "여기는 제가 맡습니다. 가십시오." },
  { t: "ally", leave: "베르렐리우스" },
  { t: "flash", text: "번개가 다시 내리쳤고, 이번에는 소리가 먼저 왔다." },

  /* ── 가렛 ─────────────────────────────────────────────── */
  { t: "n", text: "옥상으로 오르는 계단 한가운데에, 가렛이 서 있었다." },
  { t: "d", who: "lee_gyeongwon", text: "가렛! 설명이라도 해줘!" },
  { t: "d", who: "lee_gyeongwon", text: "이 집에서 대체 무슨 일이 벌어지고 있는 거야!" },
  { t: "d", who: "가렛", text: "…죄송합니다, 도련님." },
  { t: "n", text: "가렛은 대답 대신 앞치마를 벗었다." },
  { t: "battle", foe: "garret" },

  { t: "n", text: "가렛은 무릎을 꿇었다. 그러나 표정은 지는 사람의 것이 아니었다." },
  { t: "d", who: "가렛", text: "…충분합니다." },
  { t: "d", who: "가렛", text: "시간은 충분히 벌었어요." },
  { t: "d", who: "manager", text: "무슨 시간이요?!" },
  { t: "n", text: "가렛은 대답하지 않았다." },

  /* ── 옥상 ─────────────────────────────────────────────── */
  { t: "place", img: "assets/scene/모나크 저택 옥상.jpg", name: "모나크 저택 · 옥상" },
  { t: "n", text: "옥상에는 비가 오지 않았다. 구름만 낮게 돌고 있었다." },
  { t: "n", text: "그리고 그 한가운데에, 이경원이 서 있었다." },
  { t: "d", who: "lee_gyeongwon", text: "…뭐야, 저거.",
    /* 백룡야행을 입고 있으면 이 한 줄만 «마왕의 얼굴로» 말합니다
     * (사용자 지침 2026-09-11 — 원본 그림 036_6장 이 곧 이 그림입니다).
     * 저쪽에 선 것과 같은 얼굴이 이쪽에도 뜨면서 「같은 옷이잖아」가
     * 눈으로도 맞아떨어집니다. 적 쪽은 「마왕 이경원(인게임).png」을 쓰므로
     * (data/characters.js EXTRA_PORTRAITS) 판이 아주 같지는 않습니다. */
    alt: [ { when: { equip: { who: "lee_gyeongwon", titleHas: "모나크 백룡야행" } },
             who: "lee_gyeongwon",
             text: "…같은 옷이잖아.",
             portrait: "assets/enemy/마왕 이경원.png" } ] },
  { t: "n", text: "우리 쪽 이경원은 여기 있었다. 그러니 저기 서 있는 것은 다른 것이었다." },

  { t: "recallStart" },
  { t: "d", who: "세리자와", text: "가렛. 내가 죽으면, 이걸로 하나만 만들어 줘." },
  { t: "d", who: "가렛", text: "…무엇을 말입니까." },
  { t: "d", who: "세리자와", text: "경원군을. 내가 알던 경원군을." },
  { t: "d", who: "세리자와", text: "고질라를 사랑하던 그 아이를. 하나만." },
  { t: "d", who: "가렛", text: "…그것은 그분이 아닙니다." },
  { t: "d", who: "세리자와", text: "알아. 알면서 부탁하는 거야." },
  { t: "recallEnd" },

  { t: "d", who: "마왕 이경원", text: "몇 번째지." },
  { t: "d", who: "마왕 이경원", text: "세어 보지 않았어. 세면 손이 무거워지거든." },
  { t: "d", who: "lee_gyeongwon", text: "…너, 뭘 한 거야." },
  { t: "d", who: "마왕 이경원", text: "모든 세계를 건너다니며 «너희» 를 지웠지." },
  { t: "d", who: "마왕 이경원", text: "괴수 이야기를 망치는 것들을." },
  { t: "d", who: "마왕 이경원", text: "그리고 마지막으로, 그분이 나를 여기로 불렀어." },

  /* ── 마지막 전투 · 케빈 → 마왕 난입 ────────────────────── */
  { t: "n", text: "구름이 한 점으로 모였다.", shake: "hard" },
  { t: "n", text: "무언가가 구름을 찢으며 하늘을 가로질렀다. 옥상 끝에서 끝까지, 한 호흡에." },
  { t: "d", who: "kim_duhyeon", text: "…와." },
  { t: "d", who: "kim_duhyeon", text: "저건 좀… 멋있는데." },
  { t: "flash", text: "그리고 그것이 내려앉았다. 목이 없는 것이 일어섰다.", fx: "land" },
  { t: "d", who: "마왕 이경원", text: "케빈. 손님이다." },
  /* 흐트선은 50% 하나만 — 20% 자리에는 마왕이 끼어들고, 마왕은 흐트러지지 않습니다(사용자 지침 2026-11-15) */
  { t: "battle", foe: "kevin", stagger: [0.5],
    joinIn: { at: 0.2, foe: "mawang_lee", heal: 0.3,
              text: "마왕 이경원이 칼을 뽑아 케빈의 등에 올라탄다. 둘이 한 몸으로 움직인다." } },

  /* ── 마왕의 최후 ───────────────────────────────────────── */
  { t: "n", text: "번개가 멎었다. 구름이 흩어지고, 오랜만에 하늘이 보였다.", wx: "rays" },
  { t: "d", who: "마왕 이경원", text: "…너도." },
  { t: "d", who: "마왕 이경원", text: "너도 결국 괴수의 이야기를 전부 망치고 말 거야.",
    extra: [ { when: { equip: { who: "lee_gyeongwon", titleHas: "모나크 백룡야행" } },
               who: "마왕 이경원",
               text: "그 옷을 입고도 몰라? 우리는 같은 데서 왔어. 같은 데로 가." } ] },
  { t: "d", who: "lee_gyeongwon", text: "…아니." },
  { t: "d", who: "lee_gyeongwon", text: "망친 이야기를 붙들고 있는 게 사랑이라고 생각했으면, 그건 네 잘못이야." },
  { t: "d", who: "lee_gyeongwon", text: "중요한 건 앞으로의 이야기야." },
  { t: "d", who: "lee_gyeongwon", text: "나는. 너와 다를거야." },
  { t: "n", text: "마왕 이경원은 웃었다. 처음으로 이경원처럼 웃었다." },
  { t: "d", who: "마왕 이경원", text: "…진심으로 그러길 바라." },
  { t: "d", who: "마왕 이경원", text: "나에게는 없었던 것이, 너에게는 있길." },
  { t: "n", text: "그리고 그는 흩어졌다. 남은 것은 책 한 권이었다." },

  /* ── 가렛의 마지막 ─────────────────────────────────────── */
  { t: "n", text: "김두현이 책을 향해 손을 뻗었다. 그보다 빠른 손이 있었다." },
  { t: "d", who: "가렛", text: "…죄송합니다." },
  { t: "n", text: "가렛이었다. 황금교본은 그녀의 손에 들어갔다." },
  { t: "d", who: "manager", text: "가렛 씨! 그건—" },
  { t: "d", who: "가렛", text: "그분의 것입니다. 마지막까지." },
  { t: "n", text: "가렛이 몸을 돌린 순간, 계단 쪽에서 목소리가 왔다." },
  { t: "d", who: "guide", text: "거기까지 하십시오." },
  { t: "n", text: "길잡이였다. 아래를 다 정리하고 올라온 참이었다." },
  { t: "n", text: "그리고 그 뒤에서, 낯익은 사람이 하나 걸어 나왔다." },
  { t: "d", who: "정윤하", text: "…가렛 씨. 오랜만입니다." },
  { t: "d", who: "가렛", text: "…정윤하 군." },
  { t: "d", who: "정윤하", text: "L사 에프터팀입니다. 뒤처리하러 왔어요." },
  { t: "d", who: "정윤하", text: "가시죠. 이야기는 가면서 듣겠습니다." },
  { t: "n", text: "가렛은 순순히 손을 내밀었다. 그 손에서 황금교본이 떨어졌고, 김두현이 그것을 받았다." },

  /* ── 맺음 ─────────────────────────────────────────────── */
  { t: "d", who: "lee_gyeongwon", text: "…가렛." },
  { t: "d", who: "가렛", text: "도련님." },
  { t: "d", who: "가렛", text: "그분은 마지막까지 도련님 이야기를 하셨습니다." },
  { t: "d", who: "가렛", text: "그것만은, 거짓이 아닙니다." },
  { t: "n", text: "경원군은 아무 말도 하지 않았다. 대신 오래 서 있었다." },
  { t: "n", text: "구름이 걷히고, 저택 위로 아침이 왔다." },

  { t: "codex", n: "5" },

  /* 정윤하가 「L사 에프터팀입니다. 뒤처리하러 왔어요」 하고 가렛을 데려간 뒤입니다.
   * 그 뒤처리를 곁에서 본 장이니, 경원군이 같은 팀 인격을 얻는 흐름으로 두었습니다. */
  { t: "gain", who: "lee_gyeongwon", star: 2, title: "L사 에프터팀" },

  /* 새 인격을 받았으니 편성을 손볼 자리를 줍니다.
   * 저절로 갈아 끼우지 않습니다 — 이미 ★★★ 을 끼고 있거나 시너지를 맞춰 두었을
   * 수 있으니, 바꿀지 말지는 이용자가 정하는 편이 맞습니다. */
  { t: "party", text: "새 인격이 들어왔습니다. 편성을 손보시겠습니까?" },

  { t: "end", text: "6장 종료 — 기대는 어긋났고, 이야기는 남았다." }
  ]
},

/* ═══════════════ 6.5장 「괴수살인괴수」 ═══════════════════════ */
{
  id: "ch6_5", no: "6.5장", title: "괴수살인괴수", side: true, skip: true,
  img: "assets/scene/G사 골목.jpg",
  /* 운전석 카드에 뜨는 배너 — 없으면 첫 place 장면(G사 골목)을 대신 씁니다.
   * 배수로 그림이 더 강렬해 사용자 지침으로 이걸로 골랐습니다 */
  banner: "assets/scene/배수로 내부.jpg",
  place: "G사",
  glassNote: "골목 안쪽에서 물비린내가 난다.",
  summary: "괴수가 사람을 죽였다면, 범인도 괴수뿐.",
  pitch: ["황금교본을 손에 넣고, 며칠간의 자유시간이 주어진다.", "그 며칠 사이에 사건이 벌어진다.", "괴수가 사람을 죽였다면, 범인도 괴수뿐."],
  scenes: [
    { t: "place", img: "assets/scene/G사 골목.jpg", name: "G사 골목" },
    { t: "n", text: "황금교본을 손에 넣고, 교육위원들과 작성위원들에게는 며칠간의 자유시간이 주어졌다." },
    { t: "n", text: "수오군은 워해머 가게를 찾아다녔고," },
    { t: "n", text: "두현군은 민준군과 같이 괴수 기념관에 다녀왔고," },
    { t: "n", text: "소정양과 하축론은 프라모델 가게에 다녀오기도 했다." },

    /* ── 복선 — 로단 피규어 ────────────────────────── */
    { t: "n", text: "차민준은 시내에서 산 로단 피규어를 자랑스럽게 꺼내 보인다." },
    { t: "d", who: "cha_minjun", text: "형, 이것 좀 봐! 시내에서 겨우 구했어!" },
    { t: "d", who: "driver", text: "…어, 이거 재도색판 아니야? 날개 도색이 미쳤네." },
    { t: "d", who: "cha_minjun", text: "그렇지?! 형도 볼 줄 아네!" },
    { t: "d", who: "driver", text: "나도 왕년에 좀 만졌지. 나중에 나도 하나 구해봐야겠다." },

    { t: "d", who: "manager", text: "다들 어찌되었던 즐거운 시간을 보내고 있구만," },
    { t: "d", who: "추민수", text: "최근 성과가 좋으니, 이정도는 괜찮을 것 같습니다." },
    { t: "d", who: "manager", text: "즐거워보여서 다행이야." },
    { t: "n", text: "똑똑." },
    { t: "n", text: "누군가 라거슈타트가 머무는 숙소에 찾아왔다." },
    { t: "d", who: "manager", text: "누구세요?" },
    { t: "n", text: "번쩍이는 슈트에 요란한 포즈. G사의 가면라이더들이었다." },
    { t: "d", who: "kim_duhyeon", text: "저거, 저거 진짜 가면라이더잖아요!! 사진, 사진 찍어도 돼요?!" },
    { t: "d", who: "???", text: "정지! 그 이상 움직이면… 진압하겠다!" },
    { t: "d", who: "manager", text: "진압...?" },
    { t: "d", who: "manager", text: "이런 부분은 본사와 상의하시는 게..." },
    { t: "d", who: "???", text: "변명은 됐다. E.G.O로 변하는 놈들, 전부 이번 사건의 용의자다!" },
    { t: "d", who: "김태성", text: "으아아, 뭐야" },
    { t: "d", who: "성시윤", text: "하, 일단, 렐상한테 연락할게요." },

    { t: "battle", foe: "gsa_riders" },

    /* ── 노란테의 항변 ──────────────────────────────── */
    { t: "n", text: "가면라이더들을 겨우 물러서게 했지만, 정작 오해는 풀리지 않았다." },
    { t: "d", who: "manager", text: "잠깐, 잠깐만요. 저희 얘기 좀 들어보세요." },
    { t: "n", text: "노란테가 나서서 항변을 시작한다. 길고, 긴 항변이었다." },
    { t: "d", who: "manager", text: "'모나크' 저택 사건 때 커다란 육식공룡으로 변한 사람이 용의자라고 하셨죠? 그럼 커다란 육식공룡으로 안 변하는 사람이 있으면, 그 사람은 결백하다는 것도 맞는 말이겠죠?" },
    { t: "d", who: "G사 2등급 가면라이더", text: "…그건 그렇다만." },
    { t: "d", who: "manager", text: "그 EGO를 써도 대형 육식공룡으로는 절대 안 변하는 세 사람이 있습니다. 그럼 이 셋한테 조사를 맡겨보시죠." },
    { t: "d", who: "G사 2등급 가면라이더", text: "…논리적이군." },
    { t: "n", text: "노란테의 긴 항변 끝에, EGO 침식 상태에서도 대형 육식공룡으로 변하지 않는 김태성, 이소정, 그리고 유아인 세 사람이 범인일 가능성이 없다는 것이 받아들여진다." },
    { t: "d", who: "kim_taeseong", text: "…해서 결국 우리 셋이 진범을 찾으라는 거잖아요, 이거." },
    { t: "d", who: "lee_sojeong", text: "다른 사람들 결백까지 증명해야 하고." },
    { t: "d", who: "yu_ain", text: "탐정 놀이네요. 재밌겠는데요?" },
    { t: "d", who: "manager", text: "그럼 셋이서 좀 둘러보고 와야겠다, 나머지는 여기서 기다리도록 할게." },

    /* ── 돌아다니며 증거를 찾다 ─────────────────────── */
    { t: "n", text: "세 사람은 G사 부지를 돌아다니며 사건의 흔적을 좇기 시작한다." },
    { t: "d", who: "kim_taeseong", text: "촬영 스케줄표부터 보죠. 그날 어떤 괴수가 풀려 있었는지 나올 거예요." },
    { t: "d", who: "yu_ain", text: "저는 관리동 쪽 배수 설비를 좀 볼게요. 큰 게 움직이려면 어디로든 지나갔을 테니까." },
    { t: "d", who: "lee_sojeong", text: "난 사람들한테 물어보고 다닐게. 이런 건 발로 뛰는 게 최고야." },
    { t: "n", text: "촬영 세트장 사이를 지나자, 사람들이 웅성거리는 골목 안쪽으로 통제선이 쳐져 있는 게 보였다." },

    /* ── 피해 현장 · 가구 조사 (곁다리) ────────────────
     * 진짜 단서는 여기서 나오지 않습니다 — clue_done 라벨 이후에 나옵니다. */
    { t: "place", img: "assets/scene/모텔 사건.jpg", name: "G사 · 피해 현장" },
    { t: "n", text: "사건이 벌어진 모텔 안. 정리되지 않은 방 안에 통제선만 덩그러니 쳐져 있다." },
    { t: "d", who: "kim_taeseong", text: "자, 뭐부터 볼까요." },

    { t: "label", id: "investigate_menu" },
    { t: "choice", prompt: "어디를 조사해볼까?", options: [
      { text: "옷장", goto: "clue_wardrobe" },
      { text: "침대 밑", goto: "clue_bed" },
      { text: "서랍장", goto: "clue_drawer" },
      { text: "이 정도면 됐다", goto: "clue_done" }
    ]},

    { t: "label", id: "clue_wardrobe" },
    { t: "n", text: "옷장을 열어 보니, 촬영용 괴수 수트가 여러 벌 걸려 있다. 이 방 주인도 촬영 스태프였던 모양이다." },
    { t: "d", who: "yu_ain", text: "고무 냄새가 지독하네요. 이게 일이라니." },
    { t: "choice", prompt: "다른 곳도 마저 볼까?", options: [
      { text: "그래, 마저 본다", goto: "investigate_menu" },
      { text: "됐어, 여기까지", goto: "clue_done" }
    ]},

    { t: "label", id: "clue_bed" },
    { t: "n", text: "침대 밑에는 먼지 쌓인 특촬물 테이프 더미가 있다. 라벨을 보니 전부 본인 출연작이다." },
    { t: "d", who: "lee_sojeong", text: "…본인이 나온 걸 이렇게까지 모아 두는 사람, 처음 봐." },
    { t: "choice", prompt: "다른 곳도 마저 볼까?", options: [
      { text: "그래, 마저 본다", goto: "investigate_menu" },
      { text: "됐어, 여기까지", goto: "clue_done" }
    ]},

    { t: "label", id: "clue_drawer" },
    { t: "n", text: "서랍장 안에는 팬레터 뭉치와 낡은 사인 색지가 들어 있다. 맨 위 편지에는 '다음 크로스오버도 기대할게요!' 라고 적혀 있다." },
    { t: "d", who: "kim_taeseong", text: "…크로스오버, 취소됐다고 들었는데. 이 편지 좀 마음이 아프네요." },
    { t: "choice", prompt: "다른 곳도 마저 볼까?", options: [
      { text: "그래, 마저 본다", goto: "investigate_menu" },
      { text: "됐어, 여기까지", goto: "clue_done" }
    ]},

    /* ── 진짜 단서 ①: 이빨 자국 ────────────────────── */
    { t: "label", id: "clue_done" },
    { t: "n", text: "방 안을 뒤지는 동안, 정작 단서는 다른 데서 나왔다." },
    { t: "d", who: "kim_taeseong", text: "…잠깐, 이거 좀 보세요." },
    { t: "n", text: "태성군이 몸을 낮춰 희생자에게 남은 상흔을 살핀다." },
    { t: "d", who: "kim_taeseong", text: "얼핏 보면 대형 육식공룡한테 물린 자국 같은데, 이빨 간격이 이상해요. 대형 수각류의 것이 아니에요." },
    { t: "d", who: "lee_sojeong", text: "그럼 대형 육식공룡이 아니라는 거야?" },
    { t: "d", who: "kim_taeseong", text: "적어도, 우리가 아는 종류는 아니에요." },

    /* ── 진짜 단서 ②: 하수도 ──────────────────────── */
    { t: "place", img: "assets/scene/배수로 내부.jpg", name: "G사 · 관리동 배수로" },
    { t: "d", who: "yu_ain", text: "이쪽으로 오세요. 배수로 쪽에서 뭔가 찾았어요." },
    { t: "n", text: "아인군이 가리킨 곳에는 커다란 무언가가 억지로 몸을 밀어넣고 지나간 흔적이 남아 있다." },
    { t: "d", who: "yu_ain", text: "도시 하수도랑 이 배수로가 이어져 있더라고요. 희생자들 위치를 다 이어 보면, 전부 이 라인 근처예요." },
    { t: "d", who: "kim_taeseong", text: "땅 밑으로 이동한다는 거네요. 그러니까 아무도 놈을 못 본 거고." },

    /* ── 진짜 단서 ③: 목격담 ──────────────────────── */
    { t: "n", text: "골목 어귀에서 아직도 떨고 있는 스태프 한 명을 발견한다." },
    { t: "d", who: "lee_sojeong", text: "저기요, 잠깐 뭐 좀 여쭤봐도 될까요? 놀라게 할 생각은 없어요." },
    { t: "d", who: "목격자", text: "그, 그날 밤에… 저는 분명히 봤어요. 사람이 아니었어요." },
    { t: "d", who: "lee_sojeong", text: "어떤 모습이었는지 기억나세요?" },
    { t: "d", who: "목격자", text: "몸이… 엄청 길었어요. 팔다리보다 몸통이 계속, 계속 이어지는 느낌으로." },
    { t: "d", who: "목격자", text: "그리고 배수구 쪽으로 스르륵 사라졌어요. 뱀처럼." },
    { t: "d", who: "lee_sojeong", text: "고마워요, 큰 도움이 됐어요." },
    { t: "n", text: "목격자가 떠나고, 소정양이 팔짱을 낀다." },
    { t: "d", who: "lee_sojeong", text: "목격담이 다 똑같아. '기다란 몸체'. 다들 같은 걸 봤다는 거야." },
    { t: "d", who: "yu_ain", text: "긴 몸에, 땅 밑으로 다니고, 대형 육식공룡도 아니고…" },

    /* ── 어둠 속의 첫 조우 (각본 전투) ──────────────────
     * 정체는 아직 안 밝힙니다 — foe 이름도 「정체불명의 그림자」로 둡니다.
     * lose:"story" 라 못 이겨도, 체력이 20% 밑으로 내려가면 저쪽이 달아나며 이어집니다. */
    { t: "n", text: "그때, 가로등이 닿지 않는 골목 안쪽에서 무언가 부스럭거리는 소리가 난다." },
    { t: "d", who: "yu_ain", text: "…뭔가 있어요." },
    { t: "n", text: "어둠 속에서 긴 무언가가 빠르게 튀어나와 셋을 덮친다. 어두워서 정체는 알아볼 수 없다." },
    { t: "d", who: "kim_taeseong", text: "뭐야, 이거!" },
    { t: "n", text: "해당 전투에서는 김태성, 유아인, 이소정 작성위원만을 사용할 수 있습니다." },

    { t: "battle", foe: "tanaconda_shadow", party: ["kim_taeseong", "lee_sojeong", "yu_ain"], lose: "story",
      endText: "정체 모를 그것은 상처를 입자, 다시 어둠 속으로 미끄러져 사라진다." },

    { t: "n", text: "다급히 쫓았지만 결국 놓치고 말았다. 다만 달아난 방향만은 확실히 봐 두었다." },
    { t: "d", who: "lee_sojeong", text: "저쪽… 배수로 쪽으로 갔어." },
    { t: "d", who: "kim_taeseong", text: "…그거, 딱 하나 떠오르는 게 있는데요." },

    /* ── 구C사 건물 · 타나콘다 ─────────────────────── */
    { t: "place", img: "assets/scene/구C사 타나콘다.jpg", name: "G사 둥지 · 폐쇄된 구C사 건물" },
    { t: "n", text: "배수로를 따라가자, G사 둥지 한켠에 방치된 구C사 시절 건물이 나타난다." },
    { t: "d", who: "kim_taeseong", text: "여기, 구C사가 관리하던 건물이에요. G사로 넘어오면서 그대로 버려뒀다고 들었는데." },
    { t: "n", text: "삐걱거리는 문을 열자, 어두운 안쪽에서 무언가 몸을 배배 꼬고 있는 게 보인다." },
    { t: "d", who: "yu_ain", text: "…찾았다. 아까 그 그림자야." },
    { t: "n", text: "구C사 건물에서 탈출한 혼종 괴수, 타나콘다. 범인은 G사가 아니라, 이곳에 계속 숨어 있던 것이었다." },

    { t: "n", text: "무전을 받은 나머지 일행이 곧 뒤따라 도착한다." },
    { t: "d", who: "manager", text: "찾았어? 위치 확실해?" },
    { t: "d", who: "kim_taeseong", text: "네, 여기예요. 확실해요." },
    { t: "d", who: "kim_duhyeon", text: "우와…! 저게 타나콘다구나! 실물로 보는 건 처음이에요!" },
    { t: "d", who: "kim_duhyeon", text: "저거 꼭 포획해야 해요! 절대 죽이면 안 돼요!" },
    { t: "d", who: "cha_minjun", text: "두현군 눈 반짝이는 것 좀 봐." },
    { t: "d", who: "manager", text: "좋아, 그럼 잡으러 가자." },

    { t: "battle", foe: "tanaconda" },

    { t: "n", text: "격렬한 몸싸움 끝에, 타나콘다는 결국 제압당한다." },
    { t: "d", who: "kim_duhyeon", text: "잡았다…! 잡았어요!" },
    { t: "d", who: "manager", text: "이제 G사 쪽에 인계하면 되겠네요. 오해도 풀렸고." },
    { t: "n", text: "타나콘다는 아쉽게도 G사에게 인도된다." },
    { t: "d", who: "kim_duhyeon", text: "아… 좀 더 보고 싶었는데." },
    { t: "d", who: "cha_minjun", text: "너무 아쉬워하지 마요, 이번 일로 또 새로운 크로스오버가 나올 수도 있잖아요!" },
    { t: "d", who: "kim_duhyeon", text: "그, 그런가…? 그렇다면 좀 낫고." },

    /* ── 다음 장을 위한 씨앗 ───────────────────────── */
    { t: "n", text: "그런데 두현군의 표정이 다시 굳는다." },
    { t: "d", who: "kim_duhyeon", text: "…근데 이상하네." },
    { t: "d", who: "manager", text: "뭐가?" },
    { t: "d", who: "kim_duhyeon", text: "'카오스이펙트'의 넘버링 괴수는, 구C사 시설이 아무리 잘 보존돼 있어도 이렇게 오래 살아남을 수가 없어요." },
    { t: "d", who: "kim_duhyeon", text: "누군가 계속 관리하고 있었다는 뜻이에요." },
    { t: "n", text: "두현군은 이 사건이 그의 전 상관, 구C사 부장 원대한과 관련이 있음을 직감한다." },
    { t: "d", who: "kim_duhyeon", text: "…그 사람, 아직도 어딘가에서." },
    { t: "d", who: "manager", text: "…일단 지금은 여기까지 하자. 다음에 또 마주치면, 그때 확실히 해." },

    /* ── 뒷정리 · 사과 · 황금교본 ───────────────────── */
    { t: "n", text: "타나콘다를 인계받으러 G사 가면라이더들이 도착한다." },
    { t: "d", who: "G사 2등급 가면라이더", text: "아까는 실례가 많았습니다. 오해가 있었던 것 같군요." },
    { t: "d", who: "lee_sojeong", text: "실례요? 사람 앞에 두고 잡아가겠다고 총구부터 들이댄 게, 그게 그냥 '실례'예요?" },
    { t: "d", who: "kim_duhyeon", text: "소, 소정양, 저래도 사과는 사과잖아요. 이 정도면 됐죠." },
    { t: "d", who: "lee_sojeong", text: "…됐어. 어차피 이제 와서 뭐라 해봤자지." },
    { t: "d", who: "G사 2등급 가면라이더", text: "…죄송합니다." },
    { t: "n", text: "가면라이더들이 겸사겸사 건물 안팎을 마저 훑는다." },
    { t: "d", who: "G사 2등급 가면라이더", text: "혹시 모르니 다들 몸도 좀 확인하겠습니다. 절차라서요." },
    { t: "d", who: "manager", text: "…아직도 의심하는 거예요?" },
    { t: "d", who: "G사 2등급 가면라이더", text: "오해는 풀렸어도, 확인은 확인입니다." },
    { t: "n", text: "몸수색은 금방 끝났지만, 건물 수색은 그렇지 않았다. 가면라이더 하나가 구석의 낡은 캐비닛을 열다가 손을 멈춘다." },
    { t: "d", who: "G사 2등급 가면라이더", text: "…어라, 이거." },
    { t: "n", text: "먼지 쌓인 캐비닛 안에서, 낯익은 금빛 장정의 책 한 권이 나온다." },
    { t: "d", who: "kim_taeseong", text: "그거, 황금교본이잖아요?" },
    { t: "d", who: "G사 2등급 가면라이더", text: "구C사 쪽 물건인 모양인데, 저희 쪽에 있어 봐야 쓸모도 없으니, 이건 그쪽이 가져가시죠. 수고한 값이라고 치죠." },
    { t: "d", who: "manager", text: "…감사합니다, 잘 쓸게요." },

    { t: "codex", n: "곁가지" },
    { t: "end", text: "6.5장 종료 — 괴수는 죄가 없었다." }
  ]
},
  {
    id: "ch6_5_busan", no: "6.5장", title: "부산행", side: true, skip: true,
    img: "assets/scene/고속열차 내부.jpg",
    place: "급행열차",
    /* require 를 두지 않습니다(사용자 지침 2026-11-20) — 바로 아래 forceParty 가 들어서자마자
     * 편성을 «차민준 혼자» 로 갈아 끼웁니다(engine.js forcePartyPush). 검사는 그보다 먼저 도는 탓에,
     * 어차피 바뀔 편성을 두고 「편성을 고치고 다시 들어오십시오」 로 한 번 막을 뿐이었습니다. */
    forceParty: ["cha_minjun"],   // 이 장은 처음부터 끝까지 차민준 혼자다 — 원작 그대로
    glassNote: "선로 이음매가 규칙적으로 발밑을 친다.",
    summary: "다행히, 사상자는 없었다.",
    scenes: [
      { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 내부" },
      { t: "n", text: "다음 행선지는 신해수남자고등학교. 메카고질라 본대는 육로로, 작성위원들은 노란테와 함께 먼저 급행열차로 움직이기로 한다." },
      { t: "d", who: "manager", text: "…아니 왜 저희만 기차예요?" },
      { t: "d", who: "guide", text: "메카고질라로는 시간이 더 걸립니다. 노선이 겹치니, 먼저 가 계시면 뒤따라가겠습니다." },
      { t: "n", text: "신해수남자고등학교라는 말에, 차민준의 눈이 반짝인다." },
      { t: "d", who: "cha_minjun", text: "신해수남고요?! 저 거기 나온 학교예요! 오랜만에 애들 보겠다!",
        /* 「신해수랜드 실장」 전용 — 그는 «모르지 않습니다». 들뜬 척인가, 정말 들뜬 것인가 */
        alt: [ { when: { equip: { who: "cha_minjun", titleHas: "신해수랜드 실장" } },
                 text: "신해수남고... 때가 되었나.",
                 portrait: "assets/enemy/혈귀화한 차민준.png" } ] },
      { t: "d", who: "cha_minjun", text: "어? 근데 축론이 형도 이 근처 살지 않았어? 그간 작성위원들이 다 하나씩 난관을 해결했으니, 이번엔 형 차례인가?" },
      { t: "d", who: "driver", text: "나는 그, 작성위원이 아닌데?" },
      { t: "d", who: "cha_minjun", text: "걱정 마, 형! 내가 형이 잘 헤쳐나갈 수 있게 도와줄게!" },
      { t: "d", who: "driver", text: "…아니, 그러니까 내 차례가 아니라니까." },
      { t: "n", text: "정작 무슨 일이 벌어지고 있는지도 모른 채, 차민준은 오랜만에 학교로 돌아간다는 생각에 잔뜩 들떠 있었다.",
        /* 「신해수랜드 실장」 전용 — 위 대사와 짝입니다 — 「모른 채」가 실장에게는 안 맞습니다 */
        alt: [ { when: { equip: { who: "cha_minjun", titleHas: "신해수랜드 실장" } },
                 text: "무슨 일이 벌어지고 있는지 모르는 것인지, 아는 것인지. 차민준은 능청스레 상황을 넘겼다.",
                 portrait: "assets/enemy/혈귀화한 차민준.png" } ] },
      { t: "d", who: "driver", text: "나랑, 노란테는 3호차고, 민준이는 4호차고... 다른 애들은 7호차? 꽤 멀리 떨어져있네." },
      { t: "d", who: "cha_minjun", text: "걱정 마, 형! 내가 형이 잠들면 깨워줄게." },
      { t: "d", who: "kim_taeseong", text: "우린 7호차라고요?" },
      { t: "d", who: "seong_siyun", text: "내릴 때나 보겠네요." },
      { t: "d", who: "manager", text: "그래, 민수가 애들 잘 챙겨주고," },
      { t: "d", who: "chu_minsu", text: "물론입니다." },
      { t: "d", who: "seong_siyun", text: "애들도 아니고, 그정도는 저희 스스로도 잘 해요." },
      { t: "d", who: "song_hamin", text: "그럼 조금 뒤에 보자고-" },
      { t: "n", text: "작성위원들은 노란테, 차민준, 하축론과는 떨어져서 뒤칸으로 향했고," },

      /* ── 열차 · 하차 ────────────────────────────────── */
      { t: "place", img: "assets/scene/고속열차 내부.jpg", name: "급행열차 · 객차 안" },
      { t: "n", text: "몇시간 뒤 열차는 부산에 도착했다." },
      { t: "d", who: "chu_minsu", text: "다 잘 챙겼지?" },
      { t: "d", who: "kim_taeseong", text: "물론입니다, 작성위원장님-" },
      { t: "d", who: "seong_siyun", text: "하축론 형님하고, 노란테님은 잘 내리셨겠죠?" },
      { t: "d", who: "kim_duhyeon", text: "올라가면 기다리고 있겠지 뭐." },
      { t: "n", text: "사람이 너무 많았던 탓에, 누가 누구인지 알아보기도 어려웠다." },
      { t: "d", who: "chu_minsu", text: "일단 올라가서 렐상을 만나는 것으로 하자." },
      { t: "d", who: "lee_hanbeom", text: "합리적이네." },
      { t: "n", text: "작성위원들은 열차에서 모두 내렸고," },
      { t: "n", text: "열차가 움직이기 시작했다." },
      { t: "d", who: "chu_minsu", text: "저 열차 종점이 어디지?" },
      { t: "d", who: "lee_hanbeom", text: "진주? 잘 모르겠네." },

      /* ── 열차 · 좀비 ────────────────────────────────── */
      { t: "place", img: "assets/scene/고속열차 내부 (전투).jpg", name: "급행열차 · 객차 안" },
      { t: "n", text: "열차가 속도를 올릴 즈음, 객차 안이 술렁인다." },
      { t: "n", text: "좌석 사이로 무언가 쓰러지는 소리, 이어서 낮은 신음이 퍼진다." },
      { t: "n", text: "쿵 하는 소리에 차민준이 잠에서 깬다." },
      { t: "d", who: "cha_minjun", text: "어 음..." },
      { t: "n", text: "쓰러져있는 승객." },
      { t: "d", who: "cha_minjun", text: "어? 저 사람 왜 저래…" },
      { t: "n", text: "쓰러졌던 승객이 천천히 몸을 일으킨다. 눈이 풀려 있다. 그리고 옆 사람을 향해 그대로 달려든다." },
      { t: "d", who: "manager", text: "민준아 우리 큰일 났어, 졸다가 내릴 때를..." },
      { t: "n", text: "노란테가 이상한 사람을 보고 놀란다." },
      { t: "n", text: "이상한 승객은 다른 승객을 향해 달려들더니, 그대로 목덜미를 물어버린다." },
      { t: "d", who: "승객", text: "살려줘!" },
      { t: "d", who: "manager", text: "…저거, 좀비 아니야?" },
      { t: "d", who: "driver", text: "진짜로 좀비 떼가... 여기서 왜 나온다고?" },
      { t: "n", text: "객차 곳곳에서 비슷한 일이 벌어진다. 순식간에 통로가 아수라장이 된다." },
      { t: "d", who: "cha_minjun", text: "정의의 사도가 나설 때군-." },
      { t: "d", who: "driver", text: "다들 물러서 있어요, 여기는 내가 막을게." },
      { t: "n", text: "하축론의 몸이 부풀어 오르며, 두꺼운 등딱지로 뒤덮인 거체로 변한다." },
      { t: "n", text: "하축론의 개화 E.G.O, 스테고우로스였다." },
      { t: "d", who: "cha_minjun", text: "와, 하축 형의 개화 에고잖아!" },
      { t: "d", who: "cha_minjun", text: "그간 절대 안 보여주더니..." },
      { t: "d", who: "driver", text: "난 이거 마음에 안 든단 말이야..." },
      { t: "d", who: "driver", text: "너도 싸울 준비해." },

      { t: "ally", join: "하축론" },
      { t: "battle", foe: "zombie_horde" },
      { t: "d", who: "cha_minjun", text: "형 엄청 잘 싸운다." },
      { t: "d", who: "driver", text: "...조용." },
      { t: "battle", foe: "zombie_horde" },

      { t: "n", text: "하축론이 몸으로 통로를 막아선 채, 밀려드는 좀비를 하나씩 걷어낸다." },
      { t: "d", who: "driver", text: "여기는 계속 제가 막고 있을 테니, 앞쪽 조종실을 확인해 봐. 뭔가 근원이 있을 것 같아." },
      { t: "ally", leave: "하축론" },

      /* ── 조종실 · 김연준 ────────────────────────────── */
      { t: "place", img: "assets/scene/고속열차 운전석.jpg", name: "급행열차 · 조종실" },
      { t: "n", text: "차민준이 먼저 아수라장을 헤치고 조종실 쪽으로 달려간다." },
      { t: "d", who: "cha_minjun", text: "저기요, 실례합니다 — 어?!" },
      { t: "d", who: "김연준", text: "아니 세상에! 민준군하고 지성이가 왜 여기있지?" },
      { t: "d", who: "manager", text: "남부 협회… 김연준?" },
      { t: "d", who: "manager", text: "연준아, 너가 좀비 떼를 만든 거야?" },
      { t: "d", who: "김연준", text: "네? 캡틴 아메리카요?" },
      { t: "d", who: "manager", text: "아니, 그, 그게 아니고!" },
      { t: "d", who: "manager", text: "너가 좀비 떼를 만든 거냐구우!" },
      { t: "d", who: "김연준", text: "이거는 그, 뭐더라, 실험이야 실험." },
      { t: "d", who: "cha_minjun", text: "아, 진짜요? 일단은 좀비들을 다 사람으로 돌려놓으셔야 할 것 같은데요? 저 겁나 쎄거든요?" },
      { t: "d", who: "김연준", text: "…겨우 둘이서? 좋아, 어디 한번 해보자고." },

      { t: "battle", foe: "kim_yeonjun_busan" },

      /* ── 반전 ─────────────────────────────────────── */
      { t: "n", text: "분전이 계속되지만, 김연준을 완전히 제압하는 것은 둘이서는 좀 어려웠다." },
      { t: "d", who: "김연준", text: "하하, 맛이 어떠냐~ 아무것도 못하죠? 니가 뭘 할 수 있는데~" },
      { t: "n", text: "그 순간, 쓰러져 있던 좀비 하나가 기습적으로 달려들어 차민준을 물어버린다." },
      { t: "d", who: "manager", text: "민준!!" },
      { t: "n", text: "물린 자국을 따라 차민준의 몸이 조금씩 변해가는 듯했다. 그런데." },
      { t: "d", who: "cha_minjun", text: "…어라?" },
      { t: "d", who: "cha_minjun", text: "..." },
      { t: "n", text: "차민준은… 오히려 좀비를 마주 물어버린다." },
      { t: "n", text: "\"어?\" 그러자 좀비가 사람으로 돌아왔다." },
      { t: "n", text: "쓰러져 있던 좀비들도 하나둘, 사람의 얼굴로 돌아오기 시작했다." },
      { t: "d", who: "김연준", text: "…아니 이런 세상에. 이게 어떻게 된 일이지…." },
      { t: "d", who: "김연준", text: "아니 내가 이걸 하려고 얼마나 고생했는데!" },
      { t: "n", text: "김연준은 두 손을 든다." },
      { t: "d", who: "김연준", text: "항복이야." },
      { t: "d", who: "cha_minjun", text: "…나 방금 뭐 한 거지?",
        /* 「신해수랜드 실장」 전용 — 제 몸이 무엇인지 이미 압니다 — 시치미인가, 처음 확인한 것인가 */
        alt: [ { when: { equip: { who: "cha_minjun", titleHas: "신해수랜드 실장" } },
                 text: "패륜의 대가를 치렀나.",
                 portrait: "assets/enemy/혈귀화한 차민준.png" } ] },
      { t: "d", who: "manager", text: "…나도 그게 궁금해." },

      /* ── 합류 ─────────────────────────────────────── */
      { t: "n", text: "노란테가 조종간을 건드려 열차를 멈추자, 잠시 뒤 커다란 발소리가 들려왔다. 메카고질라가 도착한 것이었다." },
      { t: "d", who: "lee_hanbeom", text: "조금 늦었습니다." },
      { t: "d", who: "lee_hanbeom", text: "길잡이께서 화가 아주 많이나셨어요." },
      { t: "d", who: "guide", text: "그건, 사실이다. 졸다가 목적지를 놓치다니." },
      { t: "d", who: "guide", text: "내가 언제까지 이런 뒤치닥거리를 해야 하지?" },
      { t: "d", who: "manager", text: "그, 죄송하기는 한데요." },
      { t: "d", who: "manager", text: "한범아, 나 지금 이해가 잘 안되는데, 어떻게 된 거지?" },
      { t: "d", who: "lee_hanbeom", text: "좀비라고 하셨죠? 좀비는 사람을 감염시킵니다. 하지만 가령, 좀비를 감염시키는 것이 있다면 어떨까요, 애초부터 저 좀비들이 민준군에게서 기원한 거라면?" },
      { t: "d", who: "manager", text: "…여전히 이해가 안 되는데." },

      /* 이 대사부터 장이 끝날 때까지 배경이 갈립니다 (사용자 지침 2026-09-04) —
       * 놀이공원이 되어 버린 신해수남고와, 그것을 둘러싼 채 멈춰 선 병력. */
      { t: "place", img: "assets/scene/신해수랜드 대치중.jpg", name: "신해수랜드 대치중" },
      { t: "d", who: "lee_hanbeom", text: "그 답은 곧 알게 될 것 같습니다. 일단 메카고질라에 올라타시죠. 신해수남고, 바로 앞에 있으니까요." },
      
      { t: "n", text: "다행히 부산행 사건에서 사상자는 없었다." },
      { t: "d", who: "guide", text: "그리고 김연준, 너는 이리로 오도록." },
      { t: "d", who: "김연준", text: "네이~" },
      { t: "d", who: "guide", text: "장난기는 좀 빼도록." },
      { t: "d", who: "김연준", text: "네이~" },

      { t: "d", who: "manager", text: "…신해수남고라..." },
      { t: "d", who: "cha_minjun", text: "형도 설레?",
        /* 「신해수랜드 실장」 전용 — 장을 닫는 한마디. 신해수랜드를 눈앞에 두고 */
        alt: [ { when: { equip: { who: "cha_minjun", titleHas: "신해수랜드 실장" } },
                 text: "올 것이... 왔군.",
                 portrait: "assets/enemy/혈귀화한 차민준.png" } ] },
      { t: "d", who: "manager", text: "아니." },

      { t: "n", text: "- 새로운 교육위원 획득 -" },
      { t: "advisor", name: "김연준", title: "남부협회 3과" },
      { t: "codex", n: "곁가지" },
      { t: "end", text: "6.5장 종료 — 다행히, 사상자는 없었다." }
    ]
  },
  {
    id: "ch7_1", no: "7-1", title: "돌아간 학교", part: "ch7", lead: "cha_minjun", skip: true,
    img: "assets/scene/신해수랜드 대치중.jpg",
    place: "P사",
    /* 7장을 세 부분으로 나눴습니다(사용자 지침 2026-12-21 — 8장처럼 7-1 · 7-2 · 7-3).
     *   7-1 학교 앞 → 1층 → 2층            · 7-2 보건실 → 교장실(신해수) → 3층
     *   7-3 차민준 첫 전투 → 4층 설득전 → G안 → 결말
     * 신해수에게 지면 보건실 편성 자리로 되감기므로 보건실부터 7-2 입니다(편성 자리와 그 전투가 한 부분에).
     * 옛 보관함의 "ch7" 클리어 · 이어하기 자리는 engine.js 의 CHAPTER_SPLITS 가 옮깁니다. */
    group: { no: "7장", title: "호감이 끝나는",
      summary: "여섯 번째 황금교본. 되돌아간 학교, 그리고 끝나지 않은 마음.",
      glassNote: "기괴한 노래가 흘러나온다." },
    require: ["cha_minjun"],
    scenes: [


      /* ── 진입 — P사와의 접선 ──────────────────────────── */
      { t: "place", img: "assets/scene/신해수랜드 대치중.jpg", name: "신해수남자고등학교 앞" },
      { t: "n", text: "학교에 가까워질수록 신생 L사의 인원들은 위화감을 느낀다." },
      { t: "d", who: "driver", text: "…" },
      { t: "d", who: "driver", text: "난리구만..." },
      { t: "d", who: "cha_minjun", text: "학교에 무슨 일이 있었던 거야?" },
      { t: "n", text: "학교를 중심으로 P사의 제3무리 익룡 토벌대가 방어선을 구축하고 있었다." },
      { t: "d", who: "manager", text: "곧 알게 될거야." },
      { t: "n", text: "차민준은 놀란 눈으로 바깥을 바라본다." },

      /* P사 부장 '최' 와의 대화 — 사용자 지침(2026-08-28)으로 늘렸습니다.
       * 인사·경위 설명 대목은 원작에 요약만 있어 새로 지었고, 이어지는
       * "왜 진작 포격 안했지" / "저 안에 여러분이 찾는 게" 두 줄만 원작 그대로입니다. */
      { t: "n", text: "메카고질라가 신해수남고의 주차장에 도착하고, 작성위원들은 차례로 내려서 짐을 챙겼다." },
      { t: "n", text: "P사 익룡무리의 전투원들이 총과 중화기로 학교를 애워싸고 있었고," },
      { t: "n", text: "학교에서는 기괴한 음악이 새어나오고 있었다." },
      { t: "d", who: "seong_siyun", text: "꼭 놀이공원같네요." },
      { t: "d", who: "'최'", text: "눈치가 빠르군요." },
      { t: "d", who: "manager", text: "시윤이가 처세는 괜찮죠." },
      { t: "n", text: "제복을 입은 사람 하나가 방어선 앞으로 걸어 나온다." },
      { t: "d", who: "'최'", text: "아, 소개가 늦었군요. P사 제3무리 부장, '최'입니다." },
      { t: "d", who: "'최'", text: "오랜만입니다, 지성군." },
      { t: "d", who: "manager", text: "네, 저도.. 오랜만이에요. 오면서 이야기는 전달받았지만... 작성위원들에게도 설명이 필요하기는 해서, 상황을 좀 들어야 할 것 같은데요." },
      { t: "d", who: "'최'", text: "특이점에 준하는, 강력한 이상현상이 신해수남자고등학교에 펼쳐진 상태입니다." },
      { t: "d", who: "cha_minjun", text: "네?" },
      { t: "d", who: "'최'", text: "소규모 타격부대를 몇 차례 넣었습니다만, 전부 실패했습니다. 더 밀어 넣고 싶지는 않군요." },
      { t: "d", who: "seong_siyun", text: "그니까... 총든 군인으로 해결이 안된다는 거에요?" },
      { t: "d", who: "manager", text: "왜 진작 포격하지 않은 거죠?" },
      { t: "d", who: "'최'", text: "N사에서 연락이 있기도 헀고... 저 안에 여러분이 찾는 게 있으니까요. 이거, 거래잖아요?" },
      /* 최의 「거래」에 대한 반응 — 원작에 없는 자리입니다. 이한범에게
       * 받게 했습니다: 이 장 후반에서 「라슈컴과 수감자의 계약」을 설명하는
       * 것도 그이므로, 같은 말("거래")을 여기서 한 번 먼저 흘려 두는 셈입니다.
       * 김두현은 그 말을 곱게 듣지 않는 쪽으로 받습니다(2층 「하나회」 대목과
       * 같은 결). */
      { t: "d", who: "lee_hanbeom", text: "저희가 위층에서 찾을 것을 들고 나오면, 저쪽은 학교를 무너뜨리지도 않아도 되고요." },
      { t: "d", who: "kim_duhyeon", text: "…말은 곱게 하지만... 결국 안으로 들어가는 건 우리라는 소리 아닌가." },
      { t: "d", who: "'최'", text: "부정하지는 않을게요. 저희는 그저, 여러분이 실패했을 때를 대비해서 학교를 포격할 준비만 하고 있곘습니다." },

      { t: "d", who: "cha_minjun", text: "으아아, 형~ 믿을 수가 없어-" },
      { t: "n", text: "차민준은 하축론에게 안기려고 하나 하축론은 차민준을 밀어낸다." },
      { t: "d", who: "driver", text: "난 알고 있었는데, 너는 왜 몰랐던 거야?" },
      { t: "d", who: "cha_minjun", text: "어,,, 공부하느라 바빠서?" },
      { t: "d", who: "driver", text: "잊어버리고 싶었던 것은 아니고?" },

      { t: "d", who: "manager", text: "이 안에 뭐가 있는 건가요?" },
      { t: "d", who: "'최'", text: "혈귀, 라고 부르는 것들이에요." },
      { t: "d", who: "'최'", text: "본래 사람이었던 것들입니다. 되도록 죽이지 말고 데려와 주셨으면 합니다 — 저희 쪽에서 되돌릴 방법을 찾고 있어서요." },

       /* 잡담 — 진입 전 (사용자 지침 2026-08-31, 원작에 없는 자리).
       * 대사가 적었던 성시윤·송하민·유아인 위주로 채웠습니다. */
      { t: "d", who: "seong_siyun", text: "안으로 들어가면 층마다 정리하면서 올라가는 편이 낫겠죠. 무리해서 한 번에 훑지 말고." },
      { t: "d", who: "song_hamin", text: "민준이랑... 정빈님 학교라고 여기가...?" },
      { t: "d", who: "yu_ain", text: "저 안에 있는 게 진짜로 사람이긴 한 거죠? 방송에서 보던 거랑은 또 다르네." },
      { t: "n", text: "라슈 컴퍼니의 작성위원들은 학교의 1층부터 진입하여 마지막 층까지. 진입을 개시했다." },


      /* ── 1층 · 복도 → 시청각실 ─────────────────────────── */
      { t: "place", img: "assets/scene/신해수랜드 1층.jpg", name: "신해수남고 1층" },
      { t: "n", text: "현관을 넘어서자마자 복도 저편에서 혈귀 몇이 비틀거리며 다가온다." },
      /* 잡담 — 이소정·김태성(사용자 지침 2026-08-31, 원작에 없는 자리) */
      { t: "d", who: "lee_sojeong", text: "…걸음걸이가 영 별로네. 저런 건 취향이 아니야." },
      { t: "d", who: "kim_taeseong", text: "저것들, 그냥 다 태워버리면 안 되나요?" },
      { t: "battle", foe: "hyeolgwi" },
      { t: "n", text: "1층의 시청각실에 들어서자 마주한 것은 신해수랜드의 기록관 김이었다." },
      { t: "d", who: "cha_minjun", text: "오랜만이야!! 여기 있었구나~",
        /* 「신해수랜드 실장」 전용 — 실장이면 «기록관»을 직함으로 알아봅니다 */
        alt: [ { when: { equip: { who: "cha_minjun", titleHas: "신해수랜드 실장" } },
                 text: "기록관... 그런 직책으로 끼워져 있었나.",
                 portrait: "assets/enemy/혈귀화한 차민준.png" } ] },
      { t: "d", who: "김...", text: "...차 민준… 너 때문에..." },
      { t: "n", text: "...하지만 무언가 분위기가 다른 것을 알고 차민준은 멈춰서게 된다." },
      { t: "battle", foe: "gimhuijae" },
      { t: "n", text: "전투에서 승리하면서, 김의 기록들은 들리지 않게 된다." },
      { t: "d", who: "park_suo", text: "...막았다." },
      { t: "d", who: "seong_siyun", text: "스케이트장에서 무슨 일이 있었던 거에요?" },
      { t: "d", who: "kim_duhyeon", text: "뭐긴 뭐겠어, 그 에고기프트랑 관련 있겠지." },
      { t: "d", who: "park_suo", text: "...궁금해하지 마세요." },
      { t: "n", text: "기록관은 조용하게 차민준을 원망했다." },
      { t: "d", who: "김...", text: "이 모든 게 너 때문이야 차민준… 너의 그 잘못된 선택 때문에 우리 학교가 이렇게 됐어…" },
      { t: "d", who: "cha_minjun", text: "설명을 해줘, 무슨 일을 말하는 거야." },
      { t: "d", who: "김...", text: "...차 민준… 너 때문에..." },
      { t: "d", who: "cha_minjun", text: "뭐였지? 진짜..." },
      { t: "d", who: "driver", text: "...기억 안 나?" },
      { t: "n", text: "제압된 기록관을 확보하러 P사의 직원들이 도착하자." },
      { t: "n", text: "다음 층으로 올라가는 계단이 보였다." },

      /* ── 2층 · 보건실 → 교장실 앞 ─────────────────────── */
      { t: "place", img: "assets/scene/신해수랜드 2층.jpg", name: "신해수남고 2층" },
      { t: "n", text: "계단참에서도 혈귀 몇이 뒤엉켜 튀어나온다." },
      { t: "d", who: "lee_sojeong", text: "…또인가?" },
      { t: "d", who: "kim_taeseong", text: "일단 처리하죠?" },
      { t: "battle", foe: "hyeolgwi" },
      /* 잡담 — 이경원·김하주(사용자 지침 2026-08-31, 원작에 없는 자리) */
      { t: "d", who: "lee_gyeongwon", text: "…이런 데, 익숙해지고 싶지 않은데." },
      { t: "d", who: "kim_haju", text: "집에 가고 싶다." },
    ]
  },
  {
    id: "ch7_2", no: "7-2", title: "교장실", part: "ch7", lead: "cha_minjun", skip: true,
    img: "assets/scene/신해수랜드 보건실.jpg",
    require: ["cha_minjun"],
    scenes: [
      { t: "place", img: "assets/scene/신해수랜드 보건실.jpg", name: "보건실" },
      { t: "n", text: "보건실이 눈에 들어온다." },
      { t: "d", who: "kim_taeseong", text: "그럼 우리 보건실에서 쉬었다가 갈까요?" },
      { t: "d", who: "lee_hanbeom", text: "태성아, 느낌이 좋지 않은데." },
      /* 사용자 지침(2026-09-06) — 곧이어 교장실에서 «싸운다»를 고르면
       * 신해수(shinhaesu_principal, 위 FOES)와 벽급 전투가 붙는데, 그 앞에
       * 중간 저장 자리가 하나도 없었습니다(3층의 party 자리는 4층 진입
       * 직전이라 너무 멀리 있습니다). 그래서 박상원 전투 바로 앞에 새로
       * 하나 둡니다 — 이후 신해수 전투에서 져도 이 자리(S.storySave)로
       * 돌아옵니다(engine.js defeat() 참고, 중간에 다른 party 자리가 없는 한
       * 계속 이 자리가 유효합니다). */
      { t: "party", text: "보건실 안이 심상치 않다. 편성을 손보십시오." },
      { t: "battle", foe: "baksangwon" },
      { t: "place", img: "assets/scene/신해수랜드 교장실.jpg", name: "교장실 앞" },
      { t: "n", text: "그리고 박상원이 쓰러진 곳에 등장한 신해수랜드의 교장 신해수." },
      { t: "d", who: "신해수", text: "교장실 앞이 이렇게 시끄럽다니." },
      { t: "d", who: "신해수", text: "당신들도… 파티를 즐기기 위해 오셨습니까? 아… 기쁘군요…" },
      { t: "d", who: "manager", text: "이 모든 사태의 원흉이 바로 너냐 신해수!" },
      /* 「하나회」관련 대사는 김두현이 받습니다(사용자 지침 2026-08-28). */
      { t: "d", who: "kim_duhyeon", text: "하나회에 대한 존중은 어디로 간거냐?" },
      { t: "d", who: "신해수", text: "이 모든 사태의 원흉은…" },
      { t: "d", who: "신해수", text: "제가 아니라 그 옆의 차민준 씨한테 있습니다만…" },
      { t: "d", who: "cha_minjun", text: "...??" },
      { t: "d", who: "cha_minjun", text: "나요?",
        /* 「신해수랜드 실장」 전용 — 신해수의 지목에 대한 반응 — 시치미인가, 다른 반응인가 */
        alt: [ { when: { equip: { who: "cha_minjun", titleHas: "신해수랜드 실장" } },
                 text: "책임을 그냥 돌리기만 하려는 것인가...",
                 portrait: "assets/enemy/혈귀화한 차민준.png" } ] },
      { t: "d", who: "driver", text: "..." },
      { t: "d", who: "신해수", text: "저는 그저, 그 분이 원하시는 대로 해드렸을 뿐이고요." },
      { t: "d", who: "신해수", text: "이렇게라도 하지 않았으면, 민준씨는 이곳에 돌아오지도 않았겠죠.." },
      { t: "n", text: "신해수는 싸울 생각도 없어보였다." },
      { t: "d", who: "kim_duhyeon", text: "그런 이유로 …이런 짓을 정당화할 수 있다고 생각하나?" },

      /* ── 선택지 — 신해수와 싸울 것인가 (사용자 지침 2026-09-06) ─────
       * 원작은 "싸울 생각도 없어보였다"로 못박아 두어(위 줄) 정규 진행은
       * 대화만으로 끝나지만, 여기서 새 갈림길을 둡니다. 「불필요한 싸움은
       * 하지 말자」는 원작 그대로 아래 "자연과학의 층으로 가세요"로 바로
       * 이어지고(shinhaesu_peace 로 건너뜀), 「용서할 수 없다」는
       * shinhaesu_principal(위 FOES, G안의 3배 수치 · noMirror:true ·
       * 3턴마다 강타 대신 광역)과 붙습니다. 이겨도 져도(이겨야 다음으로
       * 넘어갑니다 — 각본 전투가 아니라 보통 승리) 결국 같은
       * shinhaesu_peace 대사로 합류합니다. */
      { t: "choice", prompt: "신해수를 어떻게 하시겠습니까?", options: [
        { text: "그래, 불필요한 싸움은 하지 말자.", goto: "shinhaesu_peace" },
        { text: "이런 일을 벌인 너를 용서할 수 없다.", goto: "shinhaesu_fight" }
      ]},

      { t: "label", id: "shinhaesu_fight" },
      { t: "d", who: "신해수", text: "…아, 그렇게 나오시는군요." },
      { t: "n", text: "신해수의 표정에서 웃음기가 걷힌다." },
      /* 이 전투에서 지면 2층 보건실 앞(박상원 전투 직전)의 중간 저장 자리로
       * 돌아갑니다 — 이 장에서 그 앞의 마지막 { t:"party" } 자리입니다.
       * rewindText 는 돌아가기 직전에 한 줄 적어 주는 말입니다(사용자 지침
       * 2026-09-11) — 아무 말 없이 화면만 갈리면 어디로 왔는지 어긋납니다.
       * 안 적으면 engine.js 의 기본 줄을 씁니다(defeat() 참고). */
      { t: "battle", foe: "shinhaesu_principal",
        rewindText: "…정신이 들자 다시 보건실 문 앞이었다. 시간이 되감긴 것이다 — 아직 아무도 쓰러지지 않았고, 교장실 문도 열리지 않았다." },
      { t: "n", text: "신해수는 크게 다친 채로, 그러나 여전히 웃으며 주저앉는다." },
      { t: "d", who: "신해수", text: "…역시, 이렇게 될 줄 알았어요." },

      { t: "label", id: "shinhaesu_peace" },
      /* 세 줄 잡담 — 화자를 배분했습니다(원작 대사 자체는 그대로). */
      { t: "d", who: "신해수", text: "자연과학의 층으로 가세요. 그곳에 모든 것이 남아있으니." },
      { t: "d", who: "park_suo", text: "자연과학의 층?" },
      { t: "d", who: "cha_minjun", text: "신해수남고의 4층이야." },
      { t: "d", who: "chu_minsu", text: "도서관도 아니고, 왜 그런 식으로 이름을 붙인 거야?" },
      { t: "d", who: "kim_duhyeon", text: "그럼 2층은 인문사회의 층, 3층은 창의융합 그런 식이라도 돼?" },
      { t: "d", who: "driver", text: "놀랍게도." },
      { t: "d", who: "kim_duhyeon", text: "하?" },

      /* ── 3층 · 계단 앞 ─────────────────────────────────── */
      { t: "place", img: "assets/scene/신해수랜드 3층.jpg", name: "신해수남고 3층" },
      { t: "n", text: "3층으로 오르는 길목에서도 혈귀 몇이 마지막으로 달려든다." },
      { t: "d", who: "lee_gyeongwon", text: "…온다." },
      { t: "battle", foe: "hyeolgwi" },
      { t: "n", text: "차민준은 4층으로 올라가는 계단 앞에서 멈추어선다." },
      { t: "d", who: "park_suo", text: "왜?" },
      { t: "d", who: "cha_minjun", text: "여기, 올라가면 안돼.",
        /* 「신해수랜드 실장」 전용 — 아래 하축론 줄과 짝입니다 */
        alt: [ { when: { equip: { who: "cha_minjun", titleHas: "신해수랜드 실장" } },
                 text: "잠시... 멈추지.",
                 portrait: "assets/enemy/혈귀화한 차민준.png" } ] },
      { t: "n", text: "하축론은 상황을 예상하고 읊조린다." },
      { t: "d", who: "driver", text: "기억… 났구나." },
      { t: "d", who: "driver", text: "네가 여기를 떠난 이유.",
        /* 「신해수랜드 실장」 전용 — 위 「여기, 올라가면 안돼.」와 짝입니다.
         * ⚠ 이 alt 가 걸리면 «말하는 사람이 차민준으로 바뀝니다» — applyAlt 가
         * 화자를 who → 조건에 걸린 사람 → 원래 화자 순으로 찾는데,
         * equip: { who: "cha_minjun" } 이 「걸린 사람」을 만들어 원래 화자
         * (하축론)를 밀어내기 때문입니다. 그래서 실제로는
         *   하축론: 기억… 났구나.  /  차민준: 그렇다면 운명이 다시 여기로,
         * 로 나옵니다 — 확인받고 그대로 두기로 했습니다(2026-09-11).
         * 하축론이 말하게 하려면 아래 alt 안에 who: "driver" 를 더하면 됩니다. */
        alt: [ { when: { equip: { who: "cha_minjun", titleHas: "신해수랜드 실장" } },
                 text: "그렇다면 운명이 다시 여기로,",
                 portrait: "assets/enemy/혈귀화한 차민준.png" } ] },
      { t: "n", text: "항상 가벼운 모습을 보이다가 무거운 목소리를 내는 차민준을 보고 수감자들은 당황한다." },
      { t: "d", who: "cha_minjun", text: "이한범. 지금이 약속의 때야?",
        /* 「신해수랜드 실장」 전용 — 계약을 이미 알고 온 사람의 말투로 */
        alt: [ { when: { equip: { who: "cha_minjun", titleHas: "신해수랜드 실장" } },
                 text: "이한범, 지금이 약속의 때라고, 말하고 싶은 건가?",
                 portrait: "assets/enemy/혈귀화한 차민준.png" } ] },
      { t: "n", text: "이한범은 말없이 고개를 끄덕인다." },
      { t: "d", who: "cha_minjun", text: "그럴리가 없잖아. 여기가, 여기.." },
      { t: "d", who: "cha_minjun", text: "여기서 내가 올라간다고. 그 약속이 이루어질 것 같아?" },
      { t: "d", who: "lee_hanbeom", text: "나는 모든 걸 가르쳐줬어 형. 모든 게 준비되어 있는걸." },
      { t: "d", who: "lee_hanbeom", text: "범블비도, 학교도, 데이트 장소도." },
      { t: "d", who: "manager", text: "한범아, 이 대화가 무슨 의미야? 난 이해가 안돼." },
      { t: "d", who: "driver", text: "이제 말해줘 한범아." },
      { t: "d", who: "lee_hanbeom", text: "차민준과 라거슈타트의 계약에 대한 이야기에요." },
      { t: "d", who: "lee_hanbeom", text: "라거슈타트는 다른 수감자들이 그러했듯 수감자들이 원하던 것을 주고, 수감자들은 그만큼 라슈컴에 봉사하는 구조죠." },
      { t: "d", who: "lee_hanbeom", text: "그리고 지금이 차민준 수감자의 계약이 이행될 때고요." },
      { t: "d", who: "cha_minjun", text: "... 너는 날 속인 거야. 내 마음을… 나의 사랑을 찢어놓았을 뿐이라고." },
      { t: "d", who: "lee_hanbeom", text: "하지만 그 사랑이 시작된 곳 또한. 여기인걸요." },
      { t: "d", who: "cha_minjun", text: "그럼 나를 기만한 대가를 치러." },
      { t: "d", who: "manager", text: "싸운다고?" },
      { t: "d", who: "driver", text: "..." },
      { t: "n", text: "차민준의 랜스가 위 층이 아니라 다른 작성위원들을 향한다." },
      { t: "n", text: "차민준의 눈은 붉게 빛나고, 머리카락은 이글거렸으며," },
      { t: "n", text: "랜스의 끝은 날카롭게 벼려져있었다." },

    ]
  },
  {
    id: "ch7_3", no: "7-3", title: "자연과학의 층", part: "ch7", lead: "cha_minjun", skip: true,
    img: "assets/scene/신해수랜드 3층.jpg",
    /* 장 require 를 두지 않습니다 — 첫 장면에서 차민준을 편성에서 빼므로(banParty), 들어올 때
     * 차민준을 세우라고 하면 바로 다시 빼는 꼴이 됩니다. 4층에서 unban 과 함께 require 가 다시 섭니다. */
    scenes: [
      { t: "place", img: "assets/scene/신해수랜드 3층.jpg", name: "신해수남고 3층" },
      /* ── 차민준 · 첫 번째 전투(각본, 못 이김) ──────────────────
       * 사용자 지침(2026-09-01) — 차민준이 이 전투 직전에 적으로 돌아서므로
       * 편성할 수 없습니다. engine.js 의 banParty (t:"party" 의 ban 필드)로
       * 지금 편성에서 빼고, 다시 못 고르게 잠급니다. 장 자체는
       * require:["cha_minjun"]이지만, 금지된 사람은 그 검사에서 빠지므로
       * (banParty 주석 참고) 편성을 확정할 수 있습니다.
       * 대사("그러니 너희도 무기를 들어.")는 원작에 없어 새로 지었습니다 —
       * 편성을 고칠 계기를 자연스럽게 주려는 것입니다. */
      { t: "d", who: "호감에 도달하지 못한 차민준", text: "...너희도 무기를 들어." },
      { t: "party", ban: ["cha_minjun"],
        text: "차민준을 편성에서 뺍니다 — 곧 그를 상대로 싸워야 합니다. 편성을 손보십시오." },
      /* ── 차민준 · 첫 번째 전투(각본 전투) ────────────────────────
       *  원작이 "단 한 명의 차민준을 이기지 못한다"고 결과를 못박아 두었으므로
       *  lose:"story" 입니다 — 져도 이야기는 그대로 이어집니다.
       *
       *  다만 «못 이긴다»가 수치로도 느껴져야 한다는 지침(2026-09-11)에 따라
       *  이 전투에만 9턴째 확정 전멸을 답니다. aoeFlat 은 피해를 수로 못박아
       *  방어·방어 태세·교정·갑주 어느 것으로도 못 깎습니다(engine.js 참고).
       *  1000 은 어떤 작성위원의 최대 체력보다도 한참 위라, 9턴이 오면
       *  편성이 어떻든 반드시 전원이 눕습니다.
       *
       *  이 셋은 «이 전투 장면»에만 적습니다 — 같은 개체가 4층에서 설득
       *  전투로 한 번 더 서는데, 그쪽까지 9턴에 전멸시키면 설득이 성립하지
       *  않기 때문입니다(그쪽은 10턴을 버티는 전투입니다). */
      { t: "battle", foe: "cha_minjun_bloodfiend", lose: "story",
        aoeEvery: 9, aoeFrom: 9, aoeFlat: 1000,
        aoeLine: "호감은, 여기서 끝이야.",
        aoeWarn: "랜스를 크게 돌려 세운다.  이건 피할 수 있는 것이 아니다.",
        /* endText 는 «체력을 20% 아래로 깎아» 물러나게 한 갈래에서만 나옵니다
         * (scriptedEnd). 전멸해서 끝나는 갈래(defeat 의 loseOk)에서는 안 나옵니다.
         * 여태 바로 아래 나레이션과 똑같은 글이 적혀 있어, 그 갈래로 끝나면
         * 같은 문장이 연달아 두 번 나왔습니다 — 겹치지 않게 다시 적었습니다
         * (2026-09-11). 아래 나레이션은 두 갈래 모두에서 한 번 나옵니다. */
        endText: "차민준은 더 상대할 것이 없다는 듯, 랜스를 내리고 계단 쪽으로 몸을 돌린다." },

      /* 두 줄 잡담 — 화자를 배분했습니다. 노란테가 다급히 묻고, 이한범이
       * 짧게 받아친 뒤 바로 아래 긴 설명으로 이어집니다. */
      { t: "n", text: "차민준은 완전히 자아를 잃어버렸는지, 작성위원들을 모두 쓰러뜨리고 4층으로 올라간다." },
      { t: "d", who: "manager", text: "얘들아, 괜찮아?" },
      { t: "d", who: "park_suo", text: "어깨가 빠진 것 같긴 한데요." },
      { t: "d", who: "kim_taeseong", text: "괜찮아요." },
      { t: "d", who: "lee_hanbeom", text: "..." },
      { t: "d", who: "manager", text: "쟤는 올라가기 싫다매? 왜 올라가는 거야?" },
      { t: "d", who: "lee_hanbeom", text: "위에, 저 형이 찾던 것이 있기 때문이니까요." },
      { t: "d", who: "manager", text: "이제 말해줄 때도 됐잖아! 차민준에게 무슨 일이 있었던 거야." },
      { t: "d", who: "lee_hanbeom", text: "차민준이 원래 이 학교의 학생이었다는 것은 알거에요." },
      { t: "d", who: "lee_hanbeom", text: "하지만 차민준이 이 학교를 떠난 이유도 이 곳에 있죠." },
      { t: "d", who: "lee_hanbeom", text: "4층에 있을 신해수랜드의 여왕, G안. 그 사람이 차민준이 이곳에 돌아온 이유입니다." },
      /* 세 줄 잡담 — 마지막 줄은 김희재의 말이 그대로 되풀이됩니다(1층 등장
       * 대사와 동일) — 「기록」이 다시 재생되는 연출로 보고 김희재 목소리로
       * 붙였습니다. */
      { t: "d", who: "driver", text: "그리고 그 사람이 신해수남고를 신해수랜드로 만들었겠지." },
      { t: "d", who: "lee_hanbeom", text: "네." },

      /* ── 4층 · 자연과학의 층 ───────────────────────────── */
      { t: "place", img: "assets/scene/신해수랜드 4층.jpg", name: "신해수남고 4층 · 자연과학의 층" },
      { t: "n", text: "차민준이 올라간 곳에는 신해수랜드의 여왕, G안이 있었다." },
      { t: "d", who: "신해수랜드의 여왕 G안", text: "축하해, 이제 모든 길이 다 열렸어. 이야기가 이제야 완성되었네.", caption: true },
      { t: "d", who: "호감에 도달하지 못한 차민준", text: "그리고 그 이야기는, 영원하겠지." },
      { t: "n", text: "뒤따라 올라온 작성위원들은 G안과, 그 옆에 무릎을 꿇은 차민준을 발견한다." },
      { t: "d", who: "신해수랜드의 여왕 G안", text: "그럼 민준아, 날 위해 이 왕국을 지켜줘." },
      { t: "d", who: "호감에 도달하지 못한 차민준", text: "물론이지." },

      /* ── 차민준 · 두 번째 전투(설득 전투) ──────────────────────
       * 사용자 지침(2026-09-01)으로 확정 — G안이 아니라 차민준을 상대로
       * 싸웁니다(위 FOES 의 cha_minjun_bloodfiend 주석 참고. "적의 성능은
       * 각본 전투와 동일"이라 3층과 같은 개체를 그대로 씁니다). 체력을 깎아
       * 이기는 대신, engine.js 의 persuade 틀로 정해진 턴(4턴)을 버티면
       * 설득이 성공한 것으로 치고 끝납니다 — 원작 대사(위 NOTES.md 인용문
       * "민준형 이건 형이 원하던 이야기가 아니야" 이하)를 턴마다 나눠
       * 끼워 넣었습니다. 마지막 턴의 대사가 곧 설득 성공 선언이라, 턴이
       * 차면 차민준은 쓰러져 사라지는 대신 그대로 서서 다음 장면(혈귀들의
       * 마지막 저항)으로 이어집니다(persuadeEnd, engine.js 참고). */
      { t: "battle", foe: "cha_minjun_bloodfiend",
        persuade: {
          turns: 10,
          /* 8턴이 끝나는 순간부터 차민준의 모습을 무대에서 내립니다
           * (사용자 지침 2026-09-11). 9턴째부터는 그가 제 목소리로
           * 말하기 시작하므로(아래 lines 의 9·10), 혈귀가 된 모습이
           * 계속 서 있으면 글과 그림이 어긋납니다. 전투는 그대로
           * 이어집니다 — 안 보일 뿐 여전히 칩니다. */
          hideFoeAfter: 8,
          lines: {
            7: [
              { who: "lee_hanbeom", text: "민준형 이건 형이 원하던 이야기가 아니야." },
              { who: "manager", text: "...대학도 가고, 오티도 가고, 새로운 세상을 같이 경험하기로 했잖아." },
              { who: "호감에 도달하지 못한 차민준", text: "..." }
            ],
            8: [
              { who: "kim_duhyeon", text: "형 없는 라거슈타트는 상상해본 적 없어!" },
              { text: "작성위원들의 외침이 조금씩 차민준에게 닿고, 차민준은 조금씩 멈춰선다." }
            ],
            9: [
              { who: "cha_minjun", text: "...이한범. 너만 아니었어도." },
              { who: "lee_hanbeom", text: "잘 돌아왔어요." }
            ],
            10: [
              { who: "신해수랜드의 여왕 G안", text: "이렇게, 이렇게 포기하는 거야 민준아? 이게 네가 말하던 호감이야?" },
              { who: "cha_minjun", text: "호감… 그래, 나는, 더 큰 세상에서 나를 좋아해주는 사람들과 함께 싸우겠어." },
              { who: "cha_minjun", text: "그렇게, 호감이 끝나지 않는 거라면. 나는 계속해서 내 꿈을 위해 노력할 거야." },
              { who: "cha_minjun", text: "그러니 우리, 여기까지 하자.", caption: true }
            ]
          }
        } },

      /* 설득이 성공하며 차민준이 돌아왔으므로, 다시 편성할 수 있게 풀어
       * 줍니다(unban — 사용자 지침 2026-09-01). 곧 있을 G안 최종전은
       * require:["cha_minjun"]으로 다시 그를 반드시 세우게 합니다 — "이대로
       * 진행"이 뜨지 않고, 편성에 그가 들 때까지 편성 창이 되풀이됩니다. */
      { t: "party", unban: ["cha_minjun"], require: ["cha_minjun"],
        text: "차민준이 제정신을 되찾았습니다. 다시 함께 싸울 수 있도록 편성을 손보십시오." },

      /* G안의 마지막 저항 — 원작의 "혈귀들이 4층으로 모여든다. 물리치고"를
       * 실제 전투로 만들었습니다(사용자 지침 — 잡졸전을 더 끼워도 좋다). */
      { t: "n", text: "신해수랜드의 모든 혈귀들이 4층으로 모여든다." },
      { t: "d", who: "park_suo", text: "또 온다." },
      { t: "d", who: "kim_duhyeon", text: "지겹다." },
      { t: "battle", foe: "hyeolgwi" },
      { t: "d", who: "lee_hanbeom", text: "그러면 이제." },
      { t: "n", text: "작성위원들은 쏟아지는 혈귀들을 물리치고, 마침내 G안에게 랜스를 겨눈다." },

      /* ── 차민준 · 세 번째 전투(G안, 진짜 최종전) ──────────────
       * 사용자 지침(2026-09-01) — 위 설득 전투와 또렷이 나눈 최종전입니다.
       * joinIn 같은 난입 틀은 쓰지 않습니다. 체력을 깎아 이기는 보통 승리. */
      { t: "battle", foe: "shinhaesuland_gan" },
      { t: "d", who: "신해수랜드의 여왕 G안", text: "고마워." },
      { t: "d", who: "cha_minjun", text: "수능, 끝나고 보자." },
      { t: "d", who: "lee_hanbeom", text: "말도 안되는 약속을 하려고 하네." },
      { t: "n", text: "G안은 원하던 것을 이뤘다는듯, 활짝 마지막으로 웃어보인다." },
      { t: "n", text: "G안은 황금교본을 뽑아내 차민준의 손에 쥐어주고, 그 자리에 쓰러진다." },
      { t: "d", who: "lee_hanbeom", text: "됐군요." },
      { t: "d", who: "kim_duhyeon", text: "P사에도 사태 종결이라고 연락했어." },
      { t: "codex", n: "6" },   // 본편 황금교본 여섯 번째(ch6 이 n:"5" 였음, data/story.js 참고)

      /* ── 결말 ─────────────────────────────────────────── */
      { t: "place", img: "assets/scene/신해수랜드 사건해결.jpg", name: "사건 해결 후" },
      { t: "n", text: "혈귀가 되었던 사람들이 모두 원래대로 돌아오고," },
      { t: "n", text: "신해수랜드는 원래의 신해수남자고등학교로 돌아온다." },
      { t: "n", text: "P사의 타격대가 상황을 정리하면서 교장 신해수는 체포되고, 기록관 김과 박상원은 라슈컴의 특작부대가 데려간다." },

      /* 최와의 마무리 — 사용자 지침으로 늘렸습니다. 원작에 없는 자리입니다. */
      { t: "d", who: "'최'", text: "수고했어, 정리는 저희가 맡겠습니다. 이번에도 신세를 졌군요." },
      { t: "d", who: "manager", text: "김과 박상원은 어떻게 되나요?" },
      { t: "d", who: "'최'", text: "본래대로 돌아왔으니, 그쪽 사정을 들어 봐야죠. 결과는 따로 전해 드리겠습니다." },
      /* 최가 물러가는 자리 — 원작에 없습니다. 「다시 얽힐 여지를 남길지」는
       * 남기는 쪽으로 정했습니다: 이 장이 끝나면 그가 보조 교육위원
       * 「최 · P사 익룡무리 부장」으로 서게 되므로(아래 ADVISORS 참고),
       * 여기서 관계를 끊어 버리면 그 자리와 어긋납니다. 그의 교육위원
       * 효과가 방어 위주(「방어선은 함부로 무너지지 않는다」)라 마지막 말도
       * 방어선 쪽으로 맞췄습니다. */
      { t: "d", who: "'최'", text: "일단 뭐, 잘 하고 있는 것 같네, 지성군." },
      { t: "d", who: "manager", text: "아닙니다.. 아직 많이 부족한 걸요." },
      { t: "d", who: "'최'", text: "그걸 아는 게 중요한 거지." },
      { t: "d", who: "'최'", text: "다음에 봐요. 다음에는, 일 말고 다른 것으로 보자고." },
      { t: "d", who: "manager", text: "좋아요!" },
      { t: "d", who: "'최'", text: "길잡이에게도 안부 전해주고~" },
      { t: "n", text: "'최'는 짧게 손을 흔들고 방어선 쪽으로 돌아간다." },

      /* 잡담 — 성시윤·송하민(사용자 지침 2026-08-31, 원작에 없는 자리) */
      { t: "d", who: "seong_siyun", text: "…차민준씨 얘기는, 그니까, 그분이 전 여친이었던 거에요?." },
      { t: "d", who: "cha_minjun", text: "그런 거 아니야!" },
      { t: "d", who: "song_hamin", text: "…다들 무사히 끝난 것만으로 된 거... 잖아?." },
      { t: "d", who: "cha_minjun", text: "그럼 신해수랜드, 아니 신해수남고는 이제...",
        /* 「신해수랜드 실장」 전용 — 스스로 고쳐 부르는 자리 — 실장이면 «안 고칠» 수도 */
        alt: [ { when: { equip: { who: "cha_minjun", titleHas: "신해수랜드 실장" } },
                 text: "이제 그럼 신해수랜드는,",
                 portrait: "assets/enemy/혈귀화한 차민준.png" } ] },
      { t: "d", who: "lee_hanbeom", text: "한동안 P사에서 관리하겠죠." },
      { t: "d", who: "cha_minjun", text: "... 최 군과 결탁한 것이오?" },
      { t: "d", who: "lee_hanbeom", text: "...아니 그 꼭 그런 것만은..." },

      { t: "n", text: "차민준은 여전히 이한범에게 불만이 많은 모양이었지만, 아무일 없었다는 듯 다시 원래의 밝은 모습으로 돌아온다." },

      /* 여기서부터는 학교를 떠나 배 안입니다(사용자 지침 2026-09-11) —
       * 아래 잡담은 돌아가는 길에 오가는 말이라 신해수랜드 배경에 얹혀
       * 있으면 어긋납니다. */
      { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 내부" },
      { t: "d", who: "cha_minjun", text: "형, 이거 봐라~ 내가 찾은 피규어~" },
      { t: "d", who: "driver", text: "괜찮아?" },
      { t: "d", who: "cha_minjun", text: "어? 뭐 때문에? 이거 건담도 봐라~ 상원이가 살짝 챙겨준 거다~" },
      { t: "d", who: "driver", text: "너 진지하게..." },
      { t: "d", who: "cha_minjun", text: "왜?" },
      { t: "d", who: "driver", text: "치매야?" },

    ]
  },
  {
    id: "ch7_5_gwonmosulsu", no: "7.5장", title: "권모술수가 난무하는", side: true, skip: true,
    img: "assets/scene/메카고질라 내부.jpg",
    banner: "assets/scene/공격받은 메카고질라.jpg",
    place: "메카고질라",
    summary: "숨겨 둔 것 하나가, 숨길 수 없는 것이 된다.",
    pitch: [
      "L사의 재시험 소식에 작성위원들 사이가 날카로워진다.",
      "숨겨 둔 것 하나가, 숨길 수 없는 것이 된다.",
      "권모술수는, 늘 사소한 것에서 시작된다."
    ],
    scenes: [

      /* ── ① 시험 소식 전파 ──────────────────────────────────
       *  2026-09-02 사용자 지침으로 장 전체 구조를 다시 짰습니다 —
       *  시험 소식 → 자잘한 사보타주 → 조 발표 → 조별 실기 시험 →
       *  사보타주 격화 → 로단 사건 → 길잡이 개입 마무리 → 필기 시험 →
       *  마무리. 판단해서 채운 곳은 NOTES.md 「장 구조 재배치」에
       *  적어 뒀습니다. */
      { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 내부" },
      { t: "n", text: "L사 본사에서 소집 연락이 온다. 내용은 작성위원들의 실력 점검. 작성위원들은 그들이 처음 입단할 때 치렀던 「검색능력평가」를 떠올린다." },
      { t: "d", who: "cha_minjun", text: "또 시험을 쳐요?" },
      { t: "d", who: "manager", text: "검색능력평가를 치른지 몇 년이나 지난 작성위원도 있는데, 시험을 한 번은 쳐야지. 이번에는 이모티콘같은 시시한 상품은 아니야." },
      { t: "d", who: "manager", text: "지난 번에 G사에서 사과의 뜻으로 협찬 받은 쥬라기공원 카드 팩 한 박스를 주겠다고 하네." },
      { t: "d", who: "cha_minjun", text: "아 진짜요오? 그러면 그 안에서 야로스 스피노가 나올 수도 있는 거잖아요?" },
      { t: "n", text: "민준군은 대단한 기대를 품고 있었는데," },
      { t: "d", who: "lee_hanbeom", text: "실제로 스피노사우루스는 나올 확률이 굉장히 낮아, 형." },
      { t: "d", who: "park_suo", text: "3카톤을 개봉해도 나오지 않는다는 이야기가 있는데." },
      { t: "n", text: "한범군과 수오군은 그런 민준군의 기대를 일축했다." },

      /* ── 잡담 — 감독관 셋 (사용자 지침 2026-08-31, 원작에 없는 자리) ──
       * 검색능력평가를 감독하러 강호영·김연준·이형우가 따로 파견된다는
       * 설정을 새로 얹었습니다. 셋 다 이미 여러 세계선의 교육위원으로
       * 나온 인물들이라(ADVISORS 참고), 그중 한 세계선이 이 장에서
       * 감독관으로 얼굴을 비친다고 봤습니다. 대사가 적었던 이소정·
       * 추민수·유아인·성시윤·송하민·김두현 위주로 채웠습니다. */
      { t: "n", text: "시험을 감독하러 세 사람이 따로 파견된다는 소식도 함께 전해진다 — 강호영, 김연준, 이형우." },
      { t: "d", who: "seong_siyun", text: "감독관까지 셋이나 오는 걸 보니, 이번엔 정말 봐주는 게 없겠네요." },
      { t: "d", who: "song_hamin", text: "…뭐, 언제까지고 미뤄둘 수 있는 것도 아니었으니까." },
      { t: "d", who: "chu_minsu", text: "감독관 셋. 각자 무엇을 채점하는지, 정확하고 짧게 알려 주십시오." },
      { t: "d", who: "manager", text: "그건 가서 직접 물어봐. 이형우 씨는 예전부터 알던 사이잖아." },
      { t: "d", who: "kim_duhyeon", text: "그 인간이 채점하면 냉소적인 코멘트부터 날아올 텐데." },
      { t: "d", who: "yu_ain", text: "김연준 씨는 저번엔 남쪽 어느 협회 소속이라고 하지 않았어요? 이번엔 또 무슨 소속으로 오시려나." },
      { t: "d", who: "lee_sojeong", text: "…강호영이라는 사람, 저번에 바다 얘기하면서 비늘 옷 얘기를 하던데. 그건 좀 취향이 있어 보였어." },
      { t: "d", who: "manager", text: "…거기서 그런 걸 걸러 듣는 것도 능력이다, 소정아." },

      /* ── ② 자잘한 사보타주 — 가벼운 견제만. 노란테의 진짜 제지·
       * 하주의 극단적 위협은 «사보타주 격화»(실기 시험 뒤)로 미뤘습니다. */
      { t: "n", text: "시험을 친다는 소식이 퍼지자 작성위원들 사이에서는 묘한 경쟁심리가 생겨 크고 작은 견제가 발생했다." },
      { t: "n", text: "민준군은 태성군의 장수풍뎅이를 숨겨두었고," },
      { t: "n", text: "두현군의 독스 링크에 누군가가 「돈키호테는 할머니다」라고 적어 두기도 하였다." },
      { t: "d", who: "kim_duhyeon", text: "…누가 적었는지는 몰라도, 다음에 걸리면 진짜로 재미없을 거야." },
      { t: "d", who: "seong_siyun", text: "다들 진정하세요. 순위로 갈리는 것도 아닌데 왜 이렇게까지." },
      { t: "d", who: "chu_minsu", text: "견제할 시간에 문제 하나를 더 푸는 게 낫다고 본다." },

      /* ── ③ 조 발표 (원작에 없는 자리, 사용자 지침 2026-08-31) ──
       * 감독관 셋(강호영·김연준·이형우)이 그대로 조를 발표합니다. 조 편성
       * 근거는 NOTES.md 「실기 시험 조 편성」에 자세히 적어 뒀습니다 — 요약:
       *   1조 김태성·이소정·이경원 — 한 번도 안 묶여 본 조합(사용자 지침
       *       2026-08-31 ② — 원래 6.5장 골목 전투 그대로였던 김태성·이소정·
       *       유아인 트리오를 깨고 이경원과 유아인을 맞바꿨습니다)
       *   2조 차민준·이한범·김두현 — 7장에서 막 갈라진 차민준·이한범 사이에
       *       차민준을 따르는 김두현이 낀 구도
       *   3조 박수오·성시윤·추민수 — 다들 논리·효율을 중시해 손발이 잘 맞음
       *   4조 김하주·유아인·송하민 — 오지랖 넓은 김하주와 호기심 많은
       *       유아인이 만나 오히려 둘 다 말이 많아지는 조, 송하민만 조용함
       *  (2026-09-02) 장 앞쪽으로 옮기며 도입 문장에서 "필기시험이 끝나자"를
       *  뗐습니다 — 이제 필기 시험은 이 장 맨 뒤에서 따로 치릅니다. */
      { t: "n", text: "며칠 신경이 곤두선 채로 지나고, 감독관 셋이 나란히 서서 실기 시험 조 편성을 발표한다." },
      { t: "d", who: "이형우", text: "실기 시험도 함께 준비했습니다. 조를 나눠 발표하겠습니다 — 이의는 안 받습니다." },
      { t: "d", who: "강호영", text: "1조. 김태성, 이소정, 이경원." },
      { t: "d", who: "김연준", text: "2조. 차민준, 이한범, 김두현." },
      { t: "d", who: "이형우", text: "3조. 박수오, 성시윤, 추민수." },
      { t: "d", who: "강호영", text: "4조. 김하주, 유아인, 송하민." },
      { t: "d", who: "manager", text: "다들 들었지? 조마다 상대할 시험용 상대가 하나씩 붙는다." },
      { t: "d", who: "manager", text: "원래는 거울 쪽에서나 만나던 것들이야." },

      /* ── 조 발표 반응 — 즐거움과 아쉬움이 갈립니다 ──────── */
      { t: "d", who: "kim_taeseong", text: "…이경원 선배... 하고는 처음인데." },
      { t: "d", who: "lee_sojeong", text: "…나도 그쪽은 잘 몰라." },
      { t: "d", who: "lee_gyeongwon", text: "…그러게요. 잘 부탁드려요." },
      { t: "d", who: "lee_gyeongwon", text: "…뭐 제가 열심히 활동을 안 한 탓이죠." },
      { t: "n", text: "차민준과 이한범 사이에 낀 두현군이 눈치를 살핀다." },
      { t: "d", who: "kim_duhyeon", text: "저기, 2조… 저 괜찮은 거 맞죠?" },
      { t: "d", who: "cha_minjun", text: "…뭐, 어차피 한 번은 붙어야 했잖아." },
      { t: "d", who: "lee_hanbeom", text: "형은 형답게, 방해나 되지 말고." },
      { t: "d", who: "cha_minjun", text: "…내가 왜 너한테 그런 소리를 들어야 되는데." },
      { t: "d", who: "park_suo", text: "3조는… 나쁘지 않네요." },
      { t: "d", who: "chu_minsu", text: "동의한다. 지시가 헷갈릴 일은 없겠어." },
      { t: "d", who: "seong_siyun", text: "저도 마침 그렇게 생각했어요." },
      { t: "d", who: "kim_haju", text: "오, 4조라니, 반갑구나 얘들아." },
      { t: "d", who: "yu_ain", text: "…저희끼리 뭘 하면 되는 거예요? 궁금한 게 많아지는데." },
      { t: "n", text: "하주는 반가워했지만, 유아인은 질문이 자꾸 늘어갔고, 하민군은 그저 눈치만 볼 뿐이었다." },

      /* ── ④ 조별 실기 시험(전투 테스트) ─────────────────── */
      /*  ⚠ 시험 넷 앞에는 t:"party" 를 두지 않습니다 (사용자 지침
       *  2026-09-23). 한 번 넣었다가 뺀 자리라 까닭을 남겨 둡니다 —
       *
       *   · 조가 party:[...] 로 못박혀 있어, 앞에서 편성을 고쳐 봐야
       *     forcePartyPush 가 통째로 갈아 끼웁니다. 「편성을 조정하십시오」
       *     라고 물어 놓고 안 듣는 꼴이 됩니다.
       *   · 중간 저장도 손해입니다. 중간 저장이 «없으면» 패배 화면에
       *     「다시 도전」이 떠서 체력을 채우고 그 전투만 다시 합니다.
       *     있으면 그 손잡이가 「중간 저장 지점으로」로 바뀌어, 같은
       *     강제 조 전투를 한 단계 더 거쳐 다시 하게 됩니다 (defeat()).
       *   · scene.party 가 있으면 패배 화면의 「편성 바꾸기」가 원래
       *     숨겨집니다 — 강제 편성을 패배로 우회하지 못하게 한 장치라,
       *     앞에 편성 자리를 두는 것은 그 취지와도 어긋납니다.
       *
       *  인격은 강제 편성 전투가 스스로 장착 화면을 열어 줍니다
       *  (startBattle 의 openEquip) — 고칠 자리가 아주 없지는 않습니다. */
      { t: "place", img: "assets/scene/메카고질라 갑판 낮.jpg", name: "메카고질라 갑판 · 임시 시험장" },
      { t: "n", text: "갑판 한쪽에 임시 시험장이 세워지고, 조별로 순서가 돌아간다." },

      /* 1조 — 한 번도 안 맞춰 본 조합이라 오히려 낯선 분위기 */
      { t: "d", who: "kim_taeseong", text: "…이거, 저번에 그 열차 사건 이후로 거울에서 나온 놈 아니야?" },
      { t: "d", who: "lee_sojeong", text: "…그때 생각하니까 별로 좋은 기억은 아니네." },
      { t: "d", who: "lee_gyeongwon", text: "…그래도, 해야죠 뭐." },
      { t: "battle", foe: "rail3_locust_test", party: ["kim_taeseong", "lee_sojeong", "lee_gyeongwon"] },
      { t: "d", who: "이형우", text: "태성이 펜을 쥐는 자세가..." },
      { t: "d", who: "강호영", text: "...." },
      { t: "d", who: "kim_taeseong", text: "…분위기가 익숙치 않네요." },
      { t: "d", who: "lee_sojeong", text: "…뭘 채점한다는 건지." },
      { t: "d", who: "김연준", text: "이소정, 첨삭 태도 2점." },
      { t: "d", who: "lee_sojeong", text: "…에?" },
      { t: "n", text: "손발을 맞춰 본 적 없는 셋이었지만, 의외로 큰 탈 없이 시험을 마쳤다." },

      /* 2조 — 앙금이 남은 채로 붙는 어색한 조 */
      { t: "d", who: "김연준", text: "다음 조 준비해주세요." },
      { t: "d", who: "김연준", text: "지성아, 환상체 내려줘." },
      { t: "n", text: "익숙한 벨소리가 들린다." },
      { t: "d", who: "cha_minjun", text: "어…? 저거, 거울에서 만났던 그 녀석 아니야? 전화벨 소리 나던." },
      { t: "d", who: "lee_hanbeom", text: "…그때는 뚫고 지나가는 게 최선이었지." },
      { t: "d", who: "kim_duhyeon", text: "설마 그 힘까지 그대로는 아니겠지? 그때 다들 거의 죽다 살아났잖아." },
      { t: "battle", foe: "ju3pino_test", party: ["cha_minjun", "lee_hanbeom", "kim_duhyeon"] },
      { t: "n", text: "손발은 안 맞았지만, 두현군이 둘 사이를 부지런히 오가며 겨우 형을 유지했다." },
      { t: "d", who: "이형우", text: "차민준은 그때 신해수랜드에서의 강함은 보이지 못하는 것 같네." },
      { t: "d", who: "강호영", text: "두현군도 해양을 해보는 건 어떤지 궁금하네." },
      { t: "d", who: "lee_hanbeom", text: "…그런 전개는 바람직하지 않습니다." },
      { t: "d", who: "kim_duhyeon", text: "지질 가야 돼요..." },
      { t: "d", who: "김연준", text: "두현군의 화력은 앞으로 쓸모가 많겠네요." },
      { t: "d", who: "이형우", text: "한범군의 동기화 능력도 이제 강력해졌네." },
      { t: "d", who: "강호영", text: "티격태격하긴 했지만, 뭐 나쁘지 않았다." },

      /* 3조 — 논리적인 셋, 무난하게 처리 */
      { t: "d", who: "seong_siyun", text: "이 순서라면... 저희 상대... 거울에서 사진 위에 뭘 자꾸 그려 넣던 그 사람 맞죠." },
      { t: "d", who: "park_suo", text: "…아무도 못 찾은 뼈를 찾아낸다던 그거." },
      { t: "d", who: "chu_minsu", text: "설명은 나중에. 지금은 처리부터." },
      { t: "battle", foe: "david_peters_test", party: ["park_suo", "seong_siyun", "chu_minsu"] },
      { t: "n", text: "셋은 서로의 역할을 굳이 정하지 않고도 깔끔하게 시험을 끝냈다." },
      { t: "d", who: "이형우", text: "민수군의 방어력이 인상적이네요, 손댈 것도 없겠어요." },
      { t: "d", who: "강호영", text: "해양에서는 시윤군 같은 스타일이 잘 먹힐 것인데." },
      { t: "d", who: "김연준", text: "수오군이 회피 능력을 이제는 무난하게 사용하네요." },
      { t: "d", who: "이형우", text: "충분하군, 지성아, 다음 환상체 내려줘." },

      /* 4조 — 오지랖과 호기심이 만나 오히려 시끄러운 조 */
      { t: "d", who: "kim_haju", text: "머리가 둘인데, 둘 다 눈을 감고 있구나…" },
      { t: "d", who: "yu_ain", text: "…감고도 이쪽을 보는 것 같은데요. 순전히 느낌인데." },
      { t: "d", who: "song_hamin", text: "…보지 않고도 아는 것들이, 제일 무섭더라고요." },
      { t: "battle", foe: "rail3_therizino_test", party: ["kim_haju", "yu_ain", "song_hamin"] },
      { t: "n", text: "정체 모를 상대 앞에서도, 셋은 각자의 방식대로 침착하게 마무리했다." },
      { t: "d", who: "강호영", text: "... 무난한데?" },
      { t: "d", who: "김연준", text: "숙련된 조라고 볼 수 있겠죠. 캡틴 아메리카처럼." },
      { t: "d", who: "이형우", text: "... 상관이 있는 거야?" },

      { t: "n", text: "네 조 모두 무사히 시험을 마치자, 감독관 셋은 서로 눈짓을 주고받으며 점수를 적어 내려갔다." },
      { t: "d", who: "이형우", text: "아까도 말했지만, 태성이 펜을 쥐는 자세가..." },
      { t: "d", who: "강호영", text: "..." },
      { t: "d", who: "김연준", text: "... 길잡이님이 이소정 점수를 20점만 더 깎으라고 하시는데요." },
      { t: "d", who: "이형우", text: "... 그래도 되는 거야?" },
      { t: "d", who: "강호영", text: "... 일단 학생들 기다리니까, 애들 다 내려가서 기다리라고 하자." },
      { t: "d", who: "manager", text: "다들 수고했어. 오늘 결과는 나중에 따로 전할게." },
      { t: "d", who: "lee_hanbeom", text: "…이제부터가 시작이겠군요." },

      /* ── ⑤ 사보타주 격화 (2026-09-02, 판단해서 이어 붙임) ──
       * 원작의 노란테 제지·과열·하주의 극단적 위협을 여기로 옮겼습니다.
       * "결과는 나중에"라고 미뤄 둔 실기 점수를 기다리는 초조함이 다시
       * 불을 붙인다는 다리를 새로 놓았습니다 — 원작에는 없는 연결이니
       * 마음에 안 들면 다르게 이어 주십시오. */
      { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 내부" },
      { t: "n", text: "시험을 마치고 안으로 돌아와서도, 아직 나오지 않은 실기 점수가 다들 신경 쓰이는 눈치였다." },
      { t: "n", text: "견제는 다시, 이번엔 더 노골적으로 번졌다." },
      { t: "d", who: "manager", text: "그래, 다들 열정이 넘치는 건 좋은데, 중간 능력 평가 내에서 경쟁을 해야지, 왜 서로 견제를 하고 있어." },
      { t: "n", text: "노란테가 작성위원들에게 이야기를 했음에도, 경쟁은 이상하리만치 과열되고 있었다." },
      { t: "d", who: "yu_ain", text: "다들 왜 이렇게까지 하는지 순수하게 궁금한데, 물어보면 또 화낼 것 같고." },
      { t: "d", who: "song_hamin", text: "…이 정도로 가라앉힐 수 있으면, 애초에 시작도 안 했겠지." },
      { t: "d", who: "kim_haju", text: "지성아, 내가 이 말 안 듣는 작성위원들을 H사 본부에 보고해서 전부 활동정지 처리할게." },
      { t: "n", text: "하주는 외부의 힘으로 작성위원들을 제압하려고도 했는데, 노란테는 기겁하면서 하주를 말린다." },
      { t: "d", who: "manager", text: "'어떻게든 이 사태를 막아야 해.'" },

      /* ── ⑥ 로단 사건 ─────────────────────────────────────── */

      { t: "n", text: "민준군은 이번엔 아끼는 로단 피규어를 다시 꺼내 만지작거린다." },
      { t: "d", who: "cha_minjun", text: "형들이나, 동생들이나..." },
      { t: "d", who: "driver", text: "그때 G사에서 산 피규어네." },
      { t: "d", who: "cha_minjun", text: "너무 멋있지." },
      /* 컷신 ① — 물린 순간부터, 경원군이 차 낼 때까지 덮여 있습니다.
       * 덮는 동안 아래 무대(메카고질라 내부)는 그대로 있다가 걷으면 돌아옵니다. */
      { t: "cut", img: "assets/cut/차민준 물림.png" },
      { t: "n", text: "민준군이 손을 대자 손을 콱 물어버린다." },
      { t: "d", who: "cha_minjun", text: "아야." },
      { t: "n", text: "그런데 그것은 그냥 재도색판이 아니라, 어쩌다 섞여 들어온 작게 만들어진 G사의 소품이었다." },
      { t: "d", who: "cha_minjun", text: "뭐야?" },
      { t: "d", who: "driver", text: "또야? 민준아?" },
      { t: "n", text: "뒤늦게 이 모습을 발견한 경원군은," },
      { t: "d", who: "lee_gyeongwon", text: "…뭐야!" },
      { t: "n", text: "민준군의 피를 머금고 점점 더 커지고 있는 로단을 발로 뻥 차 메카고질라의 창문 밖으로 날려버린다." },
      { t: "cut" },                               // 컷신 ① 걷기 — 창밖으로 날아갔습니다

      { t: "n", text: "로단이 창밖으로 날아간 뒤, 민준군과 경원군은 나가서 노란테와 다른 작성위원들을 불렀다." },
      { t: "d", who: "manager", text: "뭐야, 저게." },
      { t: "d", who: "cha_minjun", text: "그… 저번에 시내에서 산 재도색판인데… 설마 진짜였을 줄은." },
      { t: "d", who: "cha_minjun", text: "피규어가 아니라, 괴수잖아… 지성이형-" },
      { t: "n", text: "로단은 계속해서 커지더니 메카고질라와 맞먹을 정도로 커지고, 메카고질라를 공격하기 시작한다.", shake: true },

      { t: "d", who: "manager", text: "이번에는 또 뭐야… 놀랍지도 않다." },
      { t: "d", who: "lee_hanbeom", text: "일단 메카고질라가 망가지지는 않게 지키죠." },

      /* 이 장의 «유일한» 편성 자리입니다 (사용자 지침 2026-09-23).
       * 시험 넷과 달리 party:[...] 가 없어서, 여기서 고른 셋이 그대로
       * 로단 앞에 섭니다 — 장 입구에서 짠 편성이 시험 넷을 지나 여기까지
       * 그대로 오는 것을 손볼 마지막 자리입니다.
       *
       * 중간 저장도 여기서 실제로 삽니다 — 다음 전투가 wipeLoses:true 라
       * 21턴 전멸이 진짜 패배이고, 그때 「중간 저장 지점으로」가 이 자리로
       * 되돌립니다(defeat() 의 storyCP 갈래). 되돌아오면 편성을 다시 짜고
       * 로단에게 다시 붙을 수 있습니다. */
      { t: "party", text: "괴수를 막아서야 합니다 — 편성을 손보십시오." },

      /* ── 로단 전투(각본 — 원작이 결과를 못박음) ──────────
       *  이 전투 «하나만» 다르게 굴립니다(사용자 지침 2026-09-22).
       *  FOES 의 로단은 거울 던전 몫이라 780/36/15 로 눌러 두었고,
       *  스토리에서 서는 이 개체만 여기서 1800/62/22 로 올립니다
       *  (startBattleFight 의 «이 전투 하나만 다르게» 자리 — hp 를 적으면
       *  최대 체력도 함께 맞춰 줍니다).
       *
       *  9턴마다 오는 평범한 광역은 FOES 쪽에 적어 두었습니다(거울에서도
       *  섭니다). 여기서는 그 위에 **21턴 확정 전멸**만 한 겹 얹습니다 —
       *  «광역 선공»(firstAoe) 쪽에 걸었습니다. 둘을 갈라 놓아야 하는
       *  까닭은, aoeFlat 이 «광역인 턴 전부»에 걸려서 9턴 광역과 함께
       *  적으면 9턴째에 그대로 전멸해 버리기 때문입니다. 그래서 고정
       *  피해를 선공 쪽에만 거는 firstAoeFlat 을 engine.js 에 새로
       *  두었습니다(2026-09-22).
       *
       *  21턴에는 9턴 주기가 걸리지 않으므로(9·18·27…) 선공 광역이 그
       *  자리에 섭니다 — beginTurn 의 선공광역 조건이 «그 턴에 평범한
       *  광역이 없을 때»라, 둘이 겹칠 일이 없습니다. 차례까지 뒤집혀
       *  이쪽이 손쓰기 전에 맞습니다.
       *
       *  firstAoeFlat 은 피해를 수로 못박아 방어·방어 태세·교정·갑주 어느
       *  것으로도 못 깎습니다 — 500 은 어떤 작성위원의 최대 체력보다도
       *  한참 위라, 편성이 어떻든 21턴이 오면 끝납니다.
       *
       *  ★ 이 전투는 «버티는» 전투입니다 (사용자 지침 2026-09-23).
       *  storyFrom:21 이 그 몫입니다 — lose:"story" 의 «전멸해도 넘어감»을
       *  21턴부터만 듣게 합니다(engine.js 의 defeat()). 그래서 —
       *    · 21턴까지 버틴다 → 각본대로 광역에 쓸려 나가고 이야기가 이어짐
       *    · 그 전에 쓰러진다 → 진짜 패배 → 중간 저장 자리로 되돌아감
       *  적을 눕히는 것이 목표가 아니므로 hint 로 그렇게 일러 둡니다.
       *
       *  ★ 숨은 갈래 (사용자 지침 2026-09-23) — lose:"story" 라서, 21턴을
       *  기다리지 않고 로단을 scriptedOut(20%=360)까지 «눌러» 끝낼 수도
       *  있습니다. 힌트에는 「쓰러뜨릴 수 없다」고만 적어 두고, 해낸
       *  사람에게만 업적 「눌러버린 날개」를 줍니다 — scriptedAchieve 가
       *  그 몫입니다(engine.js 의 scriptedEnd). 어느 쪽으로 끝나든 다음
       *  글은 똑같이 endText 로 이어지므로 이야기는 어긋나지 않습니다.
       *
       *  ⚠ 수치 — 어차피 버티는 보스라 스토리 몫을 크게 올렸습니다
       *  (사용자 지침 2026-09-23). 1150/50/19 → 1800/62/22 로,
       *  다음 장(코드레드) 보스보다도 위입니다.
       *  체력을 올린 것은 숨은 갈래를 «어렵게» 만드는 몫이기도 합니다 —
       *  20턴 안에 1440을 넣어야 20%에 닿습니다. 방어는 일부러 조금만
       *  올렸습니다(19→22). 방어를 크게 올리면 버티기는 그대로인데 숨은
       *  갈래만 불가능해집니다.
       *
       *  7장 3층 차민준 각본 전투(9턴 · aoeFlat 1000)와 틀은 같지만,
       *  그쪽은 언제 쓰러져도 넘어가고 이쪽은 21턴을 채워야 넘어갑니다.
       *
       *  진 뒤에는 바로 앞 t:"party" 자리로 돌아갑니다 — 그 자리가 남긴
       *  중간 저장이 여기서 비로소 쓰입니다(defeat() 의 storyCP 갈래).
       *
       *  ⚠ 수치 셋과 21턴 셋은 «이 전투 장면»에만 적습니다 — FOES 쪽에
       *  적으면 거울 던전에서도 21턴에 전멸해 버려서, 업적 「꺾여버린 날개」
       *  (하드/익스트림에서 로단 처치)를 영영 딸 수 없게 됩니다. */
      { t: "battle", foe: "rodan_toy", lose: "story", storyFrom: 21,
        hint: "이 괴수는 쓰러뜨릴 수 없다.  21턴을 버텨야 한다.",
        scriptedAchieve: "rodan_pressed",
        hp: 1800, atk: 62, def: 22,
        firstAoeEvery: 21, firstAoeFrom: 21, firstAoeFlat: 500,
        firstAoeLine: "크르르르릉—!",
        firstAoeWarn: "날개를 한껏 펼치고 숨을 들이켠다.  이쪽이 손쓰기 전에 판 전체를 쓸어버릴 자세다.",
        rewindText: "로단이 날개를 접기도 전에, 시간이 되감긴다 — 아직 아무도 쓰러지지 않은 자리로.",
        endText: "작성위원들은 황금교본의 힘으로 로단의 힘을 억제하고, 로단을 제압하려 하지만, 결국 역으로 제압당한다." },

      { t: "d", who: "lee_hanbeom", text: "저렇게 강력해진 이유가 있을거에요." },
      { t: "d", who: "lee_gyeongwon", text: "…민준 선배 피를 먹었어요." },
      { t: "d", who: "manager", text: "그렇게 된 거군." },
      { t: "d", who: "kim_taeseong", text: "민준이 형 피에 무슨 힘이 있는 거에요? 민준이 형은 여전히 약한데." },
      { t: "d", who: "cha_minjun", text: "뭐라고오?" },
      { t: "d", who: "park_suo", text: "우리가 괴수를 직접 상대하는 건 역시 무리야." },
      { t: "d", who: "lee_hanbeom", text: "이 정도 규모면, 날개에서도 파악했을 거에요." },

      /* ── 메카고질라의 반격(연출) ──────────────────────── */
      { t: "d", who: "guide", text: "그보다 이 문제는 나한테 먼저 보고를 했어야지." },
      /* 컷신 ② — 눈에 불이 켜지는 것과 목을 잡는 것이 한 장에 같이 있어서,
       * 두 줄을 한 장이 받습니다. */
      { t: "cut", img: "assets/cut/로단 제압 1단계.png" },
      { t: "n", text: "공격을 맞고 부서지기만 하던 메카고질라의 눈에 불이 들어오고, 장식인 줄로만 알았던 무기에 불이 들어오기 시작했다.", shake: "hard" },
      { t: "n", text: "메카고질라가 공중에 떠 있는 로단의 목을 잡아 땅에 내리 꽂고,", shake: "hard" },

      /* 컷신 ③ — 머리가 날아가 있는 그림이라 이 한 줄 전용입니다 */
      { t: "cut", img: "assets/cut/로단 제압 2단계.png" },
      { t: "n", text: "미사일과 로켓포로 로단의 머리를 완전히 날려버렸다.", shake: "hard" },
      { t: "cut" },                               // 컷신 걷기 — 다시 메카고질라 안입니다

      { t: "d", who: "guide", text: "민준아, 저걸 왜 가져왔는지 설명해야 할거야…" },
      { t: "d", who: "driver", text: "장식이 아니었구나." },
      { t: "d", who: "cha_minjun", text: "방금 뭐였어, 나만 못 본 거야?" },
      { t: "d", who: "guide", text: "앞으로 민준군은 다치는 일을 줄이고, 에프터 팀에도 혈액 처리에 조금 더 신경쓰라고 전달해." },
      { t: "n", text: "그리고 운전수에게 작성위원들이 메카고질라에 탈 때 물건 점검을 하도록 전달했다." },

      { t: "d", who: "manager", text: "어안이 벙벙하네." },
      { t: "d", who: "kim_taeseong", text: "저거 움직이는 거였군요." },
      { t: "d", who: "cha_minjun", text: "피가 문제인 거야?" },

      /* ── ⑦ 길잡이 개입으로 마무리 (2026-09-02) ──────────
       * 원작 "…길잡이는 개인실로 돌아갔지만"이 이 대사 바로 뒤에
       * 붙어 있어, "중간 평가는 예정대로…" 줄의 화자를 노란테에서
       * 길잡이로 옮겼습니다 — 문맥상 이쪽이 더 맞아 보입니다. */
      { t: "d", who: "이형우", text: "이렇게 과열될 줄 몰랐습니다…" },
      { t: "d", who: "guide", text: "중간 평가는 예정대로 진행하되, H사에 도착할 때까지 더 이상의 분란은 허용하지 않아." },
      /* ── ⑧ 길잡이가 기강을 잡으며 남기는 새 대사 (사용자 지침 2026-09-02) ── */
      { t: "d", who: "guide", text: "남은 필기시험에서는 그런 일이 없길 바란다." },
      { t: "n", text: "길잡이는 그렇게 말하고는 개인실로 돌아갔다." },

      /* ── ⑨ 필기 시험 (2026-09-02, 새로 얹은 자리) ──────────
       * 원작은 "메카고질라의 눈에 불이 꺼질 때까지 작성위원들은 조용하게
       * 시험지를 풀 수 밖에 없었다"는 한 문장으로 끝냈는데, 그 문장을
       * 그대로 이 장의 «필기 시험» 장면으로 독립시켰습니다. */
      { t: "n", text: "메카고질라의 눈에 불이 꺼질 때까지, 작성위원들은 조용하게 시험지를 풀 수 밖에 없었다." },
      { t: "d", who: "kim_duhyeon", text: "…다들 이렇게 조용할 수 있었구나." },

      /* ── ⑩ 마무리 ─────────────────────────────────────────── */
      { t: "n", text: "그렇게, 라거슈타트 안에서만 벌어진 두 번째 시험이 조용히 막을 내렸다." },

      { t: "codex" }

    ]
  },
  {
    id: "ch7_5_codered", no: "7.5장", title: "코드레드", side: true, skip: true,
    img: "assets/scene/메카고질라 내부.jpg",
    place: "H사",
    summary: "새 매니저를 뽑는 밤, 시험이 아닌 것이 먼저 찾아왔다.",
    pitch: [
      "H사에서 새 매니저를 뽑는 선발전이 열린다.",
      "「헨리우」를 기억하는 자들이 유아인을 시험하려 든다.",
      "그리고 밤이 되자, 시험이 아닌 것이 찾아왔다."
    ],
    scenes: [

      /* ── ① H사로 ─────────────────────────────────────────── */
      { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 내부" },
      { t: "n", text: "메카고질라는 P사를 떠나 H사로 움직이고 있었다." },
      { t: "place", img: "assets/scene/H사 전경.jpg", name: "H사 전경" },
      { t: "n", text: "창으로 보이는 H사의 모습은 사실 라거슈타트의 작성위원들에게는 많이 익숙했다." },
      { t: "n", text: "H사의 다른 이름, B구역." },
      { t: "n", text: "많은 라거슈타트 인원들이 거쳐온 공룡사랑꾼들의 요람같은 곳이었기에." },
      { t: "place", img: "assets/scene/메카고질라 내부.jpg", name: "메카고질라 내부" },
      { t: "d", who: "manager", text: "그런데 왜 H사로 돌아온 거야?" },
      { t: "d", who: "guide", text: "날개의 궁극적인 목표가 뭔지 알아?" },
      { t: "d", who: "manager", text: "?" },
      { t: "d", who: "guide", text: "바로 머리가 되는 거야." },
      { t: "d", who: "manager", text: "그게 무슨 말이야." },
      { t: "d", who: "guide", text: "H사의 매니저가 C사의 임원으로 선출되었거든." },
      { t: "d", who: "guide", text: "그리고 그 공석을 두고... 매니저를 선발하게 될거야." },
      { t: "d", who: "manager", text: "B구역의... 매니저라고?" },
      { t: "n", text: "둘의 대화를 듣고있던 이가 있었다." },
      { t: "d", who: "yu_ain", text: "그렇다면 이번에는..." },
      { t: "d", who: "guide", text: "그래, 네 차례다." },
      { t: "d", who: "yu_ain", text: "이런 것은 익숙하지 않네요... 주인공이라니." },
      { t: "d", who: "manager", text: "누구에게나 처음은 있는 거니까." },
      { t: "d", who: "cha_minjun", text: "형도 잘 해낼 거야!" },
      { t: "d", who: "driver", text: "너가... 잘 해낸 케이스인가?" },
      { t: "d", who: "seong_siyun", text: "언제쯤 들려주실 거에요." },
      { t: "d", who: "chu_minsu", text: "그냥 둬" },
      { t: "n", text: "다른 작성위원들도 웃는 것이 보였다." },

      /* ── ② H사 입구 · 길잡이가 빠지고 두 파견원이 붙는다 ────── */
      { t: "place", img: "assets/scene/H사 입구.jpg", name: "H사 입구" },
      { t: "n", text: "H사 입구에 도착했고," },
      { t: "d", who: "guide", text: "그리고 나는 다른 일을 처리하러 간다." },
      { t: "d", who: "manager", text: "에?" },
      { t: "d", who: "guide", text: "사스한테는 이미 메일을 보내뒀으니, 알아서 잘 해줄거야." },
      { t: "d", who: "guide", text: "그렇지만, 내가 직접 매니저 선발전에 참여하는 것은 불가능하니…" },
      { t: "d", who: "manager", text: "그렇지만.." },
      { t: "d", who: "guide", text: "잘 할거야. 그동안…" },
      { t: "d", who: "김연준", text: "그동안, 제가 대신 도와드리죠-" },
      { t: "d", who: "guide", text: "때맞춰 왔군." },
      { t: "d", who: "도규민", text: "그리고 저도 왔답니다. Y사 연구원 도규민입니다." },
      { t: "d", who: "guide", text: "남부협회와 Y사에서 파견원을 받았다…" },
      { t: "d", who: "seong_siyun", text: "연준님은 정말 자주 보는 것 같네요." },
      { t: "d", who: "kim_taeseong", text: "바로 전 장에서도 뵈었으니까요." },
      { t: "d", who: "kim_duhyeon", text: "그런 이야기, 해도 되는 거야?" },
      { t: "d", who: "cha_minjun", text: "좀비 사태 때는 적이었는데?" },
      { t: "d", who: "kim_taeseong", text: "좀비 사태 때 사고 친 걸 지금 갚고 계신 거 아닌가요?" },
      { t: "d", who: "김연준", text: "네? 갖고 있는 거 아니냐고요?" },
      { t: "d", who: "guide", text: "하아. 난 간다." },
      { t: "n", text: "길잡이의 한숨을 뒤로 하고, H사의 문이 열렸다." },

      /* ── ③ 결투 릴레이 ────────────────────────────────────── */
      { t: "place", img: "assets/scene/H사 거리.jpg", name: "H사 거리" },
      { t: "n", text: "H사 입구에 도착하자마자 아인군을 알아보는 사람들이 가득했다." },
      { t: "d", who: "잡배놈들", text: "저 사람… B구역 관리직이었던…" },
      { t: "d", who: "yu_ain", text: "알아보는 사람이 많군요." },
      { t: "d", who: "kim_duhyeon", text: "좋은 거야?" },
      { t: "d", who: "yu_ain", text: "나쁜 것일 수도요?" },
      { t: "d", who: "분탕을 원하는 여자", text: "어이 헨리우, 결투다!" },
      { t: "d", who: "yu_ain", text: "네?" },
      { t: "d", who: "분탕을 원하는 여자", text: "너를 제거하고, 매니저 선발전에 참여할 자격을 얻겠어!" },

      /* 유아인 1인 편성 + 보스판정. party 를 이 전투 하나에만 걸어
       * (forceParty·전투 단위) 강제로 혼자 세우고, engine.js 가 party 를
       * 건 전투는 시작 전 자동으로 openEquip() 을 띄우므로 원작 지문의
       * "편성을 고칠 기회를 주고" 가 그대로 구현됩니다. */
      { t: "battle", foe: "duel_challenger", party: ["yu_ain"] },

      { t: "d", who: "yu_ain", text: "허접하시네요~" },
      { t: "d", who: "seong_siyun", text: "아인님, 엄청나게 잘 싸우시네요." },
      { t: "d", who: "yu_ain", text: "B구역 관리직으로 있던 시절에 정말 많은 분탕을 처리해왔으니까요." },
      { t: "d", who: "kim_duhyeon", text: "공룡의날에 만났던 황저도 그중 하나였을거야." },
      { t: "d", who: "chu_minsu", text: "매니저 선발전이 기대가 되는군." },
      { t: "d", who: "kim_taeseong", text: "인터넷에서는 흔한 일이지요." },
      { t: "d", who: "yu_ain", text: "맞아요, 이런 수준의 놈들은 굉장히 흔하지만," },
      { t: "d", who: "yu_ain", text: "진짜 우승 후보들은 따로 있어요." },
      { t: "d", who: "seong_siyun", text: "얼마나 강하길래…" },
      { t: "n", text: "그리고 H사 내에서 서너 명의 결투를 더 치렀어야 했다." },
      { t: "n", text: "경쟁자들이 계속해서 아인군을 노렸고, 아인군은 계속해서 적들을 순식간에 처리했다." },

      /* ── ④ 여관으로 ───────────────────────────────────────── */
      { t: "n", text: "계속 나타나는 경쟁자가 피곤해질 무렵," },
      { t: "d", who: "도규민", text: "곧 우리가 예약한 숙소에 도착합니다." },
      { t: "d", who: "김연준", text: "제가 여기에 있는 친구한테 소개받은, 엄청 좋은…" },
      { t: "place", img: "assets/scene/여관 입구.jpg", name: "여관 · 커다란 전기울타리" },
      { t: "d", who: "도규민", text: "이 커다란 울타리는 뭐지?" },
      { t: "n", text: "쥬라기공원에 나올 것 같은… 아니 쥬라기공원이 맞나?" },
      { t: "n", text: "커다란 전기울타리가 한쪽 골목에서 시작해서 한참을 둘러쳐있었고, 끝이 보이지 않았다." },
      { t: "n", text: "울타리 문이 열리고, 안내인이 나타났다." },
      { t: "d", who: "안내인", text: "안녕하세요~ 저희 여관에 오신 것을 환영합니다." },
      { t: "d", who: "seong_siyun", text: "뭔가를 키우고 있나요?" },
      { t: "d", who: "안내인", text: "그런 컨셉의 여관입니다~ 아니, 호텔이요~" },
      { t: "d", who: "kim_duhyeon", text: "생각보다는 음.." },
      { t: "d", who: "안내인", text: "방으로 안내할게요-" },
      { t: "place", img: "assets/scene/여관 내부.jpg", name: "여관 · 안" },
      { t: "n", text: "안내인이 여관 안으로 안내를 하고, 각자의 방으로 갈 수 있도록 키를 나누어주었다." },
      { t: "d", who: "kim_taeseong", text: "그래도 방 안은 좋은데요?" },
      { t: "d", who: "song_hamin", text: "군대 생활관보단 훨씬 나은데…" },
      { t: "d", who: "seong_siyun", text: "지성님, 여기 사람이 왜 아무도 없죠?" },
      { t: "d", who: "manager", text: "우리가 전세 낸 거 아니야?" },
      { t: "d", who: "안내인", text: "그럼 편안한 밤 되세요~" },
      { t: "d", who: "seong_siyun", text: "어? 잠깐…" },
      { t: "n", text: "안내인은 순식간에 시야에서 사라졌다." },
      { t: "d", who: "김연준", text: "저희도 숙소로 가볼게요." },
      { t: "d", who: "manager", text: "에?" },
      { t: "d", who: "도규민", text: "일단, 어… 작성위원들이 열명이 넘어서 숙소 잡기가 쉽지 않았는데.." },
      { t: "d", who: "김연준", text: "마침 여기 사는 제 친구가 여기를 추천해줬고…" },
      { t: "d", who: "도규민", text: "그리고 결정적으로.." },
      { t: "d", who: "도규민", text: "렐상이 저희 숙박비를 따로 주질 않았어요." },
      { t: "d", who: "김연준", text: "그래서 좀 싼 곳으로…" },
      { t: "d", who: "manager", text: "아?" },
      { t: "n", text: "두 교육위원도 다른 곳으로 향하고…" },
      { t: "n", text: "이윽고 밤이 찾아왔다." },

      /* ── ⑤ 기습 — 뮤타돈 ──────────────────────────────────── */
      { t: "place", img: "assets/scene/여관 내부 사이렌.jpg", name: "여관 · 밤" },
      { t: "n", text: "사이렌이 요란하게 울리고, 붉은 경보등이 점멸한다.", shake: true },
      { t: "d", who: "manager", text: "에?" },
      { t: "d", who: "kim_haju", text: "지성아, 기습… 같은데?" },
      { t: "n", text: "콰직!", shake: true },
      { t: "d", who: "manager", text: "아 어떻게 해야돼…" },
      { t: "d", who: "yu_ain", text: "일단 다들 무사한지부터 확인하죠?" },
      { t: "d", who: "???", text: "키에에에엑!" },
      { t: "n", text: "어디선가 공룡의 울음소리가 들린다." },
      { t: "d", who: "kim_duhyeon", text: "이 목소리는!!!" },
      { t: "d", who: "manager", text: "일단 내 방까지 잘 도착한 사람들이…" },
      { t: "d", who: "song_hamin", text: "저도 방금 도착했습니다." },
      { t: "d", who: "lee_hanbeom", text: "절반 정도는 이미 당한 것 같군요." },
      { t: "d", who: "chu_minsu", text: "일단 이대로 한 번 전투를 해야겠습니다." },

      /* 이한범·추민수·유아인·성시윤·송하민·김하주·김두현 일곱만 편성
       * 가능 — 원작 지문 그대로, banParty(engine.js)로 나머지 다섯
       * (박수오·차민준·이소정·이경원·김태성)을 편성에서 뺍니다.
       * forceParty(정해진 인원 그대로)가 아니라 banParty(그 인원은 빼고)를
       * 쓴 것은, 실제 전투 인원(3명)까지 못박은 게 아니라 «고를 수 있는
       * 풀»만 일곱으로 좁힌 것이라 판단해서입니다 — 남은 다섯은 이미
       * "당한" 상태일 뿐 퇴장한 게 아니라, 이후 장면(예: 159 김태성 대사)
       * 에도 계속 등장합니다. t:"party" 장면 자체가 편성 화면과 중간
       * 저장을 겸하므로, 원작 지문 "편성을 고칠 기회를 한번 주고,
       * 중간 저장함"이 그대로 구현됩니다. */
      { t: "party", ban: ["park_suo", "cha_minjun", "lee_sojeong", "lee_gyeongwon", "kim_taeseong"],
        /* 누가 남았는지 이름으로 못박습니다(사용자 지침 2026-10-14) — 모르고 「이대로 진행」을
         * 누르면, 빠진 사람 자리가 빈 채로 전투에 들어갑니다. */
        text: "박수오 · 차민준 · 이소정 · 이경원 · 김태성은 이미 당했습니다. 이 밤이 끝날 때까지는 " +
              "이한범 · 추민수 · 유아인 · 성시윤 · 송하민 · 김하주 · 김두현, 이 일곱만 편성할 수 있습니다 — " +
              "빈자리가 생겼다면 지금 「편성」에서 채우십시오." },

      { t: "d", who: "kim_duhyeon", text: "역시 혼종이었어!" },
      { t: "d", who: "song_hamin", text: "리버스…에 나오는 거잖아?" },
      { t: "battle", foe: "mutadon" },
      { t: "n", text: "쓰러뜨리기가 무섭게, 또 다른 무리가 복도를 메운다." },
      { t: "battle", foe: "mutadon" },

      /* ── ⑥ 디아 등장 — 흑수 구 ────────────────────────────── */
      { t: "n", text: "창 밖으로 비가 쏟아지고 있다." },
      { t: "d", who: "kim_duhyeon", text: "폭풍우 치는 날 밤… 약간 쥬라기공원에서 본 것 같은…" },
      { t: "d", who: "manager", text: "일단 지금 쓰러진 애들한테 다 첨삭을 걸고…" },
      /* 첨삭으로 다섯이 다시 일어납니다(사용자 지침 2026-10-14) — 여기서부터는 편성 금지가
       * 없고, 유아인만 반드시 서야 합니다(디아도 이서진도 그를 노리고 옵니다). 편성 자리를
       * 하나 더 두어 금지를 풀고(unban) 유아인을 요구합니다(require) — 중간 저장도 겸합니다. */
      { t: "party", unban: ["park_suo", "cha_minjun", "lee_sojeong", "lee_gyeongwon", "kim_taeseong"],
        require: ["yu_ain"],
        text: "쓰러졌던 다섯이 다시 일어났습니다. 이제 누구든 편성할 수 있습니다 — 다만 유아인은 반드시 서야 합니다." },
      { t: "n", text: "쿵! 쿵!", shake: true },
      { t: "d", who: "manager", text: "그래, 그러니까. 이게 끝이 아닌 거지?" },
      { t: "place", img: "assets/scene/여관 폭발한 정문.jpg", name: "여관 · 폭발한 정문" },
      { t: "n", text: "여관의 출입구였던 곳에 커다란 폭발이 일어난다.", shake: "hard", fx: "boom" },
      { t: "d", who: "디아", text: "좋은 밤이군, 유아인." },
      { t: "d", who: "디아", text: "너희들의 숙소를 알아내는 데 시간을 꽤 썼지." },
      { t: "d", who: "manager", text: "아는 사람이야?" },
      { t: "d", who: "yu_ain", text: "디아… 스… 엄청난 부자에요." },
      { t: "d", who: "디아", text: "이번에는 돈을 좀 썼다. 흑수들이 너희를 갈갈이 찢어놓을 테지!" },
      { t: "d", who: "manager", text: "흑수라면…" },
      { t: "d", who: "seong_siyun", text: "B구역에서 특별히 만들어낸… 공룡의 힘을 다루는 용병들이에요." },
      { t: "d", who: "yu_ain", text: "저것들은 구(鉤)네요. 랩터의 힘을 다루는." },
      { t: "d", who: "디아", text: "저기 유아인 녀석을 제거하고 내가!!" },
      { t: "d", who: "kim_taeseong", text: "지겨운 멘트네요…" },
      { t: "battle", foe: "heuksu_gu" },
      { t: "d", who: "디아", text: "뭐야, 생각보다도 더 강하잖아?" },
      { t: "d", who: "짹G", text: "쉬운 상대는 아닐 것이라 했는데." },
      { t: "d", who: "디아", text: "너도 가서 싸워!" },
      { t: "d", who: "짹G", text: "흑수를 부릴 권한과 필두를 움직이는 권한은 다르다." },
      { t: "d", who: "짹G", text: "계약 조건도 헷갈리는 애송이였나." },
      { t: "n", text: "성시윤이 노란테를 잡아끌었다." },
      { t: "d", who: "seong_siyun", text: "이틈에 뒷문으로 나가죠." },
      { t: "d", who: "manager", text: "그래…" },

      /* ── ⑦ 이서진 — 5장 「참깨라면」의 그 원한 ──────────────── */
      { t: "n", text: "그리고 또 한번 쿵 쿵 소리가 난다.", shake: true },
      { t: "place", img: "assets/scene/여관 폭발한 뒷문.jpg", name: "여관 · 폭발한 뒷문" },
      { t: "n", text: "여관의 뒷문이 화려한 폭발과 함께.", fx: "boom" },
      { t: "n", text: "익숙한 얼굴이 등장한다." },
      { t: "d", who: "튼튼한 조직원", text: "형님 여기입니다!" },
      /* 이서진의 곡은 그의 첫 대사부터 (사용자 지침 2026-11-26) — 아래 ⑧ 머리에서 물립니다 */
      { t: "d", who: "제3발톱 큰형님 이서진", portrait: "assets/enemy/큰형님 이서진.png",
        bgm: "이서진", text: "그래, 라슈컴 녀석들 공룡 우리 속에 숨어있었나!" },
      { t: "d", who: "manager", text: "공룡 우리?" },
      { t: "d", who: "제3발톱 큰형님 이서진", portrait: "assets/enemy/큰형님 이서진.png",
        text: "이런 일은 제3발톱 H사 지부에 연락해도 되지만" },
      { t: "d", who: "제3발톱 큰형님 이서진", portrait: "assets/enemy/큰형님 이서진.png",
        text: "너희들을 응징하기 위해 내가 직접 왔다!" },
      { t: "d", who: "seong_siyun", text: "하아…" },
      { t: "d", who: "kim_duhyeon", text: "그때 돔배기 때문에?" },
      { t: "d", who: "제3발톱 큰형님 이서진", portrait: "assets/enemy/큰형님 이서진.png",
        text: "잘 기억하는군!" },
      { t: "d", who: "제3발톱 큰형님 이서진", portrait: "assets/enemy/큰형님 이서진.png",
        text: "전원 입수다!!!" },
      /* spare — 이서진은 지지 않습니다(사용자 지침 2026-10-14). 그는 이쪽보다 강한 인물이고,
       * 판이 난전이 되어 싸움이 «끊기는» 것입니다. 「격파」도 「제압」도 쓰지 않고, 쓰러지는
       * 연출 없이 곧장 아래 대화로 넘어갑니다. endText 는 지어 붙인 한 줄입니다. */
      /* endAt: 0.2 — 체력을 20% 까지 깎으면 거기서 싸움이 끊깁니다(끝까지 눕히는 상대가
       * 아닙니다). 그 전에 전멸하면 그대로 패배입니다. hint 도 지어 붙인 한 줄입니다. */
      { t: "battle", foe: "lee_seojin_codered", spare: true, endAt: 0.2,
        hint: "쓰러뜨릴 수 있는 상대가 아니다. 버티며 몰아붙이면, 판이 먼저 뒤집힌다.",
        endText: "▶ 승부가 나기도 전에, 판이 뒤엉켰다." },
      { t: "d", who: "디아", text: "뭐야. 이녀석은 내 타겟이라고!" },
      { t: "d", who: "제3발톱 큰형님 이서진", portrait: "assets/enemy/큰형님 이서진.png",
        text: "넌 뭐냐!" },

      /* ── ⑧ 진짜 최종전 — 기가노토사우루스 ───────────────────── */
      { t: "n", text: "다시 쿵쿵 소리가 들린다.", shake: true, bgm: "비전투" },   // 이서진의 곡은 여기까지
      { t: "d", who: "manager", text: "또 뭐가 있어?" },
      { t: "d", who: "song_hamin", text: "레전드 개판이네.." },
      { t: "n", text: "지붕이 날아갔다.", shake: "hard" },
      { t: "place", img: "assets/scene/여관 기가노토 조우.jpg", name: "여관 · 뜯겨나간 지붕, 쏟아지는 비", wx: "rain" },
      { t: "d", who: "kim_taeseong", text: "방금 씻었는데…" },
      { t: "n", text: "그리고 거대한 육식공룡이 모습을 드러낸다." },
      { t: "n", text: "번쩍이는 붉은 눈동자가 아래를 응시한다." },
      { t: "d", who: "제3발톱 큰형님 이서진", portrait: "assets/enemy/큰형님 이서진.png",
        text: "주인이 행차하셨나…" },
      { t: "n", text: "기가노토사우루스." },
      { t: "d", who: "제3발톱 큰형님 이서진", portrait: "assets/enemy/큰형님 이서진.png",
        text: "어디 한 번 덤벼봐라!!!" },
      { t: "n", text: "기가노토사우루스는 꼬리를 한번 세차게 휘두르더니" },
      { t: "n", text: "이서진과 제3발톱 무리들을 한번에 날려버렸다.", shake: "hard" },
      { t: "d", who: "제3발톱 큰형님 이서진", portrait: "assets/enemy/큰형님 이서진.png",
        text: "네놈들!!" },
      { t: "d", who: "제3발톱 큰형님 이서진", portrait: "assets/enemy/큰형님 이서진.png",
        text: "각오해라!!" },
      { t: "n", text: "날아가는 이서진은 날아가면서도 라거슈타트 작성위원들에게 고래고래 소리를 질렀지만," },
      { t: "n", text: "점점 작아질 뿐이었다." },
      { t: "n", text: "그리고 이번엔 거대한 눈동자가 작성위원들을 노려봤다." },

      /* 원작 지문이 이 최종전 앞에만 "편성 고칠 수 있는 중간 저장"을 한 번
       * 더 따로 적어 둬(뮤타돈 전 한 번뿐이던 다른 전투들과 달리), 여기서만
       * ban/unban 없이 순수한 편성 확인 자리를 하나 더 얹었습니다. */
      { t: "place", img: "assets/scene/여관 기가노토 전투.jpg", name: "여관 · 붉은 눈동자 아래", wx: "rain" },
      { t: "party", require: ["yu_ain"], text: "가장 큰 상대가 남았습니다 — 편성을 마지막으로 손보십시오. 유아인은 반드시 서야 합니다." },
      { t: "battle", foe: "giganotosaurus" },

      /* ── ⑨ 마무리 — 지와의 등장 ──────────────────────────── */
      /* 컷신 — 쓰러진 기가노토사우루스. 원고에는 전투 뒤 나레이션이 한 줄도
       * 없이 바로 "다들… 괜찮아?"로 넘어갑니다. 그래서 대사를 새로 지어
       * 붙이지 않고, 그림 한 장이 그 자리를 대신하게 뒀습니다 — 첫 두 줄을
       * 덮은 채로 지나가고, 디아 쪽으로 넘어가기 전에 걷습니다
       * (로단 제압 컷신 둘과 같은 서식 — wip/ch7_5_권모술수/package.js 참고). */
      { t: "place", img: "assets/scene/여관 무너짐.jpg", name: "여관 · 무너진 자리", wx: "rain" },
      { t: "cut", img: "assets/cut/기가노토사우루스 사망.png" },
      { t: "d", who: "manager", text: "다들… 괜찮아?" },
      { t: "d", who: "yu_ain", text: "그런 것 같네요." },
      { t: "cut" },                               // 컷신 걷기 — 비만 남은 무너진 여관입니다
      { t: "d", who: "디아", text: "젠장! 뭐가 이렇게 꼬여있는거야!" },
      { t: "d", who: "yu_ain", text: "순순히 물러나시죠." },
      { t: "d", who: "디아", text: "필두! 어서 나를 보호해!" },
      { t: "d", who: "짹G", text: "아니…?" },
      { t: "d", who: "지와", text: "여기까지다 디아." },
      { t: "n", text: "뒤에서 나타난 새로운 인물이 디아를 제압했다." },
      { t: "d", who: "지와", text: "오랜만이군 아인..군…" },
      { t: "d", who: "yu_ain", text: "지와님…" },
      { t: "d", who: "디아", text: "약속과 다르잖아.." },
      { t: "d", who: "짹G", text: "약속된 시간은 3시까지였는걸요?" },
      { t: "n", text: "시계는 3시 13분을 가리키고 있었다." },
      { t: "d", who: "지와", text: "이 자는… 내가 데려가지." },
      { t: "d", who: "yu_ain", text: "그," },
      { t: "d", who: "지와", text: "왜 그러지?" },
      { t: "d", who: "yu_ain", text: "다음에 또 뵈어요" },
      { t: "d", who: "지와", text: "여전하군." },
      { t: "d", who: "지와", text: "가자 짹G." },
      { t: "d", who: "짹G", text: "충." },
      { t: "n", text: "그리고 두 사람은 사라졌다." },
      { t: "d", who: "seong_siyun", text: "쉽지 않은 밤이네요." },
      { t: "d", who: "kim_taeseong", text: "… 우리 이제 어디서 자죠?" },
      { t: "d", who: "manager", text: "연준이네 방.." },
      { t: "n", text: "그날 밤 김연준은 한숨도 잘 수 없었다고 한다." },

      { t: "codex" },
      { t: "end", text: "7.5장 종료 — 그날 밤, 라거슈타트는 조금 젖은 채로 잠들었다." }

    ]
  },
  /* ═══════════════ 8장 ═══════════════════════════════════════ */
  {
    id: "ch8_1", no: "8-1", title: "참가등록", part: "ch8",
    img: "assets/scene/H사 전경.jpg",          // 장 그림 — 첫 장소 전의 머리말 · 장 목록은 H사 전경으로
    group: { no: "8장", title: "그리워할 수 밖에 없는",
      summary: "그리운 과거와 오만한 실수를 만난다.",
      pitch: ["누군가는 지배자가 되고, 누군가는 지배를 받는다."],
      /* 부분 고르기 창 맨 위의 안내 상자 — 줄 하나를 다 씁니다(사용자 지침 2026-11-20, engine.js partNoteHTML).
       * 부분마다 되풀이되던 「유아인 편성 필요」 를 여기 한 번으로 모았습니다. 되풀이를 걷으면
       * 유아인을 편성할 수 없는 8-5 에만 그 줄이 빠지는 일도 없어집니다 — 그 빠짐이 곧 스포일러입니다. */
      partNote: ["8장의 이야기에서는 유아인이 반드시 편성되어 있어야 합니다.",
                 "주요 이야기를 진행하는 데 3성 편성 조합과 6단계 이상의 동기화를 권장합니다."],
      /* 유리창 한 줄 — 둘 중 하나를 고릅니다(사용자 지침 2026-11-20, engine.js glassNote) */
      glassNote: ["오늘 날씨는 춥다. 눈이 내리고, 공기는 차다.", "싸늘한 공기가 그리움을 불러오는 듯하다."] },
    lead: "yu_ain",                            // 전투가 없는 부분이라 장 require 를 두지 않습니다(사용자 지침 2026-11-20)
    scenes: [
      { t: "n", text: "비 내리는 낮이었다. 지난 밤의 폭우가 아직 멈추지 않은 탓에, 창 밖에도 비가 내리고 있었다." },
      { t: "d", who: "guide", text: "그래… 이번 선발전은…" },
      { t: "d", who: "사스", text: "…형도 과거의 죄를 직시해야 될거야." },
      { t: "d", who: "guide", text: "그렇겠지." },
      { t: "d", who: "guide", text: "그게, B구역에 필요한 것이 무엇인지 묻는 것이라고 할 수 있겠지." },
      { t: "d", who: "guide", text: "우리 애들은 뭐, 밤을 잘 보냈을련지?" },
      { t: "d", who: "사스", text: "이제 형도 그런 것들에 너무 신경쓰지 않는 게 좋아." },
      { t: "d", who: "사스", text: "이제는 라거슈타트도 상어를 스스로 잡을 나이일텐데." },
      { t: "d", who: "guide", text: "그래야겠지." },
      { t: "n", text: "폭우와 사이렌과, 기가노토사우루스와 함께한 다음 날 아침." },
      { t: "place", name: "라거슈타트의 숙소", img: "assets/scene/라거슈타트의 숙소.jpg" },
      { t: "d", who: "김연준", text: "어쩔 수 없었다고는 하지만…" },
      { t: "d", who: "김연준", text: "내 방에서 13명을 갑작스레 추가로 재우는 건 정말 말도 안되는 일이었어." },
      { t: "n", text: "물론 원래는 김연준과 도규민의 숙소였다." },
      { t: "d", who: "manager", text: "그건, 미안하게 생각해." },
      { t: "d", who: "lee_hanbeom", text: "그렇다고 이 인원들을 폭우 한가운데서 비 맞게 두는 것은 교육위원의 도리가 아니죠." },
      { t: "d", who: "김연준", text: "교육위원의 돌희?" },
      { t: "d", who: "kim_duhyeon", text: "도리… 요." },
      { t: "d", who: "도규민", text: "그래, 한범아. 네가 교육위원이 되는 날이 기대되는구나." },
      { t: "d", who: "lee_hanbeom", text: "그것은…" },
      { t: "d", who: "seong_siyun", text: "그래도 방이 아주 좁지는 않았어서 다행이죠." },
      { t: "d", who: "chu_minsu", text: "마치 애초부터 큰 방을 준비했던 것 같은데." },
      { t: "d", who: "song_hamin", text: "잘 잤으면 됐지." },
      { t: "d", who: "kim_taeseong", text: "새벽 5시까지는 놀고 싶었는데에…" },
      { t: "d", who: "manager", text: "우리 놀러온 게 아니라고…" },
      { t: "d", who: "seong_siyun", text: "그렇죠… 매니저 선발전…" },
      { t: "d", who: "yu_ain", text: "그리고 선발전의 결과가 B구역의 많은 것을 바꿀거에요." },
      { t: "n", text: "B구역의 행방. 그것 자체로도 라거슈타트와 인터넷의 고생물 세계에 큰 영향을 미칠 터였다." },
      { t: "d", who: "lee_hanbeom", text: "그걸 위해서, 저희가 다음으로 할 일은…" },
      { t: "d", who: "kim_duhyeon", text: "참가등록?" },
      { t: "d", who: "lee_hanbeom", text: "참가등록이에요." },
      { t: "n", text: "이한범이 두현군을 째려보았다." },
      { t: "d", who: "kim_duhyeon", text: "…왜? 뻔하잖아." },
      { t: "d", who: "kim_haju", text: "참가 등록장에서도 크고 작은 다툼이 있을 수가 있어." },
      { t: "d", who: "manager", text: "그럼 일단 참가 등록 장소로 가면 되는 건가?" },
      { t: "d", who: "yu_ain", text: "그런데…" },
      { t: "d", who: "manager", text: "?" },
      { t: "d", who: "yu_ain", text: "누가 나가는 거에요?" },
      { t: "d", who: "lee_hanbeom", text: "본사에서는…" },
      { t: "d", who: "kim_haju", text: "당연히…" },
      { t: "d", who: "lee_hanbeom", text: "유아인 작성위원이 출마하는 것으로 되어 있습니다." },
      { t: "d", who: "yu_ain", text: "제가요?" },
      { t: "d", who: "yu_ain", text: "저는 무언가를 이끄는 데는 소질이 없어요." },
      { t: "d", who: "yu_ain", text: "저보다 나은 사람들도 많고… 또…" },
      { t: "d", who: "lee_hanbeom", text: "정말 매니저를 해야된다는 것은 아니야." },
      { t: "d", who: "kim_haju", text: "매니저 선발전에 참여하는 학생들의 의욕을 고취시키고…" },
      { t: "d", who: "kim_haju", text: "행사 참가자들에게 적절한 보상을 하기 위해서, B구역에서 자체적으로 상품을 준비하도록 되어 있는데," },
      { t: "d", who: "lee_hanbeom", text: "맞아요. 그 상품 중에 황금교본이 있습니다." },
      { t: "d", who: "yu_ain", text: "그렇지만…" },
      { t: "d", who: "kim_haju", text: "우리는 2등 정도를 하면 돼." },
      { t: "d", who: "yu_ain", text: "… 알았어요." },
      { t: "d", who: "yu_ain", text: "어차피 라슈에서 저 말고는 할 사람도 없잖아요." },
      { t: "d", who: "manager", text: "힘든 일일 수도 있지만…" },
      { t: "d", who: "manager", text: "내가 지금까지 봐온 아인군은 강해." },
      { t: "d", who: "manager", text: "잘 할 수 있을 거야." },
      { t: "d", who: "yu_ain", text: "…." },
      { t: "place", name: "참가등록장", img: "assets/scene/참가등록장.jpg" },
      { t: "n", text: "참가등록장에서," },
      { t: "d", who: "kim_taeseong", text: "렐상?" },
      { t: "n", text: "길잡이는 참가등록장의 단상 위, 다른 심사위원들과 함께 있었다." },
      { t: "d", who: "manager", text: "심사… 위원으로 있는 건가?" },
      { t: "d", who: "lee_hanbeom", text: "난동을 부리는 참가자들을 제압하는 경비를 겸하는 것일 겁니다." },
      { t: "d", who: "kim_haju", text: "아무래도 렐상이 직접 심사에 참가하는 것은 형평성에도 어긋나고." },
      { t: "d", who: "lee_gyeongwon", text: "적어도 우리가 실격당하게 하진 않겠죠." },
      { t: "d", who: "kim_taeseong", text: "아앗!" },
      { t: "d", who: "디아", text: "뭐야?", shake: true },
      { t: "n", text: "태성군이 뒤에서 나타난 디아와 부딪혀 밀쳐진다." },
      { t: "d", who: "디아", text: "똑바로 보고 다녀!" },
      { t: "n", text: "그러나 디아는 곧 자신의 등 뒤에서," },
      { t: "n", text: "단상 위에서 자신을 매섭게 노려보는 짧은 시선을 느낀다." },
      { t: "cut", img: "assets/cut/째려보는 짧은 시선.png" },   // 컷신 ① 덮음
      { t: "n", text: "단상 멀리서, 디아를 바라보고 있는 짧은 시선의 매서운 눈빛." },   // 컷신 ① 「8장 길잡이의 눈빛」 — 이 줄 앞에서 덮고 «죄… 죄송합니다» 뒤에 걷음 (NOTES 4-4)
      { t: "d", who: "디아", text: "아…" },
      { t: "d", who: "디아", text: "죄… 죄송합니다…." },
      { t: "cut" },   // 컷신 ① 걷음
      { t: "d", who: "kim_taeseong", text: "어… 자연에서는 흔한 일이지요~" },
      { t: "d", who: "kim_duhyeon", text: "뭔가를 느꼈…나?" },
      { t: "d", who: "디아", text: "아, 아닙니다." },
      { t: "d", who: "lee_gyeongwon", text: "그것보다 분명… 어젯밤에 죽었던 거 아닌가?" },
      { t: "d", who: "디아", text: "고작 그정도로 나를 죽일 수는!" },
      { t: "d", who: "lee_hanbeom", text: "B구역에서는 활동정지가 되면… 일정 시간 후에 다시 활동할 수 있게 됩니다." },
      { t: "d", who: "kim_duhyeon", text: "안 죽는다고?" },
      { t: "d", who: "lee_hanbeom", text: "대신 상태에 따라서 얼만큼, 어디에서 활동을 재개하는지에 차이가 있는 거죠." },
      { t: "d", who: "kim_haju", text: "정도가 심하면, 영원히 살아나지 못할 수도 있고." },
      { t: "d", who: "kim_haju", text: "그게 아니라면 추방될 수도 있는 거고." },
      { t: "d", who: "kim_duhyeon", text: "어 그럼… B구역에서는 일단 살아날 수 있는 건가?" },
      { t: "n", text: "김두현은 누가 생각났다는듯이 뒤를 돌아봤다." },
      { t: "d", who: "이형우", text: "왜, 뭐." },
      { t: "d", who: "kim_duhyeon", text: "아닙니다~" },
      { t: "d", who: "김연준", text: "오이샌드위ㅊ… 헉헉." },
      { t: "d", who: "이형우", text: "연준아 잠깐 나 좀 보자~ 얘들아, 일 보고 있어." },
      { t: "n", text: "이형우는 김연준의 귀를 잡아당기고 등록장 밖으로 나갔다." },
      { t: "d", who: "디아", text: "보아하니, 너희도 매니저 선발전에 참가하려 왔구만." },
      { t: "d", who: "디아", text: "하지만 이번에는 단념하는 게 좋을 거야." },
      { t: "d", who: "디아", text: "내가… 돈을 좀 많이 썼거든." },
      { t: "d", who: "이창수", text: "그릏게 됐응께." },
      { t: "d", who: "이창수", text: "잘~부탁헌다 소정아." },
      { t: "n", text: "붉은 코트를 입은 남자가 불쑥 나타나," },
      { t: "n", text: "이소정에게 익숙하다는듯 인사를 건넨다." },
      { t: "d", who: "lee_sojeong", text: "너는….!" },
      { t: "n", text: "그러나 이소정에게는 반갑지 않은 만남이었는듯, 소정양은 팍 인상을 쓰며 검에 손을 얹는다." },
      { t: "d", who: "이창수", text: "허! 니 목 딸라꼬 온거 아닝께 그 손 얌~전히 띠어~" },
      { t: "d", who: "이창수", text: "비지니스. 알제? 돈 받아가꼬 일하러 온것이여~" },
      { t: "d", who: "manager", text: "저 사람이 누군데?" },
      { t: "d", who: "lee_sojeong", text: "제2발톱의 카포 콰트로… " },
      { t: "d", who: "manager", text: "엄청나게 강한 거야?" },
      { t: "d", who: "lee_hanbeom", text: "남부에서는 거의 최상위권의 강자입니다." },
      { t: "d", who: "manager", text: "지금 우리가 싸우면?" },
      { t: "d", who: "lee_hanbeom", text: "지난 밤 만난 상어맨…보다 강할 겁니다." },
      { t: "n", text: "지난밤 상어맨이 보여준 강함은 확실히 전투가 더 이어졌다면 위험했을터였다." },
      { t: "n", text: "그보다 강하다고?" },
      { t: "d", who: "이창수", text: "아야. 으른을 앞에 딱~ 세워놓고 뭐 고로코롬 쫑알대고 있냐잉? 잉?" },
      { t: "n", text: "이창수의 표정이 팍 구겨진다." },
      { t: "d", who: "lee_sojeong", text: "꺼져." },
      { t: "d", who: "이창수", text: "아따 오랜만에 보니 더 독기 있어불구마잉." },
      { t: "d", who: "이창수", text: "그 칼... 그 이후로 뽑은적 없제잉?" },
      { t: "n", text: "이창수는 소정양의 허리춤에 있던 대태도를 보며 물었다." },
      { t: "d", who: "lee_sojeong", text: "절대로 뽑을 일 없어." },
      { t: "d", who: "이창수", text: "것도 조만간이여~ 곧 보것제잉." },
      { t: "n", text: "이소정은 화를 내며 무언가 말을 했지만, 웅얼거리는 소리는 잘 들리지 않았다." },
      { t: "d", who: "이창수", text: "그럼 나중에 저시기들이랑 모여서 그시기 하자고!" },
      { t: "n", text: "그리고 이창수는 몸을 휙 돌리더니, 자리를 비켜 사라졌다." },
      { t: "d", who: "디아", text: "아, 같이 가!" },
      { t: "d", who: "디아", text: "내가 고용주라고!!" },
      { t: "n", text: "디아는 이창수의 빠른 걸음을 예상하지 못했는지, 빠르게 사라지는 이창수를 쫓아 뛰어갔다." },
      { t: "d", who: "song_hamin", text: "고용주라기보단, 과하게 큰 칼을 쥔 어린아이같네요." },
      { t: "d", who: "chu_minsu", text: "제2발톱은 감당하기에 과한 조직이지요. 예의를 지키지 않으면 신체일부나 목숨을 가져가기도 하니까요." },
      { t: "d", who: "manager", text: "우리 방금 죽을 뻔 한 거란 말이야?" },
      { t: "d", who: "kim_duhyeon", text: "…그정도겠…어요?" },
      { t: "d", who: "lee_sojeong", text: "엮여서 좋은 것이 없는 놈들…이지…" },
      { t: "n", text: "소정양이 웅얼거렸다." },
      { t: "d", who: "lee_hanbeom", text: "우리도 어서 접수를 마치고, 자리를 피하죠." },
      { t: "d", who: "kim_duhyeon", text: "그래, 또 무슨 싸움에 휘말리면 곤란하잖아." },
      { t: "n", text: "그때 뒤에서 완전히 처음 보는 인물이 나타났다." },
      { t: "d", who: "아멜리아", text: "아인." },
      { t: "d", who: "yu_ain", text: "… 아멜리아." },
      { t: "d", who: "아멜리아", text: "오랜만에 찾아왔네." },
      { t: "d", who: "아멜리아", text: "그동안은 어디에 있었어?" },
      { t: "n", text: "처음보는 여자의 등장과 그녀의 추궁에 다른 작성위원들은 당황했다." },
      { t: "d", who: "park_suo", text: "누구시래요?" },
      { t: "d", who: "kim_taeseong", text: "혹시…?" },
      { t: "d", who: "아멜리아", text: "나는 아멜리아야." },
      { t: "d", who: "아멜리아", text: "이곳 H사에서 아인군을 기다리고 있었어. 직업은 탐정이야." },
      { t: "d", who: "yu_ain", text: "맞아." },
      { t: "d", who: "아멜리아", text: "…매니저 선발전에 참가하려고 온거야?" },
      { t: "d", who: "yu_ain", text: "맞아." },
      { t: "d", who: "아멜리아", text: "매니저가 되려고?" },
      { t: "d", who: "yu_ain", text: "그건... 아니야." },
      { t: "d", who: "아멜리아", text: "…그럼 왜 참가하려고 하는 거야?" },
      { t: "d", who: "yu_ain", text: "라거슈타트에서 그걸 원하니까..." },
      { t: "d", who: "아멜리아", text: "…또 스스로 결정하기를 거부하는 거야?" },
      { t: "d", who: "yu_ain", text: "...맞아." },
      { t: "d", who: "아멜리아", text: "...그럼 나도 매니저 선발전에 참가할래." },
      { t: "d", who: "lee_hanbeom", text: "매니저 선발전은 그렇게 참가할 수 있는 가벼운 행사가 아닙니다." },
      { t: "d", who: "아멜리아", text: "아인군도 참가하는 거 아니야?" },
      { t: "d", who: "yu_ain", text: "…" },
      { t: "d", who: "아멜리아", text: "그럼 나도 할 수 있어." },
      { t: "d", who: "kim_duhyeon", text: "아인군은…" },
      { t: "n", text: "아인군이 두현군의 말을 끊었다." },
      { t: "d", who: "yu_ain", text: "맞아, 네가 매니저 선발전에 참가하면 너도 나의 적이야." },
      { t: "d", who: "아멜리아", text: "요, 바라던 대답이야." },
      { t: "n", text: "아멜리아는 자신의 할말을 마치고는 자세를 휙 돌려서 참가 신청을 하러 갔다." },
      { t: "d", who: "kim_duhyeon", text: "일단 확실한 건… 이곳에 우리에게 관심이 많은 사람들이 참 많다는 거야." },
      { t: "n", text: "그리고 이번에는 낯익은 사람이 찾아왔다." },
      { t: "d", who: "지와", text: "…" },
      { t: "d", who: "kim_taeseong", text: "어…" },
      { t: "d", who: "yu_ain", text: "안녕하세요." },
      { t: "d", who: "지와", text: "지난 번에는 상황이 좋지 않았지만, 낮에 보니 좋구나." },
      { t: "n", text: "지와의 뒤에는 지난 밤 보았던 짹G도 함께 서 있었다." },
      { t: "d", who: "짹G", text: "무용한 자들입니다." },
      { t: "d", who: "지와", text: "그럼에도, 아인군은 나의 후임들 중 하나인 걸." },
      { t: "d", who: "지와", text: "하지만…" },
      { t: "n", text: "지와는 노란테를 바라보았다." },
      { t: "d", who: "지와", text: "라거슈타트는 엄연히… H사 외부의 집단이다." },
      { t: "d", who: "manager", text: "그렇기는 하지만…" },
      { t: "d", who: "lee_hanbeom", text: "필요에 의해 움직이는 것은 모두에게 당연한 일 아닌지요?" },
      { t: "d", who: "지와", text: "당돌한 자가 있군." },
      { t: "d", who: "지와", text: "나는 그저… B구역이 라거슈타트나 제2발톱이나 P사나. 다른 외부의 집단에 휘둘리지 않아야 한다고 생각할 뿐이다." },
      { t: "d", who: "지와", text: "그러니…" },
      { t: "d", who: "지와", text: "외부인들은 꺼져줬으면 좋겠을 뿐이야." },
      { t: "cut", img: "assets/cut/지와의 영압.png" },   // 컷신 ② 덮음
      { t: "n", text: "옥룡 지와의 압력이 라거슈타트 작성위원들을 덮쳤다." },   // 컷신 ② 「8장 지와의 압력」 — 이 줄 앞에서 덮고 «지와가 압력을 노란테에 집중했다» 뒤에 걷음
      { t: "d", who: "yu_ain", text: "그럼 저는, 라거슈타트의 사람인가요, B구역의 사람인가요?" },
      { t: "d", who: "지와", text: "그래, 너는 어떻게 생각하지?" },
      { t: "d", who: "yu_ain", text: "…" },
      { t: "d", who: "지와", text: "또 생각을 멈추었군." },
      { t: "d", who: "yu_ain", text: "…" },
      { t: "d", who: "manager", text: "적어도 지금 아인군의 담당은 나야." },
      { t: "n", text: "지와가 압력을 노란테에 집중했다." },
      { t: "cut" },   // 컷신 ② 걷음
      { t: "d", who: "manager", text: "어… 일단 그렇다는 말이지…" },
      { t: "d", who: "manager", text: "제가 무슨 말을 하겠습니ㄲ…" },
      { t: "d", who: "lee_hanbeom", text: "그럼 매니저 선발전에 참가하실 계획인가요?" },
      { t: "d", who: "지와", text: "그렇다." },
      { t: "d", who: "yu_ain", text: "…" },
      { t: "d", who: "yu_ain", text: "그럼… 전장에서 만나죠." },
      { t: "d", who: "지와", text: "그렇게 나와야지." },
      { t: "n", text: "지와는 만족스러운 웃음을 짓고는, 참가등록장을 나섰다." },
      { t: "d", who: "kim_duhyeon", text: "어우 기빨려." },
      { t: "d", who: "lee_hanbeom", text: "예상대로 길잡이의 개입은… 없군요." },
      { t: "n", text: "한범군의 말대로 길잡이는 그저 단상 위에서 참가자들을 지켜보고 있을 뿐이었다." },
      { t: "d", who: "park_suo", text: "이번에도 잘 모르겠는 일투성이네요." },
      { t: "d", who: "lee_hanbeom", text: "차차, 알게되겠지요." },
      { t: "n", text: "아인군은 참가등록을 마치고 참가등록장을 떠나는 아멜리아를 멀리서 지켜볼 뿐이었다." }
    ]
  },
  {
    id: "ch8_2", no: "8-2", title: "매니저 선발전", part: "ch8",
    img: "assets/scene/한대기후 지역 폐쇄된 카페.jpg",          // 갈림길 화면 바탕
    lead: "yu_ain", require: ["yu_ain"],
    /* 카드 갈림길 — engine.js 의 routePick 머리말 */
    route: {
      per: 3,                      // 한 번에 보여 주는 카드 수
      force: { id: 9, by: 3 },     // 9번(아멜리아 합류)은 세 번째 선택까지 반드시
      refreshUntil: 6,             // 새로고침은 여섯 번째 선택까지 — 일곱 번째부터 치움
      cards: [
        { id: 1, name: "고드름이 자라있는 통로" },
        { id: 2, name: "얼음 속에 갇혀있는 공룡" },
        { id: 3, name: "망가진 전기울타리" },
        { id: 4, name: "부서진 사원증" },
        { id: 5, name: "폭발한 사무실" },
        { id: 6, name: "낙서가 가득한 회의실" },
        { id: 7, name: "폐쇄된 실험실" },
        { id: 8, name: "틈이 보이는 공간" },
        { id: 9, name: "놓쳐버린 돋보기" }
      ]
    },
    scenes: [
      { t: "n", text: "그리고 그 다음주가 되었다." },
      { t: "n", text: "매니저 선발전은 H사 외곽의 버려진 한대기후 지역에서 진행되기로 하였고," },
      { t: "n", text: "한대기후지역은 B구역의 다양한 공룡들 중에서도 한대기후에 적응한 다양한 공룡들이 사육되는 곳이었다." },
      { t: "d", who: "kim_duhyeon", text: "매니저라면 그 모든 공룡과, 그 공룡을 사랑하는 회원들의 마음을 알아야 한다." },
      { t: "d", who: "park_suo", text: "라는거지." },
      { t: "d", who: "lee_hanbeom", text: "…이상한 부분이 있군요." },
      { t: "d", who: "chu_minsu", text: "…그렇다." },
      { t: "d", who: "manager", text: "뭔데?" },
      { t: "d", who: "lee_hanbeom", text: "이거 어쩌면…" },
      { t: "d", who: "lee_hanbeom", text: "아인군만의 차례는 아닌 것 같군요." },
      { t: "n", text: "우리는 정해진 진입지점에서, 매니저 선발전이 진행되는 한대기후 지역으로 걸어들어갔다." },
      { t: "place", name: "한대기후 지역 · 폐쇄된 카페", wx: "snow", img: "assets/scene/한대기후 지역 폐쇄된 카페.jpg" },
      { t: "d", who: "kim_haju", text: "이곳은 폐쇄된 카페야. 폐허를 돌아다니면서 어디로 갈지 선택하면서 진행하면 돼." },
      { t: "d", who: "kim_haju", text: "그리고 마지막에 남는 한 팀이. 매니저가 되는 거야." },
      { t: "party", text: "매니저 선발전에 들어선다 — 편성을 손보십시오. 유아인은 반드시 서야 합니다." },   // 저장 지점 ① 진입 직전
      { t: "routePick", until: 3 },

      /* ── A 전투 — 북극티렉스 ── */
      { t: "place", name: "설원", wx: "snow", img: "assets/scene/설원.jpg" },
      { t: "d", who: "북극티렉스", text: "크오오오오!" },
      { t: "n", text: "길을 빠져나오자, 하얀 눈 밭 위에 고고하게 서 있는 하얀 공룡의 모습이 눈에 들어온다." },
      { t: "n", text: "주변에는 매니저 선발전에 참가했던 다양한 차림새의, 각 지역의 공룡세계에서 온 방문객들이 바닥에 누워있다." },
      { t: "d", who: "lee_hanbeom", text: "이미 많은 수가 당했군요." },
      { t: "d", who: "kim_duhyeon", text: "다 경쟁자인데." },
      { t: "d", who: "kim_taeseong", text: "우리의 우승이 더 확실해진 것이죠." },
      { t: "d", who: "kim_haju", text: "뭐 맞는 판단이긴 한데. 저걸 해결해야 되는 거 아니야?" },
      { t: "d", who: "kim_haju", text: "저거 이쪽으로 오잖아." },
      { t: "battle", foe: "arctic_trex" },
      { t: "d", who: "park_suo", text: "해치웠나…" },
      { t: "d", who: "cha_minjun", text: "그런 말을 하면 안돼." },
      { t: "d", who: "아멜리아", text: "그러면... 컷!" },          // 북극티렉스 뒤 세 줄(사용자 지침 2026-11-20)
      { t: "d", who: "manager", text: "...계속 나아가자." },
      { t: "d", who: "manager", text: "갈길이 멀어." },
      { t: "party", text: "숨을 고른다 — 편성을 손보십시오. 유아인은 반드시 서야 합니다." },                  // 저장 지점 ② A 뒤
      { t: "routePick", until: 6 },

      /* ── B 전투 — 뒤틀린 부매니저 쥬공티렉스 ── */
      { t: "place", name: "설원 · 회색으로 물든 자리", wx: "snow", img: "assets/scene/설원 회색으로 물든 자리.jpg" },
      { t: "d", who: "쥬공티렉스", text: "…크르륵." },
      { t: "n", text: "길을 빠져나오자. 노란 몸체에 갈색 줄무늬를 가진, 티라노사우루스가 한번 더 나타났다." },
      { t: "n", text: "검은 기운이 공룡을 둘러싸고 있었고, 그 위압에 주변까지 회색으로 물드는 지경이었다." },
      { t: "d", who: "lee_hanbeom", text: "완전히 변해 버렸나." },
      { t: "d", who: "chu_minsu", text: "징표의 주인이자… 이 설원을 지키던 부매니저야." },
      { t: "d", who: "lee_hanbeom", text: "적어도 그때는 이러지 않았는데." },   // 쥬공티렉스 앞 다섯 줄(사용자 지침 2026-11-20)
      { t: "d", who: "chu_minsu", text: "책임감을 느끼나?" },
      { t: "d", who: "lee_hanbeom", text: "조금은..." },
      { t: "d", who: "kim_taeseong", text: "저거... 이쪽으로 오는데요?" },
      { t: "d", who: "manager", text: "준비해." },
      { t: "battle", foe: "jugong_trex" },
      { t: "d", who: "kim_taeseong", text: "해치웠네요. 악당." },   // 쥬공티렉스 뒤 세 줄(사용자 지침 2026-11-20)
      { t: "d", who: "lee_hanbeom", text: "악당이라기보단..." },
      { t: "d", who: "chu_minsu", text: "악당이 된 거지." },
      { t: "d", who: "yu_ain", text: "쥬공티렉스, 이분이 나빴던 건가요?" },
      { t: "d", who: "yu_ain", text: "아니면, 쥬공티렉스님을 둘러싼 그 외부의 모든 개입들이 쥬공티렉스님을 이렇게 만든 건가요?" },
      { t: "d", who: "lee_hanbeom", text: "내 생각에는… 그냥 우리는 너무 어렸던 거야." },
      { t: "d", who: "chu_minsu", text: "누구라도 그렇게 될 수 있었던 것이고. 또 그렇게 행동할 수 있었다." },
      { t: "d", who: "lee_hanbeom", text: "이 질문은… 길잡이에게 다시 물어봐야겠지." },
      { t: "d", who: "manager", text: "더, 나아가자." },
      { t: "party", text: "숨을 고른다 — 편성을 손보십시오. 유아인은 반드시 서야 합니다." },                  // 저장 지점 ③ B 뒤
      { t: "routePick", until: 9 },
      /* 아멜리아는 8-3 머리에서 조력자로는 빠집니다(원작). 다음 부분을 열 때 조력자가 조용히 걷히므로 그대로 둡니다 —
       * 작별 대사 · «물러난다» 줄은 내지 않습니다(사용자 지침 2026-11-19 — 8-2 가 끝나는 자리라 사라져도 어색하지 않음). */
      { t: "routeDone" },

      /* ── 카드 몸통 — routePick 이 고른 카드의 머리로 건너뛰고, 끝에서 돌아옵니다 ── */
      { t: "routeCard", id: 1 },
      { t: "place", name: "고드름이 자라있는 통로", img: "assets/scene/갈림길 고드름이 자라있는 통로.jpg" },   // 실내 — 눈 걷힘
      { t: "n", text: "고드름이 자라있는 동굴로 들어왔다." },
      { t: "d", who: "cha_minjun", text: "우와아…" },
      { t: "d", who: "kim_taeseong", text: "고드름이 너무 예뻐요." },
      { t: "d", who: "chu_minsu", text: "조심하는 게 좋아." },
      { t: "d", who: "seong_siyun", text: "이 고드름은 굉장히 예쁘네요." },
      { t: "d", who: "manager", text: "챙겨두자. 도움이 될 것 같아." },
      { t: "perk", id: "ch8_ice" },
      { t: "routeCardEnd" },

      { t: "routeCard", id: 2 },
      { t: "place", name: "얼음 속에 갇혀있는 공룡", img: "assets/scene/갈림길 얼음 속에 갇혀있는 공룡.jpg" },   // 실내 — 눈 걷힘
      { t: "n", text: "벽을 이루고 있는 빙하가 너무 투명한 나머지 그 안에 얼어있는 공룡이 보인다." },
      { t: "d", who: "park_suo", text: "이 공룡은 얼마나 오래된 걸까요?" },
      { t: "d", who: "lee_hanbeom", text: "…." },
      { t: "d", who: "chu_minsu", text: "아마 5년 정도 되었을 거다." },
      { t: "d", who: "lee_hanbeom", text: "그렇겠지." },
      { t: "d", who: "chu_minsu", text: "수오군, 아주 먼 옛날 이 폐허에는 어린 공룡 사랑꾼들이 모여서 지내던 카페가 있었다." },
      { t: "d", who: "chu_minsu", text: "지금은 이렇게 되었지만." },
      { t: "d", who: "park_suo", text: "그럼 왜 이렇게 된 건가요?" },
      { t: "d", who: "lee_hanbeom", text: "네가 진실을 알면 어떤 반응일지 궁금하네…" },
      { t: "d", who: "chu_minsu", text: "그렇기에 더더욱 기억해야지. 아멸일. 그 참극을." },
      { t: "d", who: "yu_ain", text: "그건 저도 처음 듣는 이야기네요." },
      { t: "d", who: "kim_haju", text: "나도 처음 듣는데?" },
      { t: "d", who: "cha_minjun", text: "나도!" },
      { t: "d", who: "lee_hanbeom", text: "왜 여기에서 매니저 선발전을 하는 거지?" },
      { t: "routeCardEnd" },

      { t: "routeCard", id: 3 },
      { t: "place", name: "망가진 전기울타리", wx: "snow", img: "assets/scene/갈림길 망가진 전기울타리.jpg" },   // 실외 — 눈
      { t: "n", text: "수십미터가 넘게 이어지는 킨 철제 울타리가 여기저기 부서지고 녹이 슨 채로 망가져있다." },
      { t: "d", who: "cha_minjun", text: "지금은 전기가 안 들어오겠지?" },
      { t: "d", who: "song_hamin", text: "그럼에도 조심하는 게 좋을걸…" },
      { t: "d", who: "manager", text: "멀리 가지 마…" },
      { t: "d", who: "kim_taeseong", text: "뭘 가두고 있었던 걸까요?" },
      { t: "d", who: "lee_hanbeom", text: "이미 만났거나… 곧 만나게 되겠지." },
      { t: "d", who: "manager", text: "일단 잠시 쉬고 이동할까?" },
      { t: "rest", text: "관리력과 작성위원들의 체력이 모두 회복되었다." },
      { t: "routeCardEnd" },

      { t: "routeCard", id: 4 },
      { t: "place", name: "부서진 사원증", img: "assets/scene/갈림길 부서진 사원증.jpg" },   // 실내 — 눈 걷힘
      { t: "n", text: "폐허 속에 어두운 방 안에서 작은 손전등이 어둠을 밝혔다." },
      { t: "d", who: "kim_haju", text: "여기 뭐가 있겠어요?" },
      { t: "d", who: "manager", text: "그래도 살펴보는 것이 좋지 않을까?" },
      { t: "d", who: "seong_siyun", text: "여기 뭐가 있네요." },
      { t: "n", text: "시윤군이 바닥에서 작은 카드키를 줍는다." },
      { t: "d", who: "chu_minsu", text: "쥬공티렉스 녀석의 것이군." },
      { t: "d", who: "lee_hanbeom", text: "과거 이 지역에 번성했던 카페의 부매니저… 역할을 했던 녀석이지." },
      { t: "d", who: "kim_haju", text: "그런데 그런 게 왜 여기 떨어져 있지?" },
      { t: "perk", id: "ch8_badge" },
      { t: "routeCardEnd" },

      { t: "routeCard", id: 5 },
      { t: "place", name: "폭발한 사무실", img: "assets/scene/갈림길 폭발한 사무실.jpg" },   // 실내 — 눈 걷힘
      { t: "n", text: "벽면에 ICE AGE라고 큼지막하게 적혀있는 사무실." },
      { t: "d", who: "kim_taeseong", text: "아이스에이지?" },
      { t: "d", who: "chu_minsu", text: "여기에 있던 카페의 이름이다." },
      { t: "d", who: "seong_siyun", text: "큰 폭발이 있었던 모양이네요." },
      { t: "d", who: "chu_minsu", text: "주요한 공격은 잠입, 투표조작, 짤 테러 정도의 형태로 이루어졌다." },
      { t: "d", who: "seong_siyun", text: "누가…요?" },
      { t: "d", who: "lee_hanbeom", text: "카타프락토이." },
      { t: "d", who: "kim_duhyeon", text: "카타프락토이…?" },
      { t: "d", who: "lee_hanbeom", text: "…그 당시 베르렐리우스가 가지고 있던 수많은 이름들 중 하나야." },
      { t: "d", who: "seong_siyun", text: "그럼… 길잡이 선생님이… 이 카페를 멸망시켰다는 거에요?" },
      { t: "d", who: "cha_minjun", text: "에?" },
      { t: "d", who: "chu_minsu", text: "그렇다." },
      { t: "d", who: "seong_siyun", text: "여기는 종이더미가 있네요." },
      { t: "n", text: "한범군은 종이더미를 뒤지기 시작했다." },
      { t: "d", who: "chu_minsu", text: "이 종이더미는… 투표용지군." },
      { t: "d", who: "lee_hanbeom", text: "이 안에…" },
      { t: "d", who: "chu_minsu", text: "그렇겠지." },
      { t: "n", text: "한범군은 ’카탁프락토이’라는 이름이 적힌 투표용지를 찾았다." },
      { t: "perk", id: "ch8_ballot" },
      { t: "routeCardEnd" },

      { t: "routeCard", id: 6 },
      { t: "place", name: "낙서가 가득한 회의실", img: "assets/scene/갈림길 낙서가 가득한 회의실.jpg" },   // 실내 — 눈 걷힘
      { t: "n", text: "불꺼진 회의실로 걸어들어왔다." },
      { t: "d", who: "cha_minjun", text: "불은… 안 들어오는 건가?" },
      { t: "d", who: "kim_duhyeon", text: "불이 없다고 무서워하는 건 아니지?" },
      { t: "d", who: "cha_minjun", text: "무섭지 그럼!" },
      { t: "d", who: "chu_minsu", text: "이정도는…" },
      { t: "n", text: "벽면에 있는 낙서들은 기껏해야 중학교 1학년 정도 수준의 조잡한 낙서들이었다." },
      { t: "n", text: "티라노사우루스 길이 15미터…" },
      { t: "d", who: "kim_taeseong", text: "가장 큰 티라노사우루스 표본에 대한 사람들의 왜곡이 가득해요." },
      { t: "d", who: "lee_hanbeom", text: "태성군, 모든 사람이 태성군같이 공룡 덕후로 사는 건 아니에요." },
      { t: "d", who: "kim_taeseong", text: "저 공룡덕후 아닌뒈요." },
      { t: "d", who: "chu_minsu", text: "그래라." },
      { t: "routeCardEnd" },

      { t: "routeCard", id: 7 },
      { t: "place", name: "폐쇄된 실험실", img: "assets/scene/갈림길 폐쇄된 실험실.jpg" },   // 실내 — 눈 걷힘
      { t: "battle", foe: "pyroraptor" },
      { t: "d", who: "kim_duhyeon", text: "이런 귀찮은 게 계속 튀어나오는 거야?" },
      { t: "d", who: "kim_haju", text: "운이 없었다고 생각하자." },
      { t: "routeCardEnd" },

      { t: "routeCard", id: 8 },
      { t: "place", name: "틈이 보이는 공간", img: "assets/scene/갈림길 틈이 보이는 공간.jpg" },   // 실내 — 눈 걷힘
      { t: "n", text: "얼음으로 뒤덮힌 공간 사이로 좁은 틈이 보인다." },
      { t: "d", who: "kim_taeseong", text: "체구가 작은 사람은 이 안에 숨을 수도 있겠어요." },
      { t: "d", who: "chu_minsu", text: "혹은 이미 숨어있거나." },
      { t: "n", text: "민수군이 두 팔로 틈을 벌렸다." },
      { t: "n", text: "그 안에는 어린 아이가 벌벌 추위와 공포에 벌벌 떨고 있었다." },
      { t: "d", who: "chu_minsu", text: "너는 누구지?" },
      { t: "d", who: "고대동물대탐험", text: "저는… 고대동물대탐험이에요." },
      { t: "d", who: "lee_sojeong", text: "고.동.탐." },
      { t: "n", text: "소정양이 웅얼거렸다." },
      { t: "d", who: "고대동물대탐험", text: "이런 것인 줄 몰랐어요. 저는 그냥 대장 할 수 있다고 해서…" },
      { t: "d", who: "고대동물대탐험", text: "그냥 추운 지역에서 대결을 한다는 이야기만 들었는데…" },
      { t: "d", who: "kim_duhyeon", text: "이 녀석 P사에 매일 이상한 글을 쓰던 녀석이잖아." },
      { t: "d", who: "kim_taeseong", text: "왜곡된 정보로 글을 쓰고, 이상한 그림을 넣었었어요." },
      { t: "d", who: "kim_taeseong", text: "고생물학의 발전을…" },
      { t: "d", who: "lee_hanbeom", text: "…." },
      { t: "d", who: "kim_taeseong", text: "이런 녀석은 여기서 처리해야돼요." },
      { t: "d", who: "lee_hanbeom", text: "…아뇨." },
      { t: "d", who: "kim_duhyeon", text: "이렇게 어린 녀석인 줄 몰랐어." },
      { t: "d", who: "lee_hanbeom", text: "태성군, 누구나 이런 어린시절이 있어요." },
      { t: "d", who: "chu_minsu", text: "우리도 그랬고." },
      { t: "d", who: "kim_taeseong", text: "그렇지만…" },
      { t: "d", who: "manager", text: "일단 저기서 꺼내주고, 따뜻한 물을 줘." },
      { t: "d", who: "manager", text: "같이 이동하자." },
      { t: "d", who: "고대동물대탐험", text: "감사합니다." },
      { t: "routeCardEnd" },

      { t: "routeCard", id: 9 },
      { t: "place", name: "놓쳐버린 돋보기", img: "assets/scene/갈림길 놓쳐버린 돋보기.jpg" },   // 실내 — 눈 걷힘
      { t: "n", text: "아인군이 바닥에서 돋보기를 줍는다." },
      { t: "d", who: "yu_ain", text: "이 돋보기는…" },
      { t: "n", text: "어둠 속에서 붉은 눈동자가 빠르게 움직인다." },
      { t: "battle", foe: "pyroraptor" },
      { t: "d", who: "yu_ain", text: "여기 있었구나." },
      { t: "d", who: "아멜리아", text: "그래." },
      { t: "d", who: "lee_hanbeom", text: "무슨 일이 있었던 거죠?" },
      { t: "d", who: "아멜리아", text: "습격을 당했어." },
      { t: "d", who: "yu_ain", text: "…위험하다고 했잖아…" },
      { t: "d", who: "아멜리아", text: "이정도는 혼자서도 할 수 있어." },
      { t: "d", who: "lee_hanbeom", text: "혼자서 해결할 수 있는 영역이 아닙니다." },
      { t: "d", who: "아멜리아", text: "아니야." },
      { t: "d", who: "yu_ain", text: "그래, 차라리…" },
      { t: "d", who: "아멜리아", text: "그래, 동행하자. 그렇게 말하려고 했지?" },
      { t: "d", who: "manager", text: "그렇게 하자." },
      { t: "d", who: "yu_ain", text: "그렇게 정해도 괜찮아요?" },
      { t: "d", who: "lee_hanbeom", text: "큰 문제 없을 겁니다. 애초에 우리 목표는 1등도 아니었고…" },
      { t: "d", who: "lee_hanbeom", text: "이쪽도 1등을 하려고 온 것 같진 않네요." },
      { t: "ally", join: "아멜리아" },
      { t: "n", text: "아멜리아가 조력자로 함께하기로 했다. 아멜리아가 쓰러지면 전투에서도 패배하게 된다." },
      { t: "routeCardEnd" }
    ]
  },
  {
    id: "ch8_3", no: "8-3", title: "심판의 방", part: "ch8", skip: true,
    img: "assets/scene/한대기후 지역 폐허의 외곽.jpg",          // 8-3 첫 장소
    lead: "yu_ain", require: ["yu_ain"],
    scenes: [
      /* 8-2 에서 얻을 수 있는 특전은 전부 지닌 것으로 칩니다(원작) — 부분이 바뀌면 특전이 비므로 다시 줍니다.
       * 아멜리아는 8-2 끝에서 조력자로는 물러났고, 여기서는 이야기에만 나옵니다. */
      { t: "perk", ids: ["ch8_ice", "ch8_badge", "ch8_ballot"] },
      { t: "place", name: "한대기후 지역 · 폐허의 외곽", wx: "snow", img: "assets/scene/한대기후 지역 폐허의 외곽.jpg" },
      { t: "n", text: "폐허의 외곽을 전부 돌 때쯤, 안내방송이 나왔다." },
      { t: "d", who: "안내방송", text: "남은 참가자의 수가 10명 이하입니다." },
      { t: "d", who: "안내방송", text: "참가자 분들은 중앙, 심판의 방으로 모여주세요." },
      { t: "d", who: "cha_minjun", text: "이제 10명도 안 남았다고?" },
      { t: "d", who: "lee_hanbeom", text: "시간이 꽤 지났으니, 때가 되었죠." },
      { t: "d", who: "아멜리아", text: "여기 두 명 있고, 그때 봤던 옥룡 지와라는 사람하고, 디아라는 사람은 다 살아남았을 것 같네." },
      { t: "d", who: "yu_ain", text: "일단 남아있는 사람들은 전부 강할 거에요." },
      { t: "d", who: "cha_minjun", text: "그 사람… 다시 봐야된다고?" },
      { t: "d", who: "yu_ain", text: "그리고 아마도 싸워야겠지." },
      { t: "d", who: "manager", text: "우리 목표는 2등이니까, 지와라는 분을 꼭 이겨야하지는 않을 거야…" },
      { t: "place", name: "심판의 방", img: "assets/scene/심판의 방.jpg" },   // 실내 — 눈 걷힘
      { t: "n", text: "중앙에 위치한 심판의 방에 도착해 문을 열었을 때는, 다른 모든 참가자들은 이미 탈락해 있었다." },
      { t: "d", who: "디아", text: "솔다토들로는 안되는 건가…" },
      { t: "d", who: "지와", text: "카포를 데려왔어도, 쉽지는 않았을 거다." },
      { t: "d", who: "디아", text: "조력자의 수준은 카포 미만으로 제한해놓고, 참가자는 특색이어도 제한이 없다는 게 말이 돼?" },
      { t: "d", who: "지와", text: "내가 특색이 아닌 건 그냥 둔다 치고… 그것은 당연한 처사다." },
      { t: "d", who: "지와", text: "네게 B구역은 뭐지?" },
      { t: "d", who: "지와", text: "네 E.G.O는 무엇이냐는 말이야. 네가 이 선발전에서 이긴다면, 너는 매니저가 되어야 해." },
      { t: "d", who: "지와", text: "수많은 회원들이 너를 바라보고 너의 관리를 받는다." },
      { t: "d", who: "지와", text: "그냥 너의 명예와 자아를 표출하기 위한 수단이라면, 이 선발전은 네게 마무런 가치가 없다." },
      { t: "cut", img: "assets/cut/디아에게 겨누는 오망.png" },   // 컷신 ③ 덮음
      { t: "n", text: "지와는 자신이 들고 있던 두꺼운 봉에 노란 망을 두르기 시작했다." },   // 컷신 ③ 「8장 디아를 겨눈 오망」 — 이 줄 앞에서 덮고 «쉬어라.» 뒤에 걷음
      { t: "n", text: "망은 총 5개." },
      { t: "d", who: "디아", text: "아니… 이건…" },
      { t: "d", who: "지와", text: "어차피… 활동정지 기간이 지나면 살아나지 않나?" },
      { t: "d", who: "디아", text: "잠깐만!!!!!!!!!!!", shake: true },
      { t: "d", who: "디아", text: "이런걸 맞았다가는 5년은 있어야 다시 살아날 거라고!!!!!!" },
      { t: "d", who: "지와", text: "쉬어라." },
      { t: "cut" },   // 컷신 ③ 걷음 — 다음 줄의 흔들림은 무대에서
      { t: "n", text: "디아가 있던 자리에는 아무것도 남지 않았다.", shake: "hard" },
      { t: "n", text: "활동정지가 끝나면 다시 살아난다고는 하지만 5년은 걸릴 것이라는 말이 틀리지는 않았음을 바로 알 수 있었다." },
      { t: "d", who: "지와", text: "그래… 답은 준비되었나?" },
      { t: "d", who: "지와", text: "유아인…" },
      { t: "n", text: "옥룡 지와는 자신이 들고 있던 봉을 아인군에게 겨누었다." },
      { t: "d", who: "지와", text: "B구역에 필요한 것은… 무엇인가." },
      { t: "n", text: "옥룡 지와의 물음에 답하라.", box: true },   // 상자(사용자 지침 2026-11-19). «30차례를 버텨내야 한다» 는 뺌(2026-11-20 — 30턴은 길지 않아 알릴 것 없음)
      { t: "party", text: "편성을 손보십시오. 유아인은 반드시 서야 합니다." },   // 바로 위 상자와 겹치는 머리는 뺐습니다(사용자 지침 2026-11-19)

      /* ── 지와 · 1단계 (1 ~ 10턴) — 3턴마다 강타 ──
       *  세 단계 모두 «방어 부수기 광역»(버티기 깨기 + 여파)을 들쭉날쭉한 턴에 섞습니다 — 내내 방어만 해서는
       *  못 버티게(사용자 지침 2026-10-30). 턴은 단계마다 다르게, 다른 기믹과 겹치지 않는 자리로:
       *  1단계 4 · 9(9 는 강타 자리를 가져감) · 2단계 3 · 7(선공 강타 2 · 4 · 6 · 8 사이) · 3단계 1 · 7(광역 짝수 · 반격 5 사이).
       *  웅크린 사람은 공격 ×1.5 를 경감 없이, 서 있던 사람도 그 60%(breakSplash 0.6)를 맞습니다.
       *  ⚠ 아래 셈은 «공격 50 · 여파 0.3» 일 때의 것입니다 — 둘 다 올랐으니(공격 80 · 여파 0.6,
       *  사용자 지침 2026-11-21) 그대로 믿지 마십시오. 실제 보관함으로 다시 재야 합니다.
       *    옛 기록 — 봇(동기화 최대 · 회복 안 씀)이 내내 방어하면 22턴, 경고를 못 읽으면 12턴에 전멸.
       *    경고 턴에만 방어를 풀면 17턴. 0.5 로 올려 보니 11 · 14 라 그때는 «경고를 읽은 값» 이 작다고 보아 0.3 으로 두었습니다. ── */
      { t: "battle", foe: "jiwa", noWinHeal: true,
        hint: "쓰러뜨릴 수 있는 상대가 아니다.",   // «30차례를 버텨라» 는 뺌 — 턴 수는 알리지 않습니다(사용자 지침 2026-11-20)
        breakAt: [4, 9], breakSplash: 0.6,
        breakLine: "등 뒤에 숨어서 내놓는 답은, 답이 아니다.",
        breakWarn: "봉 끝을 바닥에 곧게 세운다. 웅크린 자리부터 내리칠 기세다.",
        /* 10턴째 적 차례까지 마치고, 지와는 무대에 선 채로 대화로 넘어갑니다(사용자 지침 2026-11-19 — 끊겨 보이던 것) */
        persuade: { turns: 10, foeLast: true, keepFoe: true, endText: "지와가 봉을 거두고, 아인군을 내려다보았다." } },
      { t: "d", who: "지와", text: "B구역에 필요한 것은 무엇인가." },
      { t: "d", who: "yu_ain", text: "…친밀함이에요." },
      { t: "d", who: "yu_ain", text: "카페라는 곳은 사람들과 사람들이 만나는 곳." },
      { t: "d", who: "yu_ain", text: "같이 있는 것만으로도 따뜻하고, 공룡을 좋아하던 사람들이 한데 뭉치는 곳어야 해요." },
      { t: "d", who: "지와", text: "과거 길잡이도… 그렇게 이야기했었지." },
      { t: "d", who: "지와", text: "하지만 그랬기에, 길잡이는 자신만의 집단을 만들어 카페를 망하게 할 뻔했다." },
      { t: "d", who: "지와", text: "친목질…" },
      { t: "d", who: "지와", text: "그것은 카페를 망하게 한다." },
      { t: "d", who: "yu_ain", text: "…" },
      { t: "d", who: "지와", text: "진실된 답을 들으려면, 더 몰아쳐야만 하겠구니." },
      { t: "d", who: "지와", text: "짹G여, 오늘만큼은 너의 방법을 빌려야겠다." },
      { t: "d", who: "짹G", text: "충." },

      /* ── 지와 · 2단계 (11 ~ 20턴) — 짹G 의 원호. 강타 대신 2턴마다 선공 강타, 10턴째 선공 광역.
       *     공격은 52 였습니다(흑수 구 47 보다 조금 높게, 원작). 1 · 3단계와 나란히 80 으로 올렸습니다
       *     (사용자 지침 2026-11-21 — «세 페이즈 내내 80»). 바탕값과 같은 수지만, 이 전투만 못 박아 두려고
       *     줄은 그대로 둡니다 — FOES.jiwa 를 나중에 또 고쳐도 2단계가 따라 흔들리지 않습니다. ── */
      { t: "battle", foe: "jiwa", keepManage: true, noWinHeal: true, turnBase: 10,
        resume: true, resumeLine: "▶ 지와가 다시 봉을 겨눈다. 짹G가 그 곁에 선다!",
        sideImg: "assets/portrait/짹G.png", sideName: "짹G",
        /* 2단계 — 평소에는 가운데 기본 초상 · 오른쪽 짹G 기본 초상. 특수 패턴(선공 강타 · 10턴 선공 광역 · 방어 부수기)
         * 에서만 가운데가 «명령», 오른쪽 짹G 가 «속공» 으로 함께 바뀝니다(sideActImg — engine.js, 사용자 지침 2026-11-20). */
        firstImg: "assets/enemy/옥룡 지와(명령).png",
        aoeImg: "assets/enemy/옥룡 지와(명령).png",
        breakImg: "assets/enemy/옥룡 지와(명령).png",
        sideActImg: "assets/enemy/짹G(선공).png",
        atk: 80, noHeavy: true,
        firstEvery: 2, firstHeavy: true, firstLine: "베어라, 구.",
        firstWarn: "짹G를 앞세워 몸을 낮춘다.  이쪽보다 먼저, 크게 그을 자세다.",
        firstAoeEvery: 10,
        firstAoeLine: "의미 없다 두려워하지 말아라. 그것은 네 생각을 말한 뒤에 해도 늦지 않으니.",
        firstAoeWarn: "짹G와 함께 자세를 잡는다.  판 전체를 먼저 휩쓸 기세다.",
        breakAt: [3, 7], breakSplash: 0.6,
        breakLine: "불가위하. 막아내지는... 못하지.",   // 사용자 문구 그대로(2026-11-20)
        breakWarn: "짹G가 칼끝을 웅크린 자리로 돌린다.  막아선 곳부터 쪼갤 기세다.",
        persuade: { turns: 10, foeLast: true, keepFoe: true, endText: "짹G가 칼을 거두고 물러섰다. 지와는 봉을 짚은 채 다시 입을 열었다." } },
      { t: "d", who: "지와", text: "다시 묻겠다. B구역에 필요한 것은 무엇인가?" },
      { t: "d", who: "yu_ain", text: "…엄격함이에요." },
      { t: "d", who: "yu_ain", text: "엄격하지 못한 조직은 스스로를 멸하고." },
      { t: "d", who: "yu_ain", text: "예외를 두며 상벌을 달리하면 결국에는 근간이 무너지죠." },
      { t: "d", who: "지와", text: "그 또한… 과거 길잡이의 대답과 같구나." },
      { t: "d", who: "지와", text: "그 엄격함 때문에, 길잡이는 이 설원에 있던 카페 하나를 망가뜨렸지." },
      { t: "d", who: "지와", text: "그것은 그저 어린 이들의 모임일 뿐이었는데." },
      { t: "d", who: "지와", text: "어쩌면 중요한 이를 실족시켰을 수도 있겠지." },
      { t: "d", who: "지와", text: "B구역을 지키고 이들을 이끄는 것은… 무엇을 위한 것인가?" },

      /* ── 지와 · 3단계 (21 ~ 30턴) — 2턴마다 광역 · 5턴마다 반격(10턴째는 광역이 이김) ── */
      { t: "battle", foe: "jiwa", keepManage: true, noWinHeal: true, turnBase: 20,
        resume: true, resumeLine: "▶ 지와의 봉에 두른 노란 망이 일제히 울린다!",
        noHeavy: true,
        aoeEvery: 2,
        aoeLine: "중한 싸움에 임한다면, 너희 또한 되돌려질 목숨이라 해도 그 생을 걸어보거라.",
        aoeWarn: "봉에 두른 노란 망을 울린다.  광역 공격을 준비하는 듯하다.",
        counterEvery: 5,
        counterWarn: "봉을 거둔다. 섣불리 치면 그대로 되받아칠 것 같다.",
        breakAt: [1, 7], breakSplash: 0.6,
        breakLine: "물러서지 말거라. 그 생을 걸어보라 하지 않았느냐.",
        breakWarn: "웅크린 자리를 향해 판 전체를 내리칠 것 같다.",
        persuade: { turns: 10, foeLast: true } },   // 10턴째 광역까지 맞고 끝남(마지막 턴 적 차례까지)
      { t: "n", text: "작성위원들은 모두 지쳐있고, 관리력은 거의 바닥났다." },
      { t: "n", text: "그리고 지와가 다시 한번 물었다." },
      { t: "d", who: "지와", text: "다시 묻겠다, B구역에 필요한 것은 무엇인가?" },
      { t: "d", who: "yu_ain", text: "상냥함…이에요." },
      { t: "d", who: "yu_ain", text: "…이 길, 매니저 선발전이 펼쳐진 아이스 에이지… 길잡이의 과오를 통해 과거를 돌아보게 하는 공간이에요." },
      { t: "d", who: "yu_ain", text: "친밀함으로 사람을 가까이했던 길잡이는, 또 자신의 친밀함으로 카페의 위기를 보았고." },
      { t: "d", who: "yu_ain", text: "엄격함으로 사람을 멀리했던 길잡이는, 또 자신의 엄격함으로 어린 아이들의 놀이터를 짓밟고, 그것을 옳은 것으로 믿었어요." },
      { t: "d", who: "yu_ain", text: "하지만…" },
      { t: "d", who: "지와", text: "그래." },
      { t: "d", who: "yu_ain", text: "우리에게 필요한 건 친밀함도 엄격함도 아니에요." },
      { t: "d", who: "yu_ain", text: "그냥… 공룡을 좋아하는 사람들에게 이야기할 자리를 주는… 상냥함이에요." },
      { t: "d", who: "고대동물대탐험", text: "…!" },
      { t: "d", who: "지와", text: "그래 그걸로 되었다." },
      { t: "n", text: "옥룡 지와는 만족스러운듯 살며시 웃었다." },
      { t: "d", who: "지와", text: "나는 기권하겠다." },
      { t: "n", text: "눈치를 보던 사람도 한마디 거들었다." },
      { t: "d", who: "고대동물대탐험", text: "…..저도요." },
      { t: "d", who: "아멜리아", text: "…" },
      { t: "n", text: "지와는 출구를 향해 자신의 충신과 함께 걸어나갔고." },
      { t: "n", text: "고대동물대탐험도 눈치를 보며 우리에게 손을 흔들고는 그 뒤를 쫓았다." },
      { t: "d", who: "yu_ain", text: "끝인가?" },
      { t: "d", who: "kim_haju", text: "그럼 우리는… 아멜리아에게 1등을 양보하고 일을 마무리하자." },
      { t: "d", who: "yu_ain", text: "하지만…" },
      { t: "d", who: "yu_ain", text: "…" },
      { t: "d", who: "kim_haju", text: "왜? 매니저를 하고 싶은 건… 아니잖아?" },
      { t: "d", who: "아멜리아", text: "잠깐…" },
      { t: "d", who: "yu_ain", text: "…기권하겠습니다." },
      { t: "dark", text: "불이 꺼졌다." }
    ]
  },
  {
    id: "ch8_4", no: "8-4", title: "승계", part: "ch8", skip: true,
    img: "assets/scene/H사 전경.jpg",          // 장 그림 — 첫 장소 전의 머리말 · 장 목록은 H사 전경으로
    lead: "yu_ain", require: ["yu_ain"],
    scenes: [
      { t: "n", text: "매니저 선발전은 아멜리아의 우승으로 마무리되었고, 라거슈타트는 슬슬 떠날 채비를 하고 있었다." },
      { t: "d", who: "lee_hanbeom", text: "H사의 흑수들이 오후중으로 황금교본을 인계해주기로 했습니다." },
      { t: "d", who: "manager", text: "잘됐다. 앞으로도 이렇게만…" },
      { t: "d", who: "yu_ain", text: "잘 된 것이겠죠?" },
      { t: "d", who: "manager", text: "네 대답은 훌륭했어. 지와님도 네 생각을 인정해주었잖아." },
      { t: "d", who: "yu_ain", text: "아마도…" },
      { t: "d", who: "kim_haju", text: "아멜리아는 매니저 승계를 위해 매니저실로 갔어." },
      { t: "d", who: "yu_ain", text: "인사를 하지 못하는 건 아쉽네요." },
      { t: "d", who: "지와", text: "…일이 좀 틀어진 것 같군." },
      { t: "d", who: "manager", text: "지와님??" },
      { t: "d", who: "지와", text: "문제가 있다… 제2발톱이 움직이기 시작했어." },
      { t: "d", who: "지와", text: "디아, 그 놈이 자신이 패배할 경우 제2발톱에게 매니저 승계가 진행되는 동안 B구역을 뒤집어 놓을 것을 명령한 모양이야." },
      { t: "d", who: "yu_ain", text: "썩어나는 돈을… 썩어빠진 방법으로 쓰는군요." },
      { t: "d", who: "지와", text: "B구역을 좀 도와줄 수 있나…" },
      { t: "d", who: "manager", text: "…그래야지." },
      { t: "d", who: "manager", text: "가자." },
      { t: "d", who: "yu_ain", text: "…" },
      { t: "n", text: "지와는 입구로 들어올 제2발톱 카포 콰트로, 이창수를 막으러 갔고." },
      { t: "n", text: "우리는…" },
      { t: "place", name: "H사 · 매니저실 입구", img: "assets/scene/H사 매니저실 입구.jpg" },
      /* 이창수의 곡은 «첫 대사» 부터 (사용자 지침 2026-11-26) — 전투가 시작될 때가 아니라.
       * 장면의 bgm 은 그 줄부터 다음 bgm 까지 갑니다(data/bgm.js 머리말). 전투에 들어서면
       * FOES.lee_changsu 의 bgm 이 같은 곡을 가리키므로 끊기지 않고, 전투가 끝난 뒤에도
       * 이 줄의 곡이 그대로 이어져 이 부분 끝까지 흐릅니다. */
      { t: "d", who: "이창수", text: "잘들 지냈을까잉?", bgm: "이창수" },
      { t: "n", text: "매니저실 입구에서 아멜리아를 기다리는 이창수를 만났다." },
      { t: "d", who: "이창수", text: "아야 으른이 말을 걸어쓰면 따박따박 대답을 혀야제잉..." },
      { t: "n", text: "이창수의 표정이 어두워졌다." },
      { t: "d", who: "lee_sojeong", text: "네 규칙에 어울려줄 생각은 없어." },
      { t: "n", text: "이소정이 웅얼거렸다." },
      { t: "d", who: "이창수", text: "뭐, 나는 여서 기나오는 아가씨를 죽이뿌면 그만이고," },
      { t: "d", who: "이창수", text: "느그들은 고 아가씨를 딱 지켜야 쓰것으니께." },
      { t: "d", who: "이창수", text: "긴말하게하지 말고 싸게싸게 들어와라잉." },
      { t: "d", who: "이창수", text: "나! 이창수! 제2발톱의 카포이자, 남부십검중 하나! 전력으로 가르겠다." },
      { t: "party", text: "제2발톱 카포 콰트로 이창수 — 편성을 손보십시오. 유아인은 반드시 서야 합니다." },
      /* 각본 패배 — 체력을 10% 까지 몰아야만 이야기가 이어집니다(마무리 일격). 못 몰고 전멸하면 진짜 패배 → 위 저장 지점. */
      { t: "battle", foe: "lee_changsu",
        hint: "이길 수 있는 상대가 아니다. 그래도...",
        finishAt: 0.1,
        /* 흐트선 50% 하나 — 페이즈가 바뀌는 자리(사용자 지침 2026-11-19). 각본 전투라 기본으로는 흐트선이 없어 장면에 적습니다.
         * 50% 에서 흐트러지면 바로 다음 턴 머리에서 2페이즈 대사와 함께 떨칩니다(engine.js checkPhase → staggerEnd "phase"). */
        stagger: [0.5],
        finishLine: "나를 여기까지 몬 것도 징한 일이다. 근디 소정이… 이길라믄 그 칼을 싸게싸게 뽑았어야제!",
        finishFlat: 500,
        endText: "▶ 판 전체가 한 번에 갈라졌다." },
      { t: "n", text: "작성위원들은 정말로 최선을 다했지만, 이창수의 공격은 확실히 강했고," },
      { t: "n", text: "이서진 때 그랬듯 승리하는 모습이 보이지는 않았다." },
      { t: "n", text: "하지만 충분한 시간을 끌었는지, 이제는 익숙한 목소리가 들려왔다." },
      { t: "d", who: "지와", text: "이 상황에 필요한 것은 무엇인가." },
      { t: "d", who: "이창수", text: "에헤이, 이거 완전 조져부럿구마잉." },
      { t: "d", who: "이창수", text: "12대 1 해주는것도 고맙게 알아야지." },
      { t: "d", who: "이창수", text: "최종보스를 델꼬오는건 쪼까 치사하지않냐?" },
      { t: "d", who: "이창수", text: "단도직입적으로 말하께. 우째야 내 목숨이라도 살려볼수있것냐?" },
      { t: "d", who: "지와", text: "한 대만 맞아라." },
      { t: "n", text: "옥룡 지와는 자신의 봉을 꺼내들고, 이창수의 머리를 겨누었다." },
      { t: "d", who: "이창수", text: "이게 그… 천강성의 오망(五望)인가…" },
      { t: "cut", img: "assets/cut/이창수에게 겨누는 오망.png" },   // 컷신 ④ 덮음 — ⑤ 까지 이어짐
      { t: "n", text: "봉에는 노란 망이 다섯 개 걸렸고…" },   // 컷신 ④ 「8장 이창수를 겨눈 오망」 — 이 줄 앞에서 덮음, ⑤ 까지 이어짐
      { t: "d", who: "이창수", text: "이왕 봐주는거... 쪼까 더 봐주면 안되겄냐..?" },
      { t: "d", who: "지와", text: "흠." },
      { t: "d", who: "지와", text: "그럼 망은 하나만 두르겠다." },
      { t: "d", who: "이창수", text: "허벌라게 고맙다!" },
      { t: "cut", img: "assets/cut/이창수에게 겨누는 일망.png" },   // 컷신 ⑤ — ④ 를 갈아 덮음
      { t: "n", text: "봉에서 노란 망 네 개가 사라지고… 하나만이 남았다." },   // 컷신 ⑤ 「8장 망 하나」 — 이 줄 앞에서 ④ 를 갈아 덮고 «…버텨냈다» 뒤에 걷음
      { t: "d", who: "지와", text: "버텨봐라." },
      { t: "n", text: "봉이 이창수의 머리를 지났고, 놀랍게도 이창수는 피투성이가 되기는 했지만 그 공격을 버텨냈다." },
      { t: "cut" },   // 컷신 ⑤ 걷음
      { t: "d", who: "이창수", text: "하! 요로코롬 아픈거였구마잉..." },
      { t: "d", who: "이창수", text: "저짝 야들한탠 쪼까 미안한거 같기도허고." },
      { t: "d", who: "지와", text: "훌륭하군. 그래도 3년은 누워있을 줄 알았는데." },
      { t: "d", who: "이창수", text: "이 은혜는 잊지... 않것어잉.. 하..하하..." },
      { t: "n", text: "이창수는 그 자리에 쓰러졌고." },
      { t: "d", who: "지와", text: "…구경하고 있을 때가 아닐텐데. 나는 다른 쪽 상황을 정리하고 있겠다." },
      { t: "d", who: "yu_ain", text: "…어서 가죠." },
      { t: "d", who: "yu_ain", text: "…기다리고 있어요." },
    ]
  },
  {
    id: "ch8_5", no: "8-5", title: "랑데부", part: "ch8", skip: true,
    img: "assets/scene/H사 전경.jpg",          // 장 그림 — 첫 장소 전의 머리말 · 장 목록은 H사 전경으로
    lead: "yu_ain",                            // 유아인 필수의 예외 — 전투 앞에서 편성 금지(ban)
    scenes: [
      { t: "place", name: "H사 · 매니저실", img: "assets/scene/H사 매니저실.jpg" },
      { t: "n", text: "매니저실 문이 열렸다." },
      { t: "n", text: "고급스러운 의자와 레드카펫이 아니라 푹신한 침대와 소파 대신," },
      { t: "n", text: "수십 개의 모니터와 작은 키보드, 마우스. 그리고 작은 야전 침대가 있었다." },
      { t: "d", who: "kim_taeseong", text: "생각했던 것보다는 조금…" },
      { t: "d", who: "cha_minjun", text: "어려운 곳이네…" },
      { t: "d", who: "chu_minsu", text: "비구역의 많은 회원들은… 무언가를 관리하는 사람들이 멋진 일을 한다고 생각하지만." },
      { t: "d", who: "chu_minsu", text: "그것들은 생각보다 고된 일이다." },
      { t: "d", who: "lee_hanbeom", text: "그것을 깨닫는 과정이 어쩌면 어른이 되는 과정일 수도 있는 것이죠." },
      { t: "d", who: "manager", text: "그거를 늦게 안 것 같긴 해." },
      { t: "d", who: "yu_ain", text: "…아멜리아는… 어디 있는 거지." },
      { t: "n", text: "모니터 뒤에 앉아 있던 사람이 천천히 걸어나왔다." },
      { t: "d", who: "사스", text: "오랜만이군." },
      { t: "d", who: "yu_ain", text: "…아멜리아는…" },
      { t: "d", who: "사스", text: "아인님이 짐작하신 그대로에요." },
      { t: "d", who: "yu_ain", text: "…" },
      { t: "d", who: "사스", text: "아멜리아가 매니저를 계승할 수 없다는 것. 아인님도 알고 있어서 여기에 왔잖아요." },
      { t: "d", who: "사스", text: "그런 불안정한 상태로는…" },
      { t: "d", who: "yu_ain", text: "그래서 지금 아멜리아는 어디에 있는 건가요." },
      { t: "d", who: "사스", text: "아직은… 괜찮지만." },
      { t: "d", who: "yu_ain", text: "저는 매니저를 계승할 생각도 그럴 능력도 안돼요." },
      { t: "dark", sound: "assets/sound/거울굴절철도 2호선 종착역.mp3" },   // 원작: 초상화를 지우고 암전, 종소리
      { t: "n", text: "둔탁한 종소리가 울린다." },
      { t: "d", who: "yu_ain", text: "왜…" },
      { t: "d", who: "yu_ain", text: "왜 내가 소중하게 생각하는 것들은 왜 다 나를…" },
      { t: "d", who: "사스", text: "됐군." },
      /* 그의 곡은 «첫 대사» 부터 (사용자 지침 2026-11-26 — 8-4 이창수와 같게).
       * 전투에 들어서면 FOES.yu_ain_longing 의 bgm 이 같은 곡을 가리켜 끊기지 않고,
       * 전투가 끝난 뒤 아멜리아의 자리까지 그대로 이어집니다. */
      { t: "d", who: "모든 것을 그리워하는 유아인", text: "왜 다 나를 떠나는 거야…", bgm: "그리워하는 유아인" },
      { t: "d", who: "manager", text: "뒤틀림을 유도한 건가요?" },
      { t: "d", who: "사스", text: "…황금교본의 길이라는 게, 때로는 비정할 수도 있는 거야, 지성군." },
      { t: "n", text: "사스는 모니터 앞에 놓인 키보드의 버튼을 몇 개 누르더니, 자리를 피했다." },
      { t: "d", who: "manager", text: "…" },
      { t: "d", who: "모든 것을 그리워하는 유아인", text: "돌아와…" },
      { t: "d", who: "manager", text: "시작하자." },
      /* 8장에서 유일하게 유아인을 편성할 수 없는 자리(사용자 지침 2026-10-25). 이 부분은 장 require 를 두지 않습니다. */
      { t: "party", ban: ["yu_ain"], quiet: true,   // 안내는 짧게(사용자 지침 2026-11-19)
        text: "편성을 손보십시오." },
      { t: "battle", foe: "yu_ain_longing", spare: true, endAt: 0.1,
        /* 흐트선 50% 하나 — 페이즈가 바뀌는 자리(사용자 지침 2026-11-19, 이창수와 같게). 각본 전투라 장면에 적습니다.
         * 흐트러지면 다음 턴 머리의 2페이즈 대사(«다, 사라져…»)와 함께 조용히 풀립니다(engine.js checkPhase). */
        stagger: [0.5],
        /* hint 는 뺐습니다(사용자 지침 2026-11-20) */
        endText: "▶ 그리움이, 조금씩 잦아든다." },
      { t: "d", who: "아멜리아", text: "…아…" },
      { t: "n", text: "옆 방 문이 열리고 아멜리아가 뛰어들어온다." },
      { t: "n", text: "갇혀있었던건가?" },
      { t: "d", who: "모든 것을 그리워하는 유아인", text: "아…" },
      { t: "n", text: "하지만 유아인은 그녀를 알아보지 못한다." },
      { t: "n", text: "그저 모든 방향으로 모든 형태로 자신의 것을 그리워하고 있을 뿐이었다." },
      { t: "n", text: "노란테는 그 앞으로 다가서지도, 가까이 갈수도 없었다." },
      { t: "n", text: "과거 아라온호에서 떨어지는 이형우를 두고 성시윤을 막아설 때처럼," },
      { t: "n", text: "이경원의 이야기를 이경원이 끝내는 것을 지켜볼 때처럼…" },
      { t: "n", text: "그저 바라보기만 하고 있었다." },
      { t: "d", who: "manager", text: "지금 가까이 가면 안돼!" },
      { t: "n", text: "그저 멀리서…" },
      { t: "n", text: "하지만 아멜리아는 아인군을 향해 가까이가고 있었다, 아멜리아는." },
      { t: "d", who: "아멜리아", text: "…돼." },
      { t: "d", who: "아멜리아", text: "…다시 채워가면 돼." },
      { t: "n", text: "아멜리아는 무엇을 원했던 걸까?" },
      { t: "n", text: "그제야 노란테는 자신의 안에서 황금교본이 들려주는 소리가 아인군의 마음에 닿아있음을 느낄 수 있었다." },
      { t: "n", text: "모든 것을 그리워하는 유아인은 아멜리아를 공격하지 않았다." },
      { t: "cut", img: "assets/cut/유아인을 안아주는 아멜리아.png" },   // 컷신 ⑥ 덮음
      { t: "n", text: "아멜리아는 천천히 아인군에게 닿았고." },   // 컷신 ⑥ 「8장 아멜리아의 포옹」 — 이 줄 앞에서 덮고 «아멜리아가 점점 옅어져간다» 뒤에 걷음
      { t: "n", text: "아인군은 천천히… 그리움을 거두어가고 있었다." },
      { t: "d", who: "manager", text: "아멜리아…" },
      { t: "d", who: "아멜리아", text: "노란테… 다음에는" },
      { t: "d", who: "아멜리아", text: "당신이, 아인군을 안아줘." },
      { t: "n", text: "아멜리아가 점점 옅어져간다." },
      { t: "cut" },   // 컷신 ⑥ 걷음
      { t: "d", who: "manager", text: "나는 못해." },
      { t: "d", who: "manager", text: "나는… 나는 무슨 말을 해야할지도 잘 모르겠어." },
      { t: "d", who: "manager", text: "왜 다들 나에게 이런…" },
      { t: "d", who: "아멜리아", text: "이건 누군가의 특별한 힘이 아닌걸." },
      { t: "d", who: "아멜리아", text: "힘들 때 곁에 있어주고, 손을 잡아주고, 안아주는 것…" },
      { t: "d", who: "아멜리아", text: "그거면 되는 거야." },
      { t: "n", text: "아인군의 모습이 점점 원래대로 돌아오고 아멜리아가 완전히 옅어졌다." },
      { t: "d", who: "yu_ain", text: "아… 아멜리아…" },
      { t: "d", who: "manager", text: "…" },
      { t: "n", text: "노란테는 이번에는 천천히 아인군에게 가까이 가서." },
      { t: "n", text: "아인군을 천천히 안아주었다." },
    ]
  },
  {
    id: "ch8_6", no: "8-6", title: "후일담", part: "ch8",
    img: "assets/scene/H사 전경.jpg",          // 장 그림 — 첫 장소 전의 머리말 · 장 목록은 H사 전경으로
    lead: "yu_ain",                            // 전투가 없는 부분이라 장 require 를 두지 않습니다(사용자 지침 2026-11-20 — 8-5 전투를 마치면 바로 이어집니다)
    scenes: [
      /* 돋보기 컷 — 두 장을 번갈아 흔들림을 냅니다(사용자 지침 2026-11-20, 위 SCENE_EXT.cutShake).
       * 처음엔 느리게 두어 번, «세차게» 에서 빠르게 여러 번. */
      { t: "cut", img: "assets/cut/돋보기 흔들흔들1.png" },
      { t: "n", text: "아인군은 아멜리아의 것이었던 돋보기를 손에 쥐었다." },
      { t: "cutShake", imgs: ["assets/cut/돋보기 흔들흔들1.png", "assets/cut/돋보기 흔들흔들2.png"], times: 4, ms: 320,
        text: "돋보기가 미세하게 떨리는 것이 느껴졌다." },
      { t: "d", who: "yu_ain", text: "여기에 있구나…" },
      { t: "cutShake", imgs: ["assets/cut/돋보기 흔들흔들1.png", "assets/cut/돋보기 흔들흔들2.png"], times: 8, ms: 140,
        text: "돋보기가 세차게 흔들렸다." },
      { t: "cut" },   // 돋보기 컷 걷음
      { t: "d", who: "manager", text: "…미안해." },
      { t: "d", who: "yu_ain", text: "…아니에요. 이건 그냥 함정이었을 뿐이잖아요." },
      { t: "d", who: "manager", text: "그럼에도, 앞으로의 너의 시간을 조금은 더 새롭게 채워줄 수 있도록 노력할게." },
      { t: "d", who: "yu_ain", text: "아니에요." },
      { t: "n", text: "유아인은 노란테와, 작성위원들을 돌아봤다." },
      { t: "d", who: "yu_ain", text: "제 생활은 이미 새로운 것들로 가득한 걸요." },
      { t: "d", who: "lee_hanbeom", text: "…이제 길잡이를 만나야겠군요." },
      { t: "place", name: "H사 · 부매니저의 방", img: "assets/scene/H사 부매니저의 방.jpg" },
      { t: "n", text: "매니저실의 뒤쪽에 또다른 방이 있었다." },
      { t: "n", text: "부매니저의 방. 비어있은지 오래되었던 그 방에 길잡이가 앉아있었다." },
      { t: "d", who: "guide", text: "…왔구만." },
      { t: "d", who: "lee_hanbeom", text: "무엇을… 보여주고 싶으셨던 거죠?" },
      { t: "d", who: "lee_hanbeom", text: "그건 렐상의 흑역사라고 못 박아둔 것들이기도 했잖아요." },
      { t: "d", who: "guide", text: "그래서 더… 보여줘야만 했지." },
      { t: "d", who: "guide", text: "길잡이가 옳은 길을 보여주는 게 아니라…" },
      { t: "d", who: "guide", text: "자신이 이미 가본 가시투성이의 길로 가지 않게 너희를 조금씩 틀고 있는 것뿐." },
      { t: "d", who: "guide", text: "나도 너희도 계속 이런 막다른 길을 지나올 거란 말이지." },
      { t: "d", who: "lee_hanbeom", text: "결국 또 고고한 척 이 상황을 넘기려고만 하는 거군요." },
      { t: "d", who: "guide", text: "그럴지도 모르지." },
      { t: "d", who: "guide", text: "그냥, 너희는 나보다 나아야만 하니까." },
      { t: "n", text: "길잡이는 B구역의 상황을 조금씩 정리했다. 그리고 이미 대부분은 상의가 되어 있었다." },
      { t: "n", text: "곧 투입된 흑수들이 제2발톱의 전력을 몰아내고 B구역의 상황을 정상화했다." },
      { t: "n", text: "제2발톱 카포 이창수는 자리를 피했는지 끝까지 발견되지 않았다." },
      { t: "n", text: "매니저는 예정대로 C사로 향했고, 매니저 선발전의 빈 자리는 옥룡 지와가 임시로 맡기로 했다." },
      { t: "n", text: "라슈 컴퍼니에게는 다음 여정이 기다리고 있으니까." },
      { t: "codex" }
    ]
  }
];
