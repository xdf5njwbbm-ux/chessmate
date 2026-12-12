-- =====================================================================
-- Ukrainian Chess Academy — switch the academy from Russian to Ukrainian.
-- Runs before 20261211000200_curriculum_seed_uk.sql, which upserts the
-- Ukrainian lessons, vocabulary, tests, scenarios and pronunciation
-- milestones. Lesson, test, scenario and milestone ids are unchanged, so
-- the seed updates those rows in place and learners keep their progress.
-- =====================================================================

-- Reference text that named the language
update public.levels set description = 'Nuanced, natural Ukrainian: complex sentences, participles and real analysis.' where code = 'B2';
update public.lesson_categories set name = 'Essential Ukrainian' where id = 'essentials';
update public.lesson_categories set name = 'Ukrainian grammar' where id = 'grammar';
update public.achievements set description = 'Complete your first Ukrainian lesson.' where id = 'first_lesson';

-- Vocabulary ids are slugs of the word, so the Russian words would linger
-- next to the Ukrainian ones. Nothing references vocab by foreign key; the
-- seed re-inserts every Ukrainian word, and 20261211000300 removes review
-- cards that pointed at Russian words.
delete from public.vocab;

-- Pronunciation: the sounds Ukrainian learners most often get wrong
-- (the same list the Pronunciation page has tips for).
create or replace function public.pronunciation_overview() returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
declare v_uid uuid := public.require_uid();
begin
  return jsonb_build_object(
    'milestones', coalesce((select jsonb_agg(jsonb_build_object(
        'id', m.id, 'level', m.level, 'title', m.title, 'summary', m.summary, 'focus', m.focus,
        'pass_count', m.pass_count, 'item_count', jsonb_array_length(m.items), 'items', m.items,
        'passed_items', coalesce((select jsonb_agg(distinct split_part(sa.ref, ':', 3)::int)
                                  from public.speech_attempts sa
                                  where sa.user_id = v_uid and sa.passed and sa.ref like 'pm:' || m.id || ':%'), '[]'::jsonb),
        'locked', not public.level_allowed(v_uid, m.level)) order by m.level, m.sort)
      from public.pron_milestones m), '[]'::jsonb),
    'stats', (select jsonb_build_object(
        'attempts', count(*),
        'words_practiced', count(distinct sa.text) filter (where sa.text !~ '\s'),
        'sentences_spoken', count(*) filter (where sa.text ~ '\s'),
        'passed', count(*) filter (where sa.passed),
        'speaking_seconds', coalesce(sum(sa.duration_ms), 0) / 1000,
        'avg_score', round(avg(sa.pron_score)),
        'avg_score_7d', round(avg(sa.pron_score) filter (where sa.created_at > now() - interval '7 days')),
        'scored', count(sa.pron_score))
      from public.speech_attempts sa where sa.user_id = v_uid),
    'trend', coalesce((select jsonb_agg(jsonb_build_object('day', d.day, 'attempts', d.n, 'passed', d.ok, 'avg_score', d.s) order by d.day)
      from (select (sa.created_at at time zone coalesce((select timezone from public.profiles where id = v_uid), 'UTC'))::date as day,
                   count(*) as n, count(*) filter (where sa.passed) as ok, round(avg(sa.pron_score)) as s
            from public.speech_attempts sa
            where sa.user_id = v_uid and sa.created_at > now() - interval '30 days'
            group by 1) d), '[]'::jsonb),
    'difficult_words', coalesce((select jsonb_agg(jsonb_build_object('text', w.text, 'fails', w.fails, 'tries', w.tries) order by w.fails desc, w.tries desc)
      from (select sa.text, count(*) filter (where not sa.passed) as fails, count(*) as tries
            from public.speech_attempts sa where sa.user_id = v_uid
            group by sa.text having count(*) filter (where not sa.passed) > 0
            order by 2 desc, 3 desc limit 10) w), '[]'::jsonb),
    'difficult_sounds', coalesce((select jsonb_agg(jsonb_build_object('sound', s.sound, 'fails', s.fails) order by s.fails desc)
      from (select snd.sound, count(*) as fails
            from public.speech_attempts sa
            cross join lateral unnest(array['и','і','г','щ','ч','в','ь','р','х']) as snd(sound)
            where sa.user_id = v_uid and not sa.passed and position(snd.sound in lower(sa.text)) > 0
            group by snd.sound order by 2 desc limit 6) s), '[]'::jsonb),
    'listening', (select jsonb_build_object('correct', count(*) filter (where a.correct), 'total', count(*))
                  from public.activity a where a.user_id = v_uid and a.kind = 'listening')
  );
end
$$;

-- In-game chat: the language-only setting now means Ukrainian.
create or replace function public.send_game_message(p_game uuid, p_body text) returns bigint
language plpgsql security definer
set search_path = ''
as $$
declare
  v_uid uuid := public.require_uid();
  g public.games;
  other uuid;
  body text := btrim(coalesce(p_body, ''));
  v_id bigint;
begin
  select * into g from public.games where id = p_game;
  if not found or (g.white_id is distinct from v_uid and g.black_id is distinct from v_uid) or g.opponent_kind <> 'human' then
    raise exception 'Game not found.' using errcode = '22023';
  end if;
  other := case when g.white_id = v_uid then g.black_id else g.white_id end;
  if other is null or public.is_blocked(v_uid, other) then
    raise exception 'Chat isn''t available in this game.' using errcode = '22023';
  end if;
  if g.status <> 'active' and coalesce(g.finished_at, g.updated_at) < now() - interval '30 minutes' then
    raise exception 'Chat closes 30 minutes after the game ends.' using errcode = '22023';
  end if;
  if body = '' or char_length(body) > 300 then
    raise exception 'Messages can be up to 300 characters.' using errcode = '22023';
  end if;
  if (select count(*) from public.game_messages where game_id = g.id and user_id = v_uid
      and created_at > now() - interval '10 seconds') >= 5 then
    raise exception 'You''re sending messages too quickly.' using errcode = '22023';
  end if;
  -- Ukrainian-only chat: Latin letters are allowed only inside chess notation (e4, Nf3, O-O)
  if g.russian_chat and regexp_replace(body, '([KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?[+#]?|O-O-O|O-O)', '', 'g') ~ '[A-Za-z]' then
    raise exception 'This game uses Ukrainian-only chat. Please write in Ukrainian.' using errcode = '22023';
  end if;
  insert into public.game_messages (game_id, user_id, body) values (g.id, v_uid, body) returning id into v_id;
  return v_id;
end
$$;
