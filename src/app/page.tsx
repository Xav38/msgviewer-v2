// Next Imports
import { redirect } from 'next/navigation'

// Redirect root to the email client
export default function HomePage() {
  redirect('/theme-generator')
}