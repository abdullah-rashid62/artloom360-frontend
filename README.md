# ArtLoom360 Frontend

The artist-facing web app for **ArtLoom360**, a platform where artists manage their artworks, design **3D virtual exhibitions**, publish a portfolio website and take orders.

> **Status:** final-year project (BS Computer Science). Not deployed.
> **Backend:** [artloom360-backend](https://github.com/abdullah-rashid62/artloom360-backend) (FastAPI + MySQL). The app needs it running for login and data.

![Login](docs/screenshots/login.jpg)

## Features

- **3D exhibition editor**: pick artworks from your collection, place them on the walls of a 3D gallery, and fine-tune position, rotation and scale in an inspector panel. Layouts save to the backend.
- **Walk-through viewer**: a first-person controller with room bounds and collision, so visitors walk the gallery like a real space. Each exhibition gets a public viewer link (`/experiences/:id/public`).
- **Artworks**: create and edit artworks; images upload straight to Cloudinary using signed uploads from the backend, so no Cloudinary secret lives in the browser.
- **Orders**: visitors order artworks from inside the public exhibition viewer; artists filter and update order status in an orders dashboard.
- **Portfolio website builder**: a form-based builder with live preview, published at `/w/:domain`.
- **Dashboard**: audience engagement and sales overview.
- **Auth**: login and sign-up; dashboard routes are protected, and the API client attaches the user's token to every request.

## Stack

React 18 · Vite · React Three Fiber / drei / three.js · HeroUI · Tailwind CSS · React Router · Axios · Recharts · Cloudinary

## Run it locally

Requires Node.js 18+ and the backend running.

```bash
npm install
cp .env.example .env    # set VITE_API_BASE_URL to your backend URL
npm run dev
```

## Project layout

```
src/
  api/             axios client (token interceptor), Cloudinary upload helper
  components/      pages and 3D pieces (GalleryExperience, FirstPersonController,
                   PlacedArtwork, PlacementInspector, ExhibitionEditorPage, ...)
  layouts/         dashboard shell with the sidebar
  pages/           login, sign-up, public exhibition viewer, public website page
  services/api.ts  backend base URL
public/            3D gallery models (.glb) and HDR lighting maps
```

## Known limitations

- The dashboard's top-artwork cards still use sample data.
- The main JavaScript bundle is large because three.js loads up front; code-splitting the 3D views is on the list.
- More screenshots to come.
