// =====================================================================
// FEELM 샘플 영화 데이터
// ---------------------------------------------------------------------
// 아직 외부 API(TMDB 등)나 AWS DynamoDB에 연결하지 않았습니다.
// 지금은 이 파일의 배열을 "데이터베이스처럼" 사용합니다.
//
// 나중에 AWS Lambda + DynamoDB로 옮길 때:
//   - 이 배열 하나하나가 DynamoDB의 한 항목(item)이 됩니다.
//   - 필드 이름(id, title, moods, desires ...)을 그대로 쓰면
//     프론트엔드 코드를 거의 바꾸지 않고 데이터 출처만 교체할 수 있습니다.
//
// 각 영화의 필드:
//   - id:        고유 번호 (DynamoDB의 파티션 키로 사용 예정)
//   - title:     제목
//   - year:      개봉 연도 (한국 개봉 기준이 아닌 원작 제작/개봉 연도)
//   - genre:     장르 (문자열)
//   - summary:   줄거리 (실제 작품 내용 기반)
//   - oneLiner:  카드에 쓰는 한 줄 소개
//   - poster:    포스터 이미지 경로 (없으면 빈 문자열 → 카드가 대체 배경을 그림)
//   - moodTags:  영화의 분위기 태그 (원하는 감정과 맞춰 봄)
//   - moods:     이 영화가 어울리는 "현재 기분" id 목록 (moods.js의 id)
//   - desires:   이 영화가 채워 줄 수 있는 "원하는 감정" id 목록 (desires.js의 id)
//   - reason:    추천 이유 (카드에 표시)
//
// moods.js의 id:   happy, tired, sad, angry, excited, calm, lonely, anxious
// desires.js의 id: comfort, healing, joy, thrill, courage, catharsis,
//                  inspiration, excitement
//
// ⚠️ 포스터 이미지는 저작권 문제가 있을 수 있어 외부 URL을 넣지 않았습니다.
//    poster가 비어 있으면 MovieCard가 제목이 적힌 그라데이션 배경을 보여 줍니다.
//    실제 포스터가 필요하면 public/posters/ 폴더에 이미지를 넣고
//    poster: '/posters/파일명.jpg' 형태로 경로만 채우면 됩니다.
// =====================================================================

