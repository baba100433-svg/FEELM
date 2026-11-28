import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import MoodSelect from './pages/MoodSelect.jsx'
import DesireSelect from './pages/DesireSelect.jsx'
import Result from './pages/Result.jsx'

// 앱의 경로(라우트)를 정의하는 곳입니다.
//   /        → 메인 페이지(Home)
//   /select  → 1단계: 현재 기분 선택(MoodSelect)
//   /desire  → 2단계: 원하는 감정 선택(DesireSelect)
//   /result  → 3단계: 추천 결과(Result, 다음 단계에서 완성)
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/select" element={<MoodSelect />} />
      <Route path="/desire" element={<DesireSelect />} />
      <Route path="/result" element={<Result />} />
    </Routes>
  )
}
