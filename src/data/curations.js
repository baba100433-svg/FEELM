// =====================================================================
// FEELM 자체 감정 큐레이션 데이터
// ---------------------------------------------------------------------
// 영화 검색 결과에 FEELM만의 "감정 큐레이션"을 얹기 위한 데이터입니다.
// TMDB 공식 정보가 아니라 FEELM이 직접 고른 값입니다.
//   - 어떤 기분(moods)일 때 어울리는지
//   - 보고 나면 느낄 수 있는 감정(desires) = 추천 감정 키워드
//   - 분위기 키워드(keywords)
//   - 왜 이 감정에 어울리는지(reason)
//   - 짧은 영화 처방 메시지(message)
//
// 각 항목은 TMDB movie id(tmdbId)와 제목(title / enTitle)을 함께 적어 둡니다.
//   - 검색 결과의 tmdbId가 맞으면 id로 바로 찾고,
//   - id가 다르더라도 제목이 같으면 찾도록 "제목 기준"도 함께 봅니다.
//     (TMDB id가 지역/버전에 따라 달라질 수 있어 이중으로 안전하게 둡니다.)
//
// 큐레이션이 없는 영화는 getCuration()이 null을 돌려주고,
// 화면에서 "준비 중" 안내를 보여 줍니다.
//
// moods.js의 id:   happy, tired, sad, angry, excited, calm, lonely, anxious
// desires.js의 id: comfort, healing, joy, thrill, courage, catharsis,
//                  inspiration, excitement
//
// 나중에 AWS로 옮길 때:
//   이 배열 하나하나가 DynamoDB 항목이 됩니다.
//   아래 getCuration() 시그니처만 유지하면 데이터 출처만 교체하면 됩니다.
// =====================================================================

export const CURATIONS = [
  {
    tmdbId: null, // 리틀 포레스트(한국, 2018)는 지역별 id 편차가 있어 제목으로 매칭
    title: '리틀 포레스트',
    enTitle: 'Little Forest',
    moods: ['tired', 'anxious', 'sad'],
    desires: ['comfort', 'healing'],
    keywords: ['따뜻함', '잔잔함', '위로', '힐링'],
    reason:
      '바쁜 일상에 지쳤을 때, 천천히 흐르는 시골의 사계절과 소박한 밥상이 마음을 가만히 쉬게 해 줘요.',
    message: '오늘 하루가 버거웠다면, 따뜻한 밥 한 끼 같은 이 영화 한 편 어때요?',
  },
  {
    tmdbId: 116745,
    title: '월터의 상상은 현실이 된다',
    enTitle: 'The Secret Life of Walter Mitty',
    moods: ['tired', 'lonely', 'anxious'],
    desires: ['courage', 'inspiration', 'thrill'],
    keywords: ['용기', '설렘', '성장', '도전'],
    reason:
      '멈춰 있는 것 같은 하루에, 한 걸음 내디딜 용기를 건네주는 영화예요.',
    message: '상상만 하던 일, 오늘은 이 영화와 함께 첫걸음을 상상해 봐요.',
  },
  {
    tmdbId: 150540,
    title: '인사이드 아웃',
    enTitle: 'Inside Out',
    moods: ['sad', 'angry', 'anxious'],
    desires: ['comfort', 'inspiration', 'healing'],
    keywords: ['위로', '공감', '따뜻함', '성장'],
    reason:
      '슬픔에도 소중한 역할이 있다는 걸 다정하게 보여 줘요. 내 감정을 가만히 들여다보고 싶을 때 좋아요.',
    message: '슬퍼도 괜찮아요. 이 영화가 당신의 모든 감정을 안아 줄 거예요.',
  },
  {
    tmdbId: 354912,
    title: '코코',
    enTitle: 'Coco',
    moods: ['sad', 'lonely', 'calm'],
    desires: ['catharsis', 'comfort', 'inspiration'],
    keywords: ['가족', '그리움', '눈물', '음악'],
    reason:
      '그리운 사람이 떠오르는 밤, 기억하는 한 사라지지 않는다는 위로를 건네요.',
    message: '마음껏 울어도 되는 밤이에요. 음악과 함께 그리운 이를 떠올려 봐요.',
  },
  {
    tmdbId: 324857,
    title: '스파이더맨: 뉴 유니버스',
    enTitle: 'Spider-Man: Into the Spider-Verse',
    moods: ['tired', 'sad', 'anxious'],
    desires: ['courage', 'excitement', 'joy'],
    keywords: ['도약', '다채로움', '용기', '에너지'],
    reason:
      '누구나 가면을 쓸 수 있다는 메시지가, 주저앉은 날에 다시 뛰어오를 힘을 줘요.',
    message: '한 번쯤은 눈 딱 감고 믿음의 도약을 해 봐요. 이 영화처럼요.',
  },
  {
    tmdbId: 313369,
    title: '라라랜드',
    enTitle: 'La La Land',
    moods: ['lonely', 'calm', 'excited'],
    desires: ['thrill', 'catharsis', 'inspiration'],
    keywords: ['설렘', '꿈', '재즈', '아련함'],
    reason:
      '꿈과 사랑 사이에서 흔들리는 마음을, 아름다운 음악과 색채로 어루만져 줘요.',
    message: '이룰 수 없었던 무언가가 떠오른다면, 오늘 밤 이 영화와 함께해요.',
  },
]

