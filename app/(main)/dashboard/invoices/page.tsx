import { PlusIcon } from "@heroicons/react/24/outline";
import { connection } from "next/server";
import type { SearchParams } from "nuqs/server";
import { createLoader, parseAsJson, parseAsString } from "nuqs/server";
import { paginationSchema } from "@/components/data-table/types";
import LinkButton from "@/components/link-button";
import { InvoiceDal } from "@/features/invoices/dal";
import { invoiceFiltersSchema } from "@/features/invoices/types";
import InvoicesTable from "./_components/table";

const loadSearchParams = createLoader({
  q: parseAsString.withDefault(""),
  pagination: parseAsJson(paginationSchema).withDefault({
    pageIndex: 0,
    pageSize: 5,
  }),
  filters: parseAsJson(invoiceFiltersSchema).withDefault([]),
});

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await connection();
  const {
    filters,
    q: query,
    pagination: { pageIndex, pageSize },
  } = await loadSearchParams(searchParams);

  const invoiceDal = await InvoiceDal.create();
  const { data, total } = await invoiceDal.fetchList({
    query,
    filters,
    pageSize,
    pageIndex,
  });

  return (
    <section className="space-y-4">
      <div className="flex justify-between gap-1 flex-wrap">
        <h1 className="text-xl font-extrabold">Invoices</h1>
        <LinkButton variant="default" href="/dashboard/invoices/create">
          <PlusIcon />
          Create Invoice
        </LinkButton>
      </div>
      <InvoicesTable invoices={data} total={total} />
    </section>
  );
}
