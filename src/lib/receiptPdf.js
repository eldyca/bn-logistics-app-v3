// ============================================
// BN LOGISTICS & CARGO INC
// RECEIPT RENDERER V8.4
// SHARED PDF + BROWSER PRINT
// FULL PAGE US LETTER
// ============================================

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

    background: #ffffff !important;
    color: #000000 !important;

    font-family: "Times New Roman", serif !important;

    font-size: 13px !important;
    line-height: 1.15 !important;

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

    color: #000000 !important;

    white-space: normal !important;
    overflow-wrap: anywhere !important;
    word-break: normal !important;

    -webkit-text-size-adjust: none !important;
    text-size-adjust: none !important;

  }

  #receipt-pdf-v7 b,
  #receipt-pdf-v7 strong {

    font-size: inherit !important;
    line-height: inherit !important;
    font-weight: bold !important;

  }

  #receipt-pdf-v7 span {

    font-size: inherit !important;
    line-height: inherit !important;

  }

  #receipt-pdf-v7 small {

    font-size: 10px !important;

  }

  /* ===== RECEIPT GỬI HÀNG ===== */

  #receipt-pdf-v7 .pdf-crc {

    width: 100% !important;

    margin: 0 !important;
    padding: 0 !important;

    height: auto !important;
    min-height: 0 !important;

    font-size: 13px !important;
    line-height: 1.15 !important;

  }

  /* ===== HEADER ===== */

  #receipt-pdf-v7 .pdf-crc-head {

    display: grid !important;

    grid-template-columns:
      minmax(0, 1fr)
      minmax(0, 1fr) !important;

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

  /* ===== KHUNG NGOÀI ===== */

  #receipt-pdf-v7 .pdf-crc-rows {

    width: 100% !important;

    padding: 4px !important;
    margin: 0 !important;

    height: auto !important;
    min-height: 0 !important;

    border: 0.75px solid #555 !important;

  }

  /* ===== BẢNG THÔNG TIN ===== */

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

    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;

  }

  #receipt-pdf-v7 th,
  #receipt-pdf-v7 td {

    display: table-cell !important;

    font-size: 13px !important;
    line-height: 1.15 !important;

    padding: 3px 5px !important;

    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;

    vertical-align: middle !important;

    white-space: normal !important;
    overflow-wrap: anywhere !important;

  }

  #receipt-pdf-v7 th {

    font-weight: bold !important;
    text-align: center !important;

    background: #ffffff !important;

  }

  /* ===== VIỀN MẢNH GỬI HÀNG ===== */

  #receipt-pdf-v7 .pdf-crc-rows table,
  #receipt-pdf-v7 .pdf-crc-rows td,
  #receipt-pdf-v7 .pdf-crc-rows th {

    border: 0.5px solid #666 !important;

  }

  /* ===== VIỀN GỬI TIỀN ===== */

  #receipt-pdf-v7 .pdf-rcpt-grid,
  #receipt-pdf-v7 .pdf-rcpt-grid td,
  #receipt-pdf-v7 .pdf-rcpt-grid th {

    border: 1px solid #000 !important;

  }

  #receipt-pdf-v7 .pdf-crc-fee-table td:first-child {

    font-weight: bold !important;

  }

  #receipt-pdf-v7 .pdf-crc-fee-table td:last-child {

    text-align: right !important;

  }

  #receipt-pdf-v7 .pdf-crc-fee-grand td {

    font-weight: bold !important;
    border-top: 0.75px solid #555 !important;

  }

  #receipt-pdf-v7 .pdf-crc-inline-total td {

    font-size: 15px !important;
    font-weight: bold !important;

    padding-top: 4px !important;
    padding-bottom: 4px !important;

  }

  #receipt-pdf-v7 .pdf-r {

    text-align: right !important;

  }

  #receipt-pdf-v7 .pdf-c {

    text-align: center !important;

  }

  /* ===== TỔNG TIỀN THANH TOÁN ===== */

  #receipt-pdf-v7 .pdf-crc-grand-table {

    border: 0.75px solid #555 !important;

    margin-top: 5px !important;

  }

  #receipt-pdf-v7 .pdf-crc-grand-table td {

    border: 0.75px solid #555 !important;

    font-size: 17px !important;
    font-weight: bold !important;

    line-height: 1.15 !important;

    padding: 6px !important;

  }

  #receipt-pdf-v7 .pdf-crc-grand-table td:last-child {

    text-align: right !important;

  }

  #receipt-pdf-v7 .pdf-crc-total {

    font-size: 17px !important;
    font-weight: bold !important;

    margin: 4px 0 !important;

  }

  /* ===== THÔNG TIN PHỤ ===== */

  #receipt-pdf-v7 .pdf-crc-row {

    display: grid !important;

    grid-template-columns:
      minmax(0, 1fr)
      minmax(0, 1fr) !important;

    gap: 5px !important;

    margin: 2px 0 !important;

    font-size: 13px !important;

  }

  #receipt-pdf-v7 .pdf-crc-full,
  #receipt-pdf-v7 .pdf-crc-msg {

    font-size: 13px !important;

    margin: 3px 0 !important;

  }

  /* ===== CHỮ KÝ ===== */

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

    height: auto !important;
    min-height: 0 !important;

    padding: 2px 12px !important;

    border: none !important;

  }

  /* GỬI TIỀN - GIỮ ĐƯỜNG KÝ */

  #receipt-pdf-v7 .pdf-rcpt-sigline {

    width: 100% !important;

    height: 1px !important;
    min-height: 0 !important;

    margin: 35px 0 4px !important;

    padding: 0 !important;

    border: none !important;
    border-top: 1px solid #000 !important;

  }

  /* GỬI HÀNG - KHÔNG CÓ ĐƯỜNG GẠCH */

  #receipt-pdf-v7 .pdf-crc .pdf-rcpt-sigline {

    display: none !important;

    height: 0 !important;

    margin: 0 !important;
    padding: 0 !important;

    border: none !important;

  }

  #receipt-pdf-v7 .pdf-crc .pdf-crc-signs td {

    text-align: left !important;

    border: none !important;

  }

  /* ===== LƯU Ý ===== */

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

  /* ===== POLICY ===== */

  #receipt-pdf-v7 .pdf-crc-policy-ttl {

    font-size: 14px !important;
    font-weight: bold !important;

    text-align: center !important;

    margin: 5px 0 3px !important;

  }

  #receipt-pdf-v7 .pdf-crc-policy {

    font-size: 11.5px !important;
    line-height: 1.15 !important;

    text-align: justify !important;

    margin: 3px 0 !important;
    padding: 0 !important;

  }

  #receipt-pdf-v7 .pdf-crc-bullet {

    font-size: 11.5px !important;
    line-height: 1.15 !important;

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

  /* ===== RECEIPT GỬI TIỀN ===== */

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

  #receipt-pdf-v7 .pdf-rcpt-grid td {

    width: 50% !important;

    vertical-align: top !important;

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

  #receipt-pdf-v7 .pdf-rcpt-legal-sec {

    margin: 3px 0 !important;

  }

  #receipt-pdf-v7 .pdf-rcpt-legal-ttl {

    font-size: 11px !important;
    font-weight: bold !important;

    margin: 3px 0 !important;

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

  /* ===== COPY ===== */

  #receipt-pdf-v7 .pdf-rcpt-copydiv {

    display: flex !important;

    align-items: center !important;

    gap: 6px !important;

    margin: 5px 0 !important;

    font-size: 11px !important;

  }

  #receipt-pdf-v7 .pdf-rcpt-copydiv::before,
  #receipt-pdf-v7 .pdf-rcpt-copydiv::after {

    content: "";

    flex: 1;

    border-top: 1px solid #000 !important;

  }

  /* ===== ĐẢM BẢO VIỀN MẢNH ===== */

  #receipt-pdf-v7 .pdf-crc-rows .pdf-crc-detail-table,
  #receipt-pdf-v7 .pdf-crc-rows .pdf-crc-detail-table td,
  #receipt-pdf-v7 .pdf-crc-rows .pdf-crc-detail-table th {

    border: 0.5px solid #666 !important;

  }

  #receipt-pdf-v7 .pdf-crc-rows .pdf-crc-grand-table,
  #receipt-pdf-v7 .pdf-crc-rows .pdf-crc-grand-table td {

    border: 0.75px solid #555 !important;

  }

  /* ===== CHẾ ĐỘ THU GỌN ===== */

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

