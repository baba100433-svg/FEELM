import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'
import ProfileMenu from './ProfileMenu.jsx'
import './Navbar.css'

// 상단 네비게이션 바입니다.
// - 왼쪽: FEELM 로고 + 슬로건
// - 오른쪽: Home / Diary / About 메뉴 + 프로필 아이콘
//
// About는 FEELM을 만든 개발자 소개 페이지(/about)로 연결됩니다.
// 마이페이지(/profile)는 프로필 아이콘으로 들어갑니다.
export default function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar__inner">
        {/* 왼쪽: 로고 + 슬로건 (로고를 누르면 메인으로 이동) */}
        <div className="navbar__brand">
          <Link to="/" className="navbar__logo-link">
            <Logo />
          </Link>
          <span className="navbar__slogan">A Film for Every Feeling.</span>
        </div>

        {/* 오른쪽: 메뉴 */}
        <nav className="navbar__menu" aria-label="주요 메뉴">
          <Link to="/" className="navbar__link">
            Home
          </Link>

          {/* Search: 영화 검색 + FEELM 감정 큐레이션 탐색 */}
          <Link to="/search" className="navbar__link">
            Search
          </Link>

          {/* Diary: 날짜별로 처방받은 영화 + 감상 기록 */}
          <Link to="/diary" className="navbar__link">
            Diary
          </Link>

          {/* About: FEELM을 만든 개발자 소개 */}
          <Link to="/about" className="navbar__link">
            About
          </Link>

          {/* 프로필 아이콘(호버 시 요약 카드) → 마이페이지 */}
          <ProfileMenu />
        </nav>
      </div>
    </header>
  )
}
