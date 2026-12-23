-- The Guest List form now asks for a last name. Run before deploying the code that sends it.
alter table guest_list add column if not exists last_name text;
