import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { AccountService } from '../../account/account-service';

export const authGuard: CanActivateFn = (_route, state) => {
  const accountService = inject(AccountService);
  const router = inject(Router);

  if (accountService.isAuthenticated()) {
    return true;
  }

  const loginTree = router.createUrlTree(['/account/login'], {
    queryParams: { returnUrl: state.url },
  });

  return new RedirectCommand(loginTree, { replaceUrl: true });
};
