-- ============================================================
-- HP EXAM CENTER MAP — Database setup
-- Run once in Supabase SQL Editor
-- ============================================================

-- 1. CENTERS TABLE
create table if not exists centers (
  id uuid primary key default gen_random_uuid(),
  center_code text unique not null,
  name text not null,
  type text not null default 'Government',
  address text,
  city text,
  district text,
  state text default 'Himachal Pradesh',
  latitude float8 not null,
  longitude float8 not null,
  coordinator text,
  phone text,
  total_seats int not null default 0,
  computers int default 0,
  labs int default 0,
  seats_per_shift int default 0,
  shifts_per_day int default 0,
  daily_capacity int default 0,
  power_backup boolean default false,
  generator boolean default false,
  cctv boolean default false,
  biometric boolean default false,
  ups boolean default false,
  internet_mbps int default 0,
  accessible boolean default false,
  status text default 'Active',
  exam_name text,
  exam_date date,
  slots text,
  registered_candidates int default 0,
  occupancy_percent float8 default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. PROFILES TABLE (roles)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text default 'VIEWER',
  created_at timestamptz default now()
);

-- 3. AUTO-CREATE PROFILE ON SIGNUP
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, role) values (new.id, new.email, 'VIEWER')
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. ROW LEVEL SECURITY
alter table centers enable row level security;
alter table profiles enable row level security;

drop policy if exists "centers readable by all" on centers;
create policy "centers readable by all" on centers for select using (true);

drop policy if exists "centers writable by superadmin" on centers;
create policy "centers writable by superadmin" on centers for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'SUPERADMIN')
);

drop policy if exists "profiles readable by owner" on profiles;
create policy "profiles readable by owner" on profiles for select using (auth.uid() = id);

drop policy if exists "profiles readable by superadmin" on profiles;
create policy "profiles readable by superadmin" on profiles for select using (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'SUPERADMIN')
);

