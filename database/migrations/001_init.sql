create extension if not exists pgcrypto;

create function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- This application manages exactly one household and one wedding. The singleton
-- row stores wedding-wide values without introducing tenant or account IDs.
create table wedding_settings (
  id smallint primary key default 1,
  title text not null default '우리 결혼식',
  wedding_date date,
  ceremony_time time,
  venue_name text,
  venue_address text,
  budget_target_amount bigint,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint wedding_settings_singleton_check check (id = 1),
  constraint wedding_settings_title_check check (length(btrim(title)) > 0),
  constraint wedding_settings_budget_target_amount_check
    check (budget_target_amount is null or budget_target_amount >= 0)
);

insert into wedding_settings (id) values (1);

create table wedding_schedule_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default '일정',
  scheduled_date date not null,
  start_time time,
  end_time time,
  location text,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint wedding_schedule_items_title_check
    check (length(btrim(title)) > 0),
  constraint wedding_schedule_items_category_check
    check (length(btrim(category)) > 0),
  constraint wedding_schedule_items_time_check
    check (
      end_time is null
      or (start_time is not null and end_time > start_time)
    )
);

create table wedding_vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  status text not null default 'considering',
  contact_name text,
  phone text,
  email text,
  website text,
  address text,
  business_number text,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint wedding_vendors_name_check check (length(btrim(name)) > 0),
  constraint wedding_vendors_category_check
    check (length(btrim(category)) > 0),
  constraint wedding_vendors_status_check
    check (status in ('considering', 'contacted', 'contracted', 'rejected'))
);

-- A budget item is one estimated or contracted purchase, optionally associated
-- with a vendor. Payment dates and paid amounts belong to the child tables.
create table wedding_budget_items (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid references wedding_vendors(id) on delete set null,
  category text not null,
  title text not null,
  estimated_amount bigint not null default 0,
  contracted_amount bigint,
  contracted_on date,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint wedding_budget_items_title_check
    check (length(btrim(title)) > 0),
  constraint wedding_budget_items_category_check
    check (length(btrim(category)) > 0),
  constraint wedding_budget_items_amount_check
    check (
      estimated_amount >= 0
      and (contracted_amount is null or contracted_amount >= 0)
    ),
  constraint wedding_budget_items_contract_date_check
    check (contracted_on is null or contracted_amount is not null)
);

-- An installment is an expected payment such as a deposit, interim payment,
-- or balance. Multiple actual payments may be recorded against one installment.
create table wedding_payment_installments (
  id uuid primary key default gen_random_uuid(),
  budget_item_id uuid not null
    references wedding_budget_items(id) on delete cascade,
  sequence smallint not null default 1,
  label text not null,
  expected_amount bigint not null,
  due_date date,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint wedding_payment_installments_sequence_check check (sequence > 0),
  constraint wedding_payment_installments_label_check
    check (length(btrim(label)) > 0),
  constraint wedding_payment_installments_amount_check
    check (expected_amount > 0),
  constraint wedding_payment_installments_budget_sequence_unique
    unique (budget_item_id, sequence)
);

-- A payment is money that actually left the household. Paid totals are derived
-- from these rows rather than copied onto wedding_budget_items.
create table wedding_payments (
  id uuid primary key default gen_random_uuid(),
  installment_id uuid not null
    references wedding_payment_installments(id) on delete cascade,
  amount bigint not null,
  paid_on date not null,
  payment_method text,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint wedding_payments_amount_check check (amount > 0),
  constraint wedding_payments_method_check
    check (
      payment_method is null
      or payment_method in ('bank_transfer', 'card', 'cash', 'other')
    )
);

-- Documents may be general wedding records or may point to one or more concrete
-- wedding records. Nullable foreign keys preserve a document when its subject is
-- deleted while still providing referential integrity for existing links.
create table wedding_documents (
  id uuid primary key default gen_random_uuid(),
  schedule_item_id uuid
    references wedding_schedule_items(id) on delete set null,
  vendor_id uuid references wedding_vendors(id) on delete set null,
  budget_item_id uuid
    references wedding_budget_items(id) on delete set null,
  payment_id uuid references wedding_payments(id) on delete set null,
  title text not null,
  document_type text not null,
  storage_provider text not null default 'local',
  storage_path text,
  original_file_name text,
  mime_type text,
  size_bytes bigint,
  checksum_sha256 text,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint wedding_documents_title_check check (length(btrim(title)) > 0),
  constraint wedding_documents_type_check
    check (length(btrim(document_type)) > 0),
  constraint wedding_documents_storage_provider_check
    check (storage_provider in ('local', 's3', 'r2')),
  constraint wedding_documents_size_check
    check (size_bytes is null or size_bytes >= 0),
  constraint wedding_documents_checksum_check
    check (checksum_sha256 is null or checksum_sha256 ~ '^[0-9a-f]{64}$'),
  constraint wedding_documents_subject_check
    check (
      num_nonnulls(
        schedule_item_id,
        vendor_id,
        budget_item_id,
        payment_id
      ) <= 1
    ),
  constraint wedding_documents_storage_metadata_check
    check (
      storage_path is not null
      or (
        original_file_name is null
        and mime_type is null
        and size_bytes is null
        and checksum_sha256 is null
      )
    )
);

create index wedding_schedule_items_scheduled_date_idx
  on wedding_schedule_items (scheduled_date);
create index wedding_schedule_items_category_idx
  on wedding_schedule_items (category);

create index wedding_vendors_category_idx on wedding_vendors (category);
create index wedding_vendors_status_idx on wedding_vendors (status);

create index wedding_budget_items_vendor_id_idx
  on wedding_budget_items (vendor_id);
create index wedding_budget_items_category_idx
  on wedding_budget_items (category);

create index wedding_payment_installments_budget_item_id_idx
  on wedding_payment_installments (budget_item_id);
create index wedding_payment_installments_due_date_idx
  on wedding_payment_installments (due_date);

create index wedding_payments_installment_id_idx
  on wedding_payments (installment_id);
create index wedding_payments_paid_on_idx on wedding_payments (paid_on);

create index wedding_documents_schedule_item_id_idx
  on wedding_documents (schedule_item_id);
create index wedding_documents_vendor_id_idx
  on wedding_documents (vendor_id);
create index wedding_documents_budget_item_id_idx
  on wedding_documents (budget_item_id);
create index wedding_documents_payment_id_idx
  on wedding_documents (payment_id);
create index wedding_documents_document_type_idx
  on wedding_documents (document_type);

create trigger wedding_settings_set_updated_at
before update on wedding_settings
for each row execute function set_updated_at();

create trigger wedding_schedule_items_set_updated_at
before update on wedding_schedule_items
for each row execute function set_updated_at();

create trigger wedding_vendors_set_updated_at
before update on wedding_vendors
for each row execute function set_updated_at();

create trigger wedding_budget_items_set_updated_at
before update on wedding_budget_items
for each row execute function set_updated_at();

create trigger wedding_payment_installments_set_updated_at
before update on wedding_payment_installments
for each row execute function set_updated_at();

create trigger wedding_payments_set_updated_at
before update on wedding_payments
for each row execute function set_updated_at();

create trigger wedding_documents_set_updated_at
before update on wedding_documents
for each row execute function set_updated_at();
