// =====================================================================
// 원하는 감정(영화를 본 뒤 느끼고 싶은 감정) 목록 데이터
// ---------------------------------------------------------------------
// 2단계에서 보여 줄 "원하는 감정" 카드의 내용입니다.
// 1단계의 '현재 기분'(moods.js)과 목적이 다릅니다.
//   - moods.js:   지금 내 상태 (예: 지쳤어, 우울해)
//   - desires.js: 영화를 보고 나서 느끼고 싶은 감정 (예: 위로, 설렘)
//
// 구조는 moods.js와 똑같이 맞춰, MoodCard 컴포넌트를 그대로 재사용합니다.
//   - id:   영문 고유 값 (추천 로직에서 사용)
//   - name: 카드에 크게 보이는 감정 이름
//   - desc: 짧은 설명
//   - icon: lucide-react 아이콘 이름
// =====================================================================

export const DESIRES = [
  {
    id: 'comfort',
    name: '위로',
    desc: '따뜻한 위안을 받고 싶어요',
    icon: 'HeartHandshake',
  },
  {
    id: 'healing',
    name: '힐링',
    desc: '마음이 편안해지고 싶어요',
    icon: 'Leaf',
  },
  {
    id: 'joy',
    name: '즐거움',
    desc: '유쾌하게 웃고 싶어요',
    icon: 'Laugh',
  },
  {
    id: 'thrill',
    name: '설렘',
    desc: '가슴 뛰는 기분을 느끼고 싶어요',
    icon: 'Sparkles',
  },
  {
    id: 'courage',
    name: '용기',
    desc: '다시 힘을 내고 싶어요',
    icon: 'Flame',
  },
  {
    id: 'catharsis',
    name: '카타르시스',
    desc: '펑펑 울며 후련해지고 싶어요',
    icon: 'CloudRain',
  },
  {
    id: 'inspiration',
    name: '영감',
    desc: '생각할 거리를 얻고 싶어요',
    icon: 'Lightbulb',
  },
  {
    id: 'excitement',
    name: '짜릿함',
    desc: '긴장감 넘치는 몰입을 원해요',
    icon: 'Zap',
  },
]
