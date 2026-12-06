import type { Server as SocketIOServer } from "socket.io";

declare global {
  // eslint-disable-next-line no-var
  var ioInstance: SocketIOServer | undefined;
  // eslint-disable-next-line no-var
  var userSocketMap: Record<string, string> | undefined;
}

export function getUserSocketMap(): Record<string, string> {
  if (!globalThis.userSocketMap) {
    globalThis.userSocketMap = {};
  }
  return globalThis.userSocketMap;
}

export function getReceiverSocketId(userId: string): string | undefined {
  return getUserSocketMap()[userId];
}

export function setIO(io: SocketIOServer): void {
  globalThis.ioInstance = io;
}

export function getIO(): SocketIOServer | undefined {
  return globalThis.ioInstance;
}
