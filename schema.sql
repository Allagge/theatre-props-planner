-- Спектакли
create table plays (
  id bigint generated always as identity primary key,
  title text not null
);

-- Сцены (position задаёт порядок внутри спектакля)
create table scenes (
  id bigint generated always as identity primary key,
  play_id bigint not null references plays(id) on delete cascade,
  position int not null,
  title text not null,
  unique (play_id, position)
);

-- Участники (достаточно имени)
create table people (
  id bigint generated always as identity primary key,
  name text not null
);

-- Реквизит: один физический предмет = одна строка
create table props (
  id bigint generated always as identity primary key,
  name text not null,
  location text,
  is_ready boolean not null default false
);

-- Какой предмет нужен в какой сцене и кто его выносит
create table scene_props (
  scene_id bigint not null references scenes(id) on delete cascade,
  prop_id bigint not null references props(id) on delete cascade,
  brings_on_id bigint references people(id) on delete set null,  -- кто выносит
  takes_off_id bigint references people(id) on delete set null,  -- кто уносит
  note text,
  checked boolean not null default false,  -- отметка чек-листа
  primary key (scene_id, prop_id)
);

-- Доступ только для вошедших пользователей
alter table plays enable row level security;
alter table scenes enable row level security;
alter table people enable row level security;
alter table props enable row level security;
alter table scene_props enable row level security;

create policy "members" on plays for all to authenticated using (true) with check (true);
create policy "members" on scenes for all to authenticated using (true) with check (true);
create policy "members" on people for all to authenticated using (true) with check (true);
create policy "members" on props for all to authenticated using (true) with check (true);
create policy "members" on scene_props for all to authenticated using (true) with check (true);

grant select, insert, update, delete
  on plays, scenes, people, props, scene_props to authenticated;

create unique index people_name_unique on people (lower(name));
