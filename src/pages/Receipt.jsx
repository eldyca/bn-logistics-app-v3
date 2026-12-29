import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import JsBarcode from 'jsbarcode'
import { fetchOrder } from '../lib/data'
import { fmt, fdate, num } from '../lib/format'
import { downloadReceiptPdf } from '../lib/receiptPdf'

// BN LOGISTICS & CARGO INC — RECEIPT V8.4.1

const RECEIPT_CSS = `
  #receipt-sheet .rcpt-grid,
  #receipt-sheet .crc-detail-table,
  #receipt-sheet .crc-grand-table {
    width: 100% !important;
    table-layout: fixed !important;
    border-collapse: collapse !important;
    border-spacing: 0 !important;
    border: 1px solid #000 !important;
  }

  #receipt-sheet .rcpt-grid th,
  #receipt-sheet .rcpt-grid td,
  #receipt-sheet .crc-detail-table td,
  #receipt-sheet .crc-grand-table td {
    box-sizing: border-box !important;
    height: auto !important;
    padding: 5px 6px !important;
    border: 1px solid #000 !important;
    vertical-align: top !important;
    line-height: 1.3 !important;
  }

  #receipt-sheet .rcpt-grid th {
    text-align: center !important;
    background: transparent !important;
    color: #000 !important;
  }

  #receipt-sheet .rcpt-line,
  #receipt-sheet .rcpt-grid td,
  #receipt-sheet .rcpt-metarow td,
  #receipt-sheet .rcpt-copymeta td,
  #receipt-sheet .rcpt-signs td,
  #receipt-sheet .crc-detail-table td,
  #receipt-sheet .crc-msg {
    min-width: 0 !important;
    white-space: normal !important;
    overflow-wrap: anywhere !important;
    word-break: normal !important;
  }

  #receipt-sheet .rcpt-line {
    display: block !important;
    height: auto !important;
    max-height: none !important;
    line-height: 1.4 !important;
  }

  #receipt-sheet .rcpt-line .lk,
  #receipt-sheet .rcpt-line .lv {
    display: inline !important;
    overflow-wrap: anywhere !important;
    white-space: pre-wrap !important;
  }

  #receipt-sheet .rcpt-signs {
    width: 100% !important;
    table-layout: fixed !important;
  }

  #receipt-sheet .rcpt-signs td {
    width: 50% !important;
  }

  #receipt-sheet .rcpt-sigline {
    border-top: 1px solid #000 !important;
    border-bottom: 0 !important;
  }

  #receipt-sheet .rcpt-copydiv {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    border: 0 !important;
  }

  #receipt-sheet .rcpt-copydiv::before,
  #receipt-sheet .rcpt-copydiv::after {
    content: "";
    flex: 1;
    border-top: 1px solid #000 !important;
  }

  #receipt-sheet .crc-head {
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
    gap: 12px !important;
    align-items: start !important;
  }

  #receipt-sheet .crc-co,
  #receipt-sheet .crc-head-right {
    width: auto !important;
    min-width: 0 !important;
    max-width: 100% !important;
    overflow-wrap: anywhere !important;
  }

  #receipt-sheet .crc-barcode {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    height: auto !important;
    margin-left: auto !important;
  }

  #receipt-sheet .crc-rows {
    box-sizing: border-box !important;
    border: 0.75px solid #555 !important;
  }

  #receipt-sheet .crc-detail-table {
    margin: 8px 0 !important;
  }

  #receipt-sheet .crc-detail-table,
  #receipt-sheet .crc-detail-table td {
    border: 0.5px solid #666 !important;
  }

  #receipt-sheet .crc-detail-table td {
    width: auto !important;
    text-align: left !important;
    vertical-align: middle !important;
  }

  #receipt-sheet .crc-grand-table {
    margin: 10px 0 !important;
    border: 0.75px solid #555 !important;
  }

  #receipt-sheet .crc-grand-table td {
    border: 0.75px solid #555 !important;
    padding: 8px !important;
    font-size: 1.2em !important;
    font-weight: bold !important;
    vertical-align: middle !important;
  }

  #receipt-sheet .crc-grand-table td:last-child {
    text-align: right !important;
  }

  #receipt-sheet .crc .crc-signs,
  #receipt-sheet .crc .crc-signs tbody,
  #receipt-sheet .crc .crc-signs tr {
    height: auto !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
  }

  #receipt-sheet .crc .crc-signs td {
    height: auto !important;
    min-height: 0 !important;
    padding: 3mm 2mm 1mm !important;
    border: 0 !important;
    text-align: center !important;
    vertical-align: bottom !important;
  }

  #receipt-sheet .crc .rcpt-sigline,
  #receipt-sheet .crc .rcpt-decl,
  #receipt-sheet .crc .crc-signs td::before,
  #receipt-sheet .crc .crc-signs td::after {
    display: none !important;
    content: none !important;
  }

  #receipt-sheet .crc-copy {
    width: 100% !important;
    min-width: 0 !important;
    margin: 8px 0 0 !important;
    padding: 0 !important;
  }

  #receipt-sheet .crc-copy .rcpt-copydiv {
    min-height: 1em !important;
    margin: 4px 0 !important;
    gap: 0 !important;
  }

  #receipt-sheet .crc-copy .rcpt-copydiv::before,
  #receipt-sheet .crc-copy .rcpt-copydiv::after {
    border-top: 1px dashed #777 !important;
  }

  #receipt-sheet .crc-copy .rcpt-copymeta {
    width: 100% !important;
    table-layout: fixed !important;
    border-collapse: collapse !important;
    border: 0 !important;
    margin: 3px 0 !important;
  }

  #receipt-sheet .crc-copy .rcpt-copymeta td {
    border: 0 !important;
    padding: 2px !important;
    font-size: 11px !important;
    line-height: 1.1 !important;
    vertical-align: top !important;
  }
`

