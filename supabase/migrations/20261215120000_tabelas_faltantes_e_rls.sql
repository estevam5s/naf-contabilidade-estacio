-- NAF Contábil · 2026-12-15
-- 1) Cria as tabelas que o código já usava e não existiam no banco.
-- 2) Liga RLS em TODAS as tabelas do schema public, sem políticas para anon/authenticated:
--    o acesso aos dados passa só pelas rotas /api do Next.js (chave secreta no servidor).

create extension if not exists pgcrypto;

create table if not exists public.student_course_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  status text not null default 'not_started',
  progress_percentage numeric(5,2) not null default 0,
  completed_modules integer not null default 0,
  started_at timestamptz,
  completed_at timestamptz,
  last_accessed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, course_id)
);

create table if not exists public.appointment_attendance_history (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.fiscal_appointments(id) on delete cascade,
  student_id uuid references public.students(id) on delete set null,
  student_name text,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  duration_minutes integer,
  status text not null default 'INICIADO',
  student_notes text,
  attendance_summary text,
  services_provided jsonb not null default '[]'::jsonb,
  documents_generated jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists aah_student_idx on public.appointment_attendance_history(student_id, started_at desc);
create index if not exists aah_appointment_idx on public.appointment_attendance_history(appointment_id);

create or replace view public.student_attendance_summary
with (security_invoker = true) as
select student_id,
       count(*)::int                                        as total_attendances,
       count(*) filter (where status = 'CONCLUIDO')::int    as completed_attendances,
       count(*) filter (where status = 'INICIADO')::int     as in_progress_attendances,
       coalesce(sum(duration_minutes), 0)::int              as total_minutes,
       round(avg(duration_minutes)::numeric, 1)             as avg_duration_minutes,
       max(started_at)                                      as last_attendance_at
from public.appointment_attendance_history
group by student_id;

create table if not exists public.appointment_link_access_logs (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid references public.fiscal_appointments(id) on delete cascade,
  chat_link_token text,
  ip_address text,
  user_agent text,
  access_granted boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.service_views (
  id uuid primary key default gen_random_uuid(),
  service_id text not null,
  user_id text,
  user_ip text,
  user_agent text,
  created_at timestamptz not null default now()
);
create index if not exists service_views_service_idx on public.service_views(service_id, created_at desc);

create table if not exists public.service_ratings (
  id uuid primary key default gen_random_uuid(),
  service_id text not null,
  rating smallint not null check (rating between 1 and 5),
  comment text,
  user_id text,
  user_name text,
  created_at timestamptz not null default now()
);
create index if not exists service_ratings_service_idx on public.service_ratings(service_id, created_at desc);

create table if not exists public.chat_transfer_requests (
  id text primary key,
  conversation_id text,
  from_user_id text, from_user_type text, from_user_name text,
  to_user_id text, to_user_type text, to_user_name text,
  from_coordinator_id text, from_coordinator_name text,
  to_student_id text, to_student_name text,
  transfer_reason text, transfer_notes text, reason text, message text,
  status text not null default 'pending',
  transferred_at timestamptz, accepted_at timestamptz, expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ctr_status_idx on public.chat_transfer_requests(status, created_at desc);

create table if not exists public.chat_transfer_logs (
  id uuid primary key default gen_random_uuid(),
  conversation_id text,
  from_coordinator_id text,
  to_coordinator_id text,
  to_student_id text,
  request_type text,
  reason text,
  status text not null default 'pending',
  requested_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id text,
  user_type text,
  conversation_id text,
  notification_type text,
  title text,
  message text,
  data jsonb not null default '{}'::jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.backups (
  id uuid primary key default gen_random_uuid(),
  coordinator_email text,
  coordinator_name text,
  total_records integer not null default 0,
  tables integer not null default 0,
  students_count integer not null default 0,
  status text not null default 'completed',
  backup_type text not null default 'email',
  data jsonb,
  created_at timestamptz not null default now()
);

-- RLS em tudo (inclusive nas tabelas novas). Sem políticas = só a chave secreta acessa.
do $$
declare r record;
begin
  for r in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind in ('r','p')
  loop
    execute format('alter table public.%I enable row level security', r.relname);
  end loop;
end $$;

-- Remove políticas permissivas antigas para anon/authenticated/public, se existirem.
do $$
declare p record;
begin
  for p in select policyname, tablename from pg_policies
           where schemaname = 'public' and (roles && array['anon','authenticated','public']::name[])
  loop
    execute format('drop policy if exists %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;
