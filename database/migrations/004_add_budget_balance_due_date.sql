alter table wedding_budget_items
  add column balance_due_date date;

create index wedding_budget_items_balance_due_date_idx
  on wedding_budget_items (balance_due_date);
