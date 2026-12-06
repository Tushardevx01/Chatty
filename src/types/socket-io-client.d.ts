declare module "socket.io-client" {
  export interface Socket {
    connected: boolean;
    connect(): this;
    disconnect(): this;
    on(event: string, listener: (...args: any[]) => void): this;
    off(event: string, listener?: (...args: any[]) => void): this;
  }

  export function io(
    opts?: {
      query?: Record<string, string>;
      [key: string]: unknown;
    }
  ): Socket;
}
