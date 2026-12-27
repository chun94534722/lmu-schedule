/*
 * LMU long-race schedule data. Loaded by index.html as a classic script (no fetch on file://).
 * Edit ONLY the object literal below; keep it plain data (strings, numbers, booleans, arrays, objects).
 * No functions, variables, spreads or computed values. Validate after every edit:
 *     node C:\Users\chun8\lmu-schedule\check-data.mjs
 * Unknown keys are rejected by the validator, so a typo shows up as an error.
 *
 * Top level
 *   checkedAt   ISO 8601 with offset ('...Z' or '+09:00'). Last time an agent re-checked the official
 *               sources, even if nothing changed. Must not be in the future. The page warns when it is
 *               older than 36 hours.
 *   changeNote  One short Korean sentence describing what the last update changed ('' if nothing).
 *               Shown under the page header.
 *   recommend   The highlighted "recommended" slot, or null for none.
 *               { series: series id, kstWeekday: 'SUN'..'SAT' (KST weekday), kstTime: 'HH:MM' (KST),
 *                 label: chip text }
 *   seasons     Array of seasons, oldest first. Keep a running season while adding the next one;
 *               weeks that have ended are hidden by the page automatically. Exception:
 *               once every season has ended, the last season's shownWeeks stay visible, marked
 *               "종료 · 참고용", until a new season is added to seasons. Interim seasons
 *               (interim: true) do not count for this rule in either direction.
 *   specials    Array of Special Events (team races announced only as a date window).
 *   text        Free text blocks (plain text, no HTML).
 *   sources     Array of { label, url } shown under "출처". url must start with https://.
 *
 * Season
 *   id          Unique short id, e.g. 's13'.
 *   name        Display name, e.g. '시즌 13'. Shown in week headings when there are 2+ seasons,
 *               and always on the timetable heading.
 *   week1Start  ISO 8601 instant when week 1 begins (also the weekly turnover time).
 *   weekCount   Number of weeks in the season (1..20).
 *   shownWeeks  Week numbers (1..weekCount) that get a section on the page. Slots are generated
 *               only for these weeks.
 *   weekFlags   Optional { weekNumber: 'Korean warning sentence' } shown as a yellow line in that week.
 *   interim     Optional boolean. true = not a real season but the "weekly races between seasons"
 *               bundle copied from the official Discord weekly posts. Same fields as a season; its
 *               series usually have oneOff only (rule is allowed). Its week sections are headed
 *               '<name> · <period>' instead of 'n주차' and are hidden once they end. The page ignores
 *               interim seasons for the "종료 · 참고용" rule, the timetable, the "시즌 N 솔로 일정이
 *               끝났습니다" line and special placement, and it may overlap or follow a regular season.
 *   series      Array of series (ids unique within the season).
 *
 * Series
 *   id          One of americas, proto, gt3, gmr, weekly, team (these drive the filter buttons;
 *               a new id still renders but has no filter button unless filter is set).
 *   filter      Optional: one of the ids above. The series is switched by that filter button instead
 *               of its own id, e.g. id 'launch' with filter 'weekly' follows the "주간 레이스" button.
 *               The id stays the unique key (slots, recommend.series).
 *   kind        'solo' or 'team'.
 *   name        Full name (Latin font), short: name used in the timetable.
 *   len         Race length in minutes. lead: minutes from session start to race start
 *               (practice/quali), used for the estimated end time.
 *   classes     Car classes, any of hy, gt3, p2, wp2, p3, gmr.
 *   req         Requirements line (SR, licence, subscription).
 *   rule        Optional recurring weekly slots: { UTC weekday 'SUN'..'SAT': [UTC hours 0..23] }.
 *               Hours are UTC, not KST. A series appears in the timetable only if it has a rule.
 *   oneOff      Optional array of extra one-off start instants (ISO 8601 with offset). Combined with
 *               rule when both are present. A series needs rule and/or oneOff.
 *   tracks      { weekNumber: 'track text' }. A slot is shown only in weeks that have a track entry.
 *   note        Optional extra line under the series in each week.
 *   tableNote   Optional short suffix in the timetable row, e.g. '7~8주차'.
 *   weather     Optional in-game weather forecast: { weekNumber: entry }, same key style as tracks.
 *               The week must be 1..weekCount and must also have a tracks entry.
 *               Rule: same series + same week = ONE entry. Every time slot of that series in that week
 *               has the same weather (user-confirmed); weather changes from week to week, so never copy
 *               an entry to another week and never guess. Use the game's EVENT OVERVIEW (Steam F12)
 *               or a user-saved RaceControl EVENT DETAILS screenshot. Keep entries of past weeks.
 *               Weeks without an entry show '날씨 미확인' on the page.
 *     entry     { observed: 'YYYY-MM-DD'  date the screenshot was taken (KST; not in the future),
 *                 source:   short Korean text, e.g. '게임 이벤트 화면 스크린샷',
 *                 practice: session (optional, omit if the screen lacks it),
 *                 qualifying: session (optional, omit if the screen lacks it),
 *                 race:     session (required),
 *                 note:     optional Korean sentence, e.g. observed track behaviour or
 *                           '아이콘 판독 불확실' }
 *     session   { minutes:  session length shown on the screen as a positive integer ('120M' -> 120),
 *                 icons:    exactly 5 icon names, copied left to right = start to end of the session
 *                           (each icon covers minutes/5 of the session),
 *                 realRoad: optional Real Road (RR) text exactly as shown, e.g. 'Saturated', 'Progressing',
 *                           'Green', 'Low', 'Medium', 'High' (1..24 characters) }
 *     icons     sun = 맑음, partly = 구름 조금, cloudy = 흐림, overcast = 짙은 흐림,
 *               lightrain = 약한 비, rain = 비, heavyrain = 강한 비, storm = 뇌우.
 *               No other names are accepted. The page derives the wet part of the race from these.
 *     example   weather: { 5: { observed: '2026-11-08', source: '게임 이벤트 화면 스크린샷',
 *                 practice: { minutes: 3, icons: ['sun','sun','partly','partly','partly'], realRoad: 'Saturated' },
 *                 race: { minutes: 120, icons: ['partly','partly','lightrain','cloudy','partly'], realRoad: 'Progressing' } } }
 *
 * Special
 *   title       Event name. start/end: 'YYYY-MM-DD' calendar dates (start <= end).
 *   classes     Car classes (same set as above).
 *   note        Optional line under the date window.
 *   badge       Optional status chip text. Omitted -> '슬롯 미공개'; '' -> no chip.
 *   times       Optional start times shown on the special card. Display only: they never feed the
 *               next-slot strip, recommend or the timetable.
 *               official: true  -> official announcement (e.g. LMU Discord): solid chips like normal
 *                                  slots and a neutral '공식 · <source> 기준' badge.
 *               official absent/false -> UNOFFICIAL third-party times: dashed yellow chips and a
 *                                  '비공식 · <source> 기준' badge.
 *               { source:   short source name, e.g. 'lmu.tools' or 'LMU 공식 Discord' (1..40 characters),
 *                 checked:  ISO 8601 with offset, when the source was read (must not be in the future),
 *                 starts:   non-empty array of ISO 8601 start instants with offset, unique, sorted
 *                           ascending; each UTC date must be within start - 1 day .. end + 1 day,
 *                 official: optional boolean (default false), true only for official announcements,
 *                 len:      optional race length in minutes (1..1440) for the estimated end time,
 *                 lead:     optional minutes from session start to race start (0..240; team races 22),
 *                           added to len for the end time. starts are session starts. }
 *               Never copy these times into series rule/oneOff. Keep starts that are already in
 *               the past even if the source drops them. Remove an unofficial entry when the source
 *               shows no upcoming times and none were recorded, and when the special is cleaned up.
 *               When official sources announce the times, replace it with official: true.
 *               example  times: { source: 'lmu.tools', checked: '2026-11-20T11:30:00+09:00',
 *                          starts: ['2026-11-20T07:00:00Z'], len: 360, lead: 22 }
 *               example  times: { source: 'LMU 공식 Discord', official: true,
 *                          checked: '2026-11-20T12:25:00+09:00', starts: [...], len: 360, lead: 22 }
 *   A special is placed in the shown week containing (start 12:00 UTC); otherwise it goes to a
 *   trailing "<month> · 스페셜 이벤트" section after the last week.
 *
 * text
 *   planLede      Paragraphs under "주차별 계획" (items 2 and 4 explain the page UI; keep them).
 *   timetableLine Sentence under the timetable.
 *   teamGuide     Paragraphs under "팀 주행 안내".
 *   checks        Bullets under "확인이 필요한 부분".
 *   afterSpecials Line at the end of the trailing specials section ('' for none).
 */
