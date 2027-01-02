# Dietitian Prachi Website — Setup Guide

## Step 1: Install Node.js

Download and install Node.js (LTS) from https://nodejs.org/
After installing, restart your terminal.

Verify it worked:
```
node --version
npm --version
```

## Step 2: Install dependencies

Open a terminal in this folder (Prachi_Website) and run:

```
npm install
```

## Step 3: Configure environment variables

Copy `.env.example` to a new file called `.env.local`:

```
copy .env.example .env.local
```

Edit `.env.local` and fill in:

### Email (Gmail recommended)
1. Use your Gmail address for `SMTP_USER`
2. For `SMTP_PASS`, you need a Gmail **App Password** (not your regular password):
   - Go to Google Account > Security > 2-Step Verification (enable it first)
   - Then go to Security > App passwords
   - Create a new app password and copy it into `SMTP_PASS`
3. Set `ADMIN_EMAIL` to the email where you want to receive booking notifications

### Stripe (payments)
1. Create an account at https://stripe.com
2. Go to Developers > API Keys
3. Copy your **test** secret key into `STRIPE_SECRET_KEY`. Use live keys only in Vercel, never on your own computer
4. For the webhook secret, see Step 6 below

### Admin password
Set `ADMIN_PASSWORD` to something secure. You use this to access `/admin`, which stays locked until it is set.

### Booking storage (Upstash Redis)
1. Create a database at https://upstash.com
2. Copy its REST URL and token into `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`
3. Use a separate database for testing, so test bookings never mix with real ones

### Reminder emails
Set `CRON_SECRET` to a long random string, here and in Vercel. Vercel runs `/api/reminders` every
morning and sends this secret with the request. **Without it, no reminder emails are sent.**

### Site URL
Set `NEXT_PUBLIC_SITE_URL=http://localhost:3000` for local development.
Change to your real domain when you deploy.

## Step 4: Run the development server

```
npm run dev
```

Open http://localhost:3000 in your browser.

## Step 5: Test the booking flow

1. Go to http://localhost:3000/book
2. Select a service, pick a date/time, fill in details
3. For the free discovery call: click "Confirm Booking" — you will be redirected to the success page
4. For paid services: you will be taken to Stripe Checkout (test mode)

**Note:** Emails will only send once you have configured your SMTP settings in `.env.local`.

## Step 6: Set up Stripe webhooks (for paid bookings)

When a client pays via Stripe, a webhook is needed to update the booking and notify you.

**For local testing**, use the Stripe CLI:
1. Install Stripe CLI: https://stripe.com/docs/stripe-cli
2. Run: `stripe listen --forward-to localhost:3000/api/stripe/webhook`
3. Copy the webhook signing secret printed to your terminal into `STRIPE_WEBHOOK_SECRET`

**For production**, add the webhook in your Stripe dashboard:
- URL: `https://yourdomain.com/api/stripe/webhook`
- Events: `checkout.session.completed` and `checkout.session.expired`

## Step 7: Admin dashboard

Go to http://localhost:3000/admin

Enter your `ADMIN_PASSWORD` to access it. You can see all bookings and filter them by status.
Bookings confirm automatically, so there is nothing to approve.

**"Paid, slot taken"** means a payment arrived after the slot had gone to someone else. This should be
rare. You will get an email about it; contact the client to agree a new time or arrange a refund.

## Step 7b: Connect Google Calendar (live availability)

This step makes the booking page check your real Google Calendar before showing time slots.
Any personal appointment, meeting, or event you add to your calendar will automatically
hide that time slot from clients. It also adds each booking to your calendar with a Google Meet link.

### One-time setup

**1. Create a Google Cloud project**
- Go to https://console.cloud.google.com
- Create a new project (e.g. "NourishWise")
- In the left menu go to "APIs and Services" > "Library"
- Search for "Google Calendar API" and click Enable

**2. Create OAuth credentials**
- Go to "APIs and Services" > "OAuth consent screen" and set it up. Publish the app (or choose
  "Internal" on Google Workspace): while it is in "Testing", the connection stops working after 7 days
