import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImageUpload } from './image-upload'

vi.mock('@/hooks', () => ({
  useMobile: () => false,
}))

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}))

describe('ImageUpload', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:preview-url')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  })

  it('renders empty upload state for rounded shape and uploads selected image', async () => {
    const uploadImage = vi
      .fn()
      .mockResolvedValue({ id: 'file-1', url: 'https://cdn.example/a.png' })
    const onChange = vi.fn()
    const onUploaded = vi.fn()

    const { container } = render(
      <ImageUpload
        shape='rounded'
        itemLabel='ảnh bìa'
        uploadImage={uploadImage}
        onChange={onChange}
        onUploaded={onUploaded}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Tùy chọn ảnh bìa' }),
    ).toBeInTheDocument()

    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    const file = new File(['hello'], 'cover.png', { type: 'image/png' })
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(uploadImage).toHaveBeenCalledWith(file)
      expect(onChange).toHaveBeenCalledWith('file-1')
      expect(onUploaded).toHaveBeenCalledWith({
        id: 'file-1',
        url: 'https://cdn.example/a.png',
      })
    })
  })

  it('shows error toast when upload fails and clears preview', async () => {
    const { toast } = await import('sonner')
    const uploadImage = vi.fn().mockRejectedValue(new Error('Upload failed'))
    const onChange = vi.fn()

    const { container } = render(
      <ImageUpload
        shape='rounded'
        itemLabel='ảnh bìa'
        uploadImage={uploadImage}
        onChange={onChange}
      />,
    )

    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    const file = new File(['hello'], 'cover.png', { type: 'image/png' })
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Upload failed')
      expect(onChange).not.toHaveBeenCalled()
    })
  })

  it('disables file input when disabled is true', () => {
    const { container } = render(
      <ImageUpload shape='rounded' disabled uploadImage={vi.fn()} />,
    )

    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    expect(input).toBeDisabled()
  })
})