export const MOVIES = [
  {
    id: 1,
    title: '리틀 포레스트',
    enTitle: 'Little Forest',
    year: 2018,
    genre: '드라마',
    summary:
      '시험과 일, 관계에 지친 혜원이 고향으로 내려와 직접 농사를 짓고 제철 음식을 해 먹으며 사계절을 보내는 이야기. 임순례 감독, 김태리 주연의 잔잔한 힐링 영화.',
    oneLiner: '지친 마음을 사계절의 밥상으로 달래는 영화',
    poster: 'https://image.tmdb.org/t/p/w500/gKmPuyjmALswSQUF94PWXoAvkKM.jpg',
    moodTags: ['따뜻함', '잔잔함', '위로', '힐링'],
    moods: ['tired', 'anxious', 'sad'],
    desires: ['comfort', 'healing'],
    reason:
      '바쁜 일상에 지쳤을 때, 천천히 흐르는 시골의 사계절과 소박한 음식이 마음을 가만히 쉬게 해 줍니다.',
  },
  {
    id: 2,
    title: '월터의 상상은 현실이 된다',
    enTitle: 'The Secret Life of Walter Mitty',
    year: 2013,
    genre: '모험 · 드라마',
    summary:
      '잡지사에서 사진 필름을 관리하며 상상 속에서만 모험을 꿈꾸던 월터가, 사라진 필름 한 장을 찾아 진짜 세계로 떠나는 여정을 그린 영화.',
    oneLiner: '상상만 하던 사람이 진짜 모험을 떠나는 이야기',
    poster: 'https://image.tmdb.org/t/p/w500/iAo1hlzsPV9XpYcLQp6Ud065tGO.jpg',
    moodTags: ['용기', '설렘', '성장', '도전'],
    moods: ['tired', 'lonely', 'anxious'],
    desires: ['courage', 'inspiration', 'thrill'],
    reason:
      '멈춰 있는 것 같은 하루에, 한 걸음 내디딜 용기를 건네주는 영화입니다.',
  },
  {
    id: 3,
    title: '인사이드 아웃',
    enTitle: 'Inside Out',
    year: 2015,
    genre: '애니메이션 · 가족',
    summary:
      '소녀 라일리의 머릿속에서 기쁨, 슬픔, 버럭, 까칠, 소심이 다섯 감정이 벌이는 이야기를 통해, 슬픔에도 소중한 역할이 있다는 것을 보여 주는 픽사 애니메이션.',
    oneLiner: '내 안의 감정들을 다정하게 들여다보는 영화',
    poster: 'https://image.tmdb.org/t/p/w500/2H1TmgdfNtsKlU9jKdeNyYL5y8T.jpg',
    moodTags: ['위로', '공감', '따뜻함', '성장'],
    moods: ['sad', 'angry', 'anxious'],
    desires: ['comfort', 'inspiration', 'healing'],
    reason:
      '복잡한 감정에 휩싸였을 때, 그 감정들이 모두 나를 위한 것임을 알려 주며 위로해 줍니다.',
  },
  {
    id: 4,
    title: '어바웃 타임',
    enTitle: 'About Time',
    year: 2013,
    genre: '로맨스 · 드라마',
    summary:
      '시간을 되돌릴 수 있는 능력을 가진 팀이 사랑을 이루고, 결국 평범한 하루하루를 소중히 사는 법을 깨닫게 되는 따뜻한 로맨스 영화.',
    oneLiner: '평범한 오늘이 얼마나 소중한지 알려 주는 영화',
    poster: 'https://image.tmdb.org/t/p/w500/ls6zswrOZVhCXQBh96DlbnLBajM.jpg',
    moodTags: ['따뜻함', '설렘', '위로', '감동'],
    moods: ['lonely', 'sad', 'tired'],
    desires: ['comfort', 'thrill', 'healing'],
    reason:
      '외롭고 지친 날, 곁에 있는 사람과 오늘의 소중함을 다시 느끼게 해 줍니다.',
  },
  {
    id: 5,
    title: '라라랜드',
    enTitle: 'La La Land',
    year: 2016,
    genre: '뮤지컬 · 로맨스',
    summary:
      '배우를 꿈꾸는 미아와 재즈 피아니스트 세바스찬이 사랑에 빠지고, 각자의 꿈과 사랑 사이에서 겪는 선택을 그린 뮤지컬 영화.',
    oneLiner: '꿈과 사랑 사이, 눈부시게 설레는 뮤지컬',
    poster: 'https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg',
    moodTags: ['설렘', '꿈', '아련함', '감동'],
    moods: ['happy', 'excited', 'lonely'],
    desires: ['thrill', 'inspiration', 'catharsis'],
    reason:
      '가슴 뛰는 음악과 색채 속에서, 꿈을 향한 설렘을 다시 떠올리게 하는 영화입니다.',
  },
  {
    id: 6,
    title: '쇼생크 탈출',
    enTitle: 'The Shawshank Redemption',
    year: 1994,
    genre: '드라마',
    summary:
      '누명을 쓰고 감옥에 갇힌 앤디가 희망을 잃지 않고 오랜 시간 끝에 자유를 되찾는 과정을 그린 명작 드라마.',
    oneLiner: '어떤 벽 안에서도 희망을 잃지 않는 이야기',
    poster: 'https://image.tmdb.org/t/p/w500/9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg',
    moodTags: ['희망', '용기', '감동', '극복'],
    moods: ['sad', 'anxious', 'angry'],
    desires: ['courage', 'inspiration', 'catharsis'],
    reason:
      '마음이 가라앉은 날, 끝까지 희망을 붙드는 이야기가 다시 일어설 힘을 줍니다.',
  },
  {
    id: 7,
    title: '코코',
    enTitle: 'Coco',
    year: 2017,
    genre: '애니메이션 · 가족',
    summary:
      '음악을 사랑하는 소년 미구엘이 죽은 자들의 세상으로 들어가 가족의 비밀과 사랑을 알게 되는 픽사 애니메이션.',
    oneLiner: '기억과 사랑에 관한 눈물 나는 애니메이션',
    poster: 'https://image.tmdb.org/t/p/w500/6Ryitt95xrO8KXuqRGm1fUuNwqF.jpg',
    moodTags: ['감동', '따뜻함', '가족', '눈물'],
    moods: ['sad', 'lonely', 'happy'],
    desires: ['catharsis', 'comfort', 'healing'],
    reason:
      '그리움이 밀려오는 날, 가족과 기억의 소중함으로 마음을 따뜻하게 적셔 줍니다.',
  },
  {
    id: 8,
    title: '트루먼 쇼',
    enTitle: 'The Truman Show',
    year: 1998,
    genre: '드라마 · SF',
    summary:
      '태어날 때부터 거대한 방송 세트에서 살아온 트루먼이, 자신의 삶이 방송이라는 사실을 깨닫고 진짜 세계로 나아가려는 이야기.',
    oneLiner: '진짜 내 삶을 찾아 나서는 이야기',
    poster: 'https://image.tmdb.org/t/p/w500/vuza0WqY239yBXOadKlGwJsZJFE.jpg',
    moodTags: ['자유', '용기', '각성', '통찰'],
    moods: ['anxious', 'tired', 'angry'],
    desires: ['courage', 'inspiration'],
    reason:
      '틀에 갇힌 듯 답답할 때, 진짜 나를 찾아 문을 여는 용기를 생각하게 합니다.',
  },
  {
    id: 9,
    title: '소울',
    enTitle: 'Soul',
    year: 2020,
    genre: '애니메이션 · 가족',
    summary:
      '재즈 피아니스트를 꿈꾸던 조가 사고로 영혼이 되어, 삶의 의미와 평범한 순간의 가치를 다시 바라보게 되는 픽사 애니메이션.',
    oneLiner: '사는 것 자체의 반짝임을 일깨우는 영화',
    poster: 'https://image.tmdb.org/t/p/w500/hm58Jw4Lw8OIeECIq5qyPYhAeRJ.jpg',
    moodTags: ['위로', '통찰', '잔잔함', '감동'],
    moods: ['tired', 'anxious', 'lonely'],
    desires: ['healing', 'inspiration', 'comfort'],
    reason:
      '무엇을 위해 사는지 지칠 때, 평범한 하루의 반짝임을 다시 느끼게 해 줍니다.',
  },
  {
    id: 10,
    title: '비긴 어게인',
    enTitle: 'Begin Again',
    year: 2013,
    genre: '음악 · 드라마',
    summary:
      '실연으로 무너진 싱어송라이터 그레타와, 바닥까지 내려간 음반 제작자 댄이 뉴욕의 거리에서 함께 음악을 만들며 다시 일어서는 이야기. 존 카니 감독 작품.',
    oneLiner: '다시 시작할 용기를 주는 음악 영화',
    poster: 'https://image.tmdb.org/t/p/w500/qx4HXHXt528hS4rwePZbZo20xqZ.jpg',
    moodTags: ['위로', '설렘', '회복', '음악'],
    moods: ['sad', 'tired', 'lonely'],
    desires: ['courage', 'healing', 'comfort'],
    reason:
      '모든 게 끝난 것 같은 날, 음악과 함께 다시 시작하는 두 사람이 위로를 건넵니다.',
  },
  {
    id: 11,
    title: '엘라의 계곡',
    enTitle: 'In the Valley of Elah',
    year: 2007,
    genre: '드라마 · 미스터리',
    summary:
      '전쟁에서 돌아온 아들의 실종을 추적하는 아버지의 이야기를 통해 전쟁의 상처를 조용히 들여다보는 드라마.',
    oneLiner: '조용히 가라앉는 묵직한 드라마',
    poster: 'https://image.tmdb.org/t/p/w500/ufCkeypovY01Dm123I2aPvGUA5H.jpg',
    moodTags: ['묵직함', '통찰', '먹먹함'],
    moods: ['angry', 'sad'],
    desires: ['catharsis', 'inspiration'],
    reason:
      '화가 가라앉지 않는 날, 묵직한 이야기 속에서 감정을 천천히 가라앉혀 줍니다.',
  },
  {
    id: 12,
    title: '그랜드 부다페스트 호텔',
    enTitle: 'The Grand Budapest Hotel',
    year: 2014,
    genre: '코미디 · 모험',
    summary:
      '전설적인 호텔 지배인 구스타브와 벨보이 제로가 명화 도난 사건에 휘말리며 벌어지는, 웨스 앤더슨 특유의 유쾌하고 아기자기한 모험극.',
    oneLiner: '보기만 해도 기분 좋아지는 유쾌한 모험',
    poster: 'https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg',
    moodTags: ['유쾌함', '경쾌함', '위트', '즐거움'],
    moods: ['happy', 'tired', 'angry'],
    desires: ['joy', 'excitement'],
    reason:
      '기분 전환이 필요할 때, 알록달록한 화면과 속도감 있는 이야기가 웃음을 줍니다.',
  },
  {
    id: 13,
    title: '빅 피쉬',
    enTitle: 'Big Fish',
    year: 2003,
    genre: '판타지 · 드라마',
    summary:
      '허풍 가득한 이야기를 늘어놓던 아버지의 삶을, 아들이 뒤늦게 이해하게 되는 팀 버튼 감독의 환상적인 드라마.',
    oneLiner: '허풍 같던 삶이 결국 사랑이었던 이야기',
    poster: 'https://image.tmdb.org/t/p/w500/tjK063yCgaBAluVU72rZ6PKPH2l.jpg',
    moodTags: ['따뜻함', '감동', '상상', '눈물'],
    moods: ['lonely', 'sad', 'tired'],
    desires: ['catharsis', 'comfort', 'inspiration'],
    reason:
      '마음이 허전한 날, 환상 같은 이야기 끝의 뭉클한 사랑이 눈시울을 적셔 줍니다.',
  },
  {
    id: 14,
    title: '인터스텔라',
    enTitle: 'Interstellar',
    year: 2014,
    genre: 'SF · 모험',
    summary:
      '황폐해진 지구를 떠나 인류의 새 터전을 찾아 우주로 향하는 탐험대의 여정과, 시간을 넘는 부녀의 사랑을 그린 크리스토퍼 놀란 감독의 SF.',
    oneLiner: '우주를 가로지르는 압도적인 스케일의 SF',
    poster: 'https://image.tmdb.org/t/p/w500/yQvGrMoipbRoddT0ZR8tPoR7NfX.jpg',
    moodTags: ['웅장함', '몰입', '긴장감', '감동'],
    moods: ['excited', 'happy', 'anxious'],
    desires: ['excitement', 'thrill', 'inspiration'],
    reason:
      '강렬한 몰입이 필요할 때, 광활한 우주와 시간을 넘는 이야기가 숨을 멎게 합니다.',
  },
  {
    id: 15,
    title: '매드 맥스: 분노의 도로',
    enTitle: 'Mad Max: Fury Road',
    year: 2015,
    genre: '액션 · SF',
    summary:
      '황폐한 사막 세계에서 폭주하는 추격전을 쉼 없이 몰아붙이는, 조지 밀러 감독의 고강도 액션 영화.',
    oneLiner: '멈추지 않고 질주하는 극강의 액션',
    poster: 'https://image.tmdb.org/t/p/w500/ulcAi4dKpAjHwYGS08vNyx9H6I9.jpg',
    moodTags: ['강렬함', '폭발적', '긴장감', '카타르시스'],
    moods: ['angry', 'tired', 'excited'],
    desires: ['excitement', 'thrill', 'catharsis'],
    reason:
      '답답함을 날려 버리고 싶을 때, 쉴 틈 없는 질주가 속을 뻥 뚫어 줍니다.',
  },
  {
    id: 16,
    title: '먹고 기도하고 사랑하라',
    enTitle: 'Eat Pray Love',
    year: 2010,
    genre: '드라마 · 로맨스',
    summary:
      '삶에 지친 리즈가 이탈리아·인도·발리를 여행하며 음식과 명상, 사랑을 통해 자신을 다시 찾아가는 이야기.',
    oneLiner: '나를 다시 찾아 떠나는 여행 같은 영화',
    poster: 'https://image.tmdb.org/t/p/w500/gjR5zUeMGV6UNqtI0OuzqrLQcjU.jpg',
    moodTags: ['힐링', '여유', '성찰', '위로'],
    moods: ['tired', 'lonely', 'anxious'],
    desires: ['healing', 'comfort', 'inspiration'],
    reason:
      '모든 걸 내려놓고 쉬고 싶을 때, 여행처럼 느긋하게 나를 돌보는 법을 보여 줍니다.',
  },
]
