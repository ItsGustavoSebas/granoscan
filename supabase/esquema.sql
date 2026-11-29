-- GranoScan: esquema para Supabase (Postgres)
-- Pegar completo en SQL Editor y ejecutar una sola vez en un proyecto nuevo.
-- Crea 10 tablas, la seguridad por fila, la función de la página del QR,
-- el bucket de fotos y el tiempo real del panel.

-- ---------------------------------------------------------------------------
-- 1. Organización y personas
-- ---------------------------------------------------------------------------

create table public.acopios (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null,
  ubicacion   text,
  creado_en   timestamptz not null default now()
);

-- Perfil de cada cuenta. El correo y la contraseña viven en auth.users.
create table public.usuarios (
  id          uuid primary key references auth.users (id) on delete cascade,
  acopio_id   uuid not null references public.acopios (id) on delete restrict,
  nombre      text not null,
  rol         text not null check (rol in ('recibidor', 'jefe')),
  activo      boolean not null default true,
  creado_en   timestamptz not null default now()
);
create index usuarios_acopio_idx on public.usuarios (acopio_id);

create table public.proveedores (
  id          uuid primary key default gen_random_uuid(),
  acopio_id   uuid not null references public.acopios (id) on delete restrict,
  nombre      text not null,
  zona        text,
  telefono    text,
  creado_en   timestamptz not null default now()
);
create index proveedores_acopio_idx on public.proveedores (acopio_id);

-- ---------------------------------------------------------------------------
-- 2. Reglas de descuento
-- ---------------------------------------------------------------------------

-- Una versión de las reglas. No se edita: cada cambio crea una versión nueva,
-- para que las boletas anteriores sigan cuadrando.
create table public.tablas_descuento (
  id             uuid primary key default gen_random_uuid(),
  acopio_id      uuid not null references public.acopios (id) on delete restrict,
  version        int  not null,
  vigente_desde  timestamptz not null default now(),
  creada_por     uuid references public.usuarios (id) on delete set null,
  unique (acopio_id, version)
);

create table public.reglas_descuento (
  id                   uuid primary key default gen_random_uuid(),
  tabla_id             uuid not null references public.tablas_descuento (id) on delete cascade,
  factor               text not null check (factor in ('quebrado', 'danado', 'verde', 'impureza', 'humedad')),
  tolerancia           numeric(5,2) not null check (tolerancia >= 0),
  descuento_por_punto  numeric(6,3) not null check (descuento_por_punto >= 0),
  rechazo_desde        numeric(5,2),
  unique (tabla_id, factor)
);

-- ---------------------------------------------------------------------------
-- 3. Modelos de clasificación
-- ---------------------------------------------------------------------------

create table public.modelos (
  version       text primary key,
  ruta_onnx     text not null,
  exactitud     numeric(5,2),
  publicado_en  timestamptz not null default now(),
  activo        boolean not null default false
);

-- ---------------------------------------------------------------------------
-- 4. Recepciones
-- ---------------------------------------------------------------------------

-- Una fila es un camión y también su boleta.
-- El id lo genera el teléfono para poder trabajar sin conexión.
create table public.recepciones (
  id                  uuid primary key default gen_random_uuid(),
  acopio_id           uuid not null references public.acopios (id) on delete restrict,
  usuario_id          uuid references public.usuarios (id) on delete set null,
  proveedor_id        uuid references public.proveedores (id) on delete set null,
  productor_texto     text,            -- nombre escrito a mano si no hay proveedor cargado
  numero              int,             -- correlativo por acopio; lo pone el servidor
  codigo_publico      text not null unique default replace(gen_random_uuid()::text, '-', ''),
  placa               text,
  peso_bruto_t        numeric(8,3) check (peso_bruto_t >= 0),
  humedad             numeric(4,1) check (humedad between 0 and 100),
  tabla_descuento_id  uuid references public.tablas_descuento (id) on delete restrict,
  version_modelo      text,
  granos_total        int check (granos_total >= 0),
  descuento_total     numeric(5,2) check (descuento_total between 0 and 100),
  peso_neto_t         numeric(8,3) check (peso_neto_t >= 0),
  estado              text not null default 'borrador' check (estado in ('borrador', 'confirmada', 'anulada')),
  capturada_en        timestamptz not null default now(),   -- hora del teléfono
  sincronizada_en     timestamptz not null default now(),   -- hora del servidor
  unique (acopio_id, numero)
);
create index recepciones_acopio_fecha_idx on public.recepciones (acopio_id, capturada_en desc);
create index recepciones_proveedor_idx    on public.recepciones (proveedor_id);
create index recepciones_usuario_idx      on public.recepciones (usuario_id);

