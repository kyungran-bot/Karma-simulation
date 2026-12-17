-- Read the same anonymous count on a shared or reloaded result without adding a play.
begin;
create function public.karma_companion_count(p_result text, p_participant uuid default null)
returns integer language sql stable security definer set search_path = ''
as $$
  select count(distinct participant_hash)::integer
  from karma_private.plays
  where result_code = p_result
    and (p_participant is null or participant_hash <>
         sha256(convert_to(p_result || ':' || p_participant::text, 'UTF8')));
$$;
revoke all on function public.karma_companion_count(text, uuid) from public, anon, authenticated;
grant execute on function public.karma_companion_count(text, uuid) to anon;
notify pgrst, 'reload schema';
commit;
