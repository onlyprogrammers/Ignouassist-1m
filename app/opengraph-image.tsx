import { ImageResponse } from 'next/og'

export const alt = 'IGNOU Study Guide: assignments, notes, and exam resources'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '72px',
        color: 'white',
        background: 'linear-gradient(130deg, #071c3b 0%, #123d78 58%, #2563eb 100%)',
        fontFamily: 'sans-serif',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 760 }}>
          <div style={{ display: 'flex', fontSize: 24, fontWeight: 700, color: '#bfdbfe', letterSpacing: 2 }}>
            IGNOU STUDY GUIDE
          </div>
          <div style={{ display: 'flex', marginTop: 38, fontSize: 58, lineHeight: 1.12, fontWeight: 800 }}>
            Your IGNOU study resources, all in one place
          </div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 27, color: '#dbeafe' }}>
            Assignments · Notes · Previous papers · Exam help
          </div>
        </div>
        <div style={{ display: 'flex', width: 190, height: 190, borderRadius: 36, alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.28)', fontSize: 78, fontWeight: 800, color: '#dbeafe' }}>
          I
        </div>
      </div>
    ),
    size,
  )
}