- Go to "Credentials" > "Create Credentials" > "OAuth client ID" > "Web application"
- Add `http://localhost:3000/api/auth/callback` as an authorised redirect URI
- Copy the client ID and secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local`

**3. Get a refresh token**
- Run `npm run dev` and open http://localhost:3000/api/auth/google
- Sign in with the Google account whose calendar you want to use
- Copy the token shown into `GOOGLE_REFRESH_TOKEN` in `.env.local`
- These setup pages only work on your own computer, not on the live site

**4. Add the values to Vercel**

Add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` and `GOOGLE_CALENDAR_ID`
under Settings > Environment Variables.

If Google cannot be reached, clients can still book. Times already booked on the site stay blocked,
but your personal calendar events are not checked until the connection is restored.

---

## Step 8: Deploy to production

The easiest way to deploy is with Vercel (free tier available):

1. Push this folder to a GitHub repository
2. Go to https://vercel.com and import the repository
3. Add all your `.env.local` variables as environment variables in Vercel
4. Update `NEXT_PUBLIC_SITE_URL` to your live domain
5. Set up the Stripe webhook with your live domain URL

---

## File structure summary

```
src/
  app/
    page.tsx              — Home page (all sections)
    book/page.tsx         — Multi-step booking flow
    book/success/         — Post-booking confirmation
    blog/                 — Blog listing and individual posts
    admin/                — Bookings, website text editor and blog editor
    api/
      availability/       — List open time slots
      bookings/           — Create bookings, and release unpaid ones
      contact/            — Contact form
      reminders/          — Daily reminder emails
      stripe/checkout/    — Create Stripe Checkout session
      stripe/webhook/     — Handle Stripe payment confirmation
  components/             — All UI components
  data/content.ts         — Original website text and blog post (used until edited in /admin)
  lib/
    schedule.ts           — Opening hours, slots and appointment lengths (edit here)
    availability.ts       — Works out which slots are open
    content.ts            — Reads and saves the website text and blog posts
    contentSchema.ts      — Which text can be edited in /admin, and its limits
    article.ts            — Cleans up and formats blog articles
    publish.ts            — Updates the public pages after an edit
    bookings.ts           — Booking storage (Upstash Redis) and slot holds
    confirmBooking.ts     — Confirms a booking: calendar event and emails
    email.ts              — Email sending
    stripe.ts             — Stripe client
tests/                      — Unit tests (npm test)
```

## Google Analytics

Visits to www.dietitianprachi.co.uk are counted in Google Analytics, but only for visitors who accept cookies. Previews, local development and `/admin` are not counted. The measurement ID and the address of the live website are in `src/lib/analytics.ts`.

Addresses with private details, such as `/book?service=...`, are shortened before Google's script starts. Link to them with `<a>` rather than `<Link>`, so that the page loads in full.

## Tests

Run `npm test` before pushing. It takes a few seconds and covers booking, payments, reminders, emails, the admin login and the content editor. Use `npm run test:watch` to rerun tests while you work.

The tests use an in-memory database, a pretend mail server and fake keys, and they cannot use the network. They never read `.env.local`, so they are safe to run at any time.

## Customising content

- **Website text, prices, FAQs, testimonials, contact details**: sign in at `/admin` and choose "Website text"
- **Blog posts**: sign in at `/admin` and choose "Blog"
- **Terms and privacy pages**: edit `src/app/terms/page.tsx` and `src/app/privacy/page.tsx`. The terms shown before booking are in `src/app/book/BookingForm.tsx`
- **Colours**: edit `tailwind.config.ts`
- **Email templates**: edit `src/lib/email.ts`
- **Available time slots and closing time**: edit `src/lib/schedule.ts`
- **How far ahead clients can book**: edit `BOOKABLE_WEEKDAYS` in the same file

### How edits reach the website

Edits are saved in Upstash Redis. The public pages are static files, so visitors never wait for the database. Saving in `/admin` rebuilds them in the background within a few seconds.

- Once a section has been edited in `/admin`, changing its text in `src/data/content.ts` has no effect, because the saved version is used. "Restore original text" goes back to the file.
- To make a new piece of text editable, add it to `src/data/content.ts` and to `src/lib/contentSchema.ts`.
- Every deployment that uses the same Redis database shares the same text, bookings and blog posts. Use a separate database for previews and local development.
- If Redis variables are set but the database cannot be reached, `npm run build` stops with an error, so an old version of the text is never published.
