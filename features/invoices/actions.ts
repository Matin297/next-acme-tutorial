"use server";

import { updateTag } from "next/cache";
import * as z from "zod";
import { tags as dashboardTags } from "@/features/dashboard/tags";
import { InvoiceDal } from "./dal";
import { tags as invoiceTags } from "./tags";
import {
  createInvoiceSchema,
  type TCreateInvoice,
  type TMutationResult,
} from "./types";

export async function createInvoice(
  payload: TCreateInvoice,
): Promise<TMutationResult> {
  const invoiceDal = await InvoiceDal.create();

  const { success, data, error } = createInvoiceSchema.safeParse(payload);

  if (!success) {
    return {
      success: false,
      errors: z.flattenError(error).fieldErrors,
    };
  }

  const result = await invoiceDal.createInvoice(data);

  if (result.success) {
    updateTag(dashboardTags.latestInvoices(invoiceDal.userId));
    updateTag(dashboardTags.stats(invoiceDal.userId));
  }

  return result;
}

export async function editInvoice(
  id: string,
  payload: TCreateInvoice,
): Promise<TMutationResult> {
  const invoiceDal = await InvoiceDal.create();

  const { success, data, error } = createInvoiceSchema.safeParse(payload);

  if (!success) {
    return {
      success: false,
      errors: z.flattenError(error).fieldErrors,
    };
  }

  const result = await invoiceDal.editInvoice(id, data);

  if (result.success) {
    updateTag(dashboardTags.latestInvoices(invoiceDal.userId));
    updateTag(dashboardTags.stats(invoiceDal.userId));
    updateTag(invoiceTags.invoice(invoiceDal.userId, id));
  }

  return result;
}

export async function deleteInvoice(id: string) {
  const invoiceDal = await InvoiceDal.create();

  const result = await invoiceDal.removeInvoice(id);

  if (result.success) {
    updateTag(dashboardTags.latestInvoices(invoiceDal.userId));
    updateTag(dashboardTags.stats(invoiceDal.userId));
    updateTag(invoiceTags.invoice(invoiceDal.userId, id));
  }

  return result;
}
