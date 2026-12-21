// BN LOGISTICS & CARGO INC
// Xuất toàn bộ Receipt vào 1 trang Letter

export async function downloadReceiptPdf({ order } = {}) {
  const el = document.getElementById('receipt-sheet')

  if (!el) {
    alert('Không tìm thấy biên nhận.')
    return
  }

  try {
    const [
      { jsPDF },
      { default: html2canvas }
    ] = await Promise.all([
      import('jspdf'),
      import('html2canvas'),
    ])

    if (document.fonts?.ready) {
      await document.fonts.ready
    }

    const canvas = await html2canvas(el, {
      scale: 3,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: 1200,
      scrollX: 0,
      scrollY: 0,

      onclone: (clonedDoc) => {
        const sheet =
          clonedDoc.getElementById('receipt-sheet')

        if (!sheet) return

        clonedDoc.body.appendChild(sheet)

        const style = clonedDoc.createElement('style')

        style.textContent = `
          #receipt-sheet {
            display: block !important;
            position: relative !important;
            width: 816px !important;
            min-width: 816px !important;
            max-width: 816px !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            box-sizing: border-box !important;
            margin: 0 !important;
            padding: 16px !important;
            transform: none !important;
            overflow: visible !important;
            background: #ffffff !important;
            color: #000000 !important;
            font-family: "Times New Roman", serif !important;
            font-size: 12px !important;
            line-height: 1.2 !important;
            box-shadow: none !important;
          }

          #receipt-sheet * {
            box-sizing: border-box !important;
            white-space: normal !important;
            overflow-wrap: anywhere !important;
            word-break: normal !important;
          }

          #receipt-sheet .crc {
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            font-size: 12px !important;
            line-height: 1.2 !important;
          }

          #receipt-sheet .crc-head {
            display: grid !important;
            grid-template-columns:
              minmax(0, 1fr)
              minmax(0, 1fr) !important;
            gap: 12px !important;
            margin-bottom: 8px !important;
            align-items: start !important;
          }

          #receipt-sheet .crc-co-name {
            font-size: 20px !important;
            line-height: 1.1 !important;
            margin-bottom: 4px !important;
          }

          #receipt-sheet .crc-co-addr,
          #receipt-sheet .crc-date,
          #receipt-sheet .crc-emp {
            font-size: 11px !important;
            line-height: 1.2 !important;
          }

          #receipt-sheet .crc-code {
            font-size: 15px !important;
          }

          #receipt-sheet .crc-barcode {
            width: 100% !important;
            max-width: 270px !important;
            height: auto !important;
            margin-left: auto !important;
          }

          #receipt-sheet .crc-rows {
            padding: 7px !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            border: 1px solid #000 !important;
          }

          #receipt-sheet table {
            width: 100% !important;
            max-width: 100% !important;
            table-layout: fixed !important;
            border-collapse: collapse !important;
            border-spacing: 0 !important;
            height: auto !important;
            min-height: 0 !important;
          }

          #receipt-sheet .crc-detail-table,
          #receipt-sheet .crc-fee-table,
          #receipt-sheet .crc-grand-table,
          #receipt-sheet .rcpt-decl,
          #receipt-sheet .rcpt-grid {
            border: 1px solid #000 !important;
            margin: 4px 0 !important;
          }

          #receipt-sheet .crc-detail-table th,
          #receipt-sheet .crc-detail-table td,
          #receipt-sheet .crc-fee-table th,
          #receipt-sheet .crc-fee-table td,
          #receipt-sheet .crc-grand-table th,
          #receipt-sheet .crc-grand-table td,
          #receipt-sheet .rcpt-decl th,
          #receipt-sheet .rcpt-decl td,
          #receipt-sheet .rcpt-grid th,
          #receipt-sheet .rcpt-grid td {
            border: 1px solid #000 !important;
            padding: 3px 5px !important;
            font-size: 12px !important;
            line-height: 1.2 !important;
            height: auto !important;
            min-height: 0 !important;
            vertical-align: top !important;
            overflow: visible !important;
          }

          #receipt-sheet .crc-grand-table td {
            font-size: 15px !important;
            font-weight: bold !important;
            padding: 5px !important;
          }

          #receipt-sheet .crc-total {
            font-size: 16px !important;
            margin: 5px 0 !important;
            padding: 4px 0 !important;
          }

          #receipt-sheet .crc-row,
          #receipt-sheet .crc-full,
          #receipt-sheet .crc-msg {
            font-size: 12px !important;
            line-height: 1.2 !important;
            padding: 2px 0 !important;
            margin: 2px 0 !important;
          }

          #receipt-sheet .rcpt-signs,
          #receipt-sheet .crc-signs {
            margin: 12px 0 4px !important;
            padding: 0 !important;
            height: auto !important;
            min-height: 0 !important;
            border: none !important;
          }

          #receipt-sheet .rcpt-signs td {
            width: 50% !important;
            padding: 3px 12px !important;
            font-size: 11px !important;
            height: auto !important;
            min-height: 0 !important;
            border: none !important;
          }

          #receipt-sheet .rcpt-sigline {
            width: 100% !important;
            height: 1px !important;
            min-height: 0 !important;
            margin: 22px 0 4px !important;
            padding: 0 !important;
            border: 0 !important;
            border-top: 1px solid #000 !important;
          }

          #receipt-sheet .crc-note {
            font-size: 12px !important;
            line-height: 1.2 !important;
            margin: 8px 0 3px !important;
          }

          #receipt-sheet .crc-note-sub {
            font-size: 10px !important;
            line-height: 1.2 !important;
            margin: 3px 0 6px !important;
          }

          #receipt-sheet .crc-policy-ttl {
            font-size: 14px !important;
            margin: 6px 0 4px !important;
          }

          #receipt-sheet .crc-policy {
            font-size: 10.5px !important;
            line-height: 1.18 !important;
            margin: 4px 0 !important;
            padding: 0 !important;
          }

          #receipt-sheet .crc-bullet {
            font-size: 10.5px !important;
            line-height: 1.18 !important;
            margin: 1px 0 !important;
            padding-left: 10px !important;
          }

          #receipt-sheet .crc-cert {
            font-size: 10px !important;
            line-height: 1.2 !important;
            margin: 6px 0 0 !important;
          }

          #receipt-sheet .rcpt-bigttl {
            font-size: 22px !important;
            margin: 4px 0 !important;
          }

          #receipt-sheet .rcpt-line {
            font-size: 12px !important;
            line-height: 1.2 !important;
            height: auto !important;
          }

          #receipt-sheet .rcpt-metarow td,
          #receipt-sheet .rcpt-copymeta td {
            font-size: 11px !important;
            padding: 3px !important;
            height: auto !important;
          }

          #receipt-sheet .rcpt-legal {
            margin: 5px 0 !important;
            padding: 4px 0 !important;
          }

          #receipt-sheet .rcpt-legal-sec {
            margin: 3px 0 !important;
          }

          #receipt-sheet .rcpt-legal-ttl {
            font-size: 11px !important;
            margin: 3px 0 !important;
          }

          #receipt-sheet .rcpt-legal-en,
          #receipt-sheet .rcpt-legal-vi {
            font-size: 10px !important;
            line-height: 1.15 !important;
            margin: 1px 0 !important;
          }

          #receipt-sheet .rcpt-copydiv {
            font-size: 11px !important;
            margin: 6px 0 !important;
          }

          #receipt-sheet .no-print,
          #receipt-sheet .receipt-actions {
            display: none !important;
          }
        `

        clonedDoc.head.appendChild(style)
      },
    })

    if (!canvas.width || !canvas.height) {
      throw new Error('Không tạo được hình ảnh biên nhận.')
    }

    // Tạo PDF khổ Letter dọc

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

    // Lề giấy 6mm

    const margin = 6

    const availableW = pageW - margin * 2
    const availableH = pageH - margin * 2

    // Tự động co vừa chiều rộng và chiều cao

    const ratio = Math.min(
      availableW / canvas.width,
      availableH / canvas.height
    )

    const finalW = canvas.width * ratio
    const finalH = canvas.height * ratio

    const x = (pageW - finalW) / 2
    const y = margin

    // Chỉ đưa toàn bộ Receipt vào một trang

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

    const filename =
      'receipt-' + (order?.code || 'order') + '.pdf'

    doc.save(filename)

  } catch (error) {
    console.error('Receipt PDF error:', error)

    alert(
      'Không thể xuất PDF: ' +
      (error.message || String(error))
    )
  }
}
