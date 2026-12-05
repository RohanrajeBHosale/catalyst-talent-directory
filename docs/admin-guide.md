# Admin guide

For ChiEAC staff who review and manage profiles.

## Getting access

An existing admin (or whoever manages the Supabase project) adds you:

1. Sign in once at `/login` with your work email so your account exists.
2. They run this in Supabase **SQL Editor**:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@chieac.org';
   ```
3. Refresh the site. An **Admin** link appears in the header.

## The review queue

Open **Admin**. The dashboard opens on **Needs review** whenever there are new or edited profiles.

| Action | When to use it | Result |
| --- | --- | --- |
| **Approve** | Profile is accurate and professional | Goes live in the directory |
| **Request changes** | Something needs fixing (missing résumé, broken link, typo in headline) | You type a note; the member sees "Changes requested" and resubmits |
| **Hide** | Member is inactive, placed, or asked to be removed | Disappears from the directory; data is kept |
| **Feature / Unfeature** | Highlight standout or urgently available candidates | Shown first, with a ★ badge |
| **Edit** | Fix small mistakes yourself | Saves without changing status |
| **Delete** | Only for spam or at the member's request | Permanent. Prefer **Hide**. |

### Review checklist

- Headline and bio are professional and free of typos.
- Links open (LinkedIn, GitHub, portfolio, résumé).
- Résumé is a current PDF.
- Headshot is appropriate, or left blank (initials are shown instead).
- Work authorization is only filled in if the member chose to share it.

**Edits go back to review.** When a member edits a published profile, it returns to **Needs review** until you approve it again. This keeps everything public vetted.

## Exporting data

**Export CSV** downloads the profiles in the current tab (or everyone on **All**). The file opens in Excel or Google Sheets. It includes contact emails, so store and share it carefully.

## Common tasks

- **A member can't sign in.** Ask them to check spam for the sign-in email. Links expire after one use; they can request a new one.
- **Remove an admin:** `delete from public.admins where user_id = (select id from auth.users where email = '…');`
- **Change sign-in email wording:** Supabase → Authentication → Emails → Magic Link template.
