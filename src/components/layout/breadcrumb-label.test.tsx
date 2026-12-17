import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  BreadcrumbLabelProvider,
  useBreadcrumbLabel,
  useBreadcrumbLabelValue,
} from './breadcrumb-label'

function Reader() {
  return <span data-testid='label'>{useBreadcrumbLabelValue() ?? 'none'}</span>
}

function Page({ label }: { label?: string }) {
  useBreadcrumbLabel(label)
  return null
}

describe('breadcrumb label', () => {
  it('has no label until a page sets one, then follows the page', () => {
    const view = render(
      <BreadcrumbLabelProvider>
        <Reader />
        <Page label='Hometown' />
      </BreadcrumbLabelProvider>,
    )
    expect(screen.getByTestId('label')).toHaveTextContent('Hometown')

    view.rerender(
      <BreadcrumbLabelProvider>
        <Reader />
        <Page label='Music' />
      </BreadcrumbLabelProvider>,
    )
    expect(screen.getByTestId('label')).toHaveTextContent('Music')
  })

  it('clears the label when the page goes away', () => {
    const view = render(
      <BreadcrumbLabelProvider>
        <Reader />
        <Page label='Hometown' />
      </BreadcrumbLabelProvider>,
    )

    view.rerender(
      <BreadcrumbLabelProvider>
        <Reader />
      </BreadcrumbLabelProvider>,
    )

    expect(screen.getByTestId('label')).toHaveTextContent('none')
  })

  it('does nothing outside a provider', () => {
    render(<Page label='Hometown' />)
  })
})
