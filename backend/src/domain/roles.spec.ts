import { hasMinimumRole, Role } from '../domain/roles';

describe('hasMinimumRole', () => {
  it('allows Legal Admin to access all roles', () => {
    expect(hasMinimumRole(Role.LEGAL_ADMIN, Role.VIEWER)).toBe(true);
    expect(hasMinimumRole(Role.LEGAL_ADMIN, Role.LEGAL_MANAGER)).toBe(true);
  });

  it('denies Viewer from Manager role', () => {
    expect(hasMinimumRole(Role.VIEWER, Role.LEGAL_MANAGER)).toBe(false);
  });

  it('allows Legal Counsel to access Viewer role', () => {
    expect(hasMinimumRole(Role.LEGAL_COUNSEL, Role.VIEWER)).toBe(true);
  });
});
