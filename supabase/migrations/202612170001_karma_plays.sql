-- Anonymous plays for 업사체험. Do not expose karma_private in the Data API.
begin;

create schema if not exists karma_private;
revoke all on schema karma_private from public, anon, authenticated;

create table if not exists karma_private.plays (
  play_id uuid primary key,
  played_on date not null default ((now() at time zone 'Asia/Seoul')::date),
  result_code text not null check (result_code ~ '^(0[1-9]|1[0-8])$'),
  choices text not null check (choices ~ '^[abc-]{6}$'),
  participant_hash bytea not null
);
comment on column karma_private.plays.choices is
  '상황 1~6 순서. a, b, c는 선택지이고 -는 시간 초과입니다.';
comment on column karma_private.plays.participant_hash is
  '같은 결과에서만 중복을 구분하는 임의 브라우저 키의 해시입니다.';
alter table karma_private.plays enable row level security;
revoke all on karma_private.plays from public, anon, authenticated;
create index if not exists karma_plays_by_result
  on karma_private.plays (result_code, participant_hash);

-- The only public operation returns a number, never a row or a player ID.
create or replace function public.record_karma_play(
  p_play_id uuid, p_participant uuid, p_result text, p_choices text
) returns integer
language plpgsql volatile security definer set search_path = ''
as $$
declare
  -- Each row corresponds to choices a, b, c in dialogue.js.
  outcomes constant text[] := array[
    '01', '17', '02',
    '05', '06', '07',
    '08', '09', '10',
    '18', '03', '04',
    '11', '12', '13',
    '14', '15', '16'
  ];
  slot integer := array_position(outcomes, p_result) - 1;
  participant bytea;
  others integer;
begin
  if p_play_id is null or p_participant is null or slot is null
     or p_choices is null or p_choices !~ '^[abc-]{6}$' then
    raise exception 'Invalid play' using errcode = '22023';
  end if;
  -- The winning answer must have been chosen. Six timeouts yield result 16.
  if not (p_choices = '------' and p_result = '16') and
     substr(p_choices, 1 + slot / 3, 1) <> substr('abc', 1 + slot % 3, 1) then
    raise exception 'Inconsistent play' using errcode = '22023';
  end if;

  participant := sha256(convert_to(p_result || ':' || p_participant::text, 'UTF8'));
  -- Serialize finishes of the same result, even when two users are first.
  perform pg_advisory_xact_lock(764309, slot);

  insert into karma_private.plays (play_id, result_code, choices, participant_hash)
  values (p_play_id, p_result, p_choices, participant)
  on conflict (play_id) do nothing;

  select count(distinct participant_hash)::integer into others
  from karma_private.plays
  where result_code = p_result and participant_hash <> participant;
  return others;
end;
$$;

revoke all on function public.record_karma_play(uuid, uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.record_karma_play(uuid, uuid, text, text) to anon;
notify pgrst, 'reload schema';
commit;
