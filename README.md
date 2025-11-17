# ESL Games Platform

An interactive platform for ESL teachers to create and share engaging learning activities with students.

## Features

### ✅ Currently Implemented

- **Multiple Choice Activities** - Easy-to-create quiz builder with instant feedback
- **Admin Panel** - Secure teacher dashboard for content management
- **Activity Management** - Create, edit, publish/unpublish activities
- **Student Portal** - Public-facing activity browser and player
- **Authentication** - NextAuth.js for secure admin access
- **Responsive Design** - Works on desktop, tablet, and mobile

### 🚧 Coming Soon

- Fill in the Blanks activities
- Matching games (drag & drop)
- Flashcards
- Listening activities (with audio)
- Speaking activities (with recording)
- Media library management
- Categories and tags
- Analytics dashboard

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js v5
- **Deployment**: Vercel (recommended)

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or Vercel Postgres)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd jonesEduSite
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy `.env.local` and update with your values:
   ```bash
   cp .env.local .env
   ```

   Required environment variables:
   ```env
   # Database - Use Vercel Postgres or local PostgreSQL
   DATABASE_URL="postgresql://user:password@localhost:5432/esl_games"

   # NextAuth - Generate with: openssl rand -base64 32
   NEXTAUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma Client
   npx prisma generate

   # Run migrations (creates tables)
   npx prisma db push

   # (Optional) Seed with demo data
   npx prisma db seed
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## Database Setup

### Using Vercel Postgres (Recommended for deployment)

1. Create a Vercel Postgres database in your Vercel dashboard
2. Copy the `DATABASE_URL` from Vercel
3. Add it to your `.env.local` file
4. Run `npx prisma db push` to create tables

### Using Local PostgreSQL

1. Install PostgreSQL on your machine
2. Create a database: `createdb esl_games`
3. Update `DATABASE_URL` in `.env.local`
4. Run `npx prisma db push`

## Creating Your First Admin User

Since we don't have user registration yet, create an admin user directly in the database:

```bash
# Open Prisma Studio
npx prisma studio

# Then create a user with:
# - email: admin@example.com
# - name: Admin
# - role: ADMIN
```

Or use SQL directly:
```sql
INSERT INTO users (id, email, name, role)
VALUES ('admin123', 'admin@example.com', 'Admin', 'ADMIN');
```

**Note**: Password authentication is not fully implemented yet. You'll need to add proper password hashing (bcrypt) for production.

## Deployment to Vercel

1. **Push your code to GitHub**

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository

3. **Add Environment Variables**
   In Vercel dashboard, add:
   - `DATABASE_URL` (from Vercel Postgres)
   - `NEXTAUTH_SECRET` (generate a secure random string)
   - `NEXTAUTH_URL` (your production URL)

4. **Deploy!**
   Vercel will automatically deploy on every push to main

## Project Structure

```
src/
├── app/
│   ├── admin/              # Admin panel pages
│   │   ├── activities/     # Activity management
│   │   ├── login/          # Admin login
│   │   └── page.tsx        # Dashboard
│   ├── activities/         # Public activity pages
│   ├── api/                # API routes
│   └── page.tsx            # Homepage
├── components/
│   └── activities/         # Activity player components
├── lib/
│   ├── auth.ts             # NextAuth configuration
│   ├── prisma.ts           # Prisma client
│   └── utils.ts            # Utility functions
└── types/                  # TypeScript type definitions

prisma/
└── schema.prisma           # Database schema
```

## Development Workflow

### Creating Activities

1. Login to `/admin`
2. Click "Create Activity"
3. Fill in the activity details
4. Add questions and answers
5. Save as draft or publish immediately

### Managing Activities

- View all activities at `/admin/activities`
- Edit, publish, or delete activities
- View activity statistics

### Testing Activities

- Published activities appear at `/activities`
- Click any activity to play it
- Students don't need accounts to play

## Vercel Hobby Plan Limitations

The Vercel Hobby plan is sufficient for development and small-scale use:

- **Postgres**: 256 MB storage, 60 hours compute/month
- **Bandwidth**: 100 GB/month
- **Builds**: Unlimited

For production with many students, consider upgrading to Pro ($20/month).

## Contributing

This is a personal project, but suggestions are welcome! Open an issue to discuss changes.

## License

MIT License - feel free to use this for your own teaching needs!

## Support

For questions or issues, open a GitHub issue or contact the maintainer.

---

Built with ❤️ for ESL teachers and students
