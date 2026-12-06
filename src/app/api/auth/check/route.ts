import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  try {
    const auth = await getAuthUser();
    if (auth.error) return auth.error;

    return NextResponse.json(auth.user, { status: 200 });
  } catch (error) {
    console.error("Error in checkAuth route:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