const PRINT_SHEET_CSS = `
  #receipt-sheet {
    display: flow-root !important;
    position: static !important;
    box-sizing: border-box !important;
    width: 100% !important;
    max-width: 7.75in !important;
    min-width: 0 !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 auto !important;
    padding: 0 !important;
    border: 0 !important;
    box-shadow: none !important;
    overflow: visible !important;
    transform: none !important;
    contain: none !important;
    background: #fff !important;
    color: #000 !important;
    font-family: "Times New Roman", Times, serif !important;
  }

  #receipt-sheet * {
    box-sizing: border-box !important;
    color: #000 !important;
    font-family: inherit !important;
    overflow-wrap: anywhere !important;
    -webkit-text-size-adjust: none !important;
    text-size-adjust: none !important;
  }

  #receipt-sheet table {
    display: table !important;
    width: 100% !important;
    table-layout: fixed !important;
    border-collapse: collapse !important;
    border-spacing: 0 !important;
  }

  #receipt-sheet colgroup { display: table-column-group !important; }
  #receipt-sheet col { display: table-column !important; }
  #receipt-sheet thead { display: table-header-group !important; }
  #receipt-sheet tbody { display: table-row-group !important; }
  #receipt-sheet tr { display: table-row !important; }

  #receipt-sheet th,
  #receipt-sheet td {
    display: table-cell !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
  }
`

const MONEY_LAYOUT_CSS = `
  #receipt-sheet.money-receipt {
    --receipt-fit: 0.94;
    font-size: calc(8.75pt * var(--receipt-fit)) !important;
    line-height: 1.1 !important;
    text-align: left !important;
  }

  #receipt-sheet.money-receipt > *,
  #receipt-sheet.money-receipt .rcpt-legal-sec {
    position: static !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    overflow: visible !important;
    break-before: auto !important;
    break-after: auto !important;
    break-inside: auto !important;
    page-break-before: auto !important;
    page-break-after: auto !important;
    page-break-inside: auto !important;
  }

  #receipt-sheet.money-receipt .rcpt-head {
    display: block !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
  }

  #receipt-sheet.money-receipt .rcpt-bigttl {
    margin: 0 0 1mm !important;
    padding: 0 !important;
    text-align: center !important;
    letter-spacing: normal !important;
    font-size: calc(15pt * var(--receipt-fit)) !important;
    font-weight: bold !important;
    line-height: 1.08 !important;
  }

  #receipt-sheet.money-receipt table {
    margin: 0 !important;
    padding: 0 !important;
  }

  #receipt-sheet.money-receipt .rcpt-metarow td,
  #receipt-sheet.money-receipt .rcpt-copymeta td {
    border: 0 !important;
    padding: 0.5mm 0.7mm !important;
    text-align: left !important;
    font-size: calc(8pt * var(--receipt-fit)) !important;
    line-height: 1.08 !important;
  }

  #receipt-sheet.money-receipt .rcpt-metarow td {
    width: 25% !important;
  }

  #receipt-sheet.money-receipt .rcpt-copymeta td {
    width: 33.333% !important;
  }

  #receipt-sheet.money-receipt .rcpt-grid th,
  #receipt-sheet.money-receipt .rcpt-grid td {
    width: 50% !important;
    padding: 0.55mm 0.85mm !important;
    font-size: calc(8.75pt * var(--receipt-fit)) !important;
    line-height: 1.1 !important;
  }

  #receipt-sheet.money-receipt .rcpt-grid th {
    font-size: calc(9.5pt * var(--receipt-fit)) !important;
    text-transform: uppercase !important;
  }

  #receipt-sheet.money-receipt .rcpt-line {
    margin: 0 !important;
    padding: 0 !important;
    font-size: inherit !important;
    line-height: 1.1 !important;
  }

  #receipt-sheet.money-receipt .rcpt-line .lk,
  #receipt-sheet.money-receipt .rcpt-line .lv {
    font-size: inherit !important;
    line-height: inherit !important;
    white-space: normal !important;
  }

  #receipt-sheet.money-receipt .rcpt-line .lk {
    font-style: italic !important;
    font-weight: normal !important;
  }

  #receipt-sheet.money-receipt .rcpt-line .lv {
    font-style: normal !important;
    font-weight: bold !important;
  }

  #receipt-sheet.money-receipt .rcpt-signs td {
    border: 0 !important;
    padding: 0 1.75mm 0.8mm !important;
    text-align: left !important;
    font-size: calc(8.25pt * var(--receipt-fit)) !important;
    line-height: 1.08 !important;
  }

  #receipt-sheet.money-receipt .rcpt-sigline {
    display: block !important;
    width: 100% !important;
    height: 0 !important;
    min-height: 0 !important;
    max-height: 0 !important;
    margin: calc(5mm * var(--receipt-fit)) 0 0.7mm !important;
    padding: 0 !important;
    border: 0 !important;
    border-top: 1px solid #000 !important;
  }

  #receipt-sheet.money-receipt .rcpt-legal {
    display: block !important;
    margin: 0 !important;
    padding: 0.8mm 0 0 !important;
    border: 0 !important;
    border-top: 1px solid #000 !important;
  }

  #receipt-sheet.money-receipt .rcpt-legal-sec {
    margin: 0 0 0.55mm !important;
    padding: 0 !important;
  }

  #receipt-sheet.money-receipt .rcpt-legal-ttl {
    margin: 0 0 0.2mm !important;
    padding: 0 !important;
    font-size: calc(8.25pt * var(--receipt-fit)) !important;
    font-weight: bold !important;
    line-height: 1.08 !important;
  }

  #receipt-sheet.money-receipt .rcpt-legal-en,
  #receipt-sheet.money-receipt .rcpt-legal-vi {
    margin: 0 0 0.2mm !important;
    padding: 0 !important;
    font-size: calc(8pt * var(--receipt-fit)) !important;
    font-weight: normal !important;
    line-height: 1.1 !important;
    text-align: left !important;
  }

  #receipt-sheet.money-receipt .rcpt-legal-vi {
    font-style: italic !important;
  }

  #receipt-sheet.money-receipt .rcpt-copydiv {
    min-height: 0 !important;
    margin: 0.75mm 0 !important;
    padding: 0 !important;
    gap: 2mm !important;
    font-size: calc(8.25pt * var(--receipt-fit)) !important;
    font-weight: normal !important;
    line-height: 1.08 !important;
  }
`

