import "server-only";

import { cacheTag } from "next/cache";
import { db } from "@/lib/prisma/db";
import { verifySession } from "@/lib/session";
import { tags } from "./tags";

export class CustomerDal {
  private constructor(private readonly userId: string) {}

  static async verify() {
    const { userId } = await verifySession();
    return new CustomerDal(userId);
  }

  fetchOptions() {
    return fetchCustomerOptions(this.userId);
  }
}

const customer = db.sql.public.user;
const getCustomerOptions = (userId: string) =>
  db.raw.sql`
  SELECT
    "id" AS "value",
    "name" AS "label"
  FROM "customer"
  WHERE "userId" = ${userId}
  ORDER BY "name" ASC
`
    .returnsRow({
      value: customer.columns.id,
      label: customer.columns.name,
    })
    .build();

async function fetchCustomerOptions(userId: string) {
  "use cache";
  cacheTag(tags.options(userId));

  try {
    const options = await db.runtime().query(getCustomerOptions(userId));
    return options;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to fetch customer options!");
  }
}
