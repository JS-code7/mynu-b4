"use client";

import Link from "next/link";
import { ArrowRightLeft, BrushCleaning, DoorClosed, DoorOpen, Eye, Merge, Pencil, Plus, QrCode, ReceiptText, Users } from "lucide-react";
import { useState } from "react";
import { SAMPLE_NOW } from "@/lib/admin/fixtures/operations";
import { TABLE_STATUS, formatDuration, formatDateTime, minutesBetween } from "@/lib/admin/format";
import type { TableActions } from "@/lib/admin/handlers";
import type { AdminOrder, AdminTable, TableInput } from "@/lib/admin/types";
import { formatMoney } from "@/lib/utils";
import { Button, buttonClasses } from "./button";
import { Segmented } from "./fields";
import { Modal } from "./modal";
import { Card, EmptyRow } from "./page-header";
import { QrPreview } from "./qr-preview";
import { StatusBadge } from "./status-badge";
import { TableCard } from "./table-card";
import { TableEditorModal } from "./table-editor-modal";
import { Legend, TableFloorPlan } from "./table-floor-plan";
import { UNSAVED_NOTICE, useToast } from "./toast";

interface TablesWorkspaceProps {
  initialTables: AdminTable[];
  orders: AdminOrder[];
  now?: string;
  actions?: TableActions;
}

type Dialog =
  | { kind: "editor"; table: AdminTable | null }
  | { kind: "qr"; table: AdminTable }
  | { kind: "pick"; mode: "move" | "merge"; table: AdminTable }
  | { kind: "open"; table: AdminTable }
  | { kind: "close"; table: AdminTable }
  | null;

