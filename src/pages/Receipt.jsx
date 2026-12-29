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

      <div className="rcpt-copydiv" aria-hidden="true" />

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
