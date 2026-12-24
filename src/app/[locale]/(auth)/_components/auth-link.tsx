import { Link } from '@/i18n/navigation'

interface AuthLinkProps {
  question: string
  href: string
  children: string
}

/** The way to the other page, under the form. */
export function AuthLink({ question, href, children }: AuthLinkProps) {
  return (
    <p className='text-muted-foreground text-[15px]'>
      {question}{' '}
      <Link
        href={href}
        className='text-primary font-semibold underline underline-offset-4'
      >
        {children}
      </Link>
    </p>
  )
}
