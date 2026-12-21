export interface MockResponse {
  status: number;
  body: any;
  headers: Record<string, string>;
}

export function createMockReq(options: {
  method?: string;
  url?: string;
  params?: Record<string, string>;
  headers?: Record<string, string>;
  query?: Record<string, any>;
  body?: any;
  ip?: string;
}): any {
  return {
    method: options.method || "GET",
    url: options.url || "/",
    params: options.params || {},
    headers: options.headers || {},
    query: options.query || {},
    body: options.body || {},
    ip: options.ip || "127.0.0.1",
    socket: { remoteAddress: options.ip || "127.0.0.1" },
  };
}

export function createMockRes(): {
  res: any;
  promise: Promise<MockResponse>;
} {
  let statusCode = 200;
  const headers: Record<string, string> = {};
  let resolver: (val: MockResponse) => void;

  const promise = new Promise<MockResponse>((resolve) => {
    resolver = resolve;
  });

  const res: any = {
    status(code: number) {
      statusCode = code;
      return res;
    },
    setHeader(key: string, val: string) {
      headers[key.toLowerCase()] = String(val);
      return res;
    },
    json(data: any) {
      resolver({ status: statusCode, body: data, headers });
      return res;
    },
    send(data: any) {
      resolver({ status: statusCode, body: data, headers });
      return res;
    },
  };

  return { res, promise };
}
