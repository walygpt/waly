# WALY (والي) - On-Demand Home Services Platform

A production-grade bilingual PWA platform connecting customers with verified service providers for home services like plumbing, electrical work, carpentry, and more.

## Features

### For Customers
- Natural language problem description
- AI-powered service analysis using Google Gemini
- Transparent pricing before booking
- Secure escrow payments (Stripe & Paymob)
- Real-time job tracking
- Rate and review providers
- Bilingual support (Arabic/English)

### For Service Providers
- Browse available jobs
- Accept requests with one click
- Real-time earnings tracking
- Update job status (on the way, arrived, in progress, completed)
- View customer contact information
- Track total and pending earnings

### For Admins
- Platform statistics dashboard
- User management and provider verification
- View all service requests
- Monitor platform revenue and commissions (25%)
- Dispute resolution

## Design Features

- **Dual Theme Support**: YouTube Android-inspired dark mode and clean light mode
- **Bilingual**: Full Arabic (default) and English support with RTL/LTR layouts
- **Professional Logo**: Custom WALY branding throughout the app
- **Modern UI**: Minimalist design with comfortable spacing and smooth transitions
- **Mobile-First**: Responsive PWA optimized for all devices

## Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS v4
- **Backend**: Firebase (Auth, Firestore)
- **AI**: Google Gemini API for problem analysis
- **Payments**: Stripe (global), Paymob (Egypt)
- **UI Components**: shadcn/ui with dual theme support
- **Deployment**: Vercel

## Environment Variables

Create a `.env.local` file with the following variables:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=

# AI Configuration
GEMINI_API_KEY=

# Payment Configuration (Stripe)
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

# Payment Configuration (Paymob - Egypt)
PAYMOB_API_KEY=
PAYMOB_SECRET_KEY=
PAYMOB_PUBLIC_KEY=
PAYMOB_INTEGRATION_ID=
```

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables (see above)

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
app/
├── api/                    # API routes
│   ├── analyze-request/   # Gemini AI integration
│   ├── create-payment-intent/
│   ├── capture-payment/
│   └── create-paymob-payment/
├── customer/              # Customer pages
├── provider/              # Provider pages
├── admin/                 # Admin pages
└── auth/                  # Authentication pages

components/
├── auth/                  # Auth components
├── customer/              # Customer components
├── provider/              # Provider components
├── admin/                 # Admin components
├── theme-toggle.tsx       # Theme switcher
├── language-toggle.tsx    # Language switcher
└── ui/                    # shadcn/ui components

lib/
├── firebase.ts           # Firebase initialization
├── auth-context.tsx      # Auth provider
├── theme-context.tsx     # Theme provider (light/dark)
├── language-context.tsx  # Language provider (ar/en)
├── types.ts              # TypeScript types
├── pricing.ts            # Pricing logic
├── gemini.ts             # AI analysis
├── stripe.ts             # Stripe integration
└── paymob.ts             # Paymob integration
```

## UI/UX Design Principles

### Theme System
- **Dark Mode**: Inspired by YouTube Android - comfortable dark gray backgrounds, soft white text, gentle on the eyes
- **Light Mode**: Clean white background with subtle shadows, professional and trustworthy
- **System Preference**: Respects user's system theme by default
- **Manual Toggle**: Easy theme switching with smooth transitions

### Language Support
- **Arabic (Default)**: Modern Standard Arabic (فصحى), professional and clear
- **English**: Full translation support for global users
- **RTL/LTR**: Proper text direction and layout for each language
- **Easy Switching**: One-click language toggle with preference persistence

### Color Strategy
- Single accent color for consistency
- Neutral color palette (grays, blacks, whites)
- No flashy or aggressive colors
- Comfortable for extended use

## Payment Flow

1. **Customer requests service** → AI analyzes → Transparent pricing shown
2. **Customer confirms** → Payment held in escrow (Stripe/Paymob)
3. **Provider accepts** → Job begins
4. **Provider updates status** → Real-time tracking
5. **Job completed** → Funds released to provider (75%), platform fee (25%)

## Key Features

### AI-Powered Analysis
- Natural language understanding
- Automatic service type classification
- Difficulty assessment (easy/medium/hard)
- Time estimation
- Transparent reasoning

### Pricing System
- Base prices per service type
- Difficulty multipliers
- Time-based adjustments
- 25% platform commission
- All prices shown upfront

### Security
- Firebase Authentication
- Role-based access control
- Server-side payment processing
- Escrow payment protection
- Environment variable security

## User Roles

1. **Customer**: Request services, pay, rate providers
2. **Provider**: Accept jobs, earn money, manage bookings
3. **Admin**: Manage platform, verify providers, monitor revenue

## Deployment

Deploy to Vercel:

```bash
vercel deploy
```

Make sure to set all environment variables in Vercel project settings.

## License

Proprietary - All rights reserved
