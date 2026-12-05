type LogContext = Record<string, unknown> | Error | unknown

const isTestEnv = () => process.env.NODE_ENV === 'test'

export const logger = {
  warn(message: string, context?: LogContext) {
    if (isTestEnv()) return
    if (context !== undefined) {
      console.warn(message, context)
    } else {
      console.warn(message)
    }
  },
  error(message: string, error?: LogContext) {
    if (isTestEnv()) return
    if (error !== undefined) {
      console.error(message, error)
    } else {
      console.error(message)
    }
  },
}
