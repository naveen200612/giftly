# Giftly — Gift Shop

A full-stack starter e-commerce app with a pastel React storefront, Express API, MongoDB products/orders, COD checkout, and optional Razorpay online payments.

## Requirements
- Node.js 18+
- MongoDB running locally or a MongoDB Atlas connection string
- Razorpay account only if you want to test online payments

## 1. Install
```bash
npm install
npm run install:all
```

## 2. Configure the backend
Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`.
For local MongoDB, the default URI works if MongoDB is running on your computer.

## 3. Add sample products
```bash
npm run seed
```

## 4. Start the app
```bash
npm run dev
```
Open http://localhost:5173

## Online payments (Razorpay test mode)
1. Create a Razorpay account and get test API keys.
2. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to `server/.env`.
3. Add the same `VITE_RAZORPAY_KEY_ID` to `client/.env`.
4. Restart both servers. Use Razorpay's test payment details from its official test documentation.

If Razorpay keys are missing, COD still works and the online-payment button explains that setup is required.

## Important
- This is a starter project, not a production-hardened store.
- Before launch, add authentication/admin product management, rate limiting, input validation, HTTPS, shipping/tax rules, privacy/terms pages, and proper order notifications.
- Never put the Razorpay secret key in the frontend.
- Razorpay payment verification is performed on the server.
