# Vercel Deployment Guide for Prompt Studio

## Supabase Configuration Steps

### 1. Update Supabase Authentication Settings

1. Go to your Supabase project dashboard: https://app.supabase.com/project/[YOUR_PROJECT_ID]
2. Navigate to **Authentication** → **URL Configuration**
3. Update the following URLs:

**Site URL:**
```
https://www.promptstudio.khal1dx.com
```

**Redirect URLs (add these):**
```
https://www.promptstudio.khal1dx.com/auth/callback
https://www.promptstudio.khal1dx.com/auth/reset-password
```

**IMPORTANT:** Remove any localhost URLs from the redirect list.

### 2. Vercel Environment Variables

Add these environment variables in your Vercel project settings:

**Public Variables:**
```
NEXT_PUBLIC_SUPABASE_URL=https://[YOUR_PROJECT_ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR_ANON_KEY]
NEXT_PUBLIC_URL=https://www.promptstudio.khal1dx.com
```

**Server Variables:**
```
SUPABASE_SERVICE_ROLE_KEY=[YOUR_SERVICE_ROLE_KEY]
NEXTAUTH_URL=https://www.promptstudio.khal1dx.com
NEXTAUTH_SECRET=[GENERATE_RANDOM_SECRET]
NODE_ENV=production
```

**API Keys (if using):**
```
GITHUB_TOKEN=[YOUR_GITHUB_TOKEN]
GITHUB_MODELS_ENDPOINT=https://models.inference.ai.azure.com
GITHUB_MODEL_NAME=gpt-4o
```

### 3. Google OAuth Configuration

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** → **Credentials**
3. Edit your OAuth 2.0 Client IDs
4. Add to **Authorized redirect URIs**:
```
https://[YOUR_PROJECT_ID].supabase.co/auth/v1/callback
```

### 4. Deploy Steps

1. **Commit changes to git:**
```bash
git add .
git commit -m "Fix production authentication configuration"
git push
```

2. **Redeploy on Vercel:**
   - Go to your Vercel dashboard
   - Trigger a new deployment
   - Or push to your connected git repository

### 5. Testing

After deployment:
1. Visit https://www.promptstudio.khal1dx.com
2. Try signing in with Google
3. Verify redirect works correctly
4. Check that conversations and chat functionality work

### Troubleshooting

**If you still get localhost redirects:**
1. Clear browser cache and cookies
2. Check all environment variables are set correctly
3. Ensure Supabase redirect URLs are updated
4. Verify Google OAuth settings

**If internal server error persists:**
1. Check Vercel function logs
2. Verify database permissions
3. Ensure all environment variables are present

**Current Configuration Status:**
- ✅ Fixed hardcoded localhost references in auth hooks
- ✅ Created vercel.json with production variables
- ✅ Updated redirect URL handling
- ⏳ Pending: Supabase URL configuration update
- ⏳ Pending: Vercel environment variables setup