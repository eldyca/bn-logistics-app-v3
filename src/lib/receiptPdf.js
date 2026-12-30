// BN LOGISTICS & CARGO INC
// SHARED RECEIPT RENDERER — US LETTER
// File: src/lib/receiptPdf.js

const PAGE_WIDTH = 215.9
const PAGE_HEIGHT = 279.4
const PAGE_MARGIN = 6

const RECEIPT_RENDER_CSS = `
  #receipt-pdf-v7 {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    z-index: -2147483647 !important;
    pointer-events: none !important;
    display: block !important;
    width: 770px !important;
    min-width: 770px !important;
    max-width: 770px !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 2px !important;
    background: #fff !important;
    color: #000 !important;
    font: 13px/1.15 "Times New Roman", serif !important;
    box-sizing: border-box !important;
    overflow: visible !important;
    transform: none !important;
    box-shadow: none !important;
    opacity: 1 !important;
    visibility: visible !important;
    -webkit-text-size-adjust: none !important;
    text-size-adjust: none !important;
  }

  #receipt-pdf-v7 * {
    box-sizing: border-box !important;
    font-family: inherit !important;
    color: #000 !important;
    white-space: normal !important;
    overflow-wrap: anywhere !important;
    word-break: normal !important;
    -webkit-text-size-adjust: none !important;
    text-size-adjust: none !important;
  }

  #receipt-pdf-v7 b,
  #receipt-pdf-v7 strong,
  #receipt-pdf-v7 span {
    font-size: inherit !important;
    line-height: inherit !important;
  }

  #receipt-pdf-v7 b,
  #receipt-pdf-v7 strong {
    font-weight: bold !important;
  }

  #receipt-pdf-v7 small {
    font-size: 10px !important;
  }

  #receipt-pdf-v7 table {
    display: table !important;
    width: 100% !important;
    max-width: 100% !important;
    border-collapse: collapse !important;
    border-spacing: 0 !important;
    table-layout: fixed !important;
    margin: 3px 0 !important;
    font-size: 13px !important;
    line-height: 1.15 !important;
    height: auto !important;
    min-height: 0 !important;
  }

  #receipt-pdf-v7 tr {
    display: table-row !important;
  }

  #receipt-pdf-v7 th,
  #receipt-pdf-v7 td {
    display: table-cell !important;
    font-size: 13px !important;
    line-height: 1.15 !important;
    padding: 3px 5px !important;
    vertical-align: middle !important;
  }

  #receipt-pdf-v7 tr,
  #receipt-pdf-v7 th,
  #receipt-pdf-v7 td {
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
  }

  #receipt-pdf-v7 th {
    font-weight: bold !important;
    text-align: center !important;
    background: #fff !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-grid,
  #receipt-pdf-v7 .pdf-rcpt-grid td,
  #receipt-pdf-v7 .pdf-rcpt-grid th {
    border: 1px solid #000 !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-grid td {
    width: 50% !important;
    vertical-align: top !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-bigttl {
    font-size: 22px !important;
    font-weight: bold !important;
    text-align: center !important;
    margin: 3px 0 5px !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-metarow td,
  #receipt-pdf-v7 .pdf-rcpt-copymeta td {
    font-size: 11px !important;
    padding: 3px !important;
    border: none !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-line {
    display: block !important;
    font-size: 12px !important;
    line-height: 1.2 !important;
    height: auto !important;
    margin: 1px 0 !important;
  }

  #receipt-pdf-v7 .pdf-lk {
    display: inline !important;
    font-style: italic !important;
  }

  #receipt-pdf-v7 .pdf-lv {
    display: inline !important;
    font-weight: bold !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-legal {
    border-top: 1px solid #000 !important;
    margin: 4px 0 !important;
    padding-top: 4px !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-legal-sec,
  #receipt-pdf-v7 .pdf-rcpt-legal-ttl {
    margin: 3px 0 !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-legal-ttl {
    font-size: 11px !important;
    font-weight: bold !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-legal-en,
  #receipt-pdf-v7 .pdf-rcpt-legal-vi {
    font-size: 10px !important;
    line-height: 1.15 !important;
    margin: 2px 0 !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-legal-vi {
    font-style: italic !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-copydiv {
    display: block !important;
    height: 0 !important;
    min-height: 0 !important;
    margin: 5px 0 !important;
    padding: 0 !important;
    border: 0 !important;
    border-top: 1px solid #000 !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-copydiv::before,
  #receipt-pdf-v7 .pdf-rcpt-copydiv::after {
    content: none !important;
  }

  #receipt-pdf-v7 .pdf-crc {
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    height: auto !important;
    min-height: 0 !important;
    font-size: 13px !important;
    line-height: 1.15 !important;
  }

  #receipt-pdf-v7 .pdf-crc-head {
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
    align-items: start !important;
    gap: 12px !important;
    margin: 0 0 8px !important;
    padding: 0 !important;
  }

  #receipt-pdf-v7 .pdf-crc-co,
  #receipt-pdf-v7 .pdf-crc-head-right {
    width: auto !important;
    max-width: 100% !important;
    min-width: 0 !important;
  }

  #receipt-pdf-v7 .pdf-crc-co-name {
    font-size: 20px !important;
    font-weight: bold !important;
    line-height: 1.1 !important;
    margin: 0 0 4px !important;
  }

  #receipt-pdf-v7 .pdf-crc-co-addr {
    font-size: 11px !important;
    line-height: 1.2 !important;
  }

  #receipt-pdf-v7 .pdf-crc-head-right {
    text-align: right !important;
  }

  #receipt-pdf-v7 .pdf-crc-barcode {
    display: block !important;
    width: 100% !important;
    max-width: 290px !important;
    height: auto !important;
    margin-left: auto !important;
  }

  #receipt-pdf-v7 .pdf-crc-code {
    font-size: 15px !important;
    font-weight: bold !important;
    line-height: 1.15 !important;
    margin-top: 3px !important;
  }

  #receipt-pdf-v7 .pdf-crc-date,
  #receipt-pdf-v7 .pdf-crc-emp {
    font-size: 11px !important;
    line-height: 1.15 !important;
  }

  #receipt-pdf-v7 .pdf-crc-rows {
    width: 100% !important;
    padding: 4px !important;
    margin: 0 !important;
    height: auto !important;
    min-height: 0 !important;
    border: 0.75px solid #555 !important;
  }

  #receipt-pdf-v7 .pdf-crc-rows table,
  #receipt-pdf-v7 .pdf-crc-rows td,
  #receipt-pdf-v7 .pdf-crc-rows th {
    border: 0.5px solid #666 !important;
  }

  #receipt-pdf-v7 .pdf-crc-fee-table td:first-child,
  #receipt-pdf-v7 .pdf-crc-fee-grand td {
    font-weight: bold !important;
  }

  #receipt-pdf-v7 .pdf-crc-fee-grand td {
    border-top: 0.75px solid #555 !important;
  }

  #receipt-pdf-v7 .pdf-crc-inline-total td {
    font-size: 15px !important;
    font-weight: bold !important;
    padding-top: 4px !important;
    padding-bottom: 4px !important;
  }

  #receipt-pdf-v7 .pdf-r,
  #receipt-pdf-v7 .pdf-crc-fee-table td:last-child,
  #receipt-pdf-v7 .pdf-crc-grand-table td:last-child {
    text-align: right !important;
  }

  #receipt-pdf-v7 .pdf-c {
    text-align: center !important;
  }

  #receipt-pdf-v7 .pdf-crc-rows .pdf-crc-grand-table,
  #receipt-pdf-v7 .pdf-crc-rows .pdf-crc-grand-table td {
    border: 0.75px solid #555 !important;
  }

  #receipt-pdf-v7 .pdf-crc-grand-table {
    margin-top: 5px !important;
  }

  #receipt-pdf-v7 .pdf-crc-grand-table td {
    font-size: 17px !important;
    font-weight: bold !important;
    line-height: 1.15 !important;
    padding: 6px !important;
  }

  #receipt-pdf-v7 .pdf-crc-total {
    font-size: 17px !important;
    font-weight: bold !important;
    margin: 4px 0 !important;
  }

  #receipt-pdf-v7 .pdf-crc-row {
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
    gap: 5px !important;
    margin: 2px 0 !important;
    font-size: 13px !important;
  }

  #receipt-pdf-v7 .pdf-crc-full,
  #receipt-pdf-v7 .pdf-crc-msg {
    font-size: 13px !important;
    margin: 3px 0 !important;
  }

  #receipt-pdf-v7 .pdf-crc-rows .pdf-rcpt-signs,
  #receipt-pdf-v7 .pdf-rcpt-signs,
  #receipt-pdf-v7 .pdf-crc-signs {
    width: 100% !important;
    margin: 7px 0 3px !important;
    padding: 0 !important;
    height: auto !important;
    min-height: 0 !important;
    border: none !important;
  }

  #receipt-pdf-v7 .pdf-crc-rows .pdf-rcpt-signs td,
  #receipt-pdf-v7 .pdf-rcpt-signs td {
    width: 50% !important;
    font-size: 12px !important;
    line-height: 1.15 !important;
    padding: 2px 12px !important;
    border: none !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-sigline {
    width: 100% !important;
    height: 1px !important;
    min-height: 0 !important;
    margin: 35px 0 4px !important;
    padding: 0 !important;
    border: none !important;
    border-top: 1px solid #000 !important;
  }

  #receipt-pdf-v7 .pdf-crc .pdf-crc-signs td {
    text-align: left !important;
    border: none !important;
  }

  #receipt-pdf-v7 .pdf-crc-note {
    font-size: 12px !important;
    font-weight: bold !important;
    text-align: center !important;
    line-height: 1.15 !important;
    margin: 6px 0 3px !important;
  }

  #receipt-pdf-v7 .pdf-crc-note-sub {
    font-size: 11px !important;
    font-style: italic !important;
    text-align: center !important;
    line-height: 1.15 !important;
    margin: 3px 0 !important;
  }

  #receipt-pdf-v7 .pdf-crc-policy-ttl {
    font-size: 14px !important;
    font-weight: bold !important;
    text-align: center !important;
    margin: 5px 0 3px !important;
  }

  #receipt-pdf-v7 .pdf-crc-policy,
  #receipt-pdf-v7 .pdf-crc-bullet {
    font-size: 11.5px !important;
    line-height: 1.15 !important;
  }

  #receipt-pdf-v7 .pdf-crc-policy {
    text-align: justify !important;
    margin: 3px 0 !important;
    padding: 0 !important;
  }

  #receipt-pdf-v7 .pdf-crc-bullet {
    margin: 1px 0 !important;
    padding-left: 10px !important;
  }

  #receipt-pdf-v7 .pdf-crc-cert {
    font-size: 11px !important;
    font-weight: bold !important;
    text-align: center !important;
    line-height: 1.15 !important;
    margin: 6px 0 0 !important;
  }

  #receipt-pdf-v7.pdf-compact th,
  #receipt-pdf-v7.pdf-compact td {
    padding: 2px 5px !important;
  }

  #receipt-pdf-v7.pdf-compact .pdf-crc-policy,
  #receipt-pdf-v7.pdf-compact .pdf-crc-bullet {
    font-size: 10.5px !important;
    line-height: 1.12 !important;
  }

  #receipt-pdf-v7.pdf-compact .pdf-rcpt-sigline {
    margin-top: 28px !important;
  }

  #receipt-pdf-v7 .pdf-no-print,
  #receipt-pdf-v7 .pdf-receipt-actions {
    display: none !important;
  }
`

