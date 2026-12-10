import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Film, Star } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import Button from '../components/Button.jsx'
import { addDiaryEntry, updateDiaryEntry } from '../services/userStore.js'
import './DiaryWrite.css'

// 영화 감상 기록 쓰기 페이지 (별점 + 느낀 점)
// 다이어리에서 "이 영화 기록하기"를 누르면 location.state로 영화 정보가 넘어옵니다.
export default function DiaryWrite() {
  const navigate = useNavigate()
  const location = useLocation()
  // { id(처방전), movieTitle, poster, date, entryId?, rating, note }
  // entryId가 있으면 그 기록을 "수정", 없으면 "새 기록 추가"
  const info = location.state

  // 정보 없이 직접 주소로 들어온 경우 안내
  if (!info?.id) {
    return (
      <div className="dw-page">
        <Navbar />
        <main className="dw">
          <div className="dw__empty">
            <p>기록할 영화 정보가 없어요. 다이어리에서 다시 선택해 주세요.</p>
            <Button variant="primary" onClick={() => navigate('/diary')}>
              다이어리로 가기 →
            </Button>
          </div>
        </main>
      </div>
    )
  }

  // 수정이면 전달받은 기존 값, 새 기록이면 빈 값으로 시작합니다.
  const isEdit = Boolean(info.entryId)
  const [rating, setRating] = useState(info.rating ?? 0)
  const [hover, setHover] = useState(0)
  const [note, setNote] = useState(info.note ?? '')

  function handleSave() {
    if (isEdit) {
      updateDiaryEntry(info.id, info.entryId, { rating, note })
    } else {
      addDiaryEntry(info.id, { rating, note })
    }
    navigate('/diary')
  }

  return (
    <div className="dw-page">
      <Navbar />

      <main className="dw">
        <header className="dw__header">
          <h1 className="dw__title">{isEdit ? '✍️ 기록 수정' : '✍️ 새 기록'}</h1>
          <p className="dw__date">📅 {info.date}</p>
        </header>

        {/* 영화 정보 */}
        <div className="dw__movie">
          <div className="dw__poster">
            {info.poster ? (
              <img src={info.poster} alt={`${info.movieTitle} 포스터`} />
            ) : (
              <Film size={28} strokeWidth={1.5} />
            )}
          </div>
          <h2 className="dw__movie-title">{info.movieTitle}</h2>
        </div>

        {/* 별점 (0.5 단위: 별의 왼쪽 절반=0.5, 오른쪽 절반=1.0) */}
        <div className="dw__field">
          <p className="dw__label">
            별점
            <span className="dw__rating-num">
              {(hover || rating) > 0 ? (hover || rating).toFixed(1) : '-'}
            </span>
          </p>
          <div
            className="dw__stars"
            aria-label="별점"
            onMouseLeave={() => setHover(0)}
          >
            {[1, 2, 3, 4, 5].map((n) => {
              // 이 별의 "보여줄" 채움 비율 (hover 우선, 없으면 현재 rating)
              const shown = hover || rating
              const fill = Math.max(0, Math.min(1, shown - (n - 1)))
              return (
                <span key={n} className="dw__star">
                  {/* 빈 별 바탕 */}
                  <Star
                    size={38}
                    strokeWidth={1.5}
                    className="dw__star-off"
                    fill="none"
                  />
                  {/* 채운 별 (비율만큼 잘림) */}
                  <span
                    className="dw__star-fill"
                    style={{ width: `${fill * 100}%` }}
                  >
                    <Star
                      size={38}
                      strokeWidth={1.5}
                      className="dw__star-on"
                      fill="currentColor"
                    />
                  </span>

                  {/* 클릭/호버 감지용 왼쪽(0.5)·오른쪽(1.0) 절반 */}
                  <button
                    type="button"
                    className="dw__half dw__half--left"
                    aria-label={`${n - 0.5}점`}
                    onMouseEnter={() => setHover(n - 0.5)}
                    onClick={() =>
                      setRating(rating === n - 0.5 ? 0 : n - 0.5)
                    }
                  />
                  <button
                    type="button"
                    className="dw__half dw__half--right"
                    aria-label={`${n}점`}
                    onMouseEnter={() => setHover(n)}
                    onClick={() => setRating(rating === n ? 0 : n)}
                  />
                </span>
              )
            })}
          </div>
        </div>

        {/* 느낀 점 */}
        <div className="dw__field">
          <p className="dw__label">느낀 점</p>
          <textarea
            className="dw__note"
            value={note}
            rows={7}
            maxLength={500}
            placeholder="이 영화를 보고 느낀 점을 자유롭게 남겨 보세요."
            onChange={(e) => setNote(e.target.value)}
            autoFocus
          />
          <p className="dw__count">{note.length} / 500</p>
        </div>

        <div className="dw__actions">
          <Button variant="ghost" onClick={() => navigate('/diary')}>
            취소
          </Button>
          <Button variant="primary" onClick={handleSave}>
            기록 저장
          </Button>
        </div>
      </main>
    </div>
  )
}
