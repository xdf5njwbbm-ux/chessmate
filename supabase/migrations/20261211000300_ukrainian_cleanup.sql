-- =====================================================================
-- Ukrainian Chess Academy — tidy up after the Ukrainian curriculum seed.
-- Review cards for Russian words no longer have a vocabulary row, so they
-- are removed; cards for words that exist in both languages (same id) stay.
-- =====================================================================
delete from public.srs_items s
where s.kind = 'word'
  and not exists (select 1 from public.vocab v where v.id = s.item_id);
