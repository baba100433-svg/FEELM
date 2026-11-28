import { Link } from 'react-router-dom'
import { UserCircle } from 'lucide-react'
import Logo from './Logo.jsx'
import './Navbar.css'

// 상단 네비게이션 바입니다.
// - 왼쪽: FEELM 로고 + 슬로건
// - 오른쪽: Home / About / My Picks 메뉴 + 프로필 아이콘
//
// About, My Picks, 프로필은 아직 페이지가 없습니다.
// "있는 척" 하지 않도록, 지금은 눌러도 이동하지 않는 자리표시(버튼)로 둡니다.
// 나중에 페이지가 생기면 <Link to="...">로 바꾸면 됩니다.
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
          {/* Home만 실제로 동작합니다. */}
          <Link to="/" className="navbar__link">
            Home
          </Link>

          {/* 아직 준비 중인 메뉴 (추후 <Link to="/about"> 등으로 연결) */}
          <button className="navbar__link navbar__link--soon" type="button" disabled>
            About
          </button>
          <button className="navbar__link navbar__link--soon" type="button" disabled>
            My Picks
          </button>

          {/* 프로필 아이콘 (추후 로그인/마이페이지로 연결) */}
          <button className="navbar__profile" type="button" aria-label="프로필" disabled>
            <UserCircle size={26} strokeWidth={1.5} />
          </button>
        </nav>
      </div>
    </header>
  )
}