-- 5. SEED: 18 HP EXAM CENTERS
insert into centers (center_code,name,type,address,city,district,state,latitude,longitude,coordinator,phone,total_seats,computers,labs,seats_per_shift,shifts_per_day,daily_capacity,power_backup,generator,cctv,biometric,ups,internet_mbps,accessible,status,exam_name,exam_date,slots,registered_candidates,occupancy_percent)
values
('HP-CEN-001','HP Secretariat Computer Center','Government','Armsdale Building Benmore','Shimla','Shimla','Himachal Pradesh',31.1048,77.1734,'Rajesh Thakur','+91-98160-11223',280,270,4,280,3,840,true,true,true,true,true,100,true,'Active','HPPSC HAS 2026','2026-03-14','09:00|13:00|17:00',780,92.9),
('HP-CEN-002','Sanjauli IT Academy','Private','Sanjauli Main Road Near Boileauganj','Shimla','Shimla','Himachal Pradesh',31.1035,77.1830,'Sunita Sharma','+91-98170-33445',150,140,2,150,2,300,true,true,true,false,true,60,false,'Active','HP Police Constable 2026','2026-03-15','10:00|15:00',260,86.7),
('HP-CEN-003','Dharamshala Government IT Center','Government','Kotwali Bazaar Near Civil Lines','Dharamshala','Kangra','Himachal Pradesh',32.2190,76.3234,'Anil Verma','+91-98165-55667',300,290,4,300,3,900,true,true,true,true,true,80,true,'Active','HPSSC Clerk 2026','2026-03-16','09:00|13:00|17:00',840,93.3),
('HP-CEN-004','Palampur Digital Skills Hub','Private','Medical College Road Palampur','Palampur','Kangra','Himachal Pradesh',32.1109,76.5363,'Deepak Chauhan','+91-94592-77889',180,170,3,180,2,360,true,false,true,false,true,50,true,'Maintenance',null,null,null,0,0),
('HP-CEN-005','Mandi District Computer Center','Government','Ram Nagar Near DC Office','Mandi','Mandi','Himachal Pradesh',31.7080,76.9319,'Pooja Rana','+91-98162-12345',350,340,5,350,3,1050,true,true,true,true,true,100,true,'Active','HP Patwari 2026','2026-03-18','09:00|13:00|17:00',990,94.3),
('HP-CEN-006','Sundernagar IT Training Institute','Private','Ward No 4 Near Bus Stand','Sundernagar','Mandi','Himachal Pradesh',31.5287,76.8875,'Vikram Thakur','+91-98826-45678',200,190,3,200,2,400,true,true,true,true,true,60,true,'Active','HPSSSB JE 2026','2026-03-19','10:00|15:00',350,87.5),
('HP-CEN-007','Baddi Industrial Computer Center','Private','Sector 4 Baddi','Baddi','Solan','Himachal Pradesh',30.9578,76.7914,'Neha Kapoor','+91-98160-98765',400,385,6,400,3,1200,true,true,true,true,true,150,true,'Active','HPPSC Naib Tehsildar 2026','2026-03-20','09:00|13:00|17:00',1120,93.3),
('HP-CEN-008','Solan Town Government IT Lab','Government','The Mall Near DC Office','Solan','Solan','Himachal Pradesh',30.9045,77.0967,'Suresh Kumar','+91-98155-24680',220,210,3,220,3,660,true,true,true,true,true,80,true,'Active','HP TET 2026','2026-03-21','09:00|13:00|17:00',590,89.4),
('HP-CEN-009','Hamirpur Government Polytechnic Lab','Government','NH-3 Near Nadaun Road','Hamirpur','Hamirpur','Himachal Pradesh',31.6839,76.5220,'Meena Devi','+91-98167-13579',250,240,4,250,3,750,true,true,true,true,true,70,true,'Active','HPSSC Accountant 2026','2026-03-22','09:00|13:00|17:00',700,93.3),
('HP-CEN-010','Una District Computer Academy','Government','Una Main Road Near Bus Stand','Una','Una','Himachal Pradesh',31.4685,76.2708,'Rakesh Kumar','+91-98163-97531',200,190,3,200,2,400,true,true,true,false,true,60,true,'Active','HP Forest Guard 2026','2026-03-23','10:00|15:00',340,85.0),
('HP-CEN-011','Bilaspur IT & E-Governance Center','Government','MOD Building Near DC Office','Bilaspur','Bilaspur','Himachal Pradesh',31.3300,76.7566,'Kavita Sharma','+91-98169-86420',180,170,3,180,2,360,true,true,true,true,true,60,true,'Active','HP Excise Inspector 2026','2026-03-24','10:00|15:00',300,83.3),
('HP-CEN-012','Kullu Valley Computer Institute','Private','Akhara Bazaar Near Bus Stand','Kullu','Kullu','Himachal Pradesh',31.9578,77.1090,'Tenzin Dorje','+91-94181-75319',160,150,2,160,2,320,true,false,true,false,true,50,true,'Active','HPSSSB Junior Auditor 2026','2026-03-25','10:00|15:00',270,84.4),
('HP-CEN-013','Chamba District Computer Center','Government','Hospital Road Near Chaugan','Chamba','Chamba','Himachal Pradesh',32.5534,76.1258,'Rajesh Chauhan','+91-94180-64208',150,140,2,150,2,300,true,true,true,true,true,40,false,'Active','HP Police SI 2026','2026-03-26','10:00|15:00',240,80.0),
('HP-CEN-014','Nahan Government ITI Lab','Government','ITI Campus Near DC Office','Nahan','Sirmaur','Himachal Pradesh',30.5590,77.2945,'Sunil Thakur','+91-98164-53197',140,130,2,140,2,280,true,true,true,true,true,40,true,'Active','HPSSSB Workshop Instructor 2026','2026-03-27','10:00|15:00',230,82.1),
('HP-CEN-015','Paonta Sahib IT Center','Private','Kala Amb Road Near Yamuna Bridge','Paonta Sahib','Sirmaur','Himachal Pradesh',30.4368,77.6247,'Ritu Bansal','+91-98166-42086',180,170,3,180,2,360,true,true,true,true,true,50,true,'Active','HPPSC Sub Inspector 2026','2026-03-28','10:00|15:00',300,83.3),
('HP-CEN-016','Reckong Peo Government IT Center','Government','Main Market Near DC Office','Reckong Peo','Kinnaur','Himachal Pradesh',31.5394,78.2669,'Devi Lal','+91-94189-31975',80,75,1,80,2,160,true,false,true,true,true,20,false,'Active','HPSSSB Peon 2026','2026-03-29','10:00|15:00',120,75.0),
('HP-CEN-017','Keylong Government IT Lab','Government','Main Bazaar Near SDM Office','Keylong','Lahaul and Spiti','Himachal Pradesh',32.5715,77.0320,'Phunchok Dorje','+91-94186-20864',60,55,1,60,2,120,true,false,true,true,true,15,false,'Active','HPSSSB Amin 2026','2026-03-30','10:00|15:00',85,70.8),
('HP-CEN-018','Kaza Government Computer Center','Government','Kaza Main Market','Kaza','Lahaul and Spiti','Himachal Pradesh',32.2260,78.0715,'Sonam Chhering','+91-94187-19753',50,45,1,50,2,100,false,false,false,false,false,10,false,'Inactive',null,null,null,0,0)
on conflict (center_code) do nothing;