const MONEY_BROWSER_PRINT_CSS = `
  @media print {
    @page {
      size: letter portrait;
      margin: 8mm;
    }

    html,
    body {
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
      background: #fff !important;
    }

    /* ---- Cơ chế ẩn app shell: dựa trên class, KHÔNG dùng :has() ---- */
    .print-mode body > *:not(.print-keep),
    .print-mode body .print-hide {
      display: none !important;
    }

    .print-mode body .print-keep {
      display: block !important;
      position: static !important;
      inset: auto !important;
      box-sizing: border-box !important;
      width: 100% !important;
      max-width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
      transform: none !important;
      contain: none !important;
      background: transparent !important;
      break-before: auto !important;
      break-after: auto !important;
      break-inside: auto !important;
    }

    .no-print {
      display: none !important;
    }

    /* ---- Bản thân tờ receipt ---- */
    #receipt-sheet.money-receipt {
      display: block !important;
      position: static !important;
      box-sizing: border-box !important;
      width: 100% !important;
      max-width: 7.6in !important;      /* buffer an toàn so với 7.87in khả dụng */
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      margin: 0 auto !important;
      padding: 0 !important;
      border: 0 !important;
      box-shadow: none !important;
      overflow: visible !important;
      transform: none !important;
      background: #fff !important;
      font: 8.25pt/1.12 "Times New Roman", Times, serif !important;
      print-color-adjust: exact !important;
      -webkit-print-color-adjust: exact !important;
    }

    #receipt-sheet.money-receipt,
    #receipt-sheet.money-receipt * {
      visibility: visible !important;
      color: #000 !important;
      box-sizing: border-box !important;
      -webkit-text-size-adjust: none !important;
      text-size-adjust: none !important;
    }

    #receipt-sheet.money-receipt :is(
      .rcpt-head, .rcpt-legal, .rcpt-legal-sec,
      .rcpt-copydiv, table, tbody, tr, th, td, .rcpt-line
    ) {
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
      font-size: 14pt !important;
      line-height: 1.1 !important;
      letter-spacing: normal !important;
      text-align: center !important;
    }

    #receipt-sheet.money-receipt table {
      width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      table-layout: fixed !important;
      border-collapse: collapse !important;
      border-spacing: 0 !important;
    }

    #receipt-sheet.money-receipt :is(.rcpt-metarow, .rcpt-copymeta) td {
      padding: 0.5mm 0.7mm !important;
      font-size: 7.75pt !important;
      line-height: 1.08 !important;
      text-align: left !important;
      width: auto !important;            /* để fixed-layout tự chia, không hardcode % */
    }

    #receipt-sheet.money-receipt .rcpt-grid :is(th, td) {
      padding: 0.55mm 0.85mm !important;
      font-size: 8.25pt !important;
      line-height: 1.08 !important;
    }

    #receipt-sheet.money-receipt .rcpt-grid th {
      font-size: 9pt !important;
    }

    #receipt-sheet.money-receipt .rcpt-line {
      margin: 0 !important;
      padding: 0 !important;
      font-size: 8.25pt !important;
      line-height: 1.12 !important;
    }

    #receipt-sheet.money-receipt .rcpt-line :is(.lk, .lv) {
      display: inline !important;
      font-size: inherit !important;
      line-height: inherit !important;
      white-space: normal !important;
      overflow-wrap: anywhere !important;
    }

    #receipt-sheet.money-receipt .rcpt-signs {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }

    #receipt-sheet.money-receipt .rcpt-signs td {
      padding: 0 1.75mm 0.8mm !important;
      font-size: 7.75pt !important;
      line-height: 1.08 !important;
      text-align: left !important;
    }

    #receipt-sheet.money-receipt .rcpt-sigline {
      display: block !important;
      width: 100% !important;
      height: 0 !important;
      min-height: 0 !important;
      max-height: 0 !important;
      margin: 5mm 0 0.6mm !important;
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
      orphans: 2 !important;
      widows: 2 !important;
    }

    #receipt-sheet.money-receipt .rcpt-legal-sec {
      margin: 0 0 0.55mm !important;
      padding: 0 !important;
      orphans: 2 !important;
      widows: 2 !important;
    }

    #receipt-sheet.money-receipt .rcpt-legal-ttl {
      margin: 0 0 0.2mm !important;
      padding: 0 !important;
      font-size: 8pt !important;
      font-weight: bold !important;
      line-height: 1.08 !important;
    }

    #receipt-sheet.money-receipt :is(.rcpt-legal-en, .rcpt-legal-vi) {
      margin: 0 0 0.2mm !important;
      padding: 0 !important;
      font-size: 7.75pt !important;
      line-height: 1.16 !important;      /* nới leading cho dễ đọc */
      text-align: left !important;
      orphans: 2 !important;
      widows: 2 !important;
    }

    #receipt-sheet.money-receipt .rcpt-copydiv {
      display: flex !important;
      align-items: center !important;
      gap: 2mm !important;
      min-height: 0 !important;
      margin: 0.75mm 0 !important;
      padding: 0 !important;
      font-size: 8pt !important;
      line-height: 1.08 !important;
      break-inside: avoid !important;
      page-break-ins
