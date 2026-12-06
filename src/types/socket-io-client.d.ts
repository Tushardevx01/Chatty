declare module "socket.io-client" {
  export interface Socket {
    connected: boolean;
    connect(): this;
    disconnect(): this;
    on<T extends unknown[]>(
      event: string,
      listener: (...args: T) => void
    ): this;
    off<T extends unknown[]>(
      event: string,
      listener?: (...args: T) => void
    ): this;
  }

  export function io(opts?: {
    withCredentials?: boolean;
    reconnectionAttempts?: number;
    query?: Record<string, string>;
    [key: string]: unknown;
  }): Socket;
}
