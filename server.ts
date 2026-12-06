import "dotenv/config";
import { createServer } from "http";
import jwt from "jsonwebtoken";
import next from "next";
import { Server as SocketIOServer } from "socket.io";
import { JWT_COOKIE_NAME } from "./src/lib/auth";
import {
  addUserSocket,
  getOnlineUserIds,
  removeUserSocket,
  setIO,
} from "./src/lib/socket-server";

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

function parseCookieValue(
  cookieHeader: string | undefined,
  name: string
): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return undefined;
}

app.prepare().then(() => {
  const httpServer = createServer(handler);

  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || true,
      credentials: true,
    },
  });

  io.use((socket, nextMiddleware) => {
    try {
      const secret = process.env.JWT_SECRET;
      if (!secret) {
        return nextMiddleware(new Error("Server configuration error"));
      }

      const token = parseCookieValue(
        socket.handshake.headers.cookie,
        JWT_COOKIE_NAME
      );
      if (!token) {
        return nextMiddleware(new Error("Unauthorized"));
      }

      const decoded = jwt.verify(token, secret) as { userId?: string };
      if (!decoded?.userId) {
        return nextMiddleware(new Error("Unauthorized"));
      }

      socket.data.userId = decoded.userId;
      nextMiddleware();
    } catch {
      nextMiddleware(new Error("Unauthorized"));
    }
  });

  setIO(io);

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;
    console.log("A user connected", socket.id);

    addUserSocket(userId, socket.id);
    io.emit("getOnlineUsers", getOnlineUserIds());

    socket.on("disconnect", () => {
      console.log("A user disconnected", socket.id);
      removeUserSocket(userId, socket.id);
      io.emit("getOnlineUsers", getOnlineUserIds());
    });
  });

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
