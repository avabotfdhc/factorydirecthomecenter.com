-- Start the champion-media-import edge function from SQL (2026-12-10).
-- Copies the photos on Champion's own model pages (championhomes.com/models/…)
-- onto the named catalogue plans. See supabase/functions/champion-media-import.
-- Dry run unless the payload says "dry_run": false.
--
--   select public.champion_media_import('{"map":[{"page":"churchill","slugs":["prime-churchill"],"match":["2848h32p06","churchill","chruchill"]}]}'::jsonb);
--   select status_code, content from net._http_response where id = <returned id>;

create or replace function public.champion_media_import(payload jsonb)
returns bigint
language sql
security definer
set search_path = ''
as $$
  select net.http_post(
    url := 'https://mvetqzhjszlullttfkwa.supabase.co/functions/v1/champion-media-import',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-sync-key', (select decrypted_secret from vault.decrypted_secrets where name = 'dealertide_sync_key')
    ),
    body := coalesce(payload, '{}'::jsonb),
    timeout_milliseconds := 150000
  );
$$;
revoke all on function public.champion_media_import(jsonb) from public, anon, authenticated;
