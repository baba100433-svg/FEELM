import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Search, Film, X as XIcon } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import Button from '../components/Button.jsx'
import { MOODS } from '../data/moods.js'
import { DESIRES } from '../data/desires.js'
import { addUserMovie, isUserMovieRegistered } from '../services/userStore.js'
import { searchMovies, hasTmdbKey } from '../services/tmdb.js'
import { EMOJI } from '../components/MoodCard.jsx'
import './AddMovie.css'

// 내가 추천하고 싶은 영화를 등록하는 페이지입니다.
// 흐름: 입력 폼 → (등록) → "등록 중" 로딩 → "온도가 올랐어요" 축하 화면
export default function AddMovie() {
  const navigate = useNavigate()
  const location = useLocation()

  // 화면 단계: 'form'(입력) → 'loading'(등록 처리) → 'done'(완료)
  const [phase, setPhase] = useState('form')

  const [savedMovie, setSavedMovie] = useState(null)

  // 검색 관련 상태
  // 검색 페이지에서 "직접 등록하기"로 넘어왔다면 그때 친 검색어로 시작합니다.
  const [query, setQuery] = useState(location.state?.query ?? '') // 검색창에 친 글자
  const [results, setResults] = useState([]) // 검색 후보 목록
  const [searching, setSearching] = useState(false)
  const [picked, setPicked] = useState(null) // 사용자가 고른 영화(자동 입력 정보)
  const [dupPopup, setDupPopup] = useState(false) // 이미 등록된 영화 안내 팝업

  // 직접 입력(수동) 모드: TMDB 검색에 없는 영화(예: 듄)를 손으로 적을 때 씁니다.
  const [manualMode, setManualMode] = useState(false)
  const [manual, setManual] = useState({ title: '', year: '', genre: '' })

  // 감정 선택
  const [moods, setMoods] = useState([]) // 현재 기분 id 목록
  const [desires, setDesires] = useState([]) // 원하는 감정 id 목록
  const [error, setError] = useState('')

  // 검색 요청이 겹칠 때 "마지막 요청 결과만" 반영하기 위한 표식
  const reqIdRef = useRef(0)

  // 검색창 입력이 멈추면(디바운스 350ms) TMDB에 검색합니다.
  // 이미 영화를 고른 상태면 검색하지 않습니다.
  useEffect(() => {
    if (picked || manualMode) return
    const q = query.trim()
    if (q.length < 1) {
      setResults([])
      setSearching(false)
      return
    }

    setSearching(true)
    const myReq = ++reqIdRef.current
    const timer = setTimeout(async () => {
      const found = await searchMovies(q)
      // 더 최신 검색이 시작됐다면 이 결과는 버립니다(경쟁 상태 방지).
      if (myReq !== reqIdRef.current) return
      setResults(found)
      setSearching(false)
    }, 350)

    return () => clearTimeout(timer)
  }, [query, picked, manualMode])

  // 후보가 이미 등록된 영화인지 확인하는 도우미
  function isRegistered(movie) {
    return isUserMovieRegistered({
      tmdbId: movie.tmdbId,
      title: movie.title,
      year: movie.year,
    })
  }

  // 후보 하나를 고릅니다.
  // 이미 등록한 영화면 선택하지 않고 안내 팝업을 띄웁니다.
  function handlePick(movie) {
    if (isRegistered(movie)) {
      setDupPopup(true)
      return
    }
    setPicked(movie)
    setResults([])
    setQuery('')
    setError('')
  }

  // 고른 영화를 취소하고 다시 검색할 수 있게 합니다.
  function clearPick() {
    setPicked(null)
    setQuery('')
    setManualMode(false)
    setManual({ title: '', year: '', genre: '' })
  }

  // 직접 입력 모드로 전환합니다. 검색창에 친 글자가 있으면 제목 칸에 옮겨 줍니다.
  function openManual() {
    setManualMode(true)
    setResults([])
    setManual((m) => ({ ...m, title: m.title || query.trim() }))
  }

  // 직접 입력한 내용을 "고른 영화"로 확정합니다. (포스터/줄거리는 없음)
  function confirmManual() {
    const title = manual.title.trim()
    if (!title) {
      setError('영화 제목을 입력해 주세요.')
      return
    }
    setPicked({
      tmdbId: null, // 수동 입력이라 TMDB id가 없습니다.
      title,
      year: manual.year.trim(),
      genre: manual.genre.trim(),
      poster: '',
      summary: '',
      isManual: true,
    })
    setManualMode(false)
    setError('')
  }

  // 태그(기분/감정) 선택 토글
  function toggleIn(list, setList, id) {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (!picked) {
      setError('추천할 영화를 검색해서 골라 주세요.')
      return
    }
    if (moods.length === 0 && desires.length === 0) {
      setError('어떤 마음일 때 볼 영화인지, 기분이나 감정을 하나 이상 골라 주세요.')
      return
    }

    // 중복 영화는 등록하지 않고 안내만 합니다.
    const result = addUserMovie({
      tmdbId: picked.tmdbId,
      title: picked.title,
      year: picked.year,
      genre: picked.genre,
      summary: picked.summary,
      // 추천 이유는 줄거리를 간단히 활용합니다(별도 입력 없이).
      reason: picked.summary || `${picked.title} 을(를) 추천해요.`,
      poster: picked.poster,
      moods,
      desires,
      // 분위기 태그는 선택한 감정 이름을 그대로 활용합니다.
      moodTags: desires
        .map((id) => DESIRES.find((d) => d.id === id)?.name)
        .filter(Boolean),
    })

    if (!result.added) {
      setError('이미 등록한 영화예요. 다른 영화를 골라 주세요.')
      return
    }

    setError('')
    setPhase('loading')
    // 저장은 끝났고, 연출을 위해 잠깐 로딩을 보여 준 뒤 완료 화면으로.
    setTimeout(() => {
      setSavedMovie(result.movie)
      setPhase('done')
    }, 1500)
  }

  // ───────── 로딩 화면: "등록 중" ─────────
  if (phase === 'loading') {
    return (
      <div className="add-page">
        <Navbar />
        <div className="add-loading" role="status" aria-live="polite">
          <div className="add-loading__film" aria-hidden="true">
            🎬
          </div>
          <p className="add-loading__text">추천을 등록하고 있어요</p>
          <p className="add-loading__sub">
            다른 사람에게 닿을 영화 한 편을 올리는 중…
          </p>
        </div>
      </div>
    )
  }

  // ───────── 완료 화면: "온도가 올랐어요" ─────────
  if (phase === 'done') {
    return (
      <div className="add-page">
        <Navbar />
        <div className="add-done">
          <div className="add-done__badge" aria-hidden="true">
            🎉
          </div>
          <h1 className="add-done__title">추천이 등록되었어요!</h1>
          <p className="add-done__movie">
            «{savedMovie?.title}» 을(를) 추천 목록에 담았어요.
          </p>
          <p className="add-done__hint">
            이제 같은 감정으로 추천받을 때 이 영화가 함께 나와요.
          </p>

          <div className="add-done__actions">
            <Button variant="ghost" onClick={() => navigate('/profile')}>
              내 프로필에서 보기
            </Button>
            <Button variant="primary" onClick={() => navigate('/select')}>
              영화 추천받으러 가기 →
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // ───────── 입력 폼 화면 ─────────
  return (
    <div className="add-page">
      <Navbar />

      <main className="add">
        <header className="add__header">
          <h1 className="add__title">🎬 추천 영화 등록</h1>
          <p className="add__subtitle">
            영화 제목을 검색해 고르면 정보가 자동으로 채워져요. 어떤 마음일 때
            보면 좋은지 감정만 골라 주세요.
          </p>
        </header>

        <form className="add__form" onSubmit={handleSubmit}>
          {/* 1) 영화 검색 / 선택 */}
          <div className="add__field">
            <span className="add__label">
              추천할 영화 <b className="add__req">*</b>
            </span>

            {picked ? (
              // 고른 영화 미리보기 (자동 입력된 정보)
              <div className="add__picked">
                <div className="add__picked-poster">
                  {picked.poster ? (
                    <img src={picked.poster} alt={`${picked.title} 포스터`} />
                  ) : (
                    <Film size={22} strokeWidth={1.5} />
                  )}
                </div>
                <div className="add__picked-info">
                  <h3 className="add__picked-title">{picked.title}</h3>
                  <p className="add__picked-meta">
                    {[picked.year, picked.genre].filter(Boolean).join(' · ') ||
                      '정보 없음'}
                  </p>
                  {picked.summary && (
                    <p className="add__picked-summary">{picked.summary}</p>
                  )}
                </div>
                <button
                  type="button"
                  className="add__picked-clear"
                  onClick={clearPick}
                  aria-label="다시 검색"
                  title="다시 검색"
                >
                  <XIcon size={18} />
                </button>
              </div>
            ) : manualMode ? (
              // 직접 입력 모드: 검색에 안 나오는 영화를 손으로 적습니다.
              <div className="add__manual">
                <input
                  className="add__input"
                  type="text"
                  value={manual.title}
                  placeholder="영화 제목 (예: 듄)"
                  onChange={(e) =>
                    setManual((m) => ({ ...m, title: e.target.value }))
                  }
                  autoComplete="off"
                  autoFocus
                />
                <div className="add__manual-row">
                  <input
                    className="add__input"
                    type="text"
                    value={manual.year}
                    placeholder="개봉 연도 (선택, 예: 2021)"
                    inputMode="numeric"
                    onChange={(e) =>
                      setManual((m) => ({ ...m, year: e.target.value }))
                    }
                    autoComplete="off"
                  />
                  <input
                    className="add__input"
                    type="text"
                    value={manual.genre}
                    placeholder="장르 (선택, 예: SF · 모험)"
                    onChange={(e) =>
                      setManual((m) => ({ ...m, genre: e.target.value }))
                    }
                    autoComplete="off"
                  />
                </div>
                <p className="add__manual-hint">
                  포스터와 줄거리는 자동으로 채워지지 않아요.
                </p>
                <div className="add__manual-actions">
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => {
                      setManualMode(false)
                      setError('')
                    }}
                  >
                    검색으로 돌아가기
                  </Button>
                  <Button variant="primary" type="button" onClick={confirmManual}>
                    이 영화로 등록
                  </Button>
                </div>
              </div>
            ) : (
              // 검색창 + 후보 목록
              <div className="add__search">
                <span className="add__search-icon" aria-hidden="true">
                  <Search size={18} />
                </span>
                <input
                  className="add__input add__search-input"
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
                />

                {/* 후보 드롭다운 */}
                {(searching || results.length > 0) && (
                  <ul className="add__results">
                    {searching && (
                      <li className="add__result add__result--info">
                        검색 중…
                      </li>
                    )}
                    {!searching &&
                      results.map((m) => {
                        const registered = isRegistered(m)
                        return (
                          <li key={m.tmdbId}>
                            <button
                              type="button"
                              className={`add__result ${
                                registered ? 'add__result--done' : ''
                              }`}
                              onClick={() => handlePick(m)}
                            >
                              <span className="add__result-poster">
                                {m.poster ? (
                                  <img src={m.poster} alt="" />
                                ) : (
                                  <Film size={16} strokeWidth={1.5} />
                                )}
                              </span>
                              <span className="add__result-text">
                                <b>{m.title}</b>
                                <small>
                                  {[m.year, m.genre]
                                    .filter(Boolean)
                                    .join(' · ') || '정보 없음'}
                                </small>
                              </span>
                              {registered && (
                                <span className="add__result-badge">
                                  등록됨
                                </span>
                              )}
                            </button>
                          </li>
                        )
                      })}
                    {!searching &&
                      results.length === 0 &&
                      query.trim().length >= 1 && (
                        <li className="add__result add__result--info">
                          검색 결과가 없어요.
                        </li>
                      )}
                  </ul>
                )}
              </div>
            )}

            {/* 검색/수동 모드가 아닐 때(=검색 중)만 "직접 입력" 안내를 보여 줍니다. */}
            {!picked && !manualMode && (
              <button
                type="button"
                className="add__manual-link"
                onClick={openManual}
              >
                찾는 영화가 없나요? 직접 입력하기
              </button>
            )}
          </div>

          {/* 2) 기분 태그 */}
          <div className="add__field">
            <span className="add__label">
              이런 기분일 때 (현재 기분)
            </span>
            <div className="add__tags">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`add__tag ${
                    moods.includes(m.id) ? 'add__tag--on' : ''
                  }`}
                  onClick={() => toggleIn(moods, setMoods, m.id)}
                >
                  <span className="add__tag-icon" aria-hidden="true">
                    {EMOJI[m.id]}
                  </span>
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          {/* 3) 감정 태그 */}
          <div className="add__field">
            <span className="add__label">
              이런 감정을 느끼고 싶을 때 (원하는 감정)
            </span>
            <div className="add__tags">
              {DESIRES.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`add__tag ${
                    desires.includes(d.id) ? 'add__tag--on' : ''
                  }`}
                  onClick={() => toggleIn(desires, setDesires, d.id)}
                >
                  <span className="add__tag-icon" aria-hidden="true">
                    {EMOJI[d.id]}
                  </span>
                  {d.name}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="add__error">{error}</p>}

          <div className="add__actions">
            <Button variant="ghost" onClick={() => navigate(-1)} type="button">
              취소
            </Button>
            <Button variant="primary" type="submit">
              추천 등록하기
            </Button>
          </div>
        </form>
      </main>

      {/* 이미 등록된 영화 안내 팝업 */}
      {dupPopup && (
        <div
          className="add-popup-overlay"
          onClick={() => setDupPopup(false)}
        >
          <div
            className="add-popup"
            role="alertdialog"
            aria-modal="true"
            aria-label="이미 등록된 영화 안내"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="add-popup__icon" aria-hidden="true">
              🎬
            </div>
            <p className="add-popup__title">이미 등록된 영화입니다.</p>
            <p className="add-popup__text">다른 영화를 골라 주세요.</p>
            <Button variant="primary" onClick={() => setDupPopup(false)}>
              확인
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
