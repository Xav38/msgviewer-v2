'use client'

import { useState, useRef, useEffect } from 'react'
import type { ReactNode } from 'react'
import * as React from 'react'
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
  AlertCircle,
  Star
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
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

interface MSGViewerImprovedProps {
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
  favorites?: string[]
  onToggleFavorite?: (emailId: string) => void
  children?: ReactNode
}

export function MSGViewerImproved({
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
  favorites: externalFavorites,
  onToggleFavorite: externalToggleFavorite,
  children
}: MSGViewerImprovedProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isNavCollapsed, setIsNavCollapsed] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const [currentView, setCurrentView] = useState<'all' | 'favorites' | 'trash'>('all')
  const [favorites, setFavorites] = useState<string[]>(externalFavorites || [])
  const [trashedEmails, setTrashedEmails] = useState<ParsedEmail[]>([])
  
  // Sync with external favorites if provided
  useEffect(() => {
    if (externalFavorites) {
      setFavorites(externalFavorites)
    }
  }, [externalFavorites])

  const getEmailsForCurrentView = () => {
    switch (currentView) {
      case 'favorites':
        return emails.filter(email => favorites.includes(email.id))
      case 'trash':
        return trashedEmails
      default:
        return emails
    }
  }

  const filteredEmails = getEmailsForCurrentView().filter(email => {
    if (!searchQuery) return true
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

  const toggleFavorite = (emailId: string) => {
    if (externalToggleFavorite) {
      externalToggleFavorite(emailId)
    } else {
      setFavorites(prev => 
        prev.includes(emailId) 
          ? prev.filter(id => id !== emailId)
          : [...prev, emailId]
      )
    }
  }
  
  const handleDeleteEmail = (emailId: string) => {
    if (currentView === 'trash') {
      // Permanent delete from trash
      setTrashedEmails(prev => prev.filter(email => email.id !== emailId))
      if (selectedEmail?.id === emailId) {
        const remaining = trashedEmails.filter(email => email.id !== emailId)
        onSelectEmail(remaining[0] || null)
      }
    } else {
      // Move to trash
      const emailToTrash = emails.find(email => email.id === emailId)
      if (emailToTrash) {
        setTrashedEmails(prev => [emailToTrash, ...prev])
        onDeleteEmail(emailId)
      }
    }
  }

  const emailCounts = {
    all: emails.length,
    favorites: emails.filter(email => favorites.includes(email.id)).length,
    trash: trashedEmails.length
  }

  return (
    <TooltipProvider delayDuration={0}>
      <>
        {children}
        <div 
          className="h-screen bg-background"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <ResizablePanelGroup
            direction='horizontal'
            className='h-full items-stretch'
            onLayout={(sizes: number[]) => {
              if (typeof document !== 'undefined') {
                document.cookie = `react-resizable-panels:layout:mail=${JSON.stringify(sizes)}`
              }
            }}
          >
            {/* Navigation Sidebar */}
            <ResizablePanel
              defaultSize={20}
              collapsedSize={4}
              collapsible={true}
              minSize={15}
              maxSize={25}
              onCollapse={() => {
                setIsNavCollapsed(true)
                if (typeof document !== 'undefined') {
                  document.cookie = `react-resizable-panels:collapsed=true`
                }
              }}
              onExpand={() => {
                setIsNavCollapsed(false)
                if (typeof document !== 'undefined') {
                  document.cookie = `react-resizable-panels:collapsed=false`
                }
              }}
              className={cn(
                isNavCollapsed && 'min-w-[50px] transition-all duration-300 ease-in-out'
              )}
            >
              <div className='flex h-full flex-col border-r bg-card border-border'>
                {/* Header */}
                <div className='flex h-[60px] items-center justify-between px-4 border-b border-border'>
                  {!isNavCollapsed && (
                    <h2 className='text-lg font-semibold'>MSG Viewer</h2>
                  )}
                  <div className='flex gap-1'>
                    {!isNavCollapsed && <ThemeToggle />}
                  </div>
                </div>

                {/* Error Display */}
                {error && !isNavCollapsed && (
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

                {/* Navigation */}
                <div className='flex-1 px-3 py-2'>
                  <div className='space-y-1'>
                    {[
                      { key: 'all', label: 'All Messages', icon: Inbox, count: emailCounts.all },
                      { key: 'favorites', label: 'Favorites', icon: Star, count: emailCounts.favorites },
                      { key: 'trash', label: 'Trash', icon: Trash2, count: emailCounts.trash }
                    ].map(item => (
                      <Tooltip key={item.key}>
                        <TooltipTrigger asChild>
                          <Button
                            variant={currentView === item.key ? 'default' : 'ghost'}
                            size='sm'
                            className={cn(
                              'w-full justify-start',
                              isNavCollapsed && 'justify-center px-2'
                            )}
                            onClick={() => setCurrentView(item.key as any)}
                          >
                            <item.icon className='h-4 w-4' />
                            {!isNavCollapsed && (
                              <>
                                <span className='ml-2 flex-1 text-left'>{item.label}</span>
                                <span className='ml-auto text-xs'>{item.count}</span>
                              </>
                            )}
                          </Button>
                        </TooltipTrigger>
                        {isNavCollapsed && (
                          <TooltipContent side='right'>
                            {item.label} ({item.count})
                          </TooltipContent>
                        )}
                      </Tooltip>
                    ))}
                  </div>

                  <Separator className='my-4' />

                  {/* Drop Zone */}
                  {!isNavCollapsed && (
                    <div 
                      className={cn(
                        'border-2 border-dashed rounded-lg p-6 text-center mb-4 transition-colors cursor-pointer',
                        'hover:border-primary',
                        isDragOver && 'border-primary bg-primary/5'
                      )}
                      onClick={onImportMore}
                    >
                      <div className='flex flex-col items-center gap-2'>
                        {loading ? (
                          <Loader2 className='h-6 w-6 animate-spin text-muted-foreground' />
                        ) : (
                          <Upload className='h-6 w-6 text-muted-foreground' />
                        )}
                        <div>
                          <p className='text-xs font-medium'>
                            {loading ? 'Processing...' : 'Drop files here'}
                          </p>
                          <p className='text-xs text-muted-foreground'>
                            or click to browse
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Import Button */}
                  <Button
                    onClick={onImportMore}
                    disabled={loading}
                    size={isNavCollapsed ? 'icon' : 'sm'}
                    className={cn(
                      'w-full',
                      isNavCollapsed && 'aspect-square'
                    )}
                  >
                    {loading ? (
                      <Loader2 className='h-4 w-4 animate-spin' />
                    ) : (
                      <Upload className='h-4 w-4' />
                    )}
                    {!isNavCollapsed && <span className='ml-2'>Import MSG</span>}
                  </Button>

                  {emails.length > 0 && !isNavCollapsed && (
                    <Button
                      variant='outline'
                      size='sm'
                      className='w-full mt-2'
                      onClick={onClearAll}
                    >
                      <X className='h-4 w-4 mr-2' />
                      Clear All
                    </Button>
                  )}
                </div>
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Email List Panel */}
            <ResizablePanel defaultSize={32} minSize={25}>
              <div className='flex h-full flex-col border-r bg-card border-border'>
                {/* Header */}
                <div className='flex h-[60px] items-center justify-between px-4 border-b border-border'>
                  <h3 className='font-semibold text-sm sm:text-base'>
                    {currentView === 'favorites' ? 'Favorites' : currentView === 'trash' ? 'Trash' : 'Messages'}
                  </h3>
                  <span className='text-xs text-muted-foreground'>
                    {filteredEmails.length}
                  </span>
                </div>

                {/* Search */}
                <div className='px-2 sm:px-4 py-3 border-b bg-muted/30 border-border'>
                  <div className='relative'>
                    <Search className='absolute left-2 top-2.5 h-4 w-4 text-muted-foreground' />
                    <Input
                      placeholder='Search emails...'
                      className='pl-8 text-xs sm:text-sm'
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                {/* Email List */}
                <ScrollArea className='flex-1'>
                  <div className='p-1 sm:p-2'>
                    {filteredEmails.length === 0 ? (
                      <div className='text-center text-muted-foreground py-8'>
                        <div className='text-xs sm:text-sm'>
                          {searchQuery ? 'No matching emails' : emails.length === 0 ? 'No emails imported' : 'No emails to show'}
                        </div>
                      </div>
                    ) : (
                      <div className='space-y-1'>
                        {filteredEmails.map(email => (
                          <div
                            key={email.id}
                            className={cn(
                              'p-2 sm:p-3 rounded-lg cursor-pointer transition-colors border',
                              'hover:bg-accent',
                              selectedEmail?.id === email.id && 'bg-accent border-border',
                              selectedEmail?.id !== email.id && 'border-transparent'
                            )}
                            onClick={() => onSelectEmail(email)}
                          >
                            <div className='flex items-start justify-between gap-2 mb-1'>
                              <div className='flex items-center gap-1 flex-1 min-w-0'>
                                {favorites.includes(email.id) && (
                                  <Star className='h-3 w-3 text-yellow-500 fill-current flex-shrink-0' />
                                )}
                                <span className='font-medium text-sm truncate'>
                                  {email.senderName || email.senderEmail}
                                </span>
                              </div>
                              <span className='text-xs text-muted-foreground flex-shrink-0 ml-2'>
                                {formatDate(email.date).split(',')[0]}
                              </span>
                            </div>
                            <div className='text-sm text-muted-foreground break-words mb-1 pr-2'>
                              {email.subject || 'No subject'}
                            </div>
                            {email.attachments && email.attachments.length > 0 && (
                              <div className='flex items-center gap-1'>
                                <Paperclip className='h-3 w-3 text-muted-foreground' />
                                <span className='text-xs text-muted-foreground'>
                                  {email.attachments.length} attachment{email.attachments.length > 1 ? 's' : ''}
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Email Content Panel */}
            <ResizablePanel defaultSize={48} minSize={30}>
              <div className='flex h-full flex-col bg-card'>
                {selectedEmail ? (
                  <>
                    {/* Email Header */}
                    <div className='flex h-[60px] items-center justify-between border-b border-border px-4'>
                      <h3 className='font-semibold truncate flex-1'>
                        {selectedEmail.subject || 'No subject'}
                      </h3>
                      <div className='flex gap-1'>
                        <Button
                          variant='ghost'
                          size='icon'
                          onClick={() => toggleFavorite(selectedEmail.id)}
                          className={favorites.includes(selectedEmail.id) ? 'text-yellow-500' : ''}
                        >
                          <Star className={cn('h-4 w-4', favorites.includes(selectedEmail.id) && 'fill-current')} />
                        </Button>
                        <Button
                          variant='ghost'
                          size='icon'
                          onClick={() => handleDeleteEmail(selectedEmail.id)}
                          title={currentView === 'trash' ? 'Delete permanently' : 'Move to trash'}
                        >
                          <Trash2 className='h-4 w-4' />
                        </Button>
                      </div>
                    </div>
                    
                    {/* Email Content */}
                    <ScrollArea className='flex-1 h-full'>
                      <div className='p-6'>
                        {/* Sender Info */}
                        <div className='mb-6 pb-4 border-b border-border'>
                          <div className='flex items-start justify-between'>
                            <div>
                              <div className='font-semibold text-lg'>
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
                        
                        {/* Email Body */}
                        <div className='prose prose-sm dark:prose-invert max-w-none mb-6'>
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
                          <div>
                            <h4 className='font-semibold mb-4 flex items-center gap-2'>
                              <Paperclip className='h-4 w-4' />
                              Attachments ({selectedEmail.attachments.length})
                            </h4>
                            <div className='space-y-2'>
                              {selectedEmail.attachments.map((attachment, index) => (
                                <div
                                  key={index}
                                  className='flex items-center justify-between p-3 rounded-lg border bg-muted/30'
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
        </div>
      </>
    </TooltipProvider>
  )
}