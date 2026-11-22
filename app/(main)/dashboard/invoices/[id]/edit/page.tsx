import { notFound } from "next/navigation";
import { CustomerDal } from "@/features/customers/dal";
import { InvoiceDal } from "@/features/invoices/dal";
import EditInvoiceForm from "./_components/form";

export default async function EditInvoice({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const customerDal = await CustomerDal.verify();
  const invoiceDal = await InvoiceDal.verify();

  const [customers, invoice] = await Promise.all([
    customerDal.fetchOptions(),
    invoiceDal.fetchById(id),
  ]);

  if (!invoice) {
    notFound();
  }

  return <EditInvoiceForm invoice={invoice} customers={customers} />;
}
