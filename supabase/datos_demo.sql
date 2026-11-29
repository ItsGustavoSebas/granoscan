-- GranoScan: datos de demostración
-- Ejecutar después de esquema.sql.
--
-- ATENCIÓN: las tolerancias y los descuentos de abajo son VALORES DE EJEMPLO
-- inventados para que la app funcione. No son los de ningún acopio ni de una
-- norma. Hay que reemplazarlos por la tabla real cuando se consiga.

insert into public.acopios (id, nombre, ubicacion)
values ('00000000-0000-0000-0000-000000000001', 'Acopio de ejemplo', 'Santa Cruz');

insert into public.tablas_descuento (id, acopio_id, version)
values ('00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001', 1);

insert into public.reglas_descuento (tabla_id, factor, tolerancia, descuento_por_punto, rechazo_desde) values
  ('00000000-0000-0000-0000-000000000010', 'quebrado', 10.0, 0.25, null),
  ('00000000-0000-0000-0000-000000000010', 'danado',    5.0, 1.00, null),
  ('00000000-0000-0000-0000-000000000010', 'verde',     5.0, 0.50, null),
  ('00000000-0000-0000-0000-000000000010', 'impureza',  1.0, 1.00, null),
  ('00000000-0000-0000-0000-000000000010', 'humedad',  14.0, 1.00, null);

insert into public.modelos (version, ruta_onnx, activo)
values ('demo-0', '/modelos/demo-0.onnx', true);

-- Cuentas: primero crear cada una en Authentication > Users (correo y contraseña).
-- Después copiar su id aquí y ejecutar:
--
-- insert into public.usuarios (id, acopio_id, nombre, rol) values
--   ('<id del usuario>', '00000000-0000-0000-0000-000000000001', 'Recibidor de ejemplo', 'recibidor'),
--   ('<id del usuario>', '00000000-0000-0000-0000-000000000001', 'Jefe de ejemplo',      'jefe');
