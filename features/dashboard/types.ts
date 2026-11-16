import type { DashboardDal } from "./dal";

export type TRevenues = Awaited<ReturnType<DashboardDal["getRevenue"]>>;
export type TLatestInvoices = Awaited<
  ReturnType<DashboardDal["getLatestInvoices"]>
>;
export type TStats = Awaited<ReturnType<DashboardDal["getStats"]>>;
