import { render, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { useEffect, useState } from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { server } from './server'

function HealthProbe() {
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    fetch('http://localhost/api/health')
      .then((res) => res.json())
      .then((data: { status: string }) => setStatus(data.status))
      .catch(() => setStatus('error'))
  }, [])

  return (
    <main>
      <p role='status'>{status}</p>
    </main>
  )
}

describe('[AC2, AC10] MSW and vitest-axe smoke test', () => {
  it('intercepts network requests and passes accessibility checks', async () => {
    server.use(
      http.get('http://localhost/api/health', () => {
        return HttpResponse.json({ status: 'healthy' })
      }),
    )

    const { container } = render(<HealthProbe />)

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('healthy')
    })

    const results = await axe(container)
    expect(results.violations).toHaveLength(0)
  })
})
