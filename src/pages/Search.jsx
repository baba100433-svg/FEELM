import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search as SearchIcon, Film, Heart, Clock, Star, X } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import Button from '../components/Button.jsx'
import { MOODS } from '../data/moods.js'
import { DESIRES } from '../data/desires.js'
import { EMOJI } from '../components/MoodCard.jsx'
import { getCuration } from '../data/curations.js'
import {
  EMOTION_CATEGORIES,
  getMoviesByEmotion,
  FEELM_COLLECTIONS,
  getCollectionMovies,
} from '../data/explore.js'
import {
  searchMovies,
  fetchMovieDetail,
  fetchPopularMovies,
  hasTmdbKey,
} from '../services/tmdb.js'
import { useFavorite } from '../hooks/useUserStore.js'
import { savePrescription } from '../services/userStore.js'
import './Search.css'

// 즐겨찾기 id는 다른 영화와 겹치지 않게 출처별로 구분합니다.
//   - TMDB 검색/인기 영화: 'tmdb-<tmdbId>'
//   - FEELM 기본 추천 영화(MOVIES): 그 영화의 숫자 id 그대로 (추천 화면과 동일)
function favIdFor(movie) {
  if (movie.tmdbId != null) return `tmdb-${movie.tmdbId}`
  return movie.id // MOVIES의 로컬 영화
}

