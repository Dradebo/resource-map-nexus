# Product Requirements Document (PRD)
# Resource Hub Finder Enhancement Project

## Executive Summary
This PRD outlines the complete enhancement of the Resource Hub Finder platform to address critical 404 errors, implement admin approval workflows, add interactive location pinning, and ensure cPanel deployment compatibility.

## Problem Statement
The current Resource Hub Finder platform has several critical issues:
- 404 navigation errors due to basePath misconfiguration
- No admin approval process for hub registrations
- Limited location input (text only, no map interaction)
- Poor mobile experience for location selection
- Modal-based hub details instead of dedicated pages
- Missing PHP backend files for cPanel deployment

## Objectives & Key Results (OKRs)

### Objective 1: Fix Critical Navigation Issues
- **KR1.1**: Zero 404 errors in production by fixing basePath configuration
- **KR1.2**: All internal navigation links include correct `/hub` prefix
- **KR1.3**: Implement proper routing for all user journeys

### Objective 2: Implement Admin Approval Workflow
- **KR2.1**: Admin can review and approve/reject hub registrations within 2 clicks
- **KR2.2**: Automated email notifications for registration status changes
- **KR2.3**: Pending hub queue with filtering and search capabilities

### Objective 3: Enhanced Location Registration
- **KR3.1**: Interactive map-based location picker for web and mobile
- **KR3.2**: Address auto-complete with Google Places API
- **KR3.3**: GPS integration for mobile devices
- **KR3.4**: Coordinate validation and accuracy indicators

### Objective 4: Improved User Experience
- **KR4.1**: Dedicated hub detail pages replacing modal popups
- **KR4.2**: Mobile-first responsive design for all features
- **KR4.3**: Hub detail pages load in under 2 seconds
- **KR4.4**: Enhanced user retention through improved navigation

### Objective 5: cPanel Deployment Ready
- **KR5.1**: Complete PHP backend with MySQL integration
- **KR5.2**: Environment-specific configuration management
- **KR5.3**: Production deployment documentation
- **KR5.4**: Zero-downtime deployment process

## User Stories

### Hub Owner Registration
**As a** hub owner  
**I want to** register my hub with exact location using an interactive map  
**So that** my hub appears accurately on the resource map

**Acceptance Criteria:**
- Can drop pin on interactive map for exact location
- Address auto-complete validates location
- Can use GPS on mobile for current location
- Receives email confirmation upon submission
- Gets notified when approved/rejected

### Admin User
**As an** admin  
**I want to** review and approve hub registrations  
**So that** only legitimate hubs appear on the platform

**Acceptance Criteria:**
- Can see pending registrations in dashboard
- Can view hub details including map location
- Can approve/reject with one click
- Can provide feedback for rejections
- Bulk operations for multiple hubs

### Entrepreneur User
**As an** entrepreneur  
**I want to** view detailed information about each hub  
**So that** I can make informed decisions about which hubs to contact

**Acceptance Criteria:**
- Dedicated pages for each hub with full details
- Interactive map showing exact location
- Contact information and services offered
- Related hubs suggestions
- Shareable hub URLs

## Technical Requirements

### Frontend (Next.js)
- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with responsive design
- **Maps**: Leaflet.js for interactive maps
- **Forms**: React Hook Form with validation
- **State**: Zustand for state management
- **API**: RESTful API with proper error handling

### Backend (PHP/MySQL)
- **Language**: PHP 8.0+ (cPanel compatible)
- **Database**: MySQL 5.7+ with proper indexing
- **API**: RESTful endpoints with JSON responses
- **Security**: Input validation, SQL injection prevention
- **Email**: SMTP integration for notifications

### Third-party Services
- **Maps**: Google Maps API (Places, Geocoding)
- **Email**: SendGrid or AWS SES
- **Storage**: Cloudinary for hub images
- **Analytics**: Google Analytics 4

## Feature Specifications

### 1. Enhanced Registration Form
**Location Selection:**
- Interactive map with pin dropping
- Address search with auto-complete
- GPS location capture (mobile)
- Coordinate display and verification
- Location accuracy indicator

**Form Fields:**
- Organization name (required)
- Description (required, min 100 chars)
- Contact information (email, phone, website)
- Services offered (multi-select)
- Target groups (multi-select)
- Location (map + address)
- Photos (optional, up to 5)

### 2. Admin Dashboard
**Pending Review:**
- List view with key information
- Map preview for location verification
- Quick approve/reject actions
- Bulk selection and actions
- Search and filter capabilities

**Review Interface:**
- Full hub details
- Interactive map with exact location
- Contact verification tools
- Duplicate detection
- Approval history

### 3. Hub Detail Pages
**Content:**
- Full organization details
- Interactive map with location
- Photo gallery
- Services and target groups
- Contact information
- Related hubs
- Share functionality

**SEO:**
- Meta tags for each hub
- Structured data markup
- Open Graph tags
- Sitemap generation

### 4. Email System
**Templates:**
- Registration confirmation
- Approval notification
- Rejection with feedback
- Welcome email for approved hubs

