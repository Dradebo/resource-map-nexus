# Resource Map Nexus

A comprehensive resource directory for entrepreneurs, investors, and community resource hubs. This platform helps connect entrepreneurs with the resources they need to grow their businesses.

## Features

### Authentication & User Management
- 🔐 Secure authentication with Supabase
- 👥 User role management (Admin, Hub Admin, User)
- 🔑 Password reset functionality
- 👤 Profile management
- 🔒 Protected routes and middleware

### Resource Management
- 📍 Resource management with location-based search
- 🗺️ Interactive map view with Leaflet
- 🔍 Advanced search and filtering capabilities
- 📝 Resource creation and editing
- 🗑️ Resource deletion with confirmation
- 📊 Resource categorization and tagging

### Hub Management
- 🏢 Hub management for community resource centers
- 📍 Hub location mapping and geocoding
- 👥 Hub admin management
- 🔗 Resource-hub associations
- 📞 Contact information management
- 🌐 Website integration

### User Interface
- 📱 Responsive design for all devices
- 🎨 Modern UI with shadcn/ui components
- 🗺️ Interactive maps with markers and popups
- 🔍 Real-time search and filtering
- 📊 Data tables with sorting and pagination
- 🎯 Intuitive navigation and user flow

## Prerequisites

- Node.js 18.x or later
- npm 9.x or later
- Supabase account
- cPanel hosting account

## Local Development Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/resource-map-nexus.git
   cd resource-map-nexus
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the root directory with the following variables:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Testing the Implementation

### Authentication Testing

1. **Registration**
   - Navigate to `/register`
   - Create a new account with email and password
   - Verify email confirmation flow

2. **Login**
   - Navigate to `/login`
   - Test login with credentials
   - Verify "Remember me" functionality
   - Test password reset flow

3. **Password Reset**
   - Click "Forgot Password" on login page
   - Enter email address
   - Check email for reset link
   - Set new password

### Dashboard Testing

1. **Resource Management**
   - Navigate to `/dashboard/resources`
   - Test resource creation
   - Verify resource editing
   - Test resource deletion
   - Check search and filtering
   - Test map integration

2. **Hub Management**
   - Navigate to `/dashboard/hubs`
   - Create new hub
   - Edit hub details
   - Manage hub resources
   - Test hub location mapping
   - Verify hub admin access

3. **User Management**
   - Navigate to `/dashboard/users`
   - Test user role changes
   - Verify user deletion
   - Check user search and filtering

4. **Profile Management**
   - Navigate to `/dashboard/profile`
   - Update profile information
   - Change password
   - Verify changes persist

### Map Testing
- Navigate to `/map`
- Test resource filtering
- Verify marker popups
- Check location search
- Test map interactions

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_sign_in_at TIMESTAMP WITH TIME ZONE
);
```

### Resources Table
```sql
CREATE TABLE resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  address TEXT NOT NULL,
  description TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Hubs Table
```sql
CREATE TABLE hubs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  contact_email TEXT,
  contact_phone TEXT,
  website TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Services Table
```sql
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Hub Resources Table
```sql
CREATE TABLE hub_resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hub_id UUID REFERENCES hubs(id) ON DELETE CASCADE,
  resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(hub_id, resource_id)
);
```

### Hub Admins Table
```sql
CREATE TABLE hub_admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hub_id UUID REFERENCES hubs(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(hub_id, user_id)
);
```

## Security Considerations

1. **Authentication**
   - All routes are protected with Supabase authentication
   - Role-based access control implemented
   - Secure password reset flow
   - Session management

2. **Data Protection**
   - Input validation on all forms
   - SQL injection prevention
   - XSS protection
   - Row Level Security (RLS) policies

3. **Environment Variables**
   - Sensitive data stored in environment variables
   - No hardcoded credentials

## Deployment to cPanel

1. **Build the Application**
   ```bash
   npm run build
   ```

2. **Configure cPanel**
   - Log in to cPanel
   - Navigate to "Setup Node.js App"
   - Create a new application:
     - Node.js version: 18.x
     - Application mode: Production
     - Application root: /home/username/resource-map-nexus
     - Application URL: your-domain.com
     - Application startup file: server.js

3. **Environment Setup**
   - In cPanel, add the following environment variables:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

4. **Database Setup**
   - Ensure your Supabase project is properly configured
   - Run any pending migrations
   - Verify database connections

## Troubleshooting

1. **Authentication Issues**
   - Verify Supabase configuration
   - Check environment variables
   - Clear browser cache and cookies

2. **Database Connection**
   - Verify Supabase connection string
   - Check network connectivity
   - Verify database permissions

3. **Deployment Issues**
   - Check Node.js version compatibility
   - Verify file permissions
   - Check application logs

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.