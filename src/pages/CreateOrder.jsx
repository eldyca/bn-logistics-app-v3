import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useOrders } from '../context/OrdersContext'
import { useAuth } from '../context/AuthContext'
import { num, fmt } from '../lib/format'
import AddressFields from '../components/AddressFields'
import PayoutAddress from '../components/PayoutAddress'
import CurrencyInput from '../components/CurrencyInput'
import { VN_BANKS } from '../lib/banks'

const NHOM_HANG = [
  'Thực phẩm khô',
  'Quần áo',
  'Mỹ phẩm',
  'Điện tử',
  'Thuốc / Vitamin',
  'Đồ gia dụng',
  'Khác',
]

const BANK_METHOD = 'Chuyển khoản ngân hàng'
const CASH_METHOD = 'Tiền mặt'

// ===== GIÁ TRỊ MẶC ĐỊNH =====

const EMPTY = {
  sender: {
    phone: '',
    first: '',
    last: '',
    middle: '',
    country: 'United States',
    state: '',
    city: '',
    zip: '',
    addr: '',
    msg: '',
    note: '',
  },

  ben: {
    phone: '',
    phone2: '',
    last: '',
    first: '',
    last2: '',
    first2: '',
    country: 'Vietnam',
    state: '',
    city: '',
    zip: '',
    province: '',
    delivery: BANK_METHOD,
    addr: '',
    payoutAddr: '',
  },

  bank: {
    name: '',
    account: '',
    holder: '',
    branch: '',
  },

  tx: {
    send: '0.00',
    rate: '1.00',
    cur: 'VND',
    taxPct: '1',
    feePct: '3',
    pay: 'Tiền mặt',
    memo: '',
  },

  orderType: 'money',

  cargo: {
    service: 'D2D - Door to door',
    pieces: '',
    desc: '',
    goodsType: 'Không có sữa',
    weight: '',
    reason: 'Gifts (Quà tặng)',
    freightPerLb: '0.00',
    goodsValue: '0.00',

    // ===== MẶC ĐỊNH BOX NEW =====
    box: 'New',

    surcharge: '0.00',
    insurance: '0.00',

    // ===== MẶC ĐỊNH BẢO HIỂM 1% =====
    insurancePct: '1',

    // ===== MẶC ĐỊNH TIỀN MẶT =====
    pay: 'Tiền mặt',

    items: [],
    allowMsg: false,
    msg: '',
  },

  employee: '',
  status: 'pending',
}

// ===== KHÔI PHỤC BẢN NHÁP =====

function loadDraft(key) {
  if (!key) return EMPTY

  try {
    const raw = sessionStorage.getItem(key)

    if (!raw) return EMPTY

    const draft = JSON.parse(raw)

    if (!draft || typeof draft !== 'object') {
      return EMPTY
    }

    return {
      ...EMPTY,
      ...draft,

      sender: {
        ...EMPTY.sender,
        ...draft.sender,
      },

      ben: {
        ...EMPTY.ben,
        ...draft.ben,
      },

      bank: {
        ...EMPTY.bank,
        ...draft.bank,
      },

      tx: {
        ...EMPTY.tx,
        ...draft.tx,
      },

      cargo: {
        ...EMPTY.cargo,
        ...draft.cargo,

        items: Array.isArray(draft.cargo?.items)
          ? draft.cargo.items
          : [],
      },
    }

  } catch (error) {
    console.error('Load draft:', error)
    return EMPTY
  }
}

// ===== XÓA BẢN NHÁP =====

function clearDraft(key) {
  if (!key) return

  try {
    sessionStorage.removeItem(key)
  } catch (error) {
    console.error('Clear draft:', error)
  }
}

// ===== PHÂN BIỆT TÀI KHOẢN =====

export default function CreateOrder() {
  const { id } = useParams()
  const { user } = useAuth()

  return (
    <CreateOrderForm
      key={JSON.stringify([
        user?.id ?? null,
        id ?? null,
      ])}
    />
  )
}

// ===== FORM CHÍNH =====

