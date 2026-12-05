import { zodResolver } from '@hookform/resolvers/zod'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { z } from 'zod'
import {
  Form,
  FormInput,
  FormPasswordInput,
  FormSelect,
  FormTextarea,
} from './index'

const testSchema = z.object({
  email: z.email('Invalid email'),
  password: z.string().min(6, 'Password too short'),
  bio: z.string().min(1, 'Bio required'),
  role: z.string().min(1, 'Role required'),
})

type TestValues = z.infer<typeof testSchema>

function TestForm({ onSubmit }: { onSubmit: (values: TestValues) => void }) {
  const form = useForm<TestValues>({
    resolver: zodResolver(testSchema),
    defaultValues: {
      email: '',
      password: '',
      bio: '',
      role: 'learner',
    },
  })

  return (
    <Form form={form} onSubmit={onSubmit}>
      <FormInput
        control={form.control}
        name='email'
        label='Email'
        type='email'
        required
      />
      <FormPasswordInput
        control={form.control}
        name='password'
        label='Password'
        required
      />
      <FormTextarea control={form.control} name='bio' label='Bio' required />
      <FormSelect
        control={form.control}
        name='role'
        label='Role'
        options={[
          { label: 'Learner', value: 'learner' },
          { label: 'Host', value: 'host' },
        ]}
      />
      <button type='submit'>Submit</button>
    </Form>
  )
}

describe('[AC15] Field-based Form components', () => {
  it('toggles password visibility with accessible label and validates fields', async () => {
    const onSubmit = vi.fn()
    render(<TestForm onSubmit={onSubmit} />)

    const passwordInput = screen.getByLabelText(/^Password/i)
    expect(passwordInput).toHaveAttribute('type', 'password')

    const toggleButton = screen.getByRole('button', { name: 'Show password' })
    fireEvent.click(toggleButton)
    expect(passwordInput).toHaveAttribute('type', 'text')
    expect(
      screen.getByRole('button', { name: 'Hide password' }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))

    await waitFor(() => {
      expect(screen.getByText('Invalid email')).toBeInTheDocument()
      expect(screen.getByText('Password too short')).toBeInTheDocument()
      expect(screen.getByText('Bio required')).toBeInTheDocument()
    })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<TestForm onSubmit={vi.fn()} />)
    const results = await axe(container)
    expect(results.violations).toEqual([])
  })
})
