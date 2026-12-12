import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import MoodSelect from './pages/MoodSelect.jsx'
import DesireSelect from './pages/DesireSelect.jsx'
import Result from './pages/Result.jsx'
import Prescription from './pages/Prescription.jsx'
import Profile from './pages/Profile.jsx'
import AddMovie from './pages/AddMovie.jsx'
import Diary from './pages/Diary.jsx'
import DiaryWrite from './pages/DiaryWrite.jsx'
import About from './pages/About.jsx'
import Search from './pages/Search.jsx'

// 앱의 경로(라우트)를 정의하는 곳입니다.
//   /        → 메인 페이지(Home)
//   /select  → 1단계: 현재 기분 선택(MoodSelect)
//   /desire  → 2단계: 원하는 감정 선택(DesireSelect)
//   /result  → 3단계: 추천 결과(Result)
//   /prescription → 고른 영화로 "오늘의 영화 처방전" 보기
//   /profile → 저장한 처방전 · 즐겨찾기 영화 · 공감 온도를 모아 보는 마이페이지
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/select" element={<MoodSelect />} />
      <Route path="/desire" element={<DesireSelect />} />
      <Route path="/result" element={<Result />} />
      <Route path="/prescription" element={<Prescription />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/add-movie" element={<AddMovie />} />
      <Route path="/diary" element={<Diary />} />
      <Route path="/diary/write" element={<DiaryWrite />} />
      <Route path="/about" element={<About />} />
      <Route path="/search" element={<Search />} />
    </Routes>
  )
}
