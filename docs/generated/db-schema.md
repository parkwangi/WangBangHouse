# Database Schema

This reference describes the clean local baseline in
`database/migrations/001_init.sql`.

## Scope

The database belongs to one household and one wedding. It intentionally has no
user, account, session, household, membership, tenant, or wedding ownership
tables. `wedding_settings` is a singleton; the remaining tables therefore do
not need `household_id` or `wedding_id` columns.

## Relationships

```text
wedding_settings (one row)

wedding_schedule_items ─┐
wedding_vendors ─────────┼─> wedding_documents
                        │
wedding_vendors ─> wedding_budget_items
                         └─> wedding_payment_installments
                               └─> wedding_payments ─> wedding_documents
```

## Tables

### `wedding_settings`

Exactly one row with `id = 1`.

| Column                 | Type          | Rules                               |
| ---------------------- | ------------- | ----------------------------------- |
| `id`                   | `smallint`    | Primary key; must be `1`            |
| `title`                | `text`        | Required; defaults to `우리 결혼식` |
| `wedding_date`         | `date`        | Optional                            |
| `ceremony_time`        | `time`        | Optional                            |
| `venue_name`           | `text`        | Optional                            |
| `venue_address`        | `text`        | Optional                            |
| `budget_target_amount` | `bigint`      | Optional; zero or greater           |
| `memo`                 | `text`        | Optional                            |
| `created_at`           | `timestamptz` | Required; generated automatically   |
| `updated_at`           | `timestamptz` | Required; maintained automatically  |

### `wedding_schedule_items`

One dated entry in the Wedding Plan.

| Column           | Type          | Rules                                           |
| ---------------- | ------------- | ----------------------------------------------- |
| `id`             | `uuid`        | Primary key                                     |
| `title`          | `text`        | Required; not blank                             |
| `category`       | `text`        | Required; defaults to `일정`                    |
| `scheduled_date` | `date`        | Required                                        |
| `start_time`     | `time`        | Optional                                        |
| `end_time`       | `time`        | Optional; requires and must follow `start_time` |
| `location`       | `text`        | Optional                                        |
| `memo`           | `text`        | Optional                                        |
| `created_at`     | `timestamptz` | Required; generated automatically               |
| `updated_at`     | `timestamptz` | Required; maintained automatically              |

### `wedding_vendors`

A vendor considered or used for wedding preparation.

| Column            | Type          | Rules                                                   |
| ----------------- | ------------- | ------------------------------------------------------- |
| `id`              | `uuid`        | Primary key                                             |
| `name`            | `text`        | Required; not blank                                     |
| `category`        | `text`        | Required; not blank                                     |
| `status`          | `text`        | `considering`, `contacted`, `contracted`, or `rejected` |
| `contact_name`    | `text`        | Optional                                                |
| `phone`           | `text`        | Optional                                                |
| `email`           | `text`        | Optional                                                |
| `website`         | `text`        | Optional                                                |
| `address`         | `text`        | Optional                                                |
| `business_number` | `text`        | Optional                                                |
| `memo`            | `text`        | Optional                                                |
| `created_at`      | `timestamptz` | Required; generated automatically                       |
| `updated_at`      | `timestamptz` | Required; maintained automatically                      |

Deleting a vendor keeps related budget items and documents while clearing their
vendor link.

### `wedding_budget_items`

One estimated or contracted wedding purchase.

| Column              | Type          | Rules                                  |
| ------------------- | ------------- | -------------------------------------- |
| `id`                | `uuid`        | Primary key                            |
| `vendor_id`         | `uuid`        | Optional FK to `wedding_vendors`       |
| `category`          | `text`        | Required; not blank                    |
| `title`             | `text`        | Required; not blank                    |
| `estimated_amount`  | `bigint`      | Required; zero or greater              |
| `contracted_amount` | `bigint`      | Optional; zero or greater              |
| `contracted_on`     | `date`        | Optional; requires `contracted_amount` |
| `memo`              | `text`        | Optional                               |
| `created_at`        | `timestamptz` | Required; generated automatically      |
| `updated_at`        | `timestamptz` | Required; maintained automatically     |

