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
  checkedAt: '2026-12-08T18:00:06+09:00',
  changeNote: '공식 Discord 수정 공지에서 공개된 2.4h 르망(12/14 월)을 시즌 사이 주간 레이스에 넣고 RaceControl 점검 문구를 보탰습니다.',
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
          id: 'weekly', kind: 'solo', name: 'WEC Weekly', short: 'WEC Weekly', len: 90, lead: 15,
          classes: ['hy', 'wp2', 'gt3'], req: '슬롯 출처 lmu.tools(서드파티)',
          oneOff: ['2026-11-30T11:00:00Z', '2026-11-30T13:00:00Z', '2026-11-30T15:00:00Z'],
          tracks: { 8: '르망 (뮬산)' },
          note: '서드파티 lmu.tools에는 LMP2로만 표시되어 WEC LMP2로 추정했습니다. 게임 안 일정이 우선입니다.'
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
    { title: '6시간 (서킷 미정)', start: '2026-12-18', end: '2026-12-20', classes: ['hy', 'wp2', 'gt3'],
      note: '공식 캘린더(2026-10-15) 기준 금~일 진행', badge: '슬롯 미공개' }
  ],

  text: {
    planLede: [
      '기본 추천은 Americas 일요일 20:00입니다. 11/1 일요일 20:00 세브링 120분 기록과 같은 슬롯입니다.',
      '칩의 ~시각은 추정 종료이고, +1은 다음 날입니다. 굵은 테두리는 다음 솔로 출발입니다.',
      'GMR은 5~6주차에 45분이라 85분인 7~8주차만 넣었습니다.',
      'LMGT3를 켜 두면 Americas처럼 LMGT3가 함께 달리는 레이스는 그 시리즈를 꺼도 계속 보입니다.'
    ],
    timetableLine: '토요일 저녁에 쓸 수 있는 솔로 슬롯은 7~8주차 GMR뿐이고, 일요일 저녁에는 LMGT3와 Americas가 함께 열립니다.',
    teamGuide: [
      'Special Event는 2025년 11월 공지 기준 최소 2명, 최대 6명(엔지니어 포함)이고 솔로 참가가 불가합니다.',
      '2026년 규칙은 게임 안 RaceControl 대시보드에서 확인해야 합니다.'
    ],
    checks: [
      '6시간 실버스톤 시각은 LMU 공식 Discord #online-status-schedule 공지(2026-11-28)를 옮겼습니다. 12/18~20 이벤트는 아직 공식 시각 공지 전이라, 서드파티 lmu.tools에 시각이 보이면 스페셜 카드에 비공식 배지와 함께 따로 표시합니다. 게임 안 일정이 우선입니다.',
      'RaceControl 점검 공지(공식 Discord, 2026-12-04): RaceControl.gg 웹사이트와 게임 안 호스팅 서버는 12/7 월 21:00부터 12/9 수 02:00(한국 시각)까지 쓸 수 없습니다. 12/7 21:02(한국 시각) 공지에 따르면 게임 안 RaceControl 서비스도 12/8 화 18:00(한국 시각)부터 점검으로 멈춥니다.',
      'WEC Weekly 8주차 르망(뮬산) 90분은 서드파티 lmu.tools의 11/30 표시(월 11/30 11·13·15시 UTC, 하이퍼카·LMP2·LMGT3)를 그대로 옮긴 회차입니다(그 전 11/26 회차와 11/30 01·03·05시 UTC 회차는 7일이 지나 지웠습니다). 12/1에는 시각 없이 "120분마다"로만 표시해 새 회차는 넣지 않았습니다. 12/2~12/7에는 라구나 세카 90분(하이퍼카·LMGT3)을 표시했습니다(12/2에는 수 11·13·15시, 12/3에는 목 11·13·15시, 12/4~12/6에는 월 12/7 01·03·05시, 12/7에는 월 12/7 11·13·15시 UTC), 12/8에는 라구나 세카를 시각 없이 "120분마다"로 표시했습니다. 시즌 13이 12/1에 끝나 정규 시즌에는 넣지 않았고, 12/7 라구나 세카 회차는 공식 Discord 공지 기준으로 시즌 사이 주간 레이스에 넣었습니다. 게임 안 일정이 우선입니다.',
      '서드파티 lmu.tools는 11/30과 12/1에 Special Event 칸에 "4 Hours of Le Castellet" 폴 리카르(ELMS) 240분(하이퍼카·LMP2·LMGT3)을 시각 없이 "300분마다"로 표시했고(11/29에는 일 12·17·22시 UTC), 12/2에는 표시하지 않았습니다. 공식 스페셜 이벤트 캘린더(2026-10-15)와 뉴스에는 없어서 일정에 넣지 않았습니다.',
      '주차 전환 시각은 시즌 13 시작 시각(06:00 UTC)으로 계산했습니다. 공식 온라인 챔피언십 안내는 화요일 12:00 UTC이므로 화요일 17:00·20:00 KST 슬롯의 서킷을 게임에서 확인해 주세요. 서드파티 lmu.tools는 11/24 09:00 UTC(화 18:00 KST)까지 7주차 서킷을 표시했고, 11/25 09:00 UTC부터 12/8 09:00 UTC까지 Americas 로드 애틀랜타, Prototype 실버스톤, LMGT3 데이토나, GMR 르망으로 8주차 서킷을 표시했습니다.',
      '서드파티 lmu.tools는 12/8에 12/18~20 이벤트(하이퍼카·WEC LMP2·LMGT3, 서킷 미정, 시각 없음)를 표시했지만 팀 챔피언십 슬롯은 표시하지 않았습니다. 12/8에는 연결 오류 배너가 떠 있어 표시가 오래됐을 수 있습니다. 12/8에도 GMR 8주차 르망을 45분, 시각 없이 "180분마다"로 표시했지만 공식 공지는 7~8주차 1시간 25분, 수·토 03·08·11·14·18·20시 UTC입니다. Americas, Prototype, LMGT3는 시각 없이 "120분마다"로 표시했습니다(공식은 Americas 목·일, Prototype 수·월, LMGT3 화·금·일의 08·11·14·16·18·20·22시 UTC와 다음 날 00·03시). 공식 공지를 따랐고, 게임 안 일정이 우선입니다.',
      '종료 시각은 추정치입니다. 세션 시작에 Americas·Prototype·LMGT3는 17분, GMR·WEC Weekly는 15분, 팀 챔피언십은 22분을 더하고 레이스 길이를 합했습니다.',
      '시즌 사이 주간 레이스는 LMU 공식 Discord #online-status-schedule 주간 공지를 옮긴 것입니다. 12/8 주 공지(2026-12-04, 12/8 06:46 한국 시각 수정본)에서 가려졌던 항목이 공개되어, 주간 레이스는 US Track Pack 3 Launch Party, 2.4h 왓킨스 글렌, NASCAR to Le Mans, 2.4h 르망 네 가지입니다. NASCAR to Le Mans(르망, Garage 56 NASCAR 전용, 144분, 수·토 01시 UTC부터 3시간 간격)는 이 페이지의 차량 클래스에 NASCAR가 없어 넣지 못했습니다.'
    ],
    afterSpecials: '2026-12-08 기준으로 시즌 14 공지는 찾지 못했습니다.'
  },

  sources: [
    { label: '시즌 13 온라인 챔피언십 공지', url: 'https://lemansultimate.com/season-13-online-championships-are-live/' },
    { label: '스페셜 이벤트 캘린더 2026 Q3·Q4', url: 'https://lemansultimate.com/special-events-calendar-q3-4-2026/' },
    { label: '드라이버 스왑과 팀 레이스 안내', url: 'https://lemansultimate.com/driver-swap-and-team-races-everything-you-need-to-know/' },
    { label: '온라인 챔피언십 안내', url: 'https://lemansultimate.com/online-championships/' },
    { label: '시즌 13 온라인 챔피언십 포럼 공지(운영진, 2026-10-01)', url: 'https://community.lemansultimate.com/index.php?threads/le-mans-ultimate-online-championships-season-13.19175/' },
    { label: '공식 커뮤니티 포럼 · 온라인 게시판', url: 'https://community.lemansultimate.com/index.php?forums/online-discussion.8/' },
    { label: 'lmu.tools 일정(서드파티)', url: 'https://lmu.tools/schedule' },
    { label: 'LMU 공식 Discord #online-status-schedule (로그인 필요)', url: 'https://discord.com/channels/1197577617482727514/1201913778665705472' }
  ]
};
