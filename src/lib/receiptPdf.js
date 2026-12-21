// BN LOGISTICS & CARGO INC
// RECEIPT PDF V5
// IN RIÊNG - FULL WIDTH - 1 PAGE LETTER

export async function downloadReceiptPdf({ order } = {}) {

  const original =
    document.getElementById('receipt-sheet')

  if (!original) {
    alert('Không tìm thấy biên nhận.')
    return
  }

  let printSheet = null
  let printStyle = null

  try {

    const [
      { jsPDF },
      { default: html2canvas }
    ] = await Promise.all([
      import('jspdf'),
      import('html2canvas'),
    ])

    // ===== KHỔ GIẤY LETTER =====

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'letter',
      compress: true,
    })

    const pageW =
      doc.internal.pageSize.getWidth()

    const pageH =
      doc.internal.pageSize.getHeight()

    const margin = 6

    const maxW = pageW - margin * 2
    const maxH = pageH - margin * 2

    // ===== TẠO BẢN RECEIPT RIÊNG =====

    printSheet = original.cloneNode(true)

    printSheet.id = 'receipt-pdf-letter'

    const elements = [
      printSheet,
      ...printSheet.querySelectorAll('*'),
    ]

    elements.forEach((node) => {

      // Đổi tên class để không bị CSS website đè lên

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

      // Giữ nguyên cấu trúc mã vạch SVG

      const isSvg =
        node.namespaceURI ===
          'http://www.w3.org/2000/svg'

      if (isSvg) return

      // Giữ chiều rộng cột của bảng

      if (node.tagName !== 'COL') {
        node.removeAttribute('style')
      }

      if (node !== printSheet) {
        node.removeAttribute('id')
      }

    })

    // ===== GIỮ TỶ LỆ MÃ VẠCH =====

    printSheet.querySelectorAll('svg').forEach(svg => {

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

    // ===== CSS RIÊNG CHO PDF =====

    printStyle =
      document.createElement('style')

    printStyle.textContent = `

      #receipt-pdf-letter {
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

        font-family:
          "Times New Roman", serif !important;

        font-size: 13px !important;
        line-height: 1.15 !important;

        box-sizing: border-box !important;
        overflow: visible !important;

        transform: none !important;
        box-shadow: none !important;
        zoom: 1 !important;
        opacity: 1 !important;
        visibility: visible !important;
      }

      #receipt-pdf-letter * {
        box-sizing: border-box !important;

        white-space: normal !important;
        overflow-wrap: anywhere !important;
        word-break: normal !important;

        font-family: inherit !important;

        color: #000000 !important;
      }

      #receipt-pdf-letter b,
      #receipt-pdf-letter strong {
        font-weight: bold !important;
        font-size: inherit !important;
      }

      #receipt-pdf-letter span {
        font-size: inherit !important;
      }

      #receipt-pdf-letter small {
        font-size: 10px !important;
      }

      /* ===== CARGO RECEIPT ===== */

      #receipt-pdf-letter .pdf-crc {
        width: 100% !important;
        padding: 0 !important;
        margin: 0 !important;
        height: auto !important;
        min-height: 0 !important;
        font-size: 13px !important;
      }

      /* ===== HEADER CÔNG TY ===== */

      #receipt-pdf-letter .pdf-crc-head {
        display: grid !important;

        grid-template-columns:
          minmax(0, 1fr)
          minmax(0, 1fr) !important;

        align-items: start !important;
        gap: 12px !important;

        margin: 0 0 8px !important;
        padding: 0 !important;
      }

      #receipt-pdf-letter .pdf-crc-co,
      #receipt-pdf-letter .pdf-crc-head-right {
        min-width: 0 !important;
        width: auto !important;
        max-width: 100% !important;
      }

      #receipt-pdf-letter .pdf-crc-co-name {
        font-size: 18px !important;
        font-weight: bold !important;
        line-height: 1.1 !important;
        margin: 0 0 4px !important;
      }

      #receipt-pdf-letter .pdf-crc-co-addr {
        font-size: 11px !important;
        line-height: 1.2 !important;
      }

      #receipt-pdf-letter .pdf-crc-head-right {
        text-align: right !important;
      }

      #receipt-pdf-letter .pdf-crc-barcode {
        display: block !important;

        width: 100% !important;
        max-width: 285px !important;

        height: auto !important;
        margin-left: auto !important;
      }

      #receipt-pdf-letter .pdf-crc-code {
        font-size: 15px !important;
        font-weight: bold !important;
        margin-top: 3px !important;
      }

      #receipt-pdf-letter .pdf-crc-date,
      #receipt-pdf-letter .pdf-crc-emp {
        font-size: 11px !important;
        line-height: 1.15 !important;
      }

      /* ===== KHUNG NGOÀI ===== */

      #receipt-pdf-letter .pdf-crc-rows {
        border: 1px solid #000 !important;

        width: 100% !important;
        padding: 4px !important;
        margin: 0 !important;

        height: auto !important;
        min-height: 0 !important;
      }

      /* ===== TOÀN BỘ BẢNG ===== */

      #receipt-pdf-letter table {
        display: table !important;

        width: 100% !important;
        max-width: 100% !important;

        border-collapse: collapse !important;
        border-spacing: 0 !important;
        table-layout: fixed !important;

        margin: 3px 0 !important;

        height: auto !important;
        min-height: 0 !important;

        font-size: 13px !important;
        line-height: 1.15 !important;
      }

      #receipt-pdf-letter tr {
        display: table-row !important;
        height: auto !important;
        min-height: 0 !important;
      }

      #receipt-pdf-letter td,
      #receipt-pdf-letter th {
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

      #receipt-pdf-letter th {
        text-align: center !important;
        font-weight: bold !important;
        background: #ffffff !important;
      }

      /* ===== ĐƯỜNG VIỀN LIỀN MẠCH ===== */

      #receipt-pdf-letter .pdf-crc-rows table,
      #receipt-pdf-letter .pdf-crc-rows td,
      #receipt-pdf-letter .pdf-crc-rows th,
      #receipt-pdf-letter .pdf-rcpt-grid,
      #receipt-pdf-letter .pdf-rcpt-grid td,
      #receipt-pdf-letter .pdf-rcpt-grid th {
        border: 1px solid #000 !important;
      }

      /* ===== CHI TIẾT PHÍ ===== */

      #receipt-pdf-letter .pdf-crc-fee-table td:first-child {
        font-weight: bold !important;
      }

      #receipt-pdf-letter .pdf-crc-fee-table td:last-child {
        text-align: right !important;
      }

      #receipt-pdf-letter .pdf-crc-fee-grand td {
        font-weight: bold !important;
        border-top: 2px solid #000 !important;
      }

      /* ===== BẢNG KÊ KHAI ===== */

      #receipt-pdf-letter .pdf-r {
        text-align: right !important;
      }

      #receipt-pdf-letter .pdf-c {
        text-align: center !important;
      }

      /* ===== TỔNG CƯỚC PHÍ ===== */

      #receipt-pdf-letter .pdf-crc-grand-table {
        border: 2px solid #000 !important;
        margin-top: 5px !important;
      }

      #receipt-pdf-letter .pdf-crc-grand-table td {
        border: 2px solid #000 !important;

        font-size: 16px !important;
        font-weight: bold !important;

        padding: 5px 7px !important;
      }

      #receipt-pdf-letter .pdf-crc-grand-table td:last-child {
        text-align: right !important;
      }

      #receipt-pdf-letter .pdf-crc-total {
        font-size: 16px !important;
        font-weight: bold !important;
        margin: 4px 0 !important;
      }

      /* ===== THÔNG TIN PHỤ ===== */

      #receipt-pdf-letter .pdf-crc-row {
        display: grid !important;
        grid-template-columns:
          minmax(0, 1fr)
          minmax(0, 1fr) !important;

        gap: 5px !important;
        font-size: 13px !important;
        margin: 2px 0 !important;
      }

      #receipt-pdf-letter .pdf-crc-full,
      #receipt-pdf-letter .pdf-crc-msg {
        font-size: 13px !important;
        margin: 3px 0 !important;
      }

      /* ===== CHỮ KÝ ===== */

      #receipt-pdf-letter .pdf-rcpt-signs,
      #receipt-pdf-letter .pdf-crc-signs {
        width: 100% !important;

        margin: 8px 0 3px !important;
        padding: 0 !important;

        border: 0 !important;
        height: auto !important;
        min-height: 0 !important;
      }

      #receipt-pdf-letter .pdf-rcpt-signs td {
        width: 50% !important;

        padding: 2px 12px !important;

        border: 0 !important;
        font-size: 11px !important;

        height: auto !important;
        min-height: 0 !important;
      }

      #receipt-pdf-letter .pdf-rcpt-sigline {
        width: 100% !important;
        height: 1px !important;

        margin: 25px 0 4px !important;
        padding: 0 !important;

        border: 0 !important;
        border-top: 1px solid #000 !important;
      }

      /* ===== LƯU Ý ===== */

      #receipt-pdf-letter .pdf-crc-note {
        font-size: 12px !important;
        font-weight: bold !important;

        line-height: 1.15 !important;
        text-align: center !important;

        margin: 7px 0 3px !important;
      }

      #receipt-pdf-letter .pdf-crc-note-sub {
        font-size: 11px !important;
        font-style: italic !important;

        line-height: 1.15 !important;
        text-align: center !important;

        margin: 3px 0 !important;
      }

      /* ===== POLICY ===== */

      #receipt-pdf-letter .pdf-crc-policy-ttl {
        font-size: 14px !important;
        font-weight: bold !important;

        text-align: center !important;

        margin: 6px 0 3px !important;
      }

      #receipt-pdf-letter .pdf-crc-policy {
        font-size: 11px !important;
        line-height: 1.16 !important;

        text-align: justify !important;

        margin: 3px 0 !important;
        padding: 0 !important;
      }

      #receipt-pdf-letter .pdf-crc-bullet {
        font-size: 11px !important;
        line-height: 1.16 !important;

        margin: 1px 0 !important;
        padding-left: 10px !important;
      }

      #receipt-pdf-letter .pdf-crc-cert {
        font-size: 11px !important;
        font-weight: bold !important;

        line-height: 1.15 !important;
        text-align: center !important;

        margin: 6px 0 0 !important;
      }

      /* ===== RECEIPT GỬI TIỀN ===== */

      #receipt-pdf-letter .pdf-rcpt-bigttl {
        font-size: 22px !important;
        font-weight: bold !important;
        text-align: center !important;
        margin: 3px 0 5px !important;
      }

      #receipt-pdf-letter .pdf-rcpt-metarow td,
      #receipt-pdf-letter .pdf-rcpt-copymeta td {
        font-size: 11px !important;
        padding: 3px !important;
        border: 0 !important;
      }

      #receipt-pdf-letter .pdf-rcpt-grid td {
        vertical-align: top !important;
        width: 50% !important;
      }

      #receipt-pdf-letter .pdf-rcpt-line {
        display: block !important;

        font-size: 12px !important;
        line-height: 1.2 !important;

        height: auto !important;
        margin: 1px 0 !important;
      }

      #receipt-pdf-letter .pdf-lk {
        display: inline !important;
        font-style: italic !important;
      }

      #receipt-pdf-letter .pdf-lv {
        display: inline !important;
        font-weight: bold !important;
      }

      #receipt-pdf-letter .pdf-rcpt-legal {
        border-top: 1px solid #000 !important;
        margin: 4px 0 !important;
        padding-top: 4px !important;
      }

      #receipt-pdf-letter .pdf-rcpt-legal-sec {
        margin: 3px 0 !important;
      }

      #receipt-pdf-letter .pdf-rcpt-legal-ttl {
        font-size: 11px !important;
        font-weight: bold !important;

        margin: 3px 0 !important;
      }

      #receipt-pdf-letter .pdf-rcpt-legal-en,
      #receipt-pdf-letter .pdf-rcpt-legal-vi {
        font-size: 10px !important;
        line-height: 1.15 !important;

        margin: 2px 0 !important;
      }

      #receipt-pdf-letter .pdf-rcpt-legal-vi {
        font-style: italic !important;
      }

      #receipt-pdf-letter .pdf-rcpt-copydiv {
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;

        margin: 5px 0 !important;
        font-size: 11px !important;
        text-align: center !important;
      }

      #receipt-pdf-letter .pdf-rcpt-copydiv::before,
      #receipt-pdf-letter .pdf-rcpt-copydiv::after {
        content: "";
        flex: 1;
        border-top: 1px solid #000 !important;
      }

      /* ===== CHẾ ĐỘ GỌN ===== */

      #receipt-pdf-letter.pdf-compact td,
      #receipt-pdf-letter.pdf-compact th {
        font-size: 12px !important;
        padding: 2px 4px !important;
      }

      #receipt-pdf-letter.pdf-compact .pdf-crc-policy,
      #receipt-pdf-letter.pdf-compact .pdf-crc-bullet {
        font-size: 10.5px !important;
        line-height: 1.12 !important;
      }

      #receipt-pdf-letter.pdf-compact .pdf-rcpt-sigline {
        margin-top: 20px !important;
      }

      #receipt-pdf-letter.pdf-compact .pdf-crc-grand-table td {
        font-size: 15px !important;
      }

      #receipt-pdf-letter .pdf-no-print,
      #receipt-pdf-letter .pdf-receipt-actions {
        display: none !important;
      }

    `

    document.head.appendChild(printStyle)

    document.body.appendChild(printSheet)

    // ===== ĐỢI BỐ CỤC HOÀN THÀNH =====

    if (document.fonts?.ready) {
      await document.fonts.ready
    }

    await new Promise(resolve =>
      requestAnimationFrame(resolve)
    )

    // ===== KIỂM TRA CHIỀU CAO =====

    const targetHeight =
      770 * maxH / maxW

    if (
      printSheet.scrollHeight >
      targetHeight
    ) {

      printSheet.classList.add(
        'pdf-compact'
      )

      await new Promise(resolve =>
        requestAnimationFrame(resolve)
      )

    }

    // ===== CHỤP BẢN IN RIÊNG =====

    const canvas =
      await html2canvas(printSheet, {

        scale: 2,

        backgroundColor: '#ffffff',

        useCORS: true,

        logging: false,

        windowWidth: 1200,

        windowHeight: Math.max(
          1200,
          printSheet.scrollHeight + 20
        ),

        scrollX: 0,
        scrollY: 0,

      })

    if (!canvas.width || !canvas.height) {
      throw new Error(
        'Không thể tạo ảnh biên nhận.'
      )
    }

    // ===== CO VỪA MỘT TRANG =====

    const ratio = Math.min(
      maxW / canvas.width,
      maxH / canvas.height
    )

    const finalW =
      canvas.width * ratio

    const finalH =
      canvas.height * ratio

    const x =
      (pageW - finalW) / 2

    const y = margin

    // ===== ĐƯA VÀO PDF =====

    doc.addImage(
      canvas.toDataURL('image/png'),
      'PNG',
      x,
      y,
      finalW,
      finalH,
      undefined,
      'FAST'
    )

    // ===== TẢI PDF =====

    doc.save(
      'receipt-letter-v5-' +
      (order?.code || 'order') +
      '.pdf'
    )

  } catch (error) {

    console.error(
      'Receipt PDF error:',
      error
    )

    alert(
      'Lỗi xuất PDF: ' +
      (error.message || String(error))
    )

  } finally {

    // Xóa bản in tạm, giữ nguyên giao diện website

    if (printSheet) {
      printSheet.remove()
    }

    if (printStyle) {
      printStyle.remove()
    }

  }

}
