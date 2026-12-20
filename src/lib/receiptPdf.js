
// ====== XUẤT RECEIPT PDF KHỔ LETTER ======
// Tự động xuống dòng, không lấn ô.
// Bản chính và bản sao nằm trong cùng một trang Letter.
// Chỉ thay đổi bản sao dùng để xuất PDF,
// không làm thay đổi giao diện đang hiển thị.

export async function downloadReceiptPdf({ order } = {}) {
  const el = document.getElementById('receipt-sheet')

  if (!el) return

  const [
    { jsPDF },
    { default: html2canvas },
  ] = await Promise.all([
    import('jspdf'),
    import('html2canvas'),
  ])

  // Chờ font chữ tải hoàn tất.
  if (document.fonts?.ready) {
    await document.fonts.ready
  }

  const canvas = await html2canvas(el, {
    scale: 3,
    backgroundColor: '#ffffff',
    useCORS: true,
    logging: false,
    windowWidth: 1200,

    onclone: (clonedDoc) => {
      const sheet =
        clonedDoc.getElementById('receipt-sheet')

      if (!sheet) return

      // Helper CSS ưu tiên cao.
      const applyStyle = (element, styles) => {
        Object.entries(styles).forEach(
          ([key, value]) => {
            element.style.setProperty(
              key,
              value,
              'important'
            )
          }
        )
      }

      // Cố định kích thước biên nhận.
      applyStyle(sheet, {
        width: '816px',
        'min-width': '816px',
        'max-width': '816px',
        height: 'auto',
        'max-height': 'none',
        padding: '28px',
        margin: '0',
        'box-sizing': 'border-box',
        overflow: 'visible',
        transform: 'none',
        zoom: '1',
        'background-color': '#ffffff',
      })

      // Loại bỏ giới hạn hiển thị trên mobile.
      const container = sheet.closest('.rcpt-scroll')

      if (container) {
        applyStyle(container, {
          width: '816px',
          'max-width': 'none',
          height: 'auto',
          'max-height': 'none',
          overflow: 'visible',
          transform: 'none',
          zoom: '1',
        })
      }

      // Cố định bảng thành 2 cột bằng nhau.
      sheet.querySelectorAll('.rcpt-grid')
        .forEach((table) => {
          applyStyle(table, {
            width: '100%',
            'table-layout': 'fixed',
            'border-collapse': 'collapse',
            height: 'auto',
          })
        })

      // Ô người gửi và người nhận.
      sheet.querySelectorAll(
        '.rcpt-grid td, .rcpt-grid th'
      ).forEach((cell) => {
        applyStyle(cell, {
          width: '50%',
          'min-width': '0',
          'box-sizing': 'border-box',
          'vertical-align': 'top',
          'white-space': 'normal',
          'overflow-wrap': 'anywhere',
          'word-break': 'normal',
          height: 'auto',
          'max-height': 'none',
        })
      })

      // Chiều cao hàng tự động giãn.
      sheet.querySelectorAll('.rcpt-grid tr')
        .forEach((row) => {
          applyStyle(row, {
            height: 'auto',
            'max-height': 'none',
          })
        })

      // Tự xuống hàng cho tên, địa chỉ,
      // số tài khoản, lời nhắn, ghi chú.
      sheet.querySelectorAll('.rcpt-line')
        .forEach((line) => {
          applyStyle(line, {
            display: 'block',
            width: '100%',
            'max-width': '100%',
            'min-width': '0',
            'box-sizing': 'border-box',
            'white-space': 'normal',
            'overflow-wrap': 'anywhere',
            'word-break': 'normal',
            height: 'auto',
            'max-height': 'none',
            'line-height': '1.4',
          })
        })

      // Giữ nguyên định dạng nhãn và giá trị.
      sheet.querySelectorAll(
        '.rcpt-line .lk, .rcpt-line .lv'
      ).forEach((span) => {
        applyStyle(span, {
          display: 'inline',
          'white-space': 'pre-wrap',
          'overflow-wrap': 'anywhere',
          'word-break': 'normal',
        })
      })

      // Thông tin mã đơn, ngày, nhân viên.
      sheet.querySelectorAll(
        '.rcpt-metarow td, .rcpt-copymeta td'
      ).forEach((cell) => {
        applyStyle(cell, {
          'white-space': 'normal',
          'overflow-wrap': 'anywhere',
          'word-break': 'normal',
          height: 'auto',
        })
      })
    },
  })

  if (!canvas.width || !canvas.height) {
    throw new Error('Không thể tạo hình ảnh biên nhận')
  }

  // ====== TẠO PDF LETTER ======
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
    compress: true,
  })

  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()

  // Lề giấy 8mm.
  const margin = 8

  const maxW = pageW - margin * 2
  const maxH = pageH - margin * 2

  // Tự động co vừa một trang,
  // giữ nguyên tỷ lệ, không bóp méo hình.
  const ratio = Math.min(
    maxW / canvas.width,
    maxH / canvas.height
  )

  const w = canvas.width * ratio
  const h = canvas.height * ratio

  // Căn giữa ngang, bắt đầu từ lề trên.
  const x = (pageW - w) / 2
  const y = margin

  const imageData = canvas.toDataURL('image/png')

  doc.addImage(
    imageData,
    'PNG',
    x,
    y,
    w,
    h,
    undefined,
    'FAST'
  )

  // Tải PDF theo mã đơn hàng.
  doc.save(
    'receipt-' + (order?.code || 'order') + '.pdf'
  )
}