export function TablesWorkspace({ initialTables, orders, now = SAMPLE_NOW, actions = {} }: TablesWorkspaceProps) {
  const { notify } = useToast();
  const [tables, setTables] = useState(initialTables);
  const [selectedId, setSelectedId] = useState<string | null>(initialTables[1]?.id ?? null);
  const [view, setView] = useState<"plan" | "list">("plan");
  const [dialog, setDialog] = useState<Dialog>(null);

  const selected = tables.find((t) => t.id === selectedId) ?? null;
  const patch = (id: string, change: Partial<AdminTable> | ((t: AdminTable) => Partial<AdminTable>)) =>
    setTables((list) => list.map((t) => (t.id === id ? { ...t, ...(typeof change === "function" ? change(t) : change) } : t)));
  const saved = () => notify(UNSAVED_NOTICE);

  const openTable = (t: AdminTable, guests: number) => {
    patch(t.id, { status: "occupied", reservation: undefined, session: { startedAt: now, guests, orderIds: [], billAmount: 0 } });
    void actions.openTable?.(t.id, guests);
    saved();
  };

  const closeSession = (t: AdminTable) => {
    patch(t.id, { status: "needs-cleaning", session: undefined });
    void actions.closeSession?.(t.id);
    saved();
  };

  const markCleaned = (t: AdminTable) => {
    patch(t.id, { status: "available" });
    void actions.markCleaned?.(t.id);
    saved();
  };

  const moveOrMerge = (mode: "move" | "merge", source: AdminTable, target: AdminTable) => {
    if (!source.session) return;
    if (mode === "move") {
      patch(target.id, { status: "occupied", reservation: undefined, session: source.session });
      void actions.moveOrder?.(source.id, target.id);
    } else {
      const base = target.session;
      patch(target.id, {
        status: "occupied",
        session: {
          ...(base ?? source.session),
          guests: (base?.guests ?? 0) + source.session.guests,
          orderIds: [...(base?.orderIds ?? []), ...source.session.orderIds],
          billAmount: (base?.billAmount ?? 0) + source.session.billAmount,
        },
      });
      void actions.mergeTables?.(source.id, target.id);
    }
    patch(source.id, { status: "needs-cleaning", session: undefined });
    setSelectedId(target.id);
    saved();
  };

  const saveTable = (input: TableInput) => {
    if (input.id) {
      patch(input.id, { label: input.label, capacity: input.capacity, zone: input.zone, shape: input.shape });
    } else {
      const index = tables.length;
      const id = `tbl_new_${index + 1}`;
      setTables((list) => [
        ...list,
        {
          id,
          label: input.label,
          capacity: input.capacity,
          zone: input.zone,
          shape: input.shape,
          status: "available",
          position: { x: 12 + (index % 4) * 24, y: 90 },
          qrToken: null,
          qrStatus: "not-generated",
        },
      ]);
      setSelectedId(id);
    }
    void actions.saveTable?.(input);
    saved();
  };

  const counts = {
    available: tables.filter((t) => t.status === "available").length,
    occupied: tables.filter((t) => t.status === "occupied").length,
    reserved: tables.filter((t) => t.status === "reserved").length,
    cleaning: tables.filter((t) => t.status === "needs-cleaning").length,
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground tabular-nums">
          {counts.available} available · {counts.occupied} occupied · {counts.reserved} reserved · {counts.cleaning} need cleaning
        </p>
        <div className="flex items-center gap-2">
          <Segmented
            label="View"
            value={view}
            onChange={setView}
            options={[
              { value: "plan", label: "Floor plan" },
              { value: "list", label: "Cards" },
            ]}
            className="hidden md:inline-flex"
          />
          <Button variant="primary" onClick={() => setDialog({ kind: "editor", table: null })}>
            <Plus className="size-4" aria-hidden /> Add table
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card title="Floor" description="Select a table to see its session">
          <div className={view === "plan" ? "hidden md:block" : "hidden"}>
            <TableFloorPlan tables={tables} selectedId={selectedId} onSelect={setSelectedId} />
          </div>
          <div className={view === "plan" ? "md:hidden" : ""}>
            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {tables.map((t) => (
                <TableCard key={t.id} table={t} now={now} selected={t.id === selectedId} onSelect={setSelectedId} />
              ))}
            </div>
            <div className="mt-3">
              <Legend />
            </div>
          </div>
        </Card>

        <TableDetail
          table={selected}
          orders={orders}
          now={now}
          onEdit={(t) => setDialog({ kind: "editor", table: t })}
          onQr={(t) => setDialog({ kind: "qr", table: t })}
          onOpen={(t) => setDialog({ kind: "open", table: t })}
          onClose={(t) => setDialog({ kind: "close", table: t })}
          onPick={(mode, t) => setDialog({ kind: "pick", mode, table: t })}
          onClean={markCleaned}
          onAddOrder={(t) => {
            void actions.addOrder?.(t.id);
            if (!actions.addOrder) notify("Order entry isn't connected yet. Supply an addOrder handler to enable it.");
          }}
        />
      </div>

      <TableEditorModal
        open={dialog?.kind === "editor"}
        table={dialog?.kind === "editor" ? dialog.table : null}
        existingLabels={tables.map((t) => t.label)}
        onClose={() => setDialog(null)}
        onSave={saveTable}
      />

      <Modal
        open={dialog?.kind === "qr"}
        onClose={() => setDialog(null)}
        title={dialog?.kind === "qr" ? `QR code · ${dialog.table.label}` : "QR code"}
        description="Guests scan this to open the menu for this table."
        footer={
          <Link href="/admin/qr-management" className={buttonClasses("secondary")}>
            Manage QR codes
          </Link>
        }
      >
        {dialog?.kind === "qr" ? (
          <div className="flex flex-col items-center gap-3 py-2">
            <QrPreview token={dialog.table.qrToken} revoked={dialog.table.qrStatus === "revoked"} size={200} />
            <p className="text-sm text-muted-foreground">
              {dialog.table.qrStatus === "active" ? "Active" : dialog.table.qrStatus === "revoked" ? "Revoked" : "Not generated yet"}
            </p>
          </div>
        ) : null}
      </Modal>

      <TablePickerModal
        dialog={dialog?.kind === "pick" ? dialog : null}
        tables={tables}
        onClose={() => setDialog(null)}
        onConfirm={moveOrMerge}
      />

      <OpenTableModal
        table={dialog?.kind === "open" ? dialog.table : null}
        onClose={() => setDialog(null)}
        onConfirm={(t, guests) => {
          openTable(t, guests);
          setDialog(null);
        }}
      />

      <Modal
        open={dialog?.kind === "close"}
        onClose={() => setDialog(null)}
        title={dialog?.kind === "close" ? `Close session · ${dialog.table.label}` : "Close session"}
        footer={
          <>
            <Button onClick={() => setDialog(null)}>Keep open</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (dialog?.kind === "close") closeSession(dialog.table);
                setDialog(null);
              }}
            >
              Close session
            </Button>
          </>
        }
      >
        {dialog?.kind === "close" ? (
          <p className="text-sm text-pretty">
            {dialog.table.session && dialog.table.session.billAmount > 0 ? (
              <>
                This table still has an open bill of{" "}
                <strong className="tabular-nums">{formatMoney(dialog.table.session.billAmount)}</strong>. Record the payment in Billing first, or close
                anyway and settle it later.
              </>
            ) : (
              "The table will be marked as needing cleaning."
            )}
          </p>
        ) : null}
      </Modal>
    </div>
  );
}