const CARGO_LAYOUT_CSS = `
  #receipt-sheet.cargo-receipt {
    --receipt-fit: 0.85;
    width: var(--receipt-print-width, 7.15in) !important;
  }

  #receipt-sheet .crc {
    display: flow-root !important;
    margin: 0 !important;
    padding: 0 !important;
    font-size: calc(10pt * var(--receipt-fit)) !important;
    line-height: 1.08 !important;
  }

  #receipt-sheet .crc-head {
    grid-template-columns: minmax(0, 60%) minmax(0, 1fr) !important;
    gap: calc(2mm * var(--receipt-fit)) !important;
    margin: 0 0 calc(0.8mm * var(--receipt-fit)) !important;
    break-inside: avoid !important;
  }

  #receipt-sheet .crc-head-right { text-align: right !important; }

  #receipt-sheet .crc-co-name {
    font-size: calc(14pt * var(--receipt-fit)) !important;
    font-weight: bold !important;
  }

  #receipt-sheet .crc-code {
    font-size: calc(11pt * var(--receipt-fit)) !important;
    font-weight: bold !important;
  }

  #receipt-sheet .crc-co-addr,
  #receipt-sheet .crc-date,
  #receipt-sheet .crc-emp {
    font-size: calc(9pt * var(--receipt-fit)) !important;
    line-height: 1.05 !important;
  }

  #receipt-sheet .crc-barcode {
    max-width: calc(60mm * var(--receipt-fit)) !important;
    margin: 0 0 calc(0.4mm * var(--receipt-fit)) auto !important;
  }

  #receipt-sheet .crc-rows {
    display: flow-root !important;
    margin: 0 !important;
    padding: calc(0.3mm * var(--receipt-fit)) !important;
  }

  #receipt-sheet .crc .crc-detail-table {
    margin: 0 !important;
  }

  #receipt-sheet .crc .crc-detail-table td {
    padding: calc(0.4mm * var(--receipt-fit)) calc(1mm * var(--receipt-fit)) !important;
    font-size: calc(10pt * var(--receipt-fit)) !important;
    line-height: 1.05 !important;
  }

  #receipt-sheet .crc .crc-grand-table {
    margin: calc(0.5mm * var(--receipt-fit)) 0 !important;
    break-inside: avoid !important;
  }

  #receipt-sheet .crc .crc-grand-table td {
    padding: calc(0.6mm * var(--receipt-fit)) !important;
    font-size: calc(12pt * var(--receipt-fit)) !important;
    line-height: 1.05 !important;
  }

  #receipt-sheet .crc .crc-signs td {
    padding: 3mm 2mm 0.5mm !important;
    font-size: calc(9pt * var(--receipt-fit)) !important;
    line-height: 1 !important;
  }

  #receipt-sheet .crc-note,
  #receipt-sheet .crc-note-sub,
  #receipt-sheet .crc-policy-ttl,
  #receipt-sheet .crc-cert {
    text-align: center !important;
  }

  #receipt-sheet .crc-note,
  #receipt-sheet .crc-policy-ttl,
  #receipt-sheet .crc-cert {
    font-weight: bold !important;
  }

  #receipt-sheet .crc-note {
    font-size: calc(10pt * var(--receipt-fit)) !important;
  }

  #receipt-sheet .crc-policy-ttl {
    font-size: calc(10.5pt * var(--receipt-fit)) !important;
  }

  #receipt-sheet .crc-note-sub,
  #receipt-sheet .crc-cert {
    font-size: calc(8.5pt * var(--receipt-fit)) !important;
  }

  #receipt-sheet .crc-note-sub {
    font-style: italic !important;
  }

  #receipt-sheet .crc-policy,
  #receipt-sheet .crc-bullet,
  #receipt-sheet .crc-msg {
    font-size: calc(9pt * var(--receipt-fit)) !important;
  }

  #receipt-sheet .crc-note,
  #receipt-sheet .crc-note-sub,
  #receipt-sheet .crc-policy-ttl,
  #receipt-sheet .crc-policy,
  #receipt-sheet .crc-bullet,
  #receipt-sheet .crc-cert,
  #receipt-sheet .crc-msg {
    margin: calc(0.3mm * var(--receipt-fit)) 0 !important;
    padding: 0 !important;
    line-height: 1.05 !important;
  }

  #receipt-sheet .crc-policy { text-align: justify !important; }

  #receipt-sheet .crc-bullet {
    padding-left: calc(1.2mm * var(--receipt-fit)) !important;
  }

  #receipt-sheet .crc-copy {
    display: flow-root !important;
    margin: calc(0.8mm * var(--receipt-fit)) 0 0 !important;
  }

  #receipt-sheet .crc-copy .rcpt-copydiv {
    margin: calc(0.4mm * var(--receipt-fit)) 0 !important;
    font-size: calc(10pt * var(--receipt-fit)) !important;
    line-height: 1 !important;
  }

  #receipt-sheet .crc-copy .rcpt-copymeta {
    margin: 0 0 calc(0.3mm * var(--receipt-fit)) !important;
  }

  #receipt-sheet .crc-copy .rcpt-copymeta td {
    padding: calc(0.2mm * var(--receipt-fit)) !important;
    font-size: calc(9pt * var(--receipt-fit)) !important;
    line-height: 1.05 !important;
  }
`

