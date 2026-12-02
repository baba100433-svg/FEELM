# FEELM 배포 가이드 (AWS Amplify Hosting)

GitHub 저장소를 AWS Amplify에 연결해 자동 배포하는 방법입니다.

---

## 0. 준비물

- GitHub 저장소: `baba100433-svg/FEELM` (main 브랜치에 코드 push 완료)
- AWS 계정 로그인
- TMDB API 키 (포스터용) — 로컬 `.env`에 넣었던 그 값

---

## 1. GitHub App 권한 먼저 맞추기 (403 에러 예방)

> ⚠️ "Resource not accessible by integration ... 403" 에러가 나면
> 거의 항상 **GitHub App이 FEELM 저장소에 접근 권한이 없어서**입니다.
> 저장소 연결 **전에** 아래를 먼저 해두면 깔끔합니다.

1. 브라우저에서 열기: <https://github.com/settings/installations>
2. **AWS Amplify** 앱 찾기 → **Configure(설정)** 클릭
3. **Repository access(저장소 접근)** 에서:
   - **All repositories(모든 저장소)** 선택, 또는
   - **Only select repositories** → **FEELM** 추가
4. **Save** 클릭

> 중요: FEELM을 소유한 계정(`baba100433-svg`)에 App이 설치돼야 합니다.
> 다른 계정에 설치돼 있으면 그 계정으로 다시 설치하세요.

---

## 2. Amplify에서 앱 만들기

1. AWS 콘솔 → **Amplify** 검색 → 들어가기
2. **New app → Host web app** (또는 "앱 배포")
3. 소스: **GitHub** 선택 → 인증
4. **"목록에서 선택"** 방식 사용 (URL 직접 입력보다 권한 연결이 안정적)
   - 저장소: **FEELM**
   - 브랜치: **main**
5. "모노 리포지토리" 체크는 **하지 않음**

---

## 3. 빌드 설정

- Amplify가 저장소의 `amplify.yml`을 자동 인식합니다. 그대로 두세요.
- (혹시 수동 설정이면: 빌드 명령 `npm run build`, 출력 폴더 `dist`)

---

## 4. 환경 변수 추가 (포스터용) — 꼭!

**Advanced settings → Environment variables** 에서 추가:

| Key | Value |
|-----|-------|
| `VITE_TMDB_API_KEY` | (로컬 .env에 넣었던 TMDB 키) |

- 이게 없으면 배포본에서 포스터 대신 "제목 대체 배경"만 나옵니다.
- 이 키는 프론트엔드 빌드에 포함되어 브라우저에 노출됩니다.
  (읽기 전용 이미지 키라 과제용으로는 허용 가능. 완전히 숨기려면
  이후 AWS Lambda 경유로 바꿔야 합니다.)

---

## 5. 배포

- **Save and deploy** 클릭 → 3~5분 대기
- 완료되면 `https://main.xxxxxxxx.amplifyapp.com` 주소가 생깁니다.

---

## 6. SPA 새로고침 404 방지 (리다이렉트) — 꼭!

React Router를 쓰므로, `/select`·`/result`에서 새로고침하면 404가 납니다.
좌측 메뉴 **Rewrites and redirects(재작성 및 리디렉션)** → **Add**:

| Source address | Target address | Type |
|----------------|----------------|------|
| `</^[^.]+$\|\.(?!(css\|gif\|ico\|jpg\|js\|png\|txt\|svg\|woff\|woff2\|ttf\|map\|json)$)([^.]+$)/>` | `/index.html` | `200 (Rewrite)` |

저장하면 끝. 이제 어떤 경로로 들어오거나 새로고침해도 앱이 정상 동작합니다.

---

## 7. 이후 업데이트 방법

코드를 고친 뒤 `git push` 하면 Amplify가 자동으로 다시 빌드·배포합니다.
(별도 작업 불필요)

---

## 문제 해결

- **403 / webhook 에러**: 1번(GitHub App 권한) 다시 확인. "URL 입력" 대신 "목록에서 선택" 사용.
- **빌드 실패**: Amplify 빌드 로그 확인. 로컬에서 `npm run build`가 되는지 먼저 점검.
- **포스터 안 뜸**: 4번 환경 변수(`VITE_TMDB_API_KEY`)가 들어갔는지 확인.
- **새로고침 시 404**: 6번 리다이렉트 규칙 확인.
