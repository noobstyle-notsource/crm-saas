# CRM SaaS Deployment Guide

## 🚀 Quick Deploy Options

### 1. Vercel (Recommended)
- **Frontend**: Automatic deployment from GitHub
- **Backend**: Serverless functions
- **Database**: PostgreSQL (Vercel Postgres) or your existing DB
- **Free tier available**

**Steps:**
1. Push to GitHub
2. Connect [Vercel](https://vercel.com) to your GitHub repo
3. Import project and configure environment variables
4. Deploy automatically

### 2. Railway
- **Full-stack deployment** with Docker
- **Built-in PostgreSQL**
- **Free tier available**
- **Easy environment management**

**Steps:**
1. Install Railway CLI: `npm install -g @railway/cli`
2. Login: `railway login`
3. Initialize: `railway init`
4. Deploy: `railway up`

### 3. Render
- **Free tier available**
- **PostgreSQL included**
- **Auto-deploy from GitHub**
- **Good for Node.js apps**

**Steps:**
1. Create account at [render.com](https://render.com)
2. Connect GitHub repository
3. Configure environment variables
4. Deploy

### 4. Netlify + External Backend
- **Frontend**: Netlify (free)
- **Backend**: Railway/Render/Heroku
- **Database**: Supabase/PlanetScale

## 📋 Environment Variables Needed

### Backend (.env)
```
DATABASE_URL="postgresql://..."
JWT_SECRET="your-super-secret-jwt-key"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
FRONTEND_URL="https://your-domain.vercel.app"
RESEND_API_KEY="your-resend-api-key"
REDIS_URL="redis://..." (if using Redis)
```

### Frontend
```
VITE_API_URL="https://your-backend-url.vercel.app"
```

## 🔧 Pre-deployment Checklist

- [ ] Git repository initialized and pushed
- [ ] Environment variables configured
- [ ] Database migrated (`prisma migrate deploy`)
- [ ] Frontend builds successfully (`npm run build`)
- [ ] Backend starts without errors

## 🌍 Custom Domain Setup

After deployment:
1. Buy domain (Namecheap, GoDaddy, etc.)
2. Add DNS records:
   - A record: @ -> frontend IP
   - CNAME: api -> backend URL
3. Update environment variables with custom domain

## 💡 Pro Tips

1. **Use GitHub Actions** for automated testing
2. **Set up monitoring** (Sentry, LogRocket)
3. **Configure SSL** (usually automatic)
4. **Set up backups** for database
5. **Monitor usage** on free tiers
