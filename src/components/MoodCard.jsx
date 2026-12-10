import { Check } from 'lucide-react'
import './MoodCard.css'

// 감정 id → 귀여운 이모지 표.
// moods.js / desires.js의 id와 키가 같아야 합니다.
// 다른 화면(추천 등록 등)에서도 같은 이모지를 쓰도록 export 합니다.
export const EMOJI = {
  // 현재 기분 (moods.js)
  happy: '😊',
  tired: '😮‍💨',
  sad: '🥺',
  angry: '😤',
  excited: '😍',
  calm: '😌',
  lonely: '🧸',
  anxious: '🌧️',
  // 원하는 감정 (desires.js)
  comfort: '🤗',
  healing: '🍃',
  joy: '😆',
  thrill: '💓',
  courage: '🔥',
  catharsis: '💧',
  inspiration: '💡',
  excitement: '⚡',
}

// 감정 선택 카드 하나를 그리는 컴포넌트입니다.
// - mood:       감정 데이터 하나 ({ id, name, desc, icon })
// - isSelected: 이 카드가 선택된 상태인지 (true/false)
// - onSelect:   카드를 눌렀을 때 실행할 함수 (부모가 넘겨 줍니다)
export default function MoodCard({ mood, isSelected, onSelect }) {
  // mood.id 로 귀여운 이모지를 찾습니다. 없으면 기본 웃는 얼굴.
  const emoji = EMOJI[mood.id] || '😊'

  return (
    <button
      type="button"
      className={`mood-card ${isSelected ? 'mood-card--selected' : ''}`}
      onClick={() => onSelect(mood.id)}
      aria-pressed={isSelected} // 접근성: 선택 여부를 스크린리더에 알림
    >
      {/* 선택되면 오른쪽 상단에 체크 표시 */}
      {isSelected && (
        <span className="mood-card__check" aria-hidden="true">
          <Check size={16} strokeWidth={3} />
        </span>
      )}

      {/* 감정 이모지 */}
      <span className="mood-card__emoji" aria-hidden="true">
        {emoji}
      </span>

      {/* 감정 이름과 설명 */}
      <span className="mood-card__name">{mood.name}</span>
      <span className="mood-card__desc">{mood.desc}</span>
    </button>
  )
}