-- De 1 a 3 fotos por recepción. El archivo va en Storage; aquí queda la ruta.
create table public.fotos (
  id            uuid primary key default gen_random_uuid(),
  recepcion_id  uuid not null references public.recepciones (id) on delete cascade,
  orden         int  not null check (orden between 1 and 3),
  ruta          text not null,          -- <acopio_id>/<recepcion_id>/<orden>.jpg en el bucket "fotos"
  hash_sha256   text,
  ancho         int,
  alto          int,
  granos        jsonb not null default '[]'::jsonb,  -- [{contorno, clase, confianza, area}]
  creada_en     timestamptz not null default now(),
  unique (recepcion_id, orden)
);

-- Resumen por clase de cada recepción.
create table public.resultados (
  recepcion_id  uuid not null references public.recepciones (id) on delete cascade,
  clase         text not null check (clase in ('sano', 'quebrado', 'danado', 'verde', 'impureza')),
  cantidad      int  not null check (cantidad >= 0),
  porcentaje    numeric(5,2) not null check (porcentaje between 0 and 100),
  descuento     numeric(5,2) not null default 0,
  primary key (recepcion_id, clase)
);

-- Cada vez que el recibidor cambia la clase de un grano.
create table public.correcciones (
  id               uuid primary key default gen_random_uuid(),
  foto_id          uuid not null references public.fotos (id) on delete cascade,
  indice_grano     int  not null check (indice_grano >= 0),
  clase_modelo     text not null,
  clase_corregida  text not null check (clase_corregida in ('sano', 'quebrado', 'danado', 'verde', 'impureza')),
  usuario_id       uuid references public.usuarios (id) on delete set null,
  creada_en        timestamptz not null default now()
);
create index correcciones_foto_idx on public.correcciones (foto_id);

-- ---------------------------------------------------------------------------
-- 5. Número correlativo y hora del servidor
-- ---------------------------------------------------------------------------

create function public.recepciones_antes_de_insertar()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Un candado por acopio evita que dos teléfonos reciban el mismo número.
  perform pg_advisory_xact_lock(hashtext(new.acopio_id::text));
  select coalesce(max(numero), 0) + 1 into new.numero
    from public.recepciones
   where acopio_id = new.acopio_id;
  new.sincronizada_en := now();
  return new;
end;
$$;

create trigger recepciones_bi
before insert on public.recepciones
for each row execute function public.recepciones_antes_de_insertar();

-- ---------------------------------------------------------------------------
-- 6. Funciones de apoyo para la seguridad
-- ---------------------------------------------------------------------------

-- Acopio del usuario que hace la consulta.
create function public.mi_acopio()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select acopio_id from public.usuarios where id = auth.uid() and activo;
$$;

create function public.soy_jefe()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.usuarios where id = auth.uid() and activo and rol = 'jefe');
$$;

-- ¿La recepción pertenece a mi acopio?
create function public.recepcion_es_mia(rid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.recepciones where id = rid and acopio_id = public.mi_acopio());
$$;

-- ---------------------------------------------------------------------------
-- 7. Seguridad por fila (RLS)
-- Cada usuario ve y escribe solo lo de su acopio. Sin sesión no se ve nada.
-- ---------------------------------------------------------------------------

alter table public.acopios          enable row level security;
alter table public.usuarios         enable row level security;
alter table public.proveedores      enable row level security;
alter table public.tablas_descuento enable row level security;
alter table public.reglas_descuento enable row level security;
alter table public.modelos          enable row level security;
alter table public.recepciones      enable row level security;
alter table public.fotos            enable row level security;
alter table public.resultados       enable row level security;
alter table public.correcciones     enable row level security;

revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

create policy acopios_ver on public.acopios
  for select to authenticated using (id = public.mi_acopio());

-- Las cuentas se dan de alta desde el SQL Editor; la app solo las lee.
create policy usuarios_ver on public.usuarios
  for select to authenticated using (acopio_id = public.mi_acopio());

