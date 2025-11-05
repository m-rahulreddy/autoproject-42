import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const roleGuard = (roles: string[]): CanActivateFn => () => {
  const router = inject(Router);
  const raw = localStorage.getItem('auth_user');
  const user = raw ? JSON.parse(raw) : null;
  if (!user || !roles.includes(user.role)) {
    router.navigate(['/auth']);
    return false;
  }
  return true;
};
