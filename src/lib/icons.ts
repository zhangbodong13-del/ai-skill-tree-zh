import brandsRaw from "@/data/brands.json";
import type { BrandSvgIcon, SourceInfo } from "./types";

interface BrandsDataset {
  svgIcons: Record<string, BrandSvgIcon>;
  domains: Record<string, [string, string, string]>;
}

const brands = brandsRaw as unknown as BrandsDataset;
const SUBDOMAIN_STRIP_RE =
  /^(docs|blog|help|support|developers|developer|academy|learn|resources|api|platform|code|extensions|journals|web|ocw|course|genai)\./;
const sourceCache = new Map<string, SourceInfo>();

function stripSubdomain(host: string): string {
  const stripped = host.replace(SUBDOMAIN_STRIP_RE, "");
  return stripped.includes(".") ? stripped : host;
}

function capitalizeDomain(host: string): string {
  const part = host.split(".")[0] || host;
  return part.charAt(0).toUpperCase() + part.slice(1);
}

const INLINE_SVG_DOMAINS: Record<string, boolean> = {
  "youtube.com": true,
  "github.com": true,
  "x.com": true,
};

export function getSourceInfo(rawUrl?: string | null): SourceInfo {
  if (!rawUrl) {
    return {
      domain: "web",
      iconDomain: "",
      label: "Web",
      favicon: "",
      color: "#475569",
      svgIcon: null,
    };
  }

  try {
    const normalized = rawUrl.includes("://") ? rawUrl : `https://${rawUrl}`;
    const parsed = new URL(normalized);
    const host = parsed.hostname
      .toLowerCase()
      .replace(/^www\./, "")
      .replace(/^m\./, "");
    const cacheKey =
      host === "support.google.com" && parsed.pathname.startsWith("/youtube")
        ? "support.google.com/youtube"
        : host;

    const cached = sourceCache.get(cacheKey);
    if (cached) return cached;

    let label: string;
    let domain: string;
    let color: string;

    if (cacheKey === "support.google.com/youtube") {
      label = "YouTube Help";
      domain = "youtube.com";
      color = "#ff0033";
    } else if (brands.domains[host]) {
      [label, domain, color] = brands.domains[host];
    } else {
      domain = stripSubdomain(host);
      if (brands.domains[domain]) {
        [label, domain, color] = brands.domains[domain];
      } else {
        label = capitalizeDomain(domain);
        color = "#475569";
      }
    }

    const info: SourceInfo = {
      domain,
      label,
      color,
      svgIcon: (INLINE_SVG_DOMAINS[domain] && brands.svgIcons[domain]) || null,
      favicon: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`,
    };
    sourceCache.set(cacheKey, info);
    return info;
  } catch {
    return {
      domain: "web",
      iconDomain: "",
      label: "Web",
      favicon: "",
      color: "#475569",
      svgIcon: null,
    };
  }
}

export function getInitials(label?: string): string {
  return (label || "W").replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "W";
}
