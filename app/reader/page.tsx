'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import * as pdfjsLib from 'pdfjs-dist'
import styles from './reader.module.css'

// Set up PDF.js worker
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`
}

interface TextItem {
  str: string
  transform: number[]
  fontName: string
  width: number
  height: number
  dir: string
}

interface PageContent {
  pageNumber: number
  items: TextItem[]
  viewport: any
}

interface Highlight {
  id: string
  text: string
  pageNumber: number
  timestamp: number
  paragraphIndex: number
  textStart: number
  textEnd: number
}

export default function ReaderPage() {
  const [pdfPages, setPdfPages] = useState<PageContent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string>('')
  const [darkMode, setDarkMode] = useState(false)
  const [highlights, setHighlights] = useState<Highlight[]>([])
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null)
  const [selectedText, setSelectedText] = useState<string>('')
  const [toolbarPosition, setToolbarPosition] = useState<{ x: number; y: number } | null>(null)
  const router = useRouter()

  // Initialize dark mode from localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true'
    setDarkMode(savedDarkMode)
  }, [])

  useEffect(() => {
    const loadPdf = async () => {
      try {
        const pdfData = sessionStorage.getItem('pdfData')
        const pdfFileName = sessionStorage.getItem('pdfFileName')

        if (!pdfData) {
          router.push('/')
          return
        }

        setFileName(pdfFileName || 'Document')

        // Convert base64 to Uint8Array
        const base64Data = pdfData.split(',')[1]
        const binaryString = atob(base64Data)
        const bytes = new Uint8Array(binaryString.length)
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i)
        }

        // Load PDF
        const loadingTask = pdfjsLib.getDocument({ data: bytes })
        const pdf = await loadingTask.promise

        // Extract text with formatting from all pages
        const pageContents: PageContent[] = []
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum)
          const viewport = page.getViewport({ scale: 1.0 })
          const textContent = await page.getTextContent()
          
          pageContents.push({
            pageNumber: pageNum,
            items: textContent.items as TextItem[],
            viewport: viewport,
          })
        }

        setPdfPages(pageContents)
        setIsLoading(false)
      } catch (err) {
        console.error('Error loading PDF:', err)
        setError('Failed to load PDF. Please try again.')
        setIsLoading(false)
      }
    }

    loadPdf()
  }, [router])

  const handleBack = () => {
    sessionStorage.removeItem('pdfData')
    sessionStorage.removeItem('pdfFileName')
    router.push('/')
  }

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    localStorage.setItem('darkMode', String(newDarkMode))
  }

  // Handle text selection
  useEffect(() => {
    let savedRange: Range | null = null

    const updateToolbarPosition = () => {
      if (!savedRange) return

      const paperSection = document.querySelector(`.${styles.paperSection}`) as HTMLElement
      if (!paperSection) return

      const rect = savedRange.getBoundingClientRect()
      const sectionRect = paperSection.getBoundingClientRect()
      const scrollTop = paperSection.scrollTop
      
      // Position toolbar centered above the selection
      const relativeX = rect.left - sectionRect.left + rect.width / 2
      const relativeY = rect.top - sectionRect.top + scrollTop
      
      setToolbarPosition({
        x: relativeX,
        y: Math.max(10, relativeY) // Ensure it doesn't go above the container
      })
    }

    const handleSelection = () => {
      const selection = window.getSelection()
      if (!selection || selection.rangeCount === 0) {
        setSelectedText('')
        setToolbarPosition(null)
        savedRange = null
        return
      }

      const text = selection.toString().trim()
      if (!text) {
        setSelectedText('')
        setToolbarPosition(null)
        savedRange = null
        return
      }

      // Check if selection is within paper section
      const range = selection.getRangeAt(0)
      const paperSection = document.querySelector(`.${styles.paperSection}`)
      if (!paperSection || !paperSection.contains(range.commonAncestorContainer)) {
        setSelectedText('')
        setToolbarPosition(null)
        savedRange = null
        return
      }

      setSelectedText(text)
      savedRange = range.cloneRange()
      updateToolbarPosition()
    }

    const handleScroll = () => {
      if (savedRange) {
        updateToolbarPosition()
      }
    }

    const handleClickOutside = (e: MouseEvent) => {
      const toolbar = document.querySelector(`.${styles.toolbar}`)
      if (toolbar && !toolbar.contains(e.target as Node)) {
        const selection = window.getSelection()
        if (selection && selection.toString().trim() === '') {
          setToolbarPosition(null)
          setSelectedText('')
          savedRange = null
        }
      }
    }

    const paperSection = document.querySelector(`.${styles.paperSection}`)
    document.addEventListener('selectionchange', handleSelection)
    document.addEventListener('mousedown', handleClickOutside)
    paperSection?.addEventListener('scroll', handleScroll)
    
    return () => {
      document.removeEventListener('selectionchange', handleSelection)
      document.removeEventListener('mousedown', handleClickOutside)
      paperSection?.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const handleAIExplanation = () => {
    alert('AI Explanation feature is not available yet.')
    window.getSelection()?.removeAllRanges()
    setToolbarPosition(null)
  }

  const handleAISummary = () => {
    alert('AI Summary feature is not available yet.')
    window.getSelection()?.removeAllRanges()
    setToolbarPosition(null)
  }

  const handleReferenceCheck = () => {
    alert('Reference Check feature is not available yet.')
    window.getSelection()?.removeAllRanges()
    setToolbarPosition(null)
  }

  const handleHighlight = () => {
    if (!selectedText) return

    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return

    const range = selection.getRangeAt(0)
    
    // Find which page and paragraph this text is in
    let pageNumber = 1
    let paragraphIndex = -1
    let textStart = -1
    let textEnd = -1
    
    const pageElements = document.querySelectorAll(`.${styles.page}`)
    pageElements.forEach((pageEl, idx) => {
      if (pageEl.contains(range.commonAncestorContainer)) {
        pageNumber = idx + 1
        
        // Find paragraph using data attributes
        let currentEl: Node | null = range.commonAncestorContainer
        while (currentEl && currentEl !== pageEl) {
          if (currentEl.nodeType === Node.ELEMENT_NODE) {
            const el = currentEl as Element
            const paraIndex = el.getAttribute('data-paragraph-index')
            if (paraIndex !== null) {
              paragraphIndex = parseInt(paraIndex, 10)
              
              // Get text position within paragraph
              // Normalize whitespace for better matching
              const normalizeText = (str: string) => str.toLowerCase().replace(/\s+/g, ' ').trim()
              const paraText = el.textContent || ''
              const normalizedParaText = normalizeText(paraText)
              const normalizedSelectedText = normalizeText(selectedText)
              
              // Find the position of selected text in paragraph
              const startIdx = normalizedParaText.indexOf(normalizedSelectedText)
              if (startIdx !== -1) {
                // Map back to original text positions (approximate)
                const originalStart = paraText.toLowerCase().indexOf(selectedText.toLowerCase())
                if (originalStart !== -1) {
                  textStart = originalStart
                  textEnd = originalStart + selectedText.length
                } else {
                  // Fallback: use normalized position
                  textStart = startIdx
                  textEnd = startIdx + selectedText.length
                }
              }
              break
            }
          }
          currentEl = currentEl.parentNode
        }
      }
    })

    if (paragraphIndex === -1) {
      // Fallback: try to find paragraph by text content using data attributes
      const allParagraphs = document.querySelectorAll(`[data-paragraph-index]`)
      allParagraphs.forEach((paraEl) => {
        const paraText = paraEl.textContent || ''
        if (paraText.includes(selectedText)) {
          const paraIndex = paraEl.getAttribute('data-paragraph-index')
          const pageNum = paraEl.getAttribute('data-page-number')
          if (paraIndex !== null && pageNum !== null) {
            paragraphIndex = parseInt(paraIndex, 10)
            pageNumber = parseInt(pageNum, 10)
            const startIdx = paraText.toLowerCase().indexOf(selectedText.toLowerCase())
            if (startIdx !== -1) {
              textStart = startIdx
              textEnd = startIdx + selectedText.length
            }
          }
        }
      })
    }

    const newHighlight: Highlight = {
      id: `highlight-${Date.now()}`,
      text: selectedText,
      pageNumber,
      timestamp: Date.now(),
      paragraphIndex,
      textStart,
      textEnd
    }

    setHighlights(prev => [...prev, newHighlight])
    setActiveHighlightId(newHighlight.id)

    // Clear selection
    selection.removeAllRanges()
    setToolbarPosition(null)
    setSelectedText('')
  }

  const handleHighlightClick = (highlightId: string) => {
    setActiveHighlightId(highlightId)
  }

  // Check if text is likely a page number (usually at bottom, small, just numbers)
  const isPageNumber = (items: TextItem[], viewport: any, pageNumber: number) => {
    if (items.length === 0) return false
    
    // Get the y position (in PDF coordinates, bottom is 0)
    const avgY = items.reduce((sum, item) => sum + item.transform[5], 0) / items.length
    
    // Page numbers are usually at the bottom (low y values in PDF coords)
    // Check if text is in bottom 10% of page
    const isAtBottom = avgY < viewport.height * 0.1
    
    // Combine text
    const text = items.map(item => item.str).join('').trim()
    
    // Check if it's just a number (possibly matching the page number)
    const isJustNumber = /^\d+$/.test(text)
    
    // Check if font size is small (page numbers are usually small)
    const avgFontSize = Math.abs(items[0]?.transform[0] || 0)
    const isSmallFont = avgFontSize < 12
    
    // It's likely a page number if it's at the bottom, is just a number, and has small font
    return isAtBottom && isJustNumber && isSmallFont
  }

  // Check if text is likely a page header (usually at top, contains paper title/author)
  const isPageHeader = (items: TextItem[], viewport: any) => {
    if (items.length === 0) return false
    
    // Get the y position (in PDF coordinates, bottom is 0, top is high)
    const avgY = items.reduce((sum, item) => sum + item.transform[5], 0) / items.length
    
    // Headers are usually at the top (high y values in PDF coords)
    // Check if text is in top 15% of page
    const isAtTop = avgY > viewport.height * 0.85
    
    // Check if font size is relatively small (headers are usually smaller than main text)
    const avgFontSize = Math.abs(items[0]?.transform[0] || 0)
    const isSmallToMediumFont = avgFontSize < 14
    
    // Headers are often short lines (paper title, author names)
    const text = items.map(item => item.str).join(' ').trim()
    const isShortLine = text.length < 150 && items.length < 10
    
    // It's likely a header if it's at the top, has small-medium font, and is a short line
    return isAtTop && isSmallToMediumFont && isShortLine
  }

  // Detect if page has a two-column layout and find the column boundary
  const detectColumns = (items: TextItem[], viewport: any) => {
    if (items.length === 0) return { isTwoColumn: false, columnCenter: 0 }

    const pageWidth = viewport.width
    const pageHeight = viewport.height

    // Get items with their right edge positions (x + width)
    const itemsWithBounds = items.map(item => ({
      item,
      leftX: item.transform[4],
      rightX: item.transform[4] + (item.width || 0),
      y: item.transform[5]
    }))

    // Focus on items in the middle portion of the page (avoid headers/footers)
    const middleItems = itemsWithBounds.filter(
      item => item.y > pageHeight * 0.15 && item.y < pageHeight * 0.85
    )

    if (middleItems.length < 20) {
      return { isTwoColumn: false, columnCenter: pageWidth / 2 }
    }

    // Create a histogram of x positions to find column clusters
    const bins = 50
    const binWidth = pageWidth / bins
    const histogram = new Array(bins).fill(0)

    middleItems.forEach(({ leftX, rightX }) => {
      const startBin = Math.floor(leftX / binWidth)
      const endBin = Math.floor(rightX / binWidth)
      for (let i = startBin; i <= endBin && i < bins; i++) {
        histogram[i]++
      }
    })

    // Find the largest gap in the middle region (between 30% and 70% of page width)
    const searchStart = Math.floor(bins * 0.3)
    const searchEnd = Math.floor(bins * 0.7)
    
    let maxGap = 0
    let gapStart = -1
    let gapEnd = -1

    for (let i = searchStart; i < searchEnd; i++) {
      if (histogram[i] === 0) {
        // Found a gap
        let gapLength = 1
        let j = i + 1
        while (j < searchEnd && histogram[j] === 0) {
          gapLength++
          j++
        }
        if (gapLength > maxGap) {
          maxGap = gapLength
          gapStart = i
          gapEnd = j - 1
        }
        i = j
      }
    }

    // If we found a significant gap (at least 3 bins, which is ~6% of page width)
    if (maxGap >= 3) {
      const columnBoundary = (gapStart + gapEnd) / 2 * binWidth
      
      // Verify we have items on both sides
      const leftItems = middleItems.filter(item => item.rightX < columnBoundary)
      const rightItems = middleItems.filter(item => item.leftX > columnBoundary)
      
      if (leftItems.length > 10 && rightItems.length > 10) {
        return { isTwoColumn: true, columnCenter: columnBoundary }
      }
    }

    // Alternative: Check if items naturally cluster into two groups
    const xPositions = middleItems.map(item => item.leftX).sort((a, b) => a - b)
    const midPoint = pageWidth / 2
    
    // Check distribution around midpoint
    const leftCount = xPositions.filter(x => x < midPoint - pageWidth * 0.1).length
    const rightCount = xPositions.filter(x => x > midPoint + pageWidth * 0.1).length
    const centerCount = xPositions.filter(x => 
      x >= midPoint - pageWidth * 0.1 && x <= midPoint + pageWidth * 0.1
    ).length

    // If there are many items on both sides and few in the center, it's two columns
    if (leftCount > 15 && rightCount > 15 && centerCount < leftCount * 0.3) {
      // Find the actual boundary by looking at where the density drops
      const leftMaxX = Math.max(...middleItems.filter(item => item.rightX < midPoint).map(item => item.rightX))
      const rightMinX = Math.min(...middleItems.filter(item => item.leftX > midPoint).map(item => item.leftX))
      const gap = rightMinX - leftMaxX
      
      if (gap > pageWidth * 0.05) {
        const columnBoundary = (leftMaxX + rightMinX) / 2
        return { isTwoColumn: true, columnCenter: columnBoundary }
      }
    }

    return { isTwoColumn: false, columnCenter: pageWidth / 2 }
  }

  // Process items in a single column (top to bottom)
  const processColumn = (items: TextItem[], viewport: any) => {
    if (items.length === 0) return []

    const pdfHeight = viewport.height

    // Sort items by y position (top to bottom)
    const sortedItems = [...items].sort((a, b) => {
      const yA = pdfHeight - a.transform[5]
      const yB = pdfHeight - b.transform[5]
      if (Math.abs(yA - yB) > 5) {
        return yA - yB // Top to bottom
      }
      return a.transform[4] - b.transform[4] // Then by x position
    })

    // Group items into lines (items with similar y positions)
    const lines: TextItem[][] = []
    let currentLine: TextItem[] = []
    let currentY = sortedItems[0] ? pdfHeight - sortedItems[0].transform[5] : 0

    sortedItems.forEach((item) => {
      const itemY = pdfHeight - item.transform[5]
      const yDiff = Math.abs(itemY - currentY)
      
      const threshold = Math.max(3, (item.height || 12) * 0.5)
      if (yDiff > threshold && currentLine.length > 0) {
        currentLine.sort((a, b) => a.transform[4] - b.transform[4])
        lines.push(currentLine)
        currentLine = [item]
        currentY = itemY
      } else {
        currentLine.push(item)
        currentY = itemY
      }
    })
    if (currentLine.length > 0) {
      currentLine.sort((a, b) => a.transform[4] - b.transform[4])
      lines.push(currentLine)
    }

    // Group lines into paragraphs
    const paragraphs: TextItem[][] = []
    let currentParagraph: TextItem[] = []
    let lastY = lines[0] ? pdfHeight - lines[0][0].transform[5] : 0

    lines.forEach((line) => {
      const lineY = pdfHeight - line[0].transform[5]
      const lineHeight = line[0]?.height ?? 12
      const spacing = lineY - lastY
      
      if (spacing > lineHeight * 1.5 && currentParagraph.length > 0) {
        paragraphs.push(currentParagraph)
        currentParagraph = line
      } else {
        currentParagraph.push(...line)
      }
      lastY = lineY
    })
    if (currentParagraph.length > 0) {
      paragraphs.push(currentParagraph)
    }

    return paragraphs
  }

  // Group text items into lines and paragraphs based on positioning
  const processTextItems = (items: TextItem[], viewport: any) => {
    if (items.length === 0) return []

    // Detect if page has two columns
    const { isTwoColumn, columnCenter } = detectColumns(items, viewport)

    if (isTwoColumn) {
      // Separate items into left and right columns
      // Use the right edge of items to determine column membership more accurately
      const leftColumnItems = items.filter(item => {
        const itemRightX = item.transform[4] + (item.width || 0)
        return itemRightX < columnCenter
      })
      
      const rightColumnItems = items.filter(item => {
        const itemLeftX = item.transform[4]
        return itemLeftX > columnCenter
      })

      // Process each column separately
      const leftParagraphs = processColumn(leftColumnItems, viewport)
      const rightParagraphs = processColumn(rightColumnItems, viewport)

      // Combine: left column first, then right column
      return [...leftParagraphs, ...rightParagraphs]
    } else {
      // Single column layout - process normally
      return processColumn(items, viewport)
    }
  }

  // Determine text style based on font and size
  const getTextStyle = (item: TextItem) => {
    const fontSize = Math.abs(item.transform[0])
    const fontName = item.fontName.toLowerCase()
    const isBold = fontName.includes('bold') || fontName.includes('black')
    const isItalic = fontName.includes('italic') || fontName.includes('oblique')
    
    // Determine if it's a heading based on font size
    const isHeading = fontSize > 12
    const isTitle = fontSize > 14

    return {
      fontSize: `${fontSize}px`,
      fontWeight: isBold ? 'bold' : 'normal',
      fontStyle: isItalic ? 'italic' : 'normal',
      isHeading,
      isTitle,
    }
  }

  // Check if text should be centered (items near the middle of the page)
  const isCentered = (items: TextItem[], viewport: any) => {
    if (items.length === 0) return false
    
    // Get the bounding box of all items
    let minX = Infinity
    let maxX = -Infinity
    
    items.forEach(item => {
      const x = item.transform[4]
      const width = item.width || 0
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x + width)
    })
    
    const textWidth = maxX - minX
    const textCenter = minX + textWidth / 2
    const pageCenter = viewport.width / 2
    
    // Consider centered if text center is within 15% of page center
    // and text doesn't span more than 70% of page width
    const isNearCenter = Math.abs(textCenter - pageCenter) < viewport.width * 0.15
    const isNotTooWide = textWidth < viewport.width * 0.7
    
    return isNearCenter && isNotTooWide
  }

  const renderPage = (pageContent: PageContent) => {
    const paragraphs = processTextItems(pageContent.items, pageContent.viewport)
    
    // Get highlights for this page
    const pageHighlights = highlights.filter(h => h.pageNumber === pageContent.pageNumber)
    
    return (
      <div key={pageContent.pageNumber} className={styles.page}>
        <div className={styles.pageHeader}>
          Page {pageContent.pageNumber}
        </div>
        <div className={styles.pageContent}>
          {paragraphs.map((paragraph, pIdx) => {
            const firstItem = paragraph[0]
            if (!firstItem) return null

            // Filter out page numbers
            if (isPageNumber(paragraph, pageContent.viewport, pageContent.pageNumber)) {
              return null
            }

            // Filter out page headers (paper title, authors at top of page)
            if (isPageHeader(paragraph, pageContent.viewport)) {
              return null
            }

            const style = getTextStyle(firstItem)
            const centered = isCentered(paragraph, pageContent.viewport)
            
            // Combine text from all items in the paragraph
            const text = paragraph.map(item => item.str).join(' ').trim()
            
            if (!text) return null

            // Determine element type
            let Element: 'h1' | 'h2' | 'h3' | 'p' = 'p'
            if (style.isTitle) Element = 'h1'
            else if (style.isHeading) Element = 'h2'

            const className = [
              styles.textBlock,
              centered && styles.centered,
              style.isTitle && styles.title,
              style.isHeading && styles.heading,
            ].filter(Boolean).join(' ')

            // Only apply custom font size for titles and headings
            // Regular paragraphs use CSS default size
            const inlineStyle: React.CSSProperties = {
              fontWeight: style.fontWeight,
              fontStyle: style.fontStyle,
            }
            
            // Only add fontSize for titles and headings, not regular paragraphs
            if (style.isTitle || style.isHeading) {
              inlineStyle.fontSize = style.fontSize
            }

            // Find highlights in this paragraph - try both exact match and text content match
            const paragraphHighlights = pageHighlights
              .map(h => {
                // First try exact paragraph index match
                if (h.pageNumber === pageContent.pageNumber && h.paragraphIndex === pIdx) {
                  if (h.textStart >= 0 && h.textEnd > h.textStart) {
                    return h
                  }
                }
                // Fallback: try to match by text content (normalize whitespace)
                if (h.pageNumber === pageContent.pageNumber) {
                  const normalizeText = (str: string) => str.toLowerCase().replace(/\s+/g, ' ').trim()
                  const highlightTextNormalized = normalizeText(h.text)
                  const paraTextNormalized = normalizeText(text)
                  
                  if (paraTextNormalized.includes(highlightTextNormalized)) {
                    // Find position in original text
                    const highlightTextLower = h.text.toLowerCase()
                    const paraTextLower = text.toLowerCase()
                    const startIdx = paraTextLower.indexOf(highlightTextLower)
                    if (startIdx !== -1) {
                      return {
                        ...h,
                        textStart: startIdx,
                        textEnd: startIdx + h.text.length,
                        paragraphIndex: pIdx
                      }
                    }
                  }
                }
                return null
              })
              .filter((h): h is Highlight => h !== null)
              .sort((a, b) => a.textStart - b.textStart)

            // Render text with highlights
            const renderTextWithHighlights = () => {
              if (paragraphHighlights.length === 0) {
                return text
              }

              const parts: (string | { text: string; highlightId: string })[] = []
              let lastIndex = 0

              paragraphHighlights.forEach(highlight => {
                // Ensure indices are within bounds
                const safeStart = Math.max(0, Math.min(highlight.textStart, text.length))
                const safeEnd = Math.max(safeStart, Math.min(highlight.textEnd, text.length))
                
                // Add text before highlight
                if (safeStart > lastIndex) {
                  parts.push(text.substring(lastIndex, safeStart))
                }
                
                // Add highlighted text
                if (safeEnd > safeStart) {
                  parts.push({
                    text: text.substring(safeStart, safeEnd),
                    highlightId: highlight.id
                  })
                }
                
                lastIndex = safeEnd
              })

              // Add remaining text
              if (lastIndex < text.length) {
                parts.push(text.substring(lastIndex))
              }

              return parts.map((part, idx) => {
                if (typeof part === 'string') {
                  return <span key={idx}>{part}</span>
                } else {
                  return (
                    <span
                      key={idx}
                      className={`${styles.highlightedText} ${activeHighlightId === part.highlightId ? styles.activeHighlight : ''}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleHighlightClick(part.highlightId)
                      }}
                      title="Click to view in sidebar"
                    >
                      {part.text}
                    </span>
                  )
                }
              })
            }

            return (
              <Element
                key={pIdx}
                className={className}
                style={inlineStyle}
                data-paragraph-index={pIdx}
                data-page-number={pageContent.pageNumber}
              >
                {renderTextWithHighlights()}
              </Element>
            )
          })}
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className={`${styles.loadingContainer} ${darkMode ? styles.darkMode : ''}`}>
        <div className={styles.loader}>Loading PDF...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`${styles.errorContainer} ${darkMode ? styles.darkMode : ''}`}>
        <p className={styles.errorMessage}>{error}</p>
        <button onClick={handleBack} className={styles.backButton}>
          Go Back
        </button>
      </div>
    )
  }

  return (
    <div className={`${styles.container} ${darkMode ? styles.darkMode : ''}`}>
      <div className={styles.header}>
        <button onClick={handleBack} className={styles.backButton}>
          ← Back
        </button>
        <h1 className={styles.title}>{fileName}</h1>
        <button 
          onClick={toggleDarkMode} 
          className={styles.darkModeButton}
          aria-label="Toggle dark mode"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      <div className={styles.content}>
        <div className={styles.paperSection}>
          <div className={styles.paperContent}>
            {pdfPages.map(renderPage)}
          </div>
          
          {/* Selection Toolbar */}
          {toolbarPosition && selectedText && (
            <div 
              className={styles.toolbar}
              style={{
                left: `${toolbarPosition.x}px`,
                top: `${toolbarPosition.y}px`,
              }}
            >
              <button 
                onClick={handleAIExplanation}
                className={styles.toolbarButton}
                title="AI Explanation"
              >
                💡 Explain
              </button>
              <button 
                onClick={handleAISummary}
                className={styles.toolbarButton}
                title="AI Summary"
              >
                📝 Summary
              </button>
              <button 
                onClick={handleReferenceCheck}
                className={styles.toolbarButton}
                title="Reference Check"
              >
                🔍 Check
              </button>
              <button 
                onClick={handleHighlight}
                className={`${styles.toolbarButton} ${styles.highlightButton}`}
                title="Highlight"
              >
                ✨ Highlight
              </button>
            </div>
          )}
        </div>

        <div className={styles.aiSection}>
          <div className={styles.aiPanel}>
            <h2 className={styles.aiTitle}>AI Assistant</h2>
            
            {activeHighlightId ? (
              <div className={styles.highlightDisplay}>
                {highlights
                  .filter(h => h.id === activeHighlightId)
                  .map(highlight => (
                    <div key={highlight.id} className={styles.highlightCard}>
                      <div className={styles.highlightHeader}>
                        <span className={styles.highlightPage}>Page {highlight.pageNumber}</span>
                        <button
                          onClick={() => setActiveHighlightId(null)}
                          className={styles.closeButton}
                        >
                          ×
                        </button>
                      </div>
                      <p className={styles.highlightText}>{highlight.text}</p>
                    </div>
                  ))}
              </div>
            ) : highlights.length > 0 ? (
              <div className={styles.highlightsList}>
                <p className={styles.highlightsTitle}>Your Highlights ({highlights.length})</p>
                {highlights.map(highlight => (
                  <div
                    key={highlight.id}
                    className={styles.highlightItem}
                    onClick={() => setActiveHighlightId(highlight.id)}
                  >
                    <span className={styles.highlightItemPage}>Page {highlight.pageNumber}</span>
                    <p className={styles.highlightItemText}>
                      {highlight.text.length > 100 
                        ? highlight.text.substring(0, 100) + '...' 
                        : highlight.text}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.aiPlaceholder}>
                Select text to highlight or use AI features
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

