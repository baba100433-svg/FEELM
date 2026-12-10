import './Button.css'

// 재사용 가능한 버튼 컴포넌트입니다.
// - children: 버튼 안에 보일 글자
// - variant: 'primary'(라벤더 채움), 'secondary'(핑크 채움), 'ghost'(테두리만)
// - 그 외 속성(onClick, type 등)은 ...rest로 그대로 전달됩니다.
export default function Button({ children, variant = 'primary', ...rest }) {
  return (
    <button className={`btn btn--${variant}`} {...rest}>
      {children}
    </button>
  )
}
