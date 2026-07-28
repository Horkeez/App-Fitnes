-- ============================================================
--  ФИТНЕС-ПРИЛОЖЕНИЕ — СХЕМА БАЗЫ ДАННЫХ (PostgreSQL / Supabase)
--  Версия v1: профиль, каталог, шаблоны, календарь, логирование,
--  питание, ИИ-рекомендации.
--  Ключевая идея: разделение ПЛАН (шаблон) и ФАКТ (логи по дням).
-- ============================================================

-- Расширение для генерации UUID (в Supabase обычно уже включено)
create extension if not exists "pgcrypto";

-- ============================================================
--  1. ПРОФИЛЬ И ПРОГРЕСС ТЕЛА  (данные пользователя)
-- ============================================================

-- Профиль привязан 1:1 к пользователю Supabase (auth.users)
create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  sex          text check (sex in ('male','female','other')),
  height_cm    numeric,                 -- рост
  birth_date   date,                    -- дату рождения храним, возраст считаем на лету
  goal         text,                    -- цель: 'lose' | 'maintain' | 'gain' и т.п.
  target_kcal  numeric,                 -- целевые калории
  target_protein numeric,               -- целевой белок (г)
  target_fat     numeric,               -- целевой жир (г)
  target_carbs   numeric,               -- целевые углеводы (г)
  created_at   timestamptz not null default now()
);

-- Вес храним отдельным логом (для графика веса), а не одним полем
create table weight_log (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users(id) on delete cascade,
  date      date not null default current_date,
  weight_kg numeric not null,
  created_at timestamptz not null default now()
);

-- Фото прогресса (сам файл лежит в Supabase Storage, тут — путь)
create table progress_photos (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  date         date not null default current_date,
  storage_path text not null,           -- путь к файлу в бакете Storage
  note         text,
  created_at   timestamptz not null default now()
);

-- ============================================================
--  2. КАТАЛОГ УПРАЖНЕНИЙ  (общий для всех; наполняешь ты)
--     owner_id = null  -> общий каталог
--     owner_id = uuid  -> личное упражнение пользователя (задел на будущее)
-- ============================================================

-- Группы / категории: ГРУДЬ, СПИНА, НОГИ, ПРЕСС, а также КАРДИО, ПЛАВАНИЕ...
create table muscle_groups (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,             -- 'ГРУДЬ', 'КАРДИО', ...
  sort_order int not null default 0
);

-- Упражнение нейтрально: НЕ хранит вес/повторения — они живут в плане и факте
create table exercises (
  id              uuid primary key default gen_random_uuid(),
  muscle_group_id uuid not null references muscle_groups(id),
  owner_id        uuid references auth.users(id) on delete cascade,  -- null = общий каталог
  name            text not null,        -- 'Жим штанги лёжа'
  kind            text not null default 'strength'
                    check (kind in ('strength','cardio','swimming')),
  technique_text  text,                 -- текст техники
  loop_url        text,                 -- короткий немой mp4/webm-луп техники
  thumbnail_url   text,                 -- превью
  created_at      timestamptz not null default now()
);

-- ============================================================
--  3. ШАБЛОН ТРЕНИРОВКИ  (ПЛАН — многоразовый, составляется в конструкторе)
-- ============================================================

create table workout_templates (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,             -- 'День груди'
  created_at timestamptz not null default now()
);

-- Какие упражнения входят в шаблон и в каком порядке
create table template_exercises (
  id          uuid primary key default gen_random_uuid(),
  template_id uuid not null references workout_templates(id) on delete cascade,
  exercise_id uuid not null references exercises(id),
  sort_order  int not null default 0
);

-- Плановые подходы: желаемый вес и повторения (для силовых);
-- для кардио/плавания используются target_duration_sec / target_distance_m
create table template_sets (
  id                  uuid primary key default gen_random_uuid(),
  template_exercise_id uuid not null references template_exercises(id) on delete cascade,
  set_number          int not null,
  target_weight_kg    numeric,          -- план: вес снаряда
  target_reps         int,              -- план: повторения
  target_duration_sec int,             -- план: время (кардио/плавание)
  target_distance_m   numeric           -- план: дистанция (кардио/плавание)
);

-- ============================================================
--  4. КАЛЕНДАРЬ И ВЫПОЛНЕНИЕ  (ФАКТ — конкретный день)
-- ============================================================

-- Проставление тренировки на день в календаре
create table scheduled_workouts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  template_id uuid references workout_templates(id) on delete set null,
  date        date not null,
  type        text not null default 'training'
                check (type in ('training','rest')),   -- день тренировки или отдыха
  status      text not null default 'planned'
                check (status in ('planned','done','skipped')),
  note        text,
  created_at  timestamptz not null default now()
);