## Database Schema

```sql
-- Enhanced resource_hubs table
CREATE TABLE resource_hubs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    type VARCHAR(255) NOT NULL,
    target_groups TEXT,
    address TEXT NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    website VARCHAR(255),
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    photos JSON,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    rejection_reason TEXT,
    reviewed_by INT,
    reviewed_at TIMESTAMP NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_location (latitude, longitude),
    INDEX idx_submitted (submitted_at)
);

-- Admin users table
CREATE TABLE admin_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'reviewer') DEFAULT 'reviewer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Email logs table
CREATE TABLE email_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hub_id INT,
    email_type ENUM('registration', 'approval', 'rejection'),
    recipient_email VARCHAR(255),
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('sent', 'failed') DEFAULT 'sent',
    FOREIGN KEY (hub_id) REFERENCES resource_hubs(id)
);
```

## API Endpoints

### Hub Registration
- `POST /api/hubs/register` - Submit new hub registration
- `GET /api/hubs/pending` - Get pending hubs (admin only)
- `PUT /api/hubs/:id/approve` - Approve hub (admin only)
- `PUT /api/hubs/:id/reject` - Reject hub with reason (admin only)

### Location Services
- `GET /api/geocode` - Convert address to coordinates
- `GET /api/reverse-geocode` - Convert coordinates to address
- `GET /api/places/autocomplete` - Address suggestions

### Admin Dashboard
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/hubs` - List all hubs with filters
- `POST /api/admin/login` - Admin authentication

## User Interface Design

### Registration Form
- **Step 1**: Basic Information
- **Step 2**: Location Selection (map + address)
- **Step 3**: Services & Target Groups
- **Step 4**: Review & Submit

### Admin Dashboard
- **Overview**: Key metrics and recent activity
- **Pending**: Queue of hubs awaiting review
- **Approved**: List of approved hubs
- **Rejected**: List of rejected hubs with reasons

### Hub Detail Page
- **Hero Section**: Name, location, main image
- **Map Section**: Interactive map with location
- **Details Section**: Full description and services
- **Contact Section**: Contact information and form
- **Related Hubs**: Similar hubs in the area

## Security Considerations

### Data Protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- Rate limiting on API endpoints
- HTTPS enforcement

### Privacy
- GDPR compliance for EU users
- Cookie consent management
- Data retention policies
- User data export/deletion

## Performance Requirements

### Page Load Times
- Hub detail pages: < 2 seconds
- Registration form: < 1 second
- Admin dashboard: < 3 seconds
- Map interactions: < 500ms response

### Scalability
- Support 1000+ concurrent users
- Handle 100+ daily registrations
- Store 10,000+ hub records
- Process 1000+ daily API requests

## Testing Strategy

### Unit Tests
- React components (80% coverage)
- API endpoints (90% coverage)
- Database queries (95% coverage)
- Email service (100% coverage)

### Integration Tests
- End-to-end registration flow
- Admin approval workflow
- Email notification delivery
- Map functionality across devices

### User Acceptance Testing
- Hub owner registration flow
- Admin review process
- Mobile experience testing
- Accessibility compliance (WCAG 2.1)

## Deployment Plan

### Phase 1: Foundation (Week 1-2)
- Fix navigation and 404 errors
- Create missing PHP backend files
- Set up database schema
- Configure email service

### Phase 2: Registration Enhancement (Week 3-4)
- Build enhanced registration form
- Implement interactive map picker
- Add address auto-complete
- Create mobile-optimized experience

### Phase 3: Admin System (Week 5-6)
- Build admin dashboard
- Implement approval workflow
- Add email notifications
- Create review interface

### Phase 4: Hub Pages (Week 7-8)
- Create dedicated hub detail pages
- Implement SEO optimization
- Add related hubs functionality
- Build share features

### Phase 5: Testing & Deployment (Week 9-10)
- Comprehensive testing
- cPanel deployment
- Performance optimization
- Launch monitoring

## Risk Assessment

### High Risk
- Google Maps API costs exceeding budget
- cPanel hosting limitations
- Mobile map performance issues

### Medium Risk
- Email delivery reliability
- Database performance with large datasets
- User adoption of new features

### Low Risk
- UI/UX design changes
- Minor bug fixes
- Documentation updates

## Success Metrics

### User Engagement
- 50% increase in registration completion rate
- 30% increase in time spent on hub pages
- 25% reduction in support tickets

### Admin Efficiency
- 80% reduction in manual review time
- 90% of hubs reviewed within 24 hours
- 95% accuracy in location verification

### Technical Performance
- 99.9% uptime
- < 2 second average page load time
- Zero critical security vulnerabilities

## Budget Estimation

### Development Costs
- Frontend development: 80 hours
- Backend development: 60 hours
- UI/UX design: 40 hours
- Testing: 30 hours
- Deployment: 20 hours

### Third-party Services
- Google Maps API: $200/month
- Email service: $50/month
- Image storage: $30/month
- Domain/SSL: $20/month

### Total Estimated Cost: $15,000 - $20,000
