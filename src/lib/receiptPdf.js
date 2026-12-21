// BN LOGISTICS & CARGO INC
// RECEIPT PDF - FULL WIDTH - 1 PAGE LETTER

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

    // ===== KHỔ GIẤY LETTER =====

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'letter',
      compress: true,
    })

    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()

    // Lề giấy 6mm mỗi bên

    const margin = 6

    const maxW = pageW - margin * 2
    const maxH = pageH - margin * 2

    // ===== CHỤP RECEIPT =====

    const canvas = await html2canvas(el, {
      scale: 3,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: 1400,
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

            margin: 0 !important;
            padding: 2px !important;

            box-sizing: border-box !important;
            overflow: visible !important;

            transform: none !important;
            box-shadow: none !important;

            background: #ffffff !important;
            color: #000000 !important;

            font-family:
              "Times New Roman", serif !important;

            font-size: 13px !important;
            line-height: 1.2 !important;
          }

          #receipt-sheet * {
            box-sizing: border-box !important;
            white-space: normal !important;
            overflow-wrap: anywhere !important;
            word-break: normal !important;
          }

          /* ===== HEADER CÔNG TY ===== */

          #receipt-sheet .crc {
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            font-size: 13px !important;
            line-height: 1.2 !important;
          }

          #receipt-sheet .crc-head {
            display: grid !important;

            grid-template-columns:
              minmax(0, 1fr)
              minmax(0, 1fr) !important;

            align-items: start !important;
            gap: 12px !important;
            margin: 0 0 8px !important;
            padding: 0 !important;
          }

          #receipt-sheet .crc-co,
          #receipt-sheet .crc-head-right {
            width: auto !important;
            min-width: 0 !important;
            max-width: 100% !important;
          }

          #receipt-sheet .crc-co-name {
            font-size: 21px !important;
            font-weight: bold !important;
            line-height: 1.1 !important;
            margin: 0 0 4px !important;
          }

          #receipt-sheet .crc-co-addr {
            font-size: 12px !important;
            line-height: 1.2 !important;
          }

          #receipt-sheet .crc-code {
            font-size: 16px !important;
            font-weight: bold !important;
          }

          #receipt-sheet .crc-date,
          #receipt-sheet .crc-emp {
            font-size: 12px !important;
            line-height: 1.15 !important;
          }

          #receipt-sheet .crc-barcode {
            display: block !important;
            width: 100% !important;
            max-width: 290px !important;
            height: auto !important;
            margin-left: auto !important;
          }

          /* ===== KHUNG THÔNG TIN ===== */

          #receipt-sheet .crc-rows {
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;

            padding: 5px !important;
            margin: 0 !important;

            border: 1px solid #000 !important;
          }

          /* ===== BẢNG THÔNG TIN ===== */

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
            width: 100% !important;
            margin: 4px 0 !important;
            border: 1px solid #000 !important;
          }

          #receipt-sheet table tr {
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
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

            padding: 3px 6px !important;

            font-size: 13px !important;
            line-height: 1.15 !important;

            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;

            white-space: normal !important;
            overflow-wrap: anywhere !important;

            vertical-align: middle !important;
          }

          #receipt-sheet th {
            font-weight: bold !important;
            background: #ffffff !important;
            color: #000000 !important;
          }

          #receipt-sheet .crc-fee-table td:last-child,
          #receipt-sheet .rcpt-decl .r {
            text-align: right !important;
          }

          #receipt-sheet .rcpt-decl .c {
            text-align: center !important;
          }

          #receipt-sheet .crc-fee-grand td {
            font-weight: bold !important;
            border-top: 2px solid #000 !important;
          }

          /* ===== TỔNG CƯỚC VẬN CHUYỂN ===== */

          #receipt-sheet .crc-grand-table {
            border: 2px solid #000 !important;
            margin-top: 6px !important;
          }

          #receipt-sheet .crc-grand-table td {
            font-size: 17px !important;
            font-weight: bold !important;
            padding: 6px !important;
            border: 2px solid #000 !important;
          }

          #receipt-sheet .crc-grand-table td:last-child {
            text-align: right !important;
          }

          #receipt-sheet .crc-total {
            font-size: 17px !important;
            font-weight: bold !important;
            margin: 4px 0 !important;
            padding: 3px 0 !important;
          }

          /* ===== CHI TIẾT HÀNG ===== */

          #receipt-sheet .crc-row,
          #receipt-sheet .crc-full,
          #receipt-sheet .crc-msg {
            font-size: 13px !important;
            line-height: 1.15 !important;
            margin: 2px 0 !important;
            padding: 2px 0 !important;
          }

          /* ===== CHỮ KÝ ===== */

          #receipt-sheet .rcpt-signs,
          #receipt-sheet .crc-signs {
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;

            margin: 10px 0 3px !important;
            padding: 0 !important;

            border: 0 !important;
          }

          #receipt-sheet .rcpt-signs td {
            width: 50% !important;

            height: auto !important;
            min-height: 0 !important;

            padding: 3px 12px !important;

            font-size: 12px !important;

            border: 0 !important;
          }

          #receipt-sheet .rcpt-sigline {
            width: 100% !important;
            height: 1px !important;
            min-height: 0 !important;

            margin: 25px 0 4px !important;
            padding: 0 !important;

            border: 0 !important;
            border-top: 1px solid #000 !important;
          }

          /* ===== LƯU Ý ===== */

          #receipt-sheet .crc-note {
            font-size: 12px !important;
            font-weight: bold !important;
            line-height: 1.15 !important;
            margin: 7px 0 3px !important;
            padding: 0 !important;
            text-align: center !important;
          }

          #receipt-sheet .crc-note-sub {
            font-size: 11px !important;
            line-height: 1.15 !important;
            margin: 3px 0 !important;
            padding: 0 !important;
            text-align: center !important;
          }

          /* ===== POLICY ===== */

          #receipt-sheet .crc-policy-ttl {
            font-size: 14px !important;
            font-weight: bold !important;
            margin: 6px 0 3px !important;
            padding: 0 !important;
            text-align: center !important;
          }

          #receipt-sheet .crc-policy {
            font-size: 11.5px !important;
            line-height: 1.15 !important;
            margin: 3px 0 !important;
            padding: 0 !important;
            text-align: justify !important;
          }

          #receipt-sheet .crc-bullet {
            font-size: 11.5px !important;
            line-height: 1.15 !important;
            margin: 1px 0 !important;
            padding: 0 0 0 10px !important;
          }

          #receipt-sheet .crc-cert {
            font-size: 11px !important;
            font-weight: bold !important;
            line-height: 1.15 !important;
            margin: 5px 0 0 !important;
            padding: 0 !important;
            text-align: center !important;
          }

          /* ===== RECEIPT GỬI TIỀN ===== */

          #receipt-sheet .rcpt-bigttl {
            font-size: 23px !important;
            margin: 3px 0 !important;
          }

          #receipt-sheet .rcpt-grid th,
          #receipt-sheet .rcpt-grid td {
            width: 50% !important;
            vertical-align: top !important;
          }

          #receipt-sheet .rcpt-line {
            display: block !important;
            font-size: 13px !important;
            line-height: 1.2 !important;
            height: auto !important;
            min-height: 0 !important;
            white-space: normal !important;
          }

          #receipt-sheet .rcpt-line .lk,
          #receipt-sheet .rcpt-line .lv {
            display: inline !important;
            font-size: inherit !important;
            white-space: normal !important;
            overflow-wrap: anywhere !important;
          }

          #receipt-sheet .rcpt-metarow td,
          #receipt-sheet .rcpt-copymeta td {
            font-size: 11px !important;
            padding: 3px !important;
            height: auto !important;
          }

          #receipt-sheet .rcpt-legal {
            margin: 5px 0 !important;
            padding: 3px 0 !important;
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
            font-size: 10.5px !important;
            line-height: 1.15 !important;
            margin: 1px 0 !important;
          }

          #receipt-sheet .rcpt-copydiv {
            font-size: 11px !important;
            margin: 5px 0 !important;
          }

          #receipt-sheet .no-print,
          #receipt-sheet .receipt-actions {
            display: none !important;
          }

        `

        clonedDoc.head.appendChild(style)

        // ===== ÉP KIỂU HIỂN THỊ =====

        const setStyles = (node, values) => {
          if (!node) return

          Object.entries(values).forEach(
            ([key, value]) => {
              node.style.setProperty(
                key,
                String(value),
                'important'
              )
            }
          )
        }

        setStyles(sheet, {
          position: 'relative',
          transform: 'none',
          zoom: '1',
          margin: '0',
          padding: '2px',
          height: 'auto',
          'min-height': '0',
          'max-height': 'none',
          overflow: 'visible',
        })

        // Đồng nhất cỡ chữ trong các bảng

        const tables = sheet.querySelectorAll(
          '.crc-detail-table, ' +
          '.crc-fee-table, ' +
          '.crc-grand-table, ' +
          '.rcpt-decl, ' +
          '.rcpt-grid'
        )

        tables.forEach((table) => {
          setStyles(table, {
            width: '100%',
            'table-layout': 'fixed',
            'border-collapse': 'collapse',
            'border-spacing': '0',
            height: 'auto',
            'min-height': '0',
            margin: '4px 0',
          })

          table.querySelectorAll('tr').forEach((row) => {
            setStyles(row, {
              height: 'auto',
              'min-height': '0',
              'max-height': 'none',
            })
          })

          table.querySelectorAll('th, td').forEach((cell) => {
            const isGrand =
              table.classList.contains('crc-grand-table')

            setStyles(cell, {
              'font-size': isGrand ? '17px' : '13px',
              'line-height': '1.15',
              padding: isGrand ? '6px' : '3px 6px',
              height: 'auto',
              'min-height': '0',
              'max-height': 'none',
              'white-space': 'normal',
              'overflow-wrap': 'anywhere',
              'word-break': 'normal',
              border: isGrand
                ? '2px solid #000'
                : '1px solid #000',
            })

            // Không để nhãn và số tiền lệch cỡ chữ

            cell.querySelectorAll(
              'b, strong, span, small, p, div'
            ).forEach((child) => {
              setStyles(child, {
                'font-size':
                  child.tagName === 'SMALL'
                    ? '10.5px'
                    : 'inherit',

                'line-height': 'inherit',
                'white-space': 'normal',
                'overflow-wrap': 'anywhere',
              })
            })
          })
        })

        // Đồng nhất chữ trong phần POLICY

        sheet.querySelectorAll(
          '.crc-policy b, ' +
          '.crc-policy strong, ' +
          '.crc-bullet span'
        ).forEach((node) => {
          setStyles(node, {
            'font-size': 'inherit',
            'line-height': 'inherit',
          })
        })

        // ===== TẬN DỤNG CHIỀU RỘNG GIẤY =====

        const paperRatio = maxW / maxH

        let captureWidth = 816

        const applyWidth = () => {
          setStyles(sheet, {
            width: `${captureWidth}px`,
            'min-width': `${captureWidth}px`,
            'max-width': `${captureWidth}px`,
          })
        }

        applyWidth()

        // Mở rộng bố cục nếu nội dung quá dài,
        // giúp giảm xuống dòng và giảm lề hai bên.

        for (let i = 0; i < 12; i++) {
          const rect = sheet.getBoundingClientRect()

          const height = Math.max(
            rect.height,
            sheet.scrollHeight
          )

          if (height <= 0) break

          const contentRatio =
            captureWidth / height

          if (contentRatio >= paperRatio) {
            break
          }

          if (captureWidth >= 1200) {
            break
          }

          captureWidth = Math.min(
            captureWidth + 32,
            1200
          )

          applyWidth()
        }
      },
    })

    // ===== KIỂM TRA HÌNH ẢNH =====

    if (!canvas.width || !canvas.height) {
      throw new Error(
        'Không thể tạo hình ảnh biên nhận.'
      )
    }

    // ===== CO VỪA 1 TRANG LETTER =====

    const ratio = Math.min(
      maxW / canvas.width,
      maxH / canvas.height
    )

    const finalW = canvas.width * ratio
    const finalH = canvas.height * ratio

    const x = (pageW - finalW) / 2
    const y = margin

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

    // ===== LƯU PDF =====

    const filename =
      'receipt-' +
      (order?.code || 'order') +
      '.pdf'

    doc.save(filename)

  } catch (error) {
    console.error('Receipt PDF error:', error)

    alert(
      'Không thể xuất PDF: ' +
      (error.message || String(error))
    )
  }
}
