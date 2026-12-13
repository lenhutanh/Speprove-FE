import { http, HttpResponse } from 'msw'
import { mockVoices } from '../fixtures/voice'

export const voiceHandlers = [
  http.get('*/v1/voice', () => {
    return HttpResponse.json({
      success: true,
      message: 'Success',
      data: mockVoices,
    })
  }),

  http.get('*/v1/voice/:id/sample-audio', ({ params }) => {
    return HttpResponse.json({
      success: true,
      message: 'Success',
      data: { audioUrl: `https://cdn.test/${params.id}.mp3` },
    })
  }),
]
