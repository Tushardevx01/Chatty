import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";
import { getIO, getReceiverSocketIds } from "@/lib/socket-server";
import Message from "@/models/Message";
import User from "@/models/User";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthUser();
    if (auth.error) return auth.error;

    const { id: receiverId } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(receiverId)) {
      return NextResponse.json(
        { error: "Invalid receiver ID" },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    const { text, image } = body as Record<string, unknown>;

    const trimmedText =
      typeof text === "string" && text.trim() ? text.trim() : undefined;
    const validImage =
      typeof image === "string" && image.startsWith("data:image/")
        ? image
        : undefined;

    if (image && !validImage) {
      return NextResponse.json(
        { error: "Invalid image format" },
        { status: 400 }
      );
    }

    if (!trimmedText && !validImage) {
      return NextResponse.json(
        { error: "Message text or image is required" },
        { status: 400 }
      );
    }

    const receiverExists = await User.exists({ _id: receiverId });
    if (!receiverExists) {
      return NextResponse.json(
        { error: "Receiver not found" },
        { status: 404 }
      );
    }

    const senderId = auth.user._id;

    let imageUrl: string | undefined;
    if (validImage) {
      const uploadResponse = await cloudinary.uploader.upload(validImage);
      imageUrl = uploadResponse.secure_url;
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      text: trimmedText,
      image: imageUrl,
    });

    await newMessage.save();

    const receiverSocketIds = getReceiverSocketIds(receiverId);
    const io = getIO();
    if (io && receiverSocketIds.length > 0) {
      for (const socketId of receiverSocketIds) {
        io.to(socketId).emit("newMessage", newMessage);
      }
    }

    return NextResponse.json(newMessage, { status: 201 });
  } catch (error) {
    console.error("Error in sendMessage route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
