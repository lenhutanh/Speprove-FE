'use client'

import useMediaQuery from './use-media-query'

const MOBILE_BREAKPOINT = 768

export default function useMobile(): boolean {
  return useMediaQuery(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
}

export { useMobile as useIsMobile }
