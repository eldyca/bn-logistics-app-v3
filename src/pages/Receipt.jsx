import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import JsBarcode from 'jsbarcode'
import { fetchOrder } from '../lib/data'
import { fmt, fdate, num } from '../lib/format'
import { downloadReceiptPdf } from '../lib/receiptPdf'

// BN LOGISTICS & CARGO INC — RECEIPT V8.3.3
// Chuyển tiền: in từ PDF. Cargo: PDF hoặc in trực tiếp với Auto Fit.

const RECEIPT_CSS = `
  #receipt-sheet .rcpt-grid,
  #receipt-sheet .crc-detail-table,
  #receipt-sheet .crc-grand-table {
    width: 100% !important;
    max-width: 100% !important;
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
    min-width: 0 !important;
    max-height: none !important;
    padding: 5px 6px !important;
    white-space: normal !important;
    overflow-wrap: anywhere !important;
    word-break: normal !important;
    border: 1px solid #000 !important;
    vertical-align: top !important;
    line-height: 1.3 !important;
  }

  #receipt-sheet .rcpt-grid th,
  #receipt-sheet .rcpt-grid td {
    width: 50% !important;
  }

  #receipt-sheet .rcpt-grid th {
    text-align: center !important;
    background: transparent !important;
    color: #000 !important;
  }

  #receipt-sheet .rcpt-metarow td,
  #receipt-sheet .rcpt-copymeta td,
  #receipt-sheet .rcpt-line,
  #receipt-sheet .rcpt-signs td {
    height: auto !important;
    white-space: normal !important;
    overflow-wrap: anywhere !important;
    word-break: normal !important;
  }

  #receipt-sheet .rcpt-line {
    display: block !important;
    box-sizing: border-box !important;
    width: 100% !important;
    min-width: 0 !important;
    max-height: none !important;
    line-height: 1.4 !important;
  }

  #receipt-sheet .rcpt-line .lk,
  #receipt-sheet .rcpt-line .lv {
    display: inline !important;
    white-space: pre-wrap !important;
    overflow-wrap: anywhere !important;
    word-break: normal !important;
  }

  #receipt-sheet .rcpt-signs {
    table-layout: fixed !important;
    width: 100% !important;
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
    min-width: 0 !important;
    width: auto !important;
    max-width: 100% !important;
  }

  #receipt-sheet .crc-co,
  #receipt-sheet .crc-head-right,
  #receipt-sheet .crc-co-name,
  #receipt-sheet .crc-code,
  #receipt-sheet .crc-emp,
  #receipt-sheet .crc-msg {
    white-space: normal !important;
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
    border: 0.75px solid #555 !important;
    box-sizing: border-box !important;
    min-width: 0 !important;
    height: auto !important;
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
    font-weight: bold !important;
    font-size: 1.2em !important;
    padding: 8px !important;
    vertical-align: middle !important;
    border: 0.75px solid #555 !important;
  }

  #receipt-sheet .crc-grand-table td:last-child {
    text-align: right !important;
  }

  #receipt-sheet .crc .crc-signs,
  #receipt-sheet .crc .crc-signs tbody,
  #receipt-sheet .crc .crc-signs tr {
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
  }

  #receipt-sheet .crc .crc-signs td {
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    padding: 3mm 2mm 1mm !important;
    text-align: center !important;
    vertical-align: bottom !important;
    border: none !important;
  }

  #receipt-sheet .crc .rcpt-sigline,
  #receipt-sheet .crc .rcpt-decl,
  #receipt-sheet .crc .crc-signs td::before,
  #receipt-sheet .crc .crc-signs td::after {
    display: none !important;
    content: none !important;
    border: none !important;
  }

  #receipt-sheet .crc-copy {
    box-sizing: border-box !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    height: auto !important;
    margin: 8px 0 0 !important;
    padding: 0 !important;
  }

  #receipt-sheet .crc-copy .rcpt-copydiv {
    font-size: 12px !important;
    font-weight: bold !important;
    margin: 4px 0 !important;
    text-align: center !important;
    gap: 0 !important;
    min-height: 1em !important;
  }

  #receipt-sheet .crc-copy .rcpt-copydiv::before,
  #receipt-sheet .crc-copy .rcpt-copydiv::after {
    border-top: 1px dashed #777 !important;
  }

  #receipt-sheet .crc-copy .rcpt-copymeta {
    width: 100% !important;
    max-width: 100% !important;
    table-layout: fixed !important;
    border-collapse: collapse !important;
    border: none !important;
    margin: 3px 0 !important;
  }

  #receipt-sheet .crc-copy .rcpt-copymeta td {
    font-size: 11px !important;
    line-height: 1.1 !important;
    padding: 2px !important;
    border: none !important;
    vertical-align: top !important;
  }
`

