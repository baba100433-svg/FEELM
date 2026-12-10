import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Logo from '../components/Logo.jsx'
import Button from '../components/Button.jsx'
import './Home.css'

// 메인 타이틀에 쓸 문구 (타자기 효과로 한 글자씩 찍힙니다)
const HERO_TEXT = 'A Film for Every Feeling.'

// FEELM 메인(랜딩) 페이지입니다.
export default function Home() {
  // useNavigate: 버튼을 눌렀을 때 다른 페이지로 이동시키는 도구입니다.
  const navigate = useNavigate()

  // 타자기 효과: HERO_TEXT를 한 글자씩 늘려 가며 보여 줍니다.
  const [typed, setTyped] = useState('')
  useEffect(() => {
    let i = 0
    const timer = setInterval(() => {
      i += 1
      setTyped(HERO_TEXT.slice(0, i))
      if (i >= HERO_TEXT.length) clearInterval(timer)
    }, 140) // 글자당 140ms (느리게)
    return () => clearInterval(timer)
  }, [])
  const typingDone = typed.length >= HERO_TEXT.length

  // "나만의 영화 처방받기" 버튼을 누르면 1단계(현재 기분 선택)로 이동합니다.
  function handleStart() {
    navigate('/select')
  }

  // 배경에 흩날릴 장식들 (구름·별로 통일).
  // 홈 화면에만 쓰며, 내용이 아니라 장식이라 aria-hidden 처리합니다.
  // - start: 화면 세로 어디에서 시작할지(%). 처음부터 곳곳에 퍼져 보이게 함.
  // - delay가 음수면 "이미 진행 중"인 상태로 시작해 기다림 없이 바로 보입니다.
  // 꽃잎처럼 위에서 아래로 살랑살랑 떨어지는 장식들 (연핑크 하트 + 별).
  // - left: 가로 위치(%)
  // - delay가 음수면 "이미 떨어지는 중"으로 시작해 기다림 없이 보입니다.
  // - dur: 한 번 떨어지는 데 걸리는 시간 (클수록 천천히)
  // 배경 장식 (홈 전용). type이 'bubble'이면 CSS로 그린 투명 비눗방울,
  // 그 외에는 이모지(e)를 그립니다.
  const floaties = [
    { type: 'bubble', left: '10%', size: '2.2rem', delay: '-3s', dur: '12s' },
    { type: 'emoji', e: '⭐', left: '24%', size: '1.4rem', delay: '-7s', dur: '10s' },
    { type: 'bubble', left: '38%', size: '2.8rem', delay: '-2s', dur: '13s' },
    { type: 'bubble', left: '54%', size: '1.7rem', delay: '-8s', dur: '9s' },
    { type: 'emoji', e: '⭐', left: '68%', size: '1.3rem', delay: '-5s', dur: '11s' },
    { type: 'bubble', left: '80%', size: '2.4rem', delay: '-1s', dur: '14s' },
    { type: 'bubble', left: '92%', size: '1.9rem', delay: '-9s', dur: '10s' },
  ]

  return (
    <div className="home">
      {/* 배경 장식: 천천히 떠오르며 흩날리는 구름·별·하트 (홈 전용) */}
      <div className="home__sky" aria-hidden="true">
        {floaties.map((f, i) =>
          f.type === 'bubble' ? (
            // CSS 비눗방울 (투명 + 하이라이트)
            <span
              key={i}
              className="home__floaty home__bubble"
              style={{
                left: f.left,
                width: f.size,
                height: f.size,
                animationDelay: f.delay,
                animationDuration: f.dur,
              }}
            />
          ) : (
            // 이모지 장식 (구름·별)
            <span
              key={i}
              className="home__floaty"
              style={{
                left: f.left,
                fontSize: f.size,
                animationDelay: f.delay,
                animationDuration: f.dur,
              }}
            >
              {f.e}
            </span>
          )
        )}
      </div>

      {/* 감정 선택 페이지와 동일한 네비게이션 바 */}
      <Navbar />

      {/* ── 히어로 영역: 메인 카피 + 소개 + CTA ── */}
      <main className="hero">

        <h1 className="hero__title" aria-label={HERO_TEXT}>
          <span aria-hidden="true">{typed}</span>
          <span
            className={`hero__caret ${
              typingDone ? 'hero__caret--blink' : ''
            }`}
            aria-hidden="true"
          />
        </h1>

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
