import messages from '@/messages/vi.json'
import { fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SplitView } from './split-view'

let mockIsMobile = false

vi.mock('@/hooks', () => ({
  useMobile: () => mockIsMobile,
  useQueryParams: () => ({
    createQueryString: (params: Record<string, string>) =>
      `?${new URLSearchParams(params).toString()}`,
  }),
}))

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/admin/forecasts',
}))

describe('SplitView', () => {
  beforeEach(() => {
    mockIsMobile = false
  })

  it('renders list and detail sections on desktop', () => {
    render(
      <SplitView
        listTitle='Topics'
        listAction={<button type='button'>Add topic</button>}
        listToolbar={<div>Search bar</div>}
        listBody={<div>Topic item 1</div>}
        detailTitle='Questions'
        detailAction={<button type='button'>Add question</button>}
        detailBody={<div>Question 1</div>}
        mobileDetailOpen={false}
        onMobileDetailOpenChange={vi.fn()}
      />,
    )

    expect(screen.getByText('Topics')).toBeInTheDocument()
    expect(screen.getByText('Add topic')).toBeInTheDocument()
    expect(screen.getByText('Search bar')).toBeInTheDocument()
    expect(screen.getByText('Topic item 1')).toBeInTheDocument()
    expect(screen.getByText('Questions')).toBeInTheDocument()
    expect(screen.getByText('Add question')).toBeInTheDocument()
    expect(screen.getByText('Question 1')).toBeInTheDocument()
  })

  it('renders pagination when totalPages > 1 and invokes onListPageChange', () => {
    const onPageChange = vi.fn()

    render(
      <NextIntlClientProvider locale='vi' messages={messages}>
        <SplitView
          listTitle='Topics'
          listBody={<div>Topic list</div>}
          listMeta={{
            page: 1,
            limit: 12,
            total: 24,
            totalPages: 2,
            hasNext: true,
            hasPrev: false,
          }}
          onListPageChange={onPageChange}
          detailTitle='Questions'
          detailBody={<div>Detail</div>}
          mobileDetailOpen={false}
          onMobileDetailOpenChange={vi.fn()}
        />
      </NextIntlClientProvider>,
    )

    fireEvent.click(screen.getByText('2'))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('opens detail drawer on mobile when mobileDetailOpen is true', () => {
    mockIsMobile = true

    render(
      <SplitView
        listTitle='Topics'
        listBody={<div>Topic list</div>}
        detailTitle='Mobile Detail Title'
        detailBody={<div>Mobile Detail Content</div>}
        mobileDetailOpen
        onMobileDetailOpenChange={vi.fn()}
      />,
    )

    expect(screen.getAllByText('Mobile Detail Title').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Mobile Detail Content').length).toBeGreaterThan(
      0,
    )
  })
})