// 제목 비교용 정규화: 공백 제거 + 소문자 (영문/한글 모두 적용).
function norm(s) {
  return String(s ?? '').trim().toLowerCase().replace(/\s+/g, '')
}

// =====================================================================
// 장르 기반 자동 큐레이션
// ---------------------------------------------------------------------
// 손으로 쓴 큐레이션(CURATIONS)이 없는 영화를 위해, TMDB가 주는 장르로
// 기분(moods)·감정 키워드(desires)·분위기 키워드·추천 문구를 자동 생성합니다.
//
// 한계: 장르만 보고 추정하므로 같은 장르의 영화는 비슷한 문구가 나옵니다.
//       정성스러운 맞춤 큐레이션이 필요하면 위 CURATIONS 배열에 직접 추가하세요.
//
// 키는 TMDB가 돌려주는 한국어 장르 이름(tmdb.js의 GENRE_NAMES와 동일)입니다.
// =====================================================================
const GENRE_CURATION = {
  로맨스: {
    moods: ['lonely', 'calm', 'excited'],
    desires: ['thrill', 'healing'],
    keywords: ['설렘', '사랑', '아련함', '따뜻함'],
    reason:
      '마음이 몽글몽글해지고 싶을 때, 사랑의 설렘과 아련함이 하루를 따뜻하게 물들여 줘요.',
    message: '가슴 한편이 간질거리는 밤, 이 영화로 설렘을 채워 봐요.',
  },
  코미디: {
    moods: ['tired', 'sad', 'angry'],
    desires: ['joy', 'healing'],
    keywords: ['유쾌함', '웃음', '가벼움', '활력'],
    reason: '별생각 없이 크게 웃고 싶을 때, 복잡한 머릿속을 잠시 비워 줘요.',
    message: '오늘만큼은 아무 생각 없이, 이 영화와 함께 실컷 웃어 봐요.',
  },
  애니메이션: {
    moods: ['tired', 'sad', 'anxious'],
    desires: ['comfort', 'healing', 'joy'],
    keywords: ['따뜻함', '동심', '위로', '상상'],
    reason:
      '지친 마음을 말랑하게 풀어 주는 다정한 이야기와 그림이 포근한 위로가 돼요.',
    message: '마음이 뻣뻣해진 날, 동심으로 돌아가 이 영화에 폭 안겨 봐요.',
  },
  가족: {
    moods: ['lonely', 'sad', 'calm'],
    desires: ['comfort', 'healing'],
    keywords: ['가족', '따뜻함', '유대', '위로'],
    reason: '곁에 있는 사람의 소중함을 가만히 떠올리게 하는 따뜻한 이야기예요.',
    message: '소중한 사람이 떠오른다면, 이 영화와 함께 그 마음을 데워 봐요.',
  },
  드라마: {
    moods: ['sad', 'lonely', 'calm'],
    desires: ['catharsis', 'inspiration', 'comfort'],
    keywords: ['여운', '공감', '성장', '위로'],
    reason:
      '누군가의 삶에 깊이 빠져들며, 내 마음속 이야기도 함께 어루만지게 돼요.',
    message: '잔잔한 여운이 필요한 밤, 이 영화 한 편에 마음을 기대 봐요.',
  },
  모험: {
    moods: ['tired', 'anxious', 'calm'],
    desires: ['excitement', 'courage', 'thrill'],
    keywords: ['도전', '설렘', '에너지', '해방감'],
    reason: '답답한 일상을 벗어나고 싶을 때, 넓은 세상으로 떠나는 기분을 줘요.',
    message: '어디론가 훌쩍 떠나고 싶은 날, 이 영화로 모험을 떠나 봐요.',
  },
  액션: {
    moods: ['tired', 'angry', 'anxious'],
    desires: ['excitement', 'thrill', 'courage'],
    keywords: ['짜릿함', '쾌감', '에너지', '몰입'],
    reason: '쌓인 스트레스를 시원하게 날리고 싶을 때, 숨 쉴 틈 없이 몰입시켜 줘요.',
    message: '속이 답답한 날, 이 영화로 긴장과 쾌감을 한 번에 풀어 봐요.',
  },
  스릴러: {
    moods: ['calm', 'excited', 'anxious'],
    desires: ['excitement', 'thrill'],
    keywords: ['긴장감', '몰입', '반전', '서스펜스'],
    reason: '지루함을 확 깨고 싶을 때, 손에 땀을 쥐게 하는 긴장감이 몰입을 선물해요.',
    message: '심심한 밤을 날카롭게 깨우고 싶다면, 이 영화에 빠져 봐요.',
  },
  미스터리: {
    moods: ['calm', 'excited', 'anxious'],
    desires: ['excitement', 'inspiration', 'thrill'],
    keywords: ['궁금증', '추리', '몰입', '반전'],
    reason: '머리를 굴리며 몰입하고 싶을 때, 한 겹씩 벗겨지는 비밀이 끝까지 붙잡아요.',
    message: '뭔가에 깊이 빠져들고 싶은 날, 이 영화의 수수께끼를 따라가 봐요.',
  },
  공포: {
    moods: ['calm', 'excited'],
    desires: ['excitement', 'thrill'],
    keywords: ['긴장감', '오싹함', '전율', '자극'],
    reason: '밋밋한 일상에 강한 자극이 필요할 때, 오싹한 전율로 정신을 번쩍 들게 해요.',
    message: '무료한 밤, 짜릿한 공포로 심장을 깨우고 싶다면 이 영화예요.',
  },
  SF: {
    moods: ['tired', 'calm', 'anxious'],
    desires: ['inspiration', 'excitement', 'thrill'],
    keywords: ['상상력', '경이', '미래', '몰입'],
    reason: '현실에서 잠시 벗어나 상상의 세계로 떠나고 싶을 때 안성맞춤이에요.',
    message: '지금 이곳이 답답하다면, 이 영화로 다른 세계를 상상해 봐요.',
  },
  판타지: {
    moods: ['tired', 'sad', 'lonely'],
    desires: ['healing', 'thrill', 'inspiration'],
    keywords: ['상상', '동화', '설렘', '위로'],
    reason: '팍팍한 현실이 버거울 때, 마법 같은 이야기가 잠시 숨을 틔워 줘요.',
    message: '현실이 조금 무거운 날, 이 영화로 마법 같은 순간에 기대 봐요.',
  },
  음악: {
    moods: ['sad', 'lonely', 'excited'],
    desires: ['catharsis', 'inspiration', 'thrill'],
    keywords: ['선율', '감동', '여운', '열정'],
    reason: '마음을 울리는 선율에 기대고 싶을 때, 음악이 감정을 대신 노래해 줘요.',
    message: '말로 못 할 감정이 쌓인 밤, 이 영화의 선율에 마음을 실어 봐요.',
  },
  범죄: {
    moods: ['calm', 'excited', 'angry'],
    desires: ['excitement', 'thrill'],
    keywords: ['긴장감', '몰입', '서스펜스', '쾌감'],
    reason: '팽팽한 머리싸움에 빠져들고 싶을 때, 끝까지 눈을 뗄 수 없게 만들어요.',
    message: '묵직한 몰입이 필요한 밤, 이 영화의 긴장감에 빠져 봐요.',
  },
  역사: {
    moods: ['calm', 'sad', 'anxious'],
    desires: ['inspiration', 'catharsis', 'comfort'],
    keywords: ['묵직함', '여운', '성찰', '감동'],
    reason: '지난 시대의 이야기 속에서, 오늘을 돌아볼 깊은 울림을 얻게 돼요.',
    message: '차분히 생각에 잠기고 싶은 날, 이 영화의 묵직한 여운에 머물러 봐요.',
  },
  전쟁: {
    moods: ['calm', 'sad', 'anxious'],
    desires: ['catharsis', 'inspiration'],
    keywords: ['묵직함', '먹먹함', '성찰', '여운'],
    reason: '가슴 먹먹한 이야기에 깊이 잠기고 싶을 때, 오래 남을 울림을 건네요.',
    message: '마음을 가라앉히고 싶은 밤, 이 영화의 먹먹한 울림에 기대 봐요.',
  },
  다큐멘터리: {
    moods: ['calm', 'tired', 'anxious'],
    desires: ['inspiration', 'comfort'],
    keywords: ['사색', '울림', '현실', '성찰'],
    reason: '진짜 이야기에서 조용한 힘을 얻고 싶을 때, 담담한 울림이 마음을 채워요.',
    message: '생각을 정리하고 싶은 밤, 이 영화의 진솔한 이야기에 귀 기울여 봐요.',
  },
  서부: {
    moods: ['tired', 'calm', 'anxious'],
    desires: ['courage', 'excitement', 'thrill'],
    keywords: ['거친 낭만', '해방감', '용기', '여정'],
    reason: '정해진 틀을 벗어나고 싶을 때, 광활한 풍경과 거친 낭만이 숨통을 틔워요.',
    message: '어디론가 떠나고 싶은 날, 이 영화로 거친 자유를 느껴 봐요.',
  },
}

