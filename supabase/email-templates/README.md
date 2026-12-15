# Supabase email templates

Pasted into Supabase → Authentication → Emails. The app signs in with a 6-digit code (no passwords), so both emails show `{{ .Token }}`.

| Template | Subject | Body |
|---|---|---|
| Magic Link | first line under "Magic Link subject" in `subjects.txt` | `code.html` |
| Confirm signup | first line under "Confirm signup subject" in `subjects.txt` | `confirm-signup.html` |

16 Dec 2026: both emails come in English, German, Spanish, Korean and Romanian. The app saves only her language code
(`user_metadata.lang`, set at email sign-up and kept in step with the app language after sign-in); the templates pick the
wording from it and fall back to English for anything else. Each language is its own block in the file, so edit the wording there.

Set up 8 Nov 2026: custom SMTP via Resend (`smtp.resend.com`, port 465, user `resend`, sender `login@undertheskin.life`, name Underskin, EU region; DNS records `resend._domainkey`, `send`, `rsend` in Namecheap). Email OTP length is 6 (Sign In / Providers → Email) to match the app; email rate limit 100 an hour.
