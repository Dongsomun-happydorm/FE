import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import LocationPinIcon from '@/components/icons/LocationPinIcon'
import qrFrame from '@/assets/splash/qr-frame.svg'
import closeIcon from '@/assets/splash/close-icon.svg'

const SCANNER_ID = 'qr-scanner-region'

export default function QrAuthPage() {
  const navigate = useNavigate()
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [scannedData, setScannedData] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // 스캔 성공 시 React state → effect에서 navigate
  useEffect(() => {
    if (scannedData === null) return
    navigate('/info', { state: { qrData: scannedData } })
  }, [scannedData, navigate])

  useEffect(() => {
    const scanner = new Html5Qrcode(SCANNER_ID)
    scannerRef.current = scanner

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 200, height: 200 } },
        (decodedText) => {
          setScannedData((prev) => prev ?? decodedText)
          scanner.stop().catch(() => {})
        },
        () => {},
      )
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)))

    return () => {
      scanner.isScanning && scanner.stop().catch(() => {})
    }
  }, [])

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black">
      {/* 카메라 뷰 — html5-qrcode가 주입하는 기본 UI(#qr-shaded-region 등)를 숨김 */}
      <div
        id={SCANNER_ID}
        className="absolute inset-0 size-full [&>video]:!w-full [&>video]:!h-full [&>video]:object-cover [&>#qr-shaded-region]:hidden [&>img]:hidden"
      />

      {/* 오버레이 */}
      <div className="absolute inset-0 flex flex-col">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-4 py-4.5">
          <div className="flex items-center gap-2">
            <LocationPinIcon className="size-6" />
            <span className="typography-body1-semibold text-gray-white">기숙사생 인증</span>
          </div>
          <button
            type="button"
            aria-label="닫기"
            onClick={() => navigate('/')}
            className="cursor-pointer"
          >
            <img src={closeIcon} alt="" className="size-4" />
          </button>
        </div>

        {/* 안내 텍스트 + QR 프레임 */}
        <div className="flex flex-1 flex-col items-center justify-center gap-10">
          <div className="flex flex-col items-center gap-1 text-center text-gray-white">
            <p className="typography-body1-semibold">엘리베이터의 QR을 비춰주세요</p>
            <p className="typography-body2-regular">네모 안에 맞추면 자동으로 인증돼요</p>
          </div>
          <img src={qrFrame} alt="QR 스캔 영역" className="size-50" />
          {error && <p className="typography-body2-regular text-primary-300">{error}</p>}
        </div>
      </div>
    </div>
  )
}
