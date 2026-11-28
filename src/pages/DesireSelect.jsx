import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import StepIndicator from '../components/StepIndicator.jsx'
import MoodCard from '../components/MoodCard.jsx'
import Button from '../components/Button.jsx'
import { MOODS } from '../data/moods.js'
import { DESIRES } from '../data/desires.js'
import './MoodSelect.css'

// 진행 단계 이름 (MoodSelect와 동일)
const STEPS = ['현재 기분', '원하는 감정', '추천 결과']

// 영화 추천 2단계: 원하는 감정(영화를 본 뒤 느끼고 싶은 감정) 선택 페이지
export default function DesireSelect() {
  const navigate = useNavigate()
  const location = useLocation()

  // 1단계에서 navigate(..., { state: { currentMood } })로 넘긴 값을 꺼냅니다.
  // 직접 주소로 들어와 state가 없을 수도 있으니 ?. 로 안전하게 읽습니다.
  const currentMoodId = location.state?.currentMood

  // id를 사람이 읽을 수 있는 감정 이름으로 바꿉니다. (상단 안내에 표시)
  const currentMood = MOODS.find((m) => m.id === currentMoodId)

  // selectedDesire: 2단계에서 선택한 "원하는 감정"의 id를 기억합니다.
  // 1단계와 똑같은 방식이라, 한 번에 하나만 선택됩니다.
  const [selectedDesire, setSelectedDesire] = useState(null)

  // 카드를 누르면 그 카드의 id를 상태에 저장합니다.
  function handleSelect(desireId) {
    setSelectedDesire(desireId)
  }

  // "추천 받기" 버튼: 1단계 기분 + 2단계 원하는 감정을 함께 들고
  // 3단계(추천 결과) 페이지로 이동합니다. (결과 페이지는 다음 작업에서 제작)
  function handleNext() {
    if (!selectedDesire) return
    navigate('/result', {
      state: {
        currentMood: currentMoodId, // 1단계에서 받은 값을 그대로 넘겨 이어 줍니다.
        desiredMood: selectedDesire, // 2단계에서 고른 값
      },
    })
  }

  return (
    <div className="mood-page">
      <Navbar />

      {/* 상단 중앙: 진행 단계 (현재 2단계 활성화, 1단계는 완료) */}
      <div className="mood-page__stepper">
        <StepIndicator steps={STEPS} currentStep={2} />
      </div>

      <main className="mood-page__content">
        <h1 className="mood-page__title">어떤 감정을 느끼고 싶으세요?</h1>

        {/* 1단계에서 고른 기분을 안내로 보여 줍니다. */}
        {currentMood ? (
          <p className="mood-page__subtitle">
            지금은 <strong>{currentMood.name}</strong> 상태시군요.
            <br />
            영화를 본 뒤 느끼고 싶은 감정을 선택해 주세요!
          </p>
        ) : (
          <p className="mood-page__subtitle">
            영화를 본 뒤 느끼고 싶은 감정을 선택해 주세요.
          </p>
        )}

        {/* 원하는 감정 카드 격자 (1단계와 같은 MoodCard 재사용) */}
        <section className="mood-grid" aria-label="원하는 감정 선택">
          {DESIRES.map((desire) => (
            <MoodCard
              key={desire.id}
              mood={desire}
              isSelected={selectedDesire === desire.id}
              onSelect={handleSelect}
            />
          ))}
        </section>

        {/* 하단 버튼: 이전으로 돌아가기 + 추천 받기 */}
        <div className="mood-page__actions mood-page__actions--split">
          <Button
            variant="ghost"
            onClick={() => navigate('/select', { state: { currentMood: currentMoodId } })}
          >
            ← 이전으로
          </Button>
          <Button
            variant="primary"
            onClick={handleNext}
            disabled={!selectedDesire}
          >
            추천 받기 →
          </Button>
        </div>
      </main>
    </div>
  )
}
