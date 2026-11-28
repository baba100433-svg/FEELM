// =====================================================================
// API 통신 모듈 (AWS 연결 준비용 자리)
// ---------------------------------------------------------------------
// 아직 AWS 백엔드는 연결하지 않았습니다. 이 파일은 "앞으로 어디에
// API 호출 코드를 넣을지" 정해 두는 뼈대입니다.
//
// 나중에 AWS API Gateway 주소가 생기면:
//   1) 프로젝트 루트의 .env 파일에 VITE_API_BASE_URL 값을 넣고
//   2) 아래 함수 안에서 fetch(`${API_BASE_URL}/...`) 형태로 호출합니다.
//
// ⚠️ API 키/비밀값은 이 프론트엔드 코드에 절대 직접 쓰지 마세요.
//    민감한 값은 AWS Lambda 같은 서버 쪽에 두고, 프론트는 공개 가능한
//    엔드포인트 주소만 환경변수로 사용합니다.
// =====================================================================

// import.meta.env: Vite가 .env 파일의 값을 읽어 넣어 주는 통로입니다.
// (VITE_ 로 시작하는 변수만 프론트엔드에서 사용할 수 있습니다.)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

// 예시: 감정 조합으로 영화 추천을 요청하는 함수 (다음 단계에서 구현)
// export async function fetchRecommendations({ currentMood, desiredMood }) {
//   const res = await fetch(`${API_BASE_URL}/recommend`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ currentMood, desiredMood }),
//   })
//   if (!res.ok) throw new Error('추천 요청에 실패했습니다.')
//   return res.json()
// }

export { API_BASE_URL }
