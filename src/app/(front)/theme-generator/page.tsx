'use client'

// React Imports
import { useState, useRef } from 'react'

// Next Imports
import type { Metadata } from 'next'

// Component Imports
import { parseMsgFile, ParsedEmail } from '@/lib/msgParser'
import { Button } from '@/components/ui/button'
import { Upload, Loader2, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { MSGViewerImproved } from '@/components/msg-viewer-improved'

const ThemeGenerator = () => {
  const [emails, setEmails] = useState<ParsedEmail[]>([])
  const [selectedEmail, setSelectedEmail] = useState<ParsedEmail | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [favorites, setFavorites] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileInputChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    await handleFilesProcess(Array.from(files))
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleFilesProcess = async (files: File[]) => {
    const msgFiles = files.filter(file => 
      file.name.toLowerCase().endsWith('.msg')
    )
    
    if (msgFiles.length === 0) {
      setError('Please select .msg files')
      return
    }
    
    setLoading(true)
    setError(null)
    
    const parsedEmails: ParsedEmail[] = []
    const errors: string[] = []
    
    for (const file of msgFiles) {
      try {
        const parsedEmail = await parseMsgFile(file)
        parsedEmails.push(parsedEmail)
      } catch (err) {
        errors.push(file.name)
        console.error(`Error parsing ${file.name}:`, err)
      }
    }
    
    if (parsedEmails.length > 0) {
      setEmails(prev => [...parsedEmails, ...prev])
      if (!selectedEmail && parsedEmails.length > 0) {
        setSelectedEmail(parsedEmails[0])
      }
    }
    
    if (errors.length > 0) {
      setError(`Failed to read ${errors.length} file(s)`)
    }
    
    setLoading(false)
  }

  const handleDrop = async (files: File[]) => {
    await handleFilesProcess(files)
  }


  const handleDeleteEmail = (emailId: string) => {
    setEmails(prev => prev.filter(e => e.id !== emailId))
    if (selectedEmail?.id === emailId) {
      setSelectedEmail(null)
    }
  }

  const handleClearAll = () => {
    setEmails([])
    setSelectedEmail(null)
    setError(null)
  }

  const handleDismissError = () => {
    setError(null)
  }

  const handleToggleFavorite = (emailId: string) => {
    setFavorites(prev => 
      prev.includes(emailId) 
        ? prev.filter(id => id !== emailId)
        : [...prev, emailId]
    )
  }


  // Show the email viewer
  return (
    <MSGViewerImproved
      emails={emails}
      selectedEmail={selectedEmail}
      onSelectEmail={setSelectedEmail}
      onDeleteEmail={handleDeleteEmail}
      onClearAll={handleClearAll}
      onImportMore={() => fileInputRef.current?.click()}
      onFileDrop={handleDrop}
      loading={loading}
      error={error}
      onDismissError={handleDismissError}
      favorites={favorites}
      onToggleFavorite={handleToggleFavorite}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".msg"
        onChange={handleFileInputChange}
        className="hidden"
      />
    </MSGViewerImproved>
  )
}

export default ThemeGenerator