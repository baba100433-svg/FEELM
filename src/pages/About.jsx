import { ExternalLink } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import './About.css'

// FEELM을 만든 개발자를 소개하는 페이지입니다.
// 각 개발자 카드에서 개인 홈페이지로 이동할 수 있습니다.
const DEVELOPERS = [
  {
    name: '김은지',
    url: 'https://fluffy-macaron-40fbc1.netlify.app',
  },
  {
    name: '정다빈',
    url: 'https://silly-treacle-23873f.netlify.app',
  },
]

export default function About() {
  return (
    <div className="about-page">
      <Navbar />

      <main className="about">
        <header className="about__header">
          <h1 className="about__title">👋 About FEELM</h1>
          <p className="about__subtitle">
            지금 당신의 기분에 꼭 맞는 영화를 처방해 드려요. FEELM을 만든
            개발자를 소개합니다.
          </p>
        </header>

        <section className="about__devs" aria-label="개발자 소개">
          <h2 className="about__section-title">🧑‍💻 개발자</h2>
          <ul className="devs__grid">
            {DEVELOPERS.map((dev) => (
              <li key={dev.name} className="devcard">
                <span className="devcard__avatar" aria-hidden="true">
                  {dev.name.charAt(0)}
                </span>
                <p className="devcard__name">{dev.name}</p>
                <a
                  className="devcard__link"
                  href={dev.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  개인 홈페이지 <ExternalLink size={16} strokeWidth={2} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}
