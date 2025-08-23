# Supabase Google OAuth Setup Guide

## Overview
This guide will help you configure Google OAuth authentication with Supabase for both development (`localhost:3000`) and production (`promptstudio.khal1dx.com`) environments.

## Prerequisites
- Supabase project created
- Google Cloud Console project set up
- Domain access for production environment

## Step 1: Configure Google Cloud Console

### 1.1 Create OAuth 2.0 Client
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** > **Credentials**
3. Click **Create Credentials** > **OAuth 2.0 Client IDs**
4. Select **Web application** as the application type

### 1.2 Configure Authorized URLs

**Authorized JavaScript origins:**
```
http://localhost:3000
https://promptstudio.khal1dx.com
https://www.promptstudio.khal1dx.com
```

**Authorized redirect URIs:**
```
http://localhost:3000/auth/callback
https://promptstudio.khal1dx.com/auth/callback
https://www.promptstudio.khal1dx.com/auth/callback
```

### 1.3 Get OAuth Credentials
After creation, copy the **Client ID** and **Client Secret** for the next step.

## Step 2: Configure Supabase Authentication

### 2.1 Access Supabase Dashboard
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to your project
3. Go to **Authentication** > **Providers**
4. Find **Google** in the provider list

### 2.2 Enable Google Provider
1. Toggle **Enable Google provider** to ON
2. Enter the **Client ID** from Google Cloud Console
3. Enter the **Client Secret** from Google Cloud Console
4. Click **Save**

### 2.3 Configure Site URL Settings
Navigate to **Authentication** > **URL Configuration**:

**Site URL (Development):**
```
http://localhost:3000
```

**Site URL (Production):**
```
https://promptstudio.khal1dx.com
```

**Redirect URLs:**
```
http://localhost:3000/auth/callback
https://promptstudio.khal1dx.com/auth/callback
https://www.promptstudio.khal1dx.com/auth/callback
```

## Step 3: Environment Configuration

### 3.1 Development Environment (`.env.local`)
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://ulgeaswavolrkzosbxpc.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Application URLs
NEXT_PUBLIC_URL=http://localhost:3000
NODE_ENV=development

# Auth Callback URLs
NEXT_PUBLIC_AUTH_CALLBACK_URL_DEV=http://localhost:3000/auth/callback
NEXT_PUBLIC_AUTH_CALLBACK_URL_PROD=https://promptstudio.khal1dx.com/auth/callback
```

### 3.2 Production Environment (`.env.production`)
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://ulgeaswavolrkzosbxpc.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Application URLs
NEXT_PUBLIC_URL=https://promptstudio.khal1dx.com
NEXT_PUBLIC_PRODUCTION_URL=https://promptstudio.khal1dx.com
NODE_ENV=production
```

## Step 4: Testing the Authentication Flow

### 4.1 Development Testing
1. Start your development server:
   ```bash
   npm run dev
   ```
2. Navigate to `http://localhost:3000/auth/login`
3. Click **Continue with Google**
4. Complete OAuth flow
5. Verify redirect to intended destination

### 4.2 Production Testing
1. Deploy your application to production
2. Navigate to `https://promptstudio.khal1dx.com/auth/login`
3. Test the same OAuth flow
4. Verify redirect behavior

## Step 5: Verify Redirect Functionality

### Test Scenarios:
1. **Direct login**: Visit `/auth/login` → Authenticate → Should redirect to `/studio`
2. **Protected route**: Visit `/dashboard` → Redirected to login → Authenticate → Should redirect to `/dashboard`
3. **Deep link**: Visit `/studio/conversation/123` → Login → Should redirect back to conversation

## Step 6: Troubleshooting

### Common Issues:

#### Redirect URL Mismatch
**Error**: `redirect_uri_mismatch`
**Solution**: Ensure all redirect URLs in Google Console exactly match your configured URLs

#### Invalid Site URL
**Error**: Authentication works but redirects to wrong page
**Solution**: Check Supabase Site URL configuration matches your domain

#### CORS Issues
**Error**: CORS policy errors during authentication
**Solution**: Verify authorized origins in Google Console include your domains

#### Development vs Production Environment
**Issue**: Authentication works in one environment but not the other
**Solution**: 
- Check environment variables are correctly set
- Verify Google Console includes URLs for both environments
- Ensure Supabase redirect URLs include both environments

### Debug Checklist:
- [ ] Google Client ID and Secret are correct in Supabase
- [ ] All redirect URLs are properly configured in Google Console
- [ ] Site URL matches your domain in Supabase settings  
- [ ] Environment variables are properly set for each environment
- [ ] JavaScript origins include both localhost and production domains

## Step 7: Advanced Configuration

### Custom Domain Setup
If using a custom domain, ensure:
1. DNS is properly configured
2. SSL certificate is valid
3. All redirect URLs use HTTPS in production

### Multiple Environment Support
The current setup supports:
- **Development**: `http://localhost:3000`
- **Production**: `https://promptstudio.khal1dx.com`
- **Staging** (optional): Add staging URLs to both Google Console and Supabase

### Security Considerations
1. Never commit `.env` files with real credentials
2. Use different OAuth clients for development vs production if needed
3. Regularly rotate OAuth secrets
4. Monitor authentication logs in Supabase dashboard

## Support
If you encounter issues:
1. Check Supabase authentication logs
2. Verify Google Cloud Console configuration  
3. Test in browser developer tools network tab
4. Check application console for error messages