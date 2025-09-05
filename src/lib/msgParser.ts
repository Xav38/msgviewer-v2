import MsgReader from '@kenjiuno/msgreader'

export interface EmailAttachment {
  fileName: string
  content: Uint8Array
  contentType?: string
  size: number
}

export interface ParsedEmail {
  id: string
  messageId?: string
  subject?: string
  senderEmail?: string
  senderName?: string
  recipients?: string[]
  date: string | Date
  bodyText?: string
  bodyHTML?: string
  attachments?: EmailAttachment[]
}

export async function parseMsgFile(file: File): Promise<ParsedEmail> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer
        const msgReader = new MsgReader(buffer)
        const fileData = msgReader.getFileData()
        
        const attachments: EmailAttachment[] = []
        
        if (fileData.attachments) {
          for (const attachment of fileData.attachments) {
            if (attachment.fileData) {
              attachments.push({
                fileName: attachment.fileName || 'unnamed',
                content: attachment.fileData,
                contentType: attachment.mimeType,
                size: attachment.fileData.length
              })
            }
          }
        }
        
        const parseDate = (dateValue: any): string => {
          if (!dateValue) return new Date().toISOString()
          if (dateValue instanceof Date) return dateValue.toISOString()
          const parsed = new Date(dateValue)
          return isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString()
        }

        const recipients = []
        if (fileData.recipients) {
          recipients.push(...fileData.recipients.map(r => r.email || r.name).filter(Boolean))
        }
        if (fileData.carbonCopy) {
          recipients.push(...fileData.carbonCopy.map(r => r.email || r.name).filter(Boolean))
        }
        if (fileData.blindCarbonCopy) {
          recipients.push(...fileData.blindCarbonCopy.map(r => r.email || r.name).filter(Boolean))
        }

        const uniqueId = fileData.messageId || `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        
        resolve({
          id: uniqueId,
          messageId: fileData.messageId || `msg-${Date.now()}`,
          subject: fileData.subject || 'No subject',
          senderEmail: fileData.senderEmail || 'unknown@example.com',
          senderName: fileData.senderName || fileData.senderEmail || 'Unknown sender',
          recipients: recipients.length > 0 ? recipients : ['recipient@example.com'],
          date: parseDate(fileData.messageDeliveryTime || fileData.clientSubmitTime),
          bodyText: fileData.body || 'No content available',
          bodyHTML: fileData.bodyHTML,
          attachments
        })
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}