import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Logo from '../components/Logo.jsx'
import Button from '../components/Button.jsx'
import './Home.css'

// FEELM 메인(랜딩) 페이지입니다.
export default function Home() {
  // useNavigate: 버튼을 눌렀을 때 다른 페이지로 이동시키는 도구입니다.
  const navigate = useNavigate()

  // "나만의 영화 처방받기" 버튼을 누르면 1단계(현재 기분 선택)로 이동합니다.
  function handleStart() {
    navigate('/select')
  }

  return (
    <div className="home">
      {/* 감정 선택 페이지와 동일한 네비게이션 바 */}
      <Navbar />

      {/* ── 히어로 영역: 메인 카피 + 소개 + CTA ── */}
      <main className="hero">
        <p className="hero__eyebrow">감성 영화 큐레이션</p>

        <h1 className="hero__title">A Film for Every Feeling.</h1>

        <p className="hero__slogan">오늘의 기분에 영화 한 편을 처방하다.</p>

        <p className="hero__desc">
          지금 당신의 마음은 어떤가요?
          <br />
          현재의 기분과 원하는 감정을 선택하면
          <br />
          당신에게 어울리는 영화 한 편을 찾아드릴게요.
        </p>

        <div className="hero__actions">
          <Button variant="primary" onClick={handleStart}>
            나만의 영화 처방받기 →
          </Button>
        </div>
      </main>

      {/* ── 하단: 간단한 서비스 흐름 안내 (유리 카드) ── */}
      <section className="steps" aria-label="이용 방법">
        <article className="step">
          <span className="step__num">01</span>
          <h3 className="step__title">지금의 기분</h3>
          <p className="step__text">오늘 당신의 마음 상태를 골라요.</p>
        </article>
        <article className="step">
          <span className="step__num">02</span>
          <h3 className="step__title">원하는 감정</h3>
          <p className="step__text">영화를 본 뒤 느끼고 싶은 감정을 골라요.</p>
        </article>
        <article className="step">
          <span className="step__num">03</span>
          <h3 className="step__title">감성 처방</h3>
          <p className="step__text">어울리는 영화와 처방 메시지를 받아요.</p>
        </article>
      </section>

      {/* ── 푸터 ── */}
      <footer className="home__footer">
        <Logo />
        <p>A Film for Every Feeling.</p>
      </footer>
    </div>
  )
}