const CARGO_LAYOUT_CSS = `
  #receipt-sheet {
    --bn-fit: 0.85;
    --bn-print-width: 7.15in;
    display: block !important;
    box-sizing: border-box !important;
    width: var(--bn-print-width) !important;
    max-width: 100% !important;
    min-width: 0 !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 auto !important;
    padding: 0 !important;
    position: static !important;
    inset: auto !important;
    overflow: visible !important;
    transform: none !important;
    translate: none !important;
    scale: none !important;
    zoom: 1 !important;
    contain: none !important;
    clip: auto !important;
    clip-path: none !important;
    border: none !important;
    box-shadow: none !important;
    background: #fff !important;
    color: #000 !important;
  }

  #receipt-sheet * {
    box-sizing: border-box !important;
    color: #000 !important;
    white-space: normal !important;
    overflow-wrap: anywhere !important;
    word-break: normal !important;
    -webkit-text-size-adjust: none !important;
    text-size-adjust: none !important;
  }

  #receipt-sheet#receipt-sheet .crc,
  #receipt-sheet#receipt-sheet .crc-rows,
  #receipt-sheet#receipt-sheet .crc-copy {
    display: flow-root !important;
    position: static !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: visible !important;
    break-before: auto !important;
    break-after: auto !important;
    break-inside: auto !important;
    page-break-before: auto !important;
    page-break-after: auto !important;
    page-break-inside: auto !important;
  }

  #receipt-sheet#receipt-sheet .crc {
    border: none !important;
    font-family: "Times New Roman", serif !important;
    font-size: calc(10pt * var(--bn-fit)) !important;
    line-height: 1.08 !important;
    letter-spacing: normal !important;
  }

  #receipt-sheet#receipt-sheet .crc table {
    display: table !important;
    width: 100% !important;
    max-width: 100% !important;
    table-layout: fixed !important;
    border-collapse: collapse !important;
    border-spacing: 0 !important;
    font-family: "Times New Roman", serif !important;
  }

  #receipt-sheet#receipt-sheet .crc tbody {
    display: table-row-group !important;
  }

  #receipt-sheet#receipt-sheet .crc tr {
    display: table-row !important;
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }

  #receipt-sheet#receipt-sheet .crc td {
    display: table-cell !important;
  }

  #receipt-sheet#receipt-sheet .crc table,
  #receipt-sheet#receipt-sheet .crc tbody,
  #receipt-sheet#receipt-sheet .crc tr,
  #receipt-sheet#receipt-sheet .crc td {
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
  }

  #receipt-sheet .crc colgroup {
    display: table-column-group !important;
  }

  #receipt-sheet .crc col {
    display: table-column !important;
  }

  #receipt-sheet .crc b,
  #receipt-sheet .crc strong {
    font-size: inherit !important;
    line-height: inherit !important;
    font-weight: bold !important;
  }

  #receipt-sheet#receipt-sheet .crc-head {
    display: grid !important;
    grid-template-columns: minmax(0, 60%) minmax(0, 1fr) !important;
    gap: calc(2mm * var(--bn-fit)) !important;
    align-items: start !important;
    width: 100% !important;
    max-width: 100% !important;
    height: auto !important;
    min-height: 0 !important;
    margin: 0 0 calc(0.8mm * var(--bn-fit)) !important;
    padding: 0 !important;
    position: static !important;
    overflow: visible !important;
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }

  #receipt-sheet .crc-co,
  #receipt-sheet .crc-head-right {
    width: auto !important;
    max-width: 100% !important;
    min-width: 0 !important;
    height: auto !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    position: static !important;
    overflow: visible !important;
  }

  #receipt-sheet .crc-head-right {
    text-align: right !important;
  }

  #receipt-sheet .crc-co-name {
    font-size: calc(14pt * var(--bn-fit)) !important;
    font-weight: bold !important;
    line-height: 1.08 !important;
    margin: 0 0 calc(0.4mm * var(--bn-fit)) !important;
    padding: 0 !important;
  }

  #receipt-sheet .crc-code {
    font-size: calc(11pt * var(--bn-fit)) !important;
    font-weight: bold !important;
    line-height: 1.08 !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  #receipt-sheet .crc-co-addr,
  #receipt-sheet .crc-date,
  #receipt-sheet .crc-emp {
    font-size: calc(9pt * var(--bn-fit)) !important;
    line-height: 1.05 !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  #receipt-sheet .crc-co-addr {
    line-height: 1.08 !important;
  }

  #receipt-sheet .crc-barcode {
    max-width: calc(60mm * var(--bn-fit)) !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 0 calc(0.4mm * var(--bn-fit)) auto !important;
    padding: 0 !important;
    overflow: visible !important;
  }

  #receipt-sheet#receipt-sheet .crc-rows {
    padding: calc(0.3mm * var(--bn-fit)) !important;
    border: 0.75px solid #777 !important;
  }

  #receipt-sheet#receipt-sheet .crc-detail-table {
    margin: 0 !important;
    padding: 0 !important;
    border: 0.75px solid #777 !important;
  }

  #receipt-sheet#receipt-sheet .crc-detail-table td,
  #receipt-sheet#receipt-sheet .crc-copy .crc-detail-table td {
    font-size: calc(10pt * var(--bn-fit)) !important;
    line-height: 1.05 !important;
    padding: calc(0.4mm * var(--bn-fit)) calc(1mm * var(--bn-fit)) !important;
    border: 0.75px solid #777 !important;
    text-align: left !important;
    vertical-align: middle !important;
  }

  #receipt-sheet#receipt-sheet .crc-grand-table {
    margin: calc(0.5mm * var(--bn-fit)) 0 !important;
    padding: 0 !important;
    border: 0.75px solid #555 !important;
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }

  #receipt-sheet#receipt-sheet .crc-grand-table td,
  #receipt-sheet#receipt-sheet .crc-copy .crc-grand-table td {
    font-size: calc(12pt * var(--bn-fit)) !important;
    font-weight: bold !important;
    line-height: 1.05 !important;
    padding: calc(0.6mm * var(--bn-fit)) !important;
    border: 0.75px solid #555 !important;
    vertical-align: middle !important;
  }

  #receipt-sheet#receipt-sheet .crc-signs,
  #receipt-sheet#receipt-sheet .crc-copy .crc-signs {
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }

  #receipt-sheet#receipt-sheet .crc-signs td,
  #receipt-sheet#receipt-sheet .crc-copy .crc-signs td {
    padding: 3mm 2mm 0.5mm !important;
    border: none !important;
    font-size: calc(9pt * var(--bn-fit)) !important;
    line-height: 1 !important;
    text-align: center !important;
    vertical-align: bottom !important;
    background: transparent !important;
    box-shadow: none !important;
  }

  #receipt-sheet .crc-note,
  #receipt-sheet .crc-note-sub,
  #receipt-sheet .crc-policy-ttl,
  #receipt-sheet .crc-policy,
  #receipt-sheet .crc-bullet,
  #receipt-sheet .crc-cert,
  #receipt-sheet .crc-msg {
    line-height: 1.05 !important;
    padding: 0 !important;
  }

  #receipt-sheet .crc-note {
    font-size: calc(10pt * var(--bn-fit)) !important;
    font-weight: bold !important;
    text-align: center !important;
    margin: calc(0.6mm * var(--bn-fit)) 0 calc(0.2mm * var(--bn-fit)) !important;
  }

  #receipt-sheet .crc-note-sub {
    font-size: calc(8.5pt * var(--bn-fit)) !important;
    font-style: italic !important;
    text-align: center !important;
    margin: calc(0.2mm * var(--bn-fit)) 0 !important;
  }

  #receipt-sheet .crc-policy-ttl {
    font-size: calc(10.5pt * var(--bn-fit)) !important;
    font-weight: bold !important;
    text-align: center !important;
    margin: calc(0.4mm * var(--bn-fit)) 0 !important;
    break-after: avoid !important;
  }

  #receipt-sheet .crc-policy {
    display: block !important;
    width: 100% !important;
    min-width: 0 !important;
    max-width: 100% !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    font-size: calc(9pt * var(--bn-fit)) !important;
    text-align: justify !important;
    margin: calc(0.2mm * var(--bn-fit)) 0 !important;
    overflow: visible !important;
    orphans: 2;
    widows: 2;
  }

  #receipt-sheet .crc-bullet {
    font-size: calc(9pt * var(--bn-fit)) !important;
    margin: calc(0.1mm * var(--bn-fit)) 0 !important;
    padding-left: calc(1.2mm * var(--bn-fit)) !important;
  }

  #receipt-sheet .crc-cert {
    font-size: calc(8.5pt * var(--bn-fit)) !important;
    font-weight: bold !important;
    text-align: center !important;
    margin: calc(0.4mm * var(--bn-fit)) 0 !important;
    break-inside: avoid !important;
  }

  #receipt-sheet .crc-msg {
    font-size: calc(9pt * var(--bn-fit)) !important;
    margin: calc(0.3mm * var(--bn-fit)) 0 !important;
  }

  #receipt-sheet#receipt-sheet .crc-copy {
    margin: calc(0.8mm * var(--bn-fit)) 0 0 !important;
  }

  #receipt-sheet .crc-copy .rcpt-copydiv {
    font-size: calc(10pt * var(--bn-fit)) !important;
    line-height: 1 !important;
    margin: calc(0.4mm * var(--bn-fit)) 0 !important;
    padding: 0 !important;
    break-after: avoid !important;
  }

  #receipt-sheet#receipt-sheet .crc-copy .rcpt-copymeta {
    border: none !important;
    margin: 0 0 calc(0.3mm * var(--bn-fit)) !important;
    padding: 0 !important;
  }

  #receipt-sheet#receipt-sheet .crc-copy .rcpt-copymeta td {
    font-size: calc(9pt * var(--bn-fit)) !important;
    line-height: 1.05 !important;
    padding: calc(0.2mm * var(--bn-fit)) !important;
    border: none !important;
  }
`

