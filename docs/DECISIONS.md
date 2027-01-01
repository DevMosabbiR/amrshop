# Decisions

- Vite, React and TypeScript for a fast single page shop that deploys
  anywhere static, with Vercel as the natural home.
- Canvas rendering for the product mockup in v1. It gives a real drag to
  rotate 360 preview with light and shade today, and real 3D models can
  replace the drawing later behind the same interface.
- localStorage for cart, designs and orders in v1, clearly labelled demo
  storage. The Supabase backend is the next step, not a hidden fake.
- Free Google Fonts only in the editor library, so every font a customer
  picks is legal to print with.
- Customer and admin code strictly separated. The only shared code is
  order status names, types and small utilities in `src/lib/shared`.
- One folder per product, each with config, print area, mockup and notes.
