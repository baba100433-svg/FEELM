// =====================================================================
// 사용자 로컬 데이터 저장소 (localStorage 기반)
// ---------------------------------------------------------------------
// 아직 로그인/백엔드가 없어서, 한 브라우저 안에서만 유지되는
// "나의 데이터"를 localStorage에 저장합니다.
//   - savedPrescriptions: 저장한 처방전 목록
//   - favoriteMovieIds:   즐겨찾기한 영화 id 목록
//   - tempActions:        공감 온도를 올린 행동 기록 (온도 계산의 근거)
//
// 나중에 AWS(예: Cognito 로그인 + DynamoDB)로 옮길 때:
//   - 이 파일의 함수 시그니처(아래 export)는 그대로 두고,
//     내부 구현만 fetch(...) 호출로 바꾸면 화면 코드를 거의 안 고쳐도 됩니다.
//   - 그래서 화면/컴포넌트는 localStorage를 직접 만지지 않고
//     반드시 이 파일의 함수만 사용합니다.
//
// ⚠️ localStorage는 브라우저별/기기별로 따로 저장됩니다.
//    (같은 사람이라도 다른 브라우저면 데이터가 공유되지 않습니다.)
// =====================================================================

import { MOVIES } from '../data/movies.js'

const STORAGE_KEY = 'feelm.user'

// 공감 온도 기준값/규칙 (당근마켓 36.5℃에서 착안)
export const BASE_TEMPERATURE = 36.5 // 시작 온도
const MAX_TEMPERATURE = 99.9 // 상한 (끝없이 오르지 않도록)

// "추천을 모으는 행동"별로 오르는 온도 (℃)
// 값은 조절 가능합니다. 큰 행동일수록 더 많이 오릅니다.
export const TEMP_GAIN = {
  save_prescription: 0.5, // 처방전 저장(= 도움이 될 추천을 남김)
  favorite_movie: 0.2, // 영화 즐겨찾기(추천 후보를 모음)
  // 영화 등록은 온도와 연동하지 않습니다.
  // (다른 사용자가 없는 현재 구조에서는 "도움"을 측정하기 어려워,
  //  반복 등록으로 온도만 오르는 것을 막기 위해 연동을 해제했습니다.)
}

// 로그인 전까지 쓰는 기본 닉네임
export const DEFAULT_NICKNAME = '게스트'

// 빈 사용자 데이터의 기본 형태
function emptyUser() {
  return {
    nickname: '', // 사용자가 정한 닉네임 (비어 있으면 '게스트'로 표시)
    savedPrescriptions: [], // { id, date, currentMood, desiredMood, movieId, movieTitle, poster, createdAt }
    favoriteMovieIds: [], // (number | string)[]
    userMovies: [], // 사용자가 등록한 추천 영화 (MOVIES와 같은 구조 + createdAt, isUserMovie)
    diary: {}, // 처방전 id별 감상 기록 목록 { [prescriptionId]: [{ id, rating, note, createdAt }] }
    tempActions: [], // { type, amount, at }
  }
}

// ----- 내부: 읽기/쓰기 (방어적으로) -----

// 마지막으로 읽은 사용자 데이터를 캐시합니다.
// useSyncExternalStore는 "값이 안 바뀌면 같은 참조"를 받아야 무한 렌더를
// 피할 수 있으므로, 쓰기(writeUser)가 있을 때만 캐시를 새로 만듭니다.
let cache = null

function readUser() {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      cache = emptyUser()
    } else {
      const parsed = JSON.parse(raw)
      // 저장 구조가 깨져 있어도 앱이 멈추지 않도록 기본값으로 메웁니다.
      cache = { ...emptyUser(), ...parsed }
    }
  } catch {
    cache = emptyUser()
  }
  return cache
}

function writeUser(user) {
  cache = user // 새 참조로 갱신 → 구독자가 변화를 감지
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  } catch {
    // 저장이 막혀 있어도(용량 초과/프라이빗 모드 등) 조용히 넘어갑니다.
  }
  // 같은 탭 안의 다른 화면도 바로 갱신되도록 커스텀 이벤트를 쏩니다.
  // (브라우저의 기본 'storage' 이벤트는 "다른 탭"에서만 발생하기 때문입니다.)
  try {
    window.dispatchEvent(new Event('feelm:userchange'))
  } catch {
    // 서버사이드 등 window가 없는 환경 방어
  }
}