create policy proveedores_ver on public.proveedores
  for select to authenticated using (acopio_id = public.mi_acopio());
create policy proveedores_crear on public.proveedores
  for insert to authenticated with check (acopio_id = public.mi_acopio());
create policy proveedores_editar on public.proveedores
  for update to authenticated using (acopio_id = public.mi_acopio()) with check (acopio_id = public.mi_acopio());

-- Las tablas de descuento se leen y se crean, nunca se editan ni se borran.
create policy tablas_ver on public.tablas_descuento
  for select to authenticated using (acopio_id = public.mi_acopio());
create policy tablas_crear on public.tablas_descuento
  for insert to authenticated with check (acopio_id = public.mi_acopio() and public.soy_jefe());

create policy reglas_ver on public.reglas_descuento
  for select to authenticated using (
    exists (select 1 from public.tablas_descuento t where t.id = tabla_id and t.acopio_id = public.mi_acopio()));
create policy reglas_crear on public.reglas_descuento
  for insert to authenticated with check (
    public.soy_jefe() and
    exists (select 1 from public.tablas_descuento t where t.id = tabla_id and t.acopio_id = public.mi_acopio()));

create policy modelos_ver on public.modelos
  for select to authenticated using (true);

create policy recepciones_ver on public.recepciones
  for select to authenticated using (acopio_id = public.mi_acopio());
create policy recepciones_crear on public.recepciones
  for insert to authenticated with check (acopio_id = public.mi_acopio() and usuario_id = auth.uid());
-- El recibidor edita lo suyo mientras es borrador; el jefe puede editar o anular cualquiera.
create policy recepciones_editar on public.recepciones
  for update to authenticated
  using (acopio_id = public.mi_acopio() and (public.soy_jefe() or (usuario_id = auth.uid() and estado = 'borrador')))
  with check (acopio_id = public.mi_acopio());

create policy fotos_ver on public.fotos
  for select to authenticated using (public.recepcion_es_mia(recepcion_id));
create policy fotos_crear on public.fotos
  for insert to authenticated with check (public.recepcion_es_mia(recepcion_id));

create policy resultados_ver on public.resultados
  for select to authenticated using (public.recepcion_es_mia(recepcion_id));
create policy resultados_crear on public.resultados
  for insert to authenticated with check (public.recepcion_es_mia(recepcion_id));
create policy resultados_editar on public.resultados
  for update to authenticated using (public.recepcion_es_mia(recepcion_id)) with check (public.recepcion_es_mia(recepcion_id));

create policy correcciones_ver on public.correcciones
  for select to authenticated using (
    exists (select 1 from public.fotos f where f.id = foto_id and public.recepcion_es_mia(f.recepcion_id)));
create policy correcciones_crear on public.correcciones
  for insert to authenticated with check (
    usuario_id = auth.uid() and
    exists (select 1 from public.fotos f where f.id = foto_id and public.recepcion_es_mia(f.recepcion_id)));

-- ---------------------------------------------------------------------------
-- 8. Página pública del QR
-- Devuelve una sola boleta a partir de su código. No expone la tabla.
-- Uso desde la app:  supabase.rpc('boleta_publica', { codigo: '...' })
-- ---------------------------------------------------------------------------

create function public.boleta_publica(codigo text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'numero',          r.numero,
    'acopio',          a.nombre,
    'placa',           r.placa,
    'estado',          r.estado,
    'capturada_en',    r.capturada_en,
    'humedad',         r.humedad,
    'peso_bruto_t',    r.peso_bruto_t,
    'peso_neto_t',     r.peso_neto_t,
    'descuento_total', r.descuento_total,
    'granos_total',    r.granos_total,
    'version_modelo',  r.version_modelo,
    'resultados', coalesce((
      select jsonb_agg(jsonb_build_object(
               'clase', x.clase, 'cantidad', x.cantidad,
               'porcentaje', x.porcentaje, 'descuento', x.descuento))
        from public.resultados x where x.recepcion_id = r.id), '[]'::jsonb),
    'fotos', coalesce((
      select jsonb_agg(jsonb_build_object(
               'orden', f.orden, 'ruta', f.ruta, 'hash_sha256', f.hash_sha256,
               'ancho', f.ancho, 'alto', f.alto, 'granos', f.granos) order by f.orden)
        from public.fotos f where f.recepcion_id = r.id), '[]'::jsonb)
  )
  from public.recepciones r
  join public.acopios a on a.id = r.acopio_id
  where r.codigo_publico = codigo
    and r.estado <> 'borrador';
