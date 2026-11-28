import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'

// 전역 스타일(디자인 토큰 + 기본 리셋)을 먼저 불러옵니다.
import './styles/global.css'

// React 앱의 시작점입니다.
// - BrowserRouter: 여러 페이지(경로)를 다룰 수 있게 해 줍니다.
// - React.StrictMode: 개발 중 잠재적 문제를 알려 주는 도우미입니다.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
