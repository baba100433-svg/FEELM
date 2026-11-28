import './Logo.css'

// FEELM 로고(워드마크) 컴포넌트입니다.
// 글자 'FEEL'은 기본 색, 'M'은 금빛 포인트로 강조합니다.
export default function Logo() {
  return (
    <span className="logo" aria-label="FEELM">
      FEEL<span className="logo__accent">M</span>
    </span>
  )
}