const MONEY_RECEIPT_CSS = `
  #receipt-pdf-v7 .pdf-rcpt-bigttl {
    font-size: 25px !important;
    margin: 0 0 4px !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-grid th {
    font-size: 14px !important;
    line-height: 1.1 !important;
    padding: 3px 5px !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-grid td {
    padding: 3px 5px !important;
  }

  #receipt-pdf-v7.pdf-compact .pdf-rcpt-grid th,
  #receipt-pdf-v7.pdf-compact .pdf-rcpt-grid td {
    padding: 2px 5px !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-line {
    font-size: 13.5px !important;
    line-height: 1.12 !important;
    margin: 0 !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-line .pdf-lv {
    font-weight: 700 !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-metarow td,
  #receipt-pdf-v7 .pdf-rcpt-copymeta td {
    font-size: 11px !important;
    line-height: 1.1 !important;
    padding: 2px 3px !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-signs {
    margin: 3px 0 2px !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-sigline,
  #receipt-pdf-v7.pdf-compact .pdf-rcpt-sigline {
    margin: 20px 0 3px !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-legal {
    margin: 3px 0 !important;
    padding-top: 3px !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-legal-sec {
    margin: 2px 0 !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-legal-ttl {
    margin: 2px 0 1px !important;
  }

  #receipt-pdf-v7 .pdf-rcpt-legal-en,
  #receipt-pdf-v7 .pdf-rcpt-legal-vi {
    margin: 0 0 1px !important;
  }
`

