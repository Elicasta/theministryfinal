-- Existing questions remain anonymous; existing live cue remains unchanged.
alter table public.ad26_frontier_questions add column if not exists author_name text check (author_name is null or char_length(author_name) between 1 and 80);
alter table public.ad26_frontier_state add column if not exists display_question jsonb;
notify pgrst, 'reload schema';
