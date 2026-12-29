"use client";

import { QRCodeSVG } from "qrcode.react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};
const getOrigin = () => window.location.origin;
const getServerOrigin = () => "";

export function useOrigin() {
  return useSyncExternalStore(subscribe, getOrigin, getServerOrigin);
}

export function qrUrl(origin: string, token: string) {
  return `${origin}/q/${token}`;
}

interface QrPreviewProps {
  token: string | null;
  revoked?: boolean;
  size?: number;
  className?: string;
  id?: string;
}

export function QrPreview({ token, revoked, size = 160, className, id }: QrPreviewProps) {
  const origin = useOrigin();
  if (!token) {
    return (
      <div
        className={cn("flex items-center justify-center rounded-lg border border-dashed border-border bg-muted p-3 text-center text-xs text-muted-foreground", className)}
        style={{ width: size, height: size }}
      >
        No QR generated
      </div>
    );
  }
  return (
    <div className={cn("relative inline-block rounded-lg bg-soft-white p-3", className)}>
      <QRCodeSVG
        id={id}
        value={qrUrl(origin || "https://your-domain.example", token)}
        size={size}
        level="M"
        fgColor="#27231F"
        bgColor="#FFFCF7"
        role="img"
        aria-label="Table QR code"
        className={cn(revoked && "opacity-25")}
      />
      {revoked ? (
        <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold uppercase tracking-wide text-terracotta-ink">
          Revoked
        </span>
      ) : null}
    </div>
  );
}
