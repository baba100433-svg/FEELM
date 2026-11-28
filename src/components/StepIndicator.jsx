import './StepIndicator.css'

// 3단계 진행 표시 컴포넌트입니다.
// - steps:       단계 이름 배열 (예: ['현재 기분', '원하는 감정', '추천 결과'])
// - currentStep: 지금 활성화된 단계 번호 (1부터 시작)
//
// 현재 단계는 밝은 라벤더 원으로 강조하고,
// 지나온 단계와 앞으로의 단계는 어둡게 표시합니다.
export default function StepIndicator({ steps, currentStep }) {
  return (
    <ol className="stepper" aria-label="진행 단계">
      {steps.map((label, index) => {
        const stepNumber = index + 1 // 1, 2, 3
        const isActive = stepNumber === currentStep
        const isDone = stepNumber < currentStep

        // 상태에 따라 CSS 클래스를 다르게 붙입니다.
        const stateClass = isActive
          ? 'stepper__item--active'
          : isDone
            ? 'stepper__item--done'
            : ''

        return (
          <li key={label} className={`stepper__item ${stateClass}`}>
            <span className="stepper__circle">{stepNumber}</span>
            <span className="stepper__label">{label}</span>
            {/* 마지막 단계가 아니면 연결선을 그립니다. */}
            {stepNumber < steps.length && (
              <span className="stepper__line" aria-hidden="true" />
            )}
          </li>
        )
      })}
    </ol>
  )
}
