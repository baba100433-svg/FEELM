import { Link } from 'react-router-dom'
import { UserCircle, Heart, Bookmark } from 'lucide-react'
import {
  useNickname,
  useTemperature,
  useSavedPrescriptions,
  useFavoriteIds,
} from '../hooks/useUserStore.js'
import { BASE_TEMPERATURE } from '../services/userStore.js'
import './ProfileMenu.css'

// 공감 온도에 따라 색/이모지를 정합니다. (Profile 페이지와 동일 기준)
function tempFace(temp) {
  if (temp >= 60) return { emoji: '🔥', color: '#ff5b4d' }
  if (temp >= 45) return { emoji: '😄', color: '#ff8a3d' }
  if (temp >= 38) return { emoji: '🙂', color: '#ffb02e' }
  return { emoji: '😊', color: '#7bc47f' }
}

// 네비게이션 바의 프로필 아이콘입니다.
// - 아이콘을 누르면 마이페이지(/profile)로 이동
// - 마우스를 올리거나(hover) 포커스하면(focus) 요약 카드가 뜹니다.
//   (CSS :hover / :focus-within 로만 열고 닫아 상태 관리가 단순합니다.)
export default function ProfileMenu() {
  const nickname = useNickname()
  const temperature = useTemperature()
  // 처방전 수에는 실제 처방전만 셉니다. (검색 후 다이어리 기록용 항목 제외)
  const savedCount = useSavedPrescriptions().filter(
    (rx) => rx.source !== 'diary'
  ).length
  const favCount = useFavoriteIds().length
  const face = tempFace(temperature)

  // 온도 막대 길이(%): 36.5℃ → 0%, 100℃ → 100%
  const barPercent = Math.min(
    100,
    Math.max(
      0,
      ((temperature - BASE_TEMPERATURE) / (100 - BASE_TEMPERATURE)) * 100
    )
  )

  return (
    <div className="profile-menu">
      {/* 아이콘(클릭 시 마이페이지로) */}
      <Link
        to="/profile"
        className="navbar__profile"
        aria-label={`${nickname} 프로필 열기`}
      >
        <UserCircle size={26} strokeWidth={1.5} />
      </Link>

      {/* 호버/포커스 시 뜨는 요약 카드 */}
      <div className="profile-pop" role="tooltip">
        {/* 1구역: 닉네임 */}
        <div className="profile-pop__head">
          <span className="profile-pop__avatar">
            <UserCircle size={30} strokeWidth={1.5} />
          </span>
          <p className="profile-pop__name">{nickname}</p>
        </div>

        {/* 2구역: 공감 온도 + 가로 온도줄 */}
        <div className="profile-pop__box">
          <div className="profile-pop__temp-row">
            <span className="profile-pop__temp-label">공감 온도</span>
            <span className="profile-pop__temp" style={{ color: face.color }}>
              {face.emoji} {temperature.toFixed(1)}℃
            </span>
          </div>
          <div className="profile-pop__bar">
            <div
              className="profile-pop__bar-fill"
              style={{
                width: `${barPercent}%`,
                background: `linear-gradient(90deg, #cfe8ff, ${face.color})`,
              }}
            />
          </div>
        </div>

        {/* 3구역: 처방전 / 즐겨찾기 (누르면 해당 섹션으로 이동) */}
        <div className="profile-pop__stats">
          <Link
            to="/profile#saved-prescriptions"
            className="profile-pop__stat"
          >
            <Bookmark size={15} strokeWidth={2} />
            처방전 <b>{savedCount}</b>
          </Link>
          <Link to="/profile#favorites" className="profile-pop__stat">
            <Heart size={15} strokeWidth={2} />
            즐겨찾기 <b>{favCount}</b>
          </Link>
        </div>

      </div>
    </div>
  )
}
