import { useNavigate } from 'react-router-dom'
import LocationPinIcon from '@/components/icons/LocationPinIcon'
import kakaoLogo from '@/assets/splash/kakao-logo.svg'

export default function SplashPage() {
  const navigate = useNavigate()

  function handleKakaoLogin() {
    // navigate('/map')
    navigate('qrcode')
  }

  return (
    <div className="relative flex h-dvh w-full flex-col items-center justify-center bg-gray-white px-6">
      <div className="flex flex-col items-center gap-[120px] w-full">
        {/* 로고 영역 */}
        <div className="flex flex-col items-center gap-[26px]">
          <LocationPinIcon className="size-20" />
          <div className="flex flex-col items-center gap-2">
            <p
              className="text-[32px] leading-7 text-primary-500"
              style={{ fontFamily: 'MaplestoryOTFBold' }}
            >
              Dorming
            </p>
            <p className="text-[12px] leading-[18px] text-gray-600">
              <span className="font-bold">동소문행복기숙사</span>
              <span className="font-medium">에서 오간 </span>
              <span className="font-bold">나눔</span>
              <span className="font-medium">을 </span>
              <span className="font-bold">한눈에</span>
            </p>
          </div>
        </div>

        {/* 카카오 로그인 버튼 */}
        <button
          type="button"
          onClick={handleKakaoLogin}
          className="flex h-[60px] w-full items-center justify-between rounded-xl px-4 cursor-pointer hover:scale-95 transition-transform"
          style={{ backgroundColor: '#fee102' }}
        >
          <img src={kakaoLogo} alt="" className="size-6" />
          <span
            className="typography-body1-semibold text-gray-black flex-1 text-center"
          >
            카카오로 시작하기
          </span>
          <div className="size-6" />
        </button>
      </div>
    </div>
  )
}
