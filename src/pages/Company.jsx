
import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrdersContext'
import {
  listMembers,
  listMemberProfiles,
  adminCreateMember,
  removeMember,
  setMemberPermissions,
  setMemberActive,
  adminResetMemberPassword,
  updateMemberName,
} from '../lib/supabase'
import { exportOrders } from '../lib/exportCsv'

const PERM_KEYS = [
  'can_create',
  'can_edit',
  'can_delete',
  'can_change_status',
  'can_view_receipt',
  'can_manage_customers',
  'can_manage_members',
  'can_manage_cargo',
]

const DEFAULT_PERMS = {
  can_create: true,
  can_edit: true,
  can_delete: false,
  can_change_status: true,
  can_view_receipt: true,
  can_manage_customers: true,
  can_manage_members: false,
  can_manage_cargo: true,
}

export default function Company() {
  const { t } = useTranslation()

  const {
    role,
    company,
    user,
    isSuperAdmin,
    displayName,
    refreshMembership,
  } = useAuth()

  const { orders, clearAll } = useOrders()

  const isAdmin = role === 'admin' || isSuperAdmin === true
  const canCreateMember = isSuperAdmin === true
  const myId = user?.id

  const [members, setMembers] = useState([])
  const [profiles, setProfiles] = useState({})
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [inviteRole, setInviteRole] = useState('staff')
  const [invitePerms, setInvitePerms] = useState({ ...DEFAULT_PERMS })
  const [creating, setCreating] = useState(false)
  const [msg, setMsg] = useState(null)
  const [editingUser, setEditingUser] = useState(null)
  const [editingName, setEditingName] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [nameError, setNameError] = useState('')

  const load = useCallback(async () => {
    try {
      const ms = await listMembers()
      setMembers(ms)

      const profs = await listMemberProfiles(
        ms.map((m) => m.user_id)
      )

      setProfiles(profs || {})
    } catch (e) {
      setMsg(e.message || String(e))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function run(fn) {
    setMsg(null)

    try {
      await fn()
      await load()
    } catch (e) {
      setMsg(e.message || String(e))
    }
  }

  function openEditName(userId, name) {
    setNameError('')
    setEditingUser(userId)
    setEditingName(name || '')
  }

  async function doResetPassword(m) {
    const pw = window.prompt(
      'Đặt mật khẩu tạm mới cho ' +
      (m.email || m.user_id) +
      ' (≥ 6 ký tự):'
    )

    if (pw == null) return

    if (pw.length < 6) {
      setMsg('Mật khẩu phải từ 6 ký tự')
      return
    }

    setMsg(null)

    try {
      await adminResetMemberPassword(m.user_id, pw)

      setMsg(
        'Đã đặt lại mật khẩu cho ' +
        (m.email || m.user_id) +
        '. Hãy đưa mật khẩu mới cho nhân viên.'
      )
    } catch (e) {
      setMsg(e.message || String(e))
    }
  }

  async function doCreate() {
    setMsg(null)

    // Chỉ Super Admin được tạo tài khoản
    if (!canCreateMember) {
      setMsg('Chỉ Super Admin mới được tạo tài khoản nhân viên')
      return
    }

    if (!email.trim()) {
      setMsg('Bắt buộc nhập username hoặc email nhân viên')
      return
    }

    if (!fullName.trim()) {
      setMsg('Bắt buộc nhập tên nhân viên')
      return
    }

    if (password.length < 6) {
      setMsg('Mật khẩu khởi tạo phải từ 6 ký tự')
      return
    }

    setCreating(true)

    try {
      await adminCreateMember({
        identifier: email.trim(),
        fullName: fullName.trim(),
        password,
        role: inviteRole,
        perms: invitePerms,
      })

      setEmail('')
      setFullName('')
      setPassword('')
      setInviteRole('staff')
      setInvitePerms({ ...DEFAULT_PERMS })

      setMsg(t('company.created'))

      await load()
    } catch (e) {
      setMsg(e.message || String(e))
    } finally {
      setCreating(false)
    }
  }

  async function doSaveName() {
    const newName = editingName.trim()
    const targetId = editingUser

    if (!newName) {
      setNameError('Tên nhân viên không được để trống')
      return
    }

    if (!targetId) {
      setNameError('Không tìm thấy nhân viên')
      return
    }

    setSavingName(true)
    setNameError('')
    setMsg(null)

    try {
      await updateMemberName(
        targetId,
        newName,
        newName
      )

      setProfiles((previous) => ({
        ...previous,
        [targetId]: {
          ...(previous[targetId] || {}),
          user_id: targetId,
          full_name: newName,
          display_name: newName,
        },
      }))

      if (targetId === myId) {
        await refreshMembership()
      }

      await load()

      setEditingUser(null)
      setEditingName('')
      setMsg('✓ Cập nhật tên nhân viên thành công')
    } catch (e) {
      setNameError(e.message || String(e))
    } finally {
      setSavingName(false)
    }
  }

  async function handleClear() {
    if (!confirm(t('company.confirmClear'))) return

    try {
      await clearAll()
      alert(t('company.cleared'))
    } catch (e) {
      alert(e.message || String(e))
    }
  }

  const myName =
    profiles[myId]?.display_name ||
    profiles[myId]?.full_name ||
    displayName ||
    ''

  return (
    <>
      <div className="viewtitle">
        {t('company.title')}
      </div>

      <div className="viewsub">
        {t('company.subtitle')}
      </div>

      {msg && (
        <div className="banner warn">
          {msg}
        </div>
      )}

      <div className="panel">
        <div className="phead">
          {company?.name}
        </div>

        <div className="pbody">
          <div style={{
            fontSize: 13,
            color: 'var(--muted)',
            marginBottom: 12,
          }}>
            {t('company.yourRole')}:{' '}

            <strong style={{
              color: isSuperAdmin
                ? 'var(--out,#c0392b)'
                : 'var(--ink)',
            }}>
              {isSuperAdmin
                ? 'SUPER ADMIN'
                : role}
            </strong>
          </div>

          {isAdmin && (
            <div style={{
              fontSize: 13,
              color: 'var(--muted)',
            }}>
              Tên của bạn:{' '}

              <strong style={{ color: 'var(--ink)' }}>
                {myName || 'Chưa cập nhật'}
              </strong>

              <button
                className="mini"
                style={{ marginLeft: 8 }}
                onClick={() => openEditName(myId, myName)}
              >
                ✏️ Sửa
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Chỉ Super Admin nhìn thấy phần tạo tài khoản */}
      {canCreateMember && (
        <div className="panel">
          <div className="phead">
            {t('company.createMember')}
          </div>

          <div className="pbody">
            <div className="grid">
              <div className="field tight">
                <label>
                  Username hoặc email nhân viên
                </label>

                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="username hoặc staff@email.com"
                  autoComplete="off"
                />
              </div>

              <div className="field tight">
                <label>
                  Tên nhân viên <span className="r">*</span>
                </label>

                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  autoComplete="off"
                />
              </div>
            </div>

            <div
              className="field tight"
              style={{ marginTop: 12 }}
            >
              <label>Mật khẩu khởi tạo</label>

              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="≥ 6 ký tự"
                autoComplete="new-password"
              />
            </div>

            <div
              className="field tight"
              style={{ marginTop: 12 }}
            >
              <label>{t('company.role')}</label>

              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
              >
                <option value="staff">
                  {t('company.staff')}
                </option>

                <option value="admin">
                  {t('company.admin')}
                </option>
              </select>
            </div>

            <div style={{ marginTop: 12 }}>
              <label style={{
                fontSize: 12,
                fontWeight: 600,
              }}>
                {t('company.permissions')}
              </label>

              <div className="perm-grid">
                {PERM_KEYS.map((k) => (
                  <label key={k} className="perm-chk">
                    <input
                      type="checkbox"
                      checked={!!invitePerms[k]}
                      onChange={(e) =>
                        setInvitePerms((p) => ({
                          ...p,
                          [k]: e.target.checked,
                        }))
                      }
                    />

                    {t('perm.' + k)}
                  </label>
                ))}
              </div>
            </div>

            <button
              className="searchbtn"
              style={{ marginTop: 14 }}
              onClick={doCreate}
              disabled={creating}
            >
              {creating
                ? 'Đang tạo tài khoản...'
                : t('company.createAccount')}
            </button>

            <p style={{
              fontSize: 12,
              color: 'var(--muted)',
              marginTop: 8,
            }}>
              Nhập username hoặc email. Super Admin tự
              cung cấp mật khẩu cho nhân viên.
            </p>
          </div>
        </div>
      )}

      {/* Danh sách thành viên */}
      <div className="panel">
        <div className="phead">
          {t('company.members')}
        </div>

        <div className="pbody">
          <div style={{
            width: '100%',
            overflowX: 'auto',
          }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 13,
            }}>
              <thead>
                <tr style={{
                  borderBottom: '2px solid #ddd',
                  background: 'var(--bg-soft,#f9f9f9)',
                }}>
                  <th style={{ padding: 8, textAlign: 'left' }}>
                    STT
                  </th>

                  <th style={{ padding: 8, textAlign: 'left' }}>
                    Tên nhân viên
                  </th>

                  <th style={{ padding: 8, textAlign: 'left' }}>
                    Username/Email
                  </th>

                  <th style={{ padding: 8, textAlign: 'left' }}>
                    Vai trò
                  </th>

                  <th style={{ padding: 8, textAlign: 'left' }}>
                    Trạng thái
                  </th>

                  {isAdmin && (
                    <th style={{ padding: 8 }}>
                      Thao tác
                    </th>
                  )}
                </tr>
              </thead>

              <tbody>
                {members.map((m, idx) => {
                  const self = m.user_id === myId
                  const profile = profiles[m.user_id] || {}

                  const memberIsSuperAdmin =
                    profile.is_super_admin === true ||
                    (self && isSuperAdmin === true)

                  const employeeName =
                    profile.display_name ||
                    profile.full_name ||
                    (self ? displayName : '') ||
                    'Chưa cập nhật tên'

                  const usernameOrEmail =
                    profile.username
                      ? `@${profile.username}`
                      : profile.email || '—'

                  const canManage =
                    isAdmin &&
                    !self &&
                    (!memberIsSuperAdmin || isSuperAdmin)

                  return (
                    <tr key={m.id} style={{
                      borderBottom: '1px solid #eee',
                      background: self
                        ? 'var(--bg-soft,#f9f9f9)'
                        : 'transparent',
                    }}>
                      <td style={{ padding: 8 }}>
                        <strong>{idx + 1}</strong>
                      </td>

                      <td style={{ padding: 8 }}>
                        <strong style={{
                          color: 'var(--ink)',
                        }}>
                          {employeeName}
                        </strong>

                        {!m.active && (
                          <span style={{
                            color: '#c0392b',
                            fontSize: 11,
                          }}>
                            {' '}(Bị khóa)
                          </span>
                        )}
                      </td>

                      <td style={{
                        padding: 8,
                        color: 'var(--muted)',
                        overflowWrap: 'anywhere',
                      }}>
                        {usernameOrEmail}
                      </td>

                      <td style={{ padding: 8 }}>
                        <strong style={{
                          fontSize: 12,
                          color: memberIsSuperAdmin
                            ? '#c0392b'
                            : m.role === 'admin'
                              ? '#3498db'
                              : 'var(--muted)',
                        }}>
                          {memberIsSuperAdmin
                            ? 'SUPER ADMIN'
                            : m.role === 'admin'
                              ? 'Admin'
                              : 'Nhân viên'}
                        </strong>
                      </td>

                      <td style={{ padding: 8 }}>
                        <span style={{
                          fontSize: 11,
                          color: m.active
                            ? 'green'
                            : '#c0392b',
                        }}>
                          {m.active
                            ? '✓ Hoạt động'
                            : '✗ Khóa'}
                        </span>
                      </td>

                      {isAdmin && (
                        <td style={{ padding: 8 }}>
                          {canManage ? (
                            <div style={{
                              display: 'flex',
                              gap: 4,
                              flexWrap: 'wrap',
                            }}>
                              <button
                                className="mini"
                                title="Chỉnh sửa tên"
                                onClick={() =>
                                  openEditName(
                                    m.user_id,
                                    profile.display_name ||
                                    profile.full_name ||
                                    ''
                                  )
                                }
                              >
                                ✏️
                              </button>

                              <button
                                className="mini"
                                title={m.active ? 'Khóa' : 'Mở khóa'}
                                onClick={() =>
                                  run(() =>
                                    setMemberActive(
                                      m.user_id,
                                      !m.active
                                    )
                                  )
                                }
                              >
                                {m.active ? '🔒' : '🔓'}
                              </button>

                              <button
                                className="mini"
                                title="Đặt lại mật khẩu"
                                onClick={() => doResetPassword(m)}
                              >
                                🔑
                              </button>

                              <button
                                className="mini del"
                                title="Xóa"
                                onClick={() => {
                                  if (confirm('Xóa ' + employeeName + '?')) {
                                    run(() =>
                                      removeMember(m.user_id)
                                    )
                                  }
                                }}
                              >
                                🗑️
                              </button>
                            </div>
                          ) : (
                            <span style={{
                              fontSize: 11,
                              color: 'var(--muted)',
                            }}>
                              {self ? '(Bạn)' : '—'}
                            </span>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Cấp quyền nhân viên */}
          {isAdmin &&
            members.some(
              (m) => m.role !== 'admin' && m.user_id !== myId
            ) && (
              <div style={{
                marginTop: 20,
                paddingTop: 20,
                borderTop: '1px solid #ddd',
              }}>
                <p style={{
                  fontSize: 12,
                  fontWeight: 600,
                  marginBottom: 12,
                }}>
                  ⚙️ Cấp quyền cho Nhân viên:
                </p>

                {members.map((m) => {
                  if (
                    m.role === 'admin' ||
                    m.user_id === myId ||
                    profiles[m.user_id]?.is_super_admin === true
                  ) {
                    return null
                  }

                  const profile = profiles[m.user_id] || {}

                  const employeeName =
                    profile.display_name ||
                    profile.full_name ||
                    'Chưa cập nhật tên'

                  return (
                    <div key={m.id} style={{
                      marginBottom: 12,
                      paddingBottom: 12,
                      borderBottom: '1px solid #eee',
                    }}>
                      <label style={{
                        fontSize: 12,
                        fontWeight: 600,
                        display: 'block',
                        marginBottom: 8,
                      }}>
                        {employeeName}
                      </label>

                      <div className="perm-grid">
                        {PERM_KEYS.map((k) => (
                          <label key={k} className="perm-chk">
                            <input
                              type="checkbox"
                              checked={!!m.perms?.[k]}
                              onChange={(e) => {
                                const checked = e.target.checked

                                run(() =>
                                  setMemberPermissions(
                                    m.user_id,
                                    { [k]: checked }
                                  )
                                )
                              }}
                            />

                            {t('perm.' + k)}
                          </label>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
        </div>
      </div>

      {/* Quản lý dữ liệu */}
      <div className="panel">
        <div className="phead">
          {t('company.data')}
        </div>

        <div className="pbody">
          <p style={{
            fontSize: 13,
            color: 'var(--muted)',
            marginBottom: 14,
          }}>
            {t('company.dataNote')}
          </p>

          <div className="btn-row">
            <button
              className="btn btn-ghost"
              onClick={() => exportOrders(orders)}
            >
              {t('company.exportAll')}
            </button>

            {isAdmin && (
              <button
                className="btn btn-ghost"
                style={{ color: 'var(--out)' }}
                onClick={handleClear}
              >
                {t('company.clearAll')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chỉnh sửa tên nhân viên */}
      {editingUser && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
        }}>
          <div style={{
            background: 'var(--bg,#fff)',
            color: 'var(--ink,#111)',
            padding: 20,
            borderRadius: 12,
            maxWidth: 400,
            width: '90%',
            boxSizing: 'border-box',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          }}>
            <h3 style={{
              marginTop: 0,
              marginBottom: 16,
            }}>
              Chỉnh sửa tên nhân viên
            </h3>

            {nameError && (
              <div style={{
                color: '#c0392b',
                marginBottom: 12,
                fontSize: 13,
              }}>
                {nameError}
              </div>
            )}

            <div className="field" style={{
              marginBottom: 12,
            }}>
              <label>Tên nhân viên</label>

              <input
                type="text"
                value={editingName}
                onChange={(e) =>
                  setEditingName(e.target.value)
                }
                placeholder="Nhập tên nhân viên"
                autoFocus
              />
            </div>

            <div style={{
              display: 'flex',
              gap: 8,
              justifyContent: 'flex-end',
            }}>
              <button
                className="btn btn-ghost"
                disabled={savingName}
                onClick={() => {
                  setEditingUser(null)
                  setEditingName('')
                  setNameError('')
                }}
              >
                Hủy
              </button>

              <button
                className="searchbtn"
                disabled={savingName}
                onClick={doSaveName}
              >
                {savingName ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
