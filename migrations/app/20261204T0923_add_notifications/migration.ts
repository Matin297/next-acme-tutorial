#!/usr/bin/env -S node
import {
  checkExpression,
  col,
  fn,
  lit,
  Migration,
  MigrationCLI,
  primaryKey,
  rawSql,
} from "@prisma/orm-postgres/migration";
import type { Contract as Start } from "../../snapshots/40a69c1fdf771d5a8e69a12c1a05bad27b59a6a27cb82e567065c7a5db1b9216/contract";
import startContract from "../../snapshots/40a69c1fdf771d5a8e69a12c1a05bad27b59a6a27cb82e567065c7a5db1b9216/contract.json" with {
  type: "json",
};
import type { Contract as End } from "../../snapshots/db9b6982ea1b245591188214812ab998840a7720f62af004271cb1b30da9f637/contract";
import endContract from "../../snapshots/db9b6982ea1b245591188214812ab998840a7720f62af004271cb1b30da9f637/contract.json" with {
  type: "json",
};

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: "public",
        table: "notification",
        columns: [
          col("createdAt", "timestamptz", {
            notNull: true,
            default: fn("now()"),
            codecRef: { codecId: "pg/timestamptz-temporal@1" },
          }),
          col("entityId", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("id", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("meta", "json", { codecRef: { codecId: "pg/json@1" } }),
          col("status", "text", {
            notNull: true,
            default: lit("unread"),
            codecRef: { codecId: "pg/text@1" },
          }),
          col("type", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("userId", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
        ],
        constraints: [
          primaryKey(["id"]),
          checkExpression(
            "notification_status_check_f35ed66a",
            "\"status\" IN ('unread', 'read', 'archived')",
          ),
          checkExpression(
            "notification_type_check_831f95b6",
            "\"type\" IN ('invoice_paid', 'invoice_overdue')",
          ),
        ],
      }),
      this.createIndex({
        schema: "public",
        table: "notification",
        index: "notification_userId_idx_a489d58a",
        columns: ["userId"],
      }),
      this.createIndex({
        schema: "public",
        table: "notification",
        index: "notification_userId_status_createdAt_idx_4ae7139f",
        columns: ["userId", "status", "createdAt"],
      }),
      this.addForeignKey({
        schema: "public",
        table: "notification",
        foreignKey: {
          name: "notification_userId_fkey",
          columns: ["userId"],
          references: { schema: "public", table: "user", columns: ["id"] },
        },
      }),
      rawSql({
        id: "create-invoice-notification-trigger",
        label: "Create invoice notification trigger",
        operationClass: "additive",
        target: { id: "postgres" },
        execute: [
          {
            description: "Create notification function",
            sql: `
              CREATE OR REPLACE FUNCTION public.notify_invoice_paid()
              RETURNS TRIGGER AS $$
              BEGIN
                IF OLD.status IS DISTINCT FROM NEW.status
                  AND NEW.status = 'paid' THEN

                  INSERT INTO public.notification (
                    id,
                    "userId",
                    type,
                    meta,
                    status,
                    "createdAt"
                  )
                  VALUES (
                    gen_random_uuid()::text,
                    NEW."userId",
                    'invoice_paid',
                    json_build_object(
                      'invoiceId', NEW.id,
                      'invoiceAmount', NEW.amount
                    ),
                    'unread',
                    NOW()
                  );

                END IF;

                RETURN NEW;
              END;
              $$ LANGUAGE plpgsql;
            `,
          },
          {
            description: "Create invoice trigger",
            sql: `
              CREATE TRIGGER invoice_paid_notification
              AFTER UPDATE ON public.invoice
              FOR EACH ROW
              EXECUTE FUNCTION public.notify_invoice_paid();
            `,
          },
        ],
        precheck: [
          {
            description: "Function and trigger do not exist yet",
            sql: `
              SELECT
                to_regprocedure('public.notify_invoice_paid()') IS NULL
                AND NOT EXISTS (
                  SELECT 1
                  FROM pg_trigger
                  WHERE tgname = 'invoice_paid_notification'
                    AND tgrelid = 'public.invoice'::regclass
                    AND NOT tgisinternal
                )
            `,
          },
        ],
        postcheck: [
          {
            description: "Function and trigger exist",
            sql: `
              SELECT
                to_regprocedure('public.notify_invoice_paid()') IS NOT NULL
                AND EXISTS (
                  SELECT 1
                  FROM pg_trigger
                  WHERE tgname = 'invoice_paid_notification'
                    AND tgrelid = 'public.invoice'::regclass
                    AND NOT tgisinternal
                    AND tgfoid = to_regprocedure('public.notify_invoice_paid()')
                )
            `,
          },
        ],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
