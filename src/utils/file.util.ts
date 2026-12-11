export const validateFile = (
  file: File,
  maxSizeBytes: number,
  allowedExtensions: readonly string[],
  allowedTypes: readonly string[],
): { isValid: boolean; error?: string } => {
  if (file.size > maxSizeBytes) {
    return {
      isValid: false,
      error: `File quá lớn (${(file.size / 1024 / 1024).toFixed(1)}MB). Giới hạn là ${maxSizeBytes / 1024 / 1024}MB`,
    }
  }

  const normalizedMime = file.type.split(';')[0]?.trim().toLowerCase() ?? ''
  if (!allowedTypes.includes(normalizedMime)) {
    return { isValid: false, error: 'Định dạng file không được hỗ trợ.' }
  }

  const ext = `.${file.name.split('.').pop()?.toLowerCase()}`
  if (!allowedExtensions.includes(ext)) {
    return {
      isValid: false,
      error: 'Phần mở rộng file (extension) không hợp lệ.',
    }
  }

  return { isValid: true }
}
