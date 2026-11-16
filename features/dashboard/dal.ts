import "server-only";

import { cacheTag } from "next/cache";
import { db } from "@/lib/prisma/db";
import { verifySession } from "@/lib/session";
import { tags } from "./tags";

export class DashboardDal {
  private constructor(private readonly userId: string) {}

  static async create() {
    const { userId } = await verifySession();
    return new DashboardDal(userId);
  }

  getRevenue() {
    return fetchRevenue(this.userId);
  }

  getLatestInvoices(limit: number) {
    return fetchLatestInvoices(this.userId, limit);
  }

  getStats() {
    return fetchStats(this.userId);
  }
}

async function fetchRevenue(userId: string) {
  "use cache";

  cacheTag(tags.revenue(userId));

  try {
    const data = await db.orm.public.Revenue.where({ userId })
      .select("month", "revenue")
      .all();
    return data;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch revenue data.");
  }
}

async function fetchLatestInvoices(userId: string, limit: number) {
  "use cache";

  cacheTag(tags.latestInvoices(userId));

  try {
    const data = await db.orm.public.Invoice.where({ userId })
      .orderBy((invoice) => invoice.date.desc())
      .limit(limit)
      .include("customer", (customer) =>
        customer.select("name", "imageUrl", "email"),
      )
      .select("amount", "id")
      .all();
    return {
      data,
      lastUpdated: new Date(),
    };
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch Invoices data.");
  }
}

async function fetchStats(userId: string) {
  "use cache";

  cacheTag(tags.stats(userId));

  try {
    const invoicesStatsQuery = db.orm.public.Invoice.where({ userId })
      .groupBy("status")
      .aggregate((invoices) => ({
        amount: invoices.sum("amount"),
        count: invoices.count(),
      }));

    const customersStatsQuery = await db.orm.public.Customer.where({
      userId,
    }).aggregate((customers) => ({ total: customers.count() }));

    const [invoicesStats, customersStats] = await Promise.all([
      invoicesStatsQuery,
      customersStatsQuery,
    ]);

    return {
      invoices: {
        total: invoicesStats.reduce((count, stat) => count + stat.count, 0),
        collected:
          invoicesStats.find(({ status }) => status === "paid")?.amount ?? 0,
        pending:
          invoicesStats.find(({ status }) => status === "pending")?.amount ?? 0,
      },
      customers: {
        total: customersStats.total,
      },
    };
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch dashboard stats.");
  }
}
