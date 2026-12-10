// =====================================================================
// 영화 추천 로직 (규칙 기반)
// ---------------------------------------------------------------------
// AI나 외부 API 없이, 영화에 붙여 둔 감정 태그를 보고 점수를 매겨
// 가장 잘 맞는 영화를 고릅니다. 초보자도 따라올 수 있게 단계가 단순합니다.
//
// 나중에 AWS Lambda로 옮길 때:
//   - 이 파일의 scoreMovie / recommendMovies 함수를 Lambda 안에 그대로 넣고,
//     MOVIES 배열 대신 DynamoDB에서 읽어 온 목록을 넘겨 주면 됩니다.
//   - 프론트엔드는 "추천 결과(영화 배열)"만 받으므로 구조가 바뀌지 않습니다.
// =====================================================================

import { MOVIES } from './movies.js'
import { getUserMovies } from '../services/userStore.js'

// 기본 영화(MOVIES)와 사용자가 등록한 영화(userMovies)를 합친 전체 후보.
// 추천은 이 목록을 대상으로 계산합니다.
export function allMovies() {
  return [...MOVIES, ...getUserMovies()]
}

// id로 영화 한 편을 찾습니다. 기본 영화와 사용자 등록 영화를 모두 뒤집니다.
// (id가 숫자든 문자열이든 == 로 느슨하게 비교해 안전하게 찾습니다.)
export function findMovie(id) {
  return allMovies().find((m) => String(m.id) === String(id)) || null
}

// ----- 점수 규칙 (숫자가 클수록 더 중요) -----
const SCORE_MOOD_MATCH = 2 // 현재 기분이 영화의 추천 대상 기분과 일치
const SCORE_DESIRE_MATCH = 3 // 원하는 감정이 영화가 채워 줄 감정과 일치
const SCORE_BOTH_BONUS = 2 // 위 두 조건을 모두 만족하면 추가 보너스

// 영화 한 편의 점수를 계산합니다.
// - movie:       영화 데이터 하나
// - currentMood: 사용자가 고른 현재 기분 id (예: 'tired')
// - desiredMood: 사용자가 고른 원하는 감정 id (예: 'comfort')
export function scoreMovie(movie, currentMood, desiredMood) {
  let score = 0

  // 1) 현재 기분이 영화의 어울리는 기분 목록(moods)에 있으면 가산점
  const moodMatched = movie.moods.includes(currentMood)
  if (moodMatched) score += SCORE_MOOD_MATCH

  // 2) 원하는 감정이 영화가 채워 줄 감정 목록(desires)에 있으면 가산점
  const desireMatched = movie.desires.includes(desiredMood)
  if (desireMatched) score += SCORE_DESIRE_MATCH

  // 3) 둘 다 맞으면 "딱 맞는 영화"이므로 보너스 점수
  if (moodMatched && desireMatched) score += SCORE_BOTH_BONUS

  return score
}

// 배열을 무작위로 섞는 작은 도우미 (Fisher–Yates 방식)
// 원본은 건드리지 않고 복사본을 섞어 돌려줍니다.
function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// 사용자의 감정 조합으로 영화를 추천합니다.
// - currentMood: 현재 기분 id
// - desiredMood: 원하는 감정 id
// - count:       추천할 편 수 (기본 3)
// - excludeIds:  제외할 영화 id 목록 (= "다른 영화 추천받기"에서 이미 본 영화)
//
// 반환: 추천 영화 배열 (점수 높은 순, 동점은 무작위로 섞음)
export function recommendMovies(
  currentMood,
  desiredMood,
  count = 3,
  excludeIds = []
) {
  // 1) 각 영화에 점수를 매깁니다. (제외 목록은 미리 걸러 냄)
  //    기본 영화 + 사용자가 등록한 영화를 함께 후보로 봅니다.
  const scored = allMovies()
    .filter((m) => !excludeIds.includes(m.id))
    .map((movie) => ({
      movie,
      score: scoreMovie(movie, currentMood, desiredMood),
    }))

  // 2) 먼저 무작위로 한 번 섞습니다.
  //    → 점수가 같은 영화끼리는 순서가 매번 달라져,
  //      같은 감정을 다시 골라도 추천이 똑같이 고정되지 않습니다.
  const shuffled = shuffle(scored)

  // 3) 점수가 높은 순으로 정렬합니다.
  //    (점수가 같으면 2)에서 섞인 순서가 그대로 유지됩니다.)
  shuffled.sort((a, b) => b.score - a.score)

  // 4) 점수가 0보다 큰 영화만 추천 대상으로 봅니다.
  const matched = shuffled.filter((item) => item.score > 0)

  // 5) 혹시 맞는 영화가 너무 적으면, 남은 영화로 개수를 채웁니다.
  //    (화면에 최소 count편은 보여 주기 위함)
  const list = matched.length >= count ? matched : shuffled

  // 6) 앞에서부터 count편을 잘라, 영화 데이터만 꺼내 돌려줍니다.
  return list.slice(0, count).map((item) => item.movie)
}

