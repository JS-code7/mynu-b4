"use client";

import Image from "next/image";
import { ImageUp, Plus, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import type { AdminPaymentMethod, StaffMember } from "@/lib/admin/types";
import type { TaxRule } from "@/lib/types";
import { Button } from "./button";
import { Field, Toggle, inputClass } from "./fields";
import { Modal } from "./modal";
import { Card } from "./page-header";
import { StatusBadge } from "./status-badge";
import { UNSAVED_NOTICE, useToast } from "./toast";

export interface RestaurantSettings {
  name: string;
  tagline: string;
  logoUrl: string;
  address: string;
  phone: string;
  currency: string;
  timezone: string;
  gstin: string;
  taxes: TaxRule[];
  invoicePrefix: string;
  receiptFooter: string;
  paymentMethods: Record<AdminPaymentMethod, boolean>;
  notifications: { newOrder: boolean; kitchenDelay: boolean; lowStock: boolean; paymentPending: boolean; dailySummary: boolean };
}

interface SettingsWorkspaceProps {
  initial: RestaurantSettings;
  staff: StaffMember[];
  onSaveSettings?: (settings: RestaurantSettings) => void | Promise<void>;
  onInviteStaff?: (email: string, role: StaffMember["role"]) => void | Promise<void>;
  onUpdateStaff?: (id: string, change: Partial<Pick<StaffMember, "role" | "status">>) => void | Promise<void>;
}

const ROLES: { value: StaffMember["role"]; label: string }[] = [
  { value: "owner", label: "Owner" },
  { value: "manager", label: "Manager" },
  { value: "cashier", label: "Cashier" },
  { value: "kitchen", label: "Kitchen" },
  { value: "waiter", label: "Waiter" },
];

const PERMISSIONS: { label: string; roles: StaffMember["role"][] }[] = [
  { label: "View overview and reports", roles: ["owner", "manager"] },
  { label: "Manage tables and QR codes", roles: ["owner", "manager", "waiter"] },
  { label: "Take and edit orders", roles: ["owner", "manager", "cashier", "waiter"] },
  { label: "Use kitchen display", roles: ["owner", "manager", "kitchen"] },
  { label: "Record payments and refunds", roles: ["owner", "manager", "cashier"] },
  { label: "Edit menu and prices", roles: ["owner", "manager"] },
  { label: "Manage inventory", roles: ["owner", "manager", "kitchen"] },
  { label: "Change settings and staff", roles: ["owner"] },
];

const METHOD_LABEL: Record<AdminPaymentMethod, string> = { cash: "Cash", upi: "UPI", card: "Card", "pay-at-counter": "Pay at counter", other: "Other" };
const NOTIFICATION_LABEL: Record<keyof RestaurantSettings["notifications"], string> = {
  newOrder: "New orders",
  kitchenDelay: "Kitchen delays",
  lowStock: "Low stock and expiry",
  paymentPending: "Payments awaiting confirmation",
  dailySummary: "Daily summary",
};

export function SettingsWorkspace({ initial, staff: initialStaff, onSaveSettings, onInviteStaff, onUpdateStaff }: SettingsWorkspaceProps) {
  const { notify } = useToast();
  const [s, setS] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [staff, setStaff] = useState(initialStaff);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<StaffMember["role"]>("waiter");
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const update = <K extends keyof RestaurantSettings>(key: K, value: RestaurantSettings[K]) => {
    setS((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const save = async () => {
    const problems: string[] = [];
    if (!s.name.trim()) problems.push("Restaurant name is required.");
    if (s.taxes.some((t) => !t.label.trim() || !(t.ratePercent >= 0 && t.ratePercent <= 100))) problems.push("Each tax needs a label and a rate between 0 and 100.");
    if (s.gstin && !/^[0-9A-Z]{15}$/.test(s.gstin.toUpperCase())) problems.push("GSTIN must be 15 letters and digits.");
    setErrors(problems);
    if (problems.length) return;
    await onSaveSettings?.(s);
    setDirty(false);
    notify(UNSAVED_NOTICE);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-16 z-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card/95 px-4 py-3 backdrop-blur">
        <nav aria-label="Settings sections" className="no-scrollbar flex gap-4 overflow-x-auto text-sm">
          {["profile", "tax", "billing", "notifications", "staff", "roles"].map((id) => (
            <a key={id} href={`#${id}`} className="shrink-0 font-medium text-muted-foreground capitalize hover:text-foreground">
              {id === "tax" ? "Tax" : id === "roles" ? "Permissions" : id}
            </a>
          ))}
        </nav>
        <Button variant="primary" disabled={!dirty} onClick={() => void save()}>
          Save changes
        </Button>
      </div>

      {errors.length ? (
        <ul role="alert" className="list-disc rounded-lg bg-terracotta/15 py-2 pr-3 pl-7 text-sm text-terracotta-ink">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : null}

      <Card title="Restaurant profile" description="Shown to guests and on invoices" className="scroll-mt-36">
        <div id="profile" className="scroll-mt-40" />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex items-center gap-4 md:col-span-2">
            <Image src={s.logoUrl} alt={`${s.name} logo`} width={72} height={72} className="size-[72px] rounded-full object-cover" />
            <div>
              <label htmlFor="set-logo" className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium hover:bg-muted has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring">
                <ImageUp className="size-4" aria-hidden /> Replace logo
              </label>
              <input id="set-logo" type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && (notify("Logo upload needs a storage handler. The file was not uploaded."), setDirty(true))} />
              <p className="mt-1 text-xs text-muted-foreground">PNG, JPG or WebP, square, up to 2 MB.</p>
            </div>
          </div>
          <Field label="Restaurant name" htmlFor="set-name">
            <input id="set-name" value={s.name} onChange={(e) => update("name", e.target.value)} className={inputClass} />
          </Field>
          <Field label="Tagline" htmlFor="set-tag">
            <input id="set-tag" value={s.tagline} onChange={(e) => update("tagline", e.target.value)} className={inputClass} />
          </Field>
          <Field label="Business address" htmlFor="set-address" className="md:col-span-2">
            <textarea id="set-address" rows={2} value={s.address} onChange={(e) => update("address", e.target.value)} className={`${inputClass} py-2`} />
          </Field>
          <Field label="Phone" htmlFor="set-phone">
            <input id="set-phone" type="tel" value={s.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Currency" htmlFor="set-currency">
              <select id="set-currency" value={s.currency} onChange={(e) => update("currency", e.target.value)} className={inputClass}>
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="AED">AED</option>
              </select>
            </Field>
            <Field label="Timezone" htmlFor="set-tz">
              <select id="set-tz" value={s.timezone} onChange={(e) => update("timezone", e.target.value)} className={inputClass}>
                <option value="Asia/Kolkata">India (IST)</option>
                <option value="Asia/Dubai">Dubai (GST)</option>
                <option value="UTC">UTC</option>
              </select>
            </Field>
          </div>
        </div>
      </Card>

      <Card title="Tax configuration" description="Applied to every bill after discounts and charges">
        <div id="tax" className="scroll-mt-40" />
        <div className="flex flex-col gap-3">
          <Field label="GSTIN" htmlFor="set-gstin" hint="15-character GST identification number. Printed on invoices.">
            <input id="set-gstin" value={s.gstin} onChange={(e) => update("gstin", e.target.value.toUpperCase())} className={`${inputClass} max-w-sm`} maxLength={15} />
          </Field>
          <ul className="flex flex-col gap-2">
            {s.taxes.map((t, i) => (
              <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_7rem_auto] items-end gap-2">
                <Field label={i === 0 ? "Tax name" : "Tax name"} htmlFor={`tax-label-${t.id}`}>
                  <input id={`tax-label-${t.id}`} value={t.label} onChange={(e) => update("taxes", s.taxes.map((x) => (x.id === t.id ? { ...x, label: e.target.value } : x)))} className={inputClass} />
                </Field>
                <Field label="Rate (%)" htmlFor={`tax-rate-${t.id}`}>
                  <input id={`tax-rate-${t.id}`} type="number" inputMode="decimal" min={0} max={100} step="0.1" value={t.ratePercent} onChange={(e) => update("taxes", s.taxes.map((x) => (x.id === t.id ? { ...x, ratePercent: Number(e.target.value) } : x)))} className={inputClass} />
                </Field>
                <button type="button" aria-label={`Remove ${t.label}`} onClick={() => update("taxes", s.taxes.filter((x) => x.id !== t.id))} className="mb-0.5 flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-terracotta/15">
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <Button size="sm" className="self-start" onClick={() => update("taxes", [...s.taxes, { id: `tax-${s.taxes.length + 1}`, label: "New tax", ratePercent: 0 }])}>
            <Plus className="size-4" aria-hidden /> Add tax
          </Button>
        </div>
      </Card>

      <Card title="Billing settings" description="Invoice numbering and accepted payment methods">
        <div id="billing" className="scroll-mt-40" />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Invoice prefix" htmlFor="set-prefix">
            <input id="set-prefix" value={s.invoicePrefix} onChange={(e) => update("invoicePrefix", e.target.value)} className={inputClass} />
          </Field>
          <Field label="Receipt footer" htmlFor="set-footer">
            <input id="set-footer" value={s.receiptFooter} onChange={(e) => update("receiptFooter", e.target.value)} className={inputClass} />
          </Field>
          <fieldset className="md:col-span-2">
            <legend className="mb-2 text-sm font-medium">Payment methods</legend>
            <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
              {(Object.keys(METHOD_LABEL) as AdminPaymentMethod[]).map((m) => (
                <li key={m} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 text-sm">
                  {METHOD_LABEL[m]}
                  <Toggle checked={s.paymentMethods[m]} label={`${METHOD_LABEL[m]} enabled`} onChange={(v) => update("paymentMethods", { ...s.paymentMethods, [m]: v })} />
                </li>
              ))}
            </ul>
          </fieldset>
        </div>
      </Card>

      <Card title="Notification preferences" description="What alerts staff see in the bell and on screen">
        <div id="notifications" className="scroll-mt-40" />
        <ul className="grid gap-2 md:grid-cols-2">
          {(Object.keys(NOTIFICATION_LABEL) as (keyof RestaurantSettings["notifications"])[]).map((k) => (
            <li key={k} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 text-sm">
              {NOTIFICATION_LABEL[k]}
              <Toggle checked={s.notifications[k]} label={`${NOTIFICATION_LABEL[k]} notifications`} onChange={(v) => update("notifications", { ...s.notifications, [k]: v })} />
            </li>
          ))}
        </ul>
      </Card>

      <Card
        title="Staff"
        description="People who can sign in to this admin"
        actions={
          <Button size="sm" variant="primary" onClick={() => setInviteOpen(true)}>
            <UserPlus className="size-4" aria-hidden /> Invite staff
          </Button>
        }
        bodyClassName="p-0 sm:p-0"
      >
        <div id="staff" className="scroll-mt-40" />
        <ul className="divide-y divide-border">
          {staff.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cocoa text-sm font-semibold text-soft-white">
                {m.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{m.name}</p>
                <p className="truncate text-xs text-muted-foreground">{m.email}</p>
              </div>
              <StatusBadge tone={m.status === "active" ? "success" : m.status === "invited" ? "warning" : "danger"}>{m.status === "active" ? "Active" : m.status === "invited" ? "Invited" : "Suspended"}</StatusBadge>
              <label className="sr-only" htmlFor={`role-${m.id}`}>
                Role for {m.name}
              </label>
              <select
                id={`role-${m.id}`}
                value={m.role}
                disabled={m.role === "owner"}
                onChange={(e) => {
                  const role = e.target.value as StaffMember["role"];
                  setStaff((list) => list.map((x) => (x.id === m.id ? { ...x, role } : x)));
                  void onUpdateStaff?.(m.id, { role });
                  notify(UNSAVED_NOTICE);
                }}
                className={`${inputClass} w-32`}
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              {m.role !== "owner" ? (
                <Button
                  size="sm"
                  variant={m.status === "suspended" ? "secondary" : "danger"}
                  onClick={() => {
                    const status = m.status === "suspended" ? "active" : "suspended";
                    setStaff((list) => list.map((x) => (x.id === m.id ? { ...x, status } : x)));
                    void onUpdateStaff?.(m.id, { status });
                    notify(UNSAVED_NOTICE);
                  }}
                >
                  {m.status === "suspended" ? "Reinstate" : "Suspend"}
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Role permissions" description="What each role can do. Enforce these on the server, not just in the UI." bodyClassName="p-0 sm:p-0">
        <div id="roles" className="scroll-mt-40" />
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th scope="col" className="px-4 py-2.5 font-medium">Permission</th>
                {ROLES.map((r) => (
                  <th key={r.value} scope="col" className="px-3 py-2.5 text-center font-medium">
                    {r.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((p) => (
                <tr key={p.label} className="border-b border-border last:border-0">
                  <th scope="row" className="px-4 py-2.5 font-normal">
                    {p.label}
                  </th>
                  {ROLES.map((r) => {
                    const allowed = p.roles.includes(r.value);
                    return (
                      <td key={r.value} className="px-3 py-2.5 text-center">
                        <span className={allowed ? "font-semibold text-sage-ink" : "text-muted-foreground"}>
                          <span aria-hidden>{allowed ? "✓" : "–"}</span>
                          <span className="sr-only">{allowed ? "Allowed" : "Not allowed"}</span>
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite staff"
        description="They'll receive an email to set up access."
        footer={
          <>
            <Button onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!/^\S+@\S+\.\S+$/.test(inviteEmail)) return setInviteError("Enter a valid email address.");
                if (staff.some((m) => m.email.toLowerCase() === inviteEmail.toLowerCase())) return setInviteError("That person already has access.");
                setStaff((list) => [...list, { id: `s-new-${list.length + 1}`, name: inviteEmail.split("@")[0], email: inviteEmail, role: inviteRole, status: "invited" }]);
                void onInviteStaff?.(inviteEmail, inviteRole);
                setInviteEmail("");
                setInviteError(null);
                setInviteOpen(false);
                notify(onInviteStaff ? "Invitation sent." : "Added to this view only. No email was sent because no invite handler is connected.");
              }}
            >
              Send invite
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="Email" htmlFor="inv-email">
            <input id="inv-email" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className={inputClass} autoComplete="off" />
          </Field>
          <Field label="Role" htmlFor="inv-role">
            <select id="inv-role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value as StaffMember["role"])} className={inputClass}>
              {ROLES.filter((r) => r.value !== "owner").map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </Field>
          {inviteError ? (
            <p role="alert" className="text-sm text-terracotta-ink">
              {inviteError}
            </p>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