// 모든 장르에 하나도 안 걸렸을 때 쓰는 기본 큐레이션.
const DEFAULT_CURATION = {
  moods: ['tired', 'calm', 'anxious'],
  desires: ['healing', 'comfort'],
  keywords: ['휴식', '몰입', '여운', '위로'],
  reason: '복잡한 하루의 끝, 잠시 다른 이야기에 마음을 맡기며 쉬어 가기 좋아요.',
  message: '오늘 하루도 애썼어요. 이 영화 한 편으로 잠시 쉬어 가요.',
}

// "애니메이션 · 가족" 같은 장르 문자열을 개별 장르 이름 배열로 쪼갭니다.
function parseGenres(genre) {
  return String(genre ?? '')
    .split('·')
    .map((g) => g.trim())
    .filter(Boolean)
}

// 장르로 자동 큐레이션을 만듭니다. (손글씨 큐레이션이 없을 때 사용)
// - genre: TMDB 한국어 장르 문자열 (예: "애니메이션 · 가족")
// 반환: 큐레이션 객체 (항상 값을 돌려줌 → "준비 중" 대신 항상 무언가 표시)
export function buildGenreCuration(genre) {
  const names = parseGenres(genre)

  // 첫 번째로 매칭되는 장르의 큐레이션을 기본 뼈대로 삼습니다.
  const primary = names.map((n) => GENRE_CURATION[n]).find(Boolean)
  const base = primary ?? DEFAULT_CURATION

  // 여러 장르가 걸리면 키워드를 조금 섞어 다양성을 줍니다. (중복 제거, 최대 4개)
  const mergedKeywords = []
  for (const n of names) {
    const g = GENRE_CURATION[n]
    if (!g) continue
    for (const k of g.keywords) {
      if (!mergedKeywords.includes(k)) mergedKeywords.push(k)
    }
  }
  const keywords =
    mergedKeywords.length > 0 ? mergedKeywords.slice(0, 4) : base.keywords

  return {
    moods: base.moods,
    desires: base.desires,
    keywords,
    reason: base.reason,
    message: base.message,
    auto: true, // 자동 생성 큐레이션임을 표시 (화면에서 안내 문구에 활용 가능)
  }
}

// 영화의 FEELM 큐레이션을 가져옵니다.
// - movie: { tmdbId, title, genre }
//   ① tmdbId/제목이 손글씨 큐레이션(CURATIONS)과 맞으면 그걸 우선 사용
//   ② 없으면 장르로 자동 큐레이션을 만들어 돌려줍니다 (항상 값이 있음)
// 반환: 큐레이션 객체 (매칭 실패 시에도 장르 기반 자동 큐레이션)
export function getCuration(movie) {
  if (!movie) return null
  const { tmdbId, title, genre } = movie
  const t = norm(title)

  // ① tmdbId가 일치하면 우선 사용 (손글씨 큐레이션)
  if (tmdbId != null) {
    const byId = CURATIONS.find((c) => c.tmdbId != null && c.tmdbId === tmdbId)
    if (byId) return byId
  }

  // ② 제목(한글/영문)이 일치하면 사용 (손글씨 큐레이션)
  if (t) {
    const byTitle = CURATIONS.find(
      (c) => norm(c.title) === t || norm(c.enTitle) === t
    )
    if (byTitle) return byTitle
  }

  // ③ 손글씨 큐레이션이 없으면 장르 기반으로 자동 생성
  return buildGenreCuration(genre)
}
