create table if not exists estimate_leads (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  email text not null,
  services text not null,
  location text not null,
  details text not null,
  email_delivered boolean not null default false,
  email_error text
);

create index if not exists estimate_leads_created_at_idx
  on estimate_leads (created_at desc);
