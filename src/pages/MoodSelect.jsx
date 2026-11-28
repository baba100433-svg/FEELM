import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import StepIndicator from '../components/StepIndicator.jsx'
import MoodCard from '../components/MoodCard.jsx'
import Button from '../components/Button.jsx'
import { MOODS } from '../data/moods.js'
import './MoodSelect.css'

// 진행 단계 이름 (3단계)
const STEPS = ['현재 기분', '원하는 감정', '추천 결과']

// 영화 추천 1단계: 현재 기분 선택 페이지
export default function MoodSelect() {
  const navigate = useNavigate()

  // selectedMood: 지금 선택된 감정의 id를 기억합니다.
  // 처음에는 아무것도 선택하지 않았으므로 null 입니다.
  // 한 번에 하나만 저장하므로 "하나만 선택" 규칙이 자연스럽게 지켜집니다.
  const [selectedMood, setSelectedMood] = useState(null)

  // 카드를 누르면 호출됩니다. 그 카드의 id를 상태에 저장합니다.
  function handleSelect(moodId) {
    setSelectedMood(moodId)
  }

  // "다음으로" 버튼을 누르면 2단계 페이지로 이동합니다.
  // 선택한 감정 정보를 navigate의 state에 담아 함께 넘깁니다.
  // (2단계 페이지에서 useLocation으로 꺼내 쓸 수 있습니다.)
  function handleNext() {
    if (!selectedMood) return // 혹시 모를 상황 방어
    navigate('/desire', { state: { currentMood: selectedMood } })
  }

  return (
    <div className="mood-page">
      <Navbar />

      {/* 상단 중앙: 진행 단계 (현재 1단계 활성화) */}
      <div className="mood-page__stepper">
        <StepIndicator steps={STEPS} currentStep={1} />
      </div>

      {/* 본문: 안내 문구 + 감정 카드 + 다음 버튼 */}
      <main className="mood-page__content">
        <h1 className="mood-page__title">지금, 어떤 기분이신가요?</h1>
        <p className="mood-page__subtitle">
          당신의 현재 기분을 선택해 주세요.
          <br />그 감정에 어울리는 영화가 기다리고 있어요!
        </p>

        {/* 감정 카드 격자 (4열 × 2행, 반응형) */}
        <section className="mood-grid" aria-label="현재 기분 선택">
          {MOODS.map((mood) => (
            <MoodCard
              key={mood.id}
              mood={mood}
              isSelected={selectedMood === mood.id}
              onSelect={handleSelect}
            />
          ))}
        </section>

        {/* 다음 단계 버튼: 감정을 골라야 활성화됩니다. */}
        <div className="mood-page__actions">
          <Button
            variant="primary"
            onClick={handleNext}
            disabled={!selectedMood}
          >
            다음으로 →
          </Button>
        </div>
      </main>
    </div>
  )
}
