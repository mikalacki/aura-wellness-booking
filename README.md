AURA WELLNESS BOOKING
=====================

A full-stack wellness center web application and appointment booking platform built with React, TypeScript, Tailwind CSS, and Firebase — designed to run completely serverless with zero local backend setup.

Live Demo: https://aura-wellness-booking.web.app


FEATURES
--------

Client Experience:
- Modern Landing Page: Highlights core wellness benefits, operating hours, and featured treatments.
- Filterable Services Catalog: Browse massages, facials, spa rituals, and body treatments by category.
- Transparent Pricing Menu: Clear list of treatments, durations, and prices in EUR with direct booking links.
- Real-Time Appointment Booking: Pick a treatment, date, and available time slot. Already booked slots are automatically disabled by querying Cloud Firestore in real time.
- Email Notifications: Instant booking confirmation and status update emails sent via EmailJS.

Admin Dashboard:
- Protected Authentication: Secured /admin route powered by Firebase Authentication (Email/Password).
- Daily Schedule & Calendar View: Inspect every hourly slot (09:00-20:00) for any selected date — clearly distinguishing Available, Pending, Confirmed, and Cancelled appointments.
- Booking Management: Confirm, cancel, or delete bookings with automatic status email notifications to clients.
- Overview Sidebar: Quickly jump between dates from the chronological list of all bookings.


TECH STACK
----------

- Frontend: React, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React
- Database & Auth: Firebase Cloud Firestore & Firebase Authentication
- Notifications: EmailJS (@emailjs/browser)
- Hosting & CI/CD: Firebase Hosting + GitHub Actions (automated deploy on push to main)
- Linting: Oxlint


PROJECT STRUCTURE
-----------------

aura-wellness-booking/
├── .github/workflows/
│   └── firebase-hosting-merge.yml   (Automated CI/CD to Firebase Hosting)
├── src/
│   ├── components/
│   │   └── layout/                  (Navbar, Footer)
│   ├── context/
│   │   └── AuthContext.tsx          (Firebase Auth session provider)
│   ├── data/
│   │   └── mockServices.ts          (Service catalog & categories)
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── ServicesPage.tsx
│   │   ├── PricingPage.tsx
│   │   ├── BookingPage.tsx
│   │   └── admin/
│   │       ├── AdminLoginPage.tsx
│   │       └── AdminDashboardPage.tsx
│   ├── services/
│   │   ├── firebase.ts              (Firebase initialization)
│   │   ├── bookingsService.ts       (Firestore CRUD & slot logic)
│   │   └── emailService.ts          (EmailJS integration)
│   ├── types/
│   │   └── index.ts                 (TypeScript domain models)
│   ├── App.tsx
│   └── index.css
├── .env.example
├── firebase.json
└── vite.config.ts


LOCAL SETUP
-----------

1. Clone the repository:
   git clone https://github.com/mikalacki/aura-wellness-booking.git
   cd aura-wellness-booking

2. Install dependencies:
   npm install

3. Configure environment variables:
   Copy .env.example to .env and fill in your Firebase and EmailJS credentials:
   cp .env.example .env

   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id

   VITE_EMAILJS_SERVICE_ID=your_service_id
   VITE_EMAILJS_TEMPLATE_ID=your_template_id
   VITE_EMAILJS_PUBLIC_KEY=your_public_key

4. Firebase setup:
   - Create a project in Firebase Console: https://console.firebase.google.com/
   - Enable Authentication -> Email/Password and create an admin user.
   - Enable Cloud Firestore with a bookings collection (and configure security rules so unauthenticated users can create bookings and check availability, while only authenticated admins can manage or delete records).

5. Run locally:
   npm run dev


BUILD & DEPLOYMENT
------------------

To create a production build and deploy manually to Firebase Hosting:
   npm run build
   firebase deploy --only hosting

Automated deployments are configured via .github/workflows/firebase-hosting-merge.yml using GitHub Actions. On every push to main, the workflow builds the app with repository secrets and deploys it to the live Firebase Hosting channel.


AUTHOR
------

Milos Mikalacki - https://github.com/mikalacki