const CARGO_PRINT_CSS = `
  @media print {
    @page {
      size: letter portrait;
      margin: 8mm;
    }

    html,
    body,
    body :has(#receipt-sheet) {
      display: block !important;
      box-sizing: border-box !important;
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      margin: 0 !important;
      padding: 0 !important;
      position: static !important;
      inset: auto !important;
      overflow: visible !important;
      transform: none !important;
      translate: none !important;
      scale: none !important;
      zoom: 1 !important;
      clip: auto !important;
      clip-path: none !important;
      contain: none !important;
      break-before: auto !important;
      break-after: auto !important;
      break-inside: auto !important;
      page-break-before: auto !important;
      page-break-after: auto !important;
      page-break-inside: auto !important;
      border: none !important;
      box-shadow: none !important;
      background: #fff !important;
    }

    body > :not(:has(#receipt-sheet)):not(#receipt-sheet),
    body :has(#receipt-sheet) > :not(:has(#receipt-sheet)):not(#receipt-sheet),
    .no-print,
    .receipt-actions,
    #receipt-fit-sheet {
      display: none !important;
    }

    ${CARGO_LAYOUT_CSS}

    #receipt-sheet,
    #receipt-sheet * {
      visibility: visible !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  }
`

function prepareCargoPrint() {
  const sheet = document.getElementById('receipt-sheet')
  if (!sheet?.querySelector('.crc')) return

  const isIOS =
    /iPhone|iPad|iPod/i.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  const printWidth = isIOS ? 7.15 : 7.75
  const availableHeight = (isIOS ? 8.65 : 9.75) * 96
  const minimumScale = 0.65
  const maximumScale = isIOS ? 0.88 : 1.02
  let chosenScale = isIOS ? 0.85 : 0.95

  const clone = sheet.cloneNode(true)
  const style = document.createElement('style')

  clone.id = 'receipt-fit-sheet'
  clone.removeAttribute('style')
  clone.setAttribute('aria-hidden', 'true')
  clone.style.setProperty('position', 'fixed', 'important')
  clone.style.setProperty('left', '-30000px', 'important')
  clone.style.setProperty('top', '0', 'important')
  clone.style.setProperty('visibility', 'hidden', 'important')
  clone.style.setProperty('pointer-events', 'none', 'important')
  clone.style.setProperty('width', `${printWidth}in`, 'important')
  clone.style.setProperty('max-width', `${printWidth}in`, 'important')

  style.textContent = (RECEIPT_CSS + CARGO_LAYOUT_CSS)
    .replace(/#receipt-sheet/g, '#receipt-fit-sheet')

  try {
    document.head.appendChild(style)
    document.body.appendChild(clone)

    function measure(scale) {
      clone.style.setProperty('--bn-fit', String(scale))
      return Math.max(
        clone.scrollHeight,
        clone.getBoundingClientRect().height,
        clone.querySelector('.crc')?.getBoundingClientRect().height || 0,
      )
    }

    const minimumHeight = measure(minimumScale)

    if (minimumHeight > 0 && Number.isFinite(minimumHeight)) {
      if (minimumHeight > availableHeight) {
        chosenScale = minimumScale
      } else if (measure(maximumScale) <= availableHeight) {
        chosenScale = maximumScale
      } else {
        let low = minimumScale
        let high = maximumScale

        for (let i = 0; i < 14; i++) {
          const middle = (low + high) / 2

          if (measure(middle) <= availableHeight) {
            low = middle
          } else {
            high = middle
          }
        }

        chosenScale = Math.floor(low * 1000) / 1000
      }
    }
  } catch (error) {
    console.error('Cargo receipt auto fit:', error)
  } finally {
    clone.remove()
    style.remove()
  }

  sheet.style.setProperty('--bn-fit', String(chosenScale))
  sheet.style.setProperty('--bn-print-width', `${printWidth}in`)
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
    paras: [
      {
        en: true,
        text: 'The sender is entitled to a refund if, within 10 days after the Company receives the sender’s funds, the Company fails to transfer the money or fails to deliver it to the designated recipient, unless the sender has provided other instructions.',
      },
      {
        en: false,
        text: 'Người gửi sẽ được hoàn lại tiền nếu trong vòng 10 ngày kể từ ngày Công Ty nhận tiền của quý vị mà không chuyển được số tiền đó hoặc không giao được cho người nhận mà quý vị đã yêu cầu, trừ khi người gửi có yêu cầu khác.',
      },
      {
        en: true,
        text: 'If the funds have not been transferred in accordance with the sender’s instructions, the sender has the right to request a refund. To receive the refund, the sender must present the original receipt at the Company’s office.',
      },
      {
        en: false,
        text: 'Khi số tiền chưa được chuyển giao theo yêu cầu của người gửi, người gửi có quyền yêu cầu hoàn lại tiền. Để nhận lại tiền, người gửi phải mang biên nhận gốc đến văn phòng Công Ty.',
      },
    ],
  },
  {
    en: "SENDER'S RIGHT TO CANCEL AND RECEIVE A REFUND",
    vi: 'QUYỀN CỦA NGƯỜI GỬI ĐỐI VỚI VIỆC HỦY GIAO DỊCH VÀ HOÀN TIỀN',
    paras: [
      {
        en: true,
        text: 'You may cancel the transaction and receive a full refund within thirty (30) minutes of payment, unless the funds have already been received by the beneficiary or deposited into an account.',
      },
      {
        en: false,
        text: 'Quý vị có thể hủy giao dịch và được hoàn lại toàn bộ số tiền trong vòng ba mươi (30) phút kể từ thời điểm thanh toán, trừ khi khoản tiền đó đã được người nhận nhận hoặc đã được ghi có vào tài khoản.',
      },
    ],
  },
  {
    en: 'ERROR RESOLUTION',
    vi: 'GIẢI QUYẾT SAI SÓT',
    paras: [
      {
        en: true,
        text: 'If you believe there is an error in your transaction, please contact us at (626) 885-8259 within forty-eight (48) hours.',
      },
      {
        en: false,
        text: 'Nếu quý vị cho rằng có sai sót trong giao dịch của mình, vui lòng liên hệ với chúng tôi qua số điện thoại (626) 885-8259 trong vòng bốn mươi tám (48) giờ.',
      },
    ],
  },
  {
    en: 'PRIVACY POLICY',
    vi: 'CHÍNH SÁCH QUYỀN RIÊNG TƯ',
    paras: [
      {
        en: true,
        text: 'We do not disclose any non-public personal or financial information of its customers to third parties, except as permitted by law or as necessary to process and complete transactions requested and authorized by the customer.',
      },
      {
        en: false,
        text: 'Chúng tôi không tiết lộ bất kỳ thông tin cá nhân hoặc thông tin tài chính không công khai nào của khách hàng cho bên thứ ba, ngoại trừ các trường hợp được pháp luật cho phép hoặc cần thiết để xử lý và thực hiện giao dịch mà quý khách đã yêu cầu và cho phép.',
      },
    ],
  },
]

