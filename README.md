# DMA Myanmar - Certificate Verification System

A complete replica of the Department of Marine Administration, Myanmar's certificate verification website with an admin panel for managing seafarer data.

## Features

- **Public Verification Page**: Allows anyone to verify seafarer certificates by entering CDC No, Certificate No, and Passport No
- **Admin Panel**: Secure admin interface for managing seafarer records
- **Photo Upload**: Upload and store seafarer photos (stored as base64 data URLs)
- **Certificate Management**: Add, edit, and delete seafarer certificates
- **Supabase Backend**: All data is stored securely in Supabase

## Admin Access

- **Username**: admin
- **Password**: admin123
- **Admin URL**: `/admin`

## Test Data

A sample seafarer record has been added for testing:
- **CDC No**: 116849
- **Certificate No**: DKP116849
- **Passport No**: MJ226868

You can use these credentials on the verification page to see the system in action.

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── VerificationPage.jsx  # Public verification interface
│   │   ├── AdminLogin.jsx         # Admin login page
│   │   └── AdminDashboard.jsx     # Admin panel for managing seafarers
│   ├── supabaseClient.js          # Supabase configuration
│   ├── App.jsx                    # Main app with routing
│   ├── main.jsx                   # Entry point
│   └── index.css                  # Global styles
├── index.html                      # HTML template
├── package.json                    # Dependencies
├── vite.config.js                  # Vite configuration
└── netlify.toml                    # Netlify deployment config
```

## Database Schema

### Tables

1. **seafarers** - Stores basic seafarer information
   - cdc_no, certificate_no, passport_no
   - full_name, date_of_birth, photo_url
   - status (VALID, INVALID, EXPIRED)
   - function_level, rank_capacity, limitations

2. **certificates** - Stores individual certificates for each seafarer
   - seafarer_id (foreign key)
   - certificate_type, certificate_title
   - date_of_issue, date_of_expiry

3. **admin_users** - Stores admin credentials
   - username, password_hash

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Deployment to Netlify

### Option 1: Netlify CLI

1. Install Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```

2. Build the project:
   ```bash
   npm run build
   ```

3. Deploy:
   ```bash
   netlify deploy --prod --dir=dist
   ```

### Option 2: Netlify Web Interface

1. Build the project:
   ```bash
   npm run build
   ```

2. Go to [Netlify](https://app.netlify.com/)
3. Click "Add new site" > "Deploy manually"
4. Drag and drop the `dist` folder
5. Add environment variables in Site settings > Environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### Option 3: Connect Git Repository

1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [Netlify](https://app.netlify.com/)
3. Click "Add new site" > "Import an existing project"
4. Connect your repository
5. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

## Environment Variables

Make sure to set these environment variables in your `.env` file for local development and in Netlify for production:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Usage

### Public Verification

1. Visit the homepage
2. Enter CDC No, Certificate No, Passport No, and Email
3. Click "Verify now"
4. View the verification results

### Admin Panel

1. Go to `/admin`
2. Login with username: `admin`, password: `admin123`
3. Add, edit, or delete seafarer records
4. Upload photos for seafarers
5. Manage certificates for each seafarer

## Security

- Admin passwords are hashed using bcrypt
- Row Level Security (RLS) is enabled on all tables
- Public can only read seafarer data (for verification)
- Only service role can modify data (through admin panel)

## Technologies Used

- React 18
- Vite
- React Router
- Supabase (Database & Auth)
- Bootstrap 3 (CSS)
- bcryptjs (Password hashing)

## Notes

- Photos are stored as base64 data URLs in the database
- The design closely matches the original DMA Myanmar website
- All dates are formatted in DD-MMM-YYYY format
- Certificate verification is instant with no email sending
