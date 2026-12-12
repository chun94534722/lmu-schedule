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
 *               an entry to another week and never guess. Read it only from the game's Online
 *               Championship "EVENT OVERVIEW" screenshot (Steam F12). Keep entries of past weeks.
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
  checkedAt: '2026-12-12T18:00:06+09:00',
  changeNote: '12/18~20 6시간 왓킨스 글렌 출발 시각(금·토·일 03·09·13·17·22시 UTC)을 공식 Discord 공지대로 넣었습니다.',
  recommend: { series: 'americas', kstWeekday: 'SUN', kstTime: '20:00', label: '기본 추천' },

  seasons: [
    {
      id: 's13',
      name: '시즌 13',
      week1Start: '2026-10-06T06:00:00Z',
      weekCount: 8,
      shownWeeks: [5, 6, 7, 8],
      weekFlags: { 6: '11/14 팀 챔피언십과 8시간 바레인이 같은 주말입니다.' },
      series: [
        {
          id: 'americas', kind: 'solo', name: 'Americas Endurance Series', short: 'Americas', len: 120, lead: 17,
          classes: ['hy', 'gt3'], req: 'SR Platinum 1 · RaceControl Pro/Pro+',
          rule: { THU: [8, 11, 14, 16, 18, 20, 22], SUN: [8, 11, 14, 16, 18, 20, 22], FRI: [0, 3], MON: [0, 3] },
          tracks: { 5: '르망', 6: '데이토나', 7: '롱비치', 8: '로드 애틀랜타' },
          weather: {
            5: {
              observed: '2026-11-08',
              source: '게임 이벤트 화면 스크린샷',
              practice: { minutes: 3, icons: ['sun', 'sun', 'partly', 'partly', 'partly'], realRoad: 'Saturated' },
              qualifying: { minutes: 12, icons: ['partly', 'partly', 'partly', 'partly', 'partly'], realRoad: 'Progressing' },
              race: { minutes: 120, icons: ['partly', 'partly', 'lightrain', 'cloudy', 'partly'], realRoad: 'Progressing' },
              note: '같은 주 다른 레이스 화면 기준: 30분 12초에 DAMP, 38분 무렵 WET(젖음 40%, 강수 14.7%, 전원 웻), 71분 무렵 비 그치고 DAMP(젖음 12.5%)였습니다. 예보 칸(48~72분)보다 비가 약 18분 일찍 왔습니다.'
            }
          }
        },
        {
          id: 'proto', kind: 'solo', name: 'Prototype Challenge', short: 'Prototype', len: 100, lead: 17,
          classes: ['p2', 'p3'], req: 'SR Gold 1 · RaceControl Pro/Pro+',
          rule: { WED: [8, 11, 14, 16, 18, 20, 22], MON: [8, 11, 14, 16, 18, 20, 22], THU: [0, 3], TUE: [0, 3] },
          tracks: { 5: '포르티망', 6: '로드 애틀랜타', 7: '이몰라', 8: '실버스톤' }
        },
        {
          id: 'gt3', kind: 'solo', name: 'LMGT3 Sprint Trophy', short: 'LMGT3', len: 80, lead: 17,
          classes: ['gt3'], req: 'SR Silver 1 · RaceControl Pro/Pro+',
          rule: {
            TUE: [8, 11, 14, 16, 18, 20, 22], FRI: [8, 11, 14, 16, 18, 20, 22], SUN: [8, 11, 14, 16, 18, 20, 22],
            WED: [0, 3], SAT: [0, 3], MON: [0, 3]
          },
          tracks: { 5: '스파 (Endurance)', 6: '롱비치', 7: '로드 애틀랜타', 8: '데이토나' }
        },
        {
          id: 'gmr', kind: 'solo', name: 'GMR Esports Series Qualifiers', short: 'GMR', len: 85, lead: 15,
          classes: ['gmr'], req: 'SR Bronze 3 · 누구나 무료', tableNote: '7~8주차',
          rule: { WED: [3, 8, 11, 14, 18, 20], SAT: [3, 8, 11, 14, 18, 20] },
          tracks: { 7: '스파-프랑코샹', 8: '르망' }
        },
        {
          id: 'team', kind: 'team', name: 'Team Championship: WEC', short: '팀 챔피언십', len: 360, lead: 22,
          classes: ['hy', 'gt3'],
          req: '라인업 Bronze 3 SR · 드라이버별 B2 이상 · Rookie/Warning 배지 불가 · RaceControl Pro/Pro+',
          tableNote: '6·8주차',
          rule: { SAT: [3, 12, 19] },
          tracks: { 6: '6시간 폴 리카르', 8: '6시간 데이토나' }
        }
      ]
    },
    {
      id: 'off13',
      name: '시즌 사이 주간 레이스',
      interim: true,
      week1Start: '2026-12-01T06:00:00Z',
      weekCount: 2,
      shownWeeks: [1, 2],
      series: [
        {
          id: 'weekly', kind: 'solo', name: 'WEC Weekly', short: 'WEC Weekly', len: 90, lead: 15,
          classes: ['hy', 'gt3'], req: 'SR S3 · 38대 스플릿 · 오픈 셋업',
          oneOff: ['2026-12-07T01:00:00Z', '2026-12-07T03:00:00Z', '2026-12-07T05:00:00Z',
                   '2026-12-07T07:00:00Z', '2026-12-07T09:00:00Z', '2026-12-07T11:00:00Z',
                   '2026-12-07T13:00:00Z', '2026-12-07T15:00:00Z', '2026-12-07T17:00:00Z',
                   '2026-12-07T19:00:00Z', '2026-12-07T21:00:00Z', '2026-12-07T23:00:00Z'],
          tracks: { 1: '라구나 세카' },
          note: '공식 Discord 공지(2026-11-28) 기준 수·목·월 01시 UTC부터 2시간 간격입니다. 게임 안 일정이 우선입니다.'
        },
        {
          id: 'launch', filter: 'weekly', kind: 'solo', name: 'US Track Pack 3 Launch Party', short: 'Launch Party',
          len: 100, lead: 15,
          classes: ['hy', 'wp2', 'gt3'], req: 'SR S2 · 62대 스플릿 · 오픈 셋업',
          oneOff: ['2026-12-08T07:00:00Z', '2026-12-08T10:00:00Z', '2026-12-08T13:00:00Z',
                   '2026-12-08T16:00:00Z', '2026-12-08T19:00:00Z', '2026-12-08T22:00:00Z',
                   '2026-12-11T01:00:00Z', '2026-12-11T04:00:00Z', '2026-12-11T07:00:00Z',
                   '2026-12-11T10:00:00Z', '2026-12-11T13:00:00Z', '2026-12-11T16:00:00Z',
                   '2026-12-11T19:00:00Z', '2026-12-11T22:00:00Z'],
          tracks: { 2: '인디애나폴리스' },
          note: '공식 Discord 공지(2026-12-04) 기준 화·금 01시 UTC부터 3시간 간격입니다. 화요일 01·04시 UTC는 주차 전환 전이라 넣지 않았습니다. lead 15분은 추정입니다. 게임 안 일정이 우선입니다.'
        },
        {
          id: 'wg24h', filter: 'weekly', kind: 'solo', name: '2.4h Watkins Glen', short: '2.4h 왓킨스 글렌',
          len: 144, lead: 15,
          classes: ['hy', 'wp2', 'gt3'], req: 'SR S2 · 54대 스플릿 · 오픈 셋업',
          oneOff: ['2026-12-10T01:00:00Z', '2026-12-10T04:00:00Z', '2026-12-10T07:00:00Z',
                   '2026-12-10T10:00:00Z', '2026-12-10T13:00:00Z', '2026-12-10T16:00:00Z',
                   '2026-12-10T19:00:00Z', '2026-12-10T22:00:00Z',
                   '2026-12-13T01:00:00Z', '2026-12-13T04:00:00Z', '2026-12-13T07:00:00Z',
                   '2026-12-13T10:00:00Z', '2026-12-13T13:00:00Z', '2026-12-13T16:00:00Z',
                   '2026-12-13T19:00:00Z', '2026-12-13T22:00:00Z'],
          tracks: { 2: '왓킨스 글렌' },
          note: '공식 Discord 공지(2026-12-04) 기준 목·일 01시 UTC부터 3시간 간격입니다. lead 15분은 추정입니다. 게임 안 일정이 우선입니다.'
        },
        {
          id: 'lm24h', filter: 'weekly', kind: 'solo', name: '2.4h Le Mans', short: '2.4h 르망',
          len: 144, lead: 15,
          classes: ['hy', 'wp2'], req: 'SR S2 · 62대 스플릿 · 오픈 셋업 · 10배 시간 가속',
          oneOff: ['2026-12-14T01:00:00Z', '2026-12-14T04:00:00Z', '2026-12-14T07:00:00Z',
                   '2026-12-14T10:00:00Z', '2026-12-14T13:00:00Z', '2026-12-14T16:00:00Z',
                   '2026-12-14T19:00:00Z', '2026-12-14T22:00:00Z'],
          tracks: { 2: '르망' },
          note: '공식 Discord 공지(2026-12-04, 12/8 수정본) 기준 월 01시 UTC부터 3시간 간격입니다. Garage 56 NASCAR도 함께 달립니다. lead 15분은 추정입니다. 게임 안 일정이 우선입니다.'
        }
      ]
    },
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
          note: '연습 3분·비공개 예선 12분입니다. lead 17분은 추정입니다. 필터는 Americas 버튼을 따릅니다.'
        },
        {
          id: 'elms', filter: 'proto', kind: 'solo', name: 'ELMS Sprint Trophy', short: 'ELMS', len: 90, lead: 17,
          classes: ['p2', 'p3', 'gt3'], req: 'SR Silver 2 · 오픈 셋업 · 타이어 10개',
          rule: { MON: [15, 17, 19, 21], TUE: [1, 4, 6, 9, 11], WED: [15, 17, 19, 21], THU: [1, 4, 6, 9, 11] },
          tracks: { 1: '인디애나폴리스', 2: '데이토나', 3: '왓킨스 글렌', 4: '폴 리카르', 5: '스파 (Endurance)', 6: '후지', 7: '로드 애틀랜타', 8: '롱비치' },
          note: '연습 3분·비공개 예선 12분입니다. lead 17분은 추정입니다. 필터는 Prototype 버튼을 따릅니다.'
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
          tracks: { 2: '4시간 로드 애틀랜타' }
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
    { title: '6시간 실버스톤', start: '2026-12-04', end: '2026-12-06', classes: ['hy', 'gt3'],
      note: '공식 Discord 공지(2026-11-28) 기준 금·토·일 02·07·12·17·22시 UTC · Player SR B2, 라인업 제한 없음, Rookie·Dangerous 배지 불가 · 38대 스플릿',
      badge: '',
      times: { source: 'LMU 공식 Discord', official: true, checked: '2026-12-05T19:10:00+09:00',
               starts: ['2026-12-04T02:00:00Z', '2026-12-04T07:00:00Z', '2026-12-04T12:00:00Z',
                        '2026-12-04T17:00:00Z', '2026-12-04T22:00:00Z', '2026-12-05T02:00:00Z',
                        '2026-12-05T07:00:00Z', '2026-12-05T12:00:00Z', '2026-12-05T17:00:00Z',
                        '2026-12-05T22:00:00Z', '2026-12-06T02:00:00Z', '2026-12-06T07:00:00Z',
                        '2026-12-06T12:00:00Z', '2026-12-06T17:00:00Z', '2026-12-06T22:00:00Z'],
               len: 360, lead: 22 } },
    { title: '6시간 왓킨스 글렌', start: '2026-12-18', end: '2026-12-20', classes: ['hy', 'wp2', 'gt3'],
      note: '공식 Discord 공지(2026-12-12, 12/15 주) 기준 금·토·일 03·09·13·17·22시 UTC · Player SR B2, 라인업 제한 없음, 일부 배지 불가(화면에서 배지 이름이 보이지 않음) · 54대 스플릿 · 타이어 20개 · 게임 안 레이스 출발 12:10, 26~29°C, 대체로 맑음',
      badge: '',
      times: { source: 'LMU 공식 Discord', official: true, checked: '2026-12-12T18:00:06+09:00',
               starts: ['2026-12-18T03:00:00Z', '2026-12-18T09:00:00Z', '2026-12-18T13:00:00Z',
                        '2026-12-18T17:00:00Z', '2026-12-18T22:00:00Z', '2026-12-19T03:00:00Z',
                        '2026-12-19T09:00:00Z', '2026-12-19T13:00:00Z', '2026-12-19T17:00:00Z',
                        '2026-12-19T22:00:00Z', '2026-12-20T03:00:00Z', '2026-12-20T09:00:00Z',
                        '2026-12-20T13:00:00Z', '2026-12-20T17:00:00Z', '2026-12-20T22:00:00Z'],
               len: 360, lead: 22 } }
  ],

  text: {
    planLede: [
      '기본 추천은 Americas 일요일 20:00입니다. 11/1 일요일 20:00 세브링 120분 기록과 같은 슬롯입니다.',
      '칩의 ~시각은 추정 종료이고, +1은 다음 날입니다. 굵은 테두리는 다음 솔로 출발입니다.',
      '시즌 14는 80분 이상인 2.4h Series(144분), ELMS Sprint Trophy(90분), 팀 챔피언십 ELMS US Tour만 넣었습니다. Golden Hour GTs와 ZL1 Super 60은 60분이라 뺐습니다. 2.4h Series는 Americas 버튼, ELMS Sprint Trophy는 Prototype 버튼으로 켜고 끕니다.',
      'LMGT3를 켜 두면 Americas처럼 LMGT3가 함께 달리는 레이스는 그 시리즈를 꺼도 계속 보입니다.'
    ],
    timetableLine: '시즌 14의 저녁 솔로 슬롯(18:00·20:00)은 2.4h Series가 토·월요일, ELMS Sprint Trophy가 화·목요일에 열리고, 일요일 저녁에는 솔로 슬롯이 없습니다. 팀 챔피언십은 2·4·6·8주차 토요일 10:00·21:00, 일요일 03:00에 출발합니다.',
    teamGuide: [
      'Special Event는 2025년 11월 공지 기준 최소 2명, 최대 6명(엔지니어 포함)이고 솔로 참가가 불가합니다.',
      '2026년 규칙은 게임 안 RaceControl 대시보드에서 확인해야 합니다.'
    ],
    checks: [
      '6시간 실버스톤 시각은 LMU 공식 Discord #online-status-schedule 공지(2026-11-28)를, 12/18~20 6시간 왓킨스 글렌 시각은 같은 채널의 12/15 주 공지(2026-12-12 02:39 한국 시각, 02:48 수정본)를 옮겼습니다. 공식 스페셜 이벤트 캘린더에는 아직 시각이 없습니다. 게임 안 일정이 우선입니다.',
      '시즌 13 WEC Weekly 8주차 르망(뮬산) 90분은 서드파티 lmu.tools 표시를 옮긴 회차였고, 마지막 11/30 회차까지 7일이 지나 12/9에 시리즈째 지웠습니다. lmu.tools가 12/2~12/8에 표시한 라구나 세카 90분(하이퍼카·LMGT3)은 시즌 13이 12/1에 끝나 정규 시즌에는 넣지 않았고, 12/7 회차는 공식 Discord 공지 기준으로 시즌 사이 주간 레이스에 넣었습니다. 12/9~12/11에는 lmu.tools가 WEC Weekly를 표시하지 않았습니다. 게임 안 일정이 우선입니다.',
      '서드파티 lmu.tools는 11/30과 12/1에 Special Event 칸에 "4 Hours of Le Castellet" 폴 리카르(ELMS) 240분(하이퍼카·LMP2·LMGT3)을 시각 없이 "300분마다"로 표시했고(11/29에는 일 12·17·22시 UTC), 12/2에는 표시하지 않았습니다. 공식 스페셜 이벤트 캘린더(2026-10-15)와 뉴스에는 없어서 일정에 넣지 않았습니다.',
      '시즌 14는 공식 포럼의 운영진 공지(Dan W, 2026-12-09) 기준입니다. 12/15 14:00 UTC(23:00 KST)에 시작해 2027-02-09에 끝나고, 주차 전환은 이 시작 시각으로 계산했습니다. 공식 온라인 챔피언십 안내는 화요일 12:00 UTC 전환이지만, 넣은 시리즈에는 화요일 12:00~14:00 UTC 슬롯이 없어 주차 구분에 영향이 없습니다. 솔로 시리즈는 연휴 때문에 드롭 라운드가 2개입니다. 공식 Discord(2026-12-10 공지)에도 시즌 14 안내가 올라왔고, 시리즈 등록은 12/11 21:00 한국 시각에 열렸습니다. lemansultimate.com 뉴스와 lmu.tools에는 12/12 기준으로 아직 시즌 14가 없습니다.',
      '기본 추천(Americas 일요일 20:00)은 시즌 13 시리즈라 시즌 14에는 같은 슬롯이 없습니다. 시즌 14 저녁 슬롯은 2.4h Series 토·월 18:00·20:00, ELMS Sprint Trophy 화·목 18:00·20:00입니다. 추천 슬롯을 바꾸려면 알려 주세요.',
      '서드파티 lmu.tools는 12/9~12/12에 화면을 Special Events·Weekly Races·Daily Races로 바꿔, 시즌 13 시리즈(Americas, Prototype, LMGT3, GMR)와 팀 챔피언십을 표시하지 않았습니다. 12/18~20 이벤트는 12/12에도 6시간 왓킨스 글렌·시각 없음(하이퍼카·WEC LMP2·LMGT3)으로 표시합니다. 주간 레이스 네 가지(Launch Party, 2.4h 왓킨스 글렌, 2.4h 르망, NASCAR to Le Mans)는 공식 Discord 공지와 같은 요일·3시간 간격이지만, 2.4h 왓킨스 글렌 스플릿을 62대로 표시했습니다(공식 Discord는 54대). 공식 공지를 따랐고, 게임 안 일정이 우선입니다.',
      '종료 시각은 추정치입니다. 세션 시작에 Americas·Prototype·LMGT3와 시즌 14 2.4h Series·ELMS Sprint Trophy는 17분, GMR·WEC Weekly는 15분, 팀 챔피언십은 22분을 더하고 레이스 길이를 합했습니다. 시즌 14 팀 챔피언십은 4시간(2주차)·8시간(4주차)·6시간(6·8주차)으로 길이가 달라 행을 나눴습니다.',
      '시즌 사이 주간 레이스는 LMU 공식 Discord #online-status-schedule 주간 공지를 옮긴 것입니다. 12/8 주 공지(2026-12-04, 12/8 06:46 한국 시각 수정본)에서 가려졌던 항목이 공개되어, 주간 레이스는 US Track Pack 3 Launch Party, 2.4h 왓킨스 글렌, NASCAR to Le Mans, 2.4h 르망 네 가지입니다. NASCAR to Le Mans(르망, Garage 56 NASCAR 전용, 144분, 수·토 01시 UTC부터 3시간 간격)는 이 페이지의 차량 클래스에 NASCAR가 없어 넣지 못했습니다. 12/15 주 공지(2026-12-12)에는 Weekly Races (Solo) 항목이 없어, 12/15 이후 시즌 사이 주간 레이스는 넣지 않았습니다.',
      '공식 Discord 공지(2026-12-09 18:50 한국 시각): 사전 등록(pre-registration) 서버는 시작 전에 https://www.racecontrol.gg/hosted 에서 등록해야 합니다. 등록하지 않으면 차량 없이("no vehicle") 접속돼 달릴 수 없으니 미리 등록해 두세요.'
    ],
    afterSpecials: '시즌 14는 공식 포럼 공지(2026-12-09) 기준 12/15(화) 23:00 KST에 시작합니다.'
  },

  sources: [
    { label: '시즌 13 온라인 챔피언십 공지', url: 'https://lemansultimate.com/season-13-online-championships-are-live/' },
    { label: '스페셜 이벤트 캘린더 2026 Q3·Q4', url: 'https://lemansultimate.com/special-events-calendar-q3-4-2026/' },
    { label: '드라이버 스왑과 팀 레이스 안내', url: 'https://lemansultimate.com/driver-swap-and-team-races-everything-you-need-to-know/' },
    { label: '온라인 챔피언십 안내', url: 'https://lemansultimate.com/online-championships/' },
    { label: '시즌 13 온라인 챔피언십 포럼 공지(운영진, 2026-10-01)', url: 'https://community.lemansultimate.com/index.php?threads/le-mans-ultimate-online-championships-season-13.19175/' },
    { label: '시즌 14 온라인 챔피언십 포럼 공지(운영진, 2026-12-09)', url: 'https://community.lemansultimate.com/index.php?threads/le-mans-ultimate-online-championships-season-14.19788/' },
    { label: '공식 커뮤니티 포럼 · 온라인 게시판', url: 'https://community.lemansultimate.com/index.php?forums/online-discussion.8/' },
    { label: 'lmu.tools 일정(서드파티)', url: 'https://lmu.tools/schedule' },
    { label: 'LMU 공식 Discord #online-status-schedule (로그인 필요)', url: 'https://discord.com/channels/1197577617482727514/1201913778665705472' }
  ]
};
