import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ProfileAvatarField from './profile-avatar-field'

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

type ProfileForm = { avatarId?: string | null }

function Harness(
  props: Partial<React.ComponentProps<typeof ProfileAvatarField<ProfileForm>>>,
) {
  const form = useForm<ProfileForm>({ defaultValues: { avatarId: undefined } })
  return (
    <>
      <ProfileAvatarField
        control={form.control}
        name='avatarId'
        fallback='LA'
        uploadAvatar={vi.fn()}
        {...props}
      />
      <output>{String(form.watch('avatarId'))}</output>
    </>
  )
}

const photo = new File(['png'], 'me.png', { type: 'image/png' })
const pickPhoto = (user: ReturnType<typeof userEvent.setup>) =>
  user.upload(
    document.querySelector<HTMLInputElement>('input[type=file]')!,
    photo,
  )

const openMenu = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Tùy chọn ảnh đại diện' }))

describe('ProfileAvatarField', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    )
  })

  it('uploads the picked photo, keeps its file id in the form and shows it', async () => {
    const user = userEvent.setup()
    const uploadAvatar = vi
      .fn()
      .mockResolvedValue({ id: 'f1', url: 'https://cdn.test/f1.png' })
    render(<Harness uploadAvatar={uploadAvatar} />)

    await pickPhoto(user)

    expect(uploadAvatar).toHaveBeenCalledWith(photo)
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('f1'),
    )

    await openMenu(user)
    await user.click(screen.getByRole('menuitem', { name: 'Xem ảnh đại diện' }))
    expect(screen.getByRole('img', { name: 'Ảnh đại diện' })).toHaveAttribute(
      'src',
      'https://cdn.test/f1.png',
    )
  })

  it('shows why the upload failed and leaves the form unchanged', async () => {
    const user = userEvent.setup()
    const uploadAvatar = vi
      .fn()
      .mockRejectedValue(new Error('Định dạng file không được hỗ trợ.'))
    render(<Harness uploadAvatar={uploadAvatar} />)

    await pickPhoto(user)

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Định dạng file không được hỗ trợ.',
      ),
    )
    expect(screen.getByRole('status')).toHaveTextContent('undefined')
  })

  it('removes the current avatar and clears the form value', async () => {
    const user = userEvent.setup()
    const onRemoved = vi.fn()
    render(
      <Harness
        currentImageUrl='https://cdn.test/old.png'
        onRemoved={onRemoved}
      />,
    )

    await openMenu(user)
    await user.click(screen.getByRole('menuitem', { name: 'Xoá ảnh đại diện' }))

    expect(screen.getByRole('status')).toHaveTextContent('null')
    expect(onRemoved).toHaveBeenCalledTimes(1)
    await openMenu(user)
    expect(
      screen.queryByRole('menuitem', { name: 'Xem ảnh đại diện' }),
    ).not.toBeInTheDocument()
  })
})