// 오늘 날짜 문자열/키 (다이어리 연동용, 기존 Prescription과 동일한 형식)
function todayString() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}. ${p(d.getMonth() + 1)}. ${p(d.getDate())}.`
}
function todayKey() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// =====================================================================
// 영화 검색 및 감정 탐색 페이지
// ---------------------------------------------------------------------
// 1) 제목으로 영화 검색 → 포스터/제목/연도/장르 카드로 표시
// 2) 영화 선택 → TMDB 상세(줄거리 등) + FEELM 자체 감정 큐레이션 표시
// 3) 즐겨찾기 추가 / 다이어리 기록 작성으로 연결
// =====================================================================
export default function Search() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [searched, setSearched] = useState(false) // 한 번이라도 검색했는지

  // 선택한 영화의 상세 (null이면 패널 안 열림)
  const [selected, setSelected] = useState(null)

  const reqIdRef = useRef(0)

  // 검색창 입력이 멈추면(디바운스 350ms) TMDB에 검색합니다.
  useEffect(() => {
    const q = query.trim()
    if (q.length < 1) {
      setResults([])
      setSearching(false)
      setSearched(false)
      return
    }

    setSearching(true)
    const myReq = ++reqIdRef.current
    const timer = setTimeout(async () => {
      const found = await searchMovies(q)
      if (myReq !== reqIdRef.current) return // 최신 요청 결과만 반영
      setResults(found)
      setSearching(false)
      setSearched(true)
    }, 350)

    return () => clearTimeout(timer)
  }, [query])

  return (
    <div className="search-page">
      <Navbar />

      <main className="search">
        <header className="search__header">
          <h1 className="search__title">🔍 영화 검색 &amp; 감정 탐색</h1>
          <p className="search__subtitle">
            보고 싶은 영화를 검색하고, 그 영화가 어떤 기분일 때 어울리는지
            FEELM의 감정 큐레이션으로 만나 보세요.
          </p>
        </header>

        {/* 검색창 */}
        <div className="search__box">
          <span className="search__box-icon" aria-hidden="true">
            <SearchIcon size={20} />
          </span>
          <input
            className="search__input"
            type="text"
            value={query}
            placeholder={
              hasTmdbKey
                ? '영화 제목을 입력하세요 (예: 인사이드 아웃)'
                : '영화 검색을 쓰려면 TMDB 키가 필요해요'
            }
            disabled={!hasTmdbKey}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            aria-label="영화 제목 검색"
          />
          {query && (
            <button
              type="button"
              className="search__clear"
              onClick={() => setQuery('')}
              aria-label="검색어 지우기"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* 검색창 바로 아래 상시 안내: 언제든 직접 입력으로 넘어갈 수 있게.
            (결과가 0건일 때는 아래 큰 안내가 따로 있어 여기선 숨깁니다.) */}
        {hasTmdbKey && !(searched && !searching && results.length === 0) && (
          <button
            type="button"
            className="search__manual-link"
            onClick={() =>
              navigate('/add-movie', { state: { query: query.trim() } })
            }
          >
            찾는 영화가 없나요? 직접 입력하기
          </button>
        )}

        {/* 키가 없을 때 안내 */}
        {!hasTmdbKey && (
          <p className="search__notice">
            영화 정보는 TMDB에서 가져옵니다. 검색을 사용하려면 환경변수
            <code> VITE_TMDB_API_KEY </code>를 설정해 주세요.
          </p>
        )}

        {/* 검색 상태/결과 */}
        {searching && <p className="search__status">검색 중…</p>}

        {!searching && searched && results.length === 0 && (
          <div className="search__empty">
            <span className="search__empty-icon" aria-hidden="true">
              🎬
            </span>
            <p className="search__empty-title">원하시는 영화가 없나요?</p>
            <p className="search__empty-sub">
              검색 결과에 없다면, 직접 추천 영화로 등록해 보세요.
            </p>
            <Button
              variant="primary"
              onClick={() =>
                navigate('/add-movie', { state: { query: query.trim() } })
              }
            >
              ＋ 직접 등록하기
            </Button>
          </div>
        )}

        {!searching && results.length > 0 && (
          <ul className="search__grid" aria-label="검색 결과">
            {results.map((m) => (
              <li key={m.tmdbId}>
                <button
                  type="button"
                  className="rcard"
                  onClick={() => setSelected(m)}
                >
                  <span className="rcard__poster">
                    {m.poster ? (
                      <img src={m.poster} alt={`${m.title} 포스터`} />
                    ) : (
                      <span className="rcard__poster-fallback">
                        <Film size={26} strokeWidth={1.5} />
                      </span>
                    )}
                  </span>
                  <span className="rcard__title">{m.title}</span>
                  <span className="rcard__meta">
                    {[m.year, m.genre].filter(Boolean).join(' · ') ||
                      '정보 없음'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* 검색 중이 아니고, 검색 결과도 띄우지 않은 "기본" 상태에서만
            영화 탐색 영역을 보여 줍니다. (검색에 집중할 땐 가립니다.) */}
        {!searching && !searched && (
          <ExploreSection onSelect={setSelected} />
        )}
      </main>

      {/* 상세 + 감정 큐레이션 모달 */}
      {selected && (
        <MovieDetail movie={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}

// =====================================================================
// 영화 탐색 영역 (검색창 아래)
//   1) 지금 인기 있는 영화   — TMDB 실시간 데이터
//   2) 감정별 영화 탐색      — FEELM 자체 큐레이션
//   3) FEELM 테마 컬렉션     — FEELM 자체 큐레이션
// onSelect: 영화를 누르면 상세 모달을 열도록 부모의 setSelected를 받습니다.
// =====================================================================
function ExploreSection({ onSelect }) {
  return (
    <div className="explore">
      <PopularRow onSelect={onSelect} />
      <EmotionExplore onSelect={onSelect} />
      <CollectionExplore onSelect={onSelect} />
    </div>
  )
}

// ---------- 1) 지금 인기 있는 영화 (TMDB 실제 데이터) ----------
// 자동 흐름 속도(px/초): 목록이 매초 이만큼씩 왼쪽으로 천천히 흘러갑니다.
const MARQUEE_SPEED = 28

function PopularRow({ onSelect }) {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const rowRef = useRef(null) // 가로 스크롤 목록 element
  const pausedRef = useRef(false) // 마우스 올림/누름 중이면 흐름 일시정지

  useEffect(() => {
    let alive = true
    setLoading(true)
    fetchPopularMovies(10).then((list) => {
      if (!alive) return
      setMovies(list)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  // 목록을 끊김 없이 천천히 흘려보냅니다(마퀴).
  // - 매 프레임 조금씩 왼쪽으로 스크롤합니다.
  // - 목록 한 벌(절반) 길이를 지나면 그만큼 되돌려, 티 나지 않게 무한 반복합니다.
  //   (아래에서 영화 목록을 두 번 이어 붙여 두었기 때문에 가능합니다.)
  // - 마우스를 올리거나 포커스/터치가 들어오면 멈춥니다.
  // - "동작 줄이기"(prefers-reduced-motion)를 켠 사용자에게는 흐름을 멈추는 대신
  //   속도를 늦춰, 어느 기기에서나 인기 영화가 자연스럽게 흐르도록 합니다.
  useEffect(() => {
    if (loading || movies.length <= 1) return

    const reduceMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const speed = reduceMotion ? MARQUEE_SPEED * 0.5 : MARQUEE_SPEED

    let raf = 0
    let last = performance.now()

    const tick = (now) => {
      const el = rowRef.current
      // 탭이 백그라운드였다가 돌아오면 dt가 커져 크게 튈 수 있어 상한을 둡니다.
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now

      if (el && !pausedRef.current) {
        el.scrollLeft += speed * dt
        // 목록은 2벌이므로, 전체 폭의 절반이 한 벌의 길이입니다.
        const half = el.scrollWidth / 2
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half // 자연스럽게 처음 위치로 되감기
        }
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [loading, movies.length])

  // TMDB 키가 없거나 결과가 없으면, 실제 데이터가 아니므로 섹션을 숨깁니다.
  // (인기 순위인 척 가짜로 채우지 않습니다.)
  if (!hasTmdbKey) return null
  if (!loading && movies.length === 0) return null

  // 끊김 없는 무한 흐름을 위해 같은 목록을 두 번 이어 붙입니다.
  // (뒤쪽 복제본은 접근성 트리에서 제외해 중복 안내를 막습니다.)
  const loopMovies = loading ? [] : [...movies, ...movies]

  return (
    <section className="explore__section">
      <h2 className="explore__title">
        <span aria-hidden="true">🔥</span> 지금 인기 있는 영화
      </h2>
      <p className="explore__sub">FEELM 기준 실시간 인기 TOP 10</p>

      {loading ? (
        <p className="search__status">인기 영화를 불러오는 중…</p>
      ) : (
        <ul
          className="explore__rank-row explore__rank-row--marquee"
          aria-label="인기 영화 TOP 10"
          ref={rowRef}
          onMouseEnter={() => {
            pausedRef.current = true
          }}
          onMouseLeave={() => {
            pausedRef.current = false
          }}
          onFocusCapture={() => {
            pausedRef.current = true
          }}
          onBlurCapture={() => {
            pausedRef.current = false
          }}
          onTouchStart={() => {
            pausedRef.current = true
          }}
        >
          {loopMovies.map((m, i) => {
            const rank = (i % movies.length) + 1 // 복제본도 같은 순위 표시
            const isClone = i >= movies.length
            return (
              <li
                key={`${m.tmdbId}-${i}`}
                className="rank-card-wrap"
                aria-hidden={isClone ? 'true' : undefined}
              >
                <button
                  type="button"
                  className="rank-card"
                  onClick={() => onSelect(m)}
                  aria-label={`${rank}위 ${m.title}`}
                  tabIndex={isClone ? -1 : undefined}
                >
                  <span className="rank-card__num" aria-hidden="true">
                    {rank}
                  </span>
                  <span className="rank-card__poster">
                    <img src={m.poster} alt={`${m.title} 포스터`} />
                  </span>
                  <span className="rank-card__title">{m.title}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

// ---------- 2) 감정별 영화 탐색 (FEELM 큐레이션) ----------
function EmotionExplore({ onSelect }) {
  // 처음엔 첫 번째 감정(위로)을 선택해 둡니다.
  const [active, setActive] = useState(EMOTION_CATEGORIES[0].id)
  const movies = getMoviesByEmotion(active)
  const current = EMOTION_CATEGORIES.find((c) => c.id === active)

  return (
    <section className="explore__section">
      <h2 className="explore__title">
        <span aria-hidden="true">💗</span> 감정별 영화 탐색
      </h2>
      <p className="explore__sub">지금 느끼고 싶은 감정을 골라 보세요</p>

      {/* 감정 칩 선택 */}
      <div className="emo-chips" role="tablist" aria-label="감정 카테고리">
        {EMOTION_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={active === c.id}
            className={`emo-chip ${active === c.id ? 'emo-chip--on' : ''}`}
            onClick={() => setActive(c.id)}
          >
            <span aria-hidden="true">{c.emoji}</span> {c.name}
          </button>
        ))}
      </div>

      {current && <p className="emo-desc">{current.desc}</p>}

      {movies.length > 0 ? (
        <ul className="explore__grid" aria-label={`${current?.name} 영화`}>
          {movies.map((m) => (
            <li key={m.id}>
              <PosterCard movie={m} onSelect={onSelect} showTags />
            </li>
          ))}
        </ul>
      ) : (
        <p className="search__status">이 감정의 영화를 준비 중이에요.</p>
      )}
    </section>
  )
}

// ---------- 3) FEELM 테마 컬렉션 (FEELM 큐레이션) ----------
function CollectionExplore({ onSelect }) {
  return (
    <section className="explore__section">
      <h2 className="explore__title">
        <span aria-hidden="true">🎞️</span> FEELM 큐레이션
      </h2>
      <p className="explore__sub">상황과 감정을 담은 테마별 컬렉션</p>

      <div className="collections">
        {FEELM_COLLECTIONS.map((col) => {
          const movies = getCollectionMovies(col.id)
          if (movies.length === 0) return null
          return (
            <div key={col.id} className="collection">
              <div className="collection__head">
                <span className="collection__emoji" aria-hidden="true">
                  {col.emoji}
                </span>
                <div>
                  <h3 className="collection__title">{col.title}</h3>
                  <p className="collection__desc">{col.desc}</p>
                </div>
              </div>
              <ul
                className="explore__poster-row"
                aria-label={`${col.title} 영화`}
              >
                {movies.map((m) => (
                  <li key={m.id}>
                    <PosterCard movie={m} onSelect={onSelect} />
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// 포스터 중심 카드 하나 (감정별/컬렉션 공용).
// showTags가 true면 영화의 감정 키워드(moodTags)를 함께 보여 줍니다.
function PosterCard({ movie, onSelect, showTags = false }) {
  return (
    <button
      type="button"
      className="pcard"
      onClick={() => onSelect(movie)}
      aria-label={`${movie.title} 상세 보기`}
    >
      <span className="pcard__poster">
        {movie.poster ? (
          <img src={movie.poster} alt={`${movie.title} 포스터`} />
        ) : (
          <span className="pcard__poster-fallback">
            <Film size={24} strokeWidth={1.5} />
          </span>
        )}
      </span>
      <span className="pcard__title">{movie.title}</span>
      {showTags && movie.moodTags?.length > 0 && (
        <span className="pcard__tags">
          {movie.moodTags.slice(0, 2).map((t) => (
            <span key={t} className="pcard__tag">
              #{t}
            </span>
          ))}
        </span>
      )}
    </button>
  )
}

// ---------------------------------------------------------------------
// 영화 상세 + 감정 큐레이션 패널
// ---------------------------------------------------------------------
function MovieDetail({ movie, onClose }) {
  const navigate = useNavigate()
  const favId = favIdFor(movie)
  const [isFav, toggleFav] = useFavorite(favId)

  const [detail, setDetail] = useState(null) // TMDB 상세
  const [loadingDetail, setLoadingDetail] = useState(true)
  const [toast, setToast] = useState('')

  // 선택한 영화의 상세 정보를 TMDB에서 가져옵니다.
  useEffect(() => {
    let alive = true
    setLoadingDetail(true)
    fetchMovieDetail(movie.tmdbId).then((d) => {
      if (!alive) return
      setDetail(d)
      setLoadingDetail(false)
    })
    return () => {
      alive = false
    }
  }, [movie.tmdbId])

  // 검색 결과 정보 + 상세 정보를 합쳐서 화면에 씁니다. 상세가 더 우선.
  const title = detail?.title || movie.title
  const year = detail?.year || movie.year
  const genre = detail?.genre || movie.genre
  const summary = detail?.summary || movie.summary
  const poster = movie.poster || detail?.poster

  // FEELM 자체 감정 큐레이션
  // 손글씨 큐레이션(tmdbId/제목)이 있으면 그걸, 없으면 장르 기반 자동 큐레이션.
  const curation = getCuration({ tmdbId: movie.tmdbId, title, genre })

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2400)
  }

  function handleFav() {
    toggleFav()
    showToast(isFav ? '즐겨찾기에서 뺐어요' : '즐겨찾기에 담았어요 💛')
  }

  // 다이어리 기록으로 연결합니다.
  // 다이어리는 "처방전 id" 기준이므로, 먼저 이 영화를 처방전으로 저장한 뒤
  // 그 id로 기록 작성 페이지로 이동합니다. (기존 저장 함수 그대로 사용)
  function handleDiary() {
    const date = todayString()
    savePrescription({
      date,
      dateKey: todayKey(),
      currentMood: curation?.moods?.[0] ?? '',
      desiredMood: curation?.desires?.[0] ?? '',
      movieId: favId, // tmdb- 접두사 id (다른 영화와 겹치지 않음)
      movieTitle: title,
      poster: poster || '',
    })
    // savePrescription의 id 규칙과 동일하게 만들어 작성 페이지로 넘깁니다.
    navigate('/diary/write', {
      state: {
        id: `${Date.now()}-${favId}`,
        movieTitle: title,
        poster: poster || '',
        date,
        entryId: null,
        rating: 0,
        note: '',
      },
    })
  }

  return (
    <div className="sd-overlay" onClick={onClose}>
      <div
        className="sd"
        role="dialog"
        aria-modal="true"
        aria-label={`${title} 상세 정보`}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="sd__close" onClick={onClose} aria-label="닫기">
          <X size={20} />
        </button>

        {/* 상단: 포스터 + 기본 정보 */}
        <div className="sd__top">
          <div className="sd__poster">
            {poster ? (
              <img src={poster} alt={`${title} 포스터`} />
            ) : (
              <span className="sd__poster-fallback">
                <Film size={30} strokeWidth={1.5} />
              </span>
            )}
          </div>

          <div className="sd__info">
            <h2 className="sd__title">{title}</h2>
            <p className="sd__meta">
              {[year, genre].filter(Boolean).join(' · ') || '정보 없음'}
            </p>

            {detail && (detail.runtime > 0 || detail.voteAverage > 0) && (
              <ul className="sd__facts">
                {detail.runtime > 0 && (
                  <li>
                    <Clock size={14} strokeWidth={2} /> {detail.runtime}분
                  </li>
                )}
                {detail.voteAverage > 0 && (
                  <li>
                    <Star size={14} strokeWidth={2} /> {detail.voteAverage}
                  </li>
                )}
              </ul>
            )}

            {detail?.tagline && <p className="sd__tagline">“{detail.tagline}”</p>}

            <div className="sd__actions">
              <button
                type="button"
                className={`sd__fav ${isFav ? 'sd__fav--on' : ''}`}
                aria-pressed={isFav}
                onClick={handleFav}
              >
                <Heart
                  size={16}
                  strokeWidth={2}
                  fill={isFav ? 'currentColor' : 'none'}
                />
                {isFav ? '즐겨찾기됨' : '즐겨찾기'}
              </button>
              <Button variant="secondary" onClick={handleDiary}>
                ✍️ 다이어리에 기록
              </Button>
            </div>
          </div>
        </div>

        {/* 줄거리 */}
        <section className="sd__section">
          <h3 className="sd__section-title">줄거리</h3>
          {loadingDetail ? (
            <p className="sd__dim">줄거리를 불러오는 중…</p>
          ) : summary ? (
            <p className="sd__summary">{summary}</p>
          ) : (
            <p className="sd__dim">등록된 줄거리가 없어요.</p>
          )}
        </section>

        {/* FEELM 감정 큐레이션 */}
        <section className="sd__curation">
          <h3 className="sd__curation-title">
            <span aria-hidden="true">💊</span> FEELM 감정 큐레이션
          </h3>

          {curation ? (
            <>
              {/* 장르로 자동 생성한 큐레이션임을 가볍게 안내 */}
              {curation.auto && (
                <p className="cur-auto-note">
                  장르를 바탕으로 FEELM이 추천하는 감정이에요.
                </p>
              )}
              {/* 어떤 기분일 때 추천하는지 */}
              {curation.moods?.length > 0 && (
                <div className="cur-block">
                  <p className="cur-block__label">이런 기분일 때 추천해요</p>
                  <div className="cur-chips">
                    {curation.moods.map((id) => {
                      const mood = MOODS.find((m) => m.id === id)
                      if (!mood) return null
                      return (
                        <span key={id} className="cur-chip cur-chip--mood">
                          <span aria-hidden="true">{EMOJI[id]}</span>
                          {mood.name}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* 추천 감정 키워드 (느끼고 싶은 감정 + 분위기 키워드) */}
              <div className="cur-block">
                <p className="cur-block__label">추천 감정 키워드</p>
                <div className="cur-chips">
                  {curation.desires?.map((id) => {
                    const d = DESIRES.find((x) => x.id === id)
                    if (!d) return null
                    return (
                      <span key={id} className="cur-chip cur-chip--desire">
                        <span aria-hidden="true">{EMOJI[id]}</span>
                        {d.name}
                      </span>
                    )
                  })}
                  {curation.keywords?.map((k) => (
                    <span key={k} className="cur-chip cur-chip--key">
                      #{k}
                    </span>
                  ))}
                </div>
              </div>

              {/* 추천 이유 */}
              {curation.reason && (
                <div className="cur-block">
                  <p className="cur-block__label">이 감정에 추천하는 이유</p>
                  <p className="cur-reason">{curation.reason}</p>
                </div>
              )}

              {/* 짧은 처방 메시지 */}
              {curation.message && (
                <div className="cur-msg">
                  <span className="cur-msg__tag">💌 오늘의 처방</span>
                  <p className="cur-msg__text">{curation.message}</p>
                </div>
              )}
            </>
          ) : (
            // 큐레이션이 아직 없는 영화 안내
            <div className="cur-empty">
              <span className="cur-empty__icon" aria-hidden="true">
                🌱
              </span>
              <p className="cur-empty__title">
                아직 이 영화의 감정 큐레이션이 준비되지 않았어요.
              </p>
              <p className="cur-empty__sub">
                FEELM이 한 편 한 편 마음을 담아 큐레이션을 채워 가고 있어요.
                조금만 기다려 주세요!
              </p>
            </div>
          )}
        </section>
      </div>

      {/* 안내 토스트 */}
      {toast && (
        <div className="sd-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  )
}
