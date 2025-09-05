// React Imports
import type { ReactNode } from 'react'

const FrontLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className='h-screen w-full'>
      {children}
    </div>
  )
}

export default FrontLayout
