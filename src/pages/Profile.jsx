import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Heart, Film, Trash2, X, Pencil, Plus } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import MovieModal from '../components/MovieModal.jsx'
import Button from '../components/Button.jsx'
import { MOODS } from '../data/moods.js'
import { DESIRES } from '../data/desires.js'
import { findMovie } from '../data/recommend.js'
import {
  removePrescription,
  toggleFavorite,
  setNickname,
  removeUserMovie,
  BASE_TEMPERATURE,
} from '../services/userStore.js'
import {
  useTemperature,
  useSavedPrescriptions,
  useFavoriteIds,
  useNickname,
  useUserMovies,
} from '../hooks/useUserStore.js'
import './Profile.css'

// 공감 온도에 따라 색/기분 이모지/한 줄 설명을 정합니다.
// (당근마켓 매너온도처럼, 높을수록 "따뜻한" 색으로 변합니다.)
function temperatureFace(temp) {
  if (temp >= 60) return { emoji: '🔥', label: '아주 따뜻해요', color: '#ff5b4d' }
  if (temp >= 45) return { emoji: '😄', label: '따뜻해요', color: '#ff8a3d' }
  if (temp >= 38) return { emoji: '🙂', label: '훈훈해요', color: '#ffb02e' }
  return { emoji: '😊', label: '기본 온도예요', color: '#7bc47f' }
}

