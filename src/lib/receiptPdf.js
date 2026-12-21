// BN LOGISTICS & CARGO INC
// PDF LETTER - FULL WIDTH - MOBILE FRIENDLY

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

    const canvas = await html2canvas(el, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: 1200,

      onclone: (clonedDoc) => {
        const sheet =
          clonedDoc.getElementById('receipt-sheet')

        if (!sheet) return

        clonedDoc.body.appendChild(sheet)

        const style = clonedDoc.createElement('style')

        style.textContent = `

          #receipt-sheet {
            width: 960px !important;
            min-width: 960px !important;
            max-width: 960px !important;

            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;

            margin: 0 !important;
            padding: 4px !important;

            background: #fff !important;
            color: #000 !important;

            box-sizing: border-box !important;
            overflow: visible !important;
            transform: none !important;

            font-family:
              "Times New Roman", serif !important;
            font-size: 13px !important;
            line-height: 1.2 !important;
          }

          #receipt-sheet * {
            box-sizing: border-box !important;
            white-space: normal !important;
            overflow-wrap: anywhere !important;
          }

          #receipt-sheet .crc {
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            font-size: 13px !important;
          }

          #receipt-sheet .crc-head {
            display: grid !important;
            grid-template-columns:
              minmax(0, 1fr)
              minmax(0, 1fr) !important;
            gap: 12px !important;
            margin-bottom: 6px !important;
          }

          #receipt-sheet .crc-co-name {
            font-size: 22px !important;
            line-height: 1.1 !important;
          }

          #receipt-sheet .crc-co-addr,
          #receipt-sheet .crc-date,
          #receipt-sheet .crc-emp {
            font-size: 12px !important;
            line-height: 1.2 !important;
          }

          #receipt-sheet .crc-code {
            font-size: 16px !important;
          }

          #receipt-sheet .crc-barcode {
            width: 100% !important;
            max-width: 300px !important;
            height: auto !important;
            margin-left: auto !important;
          }

          #receipt-sheet .crc-rows {
            padding: 5px !important;
            height: auto !important;
            min-height: 0 !important;
            border: 1px solid #000 !important;
          }

          #receipt-sheet table {
            width: 100% !important;
            table-layout: fixed !important;
            border-collapse: collapse !important;
            border-spacing: 0 !important;
            height: auto !important;
          }

          #receipt-sheet .crc-detail-table,
          #receipt-sheet .crc-fee-table,
          #receipt-sheet .crc-grand-table,
          #receipt-sheet .rcpt-decl,
          #receipt-sheet .rcpt-grid {
            width: 100% !important;
            border: 1px solid #000 !important;
            margin: 4px 0 !important;
          }

          #receipt-sheet .crc-detail-table td,
          #receipt-sheet .crc-detail-table th,
          #receipt-sheet .crc-fee-table td,
          #receipt-sheet .crc-fee-table th,
          #receipt-sheet .crc-grand-table td,
          #receipt-sheet .rcpt-decl td,
          #receipt-sheet .rcpt-decl th,
          #receipt-sheet .rcpt-grid td,
          #receipt-sheet .rcpt-grid th {
            border: 1px solid #000 !important;
            padding: 3px 6px !important;
            font-size: 14px !important;
            line-height: 1.15 !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            vertical-align: middle !important;
          }

          #receipt-sheet table td b,
          #receipt-sheet table td strong,
          #receipt-sheet table td span {
            font-size: inherit !important;
            line-height: inherit !important;
          }

          #receipt-sheet .crc-fee-table td:last-child,
          #receipt-sheet .rcpt-decl .r {
            text-align: right !important;
          }

          #receipt-sheet .crc-grand-table {
            border: 2px solid #000 !important;
          }

          #receipt-sheet .crc-grand-table td {
            font-size: 18px !important;
            font-weight: bold !important;
            padding: 5px 7px !important;
            border: 2px solid #000 !important;
          }

          #receipt-sheet .crc-grand-table td:last-child {
            text-align: right !important;
          }

          #receipt-sheet .rcpt-signs,
          #receipt-sheet .crc-signs {
            height: auto !important;
            min-height: 0 !important;
            margin: 10px 0 4px !important;
            padding: 0 !important;
            border: 0 !important;
          }

          #receipt-sheet .rcpt-signs td {
            width: 50% !important;
            height: auto !important;
            min-height: 0 !important;
            padding: 3px 12px !important;
            font-size: 13px !important;
            border: 0 !important;
          }

          #receipt-sheet .rcpt-sigline {
            height: 1px !important;
            min-height: 0 !important;
            margin: 24px 0 4px !important;
            padding: 0 !important;
            border: 0 !important;
            border-top: 1px solid #000 !important;
          }

          #receipt-sheet .crc-note {
            font-size: 13px !important;
            margin: 6px 0 3px !important;
            line-height: 1.15 !important;
          }

          #receipt-sheet .crc-note-sub {
            font-size: 12px !important;
            margin: 3px 0 !important;
            line-height: 1.15 !important;
          }

          #receipt-sheet .crc-policy-ttl {
            font-size: 15px !important;
            margin: 5px 0 3px !important;
          }

          #receipt-sheet .crc-policy,
          #receipt-sheet .crc-bullet {
            font-size: 12px !important;
            line-height: 1.15 !important;
            margin: 2px 0 !important;
          }

          #receipt-sheet .crc-cert {
            font-size: 12px !important;
            line-height: 1.15 !important;
            margin: 5px 0 0 !important;
          }

          #receipt-sheet .rcpt-line {
            font-size: 13px !important;
            line-height: 1.2 !important;
            height: auto !important;
          }

          #receipt-sheet .rcpt-legal-ttl {
            font-size: 12px !important;
            margin: 3px 0 !important;
          }

          #receipt-sheet .rcpt-legal-en,
          #receipt-sheet .rcpt-legal-vi {
            font-size: 11px !important;
            line-height: 1.15 !important;
            margin: 2px 0 !important;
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
      throw new Error('Không tạo được ảnh Receipt.')
    }

    // ===== PDF LETTER =====

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'letter',
      compress: true,
    })

    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()

    const margin = 6

    const maxW = pageW - margin * 2
    const maxH = pageH - margin * 2

    const ratio = Math.min(
      maxW / canvas.width,
      maxH / canvas.height
    )

    const w = canvas.width * ratio
    const h = canvas.height * ratio

    const x = (pageW - w) / 2
    const y = margin

    // Xuất JPEG chất lượng cao để giảm dung lượng

    doc.addImage(
      canvas.toDataURL('image/jpeg', 0.96),
      'JPEG',
      x,
      y,
      w,
      h
    )

    // Lưu PDF

    doc.save(
      'receipt-' +
      (order?.code || 'order') +
      '.pdf'
    )

  } catch (error) {
    console.error('PDF Error:', error)

    alert(
      'Lỗi xuất PDF: ' +
      (error.message || String(error))
    )
  }
}
