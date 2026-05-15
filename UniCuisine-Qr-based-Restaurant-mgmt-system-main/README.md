# UniCuisine

UniCuisine is a modern restaurant management application built with React, Vite, and Supabase. It includes features for point of sale, QR code scanning for menus, PDF receipt generation, and an interactive admin dashboard.

## Tech Stack

- **Frontend:** React 18, Vite
- **Styling:** Tailwind CSS, PostCSS
- **Backend/Database:** Supabase
- **Icons:** Lucide React
- **Utilities:** HTML5-QRCode, jsPDF (for reporting and receipts)

## Getting Started

### Prerequisites

- Node.js (v16 or higher recommended)
- npm or yarn
- Supabase account (for database operations)

### Installation

1. Clone the repository and navigate to the project directory:
   ```bash
   cd UniCuisine
   ```

2. Install the necessary Node.js dependencies:
   ```bash
   npm install
   ```

3. Set up your environment variables by editing the `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

### Running the Application

Start the Vite development server:

```bash
npm run dev
```
The application will usually be available at `http://localhost:5173`.

### Build for Production

To create a production-ready build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Project Structure

- `src/` - Core React application (Components, Pages, Hooks)
- `server/` - Backend Node.js service files
- `public/` - Static assets
- `package.json` - Node.js dependencies and project scripts
