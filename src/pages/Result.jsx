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

  // 포스터 주소는 movies.js에 이미 들어 있으므로 그대로 사용합니다.
  const moviesWithPoster = movies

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

  // "이 영화로 처방받기": 고른 영화 + 감정 정보를 들고 처방전 페이지로 이동합니다.
  // 처방전 페이지에서 "약 짓는 중" 로딩 후 종이 처방전을 보여 줍니다.
  function handlePrescribe(movie) {
    navigate('/prescription', {
      state: {
        currentMood: currentMoodId,
        desiredMood: desiredMoodId,
        movieId: movie.id,
      },
    })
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

        <p className="result__pick-hint">
          마음에 드는 영화의 <strong>이 영화로 처방받기</strong>를 누르면
          오늘의 영화 처방전을 받을 수 있어요.
        </p>

        {/* 추천 영화 3편 (포스터 주소가 덧씌워진 목록 사용) */}
        <section className="result__movies" aria-label="추천 영화">
          {moviesWithPoster.map((movie, index) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isBest={index === 0} // 첫 번째는 BEST PICK
              onClick={() => setDetailMovie(movie)}
              onPrescribe={handlePrescribe}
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
