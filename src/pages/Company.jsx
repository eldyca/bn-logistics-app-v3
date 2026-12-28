import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'

import {
  supabase,
  updateCompany,
  updateCompanyAds,
  adminCreateMember,
  adminInviteMember,
  listMemberProfiles,
  setMemberRole,
  setMemberPermissions,
  setMemberActive,
  removeMember,
  updateMemberName,
  updateMyName,
  adminResetMemberPassword,
} from '../lib/supabase'

// ============================================
// BN LOGISTICS & CARGO INC
// COMPANY & MEMBERS V2.0
// FIX UNDEFINED UUID
// ============================================

const PERMISSIONS = [
  ['can_create', 'Tạo đơn hàng'],
  ['can_edit', 'Chỉnh sửa đơn hàng'],
  ['can_delete', 'Xóa đơn hàng'],
  ['can_change_status', 'Thay đổi trạng thái'],
  ['can_view_receipt', 'Xem và in biên nhận'],
  ['can_manage_customers', 'Quản lý khách hàng'],
  ['can_manage_members', 'Quản lý nhân viên'],
  ['can_manage_cargo', 'Quản lý gửi hàng'],
]

const ROLES = [
  { value: 'admin', label: 'Admin - Quản trị viên' },
  { value: 'staff', label: 'Staff - Nhân viên' },
]

// ============================================
// KIỂM TRA UUID
// ============================================

function isUUID(value) {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value.trim()
    )
  )
}

function requireUUID(value) {
  if (!isUUID(value)) {
    throw new Error('User ID không hợp lệ.')
  }

  return value.trim()
}

function errorMessage(error) {
  return error?.message || String(error)
}

function emptyPermissions() {
  return Object.fromEntries(
    PERMISSIONS.map(([key]) => [key, false])
  )
}

function readPermissions(member) {
  return Object.fromEntries(
    PERMISSIONS.map(([key]) => [
      key,
      member?.[key] === true,
    ])
  )
}

function emptyMember() {
  return {
    identifier: '',
    fullName: '',
    password: '',
    role: 'staff',
    perms: emptyPermissions(),
  }
}

// ============================================
// CSS
// ============================================

const COMPANY_CSS = `

  .company-page {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding-bottom: 30px;
  }

  .company-page,
  .company-page * {
    box-sizing: border-box;
  }

  .company-heading {
    font-size: 24px;
    font-weight: 800;
    margin: 0 0 16px;
  }

  .company-panel {
    margin-bottom: 16px;
    padding: 16px;
    background: var(--panel, var(--card, transparent));
    border: 1px solid var(--border, #8885);
    border-radius: 12px;
  }

  .company-title {
    font-size: 17px;
    font-weight: 800;
    margin-bottom: 14px;
  }

  .company-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .company-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }

  .company-field label {
    font-weight: 600;
    font-size: 13px;
  }

  .company-field input,
  .company-field select,
  .company-field textarea {
    width: 100%;
    min-width: 0;
    padding: 10px 12px;
    font: inherit;
    color: inherit;
    background: var(--bg-soft, transparent);
    border: 1px solid var(--border, #8887);
    border-radius: 8px;
  }

  .company-field textarea {
    min-height: 75px;
    resize: vertical;
  }

  .company-full {
    grid-column: 1 / -1;
  }

  .company-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 14px;
  }

  .company-permissions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin: 12px 0;
  }

  .company-permission {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
  }

  .company-permission input {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }

  .company-member {
    padding: 14px;
    margin-bottom: 10px;
    border: 1px solid var(--border, #8885);
    border-radius: 10px;
  }

  .company-member-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
  }

  .company-member-name {
    font-size: 17px;
    font-weight: 800;
    overflow-wrap: anywhere;
  }

  .company-member-email {
    font-size: 13px;
    opacity: 0.7;
    margin-top: 4px;
    overflow-wrap: anywhere;
  }

  .company-badge {
    display: inline-block;
    font-size: 12px;
    padding: 5px 9px;
    border-radius: 6px;
    font-weight: 700;
    white-space: nowrap;
  }

  .company-active {
    background: #16a34a20;
    color: #16a34a;
  }

  .company-inactive {
    background: #dc262620;
    color: #dc2626;
  }

  .company-danger {
    color: #dc2626 !important;
    border-color: #dc2626 !important;
  }

  .company-success {
    padding: 12px;
    margin-bottom: 14px;
    background: #16a34a15;
    color: #16a34a;
    border-radius: 8px;
    overflow-wrap: anywhere;
  }

  .company-error {
    padding: 12px;
    margin-bottom: 14px;
    background: #dc262615;
    color: #dc2626;
    border-radius: 8px;
    overflow-wrap: anywhere;
  }

  .company-muted {
    font-size: 13px;
    opacity: 0.7;
    overflow-wrap: anywhere;
  }

  .company-editor {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--border, #8885);
  }

  @media (max-width: 600px) {
    .company-grid,
    .company-permissions {
      grid-template-columns: minmax(0, 1fr);
    }

    .company-panel {
      padding: 12px;
    }

    .company-heading {
      font-size: 21px;
    }
  }

`

