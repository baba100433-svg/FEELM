# 🎬 FEELM — Sprint 1 기록

> **팀:** 빵이즈 (2인팀) · **프로젝트:** FEELM — 감성 영화 큐레이션 웹서비스
> **슬로건:** A Film for Every Feeling. (오늘의 기분에 영화 한 편을 처방하다.)

---

## 1. 스프린트 개요

| 항목 | 내용 |
|------|------|
| 스프린트 | Sprint 1 |
| 목표 | 개발 환경 구축 + 감정 기반 영화 추천 핵심 플로우 완성 + AWS 배포 |
| 기술 스택 | React, Vite, JavaScript, React Router, lucide-react |
| 인프라 | AWS Amplify Hosting, TMDB API(포스터) |
| 저장소 | github.com/baba100433-svg/FEELM |
| 배포 주소 | https://main.d2eif29x5kkelb.amplifyapp.com |

---

## 2. 이번 스프린트에 완료한 것 (Done)

- [x] React + Vite 프로젝트 초기 환경 구축 (폴더 구조, 디자인 토큰)
- [x] 메인(랜딩) 페이지 — 로고, 메인 카피, CTA
- [x] 1단계 **현재 기분 선택** 페이지 (감정 8종, 카드 선택, 상태 관리)
- [x] 2단계 **원하는 감정 선택** 페이지 (감정 8종, 선택값 전달)
- [x] 3단계 **추천 결과** 페이지 (처방 메시지 + 영화 3편 + BEST PICK)
- [x] 규칙 기반 영화 추천 로직 (감정 조합 점수 계산, 동점 랜덤)
- [x] 샘플 영화 데이터 16편 (실제 작품 기반)
- [x] 영화 상세 모달 (줄거리·분위기·추천 이유)
- [x] "다른 영화 추천받기" / "감정 다시 선택하기" 인터랙션
- [x] 시네마틱 디자인 시스템 통일 (네이비·퍼플·라벤더)
- [x] TMDB API 연동 — 영화 포스터 자동 로딩
- [x] 선택 데이터 유지 (sessionStorage — 새로고침해도 유지)
- [x] GitHub 저장소 푸시 + AWS Amplify 자동 배포 연결

---

## 3. 서비스 핵심 플로우

```
메인 페이지
   └─ "나만의 영화 처방받기" 클릭
        └─ 1단계: 현재 기분 선택 (예: 지쳤어)
             └─ 2단계: 원하는 감정 선택 (예: 위로)
                  └─ 3단계: 추천 결과
                       ├─ 오늘의 처방 메시지 (기분×감정 조합별로 달라짐)
                       └─ 어울리는 영화 3편 (포스터·추천 이유·BEST PICK)
```

---

## 4. 추천 로직 요약

영화마다 "어울리는 현재 기분(moods)"과 "채워 줄 감정(desires)" 태그를 부여하고 점수를 계산:

| 조건 | 점수 |
|------|------|
| 현재 기분이 영화의 기분 태그와 일치 | +2 |
| 원하는 감정이 영화의 감정 태그와 일치 | +3 |
| 둘 다 일치 (딱 맞는 영화) | +2 보너스 |

→ 점수 높은 3편 추천. 동점 영화는 매번 랜덤으로 섞어, 같은 감정을 다시 골라도 추천이 고정되지 않음.

**예시:** `지쳤어 + 위로` → 리틀 포레스트 · 어바웃 타임 · 먹고 기도하고 사랑하라 (각 7점)

---

## 5. 폴더 구조

```
src/
├─ pages/        (Home, MoodSelect, DesireSelect, Result)
├─ components/   (Navbar, Logo, Button, StepIndicator,
│                 MoodCard, MovieCard, MovieModal)
├─ data/         (moods, desires, movies, recommend)
├─ services/     (tmdb, api — AWS 연결 준비용)
└─ styles/       (global.css — 디자인 토큰)
```

---

## 6. 트러블슈팅 / 배운 점

| 이슈 | 해결 |
|------|------|
| npm이 PowerShell 실행 정책에 막힘 | `npm.cmd` 직접 실행으로 우회 |
| TMDB 키가 프론트에 노출되는 문제 | `.env`로 분리 + `.gitignore`로 깃허브 차단 |
| 카드 포스터가 안 뜨고 모달만 뜸 | 이미지 `loading="lazy"` + opacity 버그 → 제거 |
| 모달 포스터가 잘림 | `object-fit: cover` → `contain`으로 변경 |
| Amplify 연결 시 403 (webhook 권한) | GitHub App 저장소 접근 권한 부여로 해결 |

---

## 7. 알려진 이슈 / 다음 스프린트 할 일 (To-Do)

- [ ] **배포본 `/result` 새로고침 404** → Amplify "Rewrites and redirects"에 SPA 리다이렉트 규칙 추가 필요 (진행 중)
- [ ] 메인 페이지 등 디자인 디테일 추가 수정 (팀 피드백 반영)
- [ ] 관심 영화 저장/조회 (AWS DynamoDB 연동)
- [ ] 별점·감상평, 나만의 영화 처방 기록
- [ ] TMDB 호출을 AWS Lambda 경유로 전환 (API 키 완전 숨김)
- [ ] 영화 처방전 이미지 저장·공유 (AWS S3)

---

## 8. 배포 / 실행 방법

**로컬 실행**
```
npm install
npm run dev      # http://localhost:5173
```

**배포 (자동)**
- main 브랜치에 `git push` → AWS Amplify가 자동 빌드·배포
- 환경 변수 `VITE_TMDB_API_KEY`는 Amplify 콘솔에 등록
