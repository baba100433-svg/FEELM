import { useState } from 'react'
import { Film, Star } from 'lucide-react'
import './MovieCard.css'

// 추천 영화 한 편을 보여 주는 카드입니다.
// - movie:       영화 데이터 하나
// - isBest:      첫 번째 추천이면 true → "오늘의 BEST PICK" 강조
// - onClick:     카드를 눌렀을 때 실행할 함수 (상세 보기)
// - onPrescribe: "이 영화로 처방받기" 버튼을 눌렀을 때 실행할 함수
export default function MovieCard({ movie, isBest = false, onClick, onPrescribe }) {
  // 포스터 이미지가 잘 떴는지 / 실패했는지를 기억합니다.
  //   - imgLoaded: 이미지가 성공적으로 로드되면 true (부드럽게 나타남)
  //   - imgFailed: 이미지 로드에 실패하면 true
  // 어느 경우든 아래쪽에 "대체 배경"을 항상 깔아 두기 때문에,
  // 이미지가 없거나 깨져도 제목이 보이는 보라색 배경이 자연스럽게 남습니다.
  // 포스터 이미지가 실패했는지만 기억합니다.
  // 실패하면(또는 애초에 poster가 없으면) 아래 대체 배경이 그대로 보입니다.
  const [imgFailed, setImgFailed] = useState(false)
  const showImg = movie.poster && !imgFailed

  return (
    <article
      className={`movie-card ${isBest ? 'movie-card--best' : ''}`}
      onClick={onClick}
    >
      {/* BEST PICK 배지 */}
      {isBest && (
        <span className="movie-card__badge">
          <Star size={14} strokeWidth={2.5} /> 오늘의 BEST PICK
        </span>
      )}

      {/* 포스터 영역 */}
      <div className="movie-card__poster">
        {/* 대체 배경(제목)은 항상 깔아 둡니다. 이미지가 그 위를 덮습니다. */}
        <div className="movie-card__poster-fallback">
          <Film size={30} strokeWidth={1.5} />
          <span className="movie-card__fallback-title">{movie.title}</span>
        </div>

        {/* 포스터 이미지: 대체 배경 위를 덮습니다.
            로드에 실패하면(onError) 숨겨져 아래 대체 배경이 다시 보입니다. */}
        {showImg && (
          <img
            className="movie-card__poster-img"
            src={movie.poster}
            alt={`${movie.title} 포스터`}
            onError={() => setImgFailed(true)}
          />
        )}
      </div>

      {/* 정보 영역 */}
      <div className="movie-card__body">
        <h3 className="movie-card__title">{movie.title}</h3>
        <p className="movie-card__meta">
          {movie.year} · {movie.genre}
        </p>
        <p className="movie-card__oneliner">{movie.oneLiner}</p>

        {/* 추천 이유 */}
        <div className="movie-card__reason">
          <span className="movie-card__reason-label">추천 이유</span>
          <p>{movie.reason}</p>
        </div>

        {/* 상세보기 버튼 (카드 클릭과 같은 동작) */}
        <button type="button" className="movie-card__detail-btn">
          영화 상세보기 →
        </button>

        {/* 이 영화로 처방받기 버튼
            카드 클릭(상세보기)으로 번지지 않도록 stopPropagation 합니다.
            누르면 처방전 페이지로 이동합니다. */}
        <button
          type="button"
          className="movie-card__prescribe-btn"
          onClick={(e) => {
            e.stopPropagation()
            onPrescribe?.(movie)
          }}
        >
          이 영화로 처방받기
        </button>
      </div>
    </article>
  )
}
