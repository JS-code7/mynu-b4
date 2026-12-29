"use client";

import Image from "next/image";
import { Download, Printer, QrCode, RefreshCw, ShieldOff } from "lucide-react";
import { useState } from "react";
import type { QrActions } from "@/lib/admin/handlers";
import type { AdminTable, QrStatus, StatusTone } from "@/lib/admin/types";
import { Button } from "./button";
import { Modal } from "./modal";
import { QrPreview, qrUrl, useOrigin } from "./qr-preview";
import { StatusBadge } from "./status-badge";
import { UNSAVED_NOTICE, useToast } from "./toast";

interface QrManagerProps {
  initialTables: AdminTable[];
  restaurant: { name: string; logoUrl: string };
  actions?: QrActions;
}

const QR_STATUS: Record<QrStatus, { label: string; tone: StatusTone }> = {
  active: { label: "Active", tone: "success" },
  revoked: { label: "Revoked", tone: "danger" },
  "not-generated": { label: "Not generated", tone: "neutral" },
};

type Dialog = { kind: "print" | "regenerate" | "revoke"; table: AdminTable } | null;

const newToken = (label: string) => `${label.toLowerCase().replace(/[^a-z0-9]/g, "")}-${crypto.randomUUID().slice(0, 8)}`;

export function QrManager({ initialTables, restaurant, actions = {} }: QrManagerProps) {
  const { notify } = useToast();
  const origin = useOrigin();
  const [tables, setTables] = useState(initialTables);
  const [dialog, setDialog] = useState<Dialog>(null);

  const patch = (id: string, change: Partial<AdminTable>) => setTables((list) => list.map((t) => (t.id === id ? { ...t, ...change } : t)));

  const generate = (t: AdminTable) => {
    patch(t.id, { qrToken: newToken(t.label), qrStatus: "active" });
    void actions.generate?.(t.id);
    notify(UNSAVED_NOTICE);
  };

  const download = (t: AdminTable) => {
    const svg = document.getElementById(`qr-${t.id}`);
    if (!svg) return;
    const source = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([source], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `qr-${t.label}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const counts = {
    active: tables.filter((t) => t.qrStatus === "active").length,
    revoked: tables.filter((t) => t.qrStatus === "revoked").length,
    missing: tables.filter((t) => t.qrStatus === "not-generated").length,
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground tabular-nums">
        {counts.active} active · {counts.revoked} revoked · {counts.missing} not generated
      </p>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {tables.map((t) => (
          <li key={t.id} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-serif text-2xl leading-none">{t.label}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t.zone} · {t.capacity} seats
                </p>
              </div>
              <StatusBadge tone={QR_STATUS[t.qrStatus].tone}>{QR_STATUS[t.qrStatus].label}</StatusBadge>
            </div>

            <div className="flex justify-center rounded-lg bg-muted py-4">
              <QrPreview id={`qr-${t.id}`} token={t.qrToken} revoked={t.qrStatus === "revoked"} size={132} />
            </div>

            {t.qrToken ? <p className="truncate text-xs text-muted-foreground" title={qrUrl(origin, t.qrToken)}>/q/{t.qrToken}</p> : null}

            <div className="mt-auto grid grid-cols-2 gap-2">
              {t.qrStatus === "not-generated" ? (
                <Button variant="primary" onClick={() => generate(t)} className="col-span-2">
                  <QrCode className="size-4" aria-hidden /> Generate QR
                </Button>
              ) : t.qrStatus === "revoked" ? (
                <Button variant="primary" onClick={() => generate(t)} className="col-span-2">
                  <QrCode className="size-4" aria-hidden /> Issue new QR
                </Button>
              ) : (
                <>
                  <Button size="sm" onClick={() => download(t)}>
                    <Download className="size-4" aria-hidden /> Download
                  </Button>
                  <Button size="sm" onClick={() => setDialog({ kind: "print", table: t })}>
                    <Printer className="size-4" aria-hidden /> Print
                  </Button>
                  <Button size="sm" onClick={() => setDialog({ kind: "regenerate", table: t })}>
                    <RefreshCw className="size-4" aria-hidden /> New token
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setDialog({ kind: "revoke", table: t })}>
                    <ShieldOff className="size-4" aria-hidden /> Revoke
                  </Button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={dialog?.kind === "print"}
        onClose={() => setDialog(null)}
        title={dialog ? `Print QR · ${dialog.table.label}` : "Print QR"}
        description="Printed on a standard table tent. Use your browser's print dialog to choose the paper size."
        footer={
          <>
            <Button onClick={() => setDialog(null)}>Close</Button>
            <Button variant="primary" onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden /> Print
            </Button>
          </>
        }
      >
        {dialog?.kind === "print" ? (
          <div id="qr-print" className="mx-auto flex w-full max-w-xs flex-col items-center gap-3 rounded-lg border border-border bg-soft-white p-6 text-center text-ink">
            <Image src={restaurant.logoUrl} alt="" width={56} height={56} className="size-14 rounded-full object-cover" />
            <p className="font-serif text-xl">{restaurant.name}</p>
            <QrPreview token={dialog.table.qrToken} size={200} />
            <p className="font-serif text-3xl">Table {dialog.table.label}</p>
            <p className="text-sm text-ink/70">Scan to view the menu and order from your table.</p>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={dialog?.kind === "regenerate"}
        onClose={() => setDialog(null)}
        title={dialog ? `New token for ${dialog.table.label}?` : ""}
        footer={
          <>
            <Button onClick={() => setDialog(null)}>Keep current</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (dialog) {
                  patch(dialog.table.id, { qrToken: newToken(dialog.table.label), qrStatus: "active" });
                  void actions.regenerateToken?.(dialog.table.id);
                  notify(UNSAVED_NOTICE);
                }
                setDialog(null);
              }}
            >
              Create new token
            </Button>
          </>
        }
      >
        <p className="text-sm text-pretty">The printed QR for this table stops working immediately. Reprint and replace it on the table.</p>
      </Modal>

      <Modal
        open={dialog?.kind === "revoke"}
        onClose={() => setDialog(null)}
        title={dialog ? `Revoke QR for ${dialog.table.label}?` : ""}
        footer={
          <>
            <Button onClick={() => setDialog(null)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                if (dialog) {
                  patch(dialog.table.id, { qrStatus: "revoked" });
                  void actions.revoke?.(dialog.table.id);
                  notify(UNSAVED_NOTICE);
                }
                setDialog(null);
              }}
            >
              Revoke QR
            </Button>
          </>
        }
      >
        <p className="text-sm text-pretty">Guests who scan this code will see that it isn&apos;t active. You can issue a new QR at any time.</p>
      </Modal>
    </div>
  );
}
