import { NextResponse } from 'next/server';

export async function GET() {
  const response = NextResponse.json({ success: true, message: 'Logout successful' });

  const secureFlag = process.env.NODE_ENV === 'production' ? ' Secure;' : '';
  response.headers.set('Set-Cookie', `token=; HttpOnly;${secureFlag} Path=/; Max-Age=0; SameSite=Lax;`);

  return response;
}
