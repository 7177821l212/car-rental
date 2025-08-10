import { HttpInterceptorFn } from '@angular/common/http';

// Helper function to get cookie value
function getCookie(name: string): string | null {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
}

export const AuthInterceptor: HttpInterceptorFn = (request, next) => {
  // Get token from localStorage first
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  let token = currentUser.token;
  
  // If no token in localStorage, try to get from cookies
  if (!token) {
    const refreshToken = getCookie('refreshToken');
    if (refreshToken) {
      console.log('🔄 Found refresh token in cookies, but need access token');
      console.log('Refresh token preview:', refreshToken.substring(0, 20) + '...');
    }
  }
  
  console.log('🔍 AuthInterceptor Debug:');
  console.log('Request URL:', request.url);
  console.log('Request method:', request.method);
  console.log('localStorage currentUser:', currentUser);
  console.log('localStorage token:', token);
  console.log('Token length:', token ? token.length : 0);
  console.log('All cookies:', document.cookie);
  
  if (token) {
    console.log('✅ Adding Authorization header with token');
    console.log('Token preview:', token.substring(0, 20) + '...');
    request = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('✅ Request headers after adding token:', request.headers);
  } else {
    console.log('❌ No access token found');
    console.log('Available localStorage keys:', Object.keys(localStorage));
    console.log('localStorage content:', localStorage.getItem('currentUser'));
    console.log('ℹ️ User needs to log in again to get a fresh access token');
  }
  
  return next(request);
};