// ============================================
// PHÂN QUYỀN
// ============================================

function PermissionFields({
  value,
  onChange,
  disabled,
}) {
  return (
    <div className="company-permissions">

      {PERMISSIONS.map(([key, label]) => (

        <label
          key={key}
          className="company-permission"
        >

          <input
            type="checkbox"
            checked={Boolean(value?.[key])}
            disabled={disabled}
            onChange={(e) =>
              onChange({
                ...value,
                [key]: e.target.checked,
              })
            }
          />

          <span>{label}</span>

        </label>

      ))}

    </div>
  )
}

// ============================================
// ROLE SELECT
// ============================================

function RoleSelect({
  value,
  onChange,
  disabled,
}) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
    >

      {value &&
        !ROLES.some((r) => r.value === value) && (

          <option value={value}>
            {value}
          </option>

        )}

      {ROLES.map((r) => (

        <option
          key={r.value}
          value={r.value}
        >
          {r.label}
        </option>

      ))}

    </select>
  )
}

// ============================================
// FORM CHÍNH
// ============================================

function CompanyForm({
  companyId,
  company,
  user,
  isAdmin,
  isSuperAdmin,
  refreshMembership,
}) {

  const [companyForm, setCompanyForm] = useState({
    name: company?.name || '',
    address: company?.address || '',
    phone: company?.phone || '',
    logo_url: company?.logo_url || '',
    currency: company?.currency || 'USD',
    receipt_footer: company?.receipt_footer || '',
  })

  const [ads, setAds] = useState({
    ad_left: company?.ad_left || '',
    ad_right: company?.ad_right || '',
  })

  const [members, setMembers] = useState([])
  const [profiles, setProfiles] = useState({})
  const [invitations, setInvitations] = useState([])

  const [memberForm, setMemberForm] =
    useState(emptyMember)

  const [inviteMode, setInviteMode] =
    useState(false)

  const [editing, setEditing] = useState(null)

  const [listLoading, setListLoading] =
    useState(true)

  const [busy, setBusy] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [listWarning, setListWarning] = useState('')

  const busyRef = useRef(false)

  function setCompanyField(key, value) {
    setCompanyForm((f) => ({
      ...f,
      [key]: value,
    }))
  }

  function setMemberField(key, value) {
    setMemberForm((f) => ({
      ...f,
      [key]: value,
    }))
  }

  function setEditField(key, value) {
    setEditing((f) =>
      f ? { ...f, [key]: value } : f
    )
  }

  // ==========================================
  // TẢI THÀNH VIÊN
  // CHỈ LẤY THÀNH VIÊN CÔNG TY HIỆN TẠI
  // ==========================================

  const loadMembers = useCallback(async () => {

    if (!isAdmin || !isUUID(companyId)) {
      setMembers([])
      setProfiles({})
      setInvitations([])
      setListLoading(false)
      return
    }

    setListLoading(true)
    setListWarning('')

    try {

      const { data, error } = await supabase
        .from('company_members')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', {
          ascending: true,
        })

      if (error) throw error

      const rows = data || []

      setMembers(rows)

      const ids = [
        ...new Set(
          rows
            .map((m) => m.user_id)
            .filter(isUUID)
        ),
      ]

      // Không gửi undefined vào RPC

      try {

        const result =
          await listMemberProfiles(ids)

        setProfiles(result || {})

      } catch (profileError) {

        setProfiles({})

        setListWarning(
          'Không tải được tên hồ sơ nhân viên: ' +
          errorMessage(profileError)
        )

      }

      // Tải lời mời của đúng công ty

      try {

        const {
          data: inviteData,
          error: inviteError,
        } = await supabase
          .from('invitations')
          .select(
            'id, email, role, accepted, created_at'
          )
          .eq('company_id', companyId)
          .order('created_at', {
            ascending: false,
          })

        if (inviteError) throw inviteError

        setInvitations(inviteData || [])

      } catch (inviteError) {

        setInvitations([])

        setListWarning((old) =>
          [
            old,
            'Không tải được lời mời: ' +
              errorMessage(inviteError),
          ]
            .filter(Boolean)
            .join(' | ')
        )

      }

    } catch (error) {

      setMembers([])

      setListWarning(
        'Không tải được danh sách nhân viên: ' +
        errorMessage(error)
      )

    } finally {

      setListLoading(false)

    }

  }, [companyId, isAdmin])

  useEffect(() => {

    loadMembers()

  }, [loadMembers])

  // ==========================================
  // XỬ LÝ THAO TÁC CHUNG
  // ==========================================

  async function runAction(
    action,
    message,
    reload = false
  ) {

    if (busyRef.current) return false

    busyRef.current = true

    setBusy(true)
    setError('')
    setSuccess('')

    try {

      await action()

      setSuccess(message)

      if (reload) {
        await loadMembers()
      }

      return true

    } catch (error) {

      console.error('[Company]', error)

      setError(errorMessage(error))

      return false

    } finally {

      busyRef.current = false

      setBusy(false)

    }

  }

  // ==========================================
  // LƯU THÔNG TIN CÔNG TY
  // ==========================================

  async function saveCompany() {

    if (!isAdmin) return

    if (!companyForm.name.trim()) {
      setError('Tên công ty không được để trống.')
      return
    }

    await runAction(
      async () => {

        await updateCompany({
          name: companyForm.name.trim(),
          address: companyForm.address.trim(),
          phone: companyForm.phone.trim(),
          logo_url: companyForm.logo_url.trim(),
          currency: companyForm.currency,
          receipt_footer:
            companyForm.receipt_footer.trim(),
        })

        try {
          await refreshMembership()
        } catch (error) {
          setListWarning(
            'Đã lưu công ty. Hãy tải lại trang để cập nhật thông tin.'
          )
        }

      },

      'Đã cập nhật thông tin công ty.'
    )

  }

  // ==========================================
  // LƯU QUẢNG CÁO
  // ==========================================

  async function saveAds() {

    if (!isAdmin) return

    await runAction(
      async () => {

        await updateCompanyAds(
          ads.ad_left,
          ads.ad_right
        )

        try {
          await refreshMembership()
        } catch {
          setListWarning(
            'Đã lưu quảng cáo. Hãy tải lại trang.'
          )
        }

      },

      'Đã lưu quảng cáo.'
    )

  }

  // ==========================================
  // TẠO NHÂN VIÊN / GỬI LỜI MỜI
  // ==========================================

  async function createMember(e) {

    e.preventDefault()

    if (!isSuperAdmin) {
      setError(
        'Chỉ Super Admin mới được tạo tài khoản.'
      )
      return
    }

    const identifier =
      memberForm.identifier.trim()

    if (!identifier) {
      setError('Vui lòng nhập tên đăng nhập hoặc email.')
      return
    }

    if (inviteMode) {

      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)
      ) {

        setError('Email không hợp lệ.')

        return

      }

    } else {

      if (!memberForm.fullName.trim()) {

        setError('Vui lòng nhập họ tên nhân viên.')

        return

      }

      if (memberForm.password.length < 8) {

        setError('Mật khẩu phải có ít nhất 8 ký tự.')

        return

      }

    }

    const ok = await runAction(

      async () => {

        if (inviteMode) {

          await adminInviteMember(
            identifier,
            memberForm.role,
            memberForm.perms
          )

        } else {

          await adminCreateMember({
            identifier,
            fullName:
              memberForm.fullName.trim(),
            password:
              memberForm.password,
            role:
              memberForm.role,
            perms:
              memberForm.perms,
          })

        }

      },

      inviteMode
        ? 'Đã tạo lời mời.'
        : 'Đã tạo tài khoản nhân viên.',

      true

    )

    if (ok) {

      setMemberForm(emptyMember())

    }

  }

  // ==========================================
  // MỞ FORM CHỈNH SỬA NHÂN VIÊN
  // ==========================================

  function openEditor(member) {

    if (!isUUID(member.user_id)) {

      setError('User ID nhân viên không hợp lệ.')

      return

    }

    const p = profiles[member.user_id] || {}

    setError('')
    setSuccess('')

    setEditing({

      userId: member.user_id,

      fullName:
        p.full_name ||
        p.display_name ||
        '',

      displayName:
        p.display_name ||
        p.full_name ||
        '',

      role:
        member.role || 'staff',

      perms:
        readPermissions(member),

      password: '',

    })

  }

  // ==========================================
  // ĐỔI TÊN NHÂN VIÊN
  // ==========================================

  async function saveMemberName() {

    if (!editing || !isAdmin) return

    if (!editing.fullName.trim()) {

      setError('Họ tên không được để trống.')

      return

    }

    await runAction(

      async () => {

        const uid = requireUUID(editing.userId)

        const name =
          editing.fullName.trim()

        const display =
          editing.displayName.trim() || name

        if (uid === user.id) {

          await updateMyName(name, display)

          try {
            await refreshMembership()
          } catch {
            setListWarning(
              'Đã lưu tên. Hãy tải lại trang.'
            )
          }

        } else {

          await updateMemberName(
            uid,
            name,
            display
          )

        }

      },

      'Đã cập nhật tên nhân viên.',

      true

    )

  }

  // ==========================================
  // LƯU ROLE
  // ==========================================

  async function saveRole() {

    if (!editing || !isAdmin) return

    if (editing.userId === user.id) {

      setError(
        'Không thể tự thay đổi vai trò của mình.'
      )

      return

    }

    await runAction(

      () => setMemberRole(
        requireUUID(editing.userId),
        editing.role
      ),

      'Đã cập nhật vai trò nhân viên.',

      true

    )

  }

  // ==========================================
  // LƯU QUYỀN
  // ==========================================

  async function savePermissions() {

    if (!editing || !isAdmin) return

    if (editing.userId === user.id) {

      setError(
        'Không thể tự thay đổi quyền của mình.'
      )

      return

    }

    await runAction(

      () => setMemberPermissions(
        requireUUID(editing.userId),
        editing.perms
      ),

      'Đã cập nhật quyền nhân viên.',

      true

    )

  }

  // ==========================================
  // KHÓA / MỞ KHÓA
  // ==========================================

  async function toggleMember(member) {

    if (
      !isAdmin ||
      !isUUID(member.user_id)
    ) return

    if (member.user_id === user.id) {

      setError(
        'Không thể tự khóa tài khoản của mình.'
      )

      return

    }

    const active =
      member.active === false

    if (
      !window.confirm(
        active
          ? 'Mở khóa tài khoản này?'
          : 'Bạn có chắc muốn khóa tài khoản này?'
      )
    ) return

    await runAction(

      () => setMemberActive(
        requireUUID(member.user_id),
        active
      ),

      active
        ? 'Đã mở khóa tài khoản.'
        : 'Đã khóa tài khoản.',

      true

    )

  }

  // ==========================================
  // ĐẶT LẠI MẬT KHẨU
  // ==========================================

  async function resetPassword() {

    if (
      !editing ||
      !isAdmin ||
      editing.userId === user.id
    ) return

    if (editing.password.length < 8) {

      setError(
        'Mật khẩu mới phải có ít nhất 8 ký tự.'
      )

      return

    }

    if (
      !window.confirm(
        'Bạn có chắc muốn đặt lại mật khẩu nhân viên?'
      )
    ) return

    const ok = await runAction(

      () => adminResetMemberPassword(
        requireUUID(editing.userId),
        editing.password
      ),

      'Đã đặt lại mật khẩu.'

    )

    if (ok) {

      setEditField('password', '')

    }

  }

  // ==========================================
  // XÓA THÀNH VIÊN
  // ==========================================

  async function deleteMember(member) {

    if (
      !isAdmin ||
      !isUUID(member.user_id)
    ) return

    if (member.user_id === user.id) {

      setError(
        'Không thể tự xóa tài khoản của mình.'
      )

      return

    }

    if (
      !window.confirm(
        'Bạn có chắc muốn xóa thành viên này khỏi công ty?'
      )
    ) return

    const ok = await runAction(

      () => removeMember(
        requireUUID(member.user_id)
      ),

      'Đã xóa thành viên khỏi công ty.',

      true

    )

    if (
      ok &&
      editing?.userId === member.user_id
    ) {

      setEditing(null)

    }

  }

  // ==========================================
  // GIAO DIỆN
  // ==========================================

  return (

    <div className="company-page">

      <style>{COMPANY_CSS}</style>

      <div className="company-heading">

        Company &amp; Members

      </div>

      {error && (

        <div className="company-error">

          {error}

        </div>

      )}

      {success && (

        <div className="company-success">

          {success}

        </div>

      )}

      {/* ================================= */}
      {/* THÔNG TIN CÔNG TY                 */}
      {/* ================================= */}

      <section className="company-panel">

        <div className="company-title">

          THÔNG TIN CÔNG TY

        </div>

        <div className="company-grid">

          <div className="company-field company-full">

            <label>Tên công ty</label>

            <input
              value={companyForm.name}
              disabled={!isAdmin || busy}
              onChange={(e) =>
                setCompanyField(
                  'name',
                  e.target.value
                )
              }
            />

          </div>

          <div className="company-field company-full">

            <label>Địa chỉ</label>

            <input
              value={companyForm.address}
              disabled={!isAdmin || busy}
              onChange={(e) =>
                setCompanyField(
                  'address',
                  e.target.value
                )
              }
            />

          </div>

          <div className="company-field">

            <label>Số điện thoại</label>

            <input
              type="tel"
              value={companyForm.phone}
              disabled={!isAdmin || busy}
              onChange={(e) =>
                setCompanyField(
                  'phone',
                  e.target.value
                )
              }
            />

          </div>

          <div className="company-field">

            <label>Đơn vị tiền tệ</label>

            <select
              value={companyForm.currency}
              disabled={!isAdmin || busy}
              onChange={(e) =>
                setCompanyField(
                  'currency',
                  e.target.value
                )
              }
            >

              {!['USD', 'VND'].includes(
                companyForm.currency
              ) && (

                <option
                  value={companyForm.currency}
                >
                  {companyForm.currency}
                </option>

              )}

              <option value="USD">USD</option>
              <option value="VND">VND</option>

            </select>

          </div>

          <div className="company-field company-full">

            <label>Logo URL</label>

            <input
              value={companyForm.logo_url}
              disabled={!isAdmin || busy}
              onChange={(e) =>
                setCompanyField(
                  'logo_url',
                  e.target.value
                )
              }
            />

          </div>

          <div className="company-field company-full">

            <label>Ghi chú cuối biên nhận</label>

            <textarea
              value={companyForm.receipt_footer}
              disabled={!isAdmin || busy}
              onChange={(e) =>
                setCompanyField(
                  'receipt_footer',
                  e.target.value
                )
              }
            />

          </div>

        </div>

        {isAdmin && (

          <div className="company-buttons">

            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={saveCompany}
            >

              Lưu thông tin công ty

            </button>

          </div>

        )}

      </section>

      {/* ================================= */}
      {/* TẠO TÀI KHOẢN NHÂN VIÊN            */}
      {/* ================================= */}

      {isSuperAdmin && (

        <section className="company-panel">

          <div className="company-title">

            THÊM NHÂN VIÊN

          </div>

          <form onSubmit={createMember}>

            <div className="company-field">

              <label>Hình thức</label>

              <select
                value={
                  inviteMode
                    ? 'invite'
                    : 'create'
                }
                disabled={busy}
                onChange={(e) => {

                  setInviteMode(
                    e.target.value === 'invite'
                  )

                  setMemberForm(emptyMember())

                }}
              >

                <option value="create">

                  Tạo tài khoản trực tiếp

                </option>

                <option value="invite">

                  Mời bằng Email

                </option>

              </select>

            </div>

            <div
              className="company-grid"
              style={{ marginTop: 12 }}
            >

              <div className="company-field">

                <label>

                  {inviteMode
                    ? 'Email'
                    : 'Username / Email'}

                </label>

                <input
                  type={inviteMode ? 'email' : 'text'}
                  value={memberForm.identifier}
                  disabled={busy}
                  autoComplete="off"
                  required
                  onChange={(e) =>
                    setMemberField(
                      'identifier',
                      e.target.value
                    )
                  }
                />

              </div>

              {!inviteMode && (

                <>

                  <div className="company-field">

                    <label>Họ tên nhân viên</label>

                    <input
                      value={memberForm.fullName}
                      disabled={busy}
                      required
                      onChange={(e) =>
                        setMemberField(
                          'fullName',
                          e.target.value
                        )
                      }
                    />

                  </div>

                  <div className="company-field">

                    <label>Mật khẩu</label>

                    <input
                      type="password"
                      value={memberForm.password}
                      minLength={8}
                      autoComplete="new-password"
                      disabled={busy}
                      required
                      onChange={(e) =>
                        setMemberField(
                          'password',
                          e.target.value
                        )
                      }
                    />

                  </div>

                </>

              )}

              <div className="company-field">

                <label>Vai trò</label>

                <RoleSelect
                  value={memberForm.role}
                  disabled={busy}
                  onChange={(v) =>
                    setMemberField('role', v)
                  }
                />

              </div>

            </div>

            <div style={{ marginTop: 16 }}>

              <b>Phân quyền nhân viên</b>

            </div>

            <PermissionFields
              value={memberForm.perms}
              disabled={busy}
              onChange={(v) =>
                setMemberField('perms', v)
              }
            />

            <div className="company-buttons">

              <button
                type="submit"
                className="btn btn-primary"
                disabled={busy}
              >

                {busy
                  ? 'Đang xử lý...'
                  : inviteMode
                    ? 'Gửi lời mời'
                    : '+ Tạo nhân viên'}

              </button>

            </div>

          </form>

        </section>

      )}

      {/* ================================= */}
      {/* DANH SÁCH NHÂN VIÊN                */}
      {/* ================================= */}

      {isAdmin && (

        <section className="company-panel">

          <div className="company-member-head">

            <div className="company-title">

              DANH SÁCH NHÂN VIÊN ({members.length})

            </div>

            <button
              type="button"
              className="btn btn-ghost"
              disabled={busy || listLoading}
              onClick={loadMembers}
            >

              Làm mới

            </button>

          </div>

          {listWarning && (

            <div className="company-error">

              {listWarning}

            </div>

          )}

          {listLoading ? (

            <div className="company-muted">

              Đang tải danh sách nhân viên...

            </div>

          ) : members.length === 0 ? (

            <div className="company-muted">

              Chưa có nhân viên.

            </div>

          ) : members.map((member, index) => {

            const uid = member.user_id

            const validId = isUUID(uid)

            const profile = profiles[uid] || {}

            const self = uid === user.id

            const active =
              member.active !== false

            const name =
              profile.display_name ||
              profile.full_name ||
              profile.username ||
              member.email ||
              'Chưa có tên'

            const opened =
              validId &&
              editing?.userId === uid

            return (

              <div
                className="company-member"
                key={uid || index}
              >

                <div className="company-member-head">

                  <div>

                    <div className="company-member-name">

                      {name}

                      {self ? ' (Bạn)' : ''}

                    </div>

                    <div className="company-member-email">

                      {profile.username ||
                        member.email ||
                        '—'}

                    </div>

                    <div className="company-muted">

                      Vai trò: {member.role || 'staff'}

                    </div>

                  </div>

                  <span
                    className={
                      'company-badge ' +
                      (
                        active
                          ? 'company-active'
                          : 'company-inactive'
                      )
                    }
                  >

                    {active
                      ? 'Hoạt động'
                      : 'Đã khóa'}

                  </span>

                </div>

                {!validId && (

                  <div className="company-error">

                    User ID không hợp lệ.

                    Không thể chỉnh sửa tài khoản này.

                  </div>

                )}

                <div className="company-buttons">

                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={busy || !validId}
                    onClick={() => {

                      if (opened) {

                        setEditing(null)

                      } else {

                        openEditor(member)

                      }

                    }}
                  >

                    {opened
                      ? 'Đóng'
                      : 'Chỉnh sửa'}

                  </button>

                  {!self && (

                    <>

                      <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={busy || !validId}
                        onClick={() =>
                          toggleMember(member)
                        }
                      >

                        {active
                          ? 'Khóa tài khoản'
                          : 'Mở khóa'}

                      </button>

                      <button
                        type="button"
                        className="btn btn-ghost company-danger"
                        disabled={busy || !validId}
                        onClick={() =>
                          deleteMember(member)
                        }
                      >

                        Xóa

                      </button>

                    </>

                  )}

                </div>

                {/* ========================= */}
                {/* SỬA NHÂN VIÊN              */}
                {/* ========================= */}

                {opened && (

                  <div className="company-editor">

                    <div className="company-grid">

                      <div className="company-field">

                        <label>Họ tên</label>

                        <input
                          value={editing.fullName}
                          disabled={busy}
                          onChange={(e) =>
                            setEditField(
                              'fullName',
                              e.target.value
                            )
                          }
                        />

                      </div>

                      <div className="company-field">

                        <label>Tên hiển thị</label>

                        <input
                          value={editing.displayName}
                          disabled={busy}
                          onChange={(e) =>
                            setEditField(
                              'displayName',
                              e.target.value
                            )
                          }
                        />

                      </div>

                    </div>

                    <div className="company-buttons">

                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={busy}
                        onClick={saveMemberName}
                      >

                        Lưu tên

                      </button>

                    </div>

                    {!self && (

                      <>

                        <div
                          className="company-field"
                          style={{ marginTop: 18 }}
                        >

                          <label>Vai trò</label>

                          <RoleSelect
                            value={editing.role}
                            disabled={busy}
                            onChange={(v) =>
                              setEditField(
                                'role',
                                v
                              )
                            }
                          />

                        </div>

                        <div className="company-buttons">

                          <button
                            type="button"
                            className="btn btn-primary"
                            disabled={busy}
                            onClick={saveRole}
                          >

                            Lưu vai trò

                          </button>

                        </div>

                        <div style={{ marginTop: 18 }}>

                          <b>Phân quyền</b>

                        </div>

                        <PermissionFields
                          value={editing.perms}
                          disabled={busy}
                          onChange={(v) =>
                            setEditField(
                              'perms',
                              v
                            )
                          }
                        />

                        <div className="company-buttons">

                          <button
                            type="button"
                            className="btn btn-primary"
                            disabled={busy}
                            onClick={savePermissions}
                          >

                            Lưu phân quyền

                          </button>

                        </div>

                        <div
                          className="company-field"
                          style={{ marginTop: 18 }}
                        >

                          <label>Mật khẩu mới</label>

                          <input
                            type="password"
                            value={editing.password}
                            disabled={busy}
                            autoComplete="new-password"
                            placeholder="Ít nhất 8 ký tự"
                            onChange={(e) =>
                              setEditField(
                                'password',
                                e.target.value
                              )
                            }
                          />

                        </div>

                        <div className="company-buttons">

                          <button
                            type="button"
                            className="btn btn-ghost"
                            disabled={busy}
                            onClick={resetPassword}
                          >

                            Đặt lại mật khẩu

                          </button>

                        </div>

                      </>

                    )}

                  </div>

                )}

              </div>

            )

          })}

        </section>

      )}

      {/* ================================= */}
      {/* DANH SÁCH LỜI MỜI                  */}
      {/* ================================= */}

      {isAdmin && (

        <section className="company-panel">

          <div className="company-title">

            DANH SÁCH LỜI MỜI

          </div>

          {invitations.length === 0 ? (

            <div className="company-muted">

              {listLoading
                ? 'Đang tải...'
                : 'Không có lời mời.'}

            </div>

          ) : invitations.map((invite, index) => (

            <div
              key={invite.id || index}
              className="company-member"
            >

              <div className="company-member-head">

                <div>

                  <div className="company-member-name">

                    {invite.email}

                  </div>

                  <div className="company-muted">

                    Vai trò: {invite.role}

                  </div>

                </div>

                <span
                  className={
                    'company-badge ' +
                    (
                      invite.accepted
                        ? 'company-active'
                        : ''
                    )
                  }
                >

                  {invite.accepted
                    ? 'Đã chấp nhận'
                    : 'Đang chờ'}

                </span>

              </div>

            </div>

          ))}

        </section>

      )}

      {/* ================================= */}
      {/* QUẢNG CÁO CÔNG TY                  */}
      {/* ================================= */}

      {isAdmin && (

        <section className="company-panel">

          <div className="company-title">

            QUẢNG CÁO CÔNG TY

          </div>

          <div className="company-grid">

            <div className="company-field">

              <label>Quảng cáo bên trái</label>

              <textarea
                value={ads.ad_left}
                disabled={busy}
                onChange={(e) =>
                  setAds((old) => ({
                    ...old,
                    ad_left: e.target.value,
                  }))
                }
              />

            </div>

            <div className="company-field">

              <label>Quảng cáo bên phải</label>

              <textarea
                value={ads.ad_right}
                disabled={busy}
                onChange={(e) =>
                  setAds((old) => ({
                    ...old,
                    ad_right: e.target.value,
                  }))
                }
              />

            </div>

          </div>

          <div className="company-buttons">

            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={saveAds}
            >

              Lưu quảng cáo

            </button>

          </div>

        </section>

      )}

    </div>

  )

}

