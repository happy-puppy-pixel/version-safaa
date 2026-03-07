import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Ne pas ajouter Authorization sur les endpoints d'auth (login, register)
  const url = req.url;
  if (url.includes('/auth/login') || url.includes('/auth/register')) {
    return next(req);
  }
  const token = localStorage.getItem('accessToken');
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }
  return next(req);
};
