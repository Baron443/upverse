drop policy if exists newsletter_public_signup on public.newsletter_subscribers;
create policy newsletter_public_signup on public.newsletter_subscribers for insert to anon,authenticated
with check (email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' and status='subscribed' and source in('website','profile','footer') and user_id is null);