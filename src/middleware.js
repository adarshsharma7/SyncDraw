import { NextResponse } from 'next/server';

async function verifyJwtHS256(token, secret) {
  try {
    if (!token || !secret) return false;
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const [headerB64, payloadB64, sigB64] = parts;
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const pad = (s) => s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
    const sigBytes = Uint8Array.from(atob(pad(sigB64)), (c) => c.charCodeAt(0));
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(`${headerB64}.${payloadB64}`));
    if (!valid) return false;
    const payload = JSON.parse(atob(pad(payloadB64)));
    if (payload.exp && Date.now() >= payload.exp * 1000) return false;
    return true;
  } catch {
    return false;
  }
}

// Configure the routes to apply this middleware
export const config = {
  matcher: ['/sign-in', '/sign-up', '/verify/:path*', '/forgetpassword'],
};

export async function middleware(request) {
  const path = request.nextUrl.pathname;
  const isPublicPath = path === '/sign-in' || path === '/sign-up' || path.startsWith('/verify') || path === '/forgetpassword';

  const token = request.cookies.get("token")?.value || "";
  if (token && isPublicPath) {
    const isValid = await verifyJwtHS256(token, process.env.JWT_SECRET);
    if (isValid) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    const response = NextResponse.next();
    response.cookies.delete("token");
    return response;
  }

  // Allow the request to proceed if authenticated or accessing a public path
  return NextResponse.next();
}
