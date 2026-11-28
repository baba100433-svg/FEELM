import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import StepIndicator from '../components/StepIndicator.jsx'
import MovieCard from '../components/MovieCard.jsx'
import MovieModal from '../components/MovieModal.jsx'
import Button from '../components/Button.jsx'
import { MOODS } from '../data/moods.js'
import { DESIRES } from '../data/desires.js'
import { recommendMovies, buildPrescription } from '../data/recommend.js'
import { fetchPostersForMovies } from '../services/tmdb.js'
import './Result.css'
import './MoodSelect.css' // 공통 레이아웃(.mood-page 등) 재사용

const STEPS = ['현재 기분', '원하는 감정', '추천 결과']

// 선택한 감정을 브라우저(sessionStorage)에 잠깐 저장/복원하는 도우미.
// → 결과 페이지에서 새로고침을 해도 선택이 사라지지 않게 합니다.
//   (sessionStorage는 탭을 닫으면 지워지는 임시 저장소입니다.)
const STORAGE_KEY = 'feelm.selection'

function saveSelection(selection) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(selection))
  } catch {
    // 저장이 막혀 있어도 앱이 멈추지 않도록 조용히 넘어갑니다.
  }
}

function loadSelection() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// 3단계: 영화 추천 결과 페이지
export default function Result() {
  const navigate = useNavigate()
  const location = useLocation()

  // 1) 선택한 감정 가져오기
  //    - 보통은 2단계에서 navigate state로 넘어옵니다.
  //    - 새로고침 등으로 state가 없으면 sessionStorage에서 복원합니다.
  const fromState = location.state
  const fromStorage = loadSelection()
  const selection = fromState || fromStorage

  const currentMoodId = selection?.currentMood
  const desiredMoodId = selection?.desiredMood

  // 넘어온 값이 있으면 다음 새로고침을 대비해 저장해 둡니다.
  useEffect(() => {
    if (fromState) saveSelection(fromState)
  }, [fromState])

  // id를 사람이 읽을 이름으로 변환 (메시지/안내용)
  const currentMood = MOODS.find((m) => m.id === currentMoodId)
  const desiredMood = DESIRES.find((d) => d.id === desiredMoodId)

  // 2) 추천 영화 상태.
  //    처음 화면이 뜰 때 한 번 추천을 계산해 넣습니다.
  //    (lazy initializer: () => ... 는 최초 1회만 실행됩니다.)
  const [movies, setMovies] = useState(() =>
    currentMoodId && desiredMoodId
      ? recommendMovies(currentMoodId, desiredMoodId, 3)
      : []
  )

  // 3) 상세보기 모달에서 보여 줄 영화 (null이면 닫힘)
  const [detailMovie, setDetailMovie] = useState(null)

  // 4) TMDB에서 받아온 포스터 주소 보관함: { 영화id: 포스터URL }
  const [posterMap, setPosterMap] = useState({})

  // 추천 영화(movies)가 바뀔 때마다 TMDB에서 포스터를 가져옵니다.
  // 키가 없거나 실패하면 posterMap이 비어, 기존 대체 배경이 그대로 보입니다.
  useEffect(() => {
    if (movies.length === 0) return
    let cancelled = false // 화면을 떠나면 결과를 버리기 위한 표시
    fetchPostersForMovies(movies).then((map) => {
      if (!cancelled) setPosterMap((prev) => ({ ...prev, ...map }))
    })
    return () => {
      cancelled = true
    }
  }, [movies])

  // 추천 영화에 TMDB 포스터 주소를 덧씌운 목록을 만듭니다.
  // 우선순위: TMDB 포스터 → movies.js의 로컬 경로(poster) → (둘 다 없으면 대체 배경)
  const moviesWithPoster = movies.map((movie) => ({
    ...movie,
    poster: posterMap[movie.id] || movie.poster,
  }))

  // "다른 영화 추천받기": 지금 보이는 3편을 제외하고 다시 추천합니다.
  // 제외 후 남은 영화가 모자라면 제외 목록을 비워 처음부터 다시 돌립니다.
  function handleReroll() {
    const currentIds = movies.map((m) => m.id)
    let next = recommendMovies(currentMoodId, desiredMoodId, 3, currentIds)
    if (next.length < 3) {
      next = recommendMovies(currentMoodId, desiredMoodId, 3)
    }
    setMovies(next)
  }

  // 감정 선택 정보가 아예 없으면(직접 주소로 들어온 경우) 안내만 보여 줍니다.
  if (!currentMood || !desiredMood) {
    return (
      <div className="mood-page">
        <Navbar />
        <div className="mood-page__stepper">
          <StepIndicator steps={STEPS} currentStep={3} />
        </div>
        <main className="mood-page__content">
          <h1 className="mood-page__title">오늘의 영화 처방</h1>
          <p className="mood-page__subtitle">
            감정 선택 정보가 없어요. 처음부터 다시 선택해 주세요.
          </p>
          <div className="mood-page__actions">
            <Button variant="primary" onClick={() => navigate('/select')}>
              감정 선택하러 가기 →
            </Button>
          </div>
        </main>
      </div>
    )
  }

  // 조합에 맞는 처방 메시지 (두 줄)
  const prescription = buildPrescription(currentMoodId, desiredMoodId)

  return (
    <div className="mood-page">
      <Navbar />

      <div className="mood-page__stepper">
        <StepIndicator steps={STEPS} currentStep={3} />
      </div>

      <main className="mood-page__content">
        {/* 오늘의 처방 메시지 */}
        <p className="result__eyebrow">오늘의 영화 처방</p>
        <h1 className="mood-page__title">
          {currentMood.name} → {desiredMood.name}
        </h1>
        <div className="result__prescription">
          {/* 메시지는 줄바꿈(\n)이 포함돼 있어 줄 단위로 나눠 그립니다. */}
          {prescription.split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

        {/* 추천 영화 3편 (포스터 주소가 덧씌워진 목록 사용) */}
        <section className="result__movies" aria-label="추천 영화">
          {moviesWithPoster.map((movie, index) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isBest={index === 0} // 첫 번째는 BEST PICK
              onClick={() => setDetailMovie(movie)}
            />
          ))}
        </section>

        {/* 하단 버튼 */}
        <div className="mood-page__actions mood-page__actions--split">
          <Button variant="ghost" onClick={() => navigate('/select')}>
            감정 다시 선택하기
          </Button>
          <Button variant="primary" onClick={handleReroll}>
            다른 영화 추천받기 ↻
          </Button>
        </div>
      </main>

      {/* 상세보기 모달 (detailMovie가 있을 때만 보임) */}
      <MovieModal movie={detailMovie} onClose={() => setDetailMovie(null)} />
    </div>
  )
}