Paid and remaining totals are derived from `wedding_payments`; they are not
copied into this table.

### `wedding_payment_installments`

An expected payment portion, such as a deposit, interim payment, or balance.

| Column            | Type          | Rules                                                     |
| ----------------- | ------------- | --------------------------------------------------------- |
| `id`              | `uuid`        | Primary key                                               |
| `budget_item_id`  | `uuid`        | Required FK to `wedding_budget_items`; cascades on delete |
| `sequence`        | `smallint`    | Required; positive and unique within the Budget Item      |
| `label`           | `text`        | Required; not blank                                       |
| `expected_amount` | `bigint`      | Required; greater than zero                               |
| `due_date`        | `date`        | Optional                                                  |
| `memo`            | `text`        | Optional                                                  |
| `created_at`      | `timestamptz` | Required; generated automatically                         |
| `updated_at`      | `timestamptz` | Required; maintained automatically                        |

### `wedding_payments`

Money actually paid toward one installment. Multiple payments may target the
same installment, allowing partial payments.

| Column           | Type          | Rules                                                             |
| ---------------- | ------------- | ----------------------------------------------------------------- |
| `id`             | `uuid`        | Primary key                                                       |
| `installment_id` | `uuid`        | Required FK to `wedding_payment_installments`; cascades on delete |
| `amount`         | `bigint`      | Required; greater than zero                                       |
| `paid_on`        | `date`        | Required                                                          |
| `payment_method` | `text`        | Optional; bank transfer, card, cash, or other                     |
| `memo`           | `text`        | Optional                                                          |
| `created_at`     | `timestamptz` | Required; generated automatically                                 |
| `updated_at`     | `timestamptz` | Required; maintained automatically                                |

### `wedding_documents`

A general wedding document or a document linked to one concrete wedding
record. At most one subject FK may be populated.

| Column               | Type          | Rules                                                             |
| -------------------- | ------------- | ----------------------------------------------------------------- |
| `id`                 | `uuid`        | Primary key                                                       |
| `schedule_item_id`   | `uuid`        | Optional FK; cleared when its subject is deleted                  |
| `vendor_id`          | `uuid`        | Optional FK; cleared when its subject is deleted                  |
| `budget_item_id`     | `uuid`        | Optional FK; cleared when its subject is deleted                  |
| `payment_id`         | `uuid`        | Optional FK; cleared when its subject is deleted                  |
| `title`              | `text`        | Required; not blank                                               |
| `document_type`      | `text`        | Required; not blank                                               |
| `storage_provider`   | `text`        | `local`, `s3`, or `r2`                                            |
| `storage_path`       | `text`        | Optional for metadata-only records                                |
| `original_file_name` | `text`        | Optional; requires `storage_path`                                 |
| `mime_type`          | `text`        | Optional; requires `storage_path`                                 |
| `size_bytes`         | `bigint`      | Optional; zero or greater; requires `storage_path`                |
| `checksum_sha256`    | `text`        | Optional; lowercase 64-character SHA-256; requires `storage_path` |
| `memo`               | `text`        | Optional                                                          |
| `created_at`         | `timestamptz` | Required; generated automatically                                 |
| `updated_at`         | `timestamptz` | Required; maintained automatically                                |

## Application Invariants

These cross-row rules belong in application transactions:

- Installment expected amounts should not exceed the intended Budget Item total
  unless the user explicitly confirms the overage.
- Payment totals may exceed an installment only when recording a correction or
  overpayment explicitly.
- Removing a document record that owns a local file must remove the file as part
  of the same application workflow.

## Reset Requirement

This baseline replaces the former `001` through `004` migration history. Any
database created from the old history must be discarded and recreated before
running `pnpm db:setup`.