const BROWSER_PRINT_CSS = `
  @media print {
    @page {
      size: letter portrait;
      margin: 8mm;
    }

    html,
    body.bn-print-mode,
    body.bn-print-mode .bn-print-keep {
      display: block !important;
      position: static !important;
      inset: auto !important;
      box-sizing: border-box !important;
      width: 100% !important;
      min-width: 0 !important;
      max-width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      box-shadow: none !important;
      overflow: visible !important;
      transform: none !important;
      contain: none !important;
      background: #fff !important;
      break-before: auto !important;
      break-after: auto !important;
      break-inside: auto !important;
      page-break-before: auto !important;
      page-break-after: auto !important;
      page-break-inside: auto !important;
    }

    body.bn-print-mode > :not(.bn-print-keep):not(#receipt-sheet),
    body.bn-print-mode .bn-print-keep > :not(.bn-print-keep):not(#receipt-sheet),
    .no-print,
    #receipt-fit-sheet {
      display: none !important;
    }

    ${PRINT_SHEET_CSS}
    ${MONEY_LAYOUT_CSS}
    ${CARGO_LAYOUT_CSS}

    #receipt-sheet,
    #receipt-sheet * {
      visibility: visible !important;
    }
  }
`

function fitReceiptForPrint(sheet, isCargo) {
  const isIOS =
    /iPhone|iPad|iPod/i.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  const widthInches = isIOS ? 7.15 : 7.75
  const heightInches = isIOS ? 8.6 : 9.65
  const minimum = isCargo ? 0.65 : 0.9
  const maximum = isCargo && isIOS ? 0.88 : 1
  let scale = isCargo ? 0.85 : 0.94

  const clone = sheet.cloneNode(true)
  const style = document.createElement('style')

  clone.id = 'receipt-fit-sheet'
  clone.removeAttribute('style')
  clone.setAttribute('aria-hidden', 'true')
  clone.style.setProperty('position', 'fixed', 'important')
  clone.style.setProperty('left', '-30000px', 'important')
  clone.style.setProperty('top', '0', 'important')
  clone.style.setProperty('width', `${widthInches}in`, 'important')
  clone.style.setProperty('max-width', `${widthInches}in`, 'important')
  clone.style.setProperty('visibility', 'hidden', 'important')
  clone.style.setProperty('pointer-events', 'none', 'important')

  const layout = isCargo ? CARGO_LAYOUT_CSS : MONEY_LAYOUT_CSS
  style.textContent = (RECEIPT_CSS + PRINT_SHEET_CSS + layout)
    .replace(/#receipt-sheet/g, '#receipt-fit-sheet')

  try {
    document.head.appendChild(style)
    document.body.appendChild(clone)

    function measure(candidate) {
      clone.style.setProperty('--receipt-fit', String(candidate))
      return Math.max(clone.scrollHeight, clone.getBoundingClientRect().height)
    }

    const availableHeight = heightInches * 96
    const minimumHeight = measure(minimum)

    if (minimumHeight > 0 && Number.isFinite(minimumHeight)) {
      if (minimumHeight > availableHeight) {
        // Cho phép sang trang nếu nội dung quá dài ở mức chữ tối thiểu.
        scale = minimum
      } else if (measure(maximum) <= availableHeight) {
        scale = maximum
      } else {
        let low = minimum
        let high = maximum

        for (let i = 0; i < 12; i += 1) {
          const middle = (low + high) / 2
          if (measure(middle) <= availableHeight) low = middle
          else high = middle
        }

        scale = Math.floor(low * 1000) / 1000
      }
    }
  } catch (error) {
    console.warn('Receipt print sizing:', error)
  } finally {
    clone.remove()
    style.remove()
  }

  sheet.style.setProperty('--receipt-fit', String(scale))
  sheet.style.setProperty('--receipt-print-width', `${widthInches}in`)
}

const STATUS_BI = {
  pending: 'Chờ xử lý / Pending',
  processing: 'Đang xử lý / Processing',
  completed: 'Hoàn tất / Completed',
  cancelled: 'Đã huỷ / Cancelled',
}

const LEGAL = [
  {
    en: 'RIGHT TO A REFUND',
    vi: 'QUYỀN ĐƯỢC HOÀN TIỀN',
    paragraphs: [
      'The sender is entitled to a refund if, within 10 days after the Company receives the sender’s funds, the Company fails to transfer the money or fails to deliver it to the designated recipient, unless the sender has provided other instructions.',
      'Người gửi sẽ được hoàn lại tiền nếu trong vòng 10 ngày kể từ ngày Công Ty nhận tiền của quý vị mà không chuyển được số tiền đó hoặc không giao được cho người nhận mà quý vị đã yêu cầu, trừ khi người gửi có yêu cầu khác.',
      'If the funds have not been transferred in accordance with the sender’s instructions, the sender has the right to request a refund. To receive the refund, the sender must present the original receipt at the Company’s office.',
      'Khi số tiền chưa được chuyển giao theo yêu cầu của người gửi, người gửi có quyền yêu cầu hoàn lại tiền. Để nhận lại tiền, người gửi phải mang biên nhận gốc đến văn phòng Công Ty.',
    ],
  },
  {
    en: "SENDER'S RIGHT TO CANCEL AND RECEIVE A REFUND",
    vi: 'QUYỀN CỦA NGƯỜI GỬI ĐỐI VỚI VIỆC HỦY GIAO DỊCH VÀ HOÀN TIỀN',
    paragraphs: [
      'You may cancel the transaction and receive a full refund within thirty (30) minutes of payment, unless the funds have already been received by the beneficiary or deposited into an account.',
      'Quý vị có thể hủy giao dịch và được hoàn lại toàn bộ số tiền trong vòng ba mươi (30) phút kể từ thời điểm thanh toán, trừ khi khoản tiền đó đã được người nhận nhận hoặc đã được ghi có vào tài khoản.',
    ],
  },
  {
    en: 'ERROR RESOLUTION',
    vi: 'GIẢI QUYẾT SAI SÓT',
    paragraphs: [
      'If you believe there is an error in your transaction, please contact us at (626) 885-8259 within forty-eight (48) hours.',
      'Nếu quý vị cho rằng có sai sót trong giao dịch của mình, vui lòng liên hệ với chúng tôi qua số điện thoại (626) 885-8259 trong vòng bốn mươi tám (48) giờ.',
    ],
  },
  {
    en: 'PRIVACY POLICY',
    vi: 'CHÍNH SÁCH QUYỀN RIÊNG TƯ',
    paragraphs: [
      'We do not disclose any non-public personal or financial information of its customers to third parties, except as permitted by law or as necessary to process and complete transactions requested and authorized by the customer.',
      'Chúng tôi không tiết lộ bất kỳ thông tin cá nhân hoặc thông tin tài chính không công khai nào của khách hàng cho bên thứ ba, ngoại trừ các trường hợp được pháp luật cho phép hoặc cần thiết để xử lý và thực hiện giao dịch mà quý khách đã yêu cầu và cho phép.',
    ],
  },
]

const CARGO_POLICY = [
  {
    title: '1. CLIENT RESPONSIBILITY:',
    text: "Client(s) must advise the company about the content's condition before it is packaged by the company in order to perform its services safely and efficiently. CLIENT(s) must provide the company with a receipt of any electronic or high valued ($100+) package. Client(s) must inform the recipient to check the package in the presence of an employee. The client must inform the company regarding any information about their contents in due time to enable the required services to be performed effectively.",
    bullets: [],
  },
  {
    title: '2. BN LOGISTICS & CARGO INC RESPONSIBILITY:',
    text: 'The company warrants that its services shall be performed in a professional manner and will abide by the Homeland Security rules and regulations. BN Logistics & Cargo INC reserves the right to refuse service under any circumstances.',
    bullets: [
      'Attending employees shall inspect the package when the company receives the package from either the client or a third party, which is associated with the client.',
      'BN Logistics & Cargo INC reserves the right to inspect the package for any reason.',
      'The company is NOT responsible for: (1) unlisted products or items, (2) perishable items (glass, ornaments, foods, etc.), (3) fake or real jewelry, or (4) lost or stolen items that are not listed upon delivery.',
      'BN Logistics & Cargo INC offers insurance of 5% of the total gross receipts of claimed contents. The company strongly encourages its clients to purchase insurance for high valued items.',
    ],
  },
  {
    title: '3.',
    text: 'BN Logistics & Cargo INC will only reimburse with the maximum $150.00 (included shipping fee) for lost or stolen packages. Only insured packages will be covered 100% of claimed receipts and shipping fees if the packages are lost or stolen only.',
    bullets: [
      'BN Logistics & Cargo INC is NOT reliable for any damages to items and insured packages that occur during transit.',
    ],
  },
]

function fullName(person) {
  return [person.first, person.last].filter(Boolean).join(' ').trim()
}

function Line({ label, value }) {
  return (
    <div className="rcpt-line">
      <span className="lk">{label}:</span>{' '}
      <span className="lv">{value ?? ''}</span>
    </div>
  )
}

function MoneyParties({ order, senderAddr, recvAddr }) {
  const { sender, ben, tx, bank } = order
  const isBank = (ben.delivery || '').includes('Chuyển khoản')

  return (
    <table className="rcpt-grid">
      <colgroup>
        <col style={{ width: '50%' }} />
        <col style={{ width: '50%' }} />
      </colgroup>
      <thead>
        <tr>
          <th>SENDER (Người gửi)</th>
          <th>RECIPIENT (Người nhận)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <Line label="Full Name (Họ tên)" value={fullName(sender)} />
            <Line label="Address (Địa chỉ)" value={senderAddr} />
            <Line label="Phone (Điện thoại)" value={sender.phone} />
            <Line label="Amount to be transmitted (Số tiền gửi)" value={`${fmt(tx.send)} USD`} />
            <Line label="Transmission fee (Phí giao dịch)" value={`${fmt(tx.fee)} USD`} />
            <Line label="Transfer tax (Thuế)" value={`${fmt(tx.tax)} USD`} />
            <Line label="Total (Tổng cộng)" value={`${fmt(tx.total)} USD`} />
            <Line label="Receive amount (Số tiền nhận)" value={`${fmt(tx.receive)} ${tx.cur}`} />
            <Line label="Currency to be delivered (Giao tiền)" value={tx.cur} />
          </td>
          <td>
            <Line label="Full Name (Họ tên)" value={fullName(ben)} />
            <Line label="Phone (Điện thoại)" value={ben.phone} />
            {isBank ? (
              <>
                <Line label="Bank (Ngân hàng)" value={bank?.name} />
                <Line label="Account No. (Số tài khoản)" value={bank?.account} />
                <Line label="Account holder (Chủ tài khoản)" value={bank?.holder} />
              </>
            ) : (
              <Line label="Payout address (Địa chỉ nhận tiền)" value={recvAddr} />
            )}
            <Line label="Method of Payment (Thanh toán)" value={tx.pay} />
            <Line label="Delivery method (Hình thức nhận)" value={ben.delivery} />
            <Line label="Message (Lời nhắn)" value={sender.msg} />
            <Line label="Notes (Ghi chú)" value={tx.memo} />
          </td>
        </tr>
      </tbody>
    </table>
  )
}

function MoneySigns() {
  return (
    <table className="rcpt-signs">
      <tbody>
        <tr>
          <td>
            <div className="rcpt-sigline" />
            Sender's Signature (Chữ ký người gửi)
          </td>
          <td>
            <div className="rcpt-sigline" />
            Received By (Nhận bởi)
          </td>
        </tr>
      </tbody>
    </table>
  )
}

function MoneyReceipt({ order, senderAddr, recvAddr }) {
  const parties = { order, senderAddr, recvAddr }
  const date = fdate(order.createdAt)
  const employee = order.employee || '—'

  return (
    <>
      <div className="rcpt-head">
        <div className="rcpt-bigttl">CUSTOMER RECEIPT</div>
        <table className="rcpt-metarow">
          <tbody>
            <tr>
              <td><b>Order No:</b> {order.code}</td>
              <td><b>Date / Ngày:</b> {date}</td>
              <td><b>Status:</b> {STATUS_BI[order.status] || order.status}</td>
              <td><b>Employee / Nhân viên:</b> {employee}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <MoneyParties {...parties} />
      <MoneySigns />

      <div className="rcpt-legal">
        {LEGAL.map((section) => (
          <div className="rcpt-legal-sec" key={section.en}>
            <div className="rcpt-legal-ttl">{section.en} / {section.vi}</div>
            {section.paragraphs.map((paragraph, index) => (
              <div
                key={paragraph}
                className={index % 2 === 0 ? 'rcpt-legal-en' : 'rcpt-legal-vi'}
              >
                {paragraph}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="rcpt-copydiv">COPY / BẢN SAO</div>

      <table className="rcpt-copymeta">
        <tbody>
          <tr>
            <td><b>Order No:</b> {order.code}</td>
            <td><b>Date / Ngày:</b> {date}</td>
            <td><b>Employee / Nhân viên:</b> {employee}</td>
          </tr>
        </tbody>
      </table>

      <MoneyParties {...parties} />
      <MoneySigns />
    </>
  )
}

function Barcode({ value }) {
  const ref = useRef(null)

  useEffect(() => {
    const svg = ref.current
    if (!svg || !value) return

    try {
      JsBarcode(svg, value, {
        format: 'CODE128',
        displayValue: false,
        height: 38,
        width: 1.4,
        margin: 0,
      })

      const width = Number.parseFloat(svg.getAttribute('width'))
      const height = Number.parseFloat(svg.getAttribute('height'))

      if (width > 0 && height > 0) {
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
      }

      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
    } catch {
      // Mã đơn vẫn hiển thị dưới barcode.
    }
  }, [value])

  return <svg ref={ref} className="crc-barcode" />
}

function savedNumber(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  if (typeof value === 'string' && !value.trim()) return null

  const normalized = typeof value === 'string'
    ? value.trim().replace(/,/g, '')
    : value
  const number = Number(normalized)

  return Number.isFinite(number) ? number : null
}

function cargoAmounts(cargo) {
  const items = Array.isArray(cargo.items) ? cargo.items : []
  const weight = savedNumber(cargo.weight)
  const perLb = savedNumber(cargo.freightPerLb)
  const freight = weight !== null && perLb !== null
    ? weight * perLb
    : savedNumber(cargo.freight)
  const rate = perLb ?? (freight !== null && weight > 0 ? freight / weight : null)

  const canCalculateDeclared =
    Array.isArray(cargo.items) &&
    items.every((item) => savedNumber(item.qty) !== null && savedNumber(item.price) !== null)

  const declared = canCalculateDeclared
    ? items.reduce((sum, item) => sum + num(item.qty) * num(item.price), 0)
    : null

  const surcharge = savedNumber(cargo.surcharge)
  const pct = savedNumber(cargo.insurancePct)

  const insurance = savedNumber(cargo.insurance) ?? (
    Number.isInteger(pct) && pct >= 1 && pct <= 100 && declared !== null
      ? Math.round((declared * pct / 100 + Number.EPSILON) * 100) / 100
      : null
  )

  const grandTotal = freight !== null && surcharge !== null && insurance !== null
    ? freight + surcharge + insurance
    : null

  return { weight, rate, freight, declared, surcharge, insurance, grandTotal }
}

function show(value) {
  return value == null || String(value).trim() === '' ? '—' : value
}

function usd(value) {
  return value == null ? 'Chưa có dữ liệu' : '$' + fmt(value)
}

function CargoDetails({ order, cargo, amounts, recvAddr }) {
  const description = String(cargo.desc || '').trim()
  const service = String(cargo.service || '').split(' - ')[0].trim()
  const { weight, rate, freight, declared, surcharge, insurance, grandTotal } = amounts

  return (
    <div className="crc-rows">
      <table className="crc-detail-table">
        <colgroup>
          <col style={{ width: '25%' }} />
          <col style={{ width: '25%' }} />
          <col style={{ width: '50%' }} />
        </colgroup>
        <tbody>
          <tr>
            <td colSpan={2}>Người gửi: <b>{show(fullName(order.sender))}</b></td>
            <td>Số ĐT: <b>{show(order.sender.phone)}</b></td>
          </tr>
          <tr>
            <td colSpan={2}>Người nhận: <b>{show(fullName(order.ben))}</b></td>
            <td>Số ĐT: <b>{show(order.ben.phone)}</b></td>
          </tr>
          <tr>
            <td colSpan={3}>Địa chỉ: <b>{show(recvAddr)}</b></td>
          </tr>
          <tr>
            <td colSpan={3}>Mô tả hàng hoá: <b>{show(description)}</b></td>
          </tr>
          <tr>
            <td colSpan={2}>Loại dịch vụ: <b>{show(service)}</b></td>
            <td>Hình thức thanh toán: <b>{show(cargo.pay)}</b></td>
          </tr>
          <tr>
            <td>Số kiện: <b>{show(cargo.pieces)}</b></td>
            <td>Giá cước/lbs: <b>{usd(rate)}</b></td>
            <td>Trọng lượng (lbs): <b>{show(weight)}</b></td>
          </tr>
          <tr>
            <td colSpan={2}>Tiền cước: <b>{usd(freight)}</b></td>
            <td>Phụ phí: <b>{usd(surcharge)}</b></td>
          </tr>
          <tr>
            <td colSpan={2}>Tiền hàng: <b>{usd(declared)}</b></td>
            <td>Bảo hiểm: <b>{usd(insurance)}</b></td>
          </tr>
        </tbody>
      </table>

      <table className="crc-grand-table">
        <colgroup>
          <col style={{ width: '64%' }} />
          <col style={{ width: '36%' }} />
        </colgroup>
        <tbody>
          <tr>
            <td>TỔNG TIỀN THANH TOÁN</td>
            <td>{usd(grandTotal)}{grandTotal !== null ? ' USD' : ''}</td>
          </tr>
        </tbody>
      </table>

      {cargo.allowMsg && (cargo.msg || '').trim() ? (
        <div className="crc-msg">
          <b>Tin nhắn cho người nhận:</b>{' '}{cargo.msg}
        </div>
      ) : null}

      <table className="rcpt-signs crc-signs">
        <tbody>
          <tr>
            <td>Chữ ký khách hàng</td>
            <td>Chữ ký nhân viên</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function CargoReceipt({ order, recvAddr }) {
  const cargo = order.cargo || {}
  const details = { order, cargo, amounts: cargoAmounts(cargo), recvAddr }
  const date = fdate(order.createdAt)
  const employee = order.employee || '—'

  return (
    <div className="crc">
      <div className="crc-head">
        <div className="crc-co">
          <div className="crc-co-name">BN LOGISTICS &amp; CARGO INC</div>
          <div className="crc-co-addr">
            15222 Whitestate St, Westminster, CA 92683
            <br />
            Tel: (626) 885-8259
          </div>
        </div>

        <div className="crc-head-right">
          <Barcode value={order.code} />
          <div className="crc-code">{order.code}</div>
          <div className="crc-date">{date}</div>
          <div className="crc-emp">Nhân viên nhận đơn: {employee}</div>
        </div>
      </div>

      <CargoDetails {...details} />

      <div className="crc-note">
        LƯU Ý: KHÔNG THANH TOÁN BẤT KỲ PHÍ NÀO KHI NHẬN HÀNG
      </div>
      <div className="crc-note-sub">
        Cảm ơn quý khách đã sử dụng dịch vụ của BN Logistics &amp; Cargo INC.
        Mọi ý kiến đóng góp xin liên hệ (626) 885-8259 hoặc kiểm tra tình trạng
        thùng hàng qua web bnlogistics.us.
      </div>

      <div className="crc-policy-ttl">POLICY</div>
      {CARGO_POLICY.map((policy) => (
        <div className="crc-policy" key={policy.title}>
          <b>{policy.title}</b>{' '}{policy.text}
          {policy.bullets.map((bullet) => (
            <div className="crc-bullet" key={bullet}>• {bullet}</div>
          ))}
        </div>
      ))}

      <div className="crc-cert">
        “I certify that this cargo does not contain unauthorized explosives,
        incendiaries, or other destructive substances or items. I am aware
        that this endorsement and original signature and other shipping
        documents will be retained on file for a minimum of 30 calendar days.”
      </div>

      <div className="crc-copy">
        <div className="rcpt-copydiv" aria-hidden="true" />
        <table className="rcpt-copymeta">
          <colgroup>
            <col style={{ width: '40%' }} />
            <col style={{ width: '28%' }} />
            <col style={{ width: '32%' }} />
          </colgroup>
          <tbody>
            <tr>
              <td><b>Mã đơn:</b> {order.code}</td>
              <td><b>Ngày:</b> {date}</td>
              <td><b>Nhân viên:</b> {employee}</td>
            </tr>
          </tbody>
        </table>
        <CargoDetails {...details} />
      </div>
    </div>
  )
}

export default function Receipt() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const sheetRef = useRef(null)
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [pdfError, setPdfError] = useState('')
  const [preparingPdf, setPreparingPdf] = useState(false)

  useEffect(() => {
    let active = true

    setOrder(null)
    setError('')
    setPdfError('')

    fetchOrder(id)
      .then((data) => {
        if (active) setOrder(data)
      })
      .catch((err) => {
        if (active) setError(err.message || String(err))
      })

    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    const sheet = sheetRef.current
    if (!order || !sheet) return

    const parents = []
    let parent = sheet.parentElement

    while (parent && parent !== document.body) {
      parent.classList.add('bn-print-keep')
      parents.push(parent)
      parent = parent.parentElement
    }

    // Hai class chỉ tác động trong @media print.
    // Giữ chúng tới khi rời trang để Safari vẫn đọc được lúc mở preview.
    document.body.classList.add('bn-print-mode')

    return () => {
      document.body.classList.remove('bn-print-mode')
      parents.forEach((element) => element.classList.remove('bn-print-keep'))
    }
  }, [order])

  if (error) return <div className="banner err">{error}</div>
  if (!order) return <div className="empty">{t('common.loading')}</div>

  const isCargo = order.orderType === 'cargo'

  const senderAddr = [
    order.sender.addr,
    order.sender.city,
    order.sender.state,
    order.sender.zip,
    order.sender.country,
  ].filter(Boolean).join(', ')

  const recvAddr = order.ben.payoutAddr || [
    order.ben.addr,
    order.ben.city,
    order.ben.state || order.ben.province,
    order.ben.zip,
    order.ben.country,
  ].filter(Boolean).join(', ')

  function handleBrowserPrint() {
    const sheet = sheetRef.current
    if (!sheet) return

    fitReceiptForPrint(sheet, isCargo)
    window.print()
  }

  async function handlePdf() {
    setPdfError('')
    setPreparingPdf(true)

    try {
      await downloadReceiptPdf({ order })
    } catch (err) {
      console.error('Receipt PDF:', err)
      setPdfError('Không mở được PDF. Vui lòng thử lại.')
    } finally {
      setPreparingPdf(false)
    }
  }

  return (
    <>
      <style>{RECEIPT_CSS + BROWSER_PRINT_CSS}</style>

      <div className="receipt-actions no-print">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => navigate('/search-orders')}
        >
          {t('receipt.finish')}
        </button>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => navigate('/create')}
        >
          {t('receipt.newOrder')}
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={handlePdf}
          disabled={preparingPdf}
        >
          {preparingPdf ? 'Đang tạo PDF…' : 'Tải / In PDF (1 trang Letter)'}
        </button>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={handleBrowserPrint}
        >
          In bằng trình duyệt
        </button>
      </div>

      {pdfError && (
        <div className="banner err no-print" role="alert">
          {pdfError}
        </div>
      )}

      <div className="rcpt-scroll">
        <div
          ref={sheetRef}
          id="receipt-sheet"
          className={`rcpt-page ${isCargo ? 'cargo-receipt' : 'money-receipt'}`}
        >
          {isCargo ? (
            <CargoReceipt order={order} recvAddr={recvAddr} />
          ) : (
            <MoneyReceipt order={order} senderAddr={senderAddr} recvAddr={recvAddr} />
          )}
        </div>
      </div>
    </>
  )
}
