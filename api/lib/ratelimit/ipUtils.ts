import type { Context } from "hono";
import { isIP } from "node:net";
import { timingSafeEqual } from "node:crypto";
import { isTrustedProxy } from "./cidr";

const REQUEST_COST: Record<string, number> = {
  GET: 1,
  HEAD: 1,
  POST: 2,
  PUT: 2,
  PATCH: 2,
  DELETE: 3,
};

export function normalizeIp(ip: string | null | undefined): string {
  if (!ip || ip === "unknown") return "unknown";
  const lower = ip.toLowerCase();
  if (isIP(lower) !== 6) return lower;
  const canonical = new URL(`http://[${lower.split("%")[0]}]/`).hostname.slice(1, -1);
  const mapped = /^::ffff:([0-9a-f]+):([0-9a-f]+)$/.exec(canonical);
  if (mapped) {
    const high = parseInt(mapped[1], 16);
    const low = parseInt(mapped[2], 16);
    return [high >> 8, high & 255, low >> 8, low & 255].join(".");
  }
  return canonical;
}

export function resolveClientIpFromHeaders(
  forwardedForHeader: string | null,
  remoteAddress: string,
  trustedCidrs?: string[]
): string {
  const remote = normalizeIp(remoteAddress || "");
  const forwardedIpAddresses = (forwardedForHeader || "")
    .split(",")
    .map(ip => normalizeIp(ip.trim()))
    .filter(ip => isIP(ip) !== 0);

  if (!isIP(remote)) return "unknown";

  if (!isTrustedProxy(remote, trustedCidrs)) {
    return remote;
  }

  for (let i = forwardedIpAddresses.length - 1; i >= 0; i--) {
    if (!isTrustedProxy(forwardedIpAddresses[i], trustedCidrs)) {
      return forwardedIpAddresses[i];
    }
  }

  return forwardedIpAddresses[0] || remote;
}

export function assertionEnabled(): boolean {
  return Boolean(process.env.CLIENT_IP_HEADER || process.env.CLIENT_IP_PROXY_TOKEN);
}

export function getClientIp(c: Context, trustedCidrs?: string[]): string {
  const forwardedForHeader = c.req.header("x-forwarded-for") || null;
  const remoteAddress =
    (c.env as { incoming?: { socket?: { remoteAddress?: string } } | undefined })?.incoming?.socket?.remoteAddress ||
    "";
  if (assertionEnabled()) {
    const peer = normalizeIp(remoteAddress);
    const name = (process.env.CLIENT_IP_HEADER || "").toLowerCase();
    const token = process.env.CLIENT_IP_PROXY_TOKEN || "";
    if (
      !isIP(peer) ||
      !isTrustedProxy(peer, trustedCidrs) ||
      !/^[a-z]/.test(name) ||
      /[^a-z0-9-]/.test(name) ||
      name === "x-client-ip-proxy-token" ||
      token.length < 32 ||
      /[^\x21-\x2b\x2d-\x7e]/.test(token)
    )
      return "unknown";
    const supplied = c.req.header("x-client-ip-proxy-token");
    const value = c.req.header(name);
    if (typeof supplied !== "string" || typeof value !== "string") return "unknown";
    const a = Buffer.from(supplied),
      b = Buffer.from(token);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return "unknown";
    const ip = value.trim();
    return !ip.includes("%") && isIP(ip) ? normalizeIp(ip) : "unknown";
  }
  return resolveClientIpFromHeaders(forwardedForHeader, remoteAddress, trustedCidrs);
}

export function getRequestCost(method: string): number {
  return REQUEST_COST[method] || 1;
}
