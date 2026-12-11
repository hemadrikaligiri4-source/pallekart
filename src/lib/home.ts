import type { Role } from './types'

export function homeFor(role: Role) {
  return role === 'SELLER' ? '/s' : role === 'ADMIN' ? '/admin' : '/b'
}
