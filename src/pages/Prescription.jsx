import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { MOODS } from '../data/moods.js'
import { DESIRES } from '../data/desires.js'
import { buildPrescriptionCard, findMovie } from '../data/recommend.js'
import {
  savePrescription,
  recordPrescriptionShare,
} from '../services/userStore.js'
import Button from '../components/Button.jsx'
import Logo from '../components/Logo.jsx'
import './Prescription.css'

// 처방전 화면에서 선택을 잠깐 저장/복원하는 키.
// (Result 페이지와 별개로, 처방전에서 새로고침해도 내용이 유지되게 함)
const STORAGE_KEY = 'feelm.prescription'

function savePick(pick) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pick))
  } catch {
    // 저장이 막혀 있어도 앱이 멈추지 않도록 조용히 넘어갑니다.
  }
}

function loadPick() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// 오늘 날짜를 "2025. 03. 14." 형태로 만듭니다. (처방전 발행일 느낌)
function todayString() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}. ${p(d.getMonth() + 1)}. ${p(d.getDate())}.`
}

// 다이어리 달력에서 날짜를 맞추기 위한 안정적인 키(YYYY-MM-DD).
function todayKey() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// 현재 기분 id별 귀여운 이모지
const MOOD_EMOJI = {
  happy: '😊',
  tired: '😮‍💨',
  sad: '🥺',
  angry: '😤',
  excited: '😍',
  calm: '😌',
  lonely: '🧸',
  anxious: '🌧️',
}

// 원하는 감정 id별 귀여운 이모지
const DESIRE_EMOJI = {
  comfort: '🤗',
  healing: '🍃',
  joy: '😆',
  thrill: '💓',
  courage: '🔥',
  catharsis: '💧',
  inspiration: '💡',
  excitement: '⚡',
}

// 오늘의 영화 처방전 페이지
// 흐름: "약 짓는 중" 로딩(2초) → 다이어리 느낌 처방전 짠!
export default function Prescription() {
  const navigate = useNavigate()
  const location = useLocation()

  // 1) 전달받은 선택 정보 가져오기 (없으면 sessionStorage에서 복원)
  const fromState = location.state
  const fromStorage = loadPick()
  const pick = fromState || fromStorage

  const currentMoodId = pick?.currentMood
  const desiredMoodId = pick?.desiredMood
  const movieId = pick?.movieId

  // 넘어온 값이 있으면 새로고침 대비로 저장해 둡니다.
  useEffect(() => {
    if (fromState) savePick(fromState)
  }, [fromState])

  // 2) "약 짓는 중" 로딩 상태. 처음엔 true → 2초 뒤 false(처방전 공개).
  //    프로필에서 "다시 보기"로 들어온 경우(skipLoading)엔 로딩을 건너뜁니다.
  const skipLoading = pick?.skipLoading === true
  const [loading, setLoading] = useState(!skipLoading)

  // 저장/공유 후 사용자에게 보여 줄 짧은 안내 메시지
  const [toast, setToast] = useState('')
  // 토스트에 "프로필 보기" 버튼을 함께 보여 줄지
  const [toastLink, setToastLink] = useState(false)

  useEffect(() => {
    if (skipLoading) {
      setLoading(false)
      return
    }
    if (!currentMoodId || !desiredMoodId || !movieId) {
      setLoading(false)
      return
    }
    const timer = setTimeout(() => setLoading(false), 2000)
    return () => clearTimeout(timer)
  }, [currentMoodId, desiredMoodId, movieId, skipLoading])

  // 3) 화면에 쓸 데이터 조립
  const currentMood = MOODS.find((m) => m.id === currentMoodId)
  const desiredMood = DESIRES.find((d) => d.id === desiredMoodId)
  const movie = findMovie(movieId)
  const prescription = buildPrescriptionCard(currentMoodId, desiredMoodId, movie)

  // 안내 메시지를 잠깐 띄웁니다.
  // withLink가 true면 "프로필 보기" 버튼을 함께 보여 주고, 더 오래 유지합니다.
  function showToast(message, withLink = false) {
    setToast(message)
    setToastLink(withLink)
    setTimeout(() => setToast(''), withLink ? 5000 : 2400)
  }

  // "처방전 저장": 현재 처방전을 내 프로필(localStorage)에 저장합니다.
  function handleSave() {
    const result = savePrescription({
      date: todayString(),
      dateKey: todayKey(), // 다이어리 달력 매칭용 (YYYY-MM-DD)
      currentMood: currentMoodId,
      desiredMood: desiredMoodId,
      movieId: movie.id,
      movieTitle: movie.title,
      poster: movie.poster || '',
    })
    if (result.alreadyExists) {
      showToast('이미 저장한 처방전이에요 💾', true)
    } else {
      showToast('처방전을 저장했어요! 💊', true)
    }
  }

  // "처방전 공유": 공유 API가 있으면 공유창을, 없으면 링크를 복사합니다.
  // 어느 쪽이든 "추천을 나눈 행동"으로 기록해 공감 온도를 올립니다.
  async function handleShare() {
    const shareText = `FEELM이 추천한 오늘의 영화 처방: ${movie.title} (${movie.year})\n${movie.oneLiner}`
    const shareData = { title: 'FEELM 오늘의 영화 처방', text: shareText }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
        recordPrescriptionShare()
        showToast('추천을 공유했어요! 공감 온도가 올랐어요 🔥')
        return
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText)
        recordPrescriptionShare()
        showToast('추천 내용을 복사했어요! 공감 온도가 올랐어요 🔥')
        return
      }
      showToast('이 브라우저에서는 공유를 지원하지 않아요')
    } catch {
      // 사용자가 공유창을 닫으면(취소) 온도를 올리지 않고 조용히 넘어갑니다.
    }
  }

  // 정보가 부족하면(직접 주소로 들어온 경우) 안내만 보여 줍니다.
  if (!currentMood || !desiredMood || !movie) {
    return (
      <div className="rx-page">
        <div className="rx-empty">
          <p>처방 정보를 찾을 수 없어요. 감정 선택부터 다시 해 주세요.</p>
          <Button variant="primary" onClick={() => navigate('/select')}>
            감정 선택하러 가기 →
          </Button>
        </div>
      </div>
    )
  }

  // 로딩 화면: "약 짓는 중"
  if (loading) {
    return (
      <div className="rx-page">
        <div className="rx-loading" role="status" aria-live="polite">
          <div className="rx-loading__bubble" aria-hidden="true">
            <span className="rx-loading__pill rx-loading__pill--1" />
            <span className="rx-loading__pill rx-loading__pill--2" />
            <span className="rx-loading__pill rx-loading__pill--3" />
          </div>
          <p className="rx-loading__text">처방전을 짓고 있어요</p>
          <p className="rx-loading__sub">
            {currentMood.name} {MOOD_EMOJI[currentMoodId]} 에 딱 맞는 한 편을
            고르는 중…
          </p>
        </div>
      </div>
    )
  }

  // 처방전 화면 (다이어리 / 라인 노트 느낌)
  return (
    <div className="rx-page">
      <article className="rx-note" aria-label="오늘의 영화 처방전">
        {/* 바인더 링 구멍 (왼쪽) */}
        <div className="rx-note__rings" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="rx-note__ring" />
          ))}
        </div>

        <div className="rx-note__inner">
          {/* 머리말: 로고(컷아웃 레터링) + 노랑 태그 */}
          <header className="rx-head">
            <div className="rx-head__logo">
              <Logo />
            </div>
            <span className="rx-tag">
              오늘의
              <br />
              처방전 💊
            </span>
          </header>

          {/* 발행일 */}
          <p className="rx-date">📅 {todayString()}</p>

          {/* 진단: 현재 상태 → 원하는 효능 (형광펜 하이라이트) */}
          <div className="rx-diag">
            <p className="rx-diag__row">
              <span className="rx-q">지금 기분은</span>{' '}
              <mark className="rx-hl rx-hl--sky">
                {currentMood.name} {MOOD_EMOJI[currentMoodId]}
              </mark>
            </p>
            <p className="rx-diag__row">
              <span className="rx-q">느끼고 싶은 건</span>{' '}
              <mark className="rx-hl rx-hl--yellow">
                {desiredMood.name} {DESIRE_EMOJI[desiredMoodId]}
              </mark>
            </p>
          </div>

          {/* 진단 소견 (손편지 느낌) */}
          <div className="rx-memo">
            <p className="rx-memo__label">💬 진단 소견</p>
            <p>{prescription.moodLine}</p>
            <p>{prescription.desireLine}</p>
          </div>

          {/* 처방 영화: 폴라로이드 + 설명 */}
          <section className="rx-rx">
            <p className="rx-rx__label">💊 오늘의 처방 영화</p>

            <div className="rx-rx__body">
              {/* 폴라로이드 (테이프로 붙인 느낌, 살짝 기울임) */}
              <figure className="rx-polaroid">
                <span className="rx-tape" aria-hidden="true" />
                <div className="rx-polaroid__img">
                  {movie.poster && (
                    <img
                      src={movie.poster}
                      alt={`${movie.title} 포스터`}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  )}
                </div>
                <figcaption className="rx-polaroid__cap">
                  {movie.title}
                </figcaption>
              </figure>

              <div className="rx-rx__info">
                <h2 className="rx-rx__title">{movie.title}</h2>
                <p className="rx-rx__meta">
                  {movie.year} · {movie.genre}
                </p>
                <ul className="rx-rx__dosage">
                  <li>⏰ 조용한 밤, 1일 1편</li>
                  <li>✨ 효능 · {desiredMood.desc}</li>
                </ul>
              </div>
            </div>

            {/* 복용 안내 (추천 이유) */}
            <div className="rx-reason">
              <span className="rx-reason__label">복용 안내</span>
              <p>{movie.reason}</p>
            </div>
          </section>

          {/* 서명 / 도장 */}
          <footer className="rx-foot">
            <span className="rx-foot__sign">FEELM ♡ 무드 큐레이터</span>
            <span className="rx-stamp">OK!</span>
          </footer>
        </div>
      </article>

      {/* 저장/공유 버튼 */}
      <div className="rx-actions">
        <Button variant="primary" onClick={handleSave}>
          💾 처방전 저장하기
        </Button>
        <Button variant="secondary" onClick={handleShare}>
          🔗 추천 공유하기
        </Button>
      </div>

      {/* 하단 동작 버튼 */}
      <div className="rx-actions">
        <Button variant="ghost" onClick={() => navigate('/result')}>
          ← 추천으로 돌아가기
        </Button>
        <Button variant="ghost" onClick={() => navigate('/select')}>
          다시 처방받기
        </Button>
      </div>

      {/* 저장/공유 안내 토스트 */}
      {toast && (
        <div className="rx-toast" role="status" aria-live="polite">
          <span>{toast}</span>
          {toastLink && (
            <button
              type="button"
              className="rx-toast__btn"
              onClick={() => navigate('/profile')}
            >
              프로필 보기 →
            </button>
          )}
        </div>
      )}
    </div>
  )
}
