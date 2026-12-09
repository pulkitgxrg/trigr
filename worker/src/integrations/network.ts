import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import { RetryableError, isRetryableStatus, parseRetryAfter } from "../retry";

const TIMEOUT_MS = 10_000;
const MAX_RESPONSE_BYTES = 1024 * 1024;

const blocked = new net.BlockList();

for (const [address, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  blocked.addSubnet(address, prefix, "ipv4");
}

for (const [address, prefix] of [
  ["::", 128],
  ["::1", 128],
  ["100::", 64],
  ["2001:db8::", 32],
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8],
] as const) {
  blocked.addSubnet(address, prefix, "ipv6");
}

function ipv6Groups(address: string): number[] | null {
  let addr = address.toLowerCase().split("%")[0];
  const dotted = addr.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/);

  if (dotted) {
    const [a, b, c, d] = dotted.slice(1).map(Number);
    addr = addr.slice(0, dotted.index) + `${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`;
  }
  
  const [head, tail] = addr.split("::");
  const headParts = head ? head.split(":") : [];
  const tailParts = tail !== undefined && tail !== "" ? tail.split(":") : [];
  const missing = 8 - headParts.length - tailParts.length;
  
  if (addr.includes("::") ? missing < 1 : missing !== 0) return null;
  
  const parts = [...headParts, ...Array(addr.includes("::") ? missing : 0).fill("0"), ...tailParts];
  const groups = parts.map((p) => parseInt(p, 16));
  
  return groups.length === 8 && groups.every((g) => Number.isInteger(g) && g >= 0 && g <= 0xffff) ? groups : null;
}

function embeddedIpv4(groups: number[]): string | null {
  const isMapped = groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff;
  const isNat64 = groups[0] === 0x64 && groups[1] === 0xff9b && groups.slice(2, 6).every((g) => g === 0);
  
  if (!isMapped && !isNat64) return null;
  
  return [groups[6] >> 8, groups[6] & 0xff, groups[7] >> 8, groups[7] & 0xff].join(".");
}

export function isBlockedAddress(address: string) {
  const family = net.isIP(address);
  
  if (family === 4) return blocked.check(address, "ipv4");
  if (family === 6) {
    const groups = ipv6Groups(address);
    if (!groups) return true;
  
    const v4 = embeddedIpv4(groups);
    if (v4) return blocked.check(v4, "ipv4");
  
    return blocked.check(address, "ipv6");
  }
  
  return true;
}

const safeLookup: net.LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { all: true, family: options.family ?? 0 }, (err, addresses) => {
    if (err) return callback(err, "", 0);
    
    const allowed = addresses.filter((a) => !isBlockedAddress(a.address));
    
    if (allowed.length === 0 || allowed.length !== addresses.length) {
      return callback(new Error(`Requests to private or internal addresses are not allowed (${hostname})`), "", 0);
    }
    
    if ((options as { all?: boolean }).all) {
      return (callback as unknown as (e: null, a: dns.LookupAddress[]) => void)(null, allowed);
    }
    
    callback(null, allowed[0].address, allowed[0].family);
  });
};

export function parseUrl(raw: string) {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error(`Invalid URL: ${raw}`);
  }
  
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Only http and https URLs are allowed");
  }
  
  if (url.username || url.password) {
    throw new Error("Put credentials in headers, not in the URL");
  }
  
  const host = url.hostname.replace(/^\[|\]$/g, "");
  
  if (net.isIP(host) && isBlockedAddress(host)) {
    throw new Error(`Requests to private or internal addresses are not allowed (${host})`);
  }
  
  return url;
}

export type HttpResult = { status: number; body: string; retryAfter?: string };

export function request(
  url: URL,
  method: string,
  headers: Record<string, string>,
  body?: string,
  timeoutMs = TIMEOUT_MS,
): Promise<HttpResult> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const finalHeaders = body !== undefined ? { ...headers, "Content-Length": String(Buffer.byteLength(body)) } : headers;
    const req = client.request(
      url,
      { method, headers: finalHeaders, lookup: safeLookup, timeout: timeoutMs },
      (res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size <= MAX_RESPONSE_BYTES) chunks.push(chunk);
        });
        res.on("end", () =>
          resolve({
            status: res.statusCode ?? 0,
            body: Buffer.concat(chunks).toString("utf8"),
            retryAfter: res.headers["retry-after"],
          }),
        );
        res.on("error", reject);
      },
    );
    req.on("timeout", () => req.destroy(new RetryableError(`Request timed out after ${timeoutMs / 1000}s`)));
    req.on("error", reject);
  
    if (body !== undefined) req.write(body);
    req.end();
  });
}

export const httpError = (message: string, result: HttpResult) =>
  isRetryableStatus(result.status) ? new RetryableError(message, parseRetryAfter(result.retryAfter)) : new Error(message);

export function expectOk(service: string, result: HttpResult) {
  if (result.status < 200 || result.status >= 300) {
    throw httpError(`${service} responded with ${result.status}: ${result.body.slice(0, 300)}`, result);
  }
}

export const truncate = (text: string, limit: number) => (text.length > limit ? `${text.slice(0, limit - 1)}…` : text);

export function postJson(
  url: URL,
  payload: unknown,
  contentType = "application/json",
  headers: Record<string, string> = {},
  timeoutMs?: number,
) {
  return request(url, "POST", { ...headers, "Content-Type": contentType }, JSON.stringify(payload), timeoutMs);
}
