import { DashboardDal } from "@/features/dashboard/dal";
import EmptyData from "../empty-data";
import RevenueBarChart from "./chart";

export default async function RevenueChart() {
  const dashboardDal = await DashboardDal.verify();
  const revenue = await dashboardDal.getRevenue();

  return revenue.length > 0 ? (
    <RevenueBarChart revenue={revenue} />
  ) : (
    <EmptyData>No revenue data available.</EmptyData>
  );
}

export { default as RevenueChartFallback } from "./skeleton";
