import { useEffect, useRef, useState } from 'react'
import profileIcon from '@/assets/icons/icon-profile.svg'
import MoreIcon from '@/components/icons/MoreIcon'
import ItemList from '@/components/ItemList'
import { getProfile, getMyItems, getMyReservations } from '@/api/mypage'
import type { Profile, ApiItem, ReservationEntry } from '@/types/api'
import type { ItemStatus } from '@/components/ItemList'

const ZONE_LABEL: Record<string, string> = {
  MALE: 'A동',
  FEMALE: 'B동',
  COMMON: '공용',
}

const LIMIT = 10

interface MypageProps {
  onBack?: () => void
}

export default function Mypage({ onBack = () => window.history.back() }: MypageProps) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [myItems, setMyItems] = useState<ApiItem[]>([])
  const [itemsCursor, setItemsCursor] = useState<string | null | undefined>(undefined)
  const [loadingItems, setLoadingItems] = useState(false)

  const [myReservations, setMyReservations] = useState<ReservationEntry[]>([])
  const [reservationsCursor, setReservationsCursor] = useState<string | null | undefined>(undefined)
  const [loadingReservations, setLoadingReservations] = useState(false)

  const [error, setError] = useState<string | null>(null)

  const itemsSentinelRef = useRef<HTMLDivElement>(null)
  const reservationsSentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    getProfile().then(setProfile).catch((err: unknown) =>
      setError(err instanceof Error ? err.message : '데이터를 불러오지 못했습니다.')
    )

    setLoadingItems(true)
    getMyItems({ limit: LIMIT })
      .then((page) => {
        setMyItems(page.items)
        setItemsCursor(page.nextCursor)
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : '데이터를 불러오지 못했습니다.')
      )
      .finally(() => setLoadingItems(false))

    setLoadingReservations(true)
    getMyReservations({ limit: LIMIT })
      .then((page) => {
        setMyReservations(page.items)
        setReservationsCursor(page.nextCursor)
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : '데이터를 불러오지 못했습니다.')
      )
      .finally(() => setLoadingReservations(false))
  }, [])

  useEffect(() => {
    const sentinel = itemsSentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && itemsCursor && !loadingItems) {
          setLoadingItems(true)
          getMyItems({ limit: LIMIT, cursor: itemsCursor })
            .then((page) => {
              setMyItems((prev) => [...prev, ...page.items])
              setItemsCursor(page.nextCursor)
            })
            .catch((err: unknown) =>
              setError(err instanceof Error ? err.message : '데이터를 불러오지 못했습니다.')
            )
            .finally(() => setLoadingItems(false))
        }
      },
      { threshold: 0.1 },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [itemsCursor, loadingItems])

  useEffect(() => {
    const sentinel = reservationsSentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && reservationsCursor && !loadingReservations) {
          setLoadingReservations(true)
          getMyReservations({ limit: LIMIT, cursor: reservationsCursor })
            .then((page) => {
              setMyReservations((prev) => [...prev, ...page.items])
              setReservationsCursor(page.nextCursor)
            })
            .catch((err: unknown) =>
              setError(err instanceof Error ? err.message : '데이터를 불러오지 못했습니다.')
            )
            .finally(() => setLoadingReservations(false))
        }
      },
      { threshold: 0.1 },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [reservationsCursor, loadingReservations])

  function reservationStatus(entry: ReservationEntry): ItemStatus {
    if (entry.reservation.status === 'received') return 'completed'
    return 'reserved'
  }

  return (
    <div className="bg-gray-white flex h-dvh w-full flex-col">
      {/* 헤더 */}
      <header className="bg-gray-white relative flex h-[60px] shrink-0 items-center justify-center">
        <button
          type="button"
          aria-label="뒤로가기"
          onClick={onBack}
          className="absolute left-1 flex size-[46px] cursor-pointer items-center justify-center"
        >
          <span aria-hidden="true">
            <MoreIcon className="size-[22px] rotate-90" />
          </span>
        </button>
        <h1 className="typography-body1-semibold text-gray-900">마이페이지</h1>
      </header>

      {/* 본문 */}
      <main className="min-h-0 flex-1 overflow-y-auto">
        {error && (
          <p className="typography-body2-regular px-4 py-6 text-center text-primary-500">{error}</p>
        )}

        {/* 프로필 */}
        <div className="flex h-[70px] items-center gap-4 px-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
            <img src={profileIcon} alt="" />
          </div>
          <div>
            <div className="flex items-center gap-1">
              <p className="typography-body2-semibold text-gray-900">
                {profile?.displayName ?? '—'}
              </p>
              {profile && (
                <p className="typography-body2-medium text-primary-500">
                  {ZONE_LABEL[profile.zoneCode]} {profile.floor}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 내 나눔 */}
        <section aria-labelledby="my-shares">
          <div aria-hidden="true" className="h-2 bg-gray-100/80" />
          <h2 id="my-shares" className="typography-body2-semibold text-gray-black px-4 py-4">
            내 나눔
          </h2>
          {myItems.length === 0 && !loadingItems && !error ? (
            <p className="typography-body2-regular px-4 pb-4 text-gray-500">
              등록한 나눔 물품이 없어요.
            </p>
          ) : (
            <ul>
              {myItems.map((item) => (
                <ItemList
                  key={item.id}
                  name={item.name}
                  status={item.status}
                  quantity={item.quantity}
                  unit={item.unit}
                  location={item.location}
                  image={item.images[0]}
                  isOwner
                />
              ))}
            </ul>
          )}
          <div ref={itemsSentinelRef} className="h-1" />
          {loadingItems && (
            <p className="typography-body2-regular px-4 py-3 text-center text-gray-400">불러오는 중...</p>
          )}
        </section>

        {/* 내 예약 */}
        <section aria-labelledby="my-reservations">
          <div aria-hidden="true" className="h-2 bg-gray-100/80" />
          <h2 id="my-reservations" className="typography-body2-semibold text-gray-black px-4 py-4">
            내 예약
          </h2>
          {myReservations.length === 0 && !loadingReservations && !error ? (
            <p className="typography-body2-regular px-4 pb-4 text-gray-500">
              예약한 물품이 없어요.
            </p>
          ) : (
            <ul>
              {myReservations.map((entry) =>
                entry.item ? (
                  <ItemList
                    key={entry.reservation.id}
                    name={entry.item.name}
                    status={reservationStatus(entry)}
                    quantity={entry.item.quantity}
                    unit={entry.item.unit}
                    location={entry.item.location}
                    image={entry.item.images[0]}
                    isReserver
                  />
                ) : (
                  <li
                    key={entry.reservation.id}
                    className="px-4 py-3 text-sm text-gray-500"
                  >
                    삭제된 물품 ({entry.reservation.status === 'received' ? '수령 완료' : '예약중'})
                  </li>
                )
              )}
            </ul>
          )}
          <div ref={reservationsSentinelRef} className="h-1" />
          {loadingReservations && (
            <p className="typography-body2-regular px-4 py-3 text-center text-gray-400">불러오는 중...</p>
          )}
        </section>
      </main>
    </div>
  )
}
