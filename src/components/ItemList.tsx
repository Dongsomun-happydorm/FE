import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import placeholder from '@/assets/list/item-placeholder.png'
import clearIcon from '@/assets/register/clear.svg'
import StatusChip from '@/components/StatusChip'
import MoreIcon from '@/components/icons/MoreIcon'

export type ItemStatus = 'sharing' | 'completed' | 'reserved' | 'closed'

export interface ItemListProps {
  name: string
  status: ItemStatus
  quantity: number
  unit?: string
  location?: string
  image?: string | Blob
  isOwner?: boolean
  isReserver?: boolean
  onClose?: () => void
  onSelect?: () => void
  selected?: boolean
  actions?: ReactNode
}

function getChipConfig(
  status: ItemStatus,
  isOwner: boolean,
  isReserver: boolean
): { label: string; variant: 'primary' | 'secondary' } {
  if (status === 'sharing') {
    return { label: isOwner ? '내가 나눔중' : '나눔중', variant: 'primary' }
  }
  if (status === 'reserved') {
    if (isOwner) return { label: '예약 완료', variant: 'secondary' }
    if (isReserver) return { label: '예약중', variant: 'secondary' }
    return { label: '예약 마감', variant: 'secondary' }
  }
  if (status === 'completed') {
    if (isOwner) return { label: '나눔 완료', variant: 'secondary' }
    if (isReserver) return { label: '수령 완료', variant: 'secondary' }
    return { label: '나눔 마감', variant: 'secondary' }
  }
  // closed
  return { label: '나눔 마감', variant: 'secondary' }
}

const quantityColor: Record<ItemStatus, string> = {
  sharing: 'text-primary-500',
  completed: 'text-gray-600',
  reserved: 'text-gray-600',
  closed: 'text-gray-600',
}

const backgroundColor: Record<ItemStatus, string> = {
  sharing: 'bg-gray-white',
  completed: 'bg-gray-white',
  reserved: 'bg-gray-white',
  closed: 'bg-gray-white',
}

export default function ItemList({
  name,
  status,
  quantity,
  unit = '개',
  location,
  image,
  isOwner = false,
  isReserver = false,
  onClose,
  onSelect,
  selected = false,
  actions,
}: ItemListProps) {
  const chip = getChipConfig(status, isOwner, isReserver)
  const [preview, setPreview] = useState('')
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!(image instanceof Blob)) return
    const url = URL.createObjectURL(image)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [image])

  const bg = selected ? 'bg-gray-50' : backgroundColor[status]
  const isClickable = !!onSelect || !!actions

  return (
    <li
      className={`relative rounded-xl px-4 ${bg} ${isClickable ? 'cursor-pointer' : ''}`}
      onClick={
        isClickable
          ? (e) => {
              e.stopPropagation()
              onSelect?.()
              if (actions) setExpanded((v) => !v)
            }
          : undefined
      }
    >
      <div className="flex min-h-[85px] items-center gap-2">
        {status === 'sharing' && isOwner && onClose !== undefined && (
          <button
            type="button"
            aria-label="나눔 취소"
            onClick={(e) => { e.stopPropagation(); onClose() }}
            className="absolute top-2 right-2 cursor-pointer"
          >
            <img src={clearIcon} alt="" className="size-4" />
          </button>
        )}
        <img
          src={(typeof image === 'string' ? image : preview) || placeholder}
          alt={name}
          className="size-[53px] shrink-0 rounded-[9.217px] object-cover"
        />

        <div className="flex flex-1 flex-col gap-[3px]">
          <div className="flex flex-wrap items-center gap-x-2">
            <p className="typography-body2-semibold text-[#303237]">{name}</p>
            <StatusChip label={chip.label} variant={chip.variant} />
          </div>

          <div className="flex items-baseline gap-1">
            <p className={`typography-body2-semibold min-w-7 whitespace-nowrap ${quantityColor[status]}`}>
              {quantity}{unit}
            </p>
            {location?.trim() && <p className="text-sm leading-6 text-gray-600">{location}</p>}
          </div>
        </div>

        {actions && <MoreIcon className="ml-auto shrink-0 size-[22px]" />}
      </div>

      {expanded && actions && (
        <div className="pb-3" onClick={(e) => e.stopPropagation()}>
          {actions}
        </div>
      )}
    </li>
  )
}
