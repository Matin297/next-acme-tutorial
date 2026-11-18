import { PlusIcon } from "@heroicons/react/24/outline";
import LinkButton from "@/components/link-button";
import { isAdmin, verifySession } from "@/lib/session";

export default async function AdminActions() {
  const session = await verifySession();

  if (isAdmin(session.role)) {
    return (
      <LinkButton variant="default" href="/dashboard/invoices/create">
        <PlusIcon />
        Create Invoice
      </LinkButton>
    );
  }

  return null;
}
