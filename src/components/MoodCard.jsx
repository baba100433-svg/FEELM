import {
  Check,
  // 1단계(현재 기분)에서 쓰는 아이콘
  Smile,
  BatteryLow,
  Frown,
  Angry,
  Heart,
  Leaf,
  User,
  CloudRain,
  // 2단계(원하는 감정)에서 쓰는 아이콘
  HeartHandshake,
  Laugh,
  Sparkles,
  Flame,
  Lightbulb,
  Zap,
} from 'lucide-react'
import './MoodCard.css'

// 감정 이름(문자열)과 실제 아이콘 컴포넌트를 연결하는 표입니다.
// 필요한 아이콘만 콕 집어 불러오므로 앱이 가벼워집니다.
// (moods.js / desires.js의 icon 값과 이 표의 키가 같아야 합니다.)
const ICONS = {
  // 현재 기분용
  Smile,
  BatteryLow,
  Frown,
  Angry,
  Heart,
  Leaf,
  User,
  CloudRain,
  // 원하는 감정용
  HeartHandshake,
  Laugh,
  Sparkles,
  Flame,
  Lightbulb,
  Zap,
}

// 감정 선택 카드 하나를 그리는 컴포넌트입니다.
// - mood:       감정 데이터 하나 ({ id, name, desc, icon })
// - isSelected: 이 카드가 선택된 상태인지 (true/false)
// - onSelect:   카드를 눌렀을 때 실행할 함수 (부모가 넘겨 줍니다)
export default function MoodCard({ mood, isSelected, onSelect }) {
  // mood.icon 은 'Smile' 같은 문자열입니다.
  // 위 표(ICONS)에서 그 이름의 아이콘 컴포넌트를 꺼냅니다.
  // 혹시 이름이 틀려 못 찾으면 기본 아이콘(Smile)을 씁니다.
  const IconComponent = ICONS[mood.icon] || Smile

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

      {/* 감정 아이콘 */}
      <span className="mood-card__icon">
        <IconComponent size={38} strokeWidth={1.5} />
      </span>

      {/* 감정 이름과 설명 */}
      <span className="mood-card__name">{mood.name}</span>
      <span className="mood-card__desc">{mood.desc}</span>
    </button>
  )
}