function getReceiptSheet() {
  const sheet = document.getElementById('receipt-sheet')
  if (!sheet) throw new Error('Không tìm thấy biên nhận.')
  return sheet
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve))
}

function prepareClone(original) {
  const sheet = original.cloneNode(true)
  sheet.id = 'receipt-pdf-v7'
  sheet.setAttribute('aria-hidden', 'true')

  sheet.querySelectorAll('.rcpt-copydiv').forEach((divider) => {
    divider.textContent = ''
  })

  sheet.querySelectorAll('.crc .rcpt-decl, .crc .rcpt-sigline').forEach((el) => {
    el.remove()
  })

  for (const node of [sheet, ...sheet.querySelectorAll('*')]) {
    const className = node.getAttribute('class')

    if (className) {
      const classes = className.trim().split(/\s+/).filter(Boolean)
      node.setAttribute('class', classes.map((name) => `pdf-${name}`).join(' '))
    }

    // Giữ SVG barcode và phần khai báo kích thước cột.
    if (node.namespaceURI === 'http://www.w3.org/2000/svg') continue

    if (node.tagName !== 'COL') node.removeAttribute('style')
    if (node !== sheet) node.removeAttribute('id')
  }

  sheet.querySelectorAll('svg').forEach((svg) => {
    const width = Number.parseFloat(svg.getAttribute('width'))
    const height = Number.parseFloat(svg.getAttribute('height'))

    if (!svg.hasAttribute('viewBox') && width > 0 && height > 0) {
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
    }

    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  })

  return sheet
}

