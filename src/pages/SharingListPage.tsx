import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FloorToggle from '@/components/FloorToggle'
import Header from '@/components/Header'
import TabBar from '@/components/TabBar'
import ItemList from '@/components/ItemList'
import SharingBottomSheet from '@/components/SharingBottomSheet'
import { useSharing } from '@/data/SharingProvider'
import { CURRENT_USER_ID, TABS, itemsForToday } from '@/data/sharingItems'
import { FLOORS_BY_ZONE } from '@/constants/building'
import { useBuildingStore } from '@/stores/buildingStore'

type ReservationState = 'sharing' | 'reserved' | 'completed'

export default function SharingListPage() {
  const navigate = useNavigate()
  const { selectedZone, activeFloor, setFloor } = useBuildingStore()
  const floors = FLOORS_BY_ZONE[selectedZone]
  const { items, removeItem } = useSharing()
  const visibleItems = itemsForToday(items, selectedZone, activeFloor)
  const [reservations, setReservations] = useState<Record<string, ReservationState>>({})
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selectedItem = visibleItems.find((i) => i.id === selectedId) ?? null

  function reserve(id: string) {
    setReservations((prev) => ({ ...prev, [id]: 'reserved' }))
  }

  function complete(id: string) {
    setReservations((prev) => ({ ...prev, [id]: 'completed' }))
  }

  function deselect() {
    setSelectedId(null)
  }

  return (
    <div className="bg-gray-white relative flex h-dvh w-full flex-col overflow-hidden">
      <div className="shrink-0">
        <Header />
        <TabBar
          tabs={TABS}
          activeTab="list"
          onTabChange={(tab) => {
            if (tab === 'map') navigate('/map')
          }}
        />
        <div>
          <FloorToggle floors={floors} activeFloor={activeFloor} onFloorChange={setFloor} />
        </div>
      </div>
      <main className="relative z-50 min-h-0 flex-1 overflow-y-auto">
        {visibleItems.length !== 0 && (
          <div className='px-4 pt-1 pb-2'>
            <h3 className='typography-body2-semibold text-gray-800'>물품을 눌러 예약하거나 관리해 보세요</h3>
            <p className="typography-caption text-gray-600">
              다른 사람의 나눔은 예약 후 수령할 수 있고, 내가 올린 나눔은 삭제만 가능해요
            </p>
          </div>
        )}
        {visibleItems.length ? (
          <ul aria-label={`${activeFloor} 나눔 물품`}>
            {visibleItems.map((item) => {
              const isOwner = item.ownerId === CURRENT_USER_ID
              const rState: ReservationState = reservations[item.id] ?? 'sharing'
              const effectiveStatus =
                item.status === 'sharing' && rState !== 'sharing' ? rState : item.status
              const isSelectable = item.status === 'sharing'

              return (
                <ItemList
                  key={item.id}
                  name={item.name}
                  status={effectiveStatus}
                  quantity={item.quantity}
                  unit={item.unit}
                  location={item.location}
                  image={item.images[0]}
                  isOwner={isOwner}
                  isReserver={!isOwner && rState !== 'sharing'}
                  selected={selectedId === item.id}
                  onSelect={isSelectable ? () => setSelectedId((prev) => prev === item.id ? null : item.id) : undefined}
                />
              )
            })}
          </ul>
        ) : (
          <p className="flex flex-col typography-body2-regular pt-50 text-center text-gray-500">
            아직 해당 층에 등록된 나눔 물품이 없어요.
          </p>
        )}
      </main>

      {selectedItem && (
        <SharingBottomSheet
          name={selectedItem.name}
          status={
            selectedItem.status === 'sharing' &&
            (reservations[selectedItem.id] ?? 'sharing') !== 'sharing'
              ? (reservations[selectedItem.id] as ReservationState)
              : selectedItem.status as 'sharing' | 'completed' | 'closed'
          }
          quantity={selectedItem.quantity}
          unit={selectedItem.unit}
          location={selectedItem.location}
          image={selectedItem.images[0]}
          isOwner={selectedItem.ownerId === CURRENT_USER_ID}
          rState={reservations[selectedItem.id] ?? 'sharing'}
          onClose={deselect}
          onDelete={() => {
            removeItem(selectedItem.id)
            deselect()
          }}
          onReserve={() => reserve(selectedItem.id)}
          onComplete={() => complete(selectedItem.id)}
        />
      )}
    </div>
  )
}
