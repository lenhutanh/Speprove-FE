import { ImageResponse } from 'next/og'

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '72px',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: '#f8fafc',
      }}
    >
      <div
        style={{
          fontSize: 28,
          fontWeight: 600,
          color: '#38bdf8',
          marginBottom: 20,
        }}
      >
        SPEPROVE
      </div>
      <div
        style={{
          fontSize: 56,
          fontWeight: 700,
          lineHeight: 1.15,
          marginBottom: 24,
        }}
      >
        Luyện thi IELTS Speaking thông minh với AI
      </div>
      <div
        style={{
          fontSize: 26,
          color: '#cbd5e1',
        }}
      >
        Forecast chuẩn đề, Mock Test thực chiến & Voice Rooms cùng cộng đồng
      </div>
    </div>,
    { ...size },
  )
}
