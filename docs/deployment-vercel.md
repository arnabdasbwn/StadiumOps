# Vercel Deployment

1. Import the repository into Vercel.
2. Select Next.js framework detection.
3. Add environment variables:
   - `GROQ_API_KEY`
   - `NEXT_PUBLIC_DEMO_MODE=true`
4. Deploy.
5. Run smoke tests:
   - Public URL loads.
   - `/login` loads.
   - `/volunteer` loads.
   - `/organizer` loads.
   - `/staff` loads.
   - `/api/ai/recommendation` returns JSON.
   - Missing AI key shows fallback output instead of crashing.
