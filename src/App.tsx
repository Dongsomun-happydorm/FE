import { BrowserRouter, Routes, Route } from 'react-router-dom'

import SplashPage from '@/pages/SplashPage'
import QrAuthPage from '@/pages/QrAuthPage'
import SharingMapPage from '@/pages/SharingMapPage'
import Mypage from '@/pages/Mypage'
import SharingRegisterPage from '@/pages/SharingRegisterPage'
import SharingListPage from '@/pages/SharingListPage'
import InfoPage from '@/pages/InfoPage'
import SharingProvider from '@/data/SharingProvider'

export default function App() {
  return (
    <BrowserRouter>
      <SharingProvider>
        <Routes>
          <Route path="/" element={<SplashPage />} />
          <Route path="/qrcode" element={<QrAuthPage />} />
          <Route path="/info" element={<InfoPage />} />
          <Route path="/map" element={<SharingMapPage />} />
          <Route path="/list" element={<SharingListPage />} />
          <Route path="/mypage" element={<Mypage />} />
          <Route path="/register" element={<SharingRegisterPage />} />
        </Routes>
      </SharingProvider>
    </BrowserRouter>
  )
}
