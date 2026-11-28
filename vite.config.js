import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite 설정 파일
// - React 플러그인을 사용해 JSX와 빠른 새로고침(HMR)을 지원합니다.
// - server.port: 개발 서버가 실행될 포트입니다.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
})
