import { MIN_RECORDING_SECONDS } from '@/features/practice/attempt.constants'
import type { RecorderErrorKind } from '@/hooks'

export type RecordingTrouble =
  | RecorderErrorKind
  | 'too_short'
  | 'not_sent'
  | 'no_speech'
  | 'unreadable'
  | 'scoring_failed'

interface TroubleText {
  title: string
  text: string
  action: string
}

/** What went wrong with an answer, and the one thing that helps. */
export const RECORDING_TROUBLES: Record<RecordingTrouble, TroubleText> = {
  permission_denied: {
    title: 'Chưa dùng được micro',
    text: 'Trình duyệt đang chặn micro. Bấm biểu tượng ổ khóa cạnh địa chỉ trang, cho phép micro, rồi thử lại.',
    action: 'Thử lại',
  },
  no_device: {
    title: 'Không tìm thấy micro',
    text: 'Cắm tai nghe hoặc micro vào máy, rồi thử lại.',
    action: 'Thử lại',
  },
  unknown: {
    title: 'Chưa ghi âm được',
    text: 'Micro có thể đang được ứng dụng khác dùng. Tắt ứng dụng đó, rồi thử lại.',
    action: 'Thử lại',
  },
  too_short: {
    title: 'Bài nói hơi ngắn',
    text: `Bạn nói thêm chút nữa nhé, ít nhất ${MIN_RECORDING_SECONDS} giây mới đủ để chấm.`,
    action: 'Nói lại',
  },
  not_sent: {
    title: 'Chưa gửi được bài',
    text: 'Mạng đang chập chờn. Bản thu vẫn còn trên trang này, bạn đừng đóng trang.',
    action: 'Gửi lại',
  },
  no_speech: {
    title: 'Mình chưa nghe thấy bạn nói',
    text: 'Micro có thể đang tắt hoặc để xa quá. Bạn kiểm tra rồi nói lại nhé, câu này chưa trừ credit.',
    action: 'Nói lại',
  },
  unreadable: {
    title: 'Bản thu này không mở được',
    text: 'File thu bị hỏng nên chưa chấm được. Bạn nói lại giúp mình nhé, câu này chưa trừ credit.',
    action: 'Nói lại',
  },
  scoring_failed: {
    title: 'Lần này chấm bị lỗi',
    text: 'Lỗi do hệ thống, credit của câu này đã trả lại cho bạn.',
    action: 'Nói lại câu này',
  },
}