// ----- 공개 API: 조회 -----

export function getUser() {
  return readUser()
}

// 닉네임을 돌려줍니다. 정한 적이 없으면 기본 닉네임('게스트').
export function getNickname() {
  const name = readUser().nickname?.trim()
  return name || DEFAULT_NICKNAME
}

// 닉네임을 저장합니다. 앞뒤 공백을 다듬고, 너무 길면 20자로 자릅니다.
// 빈 값으로 저장하면 기본 닉네임('게스트')으로 되돌아갑니다.
export function setNickname(name) {
  const cleaned = String(name ?? '').trim().slice(0, 20)
  const user = readUser()
  writeUser({ ...user, nickname: cleaned })
}

export function getSavedPrescriptions() {
  return readUser().savedPrescriptions
}

export function getFavoriteMovieIds() {
  return readUser().favoriteMovieIds
}

export function isFavorite(movieId) {
  return readUser().favoriteMovieIds.includes(movieId)
}

// 공감 온도 = 기준 온도 + 그동안 쌓은 행동들의 합 (상한 적용)
export function getTemperature() {
  const user = readUser()
  const gained = user.tempActions.reduce((sum, a) => sum + (a.amount || 0), 0)
  const temp = BASE_TEMPERATURE + gained
  return Math.min(Math.round(temp * 10) / 10, MAX_TEMPERATURE)
}

// ----- 내부: 온도 올리기 -----

// 온도 행동 하나를 user 사본에 추가해 돌려줍니다(불변 업데이트).
// 저장은 호출한 쪽에서 writeUser로 한 번에 처리합니다.
function withTempAction(user, type) {
  const amount = TEMP_GAIN[type] || 0
  if (amount <= 0) return user
  return {
    ...user,
    tempActions: [
      ...user.tempActions,
      { type, amount, at: new Date().toISOString() },
    ],
  }
}

// ----- 공개 API: 처방전 저장 -----

// 처방전 하나를 저장합니다. 같은 날 같은 영화면 중복 저장하지 않습니다.
// 반환: { saved: boolean, alreadyExists: boolean }
export function savePrescription(rx) {
  const user = readUser()
  // 이미 같은 날 같은 영화의 처방전이 있으면 그 "기존 처방전"을 돌려줍니다.
  // (다이어리 기록은 이 처방전 id를 기준으로 쌓이므로, 호출한 쪽이
  //  항상 올바른 id를 받을 수 있게 entry를 함께 반환합니다.)
  const existing = user.savedPrescriptions.find(
    (p) => p.date === rx.date && p.movieId === rx.movieId
  )
  if (existing) {
    return { saved: false, alreadyExists: true, entry: existing }
  }

  const entry = {
    id: `${Date.now()}-${rx.movieId}`,
    createdAt: new Date().toISOString(),
    ...rx, // source가 있으면 함께 저장됨 ('diary' = 검색 후 다이어리 기록용)
  }
  let next = {
    ...user,
    savedPrescriptions: [entry, ...user.savedPrescriptions],
  }
  // 실제 "처방전 저장"만 공감 온도를 올립니다.
  // 검색해서 다이어리에만 기록하는 경우(source==='diary')는 처방이 아니므로 제외합니다.
  if (rx.source !== 'diary') {
    next = withTempAction(next, 'save_prescription')
  }
  writeUser(next)
  return { saved: true, alreadyExists: false, entry }
}

export function removePrescription(id) {
  const user = readUser()
  const diary = { ...user.diary }
  delete diary[id] // 처방전을 지우면 감상 기록도 함께 정리
  writeUser({
    ...user,
    savedPrescriptions: user.savedPrescriptions.filter((p) => p.id !== id),
    diary,
  })
}

// ----- 공개 API: 즐겨찾기 -----