function expandReceiptText(root, getHeight, targetHeight) {
  if (getHeight() >= targetHeight) return

  const nodes = [root, ...root.querySelectorAll('*')]
  const excludedTags = new Set(['COL', 'COLGROUP', 'STYLE', 'SCRIPT'])

  const metrics = nodes
    .filter((el) =>
      el.namespaceURI === 'http://www.w3.org/1999/xhtml' &&
      !excludedTags.has(el.tagName)
    )
    .map((el) => {
      const computed = window.getComputedStyle(el)

      return {
        el,
        fontSize: Number.parseFloat(computed.fontSize),
        lineHeight: Number.parseFloat(computed.lineHeight),
        isCell: el.tagName === 'TD' || el.tagName === 'TH',
        paddingTop: Number.parseFloat(computed.paddingTop) || 0,
        paddingBottom: Number.parseFloat(computed.paddingBottom) || 0,
      }
    })

  function applyScale(scale) {
    for (const item of metrics) {
      const { el, fontSize, lineHeight, isCell, paddingTop, paddingBottom } = item

      if (Number.isFinite(fontSize)) {
        el.style.setProperty('font-size', `${fontSize * scale}px`, 'important')
      }

      if (Number.isFinite(lineHeight)) {
        el.style.setProperty('line-height', `${lineHeight * scale}px`, 'important')
      }

      if (isCell) {
        el.style.setProperty('padding-top', `${paddingTop * scale}px`, 'important')
        el.style.setProperty('padding-bottom', `${paddingBottom * scale}px`, 'important')
      }
    }
  }

  let low = 1
  let high = 1.5

  for (let attempt = 0; attempt < 15; attempt += 1) {
    const middle = (low + high) / 2
    applyScale(middle)

    if (getHeight() <= targetHeight) {
      low = middle
    } else {
      high = middle
    }
  }

  applyScale(low)
}

