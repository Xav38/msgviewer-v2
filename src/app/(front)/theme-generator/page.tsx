
// Next Imports
import type { Metadata } from 'next'

// Component Imports
import MailPage from '@/components/examples/mail'

export const metadata: Metadata = {
  title: 'MSG Viewer v2 - Email Client',
  description: 'A modern email client built with shadcn/ui components.'
}

const ThemeGenerator = () => {
  return <MailPage />
}

export default ThemeGenerator