$$;

revoke all on function public.boleta_publica(text) from public;
grant execute on function public.boleta_publica(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 9. Fotos en Storage
-- Bucket privado. Cada archivo va en <acopio_id>/<recepcion_id>/<orden>.jpg
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('fotos', 'fotos', false)
on conflict (id) do nothing;

create policy fotos_storage_ver on storage.objects
  for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = public.mi_acopio()::text);

create policy fotos_storage_subir on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = public.mi_acopio()::text);

-- ---------------------------------------------------------------------------
-- 10. Tiempo real para el panel
-- ---------------------------------------------------------------------------

alter publication supabase_realtime add table public.recepciones;

-- ---------------------------------------------------------------------------
-- 11. Vincular una cuenta con un acopio
-- Solo se usa desde el SQL Editor, después de crear la cuenta en
-- Authentication > Users:
--   select public.vincular_usuario('correo@ejemplo.com', 'jefe', 'Nombre');
-- ---------------------------------------------------------------------------

create function public.vincular_usuario(
  correo text,
  rol_nuevo text,
  nombre_nuevo text default null,
  acopio uuid default '00000000-0000-0000-0000-000000000001'
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid;
begin
  select id into uid from auth.users where lower(email) = lower(correo);
  if uid is null then
    return 'No existe una cuenta con ese correo. Créala primero en Authentication > Users.';
  end if;
  insert into public.usuarios (id, acopio_id, nombre, rol)
  values (uid, acopio, coalesce(nombre_nuevo, split_part(correo, '@', 1)), rol_nuevo)
  on conflict (id) do update
    set acopio_id = excluded.acopio_id, nombre = excluded.nombre, rol = excluded.rol, activo = true;
  return 'Listo: ' || correo || ' quedó como ' || rol_nuevo || '.';
end;
$$;

revoke all on function public.vincular_usuario(text, text, text, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 12. Rechazo de carga, anulación y precio por tonelada (agregado el 29-nov)
-- ---------------------------------------------------------------------------

alter table public.recepciones
  add column if not exists rechazada boolean not null default false,
  add column if not exists motivo_rechazo text,
  add column if not exists motivo_anulacion text,
  add column if not exists anulada_en timestamptz,
  add column if not exists anulada_por uuid references public.usuarios (id) on delete set null,
  -- Precio por tonelada: permite mostrar el monto a pagar y lo descontado en plata.
  add column if not exists precio_t numeric(10,2) check (precio_t >= 0);

create or replace function public.boleta_publica(codigo text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'numero',          r.numero,
    'acopio',          a.nombre,
    'placa',           r.placa,
    'estado',          r.estado,
    'capturada_en',    r.capturada_en,
    'humedad',         r.humedad,
    'peso_bruto_t',    r.peso_bruto_t,
    'peso_neto_t',     r.peso_neto_t,
    'descuento_total', r.descuento_total,
    'granos_total',    r.granos_total,
    'version_modelo',  r.version_modelo,
    'rechazada',       r.rechazada,
    'motivo_rechazo',  r.motivo_rechazo,
    'motivo_anulacion', r.motivo_anulacion,
    'precio_t',        r.precio_t,
    'resultados', coalesce((
      select jsonb_agg(jsonb_build_object(
               'clase', x.clase, 'cantidad', x.cantidad,
               'porcentaje', x.porcentaje, 'descuento', x.descuento))
        from public.resultados x where x.recepcion_id = r.id), '[]'::jsonb),
    'fotos', coalesce((
      select jsonb_agg(jsonb_build_object(
               'orden', f.orden, 'ruta', f.ruta, 'hash_sha256', f.hash_sha256,
               'ancho', f.ancho, 'alto', f.alto, 'granos', f.granos) order by f.orden)
        from public.fotos f where f.recepcion_id = r.id), '[]'::jsonb)
  )
  from public.recepciones r
  join public.acopios a on a.id = r.acopio_id
  where r.codigo_publico = codigo
    and r.estado <> 'borrador';
$$;
