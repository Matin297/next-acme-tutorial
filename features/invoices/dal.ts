import "server-only";

import { and, or } from "@prisma/orm-postgres/orm-client";
import { endOfDay } from "date-fns";
import { cacheTag } from "next/cache";
import { db } from "@/lib/prisma/db";
import { isAdmin, verifySession } from "@/lib/session";
import { tags } from "./tags";
import type { TCreateInvoice, TFetchInvoicesParams } from "./types";

export class InvoiceDal {
  private constructor(
    readonly userId: string,
    private readonly canWrite: boolean,
  ) {}

  static async create() {
    const { userId, role } = await verifySession();
    return new InvoiceDal(userId, isAdmin(role));
  }

  fetchList(params: TFetchInvoicesParams) {
    return fetchInvoices(this.userId, params);
  }

  fetchById(id: string) {
    return fetchInvoiceById(this.userId, id);
  }

  async createInvoice(data: TCreateInvoice) {
    if (!this.canWrite) {
      return {
        success: false,
        error: "You do not have permission to create an invoice.",
      };
    }

    try {
      await db.orm.public.Invoice.create({
        ...data,
        userId: this.userId,
        date: data.date.toTemporalInstant(),
      });
    } catch (error) {
      console.error(error);
      return {
        success: false,
        error: "Failed to create the invoice. Try again later.",
      };
    }

    return {
      success: true,
    };
  }

  async editInvoice(
    id: string,
    data: TCreateInvoice,
  ): Promise<{ success: true } | { success: false; error: string }> {
    if (!this.canWrite) {
      return {
        success: false,
        error: "You do not have permission to edit an invoice.",
      };
    }

    try {
      const result = await db.orm.public.Invoice.where({
        id,
        userId: this.userId,
      }).update({
        ...data,
        date: data.date.toTemporalInstant(),
      });

      if (!result) {
        return {
          success: false,
          error: "The invoice does not exist.",
        };
      }
    } catch (error) {
      console.error(error);
      return {
        success: false,
        error: "Failed to update the invoice. Try again please.",
      };
    }

    return {
      success: true,
    };
  }

  async removeInvoice(id: string) {
    if (!this.canWrite) {
      return {
        success: false,
        error: "You do not have permission to delete an invoice.",
      };
    }

    try {
      const result = await db.orm.public.Invoice.where({
        id,
        userId: this.userId,
      }).delete();

      if (!result) {
        return {
          success: false,
          error: "The invoice does not exist.",
        };
      }
    } catch (error) {
      console.error(error);
      return {
        success: false,
        error: "Failed to delete the invoice",
      };
    }

    return {
      success: true,
    };
  }
}

async function fetchInvoices(
  userId: string,
  { pageIndex, pageSize, query, filters }: TFetchInvoicesParams,
) {
  query = query.trim();
  try {
    let invoices = db.orm.public.Invoice.where({ userId });

    if (query) {
      invoices = invoices.where((invoice) =>
        or(
          invoice.customer.some((customer) =>
            customer.email.ilike(`%${query}%`),
          ),
          invoice.customer.some((customer) =>
            customer.name.ilike(`%${query}%`),
          ),
          invoice.status.ilike(`%${query}%`),
        ),
      );
    }

    for (const filter of filters) {
      switch (filter.id) {
        case "date": {
          const { from, to } = filter.value;
          invoices = invoices.where((invoice) =>
            to
              ? and(
                  invoice.date.gte(from.toTemporalInstant()),
                  invoice.date.lte(endOfDay(to).toTemporalInstant()),
                )
              : invoice.date.gte(from.toTemporalInstant()),
          );
          break;
        }
        case "updatedAt": {
          const { from, to } = filter.value;
          invoices = invoices.where((invoice) =>
            to
              ? and(
                  invoice.updatedAt.gte(from.toTemporalInstant()),
                  invoice.updatedAt.lte(endOfDay(to).toTemporalInstant()),
                )
              : invoice.updatedAt.gte(from.toTemporalInstant()),
          );
          break;
        }
        case "amount": {
          const [min, max] = filter.value;
          invoices = invoices.where((invoice) =>
            and(invoice.amount.gte(min), invoice.amount.lte(max)),
          );
          break;
        }
        case "status":
          invoices = invoices.where((invoice) =>
            invoice.status.in(filter.value),
          );
          break;

        case "customer_name":
          invoices = invoices.where((invoice) =>
            invoice.customer.some((customer) =>
              customer.name.ilike(`%${filter.value}%`),
            ),
          );
          break;

        case "customer_email":
          invoices = invoices.where((invoice) =>
            invoice.customer.some((customer) =>
              customer.email.ilike(`%${filter.value}%`),
            ),
          );
          break;
      }
    }

    const [data, { total }] = await Promise.all([
      invoices
        .orderBy([
          (invoice) => invoice.updatedAt.desc(),
          (invoice) => invoice.id.desc(),
        ])
        .limit(pageSize)
        .offset(pageIndex * pageSize)
        .select("id", "amount", "date", "status", "updatedAt")
        .include("customer", (customer) =>
          customer.select("name", "email", "imageUrl"),
        )
        .all(),
      invoices.aggregate((a) => ({ total: a.count() })),
    ]);

    return {
      total,
      data: data.map((invoice) => ({
        ...invoice,
        date: invoice.date.toLocaleString(),
        updatedAt: invoice.updatedAt.toLocaleString(),
      })),
    };
  } catch (error) {
    console.error(error);
    throw new Error("Failed to fetch invoices!");
  }
}

async function fetchInvoiceById(userId: string, id: string) {
  "use cache";

  cacheTag(tags.invoice(userId, id));

  try {
    const invoice = await db.orm.public.Invoice.where({ userId, id })
      .select("amount", "customerId", "date", "status", "id")
      .first();

    if (!invoice) {
      return null;
    }

    return {
      ...invoice,
      date: invoice?.date.toLocaleString(),
    };
  } catch (error) {
    console.error(error);
    throw new Error("Failed to fetch the invoice.");
  }
}
