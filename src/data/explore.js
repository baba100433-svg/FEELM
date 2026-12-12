// =====================================================================
// FEELM 영화 탐색 데이터 (감정별 탐색 · 테마 컬렉션)
// ---------------------------------------------------------------------
// "지금 인기 있는 영화"는 TMDB 실시간 데이터를 쓰지만,
// 아래 두 영역은 FEELM이 직접 고른 자체 큐레이션입니다.
//
//   1) EMOTION_CATEGORIES: 위로/설렘/웃음/힐링/긴장/여운 등 감정 카테고리.
//      각 카테고리는 MOVIES의 감정 태그(moods/desires/moodTags)로 영화를 고릅니다.
//
//   2) FEELM_COLLECTIONS: '새로운 시작이 필요한 날'처럼 상황+감정을 결합한
//      테마별 영화 컬렉션. 영화는 MOVIES의 id로 직접 지정합니다.
//
// 모두 src/data/movies.js의 MOVIES를 바탕으로 하므로,
// 실제로 존재하는 영화만 노출됩니다. (인기 순위인 척 임의 표시하지 않음)
//
// 나중에 AWS로 옮길 때:
//   이 매핑을 DynamoDB 항목으로 옮기고, 아래 함수 시그니처만 유지하면 됩니다.
// =====================================================================

import { MOVIES } from './movies.js'

// ---------------------------------------------------------------------
// 1) 감정별 탐색 카테고리
// ---------------------------------------------------------------------
// match: 영화 한 편이 이 카테고리에 속하는지 판단하는 함수.
//        MOVIES의 desires / moods / moodTags를 보고 고릅니다.
// desires.js의 id: comfort, healing, joy, thrill, courage, catharsis,
//                  inspiration, excitement
export const EMOTION_CATEGORIES = [
  {
    id: 'comfort',
    name: '위로',
    emoji: '🤗',
    desc: '따뜻하게 안아 주는 영화',
    match: (m) => m.desires?.includes('comfort'),
  },
  {
    id: 'thrill',
    name: '설렘',
    emoji: '💓',
    desc: '가슴 두근거리는 영화',
    match: (m) => m.desires?.includes('thrill'),
  },
  {
    id: 'joy',
    name: '웃음',
    emoji: '😆',
    desc: '유쾌하게 웃고 싶은 날',
    match: (m) => m.desires?.includes('joy'),
  },
  {
    id: 'healing',
    name: '힐링',
    emoji: '🍃',
    desc: '마음이 편안해지는 영화',
    match: (m) => m.desires?.includes('healing'),
  },
  {
    id: 'tension',
    name: '긴장',
    emoji: '⚡',
    desc: '손에 땀을 쥐는 몰입',
    match: (m) => m.desires?.includes('excitement'),
  },
  {
    id: 'afterglow',
    name: '여운',
    emoji: '🌙',
    desc: '오래 마음에 남는 영화',
    match: (m) => m.desires?.includes('catharsis') || m.desires?.includes('inspiration'),
  },
]

// 감정 카테고리에 해당하는 영화 목록을 돌려줍니다.
// - categoryId: EMOTION_CATEGORIES의 id
// 반환: MOVIES 중 조건을 만족하는 영화 배열 (없으면 빈 배열)
export function getMoviesByEmotion(categoryId) {
  const cat = EMOTION_CATEGORIES.find((c) => c.id === categoryId)
  if (!cat) return []
  return MOVIES.filter((m) => {
    try {
      return cat.match(m)
    } catch {
      return false
    }
  })
}

// ---------------------------------------------------------------------
// 2) FEELM 테마 컬렉션
// ---------------------------------------------------------------------
// 상황 + 감정을 결합한 테마. movieIds는 MOVIES의 id를 직접 가리킵니다.
export const FEELM_COLLECTIONS = [
  {
    id: 'new-start',
    title: '새로운 시작이 필요한 날',
    emoji: '🌱',
    desc: '멈춰 있던 마음에 다시 시동을 걸어 줄 영화들',
    movieIds: [2, 8, 10, 6], // 월터의 상상, 트루먼 쇼, 비긴 어게인, 쇼생크 탈출
  },
  {
    id: 'laugh-out',
    title: '아무 생각 없이 웃고 싶은 날',
    emoji: '🤣',
    desc: '복잡한 머릿속을 잠시 비우고 싶을 때',
    movieIds: [12], // 그랜드 부다페스트 호텔
  },
  {
    id: 'good-cry',
    title: '펑펑 울고 후련해지고 싶은 날',
    emoji: '💧',
    desc: '마음속에 고인 감정을 흘려보내는 영화들',
    movieIds: [7, 13, 11], // 코코, 빅 피쉬, 엘라의 계곡
  },
  {
    id: 'slow-down',
    title: '아무것도 하기 싫은 날',
    emoji: '🫧',
    desc: '느긋하게 기대어 쉬어 갈 잔잔한 영화들',
    movieIds: [1, 9, 16], // 리틀 포레스트, 소울, 먹고 기도하고 사랑하라
  },
  {
    id: 'full-immersion',
    title: '시간 가는 줄 모르게 몰입하고 싶은 날',
    emoji: '🚀',
    desc: '스크린에 완전히 빨려 들어가고 싶을 때',
    movieIds: [14, 15], // 인터스텔라, 매드 맥스
  },
  {
    id: 'flutter-heart',
    title: '설렘이 필요한 날',
    emoji: '💘',
    desc: '가슴 뛰는 사랑과 꿈을 다시 느끼고 싶을 때',
    movieIds: [5, 4], // 라라랜드, 어바웃 타임
  },
]

// 테마 컬렉션의 영화 목록을 돌려줍니다. (movieIds 순서 유지)
// - collectionId: FEELM_COLLECTIONS의 id
// 반환: MOVIES에 실제로 존재하는 영화만 담은 배열
export function getCollectionMovies(collectionId) {
  const col = FEELM_COLLECTIONS.find((c) => c.id === collectionId)
  if (!col) return []
  return col.movieIds
    .map((id) => MOVIES.find((m) => m.id === id))
    .filter(Boolean)
}
