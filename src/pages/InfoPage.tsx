import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import LocationPinIcon from '@/components/icons/LocationPinIcon'
import Input from '@/components/Input'
import Mainbutton from '@/components/icons/Mainbutton'

export default function InfoPage() {
  const navigate = useNavigate()
  const [room, setRoom] = useState('')

  function handleSubmit() {
    if (!room.trim()) return
    navigate('/map')
  }

  return (
    <div className="bg-gray-white flex h-dvh w-full flex-col">
      {/* 헤더 */}
      <header className="flex h-[54px] shrink-0 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <LocationPinIcon className="size-6" />
          <span
            className="text-[18px] leading-7 text-primary-500"
            style={{ fontFamily: 'MaplestoryOTFBold' }}
          >
            Dorming
          </span>
        </div>
        <button
          type="button"
          aria-label="닫기"
          onClick={() => navigate('/')}
          className="cursor-pointer"
        >
        </button>
      </header>

      {/* 본문 */}
      <main className="flex flex-1 flex-col px-4 pt-[43px]">
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <p className="typography-body2-medium text-gray-black">몇 호에 살고 있나요?</p>
            <p className="typography-caption text-gray-500">수정할 수 없으니 정확하게 입력해주세요</p>
          </div>
          <Input
            value={room}
            onChange={setRoom}
            placeholder="ex) A0101-A"
          />
        </div>
      </main>

      {/* 하단 버튼 */}
      <div className="shrink-0 px-4 pb-10">
        <Mainbutton
          fullWidth
          onClick={handleSubmit}
          disabled={!room.trim()}
          style={{ fontFamily: 'MaplestoryOTFBold', fontSize: '18px' }}
        >
          <span className="text-gray-white">Dorming&nbsp;</span>
          <span className="text-primary-50">시작하기</span>
        </Mainbutton>
      </div>
    </div>
  )
}
