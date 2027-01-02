import { useState } from 'react'
import ItemList from '@/components/ItemList'
import SubButton from '@/components/SubButton'
import ReservationConfirmModal from '@/components/ReservationConfirmModal'
import type { ItemStatus } from '@/components/ItemList'

type ReservationState = 'sharing' | 'reserved' | 'completed'

interface SharingBottomSheetProps {
  name: string
  status: ItemStatus
  quantity: number
  unit: string
  location?: string
  image?: string | Blob
  isOwner: boolean
  rState: ReservationState
  onClose: () => void
  onDelete: () => void
  onReserve: () => void
  onComplete: () => void
}

export default function SharingBottomSheet({
  name,
  status,
  quantity,
  unit,
  location,
  image,
  isOwner,
  rState,
  onClose,
  onDelete,
  onReserve,
  onComplete,
}: SharingBottomSheetProps) {
  const [showReserveConfirm, setShowReserveConfirm] = useState(false)

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-gray-white shadow-[0px_0px_8px_0px_#00000014]">
        {/* Drag handle */}
        <div className="relative flex justify-center">
          <div className="absolute top-1.5 h-1 w-10 rounded-full bg-gray-200" />
        </div>

        {/* Title */}
        <p className="typography-body2-semibold px-4 pt-4 pb-0 text-gray-black">내가 선택한 나눔</p>

        {/* Item */}
        <ul className="mt-2">
          <ItemList
            name={name}
            status={status}
            quantity={quantity}
            unit={unit}
            location={location}
            image={image}
            isOwner={isOwner}
            isReserver={!isOwner && rState !== 'sharing'}
          />
        </ul>

        {/* Buttons */}
        <div className="flex gap-3 px-4 pt-4 pb-8">
          {isOwner ? (
            <>
              <SubButton
                label="삭제하기"
                variant="danger"
                className="flex-1"
                onClick={onDelete}
              />
              <SubButton
                label="취소하기"
                variant="cancel"
                className="flex-1"
                onClick={onClose}
              />
            </>
          ) : (
            <>
              <SubButton
                label="예약하기"
                variant="main"
                className="flex-1"
                disabled={rState !== 'sharing'}
                onClick={() => setShowReserveConfirm(true)}
              />
              <SubButton
                label="수령완료"
                variant="sub"
                className="flex-1"
                disabled={rState !== 'reserved'}
                onClick={onComplete}
              />
            </>
          )}
        </div>
      </div>

      {showReserveConfirm && (
        <ReservationConfirmModal
          onCancel={() => setShowReserveConfirm(false)}
          onConfirm={() => {
            setShowReserveConfirm(false)
            onReserve()
          }}
        />
      )}
    </>
  )
}
