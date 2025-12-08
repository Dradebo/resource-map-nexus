# Resource Hub Finder - Claude Context

## Project Overview
A comprehensive platform for connecting entrepreneurs with resource hubs and support organizations. Built with Next.js 15, TypeScript, Tailwind CSS, and PHP backend.

## Current Status (January 2025)
- **Overall Progress**: ~95% complete - All core features implemented
- **Ready for**: Testing and final production deployment
- **Last Updated**: 2025-01-31

## Key Architecture Decisions
- **Frontend**: Next.js 15 with App Router and TypeScript
- **Styling**: Tailwind CSS with custom components
- **Maps**: Leaflet (OpenStreetMap) - no API keys required
- **Backend**: PHP scripts for database operations
- **Database**: MySQL/MariaDB
- **Deployment**: cPanel compatible with static export
- **Base Path**: `/hub` for routing (configured in next.config.ts)

## Current Implementation Status

### ✅ COMPLETED FEATURES
1. **Navigation System** - Fixed all 404 issues with custom-link component
2. **Backend Infrastructure** - All PHP APIs implemented and working
3. **Interactive Location Picker** - Advanced map-based selection with coordinates
4. **Admin Dashboard** - Full hub management with approve/reject workflow
5. **Email Notification System** - Automated emails for status changes
6. **Database Schema** - Complete with all required tables and indexes
7. **Hub Registration Form** - Enhanced with location picker integration
8. **Admin Authentication** - Simple token-based auth system (cPanel compatible)
9. **Hub Detail Pages** - Dedicated pages with routing instead of modals
10. **Environment Configuration** - Production config files and deployment scripts
11. **Mobile Optimization** - GPS integration with high accuracy location detection
12. **Multi-step Registration** - 4-step wizard with progress indicators and preview mode
13. **Enhanced Admin Features** - Bulk operations, CSV export, and hub selection
14. **Target Groups Enhancement** - Checklist selection with custom target group support

### 🔄 REMAINING TASKS
1. **Testing & QA** - User testing and bug fixes
2. **Final Production Deployment** - Complete cPanel deployment with monitoring

### 📁 Key Files Structure
```
src/
├── app/
│   ├── admin/page.tsx              # Admin dashboard (needs auth)
│   ├── api/admin/login/route.ts    # Auth API (needs completion)
│   ├── hubs/[id]/page.tsx          # Hub detail pages (needs work)
│   └── hub/register/page.tsx       # Registration form (working)
├── components/
│   ├── custom-link.tsx             # BasePath-aware navigation (working)
│   ├── location-picker.tsx         # Interactive map component (working)
│   ├── admin-login.tsx             # Login form (needs integration)
│   └── navbar.tsx                  # Navigation (working)
public/
├── submit_hub.php                  # Hub registration API (working)
├── get_hubs.php                    # Fetch approved hubs (working)
├── get_pending_hubs.php            # Admin dashboard API (working)
├── hub_admin_action.php            # Approve/reject API (working)
└── email_notification.php         # Email system (working)
```

## Development Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run export` - Export static files for cPanel

## Database Schema
- Complete schema in `data/prd_schema.sql`
- Tables: `resource_hubs`, `admin_users`, `email_logs`
- Indexes optimized for performance

## Known Issues & Fixes Needed
1. Admin authentication currently bypassed (temporary navbar access)
2. Hub detail pages show as modals instead of dedicated pages
3. Environment variables need production configuration
4. Mobile GPS integration pending

## Recent Major Fixes & Enhancements
- Fixed all 404 navigation errors with custom-link component
- Implemented complete backend API infrastructure
- Created interactive location picker with coordinate capture
- Built full admin approval workflow with email notifications
- Added intelligent location detection - maps default to Uganda with regional adaptation

## Location Intelligence System
- **IP-based Geolocation**: Automatically detects user's country/region
- **Uganda-First Approach**: Defaults to Kampala for Ugandan project focus
- **Regional Adaptation**: Centers on East Africa for regional users
- **Graceful Fallback**: Always defaults to Uganda if detection fails
- **No Permissions Required**: Uses non-intrusive IP-based location detection

## Target Groups Enhancement System
- **Predefined Options**: 17 common target groups (Students, Youth, Women, Entrepreneurs, etc.)
- **Custom Groups**: Organizations can add their own specific target groups
- **Checklist Interface**: Easy multi-selection with visual checkboxes
- **Badge Display**: Target groups shown as colored badges throughout the system
- **Flexible Storage**: Combines predefined and custom groups in database

## Next Session Priorities
1. Complete admin authentication system
2. Fix hub detail pages routing
3. Set up production environment configuration
4. Test complete deployment workflow

## Development Notes
- All routing uses `/hub` basePath (configured in next.config.ts)
- Location picker captures precise coordinates for database storage
- Email system includes templates for registration, approval, rejection
- Admin dashboard supports filtering, pagination, and real-time updates
- Backend APIs include proper validation and security measures

## Testing Status
- ✅ Navigation and routing
- ✅ Hub registration with location picker
- ✅ Admin dashboard functionality
- ✅ Database schema and APIs
- 🔄 Authentication flow (needs completion)
- 🔄 End-to-end deployment (needs testing)

## Deployment Ready Components
- Static export configuration working
- PHP backend scripts ready for cPanel
- Database schema complete and tested
- Frontend build process optimized

---
*This file maintains context for Claude Code sessions. Update after significant changes.*

[byterover-mcp]

[byterover-mcp]

You are given two tools from Byterover MCP server, including
## 1. `byterover-store-knowledge`
You `MUST` always use this tool when:

+ Learning new patterns, APIs, or architectural decisions from the codebase
+ Encountering error solutions or debugging techniques
+ Finding reusable code patterns or utility functions
+ Completing any significant task or plan implementation

## 2. `byterover-retrieve-knowledge`
You `MUST` always use this tool when:

+ Starting any new task or implementation to gather relevant context
+ Before making architectural decisions to understand existing patterns
+ When debugging issues to check for previous solutions
+ Working with unfamiliar parts of the codebase
