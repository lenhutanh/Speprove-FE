import AppConstants from '@/constants/app'
import { ApiConfigGroup } from '@/types'

const baseHeader = { 'Content-Type': 'application/json' }

const defineApiConfig = <T extends ApiConfigGroup>(config: T) => config

const apiConfig = defineApiConfig({
  auth: {
    register: {
      baseUrl: `${AppConstants.apiUrl}v1/auth/register`,
      headers: baseHeader,
      method: 'POST',
    },
    verifyRegister: {
      baseUrl: `${AppConstants.apiUrl}v1/auth/verify-register`,
      headers: baseHeader,
      method: 'POST',
    },
    forgotPassword: {
      baseUrl: `${AppConstants.apiUrl}v1/auth/forgot-password`,
      headers: baseHeader,
      method: 'POST',
    },
    verifyForgotPassword: {
      baseUrl: `${AppConstants.apiUrl}v1/auth/verify-forgot-password`,
      headers: baseHeader,
      method: 'POST',
    },
    resetPassword: {
      baseUrl: `${AppConstants.apiUrl}v1/auth/reset-password`,
      headers: baseHeader,
      method: 'POST',
    },
    login: {
      baseUrl: `${AppConstants.apiUrl}v1/auth/login`,
      headers: baseHeader,
      method: 'POST',
    },
    resendOtp: {
      baseUrl: `${AppConstants.apiUrl}v1/auth/resend-otp`,
      headers: baseHeader,
      method: 'POST',
    },
    logout: {
      baseUrl: `${AppConstants.apiUrl}v1/auth/logout`,
      headers: baseHeader,
      method: 'POST',
    },
    changePassword: {
      baseUrl: `${AppConstants.apiUrl}v1/auth/change-password`,
      headers: baseHeader,
      method: 'PUT',
    },
    setPassword: {
      baseUrl: `${AppConstants.apiUrl}v1/auth/set-password`,
      headers: baseHeader,
      method: 'PUT',
    },
    generateSocketTicket: {
      baseUrl: `${AppConstants.apiUrl}v1/auth/socket-ticket`,
      headers: baseHeader,
      method: 'POST',
    },
  },
  account: {
    getMe: {
      baseUrl: `${AppConstants.apiUrl}v1/account/me`,
      headers: baseHeader,
      method: 'GET',
    },
    updateProfile: {
      baseUrl: `${AppConstants.apiUrl}v1/account/update-profile`,
      headers: baseHeader,
      method: 'PUT',
    },
    selectVoice: {
      baseUrl: `${AppConstants.apiUrl}v1/account/select-voice`,
      headers: baseHeader,
      method: 'PUT',
    },
  },
  forecast: {
    getList: {
      baseUrl: `${AppConstants.apiUrl}v1/forecast`,
      method: 'GET',
      headers: baseHeader,
    },
    getById: {
      baseUrl: `${AppConstants.apiUrl}v1/forecast/:id`,
      method: 'GET',
      headers: baseHeader,
    },
  },
  forecastTopic: {
    getList: {
      baseUrl: `${AppConstants.apiUrl}v1/forecast-topic`,
      method: 'GET',
      headers: baseHeader,
    },
    getById: {
      baseUrl: `${AppConstants.apiUrl}v1/forecast-topic/:id`,
      method: 'GET',
      headers: baseHeader,
    },
  },
  forecastQuestion: {
    getList: {
      baseUrl: `${AppConstants.apiUrl}v1/forecast-question`,
      method: 'GET',
      headers: baseHeader,
    },
    getById: {
      baseUrl: `${AppConstants.apiUrl}v1/forecast-question/:id`,
      method: 'GET',
      headers: baseHeader,
    },
  },
  speakingSession: {
    create: {
      baseUrl: `${AppConstants.apiUrl}v1/speaking-session`,
      method: 'POST',
      headers: baseHeader,
    },
    getCurrentQuestion: {
      baseUrl: `${AppConstants.apiUrl}v1/speaking-session/:id/current-question`,
      method: 'GET',
      headers: baseHeader,
    },
    getList: {
      baseUrl: `${AppConstants.apiUrl}v1/speaking-session`,
      method: 'GET',
      headers: baseHeader,
    },
    getDetails: {
      baseUrl: `${AppConstants.apiUrl}v1/speaking-session/:id`,
      method: 'GET',
      headers: baseHeader,
    },
    retry: {
      baseUrl: `${AppConstants.apiUrl}v1/speaking-session/:id/retry`,
      method: 'POST',
      headers: baseHeader,
    },
  },
  file: {
    uploadAudio: {
      baseUrl: `${AppConstants.apiUrl}v1/file/upload-audio`,
      method: 'POST',
      headers: {},
      isUpload: true,
    },
    uploadImage: {
      baseUrl: `${AppConstants.apiUrl}v1/file/upload-image`,
      method: 'POST',
      headers: {},
      isUpload: true,
    },
  },
  attempt: {
    create: {
      baseUrl: `${AppConstants.apiUrl}v1/attempt`,
      method: 'POST',
      headers: baseHeader,
    },
    getById: {
      baseUrl: `${AppConstants.apiUrl}v1/attempt/:id`,
      method: 'GET',
      headers: baseHeader,
    },
    getList: {
      baseUrl: `${AppConstants.apiUrl}v1/attempt`,
      method: 'GET',
      headers: baseHeader,
    },
    getLeaderboard: {
      baseUrl: `${AppConstants.apiUrl}v1/attempt/leaderboard`,
      method: 'GET',
      headers: baseHeader,
    },
    toggleShare: {
      baseUrl: `${AppConstants.apiUrl}v1/attempt/:id/share`,
      method: 'PUT',
      headers: baseHeader,
    },
    getWordAudio: {
      baseUrl: `${AppConstants.apiUrl}v1/attempt/:id/word-audio`,
      method: 'GET',
      headers: baseHeader,
    },
    retry: {
      baseUrl: `${AppConstants.apiUrl}v1/attempt/:id/retry`,
      method: 'POST',
      headers: baseHeader,
    },
  },
  voice: {
    getDefault: {
      baseUrl: `${AppConstants.apiUrl}v1/voice/default`,
      method: 'GET',
      headers: baseHeader,
    },
    getList: {
      baseUrl: `${AppConstants.apiUrl}v1/voice`,
      method: 'GET',
      headers: baseHeader,
    },
    getSampleAudio: {
      baseUrl: `${AppConstants.apiUrl}v1/voice/:id/sample-audio`,
      method: 'GET',
      headers: baseHeader,
    },
  },
  creditPackage: {
    getAll: {
      baseUrl: `${AppConstants.apiUrl}v1/credit-package`,
      method: 'GET',
      headers: baseHeader,
    },
  },
  payment: {
    getById: {
      baseUrl: `${AppConstants.apiUrl}v1/payment/:id`,
      method: 'GET',
      headers: baseHeader,
    },
    create: {
      baseUrl: `${AppConstants.apiUrl}v1/payment`,
      method: 'POST',
      headers: baseHeader,
    },
  },
  creditLog: {
    getList: {
      baseUrl: `${AppConstants.apiUrl}v1/credit-log`,
      method: 'GET',
      headers: baseHeader,
    },
  },
  question: {
    getQuestionAudio: {
      baseUrl: `${AppConstants.apiUrl}v1/question/:id/audio`,
      method: 'GET',
      headers: baseHeader,
    },
  },
  vocabularySuggestion: {
    getVocabSuggestion: {
      baseUrl: `${AppConstants.apiUrl}v1/vocabulary-suggestion/approved`,
      method: 'GET',
      headers: baseHeader,
    },
    getVocabAudio: {
      baseUrl: `${AppConstants.apiUrl}v1/vocabulary-suggestion/:id/audio`,
      method: 'GET',
      headers: baseHeader,
    },
  },
  voiceRoom: {
    getActiveRooms: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room`,
      method: 'GET',
      headers: baseHeader,
    },
    createRoom: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room`,
      method: 'POST',
      headers: baseHeader,
    },
    getRoomById: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room/:id`,
      method: 'GET',
      headers: baseHeader,
    },
    updateRoom: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room/:id`,
      method: 'PATCH',
      headers: baseHeader,
    },
    closeRoom: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room/:id`,
      method: 'DELETE',
      headers: baseHeader,
    },
    joinRoom: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room/:id/join`,
      method: 'POST',
      headers: baseHeader,
    },
    leaveRoom: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room/:id/leave`,
      method: 'POST',
      headers: baseHeader,
    },
    pinQuestion: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room/:id/pin-question`,
      method: 'PUT',
      headers: baseHeader,
    },
    unpinQuestion: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room/:id/pin-question`,
      method: 'DELETE',
      headers: baseHeader,
    },
    transferHost: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room/:id/transfer-host`,
      method: 'POST',
      headers: baseHeader,
    },
    muteParticipant: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room/:id/mute-participant`,
      method: 'POST',
      headers: baseHeader,
    },
    unmuteParticipant: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room/:id/unmute-participant`,
      method: 'POST',
      headers: baseHeader,
    },
    kickParticipant: {
      baseUrl: `${AppConstants.apiUrl}v1/voice-room/:id/kick-participant`,
      method: 'POST',
      headers: baseHeader,
    },
  },
})

export default apiConfig
