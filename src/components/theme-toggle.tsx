'use client'

import * as React from 'react'
import { Moon, Sun } from 'lucide-react'
import { useSimpleTheme } from '@/components/simple-theme-provider'
import { Switch } from '@/components/ui/switch'

export function ThemeToggle() {
  const { theme, toggleTheme } = useSimpleTheme()
  const [mounted, setMounted] = React.useState(false)

  // useEffect only runs on the client, so now we can safely show the UI
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="flex items-center gap-2">
        <Sun className="h-4 w-4" />
        <Switch disabled />
        <Moon className="h-4 w-4" />
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <Sun className="h-4 w-4 text-yellow-500" />
      <Switch 
        checked={theme === 'dark'} 
        onCheckedChange={toggleTheme}
        aria-label="Toggle dark mode"
      />
      <Moon className="h-4 w-4 text-blue-500" />
    </div>
  )
}