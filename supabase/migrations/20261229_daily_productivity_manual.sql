-- Permite diferenciar a nota de produtividade definida manualmente
-- da nota calculada automaticamente a partir das tarefas concluídas.
alter table public.daily_productivity
  add column if not exists manual boolean not null default false;