-- Фактические подходы за день. При старте тренировки разворачиваются
-- из template_sets с уже подставленными плановыми числами (target_*).
-- Пользователь правит только actual_*, если факт отличается от плана.
create table logged_sets (
  id                   uuid primary key default gen_random_uuid(),
  scheduled_workout_id uuid not null references scheduled_workouts(id) on delete cascade,
  exercise_id          uuid not null references exercises(id),
  set_number           int not null,
  -- план (переносится из шаблона для удобного предзаполнения):
  target_weight_kg     numeric,
  target_reps          int,
  -- факт (что реально сделал):
  actual_weight_kg     numeric,
  actual_reps          int,
  actual_duration_sec  int,
  actual_distance_m    numeric,
  completed            boolean not null default false,  -- галочка «выполнено»
  created_at           timestamptz not null default now()
);

-- Аналитика НЕ хранится в таблицах — считается запросами.
-- Пример: диаграмма роста «рабочий вес» по упражнению за период —
--   для каждой даты берём максимальный actual_weight_kg среди
--   completed = true подходов этого exercise_id (топ-сет = точка графика),
--   фильтруя по user_id через scheduled_workouts.
-- Аналитика по группе мышц (ГРУДЬ/НОГИ/ПРЕСС) — join logged_sets ->
--   exercises -> muscle_groups за выбранный диапазон дат.

-- ============================================================
--  5. ПИТАНИЕ  (данные пользователя, ручной ввод)
-- ============================================================

create table food_entries (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  date         date not null default current_date,
  meal_type    text,                    -- 'breakfast' | 'lunch' | ...
  name         text not null,           -- название блюда (вводит пользователь)
  grams        numeric,                 -- граммовка (вводит пользователь)
  kcal         numeric,
  protein      numeric,
  fat          numeric,
  carbs        numeric,
  photo_path   text,                    -- фото как вложение (Storage), опционально
  created_at   timestamptz not null default now()
);

-- ============================================================
--  6. ИИ-ТРЕНЕР  (память рекомендаций по конкретному аккаунту)
-- ============================================================

create table ai_recommendations (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  content      text not null,           -- текст рекомендации
  period_from  date,                    -- за какой период анализировал
  period_to    date,
  created_at   timestamptz not null default now()
);

-- ============================================================
--  7. ROW LEVEL SECURITY
--  Каждый видит и меняет ТОЛЬКО свой аккаунт.
--  Каталог (muscle_groups, exercises) читают все.
-- ============================================================

-- Пользовательские таблицы: включаем RLS и разрешаем только свои строки
alter table profiles           enable row level security;
alter table weight_log         enable row level security;
alter table progress_photos    enable row level security;
alter table workout_templates  enable row level security;
alter table template_exercises enable row level security;
alter table template_sets      enable row level security;
alter table scheduled_workouts enable row level security;
alter table logged_sets        enable row level security;
alter table food_entries       enable row level security;
alter table ai_recommendations enable row level security;

-- Профиль: свой = где id совпадает с текущим пользователем
create policy "own profile" on profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

-- Таблицы с прямым user_id
create policy "own rows" on weight_log
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on progress_photos
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on workout_templates
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on scheduled_workouts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on food_entries
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on ai_recommendations
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Дочерние таблицы шаблона: доступ через владельца шаблона
create policy "own template children" on template_exercises
  for all using (exists (
    select 1 from workout_templates t
    where t.id = template_exercises.template_id and t.user_id = auth.uid()
  ));
create policy "own template set" on template_sets
  for all using (exists (
    select 1 from template_exercises te
    join workout_templates t on t.id = te.template_id
    where te.id = template_sets.template_exercise_id and t.user_id = auth.uid()
  ));

-- Логи подходов: доступ через владельца запланированной тренировки
create policy "own logged sets" on logged_sets
  for all using (exists (
    select 1 from scheduled_workouts s
    where s.id = logged_sets.scheduled_workout_id and s.user_id = auth.uid()
  ));

-- Каталог: включаем RLS и разрешаем чтение всем авторизованным,
-- запись — только в свои личные упражнения (owner_id = текущий).
alter table muscle_groups enable row level security;
alter table exercises     enable row level security;

create policy "read catalog groups" on muscle_groups
  for select using (true);
create policy "read catalog exercises" on exercises
  for select using (owner_id is null or owner_id = auth.uid());
create policy "write own exercises" on exercises
  for insert with check (owner_id = auth.uid());
create policy "update own exercises" on exercises
  for update using (owner_id = auth.uid());