const CARGO_POLICY = [
  {
    n: '1. CLIENT RESPONSIBILITY',
    t: "Client(s) must advise the company about the content's condition before it is packaged by the company in order to perform its services safely and efficiently. CLIENT(s) must provide the company with a receipt of any electronic or high valued ($100+) package. Client(s) must inform the recipient to check the package in the presence of an employee. The client must inform the company regarding any information about their contents in due time to enable the required services to be performed effectively.",
    b: [],
  },
  {
    n: '2. BN LOGISTICS & CARGO INC RESPONSIBILITY',
    t: 'The company warrants that its services shall be performed in a professional manner and will abide by the Homeland Security rules and regulations. BN Logistics & Cargo INC reserves the right to refuse service under any circumstances.',
    b: [
      'Attending employees shall inspect the package when the company receives the package from either the client or a third party, which is associated with the client.',
      'BN Logistics & Cargo INC reserves the right to inspect the package for any reason.',
      'The company is NOT responsible for: (1) unlisted products or items, (2) perishable items (glass, ornaments, foods, etc.), (3) fake or real jewelry, or (4) lost or stolen items that are not listed upon delivery.',
      'BN Logistics & Cargo INC offers insurance of 5% of the total gross receipts of claimed contents. The company strongly encourages its clients to purchase insurance for high valued items.',
    ],
  },
  {
    n: '3.',
    t: 'BN Logistics & Cargo INC will only reimburse with the maximum $150.00 (included shipping fee) for lost or stolen packages. Only insured packages will be covered 100% of claimed receipts and shipping fees if the packages are lost or stolen only.',
    b: [
      'BN Logistics & Cargo INC is NOT reliable for any damages to items and insured packages that occur during transit.',
    ],
  },
]

