import type { CustomerDal } from "./dal";

export type TCustomers = Awaited<ReturnType<CustomerDal["fetchOptions"]>>;
