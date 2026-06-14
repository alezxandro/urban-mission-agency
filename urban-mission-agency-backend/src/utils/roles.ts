export function isModeratorRole(role?: string | null): boolean {
  return role === 'moderator' || role === 'admin';
}
