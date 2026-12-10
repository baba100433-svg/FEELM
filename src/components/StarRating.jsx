import { Star } from 'lucide-react'
import './StarRating.css'

// 별점을 "반 별"까지 표시하는 컴포넌트 (읽기 전용).
// - value: 0~5 (0.5 단위)
// - size:  별 크기(px)
// lucide Star는 반 채움을 직접 지원하지 않아서,
// 빈 별 위에 "꽉 찬 별"을 겹치고 width로 잘라 채움 비율을 표현합니다.
export default function StarRating({ value = 0, size = 20 }) {
  return (
    <span className="stars" aria-label={`별점 ${value}점`}>
      {[1, 2, 3, 4, 5].map((n) => {
        // 이 별의 채움 비율(0, 0.5, 1)
        const fill = Math.max(0, Math.min(1, value - (n - 1)))
        return (
          <span
            key={n}
            className="stars__unit"
            style={{ width: size, height: size }}
          >
            {/* 빈 별 (바탕) */}
            <Star
              size={size}
              strokeWidth={1.5}
              className="stars__off"
              fill="none"
            />
            {/* 채운 별 (위에서 비율만큼 잘라 보임) */}
            <span
              className="stars__fill"
              style={{ width: `${fill * 100}%` }}
            >
              <Star
                size={size}
                strokeWidth={1.5}
                className="stars__on"
                fill="currentColor"
              />
            </span>
          </span>
        )
      })}
    </span>
  )
}
