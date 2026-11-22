import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CardContent, CardFooter } from "@/components/ui/card";
import { DashboardDal } from "@/features/dashboard/dal";
import { formatNumber, getNameInitials } from "@/lib/utils";
import EmptyData from "../empty-data";
import DateInfo from "./date-info";

export default async function LatestInvoices() {
  const dashboardDal = await DashboardDal.verify();
  const { data: invoices, lastUpdated } =
    await dashboardDal.getLatestInvoices(5);

  return (
    <>
      <CardContent className="grow">
        {invoices.length === 0 && <EmptyData>No invoices available.</EmptyData>}
        <ul className="divide-y">
          {invoices.map(({ id, amount, customer }) => (
            <li key={id} className="flex gap-2 p-2 items-center">
              <Avatar>
                <AvatarImage
                  src={customer.imageUrl ?? ""}
                  alt={customer.name}
                />
                <AvatarFallback>
                  {getNameInitials(customer.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-extrabold">{customer.name}</p>
                <p className="text-xs text-muted-foreground">
                  {customer.email}
                </p>
              </div>
              <p className="ml-auto font-bold">${formatNumber(amount)}</p>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="text-muted-foreground gap-1">
        <ArrowPathIcon className="w-4" />
        <DateInfo date={lastUpdated} />
      </CardFooter>
    </>
  );
}

export { default as LatestInvoicesFallback } from "./skeleton";