window.LMU_DATA = {
  checkedAt: '2026-12-27T18:00:04+09:00',
  changeNote: '',
  recommend: null,

  seasons: [
    {
      id: 's14',
      name: '시즌 14',
      week1Start: '2026-12-15T14:00:00Z',
      weekCount: 8,
      shownWeeks: [1, 2, 3, 4, 5, 6, 7, 8],
      series: [
        {
          id: 'h24', filter: 'americas', kind: 'solo', name: '2.4h Series', short: '2.4h', len: 144, lead: 17,
          classes: ['hy', 'wp2', 'gt3'], req: 'SR Gold 2 · 오픈 셋업 · 타이어 10개',
          rule: { FRI: [15, 17, 19, 21], SAT: [1, 4, 6, 9, 11], SUN: [15, 17, 19, 21], MON: [1, 4, 6, 9, 11] },
          tracks: { 1: '바레인', 2: '바르셀로나', 3: '왓킨스 글렌', 4: '카타르', 5: '르망', 6: '인디애나폴리스', 7: '이몰라', 8: '실버스톤' },
          weather: {
            2: {
              observed: '2026-12-27', source: 'RaceControl 이벤트 상세',
              practice: { minutes: 3, icons: ['cloudy', 'overcast', 'overcast', 'overcast', 'overcast'], realRoad: 'Heavy' },
              qualifying: { minutes: 12, icons: ['overcast', 'overcast', 'cloudy', 'overcast', 'overcast'], realRoad: 'Progressing' },
              race: { minutes: 144, icons: ['overcast', 'cloudy', 'partly', 'cloudy', 'partly'], realRoad: 'Progressing' }
            }
          },
          note: '연습 3분·비공개 예선 12분입니다. lead 17분은 추정입니다. 필터는 Americas 버튼을 따릅니다.'
        },
        {
          id: 'elms', filter: 'proto', kind: 'solo', name: 'ELMS Sprint Trophy', short: 'ELMS', len: 90, lead: 17,
          classes: ['p2', 'p3', 'gt3'], req: 'SR Silver 2 · 오픈 셋업 · 타이어 10개',
          rule: { MON: [15, 17, 19, 21], TUE: [1, 4, 6, 9, 11], WED: [15, 17, 19, 21], THU: [1, 4, 6, 9, 11] },
          tracks: { 1: '인디애나폴리스', 2: '데이토나', 3: '왓킨스 글렌', 4: '폴 리카르', 5: '스파 (Endurance)', 6: '후지', 7: '로드 애틀랜타', 8: '롱비치' },
          weather: {
            2: {
              observed: '2026-12-27', source: 'RaceControl 이벤트 상세',
              practice: { minutes: 3, icons: ['partly', 'partly', 'partly', 'partly', 'partly'], realRoad: 'Saturated' },
              qualifying: { minutes: 12, icons: ['partly', 'partly', 'sun', 'partly', 'sun'], realRoad: 'Progressing' },
              race: { minutes: 90, icons: ['sun', 'sun', 'partly', 'partly', 'cloudy'], realRoad: 'Progressing' }
            }
          },
          note: '연습 3분·비공개 예선 12분입니다. lead 17분은 추정입니다. 필터는 Prototype 버튼을 따릅니다.'
        },
        {
          id: 'weekly', kind: 'solo', name: 'WEC Weekly', short: 'WEC Weekly', len: 90, lead: 15,
          classes: ['hy'], req: 'SR S2 · 38대 스플릿 · 오픈 셋업 · 타이어 10개 · 슬롯 출처 공식 Discord',
          oneOff: ['2026-12-23T01:00:00Z', '2026-12-23T03:00:00Z', '2026-12-23T05:00:00Z',
                   '2026-12-23T07:00:00Z', '2026-12-23T09:00:00Z', '2026-12-23T11:00:00Z',
                   '2026-12-23T13:00:00Z', '2026-12-23T15:00:00Z', '2026-12-23T17:00:00Z',
                   '2026-12-23T19:00:00Z', '2026-12-23T21:00:00Z', '2026-12-23T23:00:00Z',
                   '2026-12-25T01:00:00Z', '2026-12-25T03:00:00Z', '2026-12-25T05:00:00Z',
                   '2026-12-25T07:00:00Z', '2026-12-25T09:00:00Z', '2026-12-25T11:00:00Z',
                   '2026-12-25T13:00:00Z', '2026-12-25T15:00:00Z', '2026-12-25T17:00:00Z',
                   '2026-12-25T19:00:00Z', '2026-12-25T21:00:00Z', '2026-12-25T23:00:00Z',
                   '2026-12-27T01:00:00Z', '2026-12-27T03:00:00Z', '2026-12-27T05:00:00Z',
                   '2026-12-27T07:00:00Z', '2026-12-27T09:00:00Z', '2026-12-27T11:00:00Z',
                   '2026-12-27T13:00:00Z', '2026-12-27T15:00:00Z', '2026-12-27T17:00:00Z',
                   '2026-12-27T19:00:00Z', '2026-12-27T21:00:00Z', '2026-12-27T23:00:00Z'],
          tracks: { 2: '몬차 (CG)' },
          weather: {
            2: {
              observed: '2026-12-27', source: 'RaceControl 이벤트 상세',
              practice: { minutes: 5, icons: ['partly', 'partly', 'partly', 'partly', 'partly'], realRoad: 'Saturated' },
              qualifying: { minutes: 10, icons: ['partly', 'partly', 'partly', 'partly', 'partly'], realRoad: 'Progressing' },
              race: { minutes: 90, icons: ['partly', 'partly', 'partly', 'sun', 'partly'], realRoad: 'Progressing' }
            }
          },
          note: '공식 Discord 공지(2026-12-17) 기준 수·금·일 01시 UTC부터 2시간 간격입니다. Garage 56 NASCAR도 함께 달립니다. lead 15분은 추정입니다. 게임 안 일정이 우선입니다.'
        },
        {
          id: 'nymm', filter: 'weekly', kind: 'solo', name: 'New Years Multiclass Madness', short: 'New Years Multiclass', len: 90, lead: 15,
          classes: ['hy', 'wp2', 'p2', 'p3', 'gt3'], req: 'SR S2 · 62대 스플릿 · 오픈 셋업 · 타이어 10개 · 슬롯 출처 공식 Discord',
          oneOff: ['2027-01-01T01:00:00Z', '2027-01-01T04:00:00Z', '2027-01-01T07:00:00Z',
                   '2027-01-01T10:00:00Z', '2027-01-01T13:00:00Z', '2027-01-01T16:00:00Z',
                   '2027-01-01T19:00:00Z', '2027-01-01T22:00:00Z',
                   '2027-01-04T01:00:00Z', '2027-01-04T04:00:00Z', '2027-01-04T07:00:00Z',
                   '2027-01-04T10:00:00Z', '2027-01-04T13:00:00Z', '2027-01-04T16:00:00Z',
                   '2027-01-04T19:00:00Z', '2027-01-04T22:00:00Z'],
          tracks: { 3: '르망 (Mulsanne)' },
          note: '공식 Discord 공지(2026-12-19) 기준 금·월 01시 UTC부터 3시간 간격입니다. 공지에는 클래스가 "All Classes"로만 나와, 표시한 클래스는 이 페이지에 있는 것 중에서 옮긴 것입니다. lead 15분은 추정입니다. 게임 안 일정이 우선입니다.'
        },
        {
          id: 'team', kind: 'team', name: 'Team Championship: ELMS US Tour', short: '팀 챔피언십 6시간', len: 360, lead: 22,
          classes: ['p2', 'p3', 'gt3'],
          req: '라인업 Bronze 2 SR · 드라이버별 B2 이상 · Rookie/Warning 배지 불가 · 타이어 16개',
          tableNote: '6·8주차',
          rule: { SAT: [1, 12, 18] },
          tracks: { 6: '6시간 왓킨스 글렌', 8: '6시간 인디애나폴리스' }
        },
        {
          id: 'team4', filter: 'team', kind: 'team', name: 'Team Championship: ELMS US Tour', short: '팀 챔피언십 4시간', len: 240, lead: 22,
          classes: ['p2', 'p3', 'gt3'],
          req: '라인업 Bronze 2 SR · 드라이버별 B2 이상 · Rookie/Warning 배지 불가 · 타이어 10개',
          tableNote: '2주차',
          rule: { SAT: [1, 12, 18] },
          tracks: { 2: '4시간 로드 애틀랜타' },
          weather: {
            2: {
              observed: '2026-12-27', source: 'RaceControl 이벤트 상세',
              practice: { minutes: 5, icons: ['cloudy', 'cloudy', 'cloudy', 'cloudy', 'cloudy'], realRoad: 'Medium' },
              qualifying: { minutes: 15, icons: ['cloudy', 'cloudy', 'cloudy', 'cloudy', 'cloudy'], realRoad: 'Progressing' },
              race: { minutes: 240, icons: ['cloudy', 'cloudy', 'partly', 'partly', 'partly'], realRoad: 'Progressing' }
            }
          }
        },
        {
          id: 'team8', filter: 'team', kind: 'team', name: 'Team Championship: ELMS US Tour', short: '팀 챔피언십 8시간', len: 480, lead: 22,
          classes: ['p2', 'p3', 'gt3'],
          req: '라인업 Bronze 2 SR · 드라이버별 B2 이상 · Rookie/Warning 배지 불가 · 타이어 20개',
          tableNote: '4주차',
          rule: { SAT: [1, 12, 18] },
          tracks: { 4: '8시간 데이토나' }
        }
      ]
    }
  ],

  specials: [
    { title: '6시간 왓킨스 글렌', start: '2026-12-18', end: '2026-12-20', classes: ['hy', 'wp2', 'gt3'],
      note: '공식 Discord 공지(2026-12-12, 12/15 주) 기준 금·토·일 03·09·13·17·22시 UTC · Player SR B2, 라인업 제한 없음, 일부 배지 불가(화면에서 배지 이름이 보이지 않음) · 54대 스플릿 · 타이어 20개 · 게임 안 레이스 출발 12:10, 26~29°C, 대체로 맑음',
      badge: '',
      times: { source: 'LMU 공식 Discord', official: true, checked: '2026-12-26T18:00:09+09:00',
               starts: ['2026-12-18T03:00:00Z', '2026-12-18T09:00:00Z', '2026-12-18T13:00:00Z',
                        '2026-12-18T17:00:00Z', '2026-12-18T22:00:00Z', '2026-12-19T03:00:00Z',
                        '2026-12-19T09:00:00Z', '2026-12-19T13:00:00Z', '2026-12-19T17:00:00Z',
                        '2026-12-19T22:00:00Z', '2026-12-20T03:00:00Z', '2026-12-20T09:00:00Z',
                        '2026-12-20T13:00:00Z', '2026-12-20T17:00:00Z', '2026-12-20T22:00:00Z'],
               len: 360, lead: 22 } },
    { title: '8시간 인디애나폴리스 (8 Hours at the Brickyard)', start: '2027-01-02', end: '2027-01-03', classes: ['hy', 'wp2', 'gt3'],
      note: '공식 Discord 공지(2026-12-19, 12/29 주) 기준 토·일 01·12·18시 UTC · Player SR B2, 라인업 제한 없음, 일부 배지 불가(화면에서 배지 이름이 보이지 않음) · 62대 스플릿 · 타이어 26개 · 게임 안 레이스 출발 12:30, 18~23°C, 맑다가 끝으로 갈수록 흐려짐',
      badge: '',
      times: { source: 'LMU 공식 Discord', official: true, checked: '2026-12-26T18:00:09+09:00',
               starts: ['2027-01-02T01:00:00Z', '2027-01-02T12:00:00Z', '2027-01-02T18:00:00Z',
                        '2027-01-03T01:00:00Z', '2027-01-03T12:00:00Z', '2027-01-03T18:00:00Z'],
               len: 480, lead: 22 } }
  ],

  text: {
    planLede: [
      '기본 추천 슬롯은 지금 비어 있습니다. 기존 추천이던 Americas 일요일 20:00은 시즌 13 시리즈라 시즌 14에는 없습니다.',
      '칩의 ~시각은 추정 종료이고, +1은 다음 날입니다. 굵은 테두리는 다음 솔로 출발입니다.',
      '시즌 14 챔피언십은 80분 이상인 2.4h Series(144분), ELMS Sprint Trophy(90분), 팀 챔피언십 ELMS US Tour만 넣었습니다. Golden Hour GTs와 ZL1 Super 60은 60분이라 뺐습니다. WEC Weekly(90분)와 New Years Multiclass Madness(90분)는 챔피언십과 별개인 주간 레이스라 공식 Discord 공지에 나온 주차에만 보입니다. 2.4h Series는 Americas 버튼, ELMS Sprint Trophy는 Prototype 버튼으로 켜고 끕니다.',
      'LMGT3를 켜 두면 Americas처럼 LMGT3가 함께 달리는 레이스는 그 시리즈를 꺼도 계속 보입니다.'
    ],
    timetableLine: '시즌 14 챔피언십의 저녁 솔로 슬롯(18:00·20:00)은 2.4h Series가 토·월요일, ELMS Sprint Trophy가 화·목요일에 열리고, 일요일 저녁에는 챔피언십 솔로 슬롯이 없습니다. 2주차에는 WEC Weekly가 12/23(수)·25(금)·27(일) 18:00·20:00에도 열리고, 3주차에는 New Years Multiclass Madness가 1/1(금)과 1/4(월) 19:00·22:00에도 열립니다. 팀 챔피언십은 2·4·6·8주차 토요일 10:00·21:00, 일요일 03:00에 출발합니다.',
    teamGuide: [
      'Special Event는 2025년 11월 공지 기준 최소 2명, 최대 6명(엔지니어 포함)이고 솔로 참가가 불가합니다.',
      '2026년 규칙은 게임 안 RaceControl 대시보드에서 확인해야 합니다.'
    ],
    checks: [
      '12/18~20 6시간 왓킨스 글렌 시각은 LMU 공식 Discord #online-status-schedule의 12/15 주 공지(2026-12-12 02:39 한국 시각, 12/16 19:56 수정본)를 옮겼습니다. 공식 스페셜 이벤트 캘린더에는 아직 시각이 없습니다. 게임 안 일정이 우선입니다.',
      '시즌 14는 공식 포럼의 운영진 공지(Dan W, 2026-12-09) 기준입니다. 12/15 14:00 UTC(23:00 KST)에 시작했고 2027-02-09에 끝나며, 주차 전환은 이 시작 시각으로 계산했습니다. 공식 온라인 챔피언십 안내는 화요일 12:00 UTC 전환이지만, 넣은 시리즈에는 화요일 12:00~14:00 UTC 슬롯이 없어 주차 구분에 영향이 없습니다. 솔로 시리즈는 연휴 때문에 드롭 라운드가 2개입니다. 공식 Discord(2026-12-10 공지)에도 시즌 14 안내가 올라왔고, 시리즈 등록은 12/11 21:00 한국 시각에 열렸습니다. lemansultimate.com 뉴스(2026-12-15)도 시즌 기간이 같고, 세부 시각과 서킷은 이 포럼 글로 안내합니다.',
      '시즌 14 공식 뉴스(2026-12-15) 기준으로 온라인 챔피언십은 RaceControl Pro 또는 Pro+ 구독자만 참가할 수 있습니다. 시즌 내내 탈 차량 한 대를 골라야 하고, 주차(라운드)마다 최대 3번 달릴 수 있습니다. 차량 선택과 횟수 규칙이 팀 챔피언십에도 같은지는 뉴스에 따로 나오지 않습니다.',
      '기본 추천이던 Americas 일요일 20:00은 시즌 13 시리즈라, 시즌 13을 정리하면서 추천을 비웠습니다. 시즌 14 저녁 슬롯은 2.4h Series 토·월 18:00·20:00, ELMS Sprint Trophy 화·목 18:00·20:00입니다. 새 추천 슬롯을 정하려면 알려 주세요.',
      'WEC Weekly 몬차(12/23·25·27 UTC)는 LMU 공식 Discord #online-status-schedule의 12/22 주 공지(2026-12-17 20:40 한국 시각)를 옮겼습니다. 이 레이스의 Garage 56 NASCAR 클래스는 이 페이지의 차량 클래스에 없어 Hypercar만 표시했습니다. 같은 공지의 NASCAR NO LIMITS는 25분이라 뺐습니다.',
      'New Years Multiclass Madness(1/1·1/4 UTC)와 8시간 인디애나폴리스(1/2~3 UTC)는 LMU 공식 Discord #online-status-schedule의 12/29 주 공지(2026-12-19 02:14 한국 시각, 02:18 수정본)를 옮겼습니다. 공지에는 요일만 나와 날짜는 12/29 주 기준으로 계산했습니다. New Years Multiclass Madness의 클래스는 "All Classes"로만 나와, LMP2가 WEC·ELMS 중 어느 사양인지와 이 페이지에 없는 LMGTE·Garage 56 NASCAR 참가 여부는 게임에서 확인해야 합니다. 8시간 인디애나폴리스는 공식 스페셜 이벤트 캘린더(2026-10-15 판)에 없습니다.',
      '서드파티 lmu.tools는 12/27 18:00 한국 시각 기준으로 시즌 14 챔피언십을 표시하지 않아, 시즌 14 시각을 교차 확인하지 못했습니다. 게임 안 일정이 우선입니다.',
      '종료 시각은 추정치입니다. 세션 시작에 시즌 14 2.4h Series·ELMS Sprint Trophy는 17분, WEC Weekly·New Years Multiclass Madness는 15분, 팀 챔피언십은 22분을 더하고 레이스 길이를 합했습니다. 시즌 14 팀 챔피언십은 4시간(2주차)·8시간(4주차)·6시간(6·8주차)으로 길이가 달라 행을 나눴습니다.',
      '공식 Discord 공지(2026-12-09 18:50 한국 시각): 사전 등록(pre-registration) 서버는 시작 전에 https://www.racecontrol.gg/hosted 에서 등록해야 합니다. 등록하지 않으면 차량 없이("no vehicle") 접속돼 달릴 수 없으니 미리 등록해 두세요.'
    ],
    afterSpecials: '시즌 14는 공식 포럼 공지(2026-12-09) 기준 12/15(화) 23:00 KST에 시작했습니다.'
  },

  sources: [
    { label: '스페셜 이벤트 캘린더 2026 Q3·Q4', url: 'https://lemansultimate.com/special-events-calendar-q3-4-2026/' },
    { label: '드라이버 스왑과 팀 레이스 안내', url: 'https://lemansultimate.com/driver-swap-and-team-races-everything-you-need-to-know/' },
    { label: '온라인 챔피언십 안내', url: 'https://lemansultimate.com/online-championships/' },
    { label: '시즌 14 온라인 챔피언십 포럼 공지(운영진, 2026-12-09)', url: 'https://community.lemansultimate.com/index.php?threads/le-mans-ultimate-online-championships-season-14.19788/' },
    { label: '시즌 14 온라인 챔피언십 개막 뉴스(2026-12-15)', url: 'https://lemansultimate.com/season-14-online-championships-are-live/' },
    { label: '공식 커뮤니티 포럼 · 온라인 게시판', url: 'https://community.lemansultimate.com/index.php?forums/online-discussion.8/' },
    { label: 'lmu.tools 일정(서드파티)', url: 'https://lmu.tools/schedule' },
    { label: 'LMU 공식 Discord #online-status-schedule (로그인 필요)', url: 'https://discord.com/channels/1197577617482727514/1201913778665705472' }
  ]
};
