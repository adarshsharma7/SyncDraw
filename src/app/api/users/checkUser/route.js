import { NextResponse } from 'next/server';
import { dbConnect } from '@/dbConfig/dbConfig';
import User from '@/models/userModel';
import jwt from 'jsonwebtoken';

const clearTokenResponse = (message) => {
  const res = NextResponse.json({ success: false, message }, { status: 401 });
  const secureFlag = process.env.NODE_ENV === 'production' ? ' Secure;' : '';
  res.headers.set('Set-Cookie', `token=; HttpOnly;${secureFlag} Path=/; Max-Age=0; SameSite=Lax;`);
  return res;
};

export async function GET(req) {
  const cookies = req.cookies;

  if (!cookies) {
    return NextResponse.json({
      success: false,
      message: "No token provided"
    }, { status: 401 });
  }

  const token = cookies.get('token')?.value;
  if (!token) {
    return NextResponse.json({
      success: false,
      message: "No token provided"
    }, { status: 401 });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return clearTokenResponse("Invalid or expired token");
  }

  if (!decoded || !decoded.id) {
    return clearTokenResponse("Invalid Token");
  }

  try {
    await dbConnect();

    const user = await User.findById(decoded.id).select('fullName avatar username');

    if (!user) {
      return clearTokenResponse("User not found");
    }

    return NextResponse.json({
      success: true,
      message: "User found",
      userData: user,
    }, { status: 200 });

  } catch (error) {
    console.log("Error in user check backend:", error);
    return NextResponse.json({
      success: false,
      message: "Error checking user"
    }, { status: 500 });
  }
}
