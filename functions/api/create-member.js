
import { createClient } from '@supabase/supabase-js'

function resp(status, data) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') {
    return resp(405, {
      error: 'Method not allowed',
    })
  }

  try {
    const url = env.SUPABASE_URL || env.VITE_SUPABASE_URL
    const serviceRole = env.SUPABASE_SERVICE_ROLE_KEY

    if (!url || !serviceRole) {
      return resp(500, {
        error: 'Server chưa cấu hình Supabase',
      })
    }

    const authHeader = request.headers.get('Authorization') || ''

    if (!/^Bearer\s+\S+$/i.test(authHeader)) {
      return resp(401, {
        error: 'Chưa đăng nhập',
      })
    }

    const token = authHeader.replace(/^Bearer\s+/i, '')

    const admin = createClient(url, serviceRole, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    })

    // Xác thực tài khoản đang đăng nhập
    const { data: authData, error: authError } =
      await admin.auth.getUser(token)

    if (authError || !authData?.user) {
      return resp(401, {
        error: 'Phiên đăng nhập không hợp lệ',
      })
    }

    const caller = authData.user

    // Kiểm tra thành viên công ty
    const { data: member, error: memberError } = await admin
      .from('company_members')
      .select('company_id, role, active')
      .eq('user_id', caller.id)
      .single()

    if (
      memberError ||
      !member ||
      member.role !== 'admin' ||
      member.active !== true
    ) {
      return resp(403, {
        error: 'Bạn không có quyền tạo tài khoản',
      })
    }

    // Chỉ cho phép Super Admin
    const { data: profile, error: profileError } = await admin
      .from('user_profiles')
      .select('is_super_admin, is_active')
      .eq('user_id', caller.id)
      .single()

    if (
      profileError ||
      !profile ||
      profile.is_super_admin !== true ||
      profile.is_active !== true
    ) {
      return resp(403, {
        error: 'Chỉ Super Admin mới được tạo tài khoản nhân viên',
      })
    }

    // Đọc thông tin tài khoản mới
    let body

    try {
      body = await request.json()
    } catch {
      return resp(400, {
        error: 'Dữ liệu không hợp lệ',
      })
    }

    if (!body || typeof body !== 'object') {
      return resp(400, {
        error: 'Dữ liệu không hợp lệ',
      })
    }

    const identifier = String(
      body.identifier || body.email || ''
    ).trim()

    const fullName = String(
      body.full_name || ''
    ).trim()

    const password = typeof body.password === 'string'
      ? body.password
      : ''

    const role = body.role === 'admin' ? 'admin' : 'staff'

    const perms = body.perms || {}

    if (!identifier) {
      return resp(400, {
        error: 'Thiếu username hoặc email',
      })
    }

    if (!fullName) {
      return resp(400, {
        error: 'Bắt buộc nhập tên nhân viên',
      })
    }

    if (password.length < 6) {
      return resp(400, {
        error: 'Mật khẩu phải từ 6 ký tự trở lên',
      })
    }

    let email
    let username = null

    if (identifier.includes('@')) {
      email = identifier.toLowerCase()

      if (!/^\S+@\S+\.\S+$/.test(email)) {
        return resp(400, {
          error: 'Email không hợp lệ',
        })
      }
    } else {
      if (!/^[a-zA-Z0-9._-]+$/.test(identifier)) {
        return resp(400, {
          error: 'Username chỉ được chứa chữ, số, dấu chấm, gạch dưới hoặc gạch ngang',
        })
      }

      username = identifier
      email = identifier.toLowerCase() + '@bnlogistics.local'
    }

    // Tạo tài khoản Auth
    const { data: created, error: createError } =
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
          display_name: fullName,
          username: username || undefined,
          role,
        },
      })

    if (createError || !created?.user?.id) {
      return resp(400, {
        error: createError?.message || 'Không tạo được tài khoản',
      })
    }

    const newId = created.user.id

    async function rollback(message) {
      const { error } = await admin.auth.admin.deleteUser(newId)

      if (error) {
        console.error('[create-member] Rollback failed', error.code)

        return resp(500, {
          error: message + '. Không hoàn tác được tài khoản, cần kiểm tra Supabase.',
        })
      }

      return resp(400, {
        error: message + '. Đã hoàn tác tài khoản Auth mới.',
      })
    }

    // Đồng bộ bảng public.users
    const { error: usersError } = await admin
      .from('users')
      .upsert(
        { id: newId, email },
        { onConflict: 'id' }
      )

    if (usersError) {
      console.error('[create-member] users', usersError.code)
    }

    // Lưu hồ sơ nhân viên
    const profileRow = {
      user_id: newId,
      full_name: fullName,
      display_name: fullName,
      company_id: member.company_id,
      role,
      is_super_admin: false,
      is_active: true,
    }

    if (username) {
      profileRow.username = username
    }

    const { error: saveProfileError } = await admin
      .from('user_profiles')
      .upsert(profileRow, {
        onConflict: 'user_id',
      })

    if (saveProfileError) {
      console.error('[create-member] profile', saveProfileError.code)

      return rollback(
        'Không lưu được hồ sơ nhân viên: ' +
        saveProfileError.message
      )
    }

    // Cấp quyền cho tài khoản mới
    const perm = (key, fallback) =>
      typeof perms[key] === 'boolean'
        ? perms[key]
        : fallback

    const memberRow = {
      company_id: member.company_id,
      user_id: newId,
      role,
      active: true,
      can_create: perm('can_create', true),
      can_edit: perm('can_edit', true),
      can_delete: perm('can_delete', false),
      can_change_status: perm('can_change_status', true),
      can_view_receipt: perm('can_view_receipt', true),
      can_manage_customers: perm('can_manage_customers', true),
      can_manage_members: perm('can_manage_members', false),
      can_manage_cargo: perm('can_manage_cargo', true),
    }

    const { error: saveMemberError } = await admin
      .from('company_members')
      .insert(memberRow)

    if (saveMemberError) {
      console.error('[create-member] membership', saveMemberError.code)

      return rollback(
        'Không thêm được nhân viên vào công ty: ' +
        saveMemberError.message
      )
    }

    return resp(200, {
      ok: true,
      user_id: newId,
      email,
      username,
      full_name: fullName,
      role,
      is_super_admin: false,
    })

  } catch (error) {
    console.error('[create-member] Server error', error?.name)

    return resp(500, {
      error: 'Lỗi máy chủ khi tạo tài khoản',
    })
  }
}