// 즐겨찾기 토글. 반환: 토글 후 즐겨찾기 여부(boolean)
export function toggleFavorite(movieId) {
  const user = readUser()
  const isFav = user.favoriteMovieIds.includes(movieId)

  if (isFav) {
    writeUser({
      ...user,
      favoriteMovieIds: user.favoriteMovieIds.filter((id) => id !== movieId),
    })
    return false
  }

  let next = {
    ...user,
    favoriteMovieIds: [...user.favoriteMovieIds, movieId],
  }
  next = withTempAction(next, 'favorite_movie') // 추천 후보를 모으는 행동 → 온도 소폭 상승
  writeUser(next)
  return true
}

// ----- 공개 API: 내가 등록한 추천 영화 -----

// 내가 등록한 추천 영화 목록을 돌려줍니다 (최신순).
export function getUserMovies() {
  return readUser().userMovies
}

// 제목 비교용 정규화: 앞뒤 공백 제거 + 소문자화.
function normTitle(s) {
  return String(s ?? '').trim().toLowerCase()
}

// 같은 영화가 이미 "추천 후보"에 들어 있는지 확인합니다.
// 대상: ① 내가 등록한 영화(userMovies)  ② 기본 추천 목록(MOVIES)
// 비교: tmdbId가 같거나, (제목 또는 영문제목)이 같으면 중복으로 봅니다.
//   - 기본 영화는 tmdbId가 없으므로 제목/영문제목으로 비교합니다.
//   - 제목만으로도 겹치면 중복 처리합니다(연도 표기가 달라도 같은 작품으로 간주).
export function isUserMovieRegistered({ tmdbId, title, year }) {
  const t = normTitle(title)

  // ① 내가 등록한 영화
  const mine = readUser().userMovies
  if (tmdbId != null && mine.some((m) => m.tmdbId != null && m.tmdbId === tmdbId)) {
    return true
  }
  if (t && mine.some((m) => normTitle(m.title) === t)) return true

  // ② 기본 추천 목록 (한글 제목 또는 영문 제목이 같으면 중복)
  if (
    t &&
    MOVIES.some(
      (m) => normTitle(m.title) === t || normTitle(m.enTitle) === t
    )
  ) {
    return true
  }

  return false
}

// 추천 영화 하나를 등록합니다. (온도와는 연동하지 않습니다.)
// 같은 영화가 이미 있으면 등록하지 않고 알려 줍니다.
// 입력(raw): { tmdbId, title(필수), reason, year, genre, poster, summary, moods[], desires[] }
// 반환: { added: boolean, movie?, alreadyExists: boolean }
export function addUserMovie(raw) {
  const user = readUser()
  const title = String(raw.title ?? '').trim()
  const year = raw.year ? Number(raw.year) : ''

  // 중복 방지: 같은 영화면 등록하지 않습니다.
  if (isUserMovieRegistered({ tmdbId: raw.tmdbId, title, year })) {
    return { added: false, alreadyExists: true }
  }

  // 다른 영화 id(숫자/문자열)와 겹치지 않도록 'user-...' 접두사를 씁니다.
  const movie = {
    id: `user-${Date.now()}`,
    tmdbId: raw.tmdbId ?? null, // 중복 판단/나중 확장용
    title,
    year,
    genre: String(raw.genre ?? '').trim(),
    oneLiner: String(raw.reason ?? '').trim(),
    summary: String(raw.summary ?? raw.reason ?? '').trim(),
    reason: String(raw.reason ?? '').trim(),
    poster: String(raw.poster ?? '').trim(),
    moodTags: Array.isArray(raw.moodTags) ? raw.moodTags : [],
    moods: Array.isArray(raw.moods) ? raw.moods : [],
    desires: Array.isArray(raw.desires) ? raw.desires : [],
    isUserMovie: true, // 사용자가 올린 영화임을 표시 (화면에서 배지 등에 사용)
    createdAt: new Date().toISOString(),
  }

  writeUser({ ...user, userMovies: [movie, ...user.userMovies] })
  return { added: true, movie, alreadyExists: false }
}