function CreateOrderForm() {

  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const {
    orders,
    addOrder,
    updateOrder,
  } = useOrders()

  const {
    user,
    displayName,
  } = useAuth()

  const me = (displayName || '').trim()
  const myUserId = user?.id || null
  const editing = Boolean(id)

  // ===== BẢN NHÁP RIÊNG CHO NHÂN VIÊN =====

  const draftKey = myUserId
    ? `bn-order-draft-${myUserId}`
    : null

  const [form, setForm] = useState(() =>
    editing
      ? EMPTY
      : loadDraft(draftKey)
  )

  const [busy, setBusy] = useState(false)

  const draftSavedRef = useRef(false)

  // ===== TỰ ĐỘNG LƯU BẢN NHÁP =====

  useEffect(() => {

    if (
      editing ||
      !draftKey ||
      draftSavedRef.current
    ) {
      return
    }

    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify(form)
      )
    } catch (error) {
      console.error('Auto save draft:', error)
    }

  }, [form, editing, draftKey])

  // ===== TỰ ĐỘNG TÊN NHÂN VIÊN =====

  useEffect(() => {

    if (editing || !me) return

    setForm((f) =>
      f.employee === me
        ? f
        : { ...f, employee: me }
    )

  }, [me, editing])

  const [sSug, setSSug] = useState([])
  const [sOpen, setSOpen] = useState(false)

  const [rSug, setRSug] = useState([])
  const [rOpen, setROpen] = useState(false)

  const suppressRef = useRef(false)
  const suppressRRef = useRef(false)

  const sFocusRef = useRef(false)
  const rFocusRef = useRef(false)

  // ===== TÌM KHÁCH HÀNG =====

  function matchPeople(side) {

    const p =
      side === 'sender'
        ? form.sender
        : form.ben

    const ph =
      (p.phone || '').trim().toLowerCase()

    const fn =
      (p.first || '').trim().toLowerCase()

    const ln =
      (p.last || '').trim().toLowerCase()

    if (
      ph.replace(/\D/g, '').length < 3 &&
      fn.length < 2 &&
      ln.length < 2
    ) {
      return []
    }

    const seen = new Set()
    const out = []

    for (const o of orders) {

      const x =
        side === 'sender'
          ? o.sender
          : o.ben

      if (!x) continue

      const ok =
        (ph && (x.phone || '').toLowerCase().includes(ph)) ||
        (fn && (x.first || '').toLowerCase().includes(fn)) ||
        (ln && (x.last || '').toLowerCase().includes(ln))

      if (!ok) continue

      const s = o.sender || {}
      const b = o.ben || {}

      const key =
        (s.phone || '') + '|' +
        (s.first || '') + '|' +
        (s.last || '') + '#' +
        (b.phone || '') + '|' +
        (b.first || '') + '|' +
        (b.last || '')

      if (seen.has(key)) continue

      seen.add(key)

      out.push({
        p: x,
        other: side === 'sender' ? b : s,
        order: o,
      })

      if (out.length >= 6) break
    }

    return out
  }

  useEffect(() => {

    if (suppressRef.current) {
      suppressRef.current = false
      return
    }

    const h = setTimeout(() => {

      const rows = matchPeople('sender')

      setSSug(rows)

      setSOpen(
        rows.length > 0 &&
        sFocusRef.current
      )

    }, 300)

    return () => clearTimeout(h)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    form.sender.phone,
    form.sender.first,
    form.sender.last,
  ])

  useEffect(() => {

    if (suppressRRef.current) {
      suppressRRef.current = false
      return
    }

    const h = setTimeout(() => {

      const rows = matchPeople('ben')

      setRSug(rows)

      setROpen(
        rows.length > 0 &&
        rFocusRef.current
      )

    }, 300)

    return () => clearTimeout(h)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    form.ben.phone,
    form.ben.first,
    form.ben.last,
  ])

  function pickPair(order) {

    if (!order) return

    suppressRef.current = true
    suppressRRef.current = true

    const s = order.sender || {}
    const b = order.ben || {}

    setForm((f) => ({

      ...f,

      sender: {
        ...f.sender,
        phone: s.phone || '',
        first: s.first || '',
        last: s.last || '',
        middle: s.middle || '',
        country: s.country || f.sender.country,
        state: s.state || '',
        city: s.city || '',
        zip: s.zip || '',
        addr: s.addr || '',
        msg: s.msg ?? f.sender.msg,
        note: s.note ?? f.sender.note,
      },

      ben: {
        ...f.ben,
        phone: b.phone || '',
        phone2: b.phone2 || '',
        first: b.first || '',
        last: b.last || '',
        country: b.country || f.ben.country,
        state: b.state || '',
        city: b.city || '',
        zip: b.zip || '',
        province: b.province || b.state || '',
        delivery: b.delivery || f.ben.delivery,
        addr: b.addr || '',
        payoutAddr: b.payoutAddr || '',
      },

      bank: order.bank
        ? { ...EMPTY.bank, ...order.bank }
        : f.bank,

    }))

    setSSug([])
    setSOpen(false)

    setRSug([])
    setROpen(false)
  }

  // ===== SỬA ĐƠN HÀNG CŨ =====
  // Không áp dụng mặc định mới vào đơn cũ.

  const loadedEditRef = useRef(false)

  useEffect(() => {

    if (!editing || loadedEditRef.current) return

    const r = orders.find(
      (o) => String(o.id) === String(id)
    )

    if (!r) return

    loadedEditRef.current = true

    suppressRef.current = true
    suppressRRef.current = true

    setForm({

      status: r.status || 'pending',

      orderType: r.orderType || 'money',

      cargo: {
        ...EMPTY.cargo,

        // Giữ nguyên dữ liệu của đơn hàng cũ.
        service: '',
        goodsType: '',
        reason: '',
        box: '',
        insurancePct: '',
        pay: '',

        ...(r.cargo || {}),
      },

      sender: {
        ...EMPTY.sender,
        ...r.sender,
      },

      ben: {
        ...EMPTY.ben,
        ...r.ben,

        delivery:
          [CASH_METHOD, BANK_METHOD].includes(r.ben?.delivery)
            ? r.ben.delivery
            : (
                r.bank?.name
                  ? BANK_METHOD
                  : CASH_METHOD
              ),
      },

      bank: {
        ...EMPTY.bank,
        ...r.bank,
      },

      tx: {
        send: r.tx?.send ?? '0.00',
        rate: r.tx?.rate || 1,
        cur: r.tx?.cur || 'VND',
        taxPct: r.tx?.taxPct ?? 1,
        feePct: r.tx?.feePct ?? 3,
        pay: r.tx?.pay || 'Tiền mặt',
        memo: r.tx?.memo || '',
      },

      employee: r.employee || '',

    })

  }, [id, editing, orders])

  const set = (group, key, value) =>
    setForm((f) => ({

      ...f,

      [group]: {
        ...f[group],
        [key]: value,
      },

    }))

  // ===== KÊ KHAI HÀNG HOÁ =====

  const cargoItems =
    form.cargo.items || []

  const setCargoItems = (items) =>
    set('cargo', 'items', items)

  const addCargoItem = () =>
    setCargoItems([
      ...cargoItems,

      {
        product: '',
        qty: '1',
        price: '0.00',
      },
    ])

  const updateCargoItem = (i, k, v) =>
    setCargoItems(
      cargoItems.map((it, idx) =>
        idx === i
          ? { ...it, [k]: v }
          : it
      )
    )

  const removeCargoItem = (i) =>
    setCargoItems(
      cargoItems.filter((_, idx) => idx !== i)
    )

  const cargoDeclareTotal = cargoItems.reduce(
    (s, it) =>
      s + num(it.qty) * num(it.price),
    0
  )

  // ===== TÍNH PHÍ BẢO HIỂM =====

  const insurancePct =
    Number(form.cargo.insurancePct || 0)

  const useInsurancePct =
    Number.isInteger(insurancePct) &&
    insurancePct >= 1 &&
    insurancePct <= 100

  const cargoInsurance =
    useInsurancePct
      ? Math.round(
          (
            cargoDeclareTotal *
            insurancePct / 100 +
            Number.EPSILON
          ) * 100
        ) / 100

      : num(form.cargo.insurance)

  // ===== TỔNG CƯỚC VẬN CHUYỂN =====

  const cargoFreight =
    num(form.cargo.weight) *
    num(form.cargo.freightPerLb)

  const cargoTotalFee =
    cargoFreight +
    num(form.cargo.surcharge) +
    cargoInsurance

  const cargoTotalCost = cargoTotalFee

  const setInsuranceManual = (v) =>
    setForm((f) => ({

      ...f,

      cargo: {
        ...f.cargo,
        insurance: v,
        insurancePct: '',
      },

    }))

  const setInsurancePct = (v) =>
    setForm((f) => ({

      ...f,

      cargo: {
        ...f.cargo,
        insurancePct: v,

        insurance:
          v === ''
            ? cargoInsurance.toFixed(2)
            : f.cargo.insurance,
      },

    }))

  const setSenderField = (k, v) =>
    set('sender', k, v)

  const setBenField = (k, v) =>
    set('ben', k, v)

  const isBank =
    (form.ben.delivery || '').includes('Chuyển khoản')

  const isMoney =
    form.orderType !== 'cargo'

  const isVnd =
    form.tx.cur === 'VND'

  // ===== TÍNH PHÍ GỬI TIỀN =====

  const computed = useMemo(() => {

    const send = num(form.tx.send)

    const receive =
      form.tx.cur === 'USD'
        ? send
        : send * num(form.tx.rate)

    const tax =
      send * (num(form.tx.taxPct) / 100)

    const fee =
      send * (num(form.tx.feePct) / 100)

    const total = send + tax + fee

    return {
      receive,
      tax,
      fee,
      total,
    }

  }, [form.tx])

  // ===== LƯU ĐƠN HÀNG =====

  async function save() {

    if (busy) return

    if (editing && !loadedEditRef.current) {
      alert('Chưa tải được thông tin đơn hàng.')
      return
    }

    const miss = []

    if (!form.sender.phone.trim()) {
      miss.push(t('order.senderInfo'))
    }

    if (
      !form.sender.first.trim() ||
      !form.sender.last.trim()
    ) {
      miss.push(t('order.firstName'))
    }

    if (!form.sender.addr.trim()) {
      miss.push(t('order.address'))
    }

    if (!form.ben.phone.trim()) {
      miss.push(t('order.receiverInfo'))
    }

    if (
      !form.ben.first.trim() ||
      !form.ben.last.trim()
    ) {
      miss.push(t('order.firstName'))
    }

    if (
      isMoney &&
      num(form.tx.send) <= 0
    ) {
      miss.push(t('order.sendAmount'))
    }

    const employeeName =
      (form.employee || '').trim() || me

    if (!employeeName) {
      miss.push(t('order.employee'))
    }

    if (miss.length) {

      alert(
        t('order.fillRequired') +
        miss.join(', ')
      )

      return
    }

    const payload = {

      status: form.status,

      orderType: form.orderType,

      sender: {
        ...form.sender,
      },

      ben: {
        ...form.ben,
      },

      bank:
        isMoney && isBank
          ? { ...form.bank }
          : {
              name: '',
              account: '',
              holder: '',
              branch: '',
            },

      cargo:
        isMoney
          ? null
          : {
              ...form.cargo,

              insurance: useInsurancePct
                ? cargoInsurance.toFixed(2)
                : form.cargo.insurance,
            },

      tx: {
        send: num(form.tx.send),
        rate: isVnd ? num(form.tx.rate) : 1,
        receive: computed.receive,
        cur: form.tx.cur,
        taxPct: num(form.tx.taxPct),
        feePct: num(form.tx.feePct),
        tax: computed.tax,
        fee: computed.fee,
        pay: form.tx.pay,
        total: computed.total,
        memo: form.tx.memo.trim(),
      },

      employee: employeeName,

      received_by_user_id: myUserId,

      received_by_employee_name: employeeName,

    }

    setBusy(true)

    try {

      if (editing) {

        await updateOrder(id, payload)

        navigate('/receipt/' + id)

      } else {

        const newId = await addOrder(payload)

        draftSavedRef.current = true

        clearDraft(draftKey)

        navigate('/receipt/' + newId)

      }

    } catch (e) {

      alert(e.message || String(e))

    } finally {

      setBusy(false)

    }
  }

  const msgLeft =
    75 - (form.sender.msg?.length || 0)

  return (

    <div className="order-form">

      <div className="viewtitle">
        {editing
          ? t('order.editTitle')
          : t('order.createTitle')}
      </div>

      <div className="viewsub">
        {t('order.subtitle')}
      </div>

      {/* ===== NGƯỜI GỬI ===== */}

      <div className="panel panel--sender">

        <div className="phead">
          {t('order.senderInfo')}
        </div>

        <div className="pbody">

          <div className="field">

            <label>
              {t('order.phone')}{' '}
              <span className="r">*</span>
            </label>

            <div className="ac-wrap">

              <input
                type="tel"
                value={form.sender.phone}
                autoComplete="off"

                onChange={(e) =>
                  set('sender', 'phone', e.target.value)
                }

                onFocus={() => {
                  sFocusRef.current = true

                  if (sSug.length) {
                    setSOpen(true)
                  }
                }}

                onBlur={() => {
                  sFocusRef.current = false

                  setTimeout(
                    () => setSOpen(false),
                    150
                  )
                }}
              />

              {sOpen && sSug.length > 0 && (

                <ul className="ac-list">

                  {sSug.map((s, i) => (

                    <li
                      key={i}
                      className="ac-item"

                      onMouseDown={(e) => {
                        e.preventDefault()
                        pickPair(s.order)
                      }}
                    >

                      <span className="ac-phone">
                        {s.p.phone}
                      </span>

                      <span className="ac-name">
                        {`${s.p.first} ${s.p.last}`.trim()}
                      </span>

                      {(
                        s.other?.first ||
                        s.other?.last ||
                        s.other?.phone
                      ) && (

                        <span className="ac-addr">

                          → Nhận: {
                            `${s.other.first || ''} ${s.other.last || ''}`.trim()
                          }

                          {s.other.phone
                            ? ` (${s.other.phone})`
                            : ''}

                        </span>

                      )}

                    </li>

                  ))}

                </ul>

              )}

            </div>

          </div>

          <div className="grid-3">

            <div className="field tight">

              <label>
                {t('order.lastName')}{' '}
                <span className="r">*</span>
              </label>

              <input
                value={form.sender.last}
                onChange={(e) =>
                  set('sender', 'last', e.target.value)
                }
              />

            </div>

            <div className="field tight">

              <label>
                {t('order.firstName')}{' '}
                <span className="r">*</span>
              </label>

              <input
                value={form.sender.first}
                onChange={(e) =>
                  set('sender', 'first', e.target.value)
                }
              />

            </div>

            <div className="field tight">

              <label>
                {t('order.middleName')}
              </label>

              <input
                value={form.sender.middle}
                onChange={(e) =>
                  set('sender', 'middle', e.target.value)
                }
              />

            </div>

          </div>

          <div style={{ marginTop: 12 }}>

            <AddressFields
              value={form.sender}
              onField={setSenderField}
              idPrefix="s"
            />

          </div>

          <div
            className="field full tight"
            style={{ marginTop: 12 }}
          >

            <label>
              {t('order.message')}
            </label>

            <textarea
              maxLength={75}
              value={form.sender.msg}
              onChange={(e) =>
                set('sender', 'msg', e.target.value)
              }
            />

            <span className="hint">
              {msgLeft} {t('order.charsLeft')}
            </span>

          </div>

          <div
            className="field full tight"
            style={{ marginTop: 12 }}
          >

            <label>
              {t('order.senderNote')}
            </label>

            <textarea
              value={form.sender.note}
              onChange={(e) =>
                set('sender', 'note', e.target.value)
              }
            />

          </div>

        </div>

      </div>

      {/* ===== NGƯỜI NHẬN ===== */}

      <div className="panel panel--receiver">

        <div className="phead">
          {t('order.receiverInfo')}
        </div>

        <div className="pbody">

          <div className="grid">

            <div className="field">

              <label>
                {t('order.phone')}{' '}
                <span className="r">*</span>
              </label>

              <div className="ac-wrap">

                <input
                  type="tel"
                  value={form.ben.phone}
                  autoComplete="off"

                  onChange={(e) =>
                    set('ben', 'phone', e.target.value)
                  }

                  onFocus={() => {

                    rFocusRef.current = true

                    if (rSug.length) {
                      setROpen(true)
                    }

                  }}

                  onBlur={() => {

                    rFocusRef.current = false

                    setTimeout(
                      () => setROpen(false),
                      150
                    )

                  }}
                />

                {rOpen && rSug.length > 0 && (

                  <ul className="ac-list">

                    {rSug.map((s, i) => (

                      <li
                        key={i}
                        className="ac-item"

                        onMouseDown={(e) => {
                          e.preventDefault()
                          pickPair(s.order)
                        }}
                      >

                        <span className="ac-phone">
                          {s.p.phone}
                        </span>

                        <span className="ac-name">
                          {`${s.p.first} ${s.p.last}`.trim()}
                        </span>

                        {(
                          s.other?.first ||
                          s.other?.last ||
                          s.other?.phone
                        ) && (

                          <span className="ac-addr">

                            ← Gửi: {
                              `${s.other.first || ''} ${s.other.last || ''}`.trim()
                            }

                            {s.other.phone
                              ? ` (${s.other.phone})`
                              : ''}

                          </span>

                        )}

                      </li>

                    ))}

                  </ul>

                )}

              </div>

            </div>

            <div className="field">

              <label>
                {t('order.otherPhone')}
              </label>

              <input
                type="tel"
                value={form.ben.phone2}
                onChange={(e) =>
                  set('ben', 'phone2', e.target.value)
                }
              />

            </div>

          </div>

          <div className="grid">

            <div className="field tight">

              <label>
                {t('order.lastName')}{' '}
                <span className="r">*</span>
              </label>

              <input
                value={form.ben.last}
                onChange={(e) =>
                  set('ben', 'last', e.target.value)
                }
              />

            </div>

            <div className="field tight">

              <label>
                {t('order.firstName')}{' '}
                <span className="r">*</span>
              </label>

              <input
                value={form.ben.first}
                onChange={(e) =>
                  set('ben', 'first', e.target.value)
                }
              />

            </div>

          </div>

          <div style={{ marginTop: 12 }}>

            <AddressFields
              value={form.ben}
              onField={setBenField}
              idPrefix="b"
            />

          </div>

          <div
            className="field"
            style={{ marginTop: 14 }}
          >

            <label>
              Loại dịch vụ / Service{' '}
              <span className="r">*</span>
            </label>

            <div className="seg-toggle">

              <button
                type="button"

                className={
                  'seg-btn' +
                  (form.orderType === 'money' ? ' on' : '')
                }

                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    orderType: 'money',
                  }))
                }
              >
                Gửi tiền
              </button>

              <button
                type="button"

                className={
                  'seg-btn' +
                  (form.orderType === 'cargo' ? ' on' : '')
                }

                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    orderType: 'cargo',
                  }))
                }
              >
                Gửi hàng
              </button>

            </div>

          </div>

          {isMoney && (

            <div
              className="field"
              style={{ marginTop: 12 }}
            >

              <label>
                {t('order.deliveryMethod')}
              </label>

              <select
                value={form.ben.delivery}
                onChange={(e) =>
                  set('ben', 'delivery', e.target.value)
                }
              >

                <option>{CASH_METHOD}</option>
                <option>{BANK_METHOD}</option>

              </select>

            </div>

          )}

          {isMoney && !isBank && (

            <div
              className="field full"
              style={{ marginTop: 12 }}
            >

              <label>
                {t('order.payoutAddress')}
              </label>

              <PayoutAddress
                value={form.ben.payoutAddr}
                onChange={(v) =>
                  set('ben', 'payoutAddr', v)
                }
                placeholder="14391 Deanann Pl, Garden Grove, CA 92843"
              />

            </div>

          )}

        </div>

      </div>

      {/* ===== NGÂN HÀNG ===== */}

      {isMoney && isBank && (

        <div className="panel panel--bank">

          <div className="phead">
            {t('order.bankInfo')}
          </div>

          <div className="pbody">

            <div className="field">

              <label>
                {t('order.bankName')}
              </label>

              <input
                list="vn-bank-list"
                value={form.bank.name}
                onChange={(e) =>
                  set('bank', 'name', e.target.value)
                }
                placeholder="Vietcombank"
                autoComplete="off"
              />

              <datalist id="vn-bank-list">

                {VN_BANKS.map((b) => (
                  <option key={b} value={b} />
                ))}

              </datalist>

            </div>

            <div className="grid">

              <div className="field tight">

                <label>
                  {t('order.accountNumber')}
                </label>

                <input
                  inputMode="numeric"
                  value={form.bank.account}
                  onChange={(e) =>
                    set('bank', 'account', e.target.value)
                  }
                />

              </div>

              <div className="field tight">

                <label>
                  {t('order.accountHolder')}
                </label>

                <input
                  value={form.bank.holder}
                  onChange={(e) =>
                    set('bank', 'holder', e.target.value)
                  }
                />

              </div>

            </div>

            <div
              className="field full"
              style={{ marginTop: 12 }}
            >

              <label>
                {t('order.branch')}
              </label>

              <input
                value={form.bank.branch}
                onChange={(e) =>
                  set('bank', 'branch', e.target.value)
                }
              />

            </div>

          </div>

        </div>

      )}

      {/* ===== GỬI TIỀN ===== */}

      {isMoney && (

        <div className="panel panel--tx">

          <div className="phead">
            {t('order.txInfo')}
          </div>

          <div className="pbody">

            <div className="field">

              <label>
                {t('order.sendAmount')}{' '}
                <span className="r">*</span>
              </label>

              <CurrencyInput
                value={form.tx.send}
                onChange={(v) =>
                  set('tx', 'send', v)
                }
                unit="USD"
              />

            </div>

            <div className="grid">

              <div className="field">

                <label>
                  {t('order.receiveCurrency')}
                </label>

                <select
                  value={form.tx.cur}
                  onChange={(e) =>
                    set('tx', 'cur', e.target.value)
                  }
                >

                  <option value="VND">VND</option>
                  <option value="USD">USD</option>

                </select>

              </div>

              {isVnd && (

                <div className="field">

                  <label>
                    {t('order.rate')}
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.0001"
                    value={form.tx.rate}
                    onChange={(e) =>
                      set('tx', 'rate', e.target.value)
                    }
                  />

                </div>

              )}

            </div>

            <div className="field">

              <label>
                {t('order.receiveAmount')}
              </label>

              <CurrencyInput
                value={fmt(computed.receive)}
                unit={form.tx.cur}
                readOnly
              />

            </div>

            <div className="grid">

              <div className="field">

                <label>
                  {t('order.taxPercent')}
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.tx.taxPct}
                  onChange={(e) =>
                    set('tx', 'taxPct', e.target.value)
                  }
                />

              </div>

              <div className="field">

                <label>
                  {t('order.feePercent')}
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.tx.feePct}
                  onChange={(e) =>
                    set('tx', 'feePct', e.target.value)
                  }
                />

              </div>

            </div>

            <div className="grid">

              <div className="field">

                <label>
                  {t('order.tax')}
                </label>

                <input
                  type="text"
                  readOnly
                  value={fmt(computed.tax)}
                />

              </div>

              <div className="field">

                <label>
                  {t('order.fee')}
                </label>

                <input
                  type="text"
                  readOnly
                  value={fmt(computed.fee)}
                />

              </div>

            </div>

            <div className="grid">

              <div className="field">

                <label>
                  {t('order.paymentMethod')}{' '}
                  <span className="r">*</span>
                </label>

                <select
                  value={form.tx.pay}
                  onChange={(e) =>
                    set('tx', 'pay', e.target.value)
                  }
                >

                  <option>Tiền mặt</option>
                  <option>Chuyển khoản</option>
                  <option>Thẻ</option>

                </select>

              </div>

              <div className="field">

                <label>
                  {t('order.status')}
                </label>

                <select
                  value={form.status}

                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      status: e.target.value,
                    }))
                  }
                >

                  <option value="pending">
                    {t('status.pending')}
                  </option>

                  <option value="processing">
                    {t('status.processing')}
                  </option>

                  <option value="completed">
                    {t('status.completed')}
                  </option>

                  <option value="cancelled">
                    {t('status.cancelled')}
                  </option>

                </select>

              </div>

            </div>

            <div className="field">

              <label>
                {t('order.total')}
              </label>

              <CurrencyInput
                value={fmt(computed.total)}
                unit="USD"
                readOnly
                bold
              />

            </div>

            <div className="field full tight">

              <label>
                {t('order.memo')}
              </label>

              <textarea
                value={form.tx.memo}
                onChange={(e) =>
                  set('tx', 'memo', e.target.value)
                }
              />

            </div>

            <div className="field full tight">

              <label>
                {t('order.employee')}{' '}
                <span className="r">*</span>
              </label>

              <input
                value={form.employee || me}
                readOnly
                placeholder={t('order.employee')}

                style={{
                  background: 'var(--bg-soft,#f1f1f4)',
                  cursor: 'not-allowed',
                }}

                title="Tự lấy tên nhân viên của tài khoản đang đăng nhập"
              />

            </div>

          </div>

        </div>

      )}

      {/* ===== THÔNG TIN HÀNG HOÁ ===== */}

      {!isMoney && (

        <div className="panel panel--cargo">

          <div className="phead">
            Thông tin hàng hoá / Cargo
          </div>

          <div className="pbody">

            <div className="grid">

              <div className="field">

                <label>Dịch vụ</label>

                <select
                  value={form.cargo.service}
                  onChange={(e) =>
                    set('cargo', 'service', e.target.value)
                  }
                >

                  <option value="">— Chọn —</option>
                  <option>D2D - Door to door</option>
                  <option>A2A - Air to air</option>
                  <option>STA - Station</option>

                </select>

              </div>

              <div className="field">

                <label>Số kiện</label>

                <input
                  inputMode="numeric"
                  value={form.cargo.pieces}
                  onChange={(e) =>
                    set('cargo', 'pieces', e.target.value)
                  }
                  placeholder="1"
                />

              </div>

            </div>

            <div className="field full">

              <label>Mô tả hàng hoá</label>

              <textarea
                value={form.cargo.desc}
                onChange={(e) =>
                  set('cargo', 'desc', e.target.value)
                }
              />

            </div>

            <div className="grid">

              <div className="field">

                <label>Loại hàng</label>

                <select
                  value={form.cargo.goodsType}
                  onChange={(e) =>
                    set('cargo', 'goodsType', e.target.value)
                  }
                >

                  <option value="">— Chọn —</option>
                  <option>Có sữa</option>
                  <option>Không có sữa</option>
                  <option>Kinh doanh</option>

                </select>

              </div>

              <div className="field">

                <label>Trọng lượng (lbs)</label>

                <input
                  inputMode="decimal"
                  value={form.cargo.weight}
                  onChange={(e) =>
                    set('cargo', 'weight', e.target.value)
                  }
                  placeholder="0"
                />

              </div>

            </div>

            <div className="field full">

              <label>Lý do gửi hàng</label>

              <select
                value={form.cargo.reason}
                onChange={(e) =>
                  set('cargo', 'reason', e.target.value)
                }
              >

                <option value="">— Chọn —</option>
                <option>Samples (Hàng mẫu)</option>
                <option>Gifts (Quà tặng)</option>
                <option>Return (Hoàn trả)</option>
                <option>Repair (Sửa chữa)</option>
                <option>Trading (Mua bán)</option>

              </select>

            </div>

            <div className="grid">

              <div className="field">

                <label>Giá cước/lbs</label>

                <CurrencyInput
                  value={form.cargo.freightPerLb}
                  onChange={(v) =>
                    set('cargo', 'freightPerLb', v)
                  }
                  unit="USD"
                />

              </div>

              <div className="field">

                <label>
                  Tiền cước (=trọng lượng×giá cước/lbs)
                </label>

                <div style={{
                  padding: '9px 11px',
                  background: 'var(--bg-soft,#f1f1f4)',
                  borderRadius: '9px',
                }}>

                  <b>{fmt(cargoFreight)} USD</b>

                </div>

              </div>

            </div>

            <div className="field full">

              <label>
                Tổng phí (=tiền cước+phụ phí+bảo hiểm)
              </label>

              <div style={{
                padding: '9px 11px',
                background: 'var(--bg-soft,#f1f1f4)',
                borderRadius: '9px',
              }}>

                <b>{fmt(cargoTotalFee)} USD</b>

              </div>

            </div>

            <div className="grid">

              {/* ===== BOX MẶC ĐỊNH NEW ===== */}

              <div className="field">

                <label>Box</label>

                <select
                  value={form.cargo.box}
                  onChange={(e) =>
                    set('cargo', 'box', e.target.value)
                  }
                >

                  <option value="">— Chọn —</option>
                  <option value="New">New</option>
                  <option value="Used">Used</option>

                </select>

              </div>

              <div className="field">

                <label>Phụ phí</label>

                <CurrencyInput
                  value={form.cargo.surcharge}
                  onChange={(v) =>
                    set('cargo', 'surcharge', v)
                  }
                  unit="USD"
                />

              </div>

            </div>

            {/* ===== TỔNG CƯỚC MÀU ĐỎ ===== */}

            <div className="grid">

              <div className="field">

                <label>Tổng cước</label>

                <div style={{
                  padding: '9px 11px',
                  background: 'var(--bg-soft,#f1f1f4)',
                  borderRadius: '9px',
                  color: '#dc2626',
                  fontSize: 'clamp(20px, 5vw, 30px)',
                  fontWeight: 800,
                  overflowWrap: 'anywhere',
                }}>

                  {fmt(cargoTotalCost)} USD

                </div>

              </div>

              {/* ===== MẶC ĐỊNH TIỀN MẶT ===== */}

              <div className="field">

                <label>Hình thức thanh toán</label>

                <select
                  value={form.cargo.pay}
                  onChange={(e) =>
                    set('cargo', 'pay', e.target.value)
                  }
                >

                  <option value="">— Chọn —</option>
                  <option value="Tiền mặt">Tiền mặt</option>
                  <option value="Thanh toán Vn">Thanh toán Vn</option>
                  <option value="Chưa thanh toán">Chưa thanh toán</option>

                </select>

              </div>

            </div>

            <div className="grid">

              <div className="field">

                <label>
                  {t('order.status')}
                </label>

                <select
                  value={form.status}

                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      status: e.target.value,
                    }))
                  }
                >

                  <option value="pending">
                    {t('status.pending')}
                  </option>

                  <option value="processing">
                    {t('status.processing')}
                  </option>

                  <option value="completed">
                    {t('status.completed')}
                  </option>

                  <option value="cancelled">
                    {t('status.cancelled')}
                  </option>

                </select>

              </div>

              <div className="field">

                <label>
                  {t('order.employee')}{' '}
                  <span className="r">*</span>
                </label>

                <input
                  value={form.employee || me}
                  readOnly
                  placeholder={t('order.employee')}

                  style={{
                    background: 'var(--bg-soft,#f1f1f4)',
                    cursor: 'not-allowed',
                  }}

                  title="Tự lấy theo tài khoản đang đăng nhập"
                />

              </div>

            </div>

          </div>

        </div>

      )}

      {/* ===== KÊ KHAI HÀNG HOÁ ===== */}

      {!isMoney && (

        <div className="panel panel--cargo">

          <div className="phead phead--flex">

            <span>Kê khai hàng hoá</span>

            <button
              type="button"
              className="btn-declare"
              onClick={addCargoItem}
            >
              + Kê khai
            </button>

          </div>

          <div className="pbody">

            <div className="declare-scroll">

              <table className="declare-table">

                <thead>

                  <tr>
                    <th>Sản phẩm</th>
                    <th>Số lượng</th>
                    <th>Đơn giá</th>
                    <th>Thành tiền</th>
                    <th aria-label="Xoá"></th>
                  </tr>

                </thead>

                <tbody>

                  {cargoItems.length === 0 ? (

                    <tr>

                      <td
                        colSpan={5}
                        className="empty-row"
                      >
                        Chưa có sản phẩm
                      </td>

                    </tr>

                  ) : cargoItems.map((it, i) => (

                    <tr key={i}>

                      <td>

                        <select
                          value={it.product}

                          onChange={(e) =>
                            updateCargoItem(
                              i,
                              'product',
                              e.target.value
                            )
                          }
                        >

                          <option value="">
                            Chọn nhóm hàng
                          </option>

                          {NHOM_HANG.map((g) => (

                            <option key={g} value={g}>
                              {g}
                            </option>

                          ))}

                        </select>

                      </td>

                      <td className="col-qty">

                        <input
                          inputMode="numeric"
                          value={it.qty}

                          onChange={(e) =>
                            updateCargoItem(
                              i,
                              'qty',
                              e.target.value
                            )
                          }
                        />

                      </td>

                      <td className="col-price">

                        <input
                          inputMode="decimal"
                          value={it.price}

                          onChange={(e) =>
                            updateCargoItem(
                              i,
                              'price',
                              e.target.value
                            )
                          }
                        />

                      </td>

                      <td className="line-total">

                        {fmt(
                          num(it.qty) *
                          num(it.price)
                        )}

                      </td>

                      <td className="col-del">

                        <button
                          type="button"
                          className="btn-del"
                          title="Xoá dòng"

                          onClick={() =>
                            removeCargoItem(i)
                          }
                        >
                          🗑
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            <div className="declare-total">

              Giá trị hàng hoá{' '}

              <b>
                {fmt(cargoDeclareTotal)} USD
              </b>

            </div>

            {/* ===== BẢO HIỂM MẶC ĐỊNH 1% ===== */}

            <div
              className="grid"
              style={{ marginTop: 12 }}
            >

              <div className="field">

                <label>Giá trị bảo hiểm (%)</label>

                <select
                  value={form.cargo.insurancePct || ''}
                  onChange={(e) =>
                    setInsurancePct(e.target.value)
                  }
                >

                  <option value="">
                    — Chọn % —
                  </option>

                  {Array.from(
                    { length: 100 },
                    (_, i) => (

                      <option
                        key={i + 1}
                        value={i + 1}
                      >
                        {i + 1}%
                      </option>

                    )
                  )}

                </select>

              </div>

              <div className="field">

                <label>Phí bảo hiểm (USD)</label>

                <CurrencyInput
                  value={
                    useInsurancePct
                      ? cargoInsurance.toFixed(2)
                      : form.cargo.insurance
                  }

                  onChange={setInsuranceManual}

                  unit="USD"
                />

              </div>

            </div>

            <label className="declare-msg-chk">

              <input
                type="checkbox"
                checked={!!form.cargo.allowMsg}

                onChange={(e) =>
                  set(
                    'cargo',
                    'allowMsg',
                    e.target.checked
                  )
                }
              />

              <span>
                Cho phép tin nhắn cho người nhận
              </span>

            </label>

            {form.cargo.allowMsg && (

              <div
                className="field full"
                style={{ marginTop: 8 }}
              >

                <label>Nội dung tin nhắn</label>

                <textarea
                  value={form.cargo.msg}

                  onChange={(e) =>
                    set('cargo', 'msg', e.target.value)
                  }

                  placeholder="Nhập nội dung tin nhắn gửi người nhận…"
                />

              </div>

            )}

          </div>

        </div>

      )}

      {/* ===== NÚT LƯU ĐƠN HÀNG ===== */}

      <div className="btn-row">

        <button
          className="btn btn-ghost"
          onClick={() => navigate(-1)}
          disabled={busy}
        >
          {t('order.cancel')}
        </button>

        <button
          className="btn btn-primary"
          onClick={save}
          disabled={busy}
        >
          {busy
            ? t('order.saving')
            : editing
              ? t('order.update')
              : t('order.save')}
        </button>

      </div>

    </div>

  )
}
