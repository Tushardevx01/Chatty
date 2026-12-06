import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User, { IUser } from "@/models/User";

export const JWT_COOKIE_NAME = "jwt";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function generateToken(userId: string): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not defined");
  }
  return jwt.sign({ userId }, secret, { expiresIn: "7d" });
}

function isSecureRequest(req?: NextRequest): boolean {
  if (!req) {
    return process.env.NODE_ENV === "production";
  }
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim() === "https";
  }
  return req.nextUrl.protocol === "https:";
}

export function setAuthCookie(
  response: NextResponse,
  token: string,
  req?: NextRequest
): void {
  response.cookies.set(JWT_COOKIE_NAME, token, {
    maxAge: SEVEN_DAYS_MS / 1000,
    httpOnly: true,
    sameSite: "strict",
    secure: isSecureRequest(req),
    path: "/",
  });
}

export function clearAuthCookie(response: NextResponse): void {
  response.cookies.set(JWT_COOKIE_NAME, "", {
    maxAge: 0,
    path: "/",
  });
}

export async function getAuthUser(): Promise<
  | { user: Omit<IUser, "password">; error?: never }
  | { user?: never; error: NextResponse }
> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(JWT_COOKIE_NAME)?.value;

    if (!token) {
      return {
        error: NextResponse.json(
          { message: "Unauthorized - No Token Provided" },
          { status: 401 }
        ),
      };
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET environment variable is not defined");
    }

    let decoded: { userId?: string };
    try {
      decoded = jwt.verify(token, secret) as { userId?: string };
    } catch {
      const res = NextResponse.json(
        { message: "Unauthorized - Invalid Token" },
        { status: 401 }
      );
      clearAuthCookie(res);
      return { error: res };
    }

    if (!decoded?.userId) {
      const res = NextResponse.json(
        { message: "Unauthorized - Invalid Token" },
        { status: 401 }
      );
      clearAuthCookie(res);
      return { error: res };
    }

    await connectDB();
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      const res = NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
      clearAuthCookie(res);
      return { error: res };
    }

    return { user };
  } catch (error) {
    console.error("Error in getAuthUser:", error);
    return {
      error: NextResponse.json(
        { message: "Internal server error" },
        { status: 500 }
      ),
    };
  }
}