// ============================================
// TẠO CHUNG MỘT HÌNH RECEIPT CHO PDF VÀ PRINT
// ============================================

async function renderReceiptImage() {

  const original =
    document.getElementById('receipt-sheet')

  if (!original) {

    throw new Error('Không tìm thấy biên nhận.')

  }

  const maxW =
    PAGE_WIDTH - PAGE_MARGIN * 2

  const maxH =
    PAGE_HEIGHT - PAGE_MARGIN * 2

  let sheet = null
  let style = null

  try {

    const { default: html2canvas } =
      await import('html2canvas')

    // ===== CLONE RECEIPT =====

    sheet = original.cloneNode(true)

    sheet.querySelectorAll(
      '.crc .rcpt-decl, .crc .rcpt-sigline'
    ).forEach(el => el.remove())

    sheet.id = 'receipt-pdf-v7'

    const nodes = [
      sheet,
      ...sheet.querySelectorAll('*'),
    ]

    nodes.forEach(node => {

      const oldClass =
        node.getAttribute('class')

      if (oldClass) {

        node.setAttribute(
          'class',

          oldClass
            .split(/\s+/)
            .filter(Boolean)
            .map(c => `pdf-${c}`)
            .join(' ')
        )

      }

      // GIỮ NGUYÊN SVG BARCODE

      if (
        node.namespaceURI ===
        'http://www.w3.org/2000/svg'
      ) {

        return

      }

      if (node.tagName !== 'COL') {

        node.removeAttribute('style')

      }

      if (node !== sheet) {

        node.removeAttribute('id')

      }

      node.style.setProperty(
        '-webkit-text-size-adjust',
        'none',
        'important'
      )

      node.style.setProperty(
        'text-size-adjust',
        'none',
        'important'
      )

    })

    // ===== SVG BARCODE =====

    sheet.querySelectorAll('svg').forEach(svg => {

      const w = parseFloat(
        svg.getAttribute('width')
      )

      const h = parseFloat(
        svg.getAttribute('height')
      )

      if (
        !svg.getAttribute('viewBox') &&
        w > 0 &&
        h > 0
      ) {

        svg.setAttribute(
          'viewBox',
          `0 0 ${w} ${h}`
        )

      }

      svg.setAttribute(
        'preserveAspectRatio',
        'xMidYMid meet'
      )

    })

    // ===== CSS CHUNG =====

    style = document.createElement('style')

    style.textContent =
      RECEIPT_RENDER_CSS

    document.head.appendChild(style)

    document.body.appendChild(sheet)

    if (document.fonts?.ready) {

      await document.fonts.ready

    }

    const nextFrame = () =>

      new Promise(resolve =>
        requestAnimationFrame(resolve)
      )

    await nextFrame()

    // ===== AUTO WIDTH =====

    let captureWidth = 770

    const setWidth = (width) => {

      sheet.style.setProperty(
        'width',
        `${width}px`,
        'important'
      )

      sheet.style.setProperty(
        'min-width',
        `${width}px`,
        'important'
      )

      sheet.style.setProperty(
        'max-width',
        `${width}px`,
        'important'
      )

    }

    const getHeight = () =>

      Math.max(

        sheet.scrollHeight,

        sheet.getBoundingClientRect().height

      )

    const maxHeightForWidth = () =>

      captureWidth * maxH / maxW

    setWidth(captureWidth)

    await nextFrame()

    if (getHeight() > maxHeightForWidth()) {

      sheet.classList.add('pdf-compact')

      await nextFrame()

    }

    for (let i = 0; i < 9; i++) {

      if (getHeight() <= maxHeightForWidth()) {

        break

      }

      if (captureWidth >= 1050) {

        break

      }

      captureWidth = Math.min(
        captureWidth + 32,
        1050
      )

      setWidth(captureWidth)

      await nextFrame()

    }

    // ======================================
    // TĂNG FONT TỰ ĐỘNG ĐẦY TRANG
    // ======================================

    const cargoRoot =
      sheet.querySelector('.pdf-crc')

    if (cargoRoot) {

      const targetHeight =
        maxHeightForWidth() - 4

      const currentHeight =
        getHeight()

      if (currentHeight < targetHeight) {

        const fontNodes = [

          cargoRoot,

          ...cargoRoot.querySelectorAll('*'),

        ].filter(el =>

          el.namespaceURI ===
            'http://www.w3.org/1999/xhtml' &&

          ![
            'COL',
            'COLGROUP',
            'STYLE',
            'SCRIPT',
          ].includes(el.tagName)

        )

        const metrics = fontNodes.map(el => {

          const cs =
            window.getComputedStyle(el)

          const fontSize =
            parseFloat(cs.fontSize)

          const lineHeight =
            parseFloat(cs.lineHeight)

          return {

            el,

            fontSize:
              Number.isFinite(fontSize)
                ? fontSize
                : null,

            lineHeight:
              Number.isFinite(lineHeight)
                ? lineHeight
                : null,

            isCell:
              el.tagName === 'TD' ||
              el.tagName === 'TH',

            paddingTop:
              parseFloat(cs.paddingTop) || 0,

            paddingBottom:
              parseFloat(cs.paddingBottom) || 0,

          }

        })

        const applyScale = (factor) => {

          metrics.forEach(m => {

            const el = m.el

            if (m.fontSize !== null) {

              el.style.setProperty(

                'font-size',

                `${m.fontSize * factor}px`,

                'important'

              )

            }

            if (m.lineHeight !== null) {

              el.style.setProperty(

                'line-height',

                `${m.lineHeight * factor}px`,

                'important'

              )

            }

            if (m.isCell) {

              el.style.setProperty(

                'padding-top',

                `${m.paddingTop * factor}px`,

                'important'

              )

              el.style.setProperty(

                'padding-bottom',

                `${m.paddingBottom * factor}px`,

                'important'

              )

            }

          })

        }

        let low = 1

        let high = 1.5

        let bestScale = 1

        for (let i = 0; i < 15; i++) {

          const middle =
            (low + high) / 2

          applyScale(middle)

          const height =
            getHeight()

          if (height <= targetHeight) {

            bestScale = middle

            low = middle

          } else {

            high = middle

          }

        }

        applyScale(bestScale)

        await nextFrame()

        while (

          getHeight() > targetHeight &&

          bestScale > 1

        ) {

          bestScale = Math.max(
            1,
            bestScale - 0.01
          )

          applyScale(bestScale)

          await nextFrame()

        }

      }

    }

    // ===== CHỤP RECEIPT =====

    const canvas =
      await html2canvas(sheet, {

        scale: 2,

        backgroundColor: '#ffffff',

        useCORS: true,

        logging: false,

        windowWidth: 1200,

        windowHeight: Math.max(

          1200,

          Math.ceil(getHeight()) + 20

        ),

        scrollX: 0,

        scrollY: 0,

        onclone: (clonedDoc) => {

          const elements = [

            clonedDoc.documentElement,

            clonedDoc.body,

          ]

          elements.forEach(el => {

            el.style.setProperty(

              '-webkit-text-size-adjust',

              'none',

              'important'

            )

            el.style.setProperty(

              'text-size-adjust',

              'none',

              'important'

            )

          })

        },

      })

    if (!canvas.width || !canvas.height) {

      throw new Error(
        'Không thể tạo biên nhận.'
      )

    }

    // ===== CĂN MỘT TRANG LETTER =====

    const ratio = Math.min(

      maxW / canvas.width,

      maxH / canvas.height

    )

    const finalW =
      canvas.width * ratio

    const finalH =
      canvas.height * ratio

    const x =
      (PAGE_WIDTH - finalW) / 2

    const y =
      PAGE_MARGIN

    return {

      canvas,

      imageData:
        canvas.toDataURL('image/jpeg', 0.98),

      finalW,

      finalH,

      x,

      y,

    }

  } finally {

    if (sheet) {

      sheet.remove()

    }

    if (style) {

      style.remove()

    }

  }

}

