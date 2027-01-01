/* =====================================================================
 *  라슈 컴퍼니 — 출석 · 주간 보상
 * ---------------------------------------------------------------------
 *  유리창의 [보상] 으로 열립니다 (v2.12.0, 사용자 지침 2026-10-16).
 *
 *  한 창에 네 칸이 있습니다. 칸마다 주는 것을 한 가지로 묶어 두었습니다 —
 *  «출석은 원고료, 주간은 키우는 재료».
 *
 *    매일 출석      하루 한 칸. 빠진 날이 있어도 처음으로 돌아가지 않고 다음 칸부터
 *                   이어집니다. 일곱 칸을 다 받으면 첫 칸부터 다시 돕니다.
 *    주간 첫 상자   그 주에 처음 들어온 날 하나.
 *    주간 누적 출석 그 주에 게임을 연 날 수로 받습니다.
 *    주간 과제      해서 채우는 것. 넷 다 채우면 선택권 하나를 골라 받습니다.
 *
 *  ■ 날짜는 기기 시계를 봅니다 (우편·엔케팔린과 같음)
 *    하루는 0시에, 주는 «월요일 0시» 에 갈립니다. 주가 갈리면 주간 셋은 모두
 *    처음으로 돌아가고, 받지 않은 주간 보상은 사라집니다. 매일 출석의 칸 수는
 *    주와 상관없이 이어집니다.
 *
 *  ■ give — 우편(data/mail.js)과 «같은 말» 을 씁니다
 *      money · codex · enkCap · fragBoxSelect · fragBoxRandom · syncModule ·
 *      advisorTicket · giftTicket · idTicket …
 *
 *  ■ 과제 열쇠(id)
 *    보관함에 진행 수가 이 글자로 남습니다. 한 주 안에서는 바꾸지 마십시오.
 *    무엇을 세는지는 엔진이 정합니다 —
 *      mirror  거울 던전 완주 (노말 · 하드 · 익스트림 — 거울굴절철도는 빼고)
 *      rail    거울굴절철도 완주 (1 · 2 · 3호선 어느 것이든)
 *      pull    상점 배정 횟수 (인격 · E.G.O 기프트 · 보조 교육위원 — 낱개로 셉니다)
 *      enk     엔케팔린을 쓴 개수
 * ===================================================================== */

const REWARD_RULE = {
  name: "보상",
  title: "출 석 · 주 간 보 상"
};

/* 매일 출석 — 일곱 칸. 원고료만 줍니다. */
const ATTEND_DAYS = [
  { money: 30 },
  { money: 30 },
  { money: 30 },
  { money: 30 },
  { money: 30 },
  { money: 30 },
  { money: 100 }
];

/* 주간 첫 상자 — 그 주에 처음 들어온 날 */
const WEEKLY_FIRST = { name: "주간 첫 상자", give: { enkCap: 1 } };

/* 주간 누적 출석 — 그 주에 게임을 연 날 수. 황금교본만 줍니다. */
const WEEKLY_ATTEND = [
  { days: 3, give: { codex: 1 } },
  { days: 5, give: { codex: 1 } },
  { days: 7, give: { codex: 2 } }
];

/* 주간 과제 — 하는 일과 맞닿은 것을 줍니다 */
const WEEKLY_TASKS = [
  { id: "mirror", name: "거울 던전 완주",     need: 3,  give: { fragBoxSelect: 10 } },
  { id: "rail",   name: "거울굴절철도 완주",  need: 1,  give: { syncModule: 1 } },
  { id: "pull",   name: "상점 배정",          need: 10, give: { money: 50 } },
  { id: "enk",    name: "엔케팔린 쓰기",      need: 10, give: { enkCap: 1 } }
];

/* 넷 다 채우면 — 둘 중 하나를 골라 받습니다 */
const WEEKLY_ALL = {
  name: "주간 과제 모두 달성",
  pick: [
    { advisorTicket: 1 },
    { giftTicket: 1 }
  ]
};

/* ── 기간 한정 이벤트 미션 (사용자 지침 2026-12-22) ─────────────────
 *  from 0시부터 to 0시 전까지 [보상] 창의 «매일 출석» 자리에 이 칸이 섭니다.
 *  그동안 매일 출석은 쉽니다 — 칸 수가 멈췄다가 to 부터 다음 칸이 이어집니다(지질망치 출석 몫도 함께 쉼).
 *  주간 출석 · 주간 과제는 그대로입니다.
 *  tasks 의 id 는 세는 것 — enk · mirror · rail · pull(주간 과제와 같은 자리에서 셉니다) · outline(마감전야 완주).
 *  기간 안에 한 것만 셉니다. all 은 넷을 다 «받으면»(채우면) 받는 것. id 를 바꾸면 진행이 처음으로 돌아갑니다. */
const EVENT_MISSION = {
  id: "newyear2027",
  name: "신년 미션",
  mark: "🌅",                  // [보상] 창의 제목 앞에 서는 그림 글자. 없어도 됩니다
  art: { sky: "sunrise",       // 초상 뒤의 바탕(index.html 의 .evposter.sunrise). 없으면 지금 색 테마로 은은하게
         fx: { key: "hornX", cell: 10 } },   // 곁에 서는 그림 한 칸 — engine.js PX_SHEETS 의 이름과 몇째 칸(0부터). 없어도 됩니다
  from: "2026-12-31",
  to:   "2027-01-07",          // 이날 0시에 닫힙니다 — 6일(수)까지(사용자 지침 2026-12-30)
  tasks: [
    { id: "enk",     name: "엔케팔린 쓰기",        need: 10, give: { codex: 3 } },
    { id: "mirror",  name: "거울 던전 완주",       need: 3,  give: { codex: 3 } },
    { id: "rail",    name: "거울굴절철도 완주",    need: 1,  give: { codex: 3 } },
    { id: "outline", name: "마감전야 클리어",      need: 1,  give: { codex: 3 } }
  ],
  all: { name: "신년 미션 모두 달성",
         give: { id: { who: "cha_minjun", star: 3, title: "흑수 권" } } }
};
/* 지난 이벤트 미션 — 새 미션으로 갈아 끼울 때 옛것을 여기로 옮깁니다(지우지 마십시오).
 *  그 미션을 모두 마친 사람에게 이벤트 색 테마를 남기는 셈(engine.js evFinished)과, 기기끼리 합칠 때 어느 쪽이 나중 이벤트인지가 이 표를 봅니다. */
const EVENT_MISSION_PAST = [
  { id: "xmas2026", name: "크리스마스 미션", from: "2026-12-24", to: "2026-12-28",
    tasks: [{ id: "enk", need: 10 }, { id: "mirror", need: 3 }, { id: "rail", need: 1 }, { id: "outline", need: 1 }] }
];
