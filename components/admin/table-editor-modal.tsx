"use client";

import { useState } from "react";
import type { AdminTable, TableInput, TableShape } from "@/lib/admin/types";
import { Button } from "./button";
import { Field, inputClass } from "./fields";
import { Modal } from "./modal";

interface TableEditorModalProps {
  open: boolean;
  table: AdminTable | null;
  existingLabels: string[];
  onClose: () => void;
  onSave: (input: TableInput) => void;
}

export function TableEditorModal({ open, table, existingLabels, onClose, onSave }: TableEditorModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={table ? `Edit ${table.label}` : "Add table"}
      description="Seating details appear on the floor plan and in QR printouts."
    >
      {open ? <Form key={table?.id ?? "new"} table={table} existingLabels={existingLabels} onClose={onClose} onSave={onSave} /> : null}
    </Modal>
  );
}

function Form({ table, existingLabels, onClose, onSave }: Omit<TableEditorModalProps, "open">) {
  const [label, setLabel] = useState(table?.label ?? "");
  const [capacity, setCapacity] = useState(String(table?.capacity ?? 4));
  const [zone, setZone] = useState(table?.zone ?? "Main hall");
  const [shape, setShape] = useState<TableShape>(table?.shape ?? "square");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = label.trim();
    const seats = Number(capacity);
    if (!trimmed) return setError("Enter a table label, e.g. T-09.");
    if (existingLabels.some((l) => l.toLowerCase() === trimmed.toLowerCase() && l !== table?.label)) {
      return setError(`A table named ${trimmed} already exists.`);
    }
    if (!Number.isInteger(seats) || seats < 1 || seats > 20) return setError("Seating capacity must be a whole number from 1 to 20.");
    onSave({ id: table?.id, label: trimmed, capacity: seats, zone: zone.trim() || "Main hall", shape });
    onClose();
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Table label" htmlFor="tbl-label">
          <input id="tbl-label" value={label} onChange={(e) => setLabel(e.target.value)} className={inputClass} placeholder="T-09" autoFocus />
        </Field>
        <Field label="Seating capacity" htmlFor="tbl-cap">
          <input id="tbl-cap" type="number" inputMode="numeric" min={1} max={20} value={capacity} onChange={(e) => setCapacity(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Zone" htmlFor="tbl-zone">
          <input id="tbl-zone" value={zone} onChange={(e) => setZone(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Shape" htmlFor="tbl-shape">
          <select id="tbl-shape" value={shape} onChange={(e) => setShape(e.target.value as TableShape)} className={inputClass}>
            <option value="round">Round</option>
            <option value="square">Square</option>
            <option value="booth">Booth</option>
          </select>
        </Field>
      </div>
      {error ? (
        <p role="alert" className="rounded-lg bg-terracotta/15 px-3 py-2 text-sm text-terracotta-ink">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary">
          {table ? "Save changes" : "Add table"}
        </Button>
      </div>
    </form>
  );
}
