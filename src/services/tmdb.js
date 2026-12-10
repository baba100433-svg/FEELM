// =====================================================================
// TMDB(The Movie Database) 포스터 가져오기
// ---------------------------------------------------------------------
// 영화 제목 + 연도로 TMDB에서 검색해 포스터 이미지 주소를 받아옵니다.
// 포스터 이미지는 공개 CDN이라 "읽기용 키"만 있으면 됩니다.
//
// 키는 .env 파일의 VITE_TMDB_API_KEY 에 넣습니다. (GitHub에 안 올라감)
// 키가 없으면 이 모듈은 조용히 null을 돌려주고,
// 화면은 기존 "제목 대체 배경"을 그대로 보여 줍니다. (앱이 멈추지 않음)
//
// 나중에 AWS로 옮길 때:
//   이 요청을 Lambda가 대신 하도록 바꾸면 키가 서버에만 남아 더 안전합니다.
//   프론트엔드는 "포스터 URL"만 받으므로 구조는 거의 그대로입니다.
// =====================================================================

const API_KEY = import.meta.env.VITE_TMDB_API_KEY ?? ''
const SEARCH_URL = 'https://api.themoviedb.org/3/search/movie'
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500' // w500 = 가로 500px 포스터

// 키가 설정돼 있는지 외부에서 확인할 수 있게 공개합니다.
export const hasTmdbKey = API_KEY.length > 0

// TMDB 장르 id → 한국어 이름 (영화용 표준 목록, 잘 바뀌지 않습니다).
// 검색 결과의 genre_ids를 사람이 읽을 장르 문자열로 바꾸는 데 씁니다.
const GENRE_NAMES = {
  28: '액션',
  12: '모험',
  16: '애니메이션',
  35: '코미디',
  80: '범죄',
  99: '다큐멘터리',
  18: '드라마',
  10751: '가족',
  14: '판타지',
  36: '역사',
  27: '공포',
  10402: '음악',
  9648: '미스터리',
  10749: '로맨스',
  878: 'SF',
  10770: 'TV 영화',
  53: '스릴러',
  10752: '전쟁',
  37: '서부',
}

// 영화 제목으로 검색해 "선택 후보" 목록을 돌려줍니다.
// 각 후보에는 폼을 자동으로 채울 정보(제목·연도·장르·포스터·줄거리)가 담깁니다.
// - query: 검색어 (영화 제목)
// 반환: 후보 배열. 키가 없거나 오류면 빈 배열.
export async function searchMovies(query) {
  const q = String(query ?? '').trim()
  if (!hasTmdbKey || q.length === 0) return []

  try {
    const params = new URLSearchParams({
      api_key: API_KEY,
      query: q,
      include_adult: 'false',
      language: 'ko-KR',
    })
    const res = await fetch(`${SEARCH_URL}?${params.toString()}`)
    if (!res.ok) return []

    const data = await res.json()
    const results = Array.isArray(data?.results) ? data.results : []

    return results
      .filter((r) => r.title) // 제목 없는 항목 제외
      .slice(0, 8) // 후보는 최대 8개까지만
      .map((r) => ({
        tmdbId: r.id,
        title: r.title,
        year: r.release_date ? r.release_date.slice(0, 4) : '',
        genre: (r.genre_ids || [])
          .map((id) => GENRE_NAMES[id])
          .filter(Boolean)
          .slice(0, 2) // 장르는 앞의 2개만
          .join(' · '),
        poster: r.poster_path ? `${IMAGE_BASE}${r.poster_path}` : '',
        summary: r.overview || '',
      }))
  } catch {
    return [] // 네트워크 오류 등은 조용히 빈 목록
  }
}

// 영화 한 편의 포스터 URL을 가져옵니다.
// - title: 검색할 영화 제목 (영문 제목이 더 정확합니다)
// - year:  개봉 연도 (같은 제목이 많을 때 정확도를 높여 줍니다)
// 반환: 포스터 이미지 전체 URL (문자열) 또는 찾지 못하면 null
export async function fetchPosterUrl(title, year) {
  if (!hasTmdbKey) return null // 키가 없으면 시도하지 않음

  try {
    // 검색 주소 만들기 (제목/연도를 안전하게 URL에 끼워 넣음)
    const params = new URLSearchParams({
      api_key: API_KEY,
      query: title,
      include_adult: 'false',
      language: 'ko-KR', // 결과는 한국어 우선
    })
    if (year) params.set('year', String(year))

    const res = await fetch(`${SEARCH_URL}?${params.toString()}`)
    if (!res.ok) return null

    const data = await res.json()
    // 검색 결과 중 첫 번째(가장 관련도 높은) 영화의 포스터 경로를 꺼냅니다.
    const posterPath = data?.results?.[0]?.poster_path
    if (!posterPath) return null

    // 경로(/abc.jpg)를 전체 이미지 주소로 합쳐 돌려줍니다.
    return `${IMAGE_BASE}${posterPath}`
  } catch {
    // 네트워크 오류 등은 조용히 넘기고 null을 돌려줍니다.
    return null
  }
}

// 여러 영화의 포스터를 한 번에 가져옵니다.
// - movies: 영화 배열 (각 항목에 enTitle 또는 title, year가 있어야 함)
// 반환: { 영화id: 포스터URL } 형태의 객체 (찾은 것만 담김)
export async function fetchPostersForMovies(movies) {
  const entries = await Promise.all(
    movies.map(async (movie) => {
      // 영문 제목(enTitle)이 있으면 그것으로, 없으면 한글 제목으로 검색
      const searchTitle = movie.enTitle || movie.title
      const url = await fetchPosterUrl(searchTitle, movie.year)
      return [movie.id, url]
    })
  )
  // url이 있는 것만 모아 객체로 만듭니다.
  const result = {}
  for (const [id, url] of entries) {
    if (url) result[id] = url
  }
  return result
}
