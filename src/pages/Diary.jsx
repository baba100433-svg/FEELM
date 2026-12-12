import { useState, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Pencil,
  Trash2,
  Plus,
} from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import StarRating from '../components/StarRating.jsx'
import { getDiaryEntries, removeDiaryEntry } from '../services/userStore.js'
import { useSavedPrescriptions, useDiary } from '../hooks/useUserStore.js'
import './Diary.css'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

// 날짜 → 'YYYY-MM-DD' 키
function keyOf(d) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// 'YYYY-MM-DD' → '2025. 03. 14.' 표시용
function prettyDate(key) {
  return `${key.replace(/-/g, '. ')}.`
}

// ISO 시각 → '2025. 03. 14. 21:07' 표시용 (기록한 날짜+시간)
function prettyDateTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}. ${p(d.getMonth() + 1)}. ${p(d.getDate())}. ${p(
    d.getHours()
  )}:${p(d.getMinutes())}`
}

// 처방전의 날짜 키를 구합니다.
// 저장 시 dateKey가 있으면 그걸 쓰고, 없으면(옛 데이터) createdAt에서 만듭니다.
function prescriptionKey(rx) {
  if (rx.dateKey) return rx.dateKey
  if (rx.createdAt) return keyOf(new Date(rx.createdAt))
  return ''
}

export default function Diary() {
  const navigate = useNavigate()
  const prescriptions = useSavedPrescriptions()
  useDiary() // 감상 기록이 바뀌면 화면을 다시 그리도록 구독

  // 현재 보고 있는 달 (그 달 1일 기준)
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })

  // 모달(팝업)에 띄울 영화 처방전 (null이면 닫힘)
  const [modalRx, setModalRx] = useState(null)

  // 아래 "내가 처방받은 영화" 목록으로 스크롤하기 위한 참조
  const listRef = useRef(null)

  // 날짜 키 → 그 날 처방전 목록
  const byDate = useMemo(() => {
    const map = {}
    for (const rx of prescriptions) {
      const k = prescriptionKey(rx)
      if (!k) continue
      ;(map[k] ||= []).push(rx)
    }
    return map
  }, [prescriptions])

  // 날짜별 그룹을 "최신 날짜 → 과거" 순으로 정렬해 목록으로 만듭니다.
  // 각 그룹 안의 영화는 처음 저장한 것부터 보여 줍니다.
  const groups = useMemo(() => {
    return Object.keys(byDate)
      .sort((a, b) => (a < b ? 1 : -1))
      .map((key) => ({ key, list: [...byDate[key]].reverse() }))
  }, [byDate])

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth() // 0~11

  // 달력 칸: 앞의 빈칸(1일 요일 수) + 그 달의 날짜들
  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay() // 0(일)~6(토)
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const arr = []
    for (let i = 0; i < firstDay; i++) arr.push(null)
    for (let day = 1; day <= daysInMonth; day++) {
      arr.push(new Date(year, month, day))
    }
    return arr
  }, [year, month])

  const todayKey = keyOf(new Date())

  function goMonth(delta) {
    setViewDate(new Date(year, month + delta, 1))
  }

  // 달력에서 날짜를 누르면 아래 목록으로 스크롤
  function scrollToList() {
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // 기록 쓰기 페이지로 이동 (처방전 정보 전달)
  // entry가 있으면 그 기록을 수정, 없으면 새 기록 작성.
  function goWrite(rx, entry = null) {
    navigate('/diary/write', {
      state: {
        id: rx.id,
        movieTitle: rx.movieTitle,
        poster: rx.poster || '',
        date: rx.date || prettyDate(prescriptionKey(rx)),
        entryId: entry?.id ?? null,
        rating: entry?.rating ?? 0,
        note: entry?.note ?? '',
      },
    })
  }

  return (
    <div className="diary-page">
      <Navbar />

      <main className="diary">
        <header className="diary__header">
          <h1 className="diary__title">📔 나의 무비 다이어리</h1>
          <p className="diary__subtitle">
            처방받아 저장한 영화를 날짜별로 모아 봐요. 포스터를 눌러 감상을
            기록할 수 있어요.
          </p>
        </header>

        {/* 달력 */}
        <section className="cal" aria-label="월 달력">
          <div className="cal__bar">
            <button
              type="button"
              className="cal__nav"
              onClick={() => goMonth(-1)}
              aria-label="이전 달"
            >
              <ChevronLeft size={20} />
            </button>
            <h2 className="cal__month">
              {year}년 {month + 1}월
            </h2>
            <button
              type="button"
              className="cal__nav"
              onClick={() => goMonth(1)}
              aria-label="다음 달"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="cal__grid cal__grid--head">
            {WEEKDAYS.map((w) => (
              <div key={w} className="cal__weekday">
                {w}
              </div>
            ))}
          </div>

          <div className="cal__grid">
            {cells.map((date, i) => {
              if (!date) {
                return (
                  <div key={`e${i}`} className="cal__cell cal__cell--empty" />
                )
              }
              const k = keyOf(date)
              const list = byDate[k] || []
              const has = list.length > 0
              // 그 날 "가장 처음 저장한" 영화를 대표로 보여 줍니다.
              const first = has ? list[list.length - 1] : null
              const isToday = k === todayKey
              return (
                <button
                  key={k}
                  type="button"
                  className={`cal__cell ${isToday ? 'cal__cell--today' : ''}`}
                  onClick={scrollToList}
                >
                  <span className="cal__day">{date.getDate()}</span>
                  {first && (
                    <span className="cal__thumb">
                      {first.poster ? (
                        <img src={first.poster} alt="" />
                      ) : (
                        <Film size={16} strokeWidth={1.5} />
                      )}
                      {list.length > 1 && (
                        <span className="cal__more">+{list.length - 1}</span>
                      )}
                    </span>
                  )}

                  {/* 마우스를 올리면 뜨는 미리보기 (포스터 + 제목) */}
                  {has && (
                    <span className="cal__pop" role="tooltip">
                      {list.map((rx) => (
                        <span key={rx.id} className="cal__pop-item">
                          <span className="cal__pop-poster">
                            {rx.poster ? (
                              <img src={rx.poster} alt="" />
                            ) : (
                              <Film size={14} strokeWidth={1.5} />
                            )}
                          </span>
                          <span className="cal__pop-title">
                            {rx.movieTitle}
                          </span>
                        </span>
                      ))}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </section>

        {/* 내가 처방받은 영화 (날짜별 묶음) */}
        <section className="pres" aria-label="내가 처방받은 영화" ref={listRef}>
          <h2 className="pres__title">🎬 내가 처방받은 영화</h2>

          {groups.length === 0 ? (
            <div className="diary__empty">
              <p>아직 처방받아 저장한 영화가 없어요.</p>
              <button
                type="button"
                className="pres__empty-btn"
                onClick={() => navigate('/select')}
              >
                영화 처방받으러 가기 →
              </button>
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.key} className="pres__group">
                <p className="pres__date">📅 {prettyDate(group.key)}</p>
                <ul className="pres__grid">
                  {group.list.map((rx) => (
                    <MovieItem
                      key={rx.id}
                      rx={rx}
                      onOpen={() => setModalRx(rx)}
                    />
                  ))}
                </ul>
              </div>
            ))
          )}
        </section>
      </main>

      {/* 포스터 클릭 시 뜨는 기록 모달 */}
      {modalRx && (
        <DiaryModal
          rx={modalRx}
          onClose={() => setModalRx(null)}
          onNew={() => goWrite(modalRx)}
          onEdit={(entry) => goWrite(modalRx, entry)}
        />
      )}
    </div>
  )
}

// 처방받은 영화 1편: 포스터 + 제목. 포스터를 누르면 모달이 열립니다.
// 기록이 하나라도 있으면 포스터에 ✓ 배지와 개수를 보여 줍니다.
function MovieItem({ rx, onOpen }) {
  const entries = getDiaryEntries(rx.id)
  const count = entries.length

  return (
    <li className="pmovie">
      <button
        type="button"
        className="pmovie__poster"
        onClick={onOpen}
        aria-label={`${rx.movieTitle} 기록 보기`}
      >
        {rx.poster ? (
          <img src={rx.poster} alt={`${rx.movieTitle} 포스터`} />
        ) : (
          <span className="pmovie__fallback">
            <Film size={22} strokeWidth={1.5} />
          </span>
        )}
        {count > 0 && (
          <span className="pmovie__badge" title={`기록 ${count}개`}>
            {count}
          </span>
        )}
      </button>

      <p className="pmovie__title">{rx.movieTitle}</p>
    </li>
  )
}

// 포스터를 누르면 뜨는 모달: 배경을 어둡게 하고 그 영화의 기록 목록을 보여 줍니다.
// 각 기록은 수정/삭제할 수 있고, 하단에서 새 기록을 추가합니다.
function DiaryModal({ rx, onClose, onNew, onEdit }) {
  const entries = getDiaryEntries(rx.id)
  // 삭제 확인 팝업에서 지울 기록의 id (null이면 팝업 닫힘)
  const [confirmId, setConfirmId] = useState(null)

  function confirmDelete() {
    if (confirmId) removeDiaryEntry(rx.id, confirmId)
    setConfirmId(null)
  }

  return (
    <div className="dmodal-overlay" onClick={onClose}>
      <div
        className="dmodal"
        role="dialog"
        aria-modal="true"
        aria-label={`${rx.movieTitle} 기록`}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="dmodal__close" onClick={onClose} aria-label="닫기">
          닫기 ✕
        </button>

        <div className="dmodal__head">
          <div className="dmodal__poster">
            {rx.poster ? (
              <img src={rx.poster} alt={`${rx.movieTitle} 포스터`} />
            ) : (
              <Film size={26} strokeWidth={1.5} />
            )}
          </div>
          <div className="dmodal__head-info">
            <h3 className="dmodal__movie-title">{rx.movieTitle}</h3>
            {rx.date && <p className="dmodal__date">📅 {rx.date}</p>}
            {entries.length > 0 && (
              <p className="dmodal__count">기록 {entries.length}개</p>
            )}
          </div>
        </div>

        {/* 기록 목록 (최신순) */}
        {entries.length === 0 ? (
          <p className="dmodal__empty-note">
            아직 이 영화의 감상을 기록하지 않았어요.
          </p>
        ) : (
          <ul className="dmodal__list">
            {entries.map((entry) => (
              <li key={entry.id} className="drec">
                <div className="drec__top">
                  {entry.rating > 0 && (
                    <StarRating value={entry.rating} size={16} />
                  )}
                  <span className="drec__time">
                    {prettyDateTime(entry.createdAt)}
                  </span>
                </div>

                {entry.note && entry.note.trim() && (
                  <p className="drec__note">{entry.note}</p>
                )}

                <div className="drec__actions">
                  <button
                    type="button"
                    className="drec__btn"
                    onClick={() => onEdit(entry)}
                  >
                    <Pencil size={14} strokeWidth={2} /> 수정
                  </button>
                  <button
                    type="button"
                    className="drec__btn drec__btn--del"
                    onClick={() => setConfirmId(entry.id)}
                  >
                    <Trash2 size={14} strokeWidth={2} /> 삭제
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* 새 기록 작성 */}
        <button type="button" className="dmodal__write" onClick={onNew}>
          <Plus size={16} strokeWidth={2.5} /> 새 기록 작성
        </button>

        {/* 삭제 확인 팝업 */}
        {confirmId && (
          <div
            className="dconfirm-overlay"
            onClick={() => setConfirmId(null)}
          >
            <div
              className="dconfirm"
              role="alertdialog"
              aria-modal="true"
              aria-label="기록 삭제 확인"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="dconfirm__title">이 기록을 삭제할까요?</p>
              <p className="dconfirm__text">삭제한 기록은 되돌릴 수 없어요.</p>
              <div className="dconfirm__actions">
                <button
                  type="button"
                  className="dconfirm__btn dconfirm__btn--cancel"
                  onClick={() => setConfirmId(null)}
                >
                  취소
                </button>
                <button
                  type="button"
                  className="dconfirm__btn dconfirm__btn--del"
                  onClick={confirmDelete}
                >
                  삭제
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
