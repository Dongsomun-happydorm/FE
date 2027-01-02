interface ReservationConfirmModalProps {
  onConfirm: () => void
  onCancel: () => void
}

export default function ReservationConfirmModal({ onConfirm, onCancel }: ReservationConfirmModalProps) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-xs rounded-xl bg-white p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex flex-col gap-1">
          <p className="typography-body1-semibold text-gray-black">
            물품을 예약하시겠습니까?
          </p>
          <p className="typography-body2-regular text-gray-black">
            예약 후 n시간 내에 수령해야하며, 미수령 2회 누적 시 일정 시간동안 예약이 제한될 수 있습니다.
          </p>
        </div>
        <div className="flex gap-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="typography-body1-semibold flex h-15 flex-1 items-center justify-center rounded-xl bg-gray-100 text-gray-500"
          >
            취소하기
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="typography-body1-semibold flex h-15 flex-1 items-center justify-center rounded-xl bg-secondary-500 text-gray-50"
          >
            예약하기
          </button>
        </div>
      </div>
    </div>
  )
}
