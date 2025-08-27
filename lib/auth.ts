import { auth } from '@clerk/nextjs';

export type Role = 'practitioner' | 'admin';

export function requireAuthRole(required: Role) {
  const { userId, sessionClaims } = auth();
  if (!userId) {
    throw Object.assign(new Error('Unauthorized'), { status: 401 });
  }
  const roles = (sessionClaims?.roles as string[] | undefined) ?? [];
  if (!roles.includes(required)) {
    throw Object.assign(new Error('Forbidden'), { status: 403 });
  }
  return { userId, roles };
}

export function getAuthOptional() {
  const a = auth();
  return a;
}