async function renderReceiptImage() {
  const original = getReceiptSheet()
  const maxWidth = PAGE_WIDTH - PAGE_MARGIN * 2
  const maxHeight = PAGE_HEIGHT - PAGE_MARGIN * 2
  const { default: html2canvas } = await import('html2canvas')

  const sheet = prepareClone(original)
  const cargoRoot = sheet.querySelector('.pdf-crc')
  const style = document.createElement('style')

  style.textContent = cargoRoot
    ? RECEIPT_RENDER_CSS
    : RECEIPT_RENDER_CSS + MONEY_RECEIPT_CSS

  try {
    document.head.appendChild(style)
    document.body.appendChild(sheet)

    if (document.fonts?.ready) await document.fonts.ready

    let captureWidth = 770

    function setWidth(width) {
      for (const property of ['width', 'min-width', 'max-width']) {
        sheet.style.setProperty(property, `${width}px`, 'important')
      }
    }

    function getHeight() {
      return Math.max(sheet.scrollHeight, sheet.getBoundingClientRect().height)
    }

    function availableHeight() {
      return captureWidth * maxHeight / maxWidth
    }

    setWidth(captureWidth)
    await nextFrame()

    if (getHeight() > availableHeight()) {
      sheet.classList.add('pdf-compact')
      await nextFrame()
    }

    while (captureWidth < 1050 && getHeight() > availableHeight()) {
      captureWidth = Math.min(captureWidth + 32, 1050)
      setWidth(captureWidth)
      await nextFrame()
    }

    expandReceiptText(
      cargoRoot ?? sheet,
      getHeight,
      availableHeight() - (cargoRoot ? 4 : 16),
    )

    await nextFrame()

    const captureHeight = Math.ceil(getHeight())
    const canvas = await html2canvas(sheet, {
      // Giới hạn số điểm ảnh khi biên nhận chuyển tiền rất dài.
      scale: cargoRoot
        ? 2
        : Math.min(3, Math.sqrt(10_000_000 / (captureWidth * captureHeight))),
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: 1200,
      windowHeight: Math.max(1200, captureHeight + 20),
      scrollX: 0,
      scrollY: 0,
      onclone(clonedDoc) {
        for (const element of [clonedDoc.documentElement, clonedDoc.body]) {
          element.style.setProperty('-webkit-text-size-adjust', 'none', 'important')
          element.style.setProperty('text-size-adjust', 'none', 'important')
        }
      },
    })

    if (!canvas.width || !canvas.height) {
      throw new Error('Không thể tạo biên nhận.')
    }

    const ratio = Math.min(maxWidth / canvas.width, maxHeight / canvas.height)
    const finalW = canvas.width * ratio
    const finalH = canvas.height * ratio

    return {
      canvas,
      finalW,
      finalH,
      x: (PAGE_WIDTH - finalW) / 2,
      y: PAGE_MARGIN,
      printDpi: cargoRoot ? 200 : 300,
    }
  } finally {
    sheet.remove()
    style.remove()
  }
}

export async function downloadReceiptPdf({ order } = {}) {
  try {
    const [{ jsPDF }, result] = await Promise.all([
      import('jspdf'),
      renderReceiptImage(),
    ])

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'letter',
      compress: true,
    })

    doc.addImage(
      result.canvas.toDataURL('image/jpeg', 0.98),
      'JPEG',
      result.x,
      result.y,
      result.finalW,
      result.finalH,
    )

    doc.save(`receipt-letter-v8.4-${order?.code || 'order'}.pdf`)
  } catch (error) {
    console.error('Receipt PDF Error:', error)
    alert(`Lỗi xuất PDF: ${error.message || String(error)}`)
  }
}

function createLetterPage(result) {
  const pixelsPerMm = result.printDpi / 25.4
  const page = document.createElement('canvas')
  page.width = Math.round(PAGE_WIDTH * pixelsPerMm)
  page.height = Math.round(PAGE_HEIGHT * pixelsPerMm)

  const context = page.getContext('2d')
  if (!context) throw new Error('Không thể tạo trang in.')

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, page.width, page.height)
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'

  context.drawImage(
    result.canvas,
    result.x * pixelsPerMm,
    result.y * pixelsPerMm,
    result.finalW * pixelsPerMm,
    result.finalH * pixelsPerMm,
  )

  return page.toDataURL('image/png')
}

const PRINT_PAGE_HTML = `
  <!doctype html>
  <html lang="vi">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>BN Logistics Receipt</title>
      <style>
        * {
          box-sizing: border-box;
        }

        html, body {
          margin: 0;
          padding: 0;
          background: #e7e7e7;
          font-family: Arial, sans-serif;
        }

        .toolbar {
          position: sticky;
          top: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 12px;
          background: #fff;
          box-shadow: 0 1px 6px #0002;
          z-index: 10;
        }

        button {
          border: 0;
          border-radius: 8px;
          padding: 12px 20px;
          font-size: 15px;
          cursor: pointer;
        }

        #print-button {
          color: #fff;
          background: #111827;
          font-weight: bold;
        }

        #print-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        #close-button {
          background: #eee;
          color: #111;
        }

        #status {
          padding: 24px;
          text-align: center;
          font-size: 14px;
        }

        #letter {
          width: 100%;
          max-width: 816px;
          margin: 12px auto;
          background: #fff;
        }

        #receipt-image {
          display: block;
          width: 100%;
          height: auto;
          margin: 0;
          padding: 0;
          border: 0;
        }

        #receipt-image:not([src]) {
          display: none;
        }

        @media print {
          @page {
            size: letter portrait;
            margin: 0;
          }

          html, body {
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            overflow: visible !important;
          }

          .toolbar, #status {
            display: none !important;
          }

          #letter {
            width: 100% !important;
            max-width: 8.5in !important;
            height: auto !important;
            min-height: 0 !important;
            margin: 0 auto !important;
            padding: 0 !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          #receipt-image {
            width: 100% !important;
            max-width: 8.5in !important;
            height: auto !important;
            max-height: 10.98in !important;
            object-fit: contain !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      </style>
    </head>
    <body>
      <div class="toolbar">
        <button id="print-button" type="button" disabled>In biên nhận</button>
        <button id="close-button" type="button">Đóng</button>
      </div>
      <div id="status" role="status">Đang hiển thị biên nhận...</div>
      <main id="letter">
        <img id="receipt-image" alt="BN Logistics Receipt">
      </main>
    </body>
  </html>
`