// ============================================
// XUẤT PDF
// ============================================

export async function downloadReceiptPdf({
  order,
} = {}) {

  try {

    const [

      { jsPDF },

      result,

    ] = await Promise.all([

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

      result.imageData,

      'JPEG',

      result.x,

      result.y,

      result.finalW,

      result.finalH

    )

    doc.save(

      'receipt-letter-v8.4-' +

      (order?.code || 'order') +

      '.pdf'

    )

  } catch (error) {

    console.error(
      'Receipt PDF Error:',
      error
    )

    alert(

      'Lỗi xuất PDF: ' +

      (error.message || String(error))

    )

  }

}

// ============================================
// TẠO HÌNH NGUYÊN TRANG US LETTER
// ============================================

function createLetterPage(result) {

  const pixelsPerInch = 200

  const pixelsPerMm =
    pixelsPerInch / 25.4

  const page =
    document.createElement('canvas')

  page.width =
    Math.round(PAGE_WIDTH * pixelsPerMm)

  page.height =
    Math.round(PAGE_HEIGHT * pixelsPerMm)

  const context =
    page.getContext('2d')

  if (!context) {

    throw new Error(
      'Không thể tạo trang in.'
    )

  }

  context.fillStyle = '#ffffff'

  context.fillRect(

    0,

    0,

    page.width,

    page.height

  )

  context.imageSmoothingEnabled = true

  context.imageSmoothingQuality = 'high'

  context.drawImage(

    result.canvas,

    result.x * pixelsPerMm,

    result.y * pixelsPerMm,

    result.finalW * pixelsPerMm,

    result.finalH * pixelsPerMm

  )

  return page.toDataURL('image/png')

}

// ============================================
// IN BẰNG TRÌNH DUYỆT
// DÙNG CHÍNH MẪU DỰNG CỦA PDF
// KHÔNG TẢI FILE PDF
// ============================================

export async function printReceiptBrowser({
  order,
} = {}) {

  const original =
    document.getElementById('receipt-sheet')

  if (!original) {

    alert('Không tìm thấy biên nhận.')

    return

  }

  // MỞ TAB NGAY KHI NGƯỜI DÙNG BẤM NÚT

  const printWindow =
    window.open('', '_blank')

  if (!printWindow) {

    alert(

      'Trình duyệt đang chặn cửa sổ in. ' +

      'Vui lòng cho phép mở cửa sổ mới.'

    )

    return

  }

  try {

    printWindow.document.open()

    printWindow.document.write(`

      <!doctype html>

      <html lang="vi">

        <head>

          <meta charset="utf-8">

          <meta
            name="viewport"
            content="width=device-width, initial-scale=1"
          >

          <title>BN Logistics Receipt</title>

          <style>

            * {
              box-sizing: border-box;
            }

            html,
            body {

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

            #close-button {

              background: #eeeeee;

              color: #111111;

            }

            #print-button:disabled {

              opacity: 0.5;

              cursor: not-allowed;

            }

            #status {

              padding: 24px;

              text-align: center;

              font-size: 14px;

            }

            #letter {

              display: block;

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

              border: none;

            }

            #receipt-image:not([src]) {

              display: none;

            }

            @media print {

              @page {

                size: letter portrait;

                margin: 0;

              }

              html,
              body {

                width: 100% !important;

                height: auto !important;

                min-height: 0 !important;

                margin: 0 !important;

                padding: 0 !important;

                background: #ffffff !important;

                overflow: visible !important;

              }

              .toolbar,
              #status {

                display: none !important;

              }

              #letter {

                display: block !important;

                width: 100% !important;

                max-width: 8.5in !important;

                height: auto !important;

                min-height: 0 !important;

                max-height: none !important;

                margin: 0 auto !important;

                padding: 0 !important;

                border: none !important;

                box-shadow: none !important;

                break-inside: avoid !important;

                page-break-inside: avoid !important;

              }

              #receipt-image {

                display: block !important;

                width: 100% !important;

                max-width: 8.5in !important;

                height: auto !important;

                max-height: 10.98in !important;

                object-fit: contain !important;

                margin: 0 !important;

                padding: 0 !important;

                border: none !important;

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

            <button id="print-button" disabled>

              In biên nhận

            </button>

            <button id="close-button">

              Đóng

            </button>

          </div>

          <div id="status">

            Đang chuẩn bị biên nhận...

          </div>

          <main id="letter">

            <img
              id="receipt-image"
              alt="BN Logistics Receipt"
            >

          </main>

        </body>

      </html>

    `)

    printWindow.document.close()

    const printButton =
      printWindow.document.getElementById(
        'print-button'
      )

    const closeButton =
      printWindow.document.getElementById(
        'close-button'
      )

    closeButton.onclick = () => {

      printWindow.close()

    }

    // DÙNG CÙNG BỘ RENDER VỚI FILE PDF

    const result =
      await renderReceiptImage()

    if (printWindow.closed) {

      return

    }

    const pageImage =
      createLetterPage(result)

    const img =
      printWindow.document.getElementById(
        'receipt-image'
      )

    const status =
      printWindow.document.getElementById(
        'status'
      )

    printWindow.document.title =

      'BN Logistics - ' +

      (order?.code || 'Receipt')

    const imageReady =
      new Promise((resolve, reject) => {

        img.onload = resolve

        img.onerror = () => {

          reject(

            new Error('Không thể hiển thị trang in.')

          )

        }

      })

    img.src = pageImage

    await imageReady

    if (printWindow.closed) {

      return

    }

    status.style.display = 'none'

    printButton.disabled = false

    printButton.onclick = () => {

      printWindow.focus()

      printWindow.print()

    }

    // TỰ MỞ CỬA SỔ IN
    // NẾU IOS CHẶN, NGƯỜI DÙNG BẤM IN BIÊN NHẬN

    setTimeout(() => {

      if (!printWindow.closed) {

        try {

          printWindow.focus()

          printWindow.print()

        } catch (error) {

          console.warn(

            'Bấm In biên nhận để tiếp tục:',

            error

          )

        }

      }

    }, 200)

  } catch (error) {

    console.error(

      'Browser Receipt Print Error:',

      error

    )

    if (!printWindow.closed) {

      printWindow.close()

    }

    alert(

      'Lỗi in biên nhận: ' +

      (error.message || String(error))

    )

  }

}
