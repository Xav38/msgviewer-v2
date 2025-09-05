'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  Archive,
  FileUp,
  Inbox,
  Search,
  Send,
  Trash2,
  X,
  Download,
  Eye,
  Paperclip,
  Upload,
  Loader2,
  AlertCircle
} from 'lucide-react'
import { ParsedEmail } from '@/lib/msgParser'
import { Input } from '@/components/ui/input'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ThemeToggle } from '@/components/theme-toggle'
import { cn } from '@/lib/utils'
import { saveAs } from 'file-saver'

interface MSGViewerProps {
  emails: ParsedEmail[]
  selectedEmail: ParsedEmail | null
  onSelectEmail: (email: ParsedEmail) => void
  onDeleteEmail: (emailId: string) => void
  onClearAll: () => void
  onImportMore: () => void
  onFileDrop?: (files: File[]) => void
  loading?: boolean
  error?: string | null
  onDismissError?: () => void
  children?: ReactNode
}

export function MSGViewer({
  emails,
  selectedEmail,
  onSelectEmail,
  onDeleteEmail,
  onClearAll,
  onImportMore,
  onFileDrop,
  loading = false,
  error = null,
  onDismissError,
  children
}: MSGViewerProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.name.toLowerCase().endsWith('.msg')
    )
    
    if (files.length > 0 && onFileDrop) {
      onFileDrop(files)
    }
  }

  const filteredEmails = emails.filter(email => {
    const query = searchQuery.toLowerCase()
    return (
      email.subject?.toLowerCase().includes(query) ||
      email.senderEmail?.toLowerCase().includes(query) ||
      email.senderName?.toLowerCase().includes(query) ||
      email.bodyText?.toLowerCase().includes(query)
    )
  })

  const formatDate = (date: string | Date) => {
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const downloadAttachment = (attachment: any) => {
    try {
      const blob = new Blob([attachment.content], { 
        type: attachment.contentType || 'application/octet-stream' 
      })
      saveAs(blob, attachment.fileName)
    } catch (error) {
      console.error('Download error:', error)
    }
  }

  return (
    <>
      {children}
      <ResizablePanelGroup
        direction='horizontal'
        className='h-screen items-stretch'
      >
        {/* Sidebar */}
        <ResizablePanel
          defaultSize={25}
          collapsedSize={4}
          collapsible={true}
          minSize={20}
          maxSize={35}
          onCollapse={() => setIsCollapsed(true)}
          onResize={() => setIsCollapsed(false)}
          className={cn(isCollapsed && 'min-w-[50px] transition-all duration-300 ease-in-out')}
        >
          <div className='flex h-full flex-col'>
            {/* Header */}
            <div className='flex h-[52px] items-center justify-between px-4 border-b'>
              {!isCollapsed && (
                <h2 className='text-lg font-semibold'>MSG Viewer</h2>
              )}
              <div className='flex gap-1'>
                <ThemeToggle />
                <Button
                  variant='ghost'
                  size='icon'
                  onClick={onImportMore}
                  title='Import more files'
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className='h-4 w-4 animate-spin' />
                  ) : (
                    <FileUp className='h-4 w-4' />
                  )}
                </Button>
                {emails.length > 0 && !isCollapsed && (
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={onClearAll}
                    title='Clear all'
                  >
                    <X className='h-4 w-4' />
                  </Button>
                )}
              </div>
            </div>
            
            {/* Error Display */}
            {error && !isCollapsed && (
              <div className='px-3 py-2'>
                <Alert variant='destructive'>
                  <AlertCircle className='h-4 w-4' />
                  <AlertDescription className='flex items-center justify-between'>
                    <span className='text-sm'>{error}</span>
                    {onDismissError && (
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={onDismissError}
                        className='h-auto p-1'
                      >
                        <X className='h-3 w-3' />
                      </Button>
                    )}
                  </AlertDescription>
                </Alert>
              </div>
            )}
            
            <div className={cn('px-3 py-2 flex-1', isCollapsed && 'px-2')}>
              {/* Drop Zone */}
              {!isCollapsed && emails.length === 0 && (
                <div 
                  className={cn(
                    'border-2 border-dashed rounded-lg p-6 text-center mb-4 transition-colors',
                    'hover:border-primary cursor-pointer',
                    isDragOver && 'border-primary bg-primary/5'
                  )}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={onImportMore}
                >
                  <div className='flex flex-col items-center gap-3'>
                    {loading ? (
                      <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
                    ) : (
                      <Upload className='h-8 w-8 text-muted-foreground' />
                    )}
                    <div>
                      <p className='font-medium text-sm'>
                        {loading ? 'Processing files...' : 'Drop .msg files here'}
                      </p>
                      <p className='text-xs text-muted-foreground mt-1'>
                        or click to browse
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Search */}
              {!isCollapsed && emails.length > 0 && (
                <div className='mb-4'>
                  <div className='relative'>
                    <Search className='absolute left-2 top-2.5 h-4 w-4 text-muted-foreground' />
                    <Input
                      placeholder='Search emails...'
                      className='pl-8'
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              )}
              
              {/* Section Title */}
              <div className='flex items-center gap-2 mb-3'>
                <Inbox className='h-4 w-4' />
                {!isCollapsed && (
                  <span className='font-medium text-sm'>
                    Messages ({filteredEmails.length})
                  </span>
                )}
              </div>
              
              {/* Compact Drop Zone for when emails exist */}
              {!isCollapsed && emails.length > 0 && (
                <div 
                  className={cn(
                    'border border-dashed rounded-md p-3 text-center mb-4 transition-colors text-xs',
                    'hover:border-primary cursor-pointer',
                    isDragOver && 'border-primary bg-primary/5'
                  )}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={onImportMore}
                >
                  <div className='flex items-center justify-center gap-2'>
                    <Upload className='h-3 w-3 text-muted-foreground' />
                    <span className='text-muted-foreground'>Drop more files</span>
                  </div>
                </div>
              )}
            </div>
            
            {/* Email List */}
            <ScrollArea className='flex-1'>
              <div className='px-3 pb-2'>
                {filteredEmails.length === 0 ? (
                  <div className='text-center text-muted-foreground py-8'>
                    {searchQuery ? 'No matching emails' : emails.length === 0 ? 'Import .msg files to get started' : 'No emails to show'}
                  </div>
                ) : (
                  <div className='space-y-1'>
                    {filteredEmails.map(email => (
                      <button
                        key={email.id}
                        onClick={() => onSelectEmail(email)}
                        className={cn(
                          'w-full rounded-lg px-3 py-2 text-left transition-colors',
                          'hover:bg-accent border border-transparent',
                          selectedEmail?.id === email.id && 'bg-accent border-border'
                        )}
                      >
                        {!isCollapsed && (
                          <>
                            <div className='flex items-start justify-between gap-2'>
                              <span className='font-medium truncate text-sm'>
                                {email.senderName || email.senderEmail}
                              </span>
                              <span className='text-xs text-muted-foreground flex-shrink-0'>
                                {formatDate(email.date).split(',')[0]}
                              </span>
                            </div>
                            <div className='text-xs text-muted-foreground truncate mt-1'>
                              {email.subject || 'No subject'}
                            </div>
                            {email.attachments && email.attachments.length > 0 && (
                              <div className='flex items-center gap-1 mt-1'>
                                <Paperclip className='h-3 w-3 text-muted-foreground' />
                                <span className='text-xs text-muted-foreground'>
                                  {email.attachments.length} file{email.attachments.length > 1 ? 's' : ''}
                                </span>
                              </div>
                            )}
                          </>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </ResizablePanel>
        
        <ResizableHandle withHandle />
        
        {/* Email Display */}
        <ResizablePanel defaultSize={75}>
          <div className='flex h-full flex-col'>
            {selectedEmail ? (
              <>
                {/* Email Header */}
                <div className='flex h-[52px] items-center justify-between border-b px-4'>
                  <h3 className='font-semibold truncate'>
                    {selectedEmail.subject || 'No subject'}
                  </h3>
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={() => onDeleteEmail(selectedEmail.id)}
                  >
                    <Trash2 className='h-4 w-4' />
                  </Button>
                </div>
                
                {/* Email Content */}
                <ScrollArea className='flex-1'>
                  <div className='p-6'>
                    {/* Sender Info */}
                    <div className='mb-6'>
                      <div className='flex items-start justify-between'>
                        <div>
                          <div className='font-semibold'>
                            {selectedEmail.senderName || 'Unknown sender'}
                          </div>
                          <div className='text-sm text-muted-foreground'>
                            {selectedEmail.senderEmail}
                          </div>
                          {selectedEmail.recipients && selectedEmail.recipients.length > 0 && (
                            <div className='text-sm text-muted-foreground mt-1'>
                              To: {selectedEmail.recipients.join(', ')}
                            </div>
                          )}
                        </div>
                        <div className='text-sm text-muted-foreground'>
                          {formatDate(selectedEmail.date)}
                        </div>
                      </div>
                    </div>
                    
                    <Separator className='mb-6' />
                    
                    {/* Email Body */}
                    <div className='prose prose-sm dark:prose-invert max-w-none'>
                      {selectedEmail.bodyHTML ? (
                        <div 
                          dangerouslySetInnerHTML={{ __html: selectedEmail.bodyHTML }}
                        />
                      ) : (
                        <div className='whitespace-pre-wrap'>
                          {selectedEmail.bodyText || 'No content'}
                        </div>
                      )}
                    </div>
                    
                    {/* Attachments */}
                    {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
                      <div className='mt-8'>
                        <h4 className='font-semibold mb-4 flex items-center gap-2'>
                          <Paperclip className='h-4 w-4' />
                          Attachments ({selectedEmail.attachments.length})
                        </h4>
                        <div className='space-y-2'>
                          {selectedEmail.attachments.map((attachment, index) => (
                            <div
                              key={index}
                              className='flex items-center justify-between p-3 rounded-lg border'
                            >
                              <div className='flex items-center gap-3'>
                                <Paperclip className='h-4 w-4 text-muted-foreground' />
                                <div>
                                  <div className='font-medium'>
                                    {attachment.fileName}
                                  </div>
                                  <div className='text-sm text-muted-foreground'>
                                    {Math.round(attachment.size / 1024)} KB
                                  </div>
                                </div>
                              </div>
                              <Button
                                variant='ghost'
                                size='icon'
                                onClick={() => downloadAttachment(attachment)}
                              >
                                <Download className='h-4 w-4' />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </>
            ) : (
              <div className='flex h-full items-center justify-center'>
                <div className='text-center'>
                  <Inbox className='h-12 w-12 mx-auto mb-4 text-muted-foreground' />
                  <h3 className='text-lg font-semibold mb-2'>No email selected</h3>
                  <p className='text-muted-foreground'>
                    Select an email from the list to view its contents
                  </p>
                </div>
              </div>
            )}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </>
  )
}