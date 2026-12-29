import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import JsBarcode from 'jsbarcode'
import { fetchOrder } from '../lib/data'
import { fmt, fdate, num } from '../lib/format'
import { downloadReceiptPdf } from '../lib/receiptPdf'

// BN LOGISTICS & CARGO INC — RECEIPT V8.4.0
// In trình duyệt và PDF đều ép 1 trang Letter. Dùng .print-mode/.print-keep (bỏ :has()).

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

  #
