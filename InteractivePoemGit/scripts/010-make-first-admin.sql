-- Run this script AFTER you have signed up and confirmed your email
-- Replace 'YOUR_EMAIL_HERE' with the email you used to sign up

-- First, let's see all users in the auth system
SELECT id, email, created_at FROM auth.users ORDER BY created_at DESC LIMIT 10;

-- Then insert the user as admin (uncomment and replace email after running the above)
-- INSERT INTO admin_users (user_id, email)
-- SELECT id, email FROM auth.users WHERE email = 'YOUR_EMAIL_HERE'
-- ON CONFLICT (user_id) DO NOTHING;
