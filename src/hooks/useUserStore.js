import { useSyncExternalStore } from 'react'
import * as userStore from '../services/userStore.js'

// userStore의 변화를 React 컴포넌트가 구독하기 위한 작은 도우미 훅들입니다.
// useSyncExternalStore: 외부 저장소(localStorage)의 값이 바뀌면
// 화면을 알아서 다시 그리게 해 주는 React 공식 훅입니다.

function subscribe(cb) {
  return userStore.subscribe(cb)
}

// 즐겨찾기 여부를 구독합니다. [isFav, toggle] 형태로 돌려줍니다.
export function useFavorite(movieId) {
  const isFav = useSyncExternalStore(
    subscribe,
    () => userStore.isFavorite(movieId)
  )
  const toggle = () => userStore.toggleFavorite(movieId)
  return [isFav, toggle]
}

// 공감 온도를 구독합니다.
export function useTemperature() {
  return useSyncExternalStore(subscribe, () => userStore.getTemperature())
}

// 닉네임을 구독합니다.
export function useNickname() {
  return useSyncExternalStore(subscribe, () => userStore.getNickname())
}

// 저장한 처방전 목록을 구독합니다.
export function useSavedPrescriptions() {
  return useSyncExternalStore(subscribe, () =>
    userStore.getSavedPrescriptions()
  )
}

// 즐겨찾기 영화 id 목록을 구독합니다.
export function useFavoriteIds() {
  return useSyncExternalStore(subscribe, () =>
    userStore.getFavoriteMovieIds()
  )
}

// 내가 등록한 추천 영화 목록을 구독합니다.
export function useUserMovies() {
  return useSyncExternalStore(subscribe, () => userStore.getUserMovies())
}

// 전체 다이어리 맵을 구독합니다. (쓰기가 있을 때만 참조가 바뀌어 안전)
export function useDiary() {
  return useSyncExternalStore(subscribe, () => userStore.getUser().diary)
}