// ============================================
// COMPANY MAIN
// KHÔNG SỬ DỤNG useParams()
// KHÔNG GỌI fetchOrder()
// ============================================

export default function Company() {

  const {

    user,

    loading,

    memberLoading,

    membership,

    company,

    isAdmin,

    isSuperAdmin,

    refreshMembership,

  } = useAuth()

  // Chờ xác thực và dữ liệu công ty

  if (
    loading ||
    (memberLoading && !membership)
  ) {

    return (

      <div className="empty">

        Đang tải thông tin công ty...

      </div>

    )

  }

  if (!user) {

    return (

      <div className="banner err">

        Vui lòng đăng nhập.

      </div>

    )

  }

  // Lấy Company ID từ membership
  // Không lấy ID từ đường dẫn

  const companyId =

    membership?.company_id ||

    company?.id ||

    null

  // Không cho phép undefined vào Supabase

  if (!isUUID(companyId)) {

    return (

      <div className="company-page">

        <style>{COMPANY_CSS}</style>

        <div className="company-error">

          Không tìm thấy thông tin công ty
          của tài khoản đang đăng nhập.

        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => refreshMembership()}
        >

          Tải lại thông tin công ty

        </button>

      </div>

    )

  }

  return (

    <CompanyForm

      key={`${user.id}:${companyId}`}

      companyId={companyId}

      company={company}

      user={user}

      isAdmin={isAdmin}

      isSuperAdmin={isSuperAdmin}

      refreshMembership={refreshMembership}

    />

  )

}