function Line({ label, value }) {
  return (
    <div className="rcpt-line">
      <span className="lk">{label}:</span>{' '}
      <span className="lv">{value ?? ''}</span>
    </div>
  )
}

function MoneyParties({ order, isBank, senderAddr, recvAddr }) {
  const { sender, ben, bank, tx } = order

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
            <Line label="Full Name (Họ tên)" value={`${sender.first} ${sender.last}`.trim()} />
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
            <Line label="Full Name (Họ tên)" value={`${ben.first} ${ben.last}`.trim()} />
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
  const isBank = (order.ben.delivery || '').includes('Chuyển khoản')
  const parties = { order, isBank, senderAddr, recvAddr }

  return (
    <>
      <div className="rcpt-head">
        <div className="rcpt-bigttl">CUSTOMER RECEIPT</div>

        <table className="rcpt-metarow">
          <tbody>
            <tr>
              <td><b>Order No:</b> {order.code}</td>
              <td><b>Date / Ngày:</b> {fdate(order.createdAt)}</td>
              <td><b>Status:</b> {STATUS_BI[order.status] || order.status}</td>
              <td><b>Employee / Nhân viên:</b> {order.employee || '—'}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <MoneyParties {...parties} />
      <MoneySigns />

      <div className="rcpt-legal">
        {LEGAL.map((section) => (
          <div className="rcpt-legal-sec" key={section.en}>
            <div className="rcpt-legal-ttl">
              {section.en} / {section.vi}
            </div>
            {section.paras.map((paragraph) => (
              <div
                className={paragraph.en ? 'rcpt-legal-en' : 'rcpt-legal-vi'}
                key={paragraph.text}
              >
                {paragraph.text}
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
            <td><b>Date / Ngày:</b> {fdate(order.createdAt)}</td>
            <td><b>Employee / Nhân viên:</b> {order.employee || '—'}</td>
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

      const width = parseFloat(svg.getAttribute('width'))
      const height = parseFloat(svg.getAttribute('height'))

      if (width > 0 && height > 0) {
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
      }

      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
    } catch {
      // Mã đơn vẫn hiển thị dưới dạng chữ.
    }
  }, [value])

  return <svg ref={ref} className="crc-barcode" />
}

function savedNumber(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  if (typeof value === 'string' && !value.trim()) return null

  const clean = typeof value === 'string'
    ? value.trim().replace(/,/g, '')
    : value

  const number = Number(clean)
  return Number.isFinite(number) ? number : null
}

function cargoAmounts(cargo, items) {
  const weight = savedNumber(cargo.weight)
  const perLb = savedNumber(cargo.freightPerLb)
  const legacyFreight = savedNumber(cargo.freight)

  const freight = weight !== null && perLb !== null
    ? weight * perLb
    : legacyFreight

  const rate = perLb ?? (freight !== null && weight > 0 ? freight / weight : null)

  const hasDeclaredValues =
    Array.isArray(cargo.items) &&
    items.every((item) =>
      savedNumber(item.qty) !== null && savedNumber(item.price) !== null
    )

  const declared = hasDeclaredValues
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

function CargoReceipt({ order, recvAddr }) {
  const cargo = order.cargo || {}
  const items = Array.isArray(cargo.items) ? cargo.items : []

  const {
    weight,
    rate,
    freight,
    declared,
    surcharge,
    insurance,
    grandTotal,
  } = cargoAmounts(cargo, items)

  const cargoDescription = String(cargo.desc || '').trim()
  const shipper = `${order.sender.first} ${order.sender.last}`.trim()
  const consignee = `${order.ben.first} ${order.ben.last}`.trim()
  const serviceText = String(cargo.service || '').split(' - ')[0].trim()

  function show(value) {
    return value == null || String(value).trim() === '' ? '—' : value
  }

  function usd(value) {
    return value == null ? 'Chưa có dữ liệu' : '$' + fmt(value)
  }

  function renderDetails() {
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
              <td colSpan={2}>Người gửi: <b>{show(shipper)}</b></td>
              <td>Số ĐT: <b>{show(order.sender.phone)}</b></td>
            </tr>
            <tr>
              <td colSpan={2}>Người nhận: <b>{show(consignee)}</b></td>
              <td>Số ĐT: <b>{show(order.ben.phone)}</b></td>
            </tr>
            <tr>
              <td colSpan={3}>Địa chỉ: <b>{show(recvAddr)}</b></td>
            </tr>
            <tr>
              <td colSpan={3}>Mô tả hàng hoá: <b>{cargoDescription || '—'}</b></td>
            </tr>
            <tr>
              <td colSpan={2}>Loại dịch vụ: <b>{show(serviceText)}</b></td>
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
          <div className="crc-date">{fdate(order.createdAt)}</div>
          <div className="crc-emp">
            Nhân viên nhận đơn:{' '}{order.employee || '—'}
          </div>
        </div>
      </div>

      {renderDetails()}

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
        <div className="crc-policy" key={policy.n}>
          <b>{policy.n}{policy.n.endsWith('.') ? '' : ':'}</b>{' '}
          {policy.t}
          {policy.b.map((bullet) => (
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
              <td><b>Ngày:</b> {fdate(order.createdAt)}</td>
              <td><b>Nhân viên:</b> {order.employee || '—'}</td>
            </tr>
          </tbody>
        </table>

        {renderDetails()}
      </div>
    </div>
  )
}

export default function Receipt() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [order, setOrder] = useState(null)
  const [err, setErr] = useState(null)
  const [pdfError, setPdfError] = useState('')
  const [isPreparingPdf, setIsPreparingPdf] = useState(false)

  useEffect(() => {
    let active = true

    setOrder(null)
    setErr(null)
    setPdfError('')

    fetchOrder(id)
      .then((data) => {
        if (active) setOrder(data)
      })
      .catch((error) => {
        if (active) setErr(error.message || String(error))
      })

    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    if (order?.orderType !== 'cargo') return

    const frame = window.requestAnimationFrame(prepareCargoPrint)
    return () => window.cancelAnimationFrame(frame)
  }, [order])

  if (err) return <div className="banner err">{err}</div>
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

  async function handlePdf() {
    setPdfError('')
    setIsPreparingPdf(true)

    try {
      await downloadReceiptPdf({ order })
    } catch (error) {
      console.error('Receipt PDF:', error)
      setPdfError('Không mở được PDF. Anh thử bấm Tải / In PDF lại.')
    } finally {
      setIsPreparingPdf(false)
    }
  }

  function handleCargoBrowserPrint() {
    prepareCargoPrint()
    window.print()
  }

  return (
    <>
      <style>{RECEIPT_CSS + (isCargo ? CARGO_PRINT_CSS : '')}</style>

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
          disabled={isPreparingPdf}
        >
          {isPreparingPdf ? 'Đang tạo PDF…' : 'Tải / In PDF (1 trang Letter)'}
        </button>

        {isCargo && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleCargoBrowserPrint}
            title="In US Letter — Auto Fit"
          >
            In bằng trình duyệt
          </button>
        )}
      </div>

      {pdfError && (
        <div className="banner err no-print" role="alert">
          {pdfError}
        </div>
      )}

      <div className="rcpt-scroll">
        <div
          id="receipt-sheet"
          className={isCargo ? 'rcpt-page' : 'rcpt-page money-receipt'}
        >
          {isCargo ? (
            <CargoReceipt order={order} recvAddr={recvAddr} />
          ) : (
            <MoneyReceipt
              order={order}
              senderAddr={senderAddr}
              recvAddr={recvAddr}
            />
          )}
        </div>
      </div>
    </>
  )
}
