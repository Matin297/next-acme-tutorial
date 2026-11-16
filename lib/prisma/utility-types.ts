import type { FieldOutputTypes } from "./contract";

export type InvoiceStatus = FieldOutputTypes["public"]["Invoice"]["status"];
export const INVOICE_STATUS: Record<InvoiceStatus, string> = {
  paid: "Paid",
  pending: "Pending",
};
export const INVOICE_STATUS_OPTIONS = Object.entries(INVOICE_STATUS).map(
  ([value, label]) => ({
    value,
    label,
  }),
);

export type UserRole = FieldOutputTypes["public"]["User"]["role"];