export default function Profile() {
  const navigate = useNavigate()
  const location = useLocation()

  // 주소에 #saved-prescriptions / #favorites 가 있으면 그 섹션으로 스크롤
  useEffect(() => {
    if (!location.hash) return
    const el = document.getElementById(location.hash.slice(1))
    if (el) {
      // 레이아웃이 그려진 뒤 스크롤
      setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 50)
    }
  }, [location.hash])

  // 세 가지 데이터를 localStorage에서 실시간 구독합니다.
  const temperature = useTemperature()
  const savedPrescriptions = useSavedPrescriptions()
  const favoriteIds = useFavoriteIds()
  const nickname = useNickname()
  const userMovies = useUserMovies()

  // 닉네임 편집 상태 (편집 중일 때만 입력창을 보여 줍니다.)
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState('')

  // 삭제 확인 팝업에 띄울 처방전 (null이면 닫힘)
  const [deleteTarget, setDeleteTarget] = useState(null)

  function confirmDelete() {
    if (deleteTarget) removePrescription(deleteTarget.id)
    setDeleteTarget(null)
  }

  function startEditName() {
    setNameDraft(nickname)
    setEditingName(true)
  }

  function saveName() {
    setNickname(nameDraft) // 빈 값이면 store가 '게스트'로 처리
    setEditingName(false)
  }

  // 저장한 처방전을 더블클릭하면 처방전 화면으로 다시 열어 줍니다.
  // 처방전 페이지는 location.state의 currentMood/desiredMood/movieId를 읽습니다.
  function openPrescription(rx) {
    navigate('/prescription', {
      state: {
        currentMood: rx.currentMood,
        desiredMood: rx.desiredMood,
        movieId: rx.movieId,
        skipLoading: true, // 다시 보기는 "약 짓는 중" 로딩을 건너뜀
      },
    })
  }

  // "저장한 처방전"에는 실제 처방전만 보여 줍니다.
  // 검색 후 다이어리에만 기록한 항목(source==='diary')은 처방이 아니므로 제외합니다.
  // (그 기록은 '나의 무비 다이어리'에서 볼 수 있습니다.)
  const prescriptions = savedPrescriptions.filter((rx) => rx.source !== 'diary')

  // 즐겨찾기 id → 실제 영화 데이터로 변환 (없는 id는 걸러냄)
  const favoriteMovies = favoriteIds.map((id) => findMovie(id)).filter(Boolean)

  // 상세보기 모달에서 보여 줄 영화
  const [detailMovie, setDetailMovie] = useState(null)

  // 온도 막대: 기본 36.5℃에서 100℃까지를 0~100%로 환산 (막대 길이용)
  const face = temperatureFace(temperature)
  const barPercent = Math.min(
    100,
    Math.max(
      0,
      ((temperature - BASE_TEMPERATURE) / (100 - BASE_TEMPERATURE)) * 100
    )
  )

  // id → 이름 변환 도우미
  const moodName = (id) => MOODS.find((m) => m.id === id)?.name || id
  const desireName = (id) => DESIRES.find((d) => d.id === id)?.name || id

  return (
    <div className="profile-page">
      <Navbar />

      <main className="profile">
        <header className="profile__header">
          {editingName ? (
            <form
              className="profile__name-edit"
              onSubmit={(e) => {
                e.preventDefault()
                saveName()
              }}
            >
              <input
                className="profile__name-input"
                type="text"
                value={nameDraft}
                maxLength={20}
                autoFocus
                placeholder="닉네임 (최대 20자)"
                onChange={(e) => setNameDraft(e.target.value)}
                aria-label="닉네임 입력"
              />
              <button type="submit" className="profile__name-save">
                저장
              </button>
              <button
                type="button"
                className="profile__name-cancel"
                onClick={() => setEditingName(false)}
              >
                취소
              </button>
            </form>
          ) : (
            <h1 className="profile__title">
              {nickname}
              <button
                type="button"
                className="profile__name-edit-btn"
                onClick={startEditName}
                aria-label="닉네임 수정"
                title="닉네임 수정"
              >
                <Pencil size={16} strokeWidth={2} />
              </button>
            </h1>
          )}
          <p className="profile__subtitle">
            저장한 처방전, 즐겨찾기한 영화, 그리고 나의 공감 온도를 한눈에.
          </p>
        </header>

        {/* ── 1) FEELM 공감 온도 ── */}
        <section className="profile__section" aria-label="FEELM 공감 온도">
          <h2 className="profile__section-title">
            🌡️ FEELM 공감 온도
          </h2>
          <div className="temp-card">
            <div className="temp-card__top">
              <span className="temp-card__value" style={{ color: face.color }}>
                {temperature.toFixed(1)}℃
              </span>
              <span className="temp-card__face">
                {face.emoji} {face.label}
              </span>
            </div>

            <div className="temp-card__bar">
              <div
                className="temp-card__fill"
                style={{
                  width: `${barPercent}%`,
                  background: `linear-gradient(90deg, #ffd36e, ${face.color})`,
                }}
              />
            </div>

            <p className="temp-card__desc">
              다른 사람에게 도움이 되는 영화 추천을 모을수록 온도가 올라가요.
              처방전을 <strong>저장</strong>하거나 영화를
              <strong> 즐겨찾기</strong>하면 조금씩 따뜻해져요.
            </p>
          </div>
        </section>

        {/* ── 2) 내가 추천한 영화 ── */}
        <section className="profile__section" aria-label="내가 추천한 영화">
          <h2 className="profile__section-title">
            🎬 내가 추천한 영화
            <span className="profile__count">{userMovies.length}</span>
            <button
              type="button"
              className="profile__add-btn"
              onClick={() => navigate('/add-movie')}
            >
              <Plus size={16} strokeWidth={2.5} /> 등록
            </button>
          </h2>

          {userMovies.length === 0 ? (
            <div className="profile__empty">
              <p>아직 등록한 추천 영화가 없어요.</p>
              <Button variant="primary" onClick={() => navigate('/add-movie')}>
                추천하고 싶은 영화 등록하기 →
              </Button>
            </div>
          ) : (
            <ul className="fav-grid">
              {userMovies.map((movie) => (
                <li key={movie.id} className="fav-card">
                  <button
                    type="button"
                    className="fav-card__poster"
                    onClick={() => setDetailMovie(movie)}
                    aria-label={`${movie.title} 상세 보기`}
                  >
                    {movie.poster ? (
                      <img
                        src={movie.poster}
                        alt={`${movie.title} 포스터`}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <span className="fav-card__fallback">
                        <Film size={22} strokeWidth={1.5} />
                        {movie.title}
                      </span>
                    )}
                  </button>

                  <div className="fav-card__body">
                    <h3 className="fav-card__title">{movie.title}</h3>
                    <p className="fav-card__meta">
                      {[movie.year, movie.genre].filter(Boolean).join(' · ') ||
                        '내 추천'}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="fav-card__remove"
                    aria-label="추천 영화 삭제"
                    title="추천 영화 삭제"
                    onClick={() => removeUserMovie(movie.id)}
                  >
                    <X size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ── 3) 저장한 처방전 ── */}
        <section
          id="saved-prescriptions"
          className="profile__section"
          aria-label="저장한 처방전"
        >
          <h2 className="profile__section-title">
            💊 저장한 처방전
            <span className="profile__count">{prescriptions.length}</span>
          </h2>

          {prescriptions.length === 0 ? (
            <div className="profile__empty">
              <p>아직 저장한 처방전이 없어요.</p>
              <Button variant="primary" onClick={() => navigate('/select')}>
                영화 처방받으러 가기 →
              </Button>
            </div>
          ) : (
            <>
              <p className="profile__hint">
                처방전을 클릭하면 다시 볼 수 있어요.
              </p>
              <ul className="rx-list">
                {prescriptions.map((rx) => (
                <li
                  key={rx.id}
                  className="rx-item"
                  onClick={() => openPrescription(rx)}
                  title="클릭하면 처방전을 다시 볼 수 있어요"
                >
                  <div className="rx-item__poster">
                    {rx.poster ? (
                      <img
                        src={rx.poster}
                        alt={`${rx.movieTitle} 포스터`}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <Film size={24} strokeWidth={1.5} />
                    )}
                  </div>

                  <div className="rx-item__info">
                    <p className="rx-item__date">📅 {rx.date}</p>
                    <h3 className="rx-item__title">{rx.movieTitle}</h3>
                    <p className="rx-item__mood">
                      {moodName(rx.currentMood)} → {desireName(rx.desiredMood)}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="rx-item__remove"
                    aria-label="처방전 삭제"
                    title="처방전 삭제"
                    onClick={(e) => {
                      e.stopPropagation() // 클릭이 항목(다시보기)으로 번지지 않게
                      setDeleteTarget(rx)
                    }}
                  >
                    <Trash2 size={18} />
                  </button>
                </li>
                ))}
              </ul>
            </>
          )}
        </section>

        {/* ── 4) 즐겨찾기한 영화 ── */}
        <section
          id="favorites"
          className="profile__section"
          aria-label="즐겨찾기한 영화"
        >
          <h2 className="profile__section-title">
            <Heart size={20} fill="currentColor" className="profile__heart" />
            즐겨찾기한 영화
            <span className="profile__count">{favoriteMovies.length}</span>
          </h2>

          {favoriteMovies.length === 0 ? (
            <div className="profile__empty">
              <p>아직 즐겨찾기한 영화가 없어요.</p>
              <p className="profile__empty-hint">
                추천 영화 카드의 하트를 눌러 즐겨찾기에 담아 보세요.
              </p>
            </div>
          ) : (
            <ul className="fav-grid">
              {favoriteMovies.map((movie) => (
                <li key={movie.id} className="fav-card">
                  <button
                    type="button"
                    className="fav-card__poster"
                    onClick={() => setDetailMovie(movie)}
                    aria-label={`${movie.title} 상세 보기`}
                  >
                    {movie.poster ? (
                      <img
                        src={movie.poster}
                        alt={`${movie.title} 포스터`}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <span className="fav-card__fallback">
                        <Film size={22} strokeWidth={1.5} />
                        {movie.title}
                      </span>
                    )}
                  </button>

                  <div className="fav-card__body">
                    <h3 className="fav-card__title">{movie.title}</h3>
                    <p className="fav-card__meta">
                      {movie.year} · {movie.genre}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="fav-card__remove"
                    aria-label="즐겨찾기 해제"
                    title="즐겨찾기 해제"
                    onClick={() => toggleFavorite(movie.id)}
                  >
                    <X size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {/* 즐겨찾기 영화 상세보기 모달 */}
      <MovieModal movie={detailMovie} onClose={() => setDetailMovie(null)} />

      {/* 처방전 삭제 확인 팝업 */}
      {deleteTarget && (
        <div
          className="confirm-overlay"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="confirm"
            role="alertdialog"
            aria-modal="true"
            aria-label="처방전 삭제 확인"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="confirm__icon" aria-hidden="true">
              🗑️
            </p>
            <p className="confirm__title">정말 삭제할까요?</p>
            <p className="confirm__text">
              «{deleteTarget.movieTitle}» 처방전을 삭제해요. 되돌릴 수 없어요.
            </p>
            <div className="confirm__actions">
              <button
                type="button"
                className="confirm__btn confirm__btn--ghost"
                onClick={() => setDeleteTarget(null)}
              >
                취소
              </button>
              <button
                type="button"
                className="confirm__btn confirm__btn--danger"
                onClick={confirmDelete}
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
