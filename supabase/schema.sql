-- =========================================================
-- GPSol · CẤU TRÚC DATABASE TRÊN SUPABASE (giai đoạn 1)
-- ---------------------------------------------------------
-- Cách dùng: Supabase Dashboard → SQL Editor → New query →
-- dán toàn bộ file này → Run. Chạy lại nhiều lần vẫn an toàn.
--
-- 3 nguyên tắc thiết kế (xem SETUP-SUPABASE.md):
--   1. profiles.status: 'active' | 'shadow' | 'merged'  (GĐ2 dùng shadow/merged)
--   2. Điểm lưu dạng sổ cái: mỗi lần cộng điểm là 1 dòng trong point_entries
--   3. Một tài khoản sàn chỉ thuộc về đúng một tài khoản GPSol (UNIQUE)
-- =========================================================


-- ---------------------------------------------------------
-- 1. HỒ SƠ NGƯỜI DÙNG
-- Supabase tự quản lý bảng auth.users (email, mật khẩu đã băm,
-- đăng nhập Google...). Bảng profiles chỉ chứa phần thông tin riêng của GPSol.
-- ---------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  status       text not null default 'active'
               check (status in ('active', 'shadow', 'merged')),
  merged_into  uuid references public.profiles (id),   -- GĐ2: tài khoản ảo đã gộp vào đâu
  created_at   timestamptz not null default now()
);

-- Tự tạo profile mỗi khi có người đăng ký (email hoặc Google)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',   -- form đăng ký bằng email
      new.raw_user_meta_data ->> 'full_name',      -- tài khoản Google
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ---------------------------------------------------------
-- 2. SỔ CÁI ĐIỂM XANH
-- Không có cột "tổng điểm". Tổng = cộng cột grams của các dòng.
-- Người dùng chỉ được THÊM dòng, không sửa/xóa được.
-- ---------------------------------------------------------
create table if not exists public.point_entries (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid()
             references public.profiles (id) on delete cascade,
  grams      integer not null check (grams between 0 and 10000),
  choices    integer not null default 1 check (choices between 1 and 1000),
  source     text not null
             check (source in ('choice', 'order', 'guest_import', 'legacy', 'merge')),
  store_id   text,          -- san_eco, san_xanh_mall... (nếu có)
  order_ref  text,          -- mã đơn GPS-xxxx (nếu có)
  created_at timestamptz not null default now()
);

create index if not exists point_entries_user_idx on public.point_entries (user_id, created_at desc);


-- ---------------------------------------------------------
-- 3. LIÊN KẾT TÀI KHOẢN SÀN
-- ---------------------------------------------------------
create table if not exists public.marketplace_links (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid()
                   references public.profiles (id) on delete cascade,
  store_id         text not null,
  external_user_id text not null,   -- mã tài khoản bên sàn
  external_name    text,            -- tên hiển thị bên sàn
  linked_at        timestamptz not null default now(),

  -- Một tài khoản sàn chỉ thuộc về MỘT tài khoản GPSol
  -- (GĐ2: vi phạm ràng buộc này sẽ chuyển thành "yêu cầu tích hợp")
  constraint marketplace_links_store_external_key unique (store_id, external_user_id),

  -- Mỗi tài khoản GPSol chỉ liên kết MỘT tài khoản trên MỖI sàn.
  -- Nếu muốn "cả hệ thống chỉ 1 tài khoản sàn" thì đổi thành: unique (user_id)
  constraint marketplace_links_user_store_key unique (user_id, store_id)
);


-- ---------------------------------------------------------
-- 4. QUYỀN TRUY CẬP (Row Level Security)
-- anon key nằm công khai trong code trình duyệt, nên mọi bảo vệ
-- dữ liệu đều nằm ở đây: mỗi người chỉ thấy dữ liệu của chính mình.
-- ---------------------------------------------------------
alter table public.profiles          enable row level security;
alter table public.point_entries     enable row level security;
alter table public.marketplace_links enable row level security;

-- profiles: xem của mình, chỉ được sửa display_name
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- point_entries: xem và thêm điểm của mình; 'merge' chỉ do server tạo ở GĐ2
drop policy if exists "points_select_own" on public.point_entries;
create policy "points_select_own" on public.point_entries
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "points_insert_own" on public.point_entries;
create policy "points_insert_own" on public.point_entries
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and source in ('choice', 'order', 'guest_import', 'legacy')
  );

-- marketplace_links: xem, thêm, hủy liên kết của mình
drop policy if exists "links_select_own" on public.marketplace_links;
create policy "links_select_own" on public.marketplace_links
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "links_insert_own" on public.marketplace_links;
create policy "links_insert_own" on public.marketplace_links
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "links_delete_own" on public.marketplace_links;
create policy "links_delete_own" on public.marketplace_links
  for delete to authenticated using (user_id = (select auth.uid()));

-- Quyền ở mức bảng/cột (khách chưa đăng nhập = role anon: không có quyền gì)
revoke all on public.profiles, public.point_entries, public.marketplace_links from anon;
revoke all on public.profiles, public.point_entries, public.marketplace_links from authenticated;

grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;   -- không tự đổi status được
grant select, insert on public.point_entries to authenticated;
grant select, insert, delete on public.marketplace_links to authenticated;


-- ---------------------------------------------------------
-- 5. Tạo profile cho các tài khoản đã đăng ký TRƯỚC khi chạy file này
-- ---------------------------------------------------------
insert into public.profiles (id, display_name)
select u.id,
       coalesce(u.raw_user_meta_data ->> 'display_name',
                u.raw_user_meta_data ->> 'full_name',
                split_part(u.email, '@', 1))
from auth.users u
on conflict (id) do nothing;