export function removeUserMovie(id) {
  const user = readUser()
  writeUser({
    ...user,
    userMovies: user.userMovies.filter((m) => m.id !== id),
    // 즐겨찾기에 담겨 있었다면 같이 정리
    favoriteMovieIds: user.favoriteMovieIds.filter((favId) => favId !== id),
  })
}

// ----- 공개 API: 다이어리(감상 기록, 목록 방식) -----
//
// 한 영화(처방전)에 여러 개의 기록을 쌓습니다.
//   diary[prescriptionId] = [{ id, rating, note, createdAt }]  (최신순)
//
// 예전 구조(단일 객체 { rating, note, updatedAt })로 저장된 데이터도
// 읽을 때 자동으로 "한 개짜리 목록"으로 바꿔 돌려줍니다(데이터 보존).

// 0~5 범위, 0.5 단위로 맞춥니다. (반 별 허용)
function rating0to5(v) {
  const n = Math.max(0, Math.min(5, Number(v) || 0))
  return Math.round(n * 2) / 2
}

// 저장된 값을 항상 "기록 배열"로 정규화합니다.
function normalizeEntries(raw) {
  if (Array.isArray(raw)) return raw
  if (raw && typeof raw === 'object') {
    // 옛 단일 객체 → 한 개짜리 목록으로 변환
    return [
      {
        id: `legacy-${raw.updatedAt || Date.now()}`,
        rating: rating0to5(raw.rating),
        note: raw.note ?? '',
        createdAt: raw.updatedAt || new Date().toISOString(),
      },
    ]
  }
  return []
}

// 처방전 하나의 감상 기록 목록을 돌려줍니다 (최신순). 없으면 빈 배열.
export function getDiaryEntries(prescriptionId) {
  return normalizeEntries(readUser().diary?.[prescriptionId])
}

// 기록 하나를 추가합니다. 반환: 추가된 기록 객체
export function addDiaryEntry(prescriptionId, { rating, note }) {
  const user = readUser()
  const list = normalizeEntries(user.diary?.[prescriptionId])
  const entry = {
    id: `d-${Date.now()}`,
    rating: rating0to5(rating),
    note: String(note ?? '').slice(0, 500),
    createdAt: new Date().toISOString(),
  }
  writeUser({
    ...user,
    diary: { ...user.diary, [prescriptionId]: [entry, ...list] },
  })
  return entry
}

// 기존 기록 하나를 수정합니다. (entryId로 찾음)
export function updateDiaryEntry(prescriptionId, entryId, { rating, note }) {
  const user = readUser()
  const list = normalizeEntries(user.diary?.[prescriptionId]).map((e) =>
    e.id === entryId
      ? {
          ...e,
          rating: rating !== undefined ? rating0to5(rating) : e.rating,
          note: note !== undefined ? String(note).slice(0, 500) : e.note,
          createdAt: new Date().toISOString(), // 수정 시각으로 갱신
        }
      : e
  )
  writeUser({
    ...user,
    diary: { ...user.diary, [prescriptionId]: list },
  })
}

// 기록 하나를 삭제합니다.
export function removeDiaryEntry(prescriptionId, entryId) {
  const user = readUser()
  const list = normalizeEntries(user.diary?.[prescriptionId]).filter(
    (e) => e.id !== entryId
  )
  const diary = { ...user.diary }
  if (list.length > 0) diary[prescriptionId] = list
  else delete diary[prescriptionId] // 다 지우면 키 제거
  writeUser({ ...user, diary })
}

// ----- 구독 도우미 (화면에서 실시간 갱신용) -----

// 사용자 데이터가 바뀔 때마다 콜백을 호출합니다. 해제 함수를 돌려줍니다.
export function subscribe(callback) {
  const handler = () => callback()
  // 다른 탭에서 바뀌면 이 탭의 캐시는 낡았으므로 비웁니다.
  const crossTabHandler = () => {
    cache = null
    callback()
  }
  window.addEventListener('feelm:userchange', handler) // 같은 탭
  window.addEventListener('storage', crossTabHandler) // 다른 탭
  return () => {
    window.removeEventListener('feelm:userchange', handler)
    window.removeEventListener('storage', crossTabHandler)
  }
}
