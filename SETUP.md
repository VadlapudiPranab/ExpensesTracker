# ExpenseTracker - Setup Guide

Welcome to ExpenseTracker, a beautiful and intuitive expense tracking application built with Next.js and Supabase!

## Features

✨ **Smart Tracking** - Add expenses in seconds with categorization
📊 **Visual Analytics** - See spending patterns with interactive charts
💰 **Category Management** - Organize expenses into custom categories
📈 **Monthly Reports** - Track trends and understand your spending habits
🔒 **Secure & Private** - All data is encrypted and only accessible to you

## Getting Started

### 1. Deploy to Vercel

Click the Vercel deployment button or manually deploy:
- Push your code to GitHub
- Connect your repository to Vercel
- Deploy

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In your Vercel project settings, add these environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anonymous key
   - `SUPABASE_SERVICE_ROLE_KEY` - Your service role key (for server-side operations)

3. In your Supabase project, run the migration script:
   - Go to SQL Editor
   - Copy and paste the contents of `/scripts/001_create_expenses_schema.sql`
   - Execute the script

### 3. Enable Email Verification (Optional but Recommended)

1. In Supabase, go to Authentication > Providers > Email
2. Enable "Confirm email" to require email verification on signup
3. Configure the email templates as needed

## Usage

### Creating an Account
- Visit the landing page and click "Get Started"
- Sign up with your email and password
- Verify your email if required
- You'll be redirected to the dashboard

### Adding Expenses
- Click "Add Expense" button
- Fill in the amount, category, and optional description
- Select the date
- Click "Add Expense" to save

### Viewing Analytics
- Dashboard shows:
  - This Month total spending
  - This Week spending
  - All-time total
  - Category breakdown pie chart
  - 6-month spending trend

### Managing Expenses
- View recent expenses in the list
- Click the trash icon to delete an expense
- Filters and search coming soon!

## Database Schema

### Categories Table
```sql
- id (UUID, PK)
- user_id (UUID, FK to auth.users)
- name (TEXT, unique per user)
- color (TEXT, hex color code)
- icon (TEXT, emoji)
- created_at (TIMESTAMP)
```

### Expenses Table
```sql
- id (UUID, PK)
- user_id (UUID, FK to auth.users)
- category_id (UUID, FK to categories)
- amount (NUMERIC, 12,2 precision)
- description (TEXT, optional)
- date (DATE)
- created_at (TIMESTAMP)
```

## Architecture

- **Frontend**: Next.js 16 with React
- **Authentication**: Supabase Auth (email/password)
- **Database**: PostgreSQL via Supabase
- **Charts**: Recharts
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui

## Security

- Row Level Security (RLS) policies enforce user-level data isolation
- All queries respect user_id constraints
- Passwords are hashed by Supabase Auth
- API routes validate authentication before allowing operations

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Troubleshooting

### Database errors
- Ensure the migration script has been run in Supabase
- Check that RLS is enabled on both tables
- Verify environment variables are set correctly

### Authentication issues
- Clear browser cookies and cache
- Check that Supabase URLs and keys are correct
- Ensure email verification is configured if required

### Chart not showing data
- Make sure you've added at least one expense
- Check browser console for errors
- Verify database records exist for your user

## Future Enhancements

🔄 Recurring expenses
💳 Budget alerts
📤 CSV export
🔍 Advanced filtering
📱 Mobile app
💱 Multi-currency support

## Support

For issues or questions, please open an issue on GitHub or contact support.

Happy tracking! 💰