function showPrintReadyDialog(pageImage, orderCode) {
  document.getElementById('bn-receipt-print-ready')?.remove()

  const dialog = document.createElement('dialog')
  dialog.id = 'bn-receipt-print-ready'
  dialog.setAttribute('aria-labelledby', 'bn-receipt-print-title')
  dialog.style.cssText = `
    width: min(360px, calc(100% - 32px));
    box-sizing: border-box;
    padding: 20px;
    border: 1px solid #d1d5db;
    border-radius: 12px;
    background: #fff;
    color: #111827;
    font: 16px/1.4 Arial, sans-serif;
  `

  const title = document.createElement('h2')
  title.id = 'bn-receipt-print-title'
  title.textContent = 'Biên nhận đã sẵn sàng'
  title.style.cssText = 'font-size: 18px; margin: 0 0 12px;'

  const message = document.createElement('p')
  message.textContent = 'Bấm Mở bản in, sau đó bấm In biên nhận.'
  message.style.margin = '0 0 16px'

  const actions = document.createElement('div')
  actions.style.cssText = 'display: flex; flex-wrap: wrap; gap: 8px;'

  const openButton = document.createElement('button')
  openButton.type = 'button'
  openButton.textContent = 'Mở bản in'
  openButton.style.cssText = `
    padding: 10px 14px;
    border: 0;
    border-radius: 8px;
    background: #111827;
    color: #fff;
    font: inherit;
  `

  const cancelButton = document.createElement('button')
  cancelButton.type = 'button'
  cancelButton.textContent = 'Đóng'
  cancelButton.style.cssText = `
    padding: 10px 14px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    background: #fff;
    color: #111827;
    font: inherit;
  `

  dialog.addEventListener('close', () => dialog.remove(), { once: true })
  cancelButton.onclick = () => dialog.close()

  openButton.onclick = () => {
    const printWindow = window.open('', '_blank')

    if (!printWindow) {
      message.textContent =
        'Trình duyệt đang chặn tab in. Cho phép cửa sổ bật lên rồi bấm lại.'
      return
    }

    try {
      const printDoc = printWindow.document
      printDoc.open()
      printDoc.write(PRINT_PAGE_HTML)
      printDoc.close()
      printDoc.title = `BN Logistics - ${orderCode || 'Receipt'}`

      const image = printDoc.getElementById('receipt-image')
      const status = printDoc.getElementById('status')
      const printButton = printDoc.getElementById('print-button')
      const closeButton = printDoc.getElementById('close-button')

      closeButton.onclick = () => printWindow.close()

      printButton.onclick = () => {
        if (printWindow.closed) return
        printWindow.focus()
        printWindow.print()
      }

      image.onload = () => {
        status.style.display = 'none'
        printButton.disabled = false
      }

      image.onerror = () => {
        status.textContent = 'Không thể hiển thị biên nhận. Hãy đóng tab và thử lại.'
      }

      image.src = pageImage
      dialog.close()
    } catch (error) {
      console.error('Browser Receipt Print Error:', error)
      if (!printWindow.closed) printWindow.close()
      message.textContent = 'Không mở được trang in. Anh có thể thử lại.'
    }
  }

  actions.append(openButton, cancelButton)
  dialog.append(title, message, actions)
  document.body.appendChild(dialog)

  try {
    dialog.showModal()
  } catch (error) {
    dialog.remove()
    throw error
  }
}

export async function printReceiptBrowser({ order } = {}) {
  try {
    // Dựng ảnh trên tab hiện tại trước khi mở tab in.
    const result = await renderReceiptImage()
    const pageImage = createLetterPage(result)
    showPrintReadyDialog(pageImage, order?.code)
  } catch (error) {
    console.error('Browser Receipt Print Error:', error)
    alert(`Lỗi chuẩn bị biên nhận: ${error.message || String(error)}`)
  }
}
