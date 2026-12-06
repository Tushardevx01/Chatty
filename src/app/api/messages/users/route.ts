import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import User from "@/models/User";

export async function GET() {
  try {
    const auth = await getAuthUser();
    if (auth.error) return auth.error;

    const filteredUsers = await User.find({
      _id: { $ne: auth.user._id },
    }).select("-password");

    return NextResponse.json(filteredUsers, { status: 200 });
  } catch (error) {
    console.error("Error in getUsersForSidebar route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
