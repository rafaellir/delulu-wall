"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, ExternalLink, Shield } from "lucide-react";

export default function SiteFooter() {
  const ca = process.env.NEXT_PUBLIC_CA?.trim() ?? "";
  const [copied, setCopied] = useState(false);

  async function copyCa() {
    if (!ca) return;
    try {
      await navigator.clipboard.writeText(ca);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <footer className="relative z-10 mt-24 border-t border-[#5a2e1f]/60 bg-[#07060f]/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-[#fff3d6]">
            <Link href="/" className="hover:text-[#ff7ab0] transition">
              Delulu Wall
            </Link>
            <a
              href="https://x.com/i/communities/1902568279086133473"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#fff3d6]/80 hover:text-[#ff7ab0] transition"
            >
              <span>X / Community</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-[#fff3d6]/60 hover:text-[#ffd23f] transition"
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mod</span>
            </Link>
          </div>
          <p className="font-mono text-xs text-[#fff3d6]/65">
            Delulu is a memecoin and a meme. Nothing here is financial advice.
          </p>
        </div>

        {ca.length > 0 && (
          <button
            type="button"
            onClick={copyCa}
            className="sticker-pill inline-flex items-center gap-2 self-start rounded-full bg-[#12104a] px-4 py-2 font-mono text-xs text-[#fff3d6] transition hover:bg-[#5b2f9e] sm:self-auto"
          >
            <span className="text-[#ffd23f] font-bold">CA:</span>
            <span className="max-w-[160px] truncate">{ca}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#ffd23f]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#ff7ab0]" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </footer>
  );
}