// ---------------------------------------------------------------------
// 오늘의 처방 메시지
// ---------------------------------------------------------------------
// 현재 기분에 맞는 "공감 한마디"와, 원하는 감정에 맞는 "처방 한마디"를
// 각각 준비해 두고 합쳐서 한 편의 메시지로 만듭니다.
// 조합(기분 × 감정)마다 메시지가 달라집니다.

// 현재 기분별 공감 문장
const MOOD_LINES = {
  happy: '오늘은 기분이 참 좋으시군요.',
  tired: '오늘은 마음이 조금 지쳐 있군요.',
  sad: '오늘은 마음이 가라앉아 있네요.',
  angry: '오늘은 속이 답답하고 화가 나 있군요.',
  excited: '오늘은 마음이 설렘으로 가득하네요.',
  calm: '오늘은 마음이 차분하게 가라앉아 있군요.',
  lonely: '오늘은 조금 외롭고 혼자이고 싶은 날이군요.',
  anxious: '오늘은 마음 한구석이 불안하게 흔들리고 있군요.',
}

// 원하는 감정별 처방 문장
const DESIRE_LINES = {
  comfort:
    '지금 당신에게 필요한 건 잠시 쉬어갈 수 있는 따뜻한 이야기예요. 오늘은 영화 한 편과 함께 천천히 쉬어가도 괜찮아요.',
  healing:
    '오늘은 마음을 느긋하게 풀어 줄 잔잔한 영화 한 편이 좋겠어요. 편안하게 기대어 쉬어 보세요.',
  joy: '오늘은 가볍게 웃으며 기분을 환기할 시간이 필요해요. 유쾌한 영화 한 편으로 마음을 밝혀 보세요.',
  thrill:
    '오늘은 가슴 뛰는 설렘을 다시 느껴 볼 시간이에요. 두근거리는 영화 한 편과 함께해 보세요.',
  courage:
    '오늘은 다시 한 걸음 내디딜 용기가 필요해요. 끝까지 포기하지 않는 이야기가 힘이 되어 줄 거예요.',
  catharsis:
    '오늘은 마음껏 울고 후련해져도 괜찮아요. 깊이 몰입할 수 있는 영화 한 편으로 감정을 흘려보내 보세요.',
  inspiration:
    '오늘은 생각할 거리를 안겨 줄 영화 한 편이 좋겠어요. 조용히 마음에 남는 질문을 건네줄 거예요.',
  excitement:
    '오늘은 짜릿한 몰입이 필요한 날이에요. 긴장감 넘치는 영화 한 편으로 온전히 빠져들어 보세요.',
}

// 두 문장을 합쳐 최종 처방 메시지를 만듭니다.
export function buildPrescription(currentMood, desiredMood) {
  const moodLine = MOOD_LINES[currentMood] || '오늘 하루, 어떤 마음이신가요?'
  const desireLine =
    DESIRE_LINES[desiredMood] ||
    '당신에게 어울리는 영화 한 편을 준비했어요.'
  return `${moodLine}\n${desireLine}`
}

// ---------------------------------------------------------------------
// 오늘의 영화 처방전 (처방전 카드용)
// ---------------------------------------------------------------------
// 결과 화면 상단의 "처방전 카드"에 들어갈 내용을 한 번에 만들어 줍니다.
// 사용자가 추천 영화 3편 중 하나를 "처방받을 영화"로 고르면,
// 그 영화를 받아 아래 조각들을 조립해 돌려줍니다.
//   - moodLine:   현재 기분에 대한 공감 한마디
//   - desireLine: 원하는 감정에 대한 처방 한마디
//   - movie:      처방으로 고른 영화 (제목·연도·장르·추천 이유 등 포함)
// 규칙 기반 매핑이며, 외부 AI 모델을 사용하지 않습니다.
export function buildPrescriptionCard(currentMood, desiredMood, movie) {
  const moodLine = MOOD_LINES[currentMood] || '오늘 하루, 어떤 마음이신가요?'
  const desireLine =
    DESIRE_LINES[desiredMood] ||
    '당신에게 어울리는 영화 한 편을 준비했어요.'

  return {
    moodLine, // 공감 문장
    desireLine, // 처방 문장
    movie, // 처방으로 고른 영화 (없을 수도 있음 → 화면에서 방어)
  }
}
