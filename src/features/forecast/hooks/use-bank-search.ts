import { useDebounce } from '@/hooks'
import { useState } from 'react'

/** The search field and the page of a list that is picked from in a dialog. */
export const useBankSearch = () => {
  const [value, setValue] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebounce(value.trim())

  return {
    query: { search: search || undefined, page },
    resetPage: () => setPage(1),
    pickerProps: {
      searchValue: value,
      onSearchChange: (next: string) => {
        setValue(next)
        setPage(1)
      },
      onPageChange: setPage,
    },
  }
}
