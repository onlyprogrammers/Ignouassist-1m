import { AuthenticatedUser } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'

export type UserRow = {
  id: string
  first_name: string
  last_name: string | null
  email: string
  phone: string | null
  enrollment_number: string | null
  programme: string | null
  role: string
  account_status: string
  email_verified_at: string | null
  auth_provider: string
  photo_url: string | null
}

export type GoogleProfile = {
  sub: string
  email: string
  given_name?: string
  family_name?: string
  name?: string
  picture?: string | null
}

export function userRowToAuthUser(row: UserRow): AuthenticatedUser {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    verified: Boolean(row.email_verified_at),
    firstName: row.first_name,
    lastName: row.last_name,
    programme: row.programme,
    enrollmentNumber: row.enrollment_number,
    authProvider: row.auth_provider,
    photoUrl: row.photo_url,
  }
}

export async function getUserById(userId: string) {
  const result = await queryOptional<UserRow>(
    `select id, first_name, last_name, email, phone, enrollment_number, programme, role,
            account_status, email_verified_at, auth_provider, photo_url
     from users
     where id = $1
     limit 1`,
    [userId],
  )
  return result?.rows[0] ?? null
}

export async function upsertGoogleUser(identity: GoogleProfile) {
  const email = identity.email.toLowerCase()
  const firstName = identity.given_name || identity.name?.split(' ')[0] || 'Student'
  const lastName =
    identity.family_name ||
    (identity.name?.includes(' ') ? identity.name.split(' ').slice(1).join(' ') : null)

  try {
    // Check for existing user by google_sub first (fastest path)
    let result = await queryOptional<UserRow>(
      `select id, first_name, last_name, email, phone, enrollment_number, programme, role,
              account_status, email_verified_at, auth_provider, photo_url
       from users
       where google_sub = $1
       limit 1`,
      [identity.sub],
    )

    // If found by google_sub, update and return
    if (result?.rows[0]) {
      const updated = await queryOptional<UserRow>(
        `update users
         set first_name = coalesce(nullif($2, ''), first_name),
             last_name = coalesce($3, last_name),
             photo_url = coalesce(nullif($4, ''), photo_url),
             account_status = case when account_status = 'suspended' then account_status else 'active' end,
             email_verified_at = coalesce(email_verified_at, now()),
             updated_at = now()
         where id = $1
         returning id, first_name, last_name, email, phone, enrollment_number, programme, role,
                   account_status, email_verified_at, auth_provider, photo_url`,
        [result.rows[0].id, firstName, lastName, identity.picture || null],
      )
      return updated?.rows[0] ?? result.rows[0]
    }

    // Check for existing user by email
    result = await queryOptional<UserRow>(
      `select id, first_name, last_name, email, phone, enrollment_number, programme, role,
              account_status, email_verified_at, auth_provider, photo_url
       from users
       where lower(email) = $1
       limit 1`,
      [email],
    )

    if (result?.rows[0]) {
      const updated = await queryOptional<UserRow>(
        `update users
         set google_sub = $2,
             first_name = coalesce(nullif($3, ''), first_name),
             last_name = coalesce($4, last_name),
             photo_url = coalesce(nullif($5, ''), photo_url),
             auth_provider = case when auth_provider = 'credentials' then 'credentials_google' else auth_provider end,
             account_status = case when account_status = 'suspended' then account_status else 'active' end,
             email_verified_at = coalesce(email_verified_at, now()),
             updated_at = now()
         where id = $1
         returning id, first_name, last_name, email, phone, enrollment_number, programme, role,
                   account_status, email_verified_at, auth_provider, photo_url`,
        [result.rows[0].id, identity.sub, firstName, lastName, identity.picture || null],
      )
      return updated?.rows[0] ?? result.rows[0]
    }

    // Create new user
    const created = await queryOptional<UserRow>(
      `insert into users
        (first_name, last_name, email, password_hash, role, account_status, email_verified_at, auth_provider, google_sub, photo_url, updated_at)
       values ($1, $2, $3, null, 'student', 'active', now(), 'google', $4, $5, now())
       returning id, first_name, last_name, email, phone, enrollment_number, programme, role,
                 account_status, email_verified_at, auth_provider, photo_url`,
      [firstName, lastName, email, identity.sub, identity.picture || null],
    )

    return created?.rows[0] ?? null
  } catch (error) {
    console.error('Google user upsert failed:', error)
    throw new Error('Failed to process Google account')
  }
}
