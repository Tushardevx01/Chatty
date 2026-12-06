import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";
import User from "@/models/User";

export async function PUT(req: NextRequest) {
  try {
    const auth = await getAuthUser();
    if (auth.error) return auth.error;

    const { profilePic } = await req.json();
    if (!profilePic) {
      return NextResponse.json(
        { message: "Profile pic is required" },
        { status: 400 }
      );
    }

    const uploadResponse = await cloudinary.uploader.upload(profilePic);
    const updatedUser = await User.findByIdAndUpdate(
      auth.user._id,
      { profilePic: uploadResponse.secure_url },
      { new: true }
    ).select("-password");

    return NextResponse.json(updatedUser, { status: 200 });
  } catch (error) {
    console.error("Error in update-profile route:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
