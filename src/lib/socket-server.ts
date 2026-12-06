import type { Server as SocketIOServer } from "socket.io";

declare global {
  var ioInstance: SocketIOServer | undefined;
  var userSocketMap: Record<string, Set<string>> | undefined;
}

export function getUserSocketMap(): Record<string, Set<string>> {
  if (!globalThis.userSocketMap) {
    globalThis.userSocketMap = {};
  }
  return globalThis.userSocketMap;
}

export function addUserSocket(userId: string, socketId: string): void {
  const map = getUserSocketMap();
  if (!map[userId]) {
    map[userId] = new Set();
  }
  map[userId].add(socketId);
}

export function removeUserSocket(userId: string, socketId: string): void {
  const map = getUserSocketMap();
  const sockets = map[userId];
  if (!sockets) return;
  sockets.delete(socketId);
  if (sockets.size === 0) {
    delete map[userId];
  }
}

export function getOnlineUserIds(): string[] {
  return Object.keys(getUserSocketMap());
}

export function getReceiverSocketIds(userId: string): string[] {
  const sockets = getUserSocketMap()[userId];
  return sockets ? Array.from(sockets) : [];
}

export function setIO(io: SocketIOServer): void {
  globalThis.ioInstance = io;
}

export function getIO(): SocketIOServer | undefined {
  return globalThis.ioInstance;
}
