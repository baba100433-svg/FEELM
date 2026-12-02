import './Logo.css'

// FEELM 로고(워드마크) 컴포넌트입니다.
// 각 글자를 "네모 블록(컷아웃 레터링)"으로 그려 키치한 느낌을 줍니다.
// 블록 색은 하늘색 / 노랑 / 핑크를 번갈아 씁니다.
const LETTERS = [
  { ch: 'F', tone: 'a' },
  { ch: 'E', tone: 'b' },
  { ch: 'E', tone: 'c' },
  { ch: 'L', tone: 'a' },
  { ch: 'M', tone: 'b' },
]

export default function Logo() {
  return (
    <span className="logo" aria-label="FEELM">
      {LETTERS.map((l, i) => (
        <span key={i} className={`logo__box logo__box--${l.tone}`}>
          {l.ch}
        </span>
      ))}
    </span>
  )
}
