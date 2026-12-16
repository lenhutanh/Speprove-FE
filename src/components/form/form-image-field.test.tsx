import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FormImageField } from './form-image-field'

vi.mock('@/hooks', () => ({
  useMobile: () => false,
}))

function TestForm({
  errorMessage,
  uploadImage = vi
    .fn()
    .mockResolvedValue({ id: 'img-99', url: 'https://x/y.png' }),
}: {
  errorMessage?: string
  uploadImage?: (file: File) => Promise<{ id: string; url: string }>
}) {
  const { control, watch, setError } = useForm<{ thumbnailId: string | null }>({
    defaultValues: { thumbnailId: null },
  })
  const thumbnailId = watch('thumbnailId')

  return (
    <div>
      <FormImageField
        control={control}
        name='thumbnailId'
        label='Ảnh bìa'
        required
        shape='rounded'
        uploadImage={uploadImage}
      />
      <button
        type='button'
        onClick={() =>
          setError('thumbnailId', { message: errorMessage ?? 'Invalid image' })
        }
      >
        Trigger error
      </button>
      <span data-testid='value'>{thumbnailId ?? 'empty'}</span>
    </div>
  )
}

describe('FormImageField', () => {
  beforeEach(() => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  })

  it('renders label, required marker, and updates form value on upload', async () => {
    const { container } = render(<TestForm />)

    expect(screen.getByText('Ảnh bìa')).toBeInTheDocument()
    expect(screen.getByText('*')).toBeInTheDocument()
    expect(screen.getByTestId('value')).toHaveTextContent('empty')

    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    const file = new File(['data'], 'thumb.png', { type: 'image/png' })
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(screen.getByTestId('value')).toHaveTextContent('img-99')
    })
  })

  it('displays field validation error message', async () => {
    render(<TestForm errorMessage='Ảnh bìa không hợp lệ' />)

    fireEvent.click(screen.getByRole('button', { name: 'Trigger error' }))

    await waitFor(() => {
      expect(screen.getByText('Ảnh bìa không hợp lệ')).toBeInTheDocument()
    })
  })
})
