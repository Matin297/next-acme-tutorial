import { CustomerDal } from "@/features/customers/dal";
import CreateInvoiceForm from "./_components/form";

export default async function CreateInvoicePage() {
  const customerDal = await CustomerDal.create();
  const customers = await customerDal.fetchOptions();

  return <CreateInvoiceForm customers={customers} />;
}