interface TableDetailProps {
  table: AdminTable | null;
  orders: AdminOrder[];
  now: string;
  onEdit: (t: AdminTable) => void;
  onQr: (t: AdminTable) => void;
  onOpen: (t: AdminTable) => void;
  onClose: (t: AdminTable) => void;
  onPick: (mode: "move" | "merge", t: AdminTable) => void;
  onClean: (t: AdminTable) => void;
  onAddOrder: (t: AdminTable) => void;
}

function TableDetail({ table, orders, now, onEdit, onQr, onOpen, onClose, onPick, onClean, onAddOrder }: TableDetailProps) {
  if (!table) {
    return (
      <Card title="Table details">
        <EmptyRow>Select a table on the floor plan.</EmptyRow>
      </Card>
    );
  }
  const status = TABLE_STATUS[table.status];
  const session = table.session;
  const tableOrders = session ? orders.filter((o) => session.orderIds.includes(o.id)) : [];

  return (
    <Card
      title={`Table ${table.label}`}
      description={`${table.zone} · ${table.capacity} seats`}
      actions={<StatusBadge tone={status.tone}>{status.label}</StatusBadge>}
      className="self-start"
    >
      <div className="flex flex-col gap-5">
        {session ? (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <Detail label="Session" value={formatDuration(minutesBetween(session.startedAt, now))} />
            <Detail label="Current bill" value={formatMoney(session.billAmount)} />
            <Detail label="Guests" value={String(session.guests)} />
            <Detail label="Customer" value={session.customerName ?? "Not provided"} sub={session.customerPhone} />
          </dl>
        ) : null}

        {table.reservation ? (
          <p className="rounded-lg bg-cocoa/5 px-3 py-2 text-sm">
            Reserved for <strong>{table.reservation.name}</strong> · {table.reservation.guests} guests at {formatDateTime(table.reservation.at)}
          </p>
        ) : null}

        {table.status === "available" ? <p className="text-sm text-muted-foreground">Ready to seat guests.</p> : null}
        {table.status === "needs-cleaning" ? <p className="text-sm text-muted-foreground">Guests have left. Mark the table clean to seat the next party.</p> : null}

        {session ? (
          <div>
            <h3 className="mb-2 text-sm font-medium">Current orders</h3>
            {tableOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders placed yet.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {tableOrders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
                    <span>
                      <span className="font-medium">{o.orderNumber}</span>
                      <span className="text-muted-foreground"> · {o.lines.reduce((s, l) => s + l.quantity, 0)} items</span>
                    </span>
                    <span className="tabular-nums">{formatMoney(o.total)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-2">
          {table.status === "available" || table.status === "reserved" ? (
            <Button variant="primary" onClick={() => onOpen(table)} className="col-span-2">
              <DoorOpen className="size-4" aria-hidden /> Open table
            </Button>
          ) : null}
          {table.status === "needs-cleaning" ? (
            <Button variant="primary" onClick={() => onClean(table)} className="col-span-2">
              <BrushCleaning className="size-4" aria-hidden /> Mark as cleaned
            </Button>
          ) : null}
          {table.status === "occupied" ? (
            <>
              <Button variant="primary" onClick={() => onAddOrder(table)}>
                <Plus className="size-4" aria-hidden /> Add order
              </Button>
              <Link href={`/admin/orders?table=${encodeURIComponent(table.label)}`} className={buttonClasses("secondary")}>
                <Eye className="size-4" aria-hidden /> View order
              </Link>
              <Button onClick={() => onPick("move", table)}>
                <ArrowRightLeft className="size-4" aria-hidden /> Move order
              </Button>
              <Button onClick={() => onPick("merge", table)}>
                <Merge className="size-4" aria-hidden /> Merge table
              </Button>
              <Link href="/admin/billing" className={buttonClasses("secondary")}>
                <ReceiptText className="size-4" aria-hidden /> Go to billing
              </Link>
              <Button variant="danger" onClick={() => onClose(table)}>
                <DoorClosed className="size-4" aria-hidden /> Close session
              </Button>
            </>
          ) : null}
          <Button onClick={() => onQr(table)}>
            <QrCode className="size-4" aria-hidden /> View QR code
          </Button>
          <Button onClick={() => onEdit(table)}>
            <Pencil className="size-4" aria-hidden /> Edit table
          </Button>
        </div>
      </div>
    </Card>
  );
}

function Detail({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg bg-muted px-3 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
      {sub ? <dd className="text-xs text-muted-foreground">{sub}</dd> : null}
    </div>
  );
}

function TablePickerModal({
  dialog,
  tables,
  onClose,
  onConfirm,
}: {
  dialog: { mode: "move" | "merge"; table: AdminTable } | null;
  tables: AdminTable[];
  onClose: () => void;
  onConfirm: (mode: "move" | "merge", source: AdminTable, target: AdminTable) => void;
}) {
  const [targetId, setTargetId] = useState<string | null>(null);
  const mode = dialog?.mode ?? "move";
  const candidates = dialog
    ? tables.filter((t) => t.id !== dialog.table.id && (mode === "move" ? t.status === "available" || t.status === "reserved" : t.status === "occupied"))
    : [];
  const close = () => {
    setTargetId(null);
    onClose();
  };

  return (
    <Modal
      open={Boolean(dialog)}
      onClose={close}
      title={dialog ? `${mode === "move" ? "Move order" : "Merge table"} · ${dialog.table.label}` : ""}
      description={mode === "move" ? "Choose an empty table to move this session to." : "Choose an occupied table to combine bills with."}
      footer={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button
            variant="primary"
            disabled={!targetId}
            onClick={() => {
              const target = tables.find((t) => t.id === targetId);
              if (dialog && target) onConfirm(mode, dialog.table, target);
              close();
            }}
          >
            {mode === "move" ? "Move order" : "Merge tables"}
          </Button>
        </>
      }
    >
      {candidates.length === 0 ? (
        <EmptyRow>{mode === "move" ? "No empty tables are available right now." : "No other occupied tables to merge with."}</EmptyRow>
      ) : (
        <fieldset>
          <legend className="sr-only">Destination table</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {candidates.map((t) => (
              <label key={t.id} className="relative cursor-pointer">
                <input type="radio" name="target-table" value={t.id} checked={targetId === t.id} onChange={() => setTargetId(t.id)} className="peer sr-only" />
                <span className="flex flex-col rounded-lg border-2 border-border px-3 py-2 peer-checked:border-cocoa peer-checked:bg-cocoa/5 peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                  <span className="font-serif text-lg">{t.label}</span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="size-3" aria-hidden /> {t.capacity} seats
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </Modal>
  );
}

function OpenTableModal({ table, onClose, onConfirm }: { table: AdminTable | null; onClose: () => void; onConfirm: (t: AdminTable, guests: number) => void }) {
  const [guests, setGuests] = useState("2");
  return (
    <Modal
      open={Boolean(table)}
      onClose={onClose}
      title={table ? `Open ${table.label}` : ""}
      description="Start a dining session for walk-in guests."
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            onClick={() => {
              const n = Math.max(1, Math.min(table?.capacity ?? 1, Number(guests) || 1));
              if (table) onConfirm(table, n);
            }}
          >
            Open table
          </Button>
        </>
      }
    >
      {table ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="open-guests" className="text-sm font-medium">
            Number of guests
          </label>
          <input
            id="open-guests"
            type="number"
            inputMode="numeric"
            min={1}
            max={table.capacity}
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className="min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
          <p className="text-xs text-muted-foreground">Seats up to {table.capacity}.</p>
        </div>
      ) : null}
    </Modal>
  );
}
