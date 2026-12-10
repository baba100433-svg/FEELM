import { X, Film, Heart } from 'lucide-react'
import { useFavorite } from '../hooks/useUserStore.js'
import './MovieModal.css'

// 영화 상세 정보를 보여 주는 모달(팝업) 창입니다.
// - movie:   보여 줄 영화 (없으면 null → 창을 그리지 않음)
// - onClose: 닫기 버튼/바깥 영역을 눌렀을 때 실행할 함수
//
// 외부 영화 API에 연결하지 않았으므로, 여기서는 우리가 가진 데이터
// (줄거리·장르·분위기 태그 등)만 "실제로 있는 정보"로 보여 줍니다.
export default function MovieModal({ movie, onClose }) {
  if (!movie) return null // 선택된 영화가 없으면 아무것도 그리지 않음
  // movie가 확실히 있을 때만 내부 컴포넌트를 그립니다.
  // (훅은 조건부로 호출할 수 없어서, 즐겨찾기 훅을 쓰는 부분을 분리했습니다.)
  return <MovieModalContent movie={movie} onClose={onClose} />
}

function MovieModalContent({ movie, onClose }) {
  // 즐겨찾기 상태와 토글 (localStorage 기반)
  const [isFav, toggleFav] = useFavorite(movie.id)

  return (
    // 반투명 검은 배경(오버레이). 이 바깥을 누르면 닫힙니다.
    <div className="modal-overlay" onClick={onClose}>
      {/* 실제 창. 안쪽 클릭이 바깥으로 전달돼 닫히지 않도록 막습니다. */}
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`${movie.title} 상세 정보`}
      >
        <button className="modal__close" onClick={onClose} aria-label="닫기">
          <X size={20} />
        </button>

        {/* 포스터 영역: 대체 배경(제목) 위에 실제 포스터가 있으면 덮어 보여 줍니다. */}
        <div className="modal__poster">
          <Film size={28} strokeWidth={1.5} />
          <span>{movie.title}</span>
          {movie.poster && (
            <img
              className="modal__poster-img"
              src={movie.poster}
              alt={`${movie.title} 포스터`}
              onError={(e) => {
                // 이미지가 없으면 숨겨서 아래 대체 배경이 보이게 합니다.
                e.currentTarget.style.display = 'none'
              }}
            />
          )}
        </div>

        <div className="modal__body">
          <div className="modal__title-row">
            <h2 className="modal__title">{movie.title}</h2>
            {/* 즐겨찾기(하트) 버튼 */}
            <button
              type="button"
              className={`modal__fav ${isFav ? 'modal__fav--on' : ''}`}
              aria-pressed={isFav}
              aria-label={isFav ? '즐겨찾기 해제' : '즐겨찾기 추가'}
              onClick={toggleFav}
            >
              <Heart
                size={18}
                strokeWidth={2}
                fill={isFav ? 'currentColor' : 'none'}
              />
              {isFav ? '즐겨찾기됨' : '즐겨찾기'}
            </button>
          </div>
          <p className="modal__meta">
            {movie.year} · {movie.genre}
          </p>

          <h3 className="modal__section-title">줄거리</h3>
          <p className="modal__summary">{movie.summary}</p>

          <h3 className="modal__section-title">분위기</h3>
          <div className="modal__tags">
            {movie.moodTags.map((tag) => (
              <span key={tag} className="modal__tag">
                #{tag}
              </span>
            ))}
          </div>

          <h3 className="modal__section-title">추천 이유</h3>
          <p className="modal__summary">{movie.reason}</p>
        </div>
      </div>
    </div>
  )
}
