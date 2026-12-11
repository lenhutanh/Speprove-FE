import { render, screen, waitFor } from '@testing-library/react'
import userEvent, { UserEvent } from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ProfileAvatarField from './profile-avatar-field'

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

type ProfileForm = { avatarId?: string | null }
type FieldProps = React.ComponentProps<typeof ProfileAvatarField<ProfileForm>>

const onSubmit = vi.fn()

function ProfileFormHarness(props: Partial<FieldProps>) {
  const form = useForm<ProfileForm>()
  return (
    <form onSubmit={form.handleSubmit((values) => onSubmit(values))}>
      <ProfileAvatarField
        control={form.control}
        name='avatarId'
        fallback='LA'
        uploadAvatar={vi.fn()}
        {...props}
      />
      <button type='submit'>Lưu</button>
    </form>
  )
}

const photo = new File(['png'], 'me.png', { type: 'image/png' })

const pickPhoto = (user: UserEvent) =>
  user.upload(
    document.querySelector<HTMLInputElement>('input[type=file]')!,
    photo,
  )

const openMenu = (user: UserEvent) =>
  user.click(screen.getByRole('button', { name: 'Tùy chọn ảnh đại diện' }))

const submittedAvatarId = async (user: UserEvent) => {
  await user.click(screen.getByRole('button', { name: 'Lưu' }))
  await waitFor(() => expect(onSubmit).toHaveBeenCalled())
  return onSubmit.mock.lastCall?.[0].avatarId
}

describe('ProfileAvatarField', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    )
  })

  it('uploads the picked photo, shows it and submits its file id', async () => {
    const user = userEvent.setup()
    const uploadAvatar = vi
      .fn()
      .mockResolvedValue({ id: 'f1', url: 'https://cdn.test/f1.png' })
    render(<ProfileFormHarness uploadAvatar={uploadAvatar} />)

    await pickPhoto(user)
    await openMenu(user)
    await user.click(
      await screen.findByRole('menuitem', { name: 'Xem ảnh đại diện' }),
    )

    expect(uploadAvatar).toHaveBeenCalledWith(photo)
    expect(screen.getByRole('img', { name: 'Ảnh đại diện' })).toHaveAttribute(
      'src',
      'https://cdn.test/f1.png',
    )
    await user.keyboard('{Escape}')
    expect(await submittedAvatarId(user)).toBe('f1')
  })

  it('shows why the upload failed and submits no avatar change', async () => {
    const user = userEvent.setup()
    const uploadAvatar = vi
      .fn()
      .mockRejectedValue(new Error('Định dạng file không được hỗ trợ.'))
    render(<ProfileFormHarness uploadAvatar={uploadAvatar} />)

    await pickPhoto(user)

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Định dạng file không được hỗ trợ.',
      ),
    )
    expect(await submittedAvatarId(user)).toBeUndefined()
  })

  it('removes the current avatar and submits null to clear it', async () => {
    const user = userEvent.setup()
    const onRemoved = vi.fn()
    render(
      <ProfileFormHarness
        currentImageUrl='https://cdn.test/old.png'
        onRemoved={onRemoved}
      />,
    )

    await openMenu(user)
    await user.click(screen.getByRole('menuitem', { name: 'Xoá ảnh đại diện' }))

    expect(onRemoved).toHaveBeenCalledTimes(1)
    await openMenu(user)
    expect(
      screen.queryByRole('menuitem', { name: 'Xem ảnh đại diện' }),
    ).not.toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(await submittedAvatarId(user)).toBeNull()
  })
})
