import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import Message from "@/models/Message";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthUser();
    if (auth.error) return auth.error;

    const { id: userToChatId } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(userToChatId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const myId = auth.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    }).sort({ createdAt: 1 });

    return NextResponse.json(messages, { status: 200 });
  } catch (error) {
    console.error("Error in getMessages route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
