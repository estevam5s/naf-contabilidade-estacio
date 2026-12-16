-- Segundo fator do coordenador: Google Authenticator (TOTP), chave de segurança
-- (YubiKey) e biometria do aparelho (passkey via WebAuthn), mais códigos de recuperação.
create table if not exists public.coordinator_mfa_factors (
  id uuid primary key default gen_random_uuid(),
  coordinator_id uuid not null references public.coordinator_users(id) on delete cascade,
  kind text not null check (kind in ('totp','security_key','biometric')),
  name text not null,
  -- TOTP: segredo cifrado (AES-256-GCM). WebAuthn: id e chave pública da credencial.
  totp_secret_enc text,
  credential_id text unique,
  public_key text,
  counter bigint not null default 0,
  transports text[],
  device_type text,
  backed_up boolean,
  confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
create index if not exists coordinator_mfa_factors_coord_idx on public.coordinator_mfa_factors(coordinator_id);

create table if not exists public.coordinator_mfa_recovery_codes (
  id uuid primary key default gen_random_uuid(),
  coordinator_id uuid not null references public.coordinator_users(id) on delete cascade,
  code_hash text not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists coordinator_mfa_recovery_coord_idx on public.coordinator_mfa_recovery_codes(coordinator_id);

create table if not exists public.coordinator_mfa_events (
  id bigserial primary key,
  coordinator_id uuid references public.coordinator_users(id) on delete cascade,
  event text not null,
  detail text,
  ip text,
  user_agent text,
  created_at timestamptz not null default now()
);
create index if not exists coordinator_mfa_events_coord_idx on public.coordinator_mfa_events(coordinator_id, created_at desc);

-- só o servidor (chave secreta) acessa: RLS ligado e nenhuma política
alter table public.coordinator_mfa_factors enable row level security;
alter table public.coordinator_mfa_recovery_codes enable row level security;
alter table public.coordinator_mfa_events enable row level security;
