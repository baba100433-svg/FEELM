# 영화 포스터 이미지 넣는 곳 (선택 사항)

> **참고:** 이제 포스터는 기본적으로 **TMDB API**로 자동으로 불러옵니다.
> (`.env`에 `VITE_TMDB_API_KEY`를 넣으면 작동합니다.)
>
> 이 폴더는 **인터넷 없이도 포스터를 보이게 하고 싶을 때**를 위한
> 보조 수단입니다. 포스터 표시 우선순위는 다음과 같습니다.
>   1순위: TMDB에서 받아온 포스터
>   2순위: 이 폴더에 넣은 로컬 이미지 (아래 표의 파일 이름)
>   3순위: 둘 다 없으면 "제목이 적힌 보라색 대체 배경"

이 폴더(`public/posters/`)에 **영화 포스터 이미지 파일**을 넣으면
TMDB를 쓰지 않을 때 결과 페이지의 영화 카드에 포스터가 표시됩니다.

## 사용 방법

1. 아래 표의 **파일 이름**과 똑같은 이름으로 포스터 이미지를 저장하세요.
2. 이미지는 세로로 긴 포스터 비율(2:3)이 가장 잘 맞습니다. (예: 500 × 750)
3. 확장자는 `.jpg`로 맞춰 주세요. (다른 확장자를 쓰려면
   `src/data/movies.js`의 `poster` 경로도 같이 바꿔야 합니다.)
4. 이미지를 넣은 뒤 개발 서버(`npm run dev`)에서 새로고침하면 바로 보입니다.

> 아직 이미지를 넣지 않았어도 앱은 정상 동작합니다.
> 파일이 없으면 카드가 "제목이 적힌 보라색 대체 배경"을 자동으로 보여 줍니다.

## 저작권 주의

영화 포스터는 저작권이 있는 자료입니다.
- 학습/과제용으로 사용하되, 외부에 공개 배포할 때는 주의하세요.
- 포스터는 TMDB(https://www.themoviedb.org) 등에서 각 영화 페이지를 찾아
  내려받을 수 있습니다. (TMDB 이미지 사용 시 TMDB 약관을 확인하세요.)

## 필요한 파일 목록

| 영화 | 넣을 파일 이름 | 검색 키워드 |
|------|----------------|-------------|
| 리틀 포레스트 | `01-little-forest.jpg` | Little Forest 2018 |
| 월터의 상상은 현실이 된다 | `02-walter-mitty.jpg` | The Secret Life of Walter Mitty 2013 |
| 인사이드 아웃 | `03-inside-out.jpg` | Inside Out 2015 |
| 어바웃 타임 | `04-about-time.jpg` | About Time 2013 |
| 라라랜드 | `05-la-la-land.jpg` | La La Land 2016 |
| 쇼생크 탈출 | `06-shawshank.jpg` | The Shawshank Redemption 1994 |
| 코코 | `07-coco.jpg` | Coco 2017 Pixar |
| 트루먼 쇼 | `08-truman-show.jpg` | The Truman Show 1998 |
| 소울 | `09-soul.jpg` | Soul 2020 Pixar |
| 비긴 어게인 | `10-begin-again.jpg` | Begin Again 2013 |
| 엘라의 계곡 | `11-in-the-valley-of-elah.jpg` | In the Valley of Elah 2007 |
| 그랜드 부다페스트 호텔 | `12-grand-budapest.jpg` | The Grand Budapest Hotel 2014 |
| 빅 피쉬 | `13-big-fish.jpg` | Big Fish 2003 |
| 인터스텔라 | `14-interstellar.jpg` | Interstellar 2014 |
| 매드 맥스: 분노의 도로 | `15-mad-max-fury-road.jpg` | Mad Max Fury Road 2015 |
| 먹고 기도하고 사랑하라 | `16-eat-pray-love.jpg` | Eat Pray Love 2010 |
