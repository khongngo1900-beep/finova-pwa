-- Chạy một lần trong Supabase SQL Editor trước khi phát hành.
create table if not exists public.account_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.account_data enable row level security;
alter table public.account_data force row level security;

-- Mỗi người dùng chỉ đọc/ghi được bản ghi gắn với UUID phiên đăng nhập của họ.
drop policy if exists "account_data_select_own" on public.account_data;
create policy "account_data_select_own"
  on public.account_data for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "account_data_insert_own" on public.account_data;
create policy "account_data_insert_own"
  on public.account_data for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "account_data_update_own" on public.account_data;
create policy "account_data_update_own"
  on public.account_data for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

revoke all on public.account_data from anon;
grant select, insert, update on public.account_data to authenticated;

-- Ảnh chứng từ nằm trong bucket private, đường dẫn luôn bắt đầu bằng UUID tài khoản.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'finova-receipts',
  'finova-receipts',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "receipt_select_own" on storage.objects;
create policy "receipt_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'finova-receipts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "receipt_insert_own" on storage.objects;
create policy "receipt_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'finova-receipts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "receipt_update_own" on storage.objects;
create policy "receipt_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'finova-receipts'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'finova-receipts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "receipt_delete_own" on storage.objects;
create policy "receipt_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'finova-receipts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
