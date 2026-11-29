import { ImageResponse } from 'next/og'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

const fullLogoSvgBase64 = readFileSync(
  join(process.cwd(), 'src/assets/images/full-logo.svg'),
).toString('base64')
const fullLogoDataUrl = `data:image/svg+xml;base64,${fullLogoSvgBase64}`

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '72px 80px',
        backgroundColor: '#ffffff',
        color: '#0f172a',
      }}
    >
      <div style={{ display: 'flex', marginBottom: 36 }}>
        <img src={fullLogoDataUrl} width={292} height={56} alt='Speprove' />
      </div>

      <div
        style={{
          fontSize: 56,
          fontWeight: 700,
          lineHeight: 1.15,
          marginBottom: 24,
          color: '#0f172a',
        }}
      >
        Luyện thi IELTS Speaking thông minh với AI
      </div>

      <div
        style={{
          fontSize: 26,
          color: '#475569',
        }}
      >
        Forecast chuẩn đề · Mock Test thực chiến · Voice Rooms cùng cộng đồng
      </div>
    </div>,
    { ...size },
  )
}
