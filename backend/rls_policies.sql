-- LearnLynk Tech Test - Task 2: RLS Policies on leads

alter table public.leads enable row level security;

-- Example helper: assume JWT has tenant_id, user_id, role.
-- You can use: current_setting('request.jwt.claims', true)::jsonb

-- TODO: write a policy so:
-- - counselors see leads where they are owner_id OR in one of their teams
-- - admins can see all leads of their tenant


-- Example skeleton for SELECT (replace with your own logic):

create policy "leads_select_policy"
on public.leads
for select
using (
 -- true
  -- TODO: add real RLS logic here, refer to README instructions
( current_setting('request.jwt.claims',true)::jsonb->>'role')='admin' and tenant_id::text = (current_setting('request.jwt.claims',true)::jsonb->>)
OR
( current_setting('request.jwt.claims',true)::jsonb->>'role')='counselor' 
and owner_id::text = (current_setting('request.jwt.claims', true)::jsonb ->> 'user_id')
and tenant_id::text = (current_setting('request.jwt.claims',true)::jsonb->>)
OR
 (
    -- Counselors: leads assigned to any team they belong to
    (current_setting('request.jwt.claims', true)::jsonb ->> 'role') = 'counselor'
    and tenant_id::text = (current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id')
    and team_id is not null
    and exists (
      select 1
      from public.user_teams ut
      join public.teams t on t.id = ut.team_id
      where ut.user_id::text = (current_setting('request.jwt.claims', true)::jsonb ->> 'user_id')
        and t.id = public.leads.team_id
        and t.tenant_id = public.leads.tenant_id
    )
  )








  
);

-- TODO: add INSERT policy that:
-- - allows counselors/admins to insert leads for their tenant
-- - ensures tenant_id is correctly set/validated
create policy "leads_insert_policy"
on public.leads
for insert
with check (
  (
    (current_setting('request.jwt.claims', true)::jsonb ->> 'role') in ('admin','counselor')
  )
  and tenant_id::text = (current_setting('request.jwt.claims', true)::jsonb ->> 'tenant_id')
);