# TutorSync - Education Scheduling Calendar

## Table of Contents
1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Project Architecture](#project-architecture)
4. [Key Features](#key-features)
5. [Directory Structure](#directory-structure)
6. [Data Models](#data-models)
7. [Authentication System](#authentication-system)
8. [API Layer](#api-layer)
9. [Components Breakdown](#components-breakdown)
10. [State Management](#state-management)
11. [Styling & UI](#styling--ui)
12. [Setup & Installation](#setup--installation)
13. [Development Guide](#development-guide)

---

## Project Overview

**TutorSync** is a modern, mobile-first educational scheduling and calendar application designed for music lessons and educational settings. It provides a comprehensive platform for managing classes, assignments, feedback, and student progress tracking.

### Purpose
- Enable students and tutors to manage educational sessions efficiently
- Track assignments, submissions, and completion rates
- Provide visual dashboards for progress monitoring
- Facilitate communication between students and instructors
- Support both online and in-person class scheduling

### Target Users
- **Students**: View schedules, submit assignments, track progress
- **Tutors/Instructors**: Manage classes, create assignments, provide feedback
- **Admins**: System administration capabilities

---

## Tech Stack

### Frontend Framework
- **React 18.3.1** - UI library
- **TypeScript 5.5.3** - Type safety
- **Vite 5.4.1** - Build tool and dev server

### UI & Styling
- **Tailwind CSS 3.4.11** - Utility-first CSS framework
- **Radix UI** - Headless UI components (Dialog, Dropdown, Popover, etc.)
- **Lucide React 0.462.0** - Icon library
- **next-themes 0.3.0** - Theme management (dark/light mode support)

### State Management & Data Fetching
- **React Context API** - Global state (Auth, App)
- **TanStack React Query 5.56.2** - Server state management
- **Custom hooks** - Reusable data fetching logic

### Forms & Validation
- **React Hook Form 7.53.0** - Form handling
- **Zod 3.23.8** - Schema validation
- **@hookform/resolvers 3.9.0** - Integration layer

### Date Handling
- **date-fns 3.6.0** - Date manipulation and formatting

### Data Visualization
- **Recharts 2.12.7** - Charts and graphs for dashboard

### Routing
- **React Router DOM 6.26.2** - Client-side routing

### Additional Libraries
- **uuid 11.1.0** - Unique ID generation
- **marked 12.0.1** - Markdown parsing
- **highlight.js 11.9.0** - Code syntax highlighting
- **sonner 1.5.0** - Toast notifications
- **embla-carousel-react 8.3.0** - Carousel component

---

## Project Architecture

### Architecture Pattern
The application follows a **Component-Based Architecture** with clear separation of concerns:

```
┌─────────────────────────────────────┐
│         Presentation Layer          │
│  (React Components + UI Library)    │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│       Application Layer             │
│  (Context API, Hooks, Routing)      │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│         Service Layer               │
│  (API calls, Data fetching)         │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│      External Backend API           │
│   (MongoDB/Mongoose REST API)       │
└─────────────────────────────────────┘
```

### Design Principles
1. **Single Responsibility**: Each component has one clear purpose
2. **Composition over Inheritance**: Components are composed together
3. **Separation of Concerns**: UI, business logic, and data fetching are separated
4. **Type Safety**: TypeScript ensures type correctness throughout
5. **DRY (Don't Repeat Yourself)**: Shared logic extracted into hooks and utilities

---

## Key Features

### 1. Authentication
- **OTP-based email authentication** (passwordless)
- Email verification with 6-digit code
- JWT token-based session management
- Automatic token refresh on expiration
- Secure token storage in localStorage

### 2. Calendar Management
- **Two view modes**: Day view and Week view
- Visual calendar with date navigation
- Color-coded class status (scheduled, completed, cancelled)
- Time-based scheduling with start/end times
- Support for recurring classes
- Online (video link) and in-person (location) classes

### 3. Class Management
- Detailed class view with all information
- Class recording upload and playback
- Instructor and student information
- Real-time status updates
- Class notes and evaluation

### 4. Assignment System
- Assignment creation and distribution
- File upload for submissions
- Status tracking: PENDING → SUBMITTED → APPROVED
- Due date management
- Student submission history

### 5. Student Dashboard
- **Visual progress tracking** with completion ring
- Statistics cards (classes attended, tasks completed, pending tasks)
- Weekly activity chart (bar graph)
- Recent feedback display with ratings
- Completion rate calculation

### 6. Feedback System
- Star-based rating (1-5 stars)
- Text feedback
- Audio feedback support
- Attendance tracking
- Feedback history

### 7. Profile Management
- User profile editing
- Avatar support
- Bio and contact information
- Teaching mode preferences (for tutors)

---

## Directory Structure

```
scheduling-education-calendar/
├── public/                          # Static assets
│   ├── placeholder.svg
│   └── robots.txt
│
├── src/
│   ├── components/                  # React components
│   │   ├── ui/                      # Reusable UI components (shadcn/ui)
│   │   │   ├── button.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── calendar.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ... (50+ UI components)
│   │   │
│   │   ├── auth/                    # Authentication components
│   │   │   └── LoginScreen.tsx      # OTP-based login UI
│   │   │
│   │   ├── student/                 # Student-specific components
│   │   │   └── StudentDashboard.tsx # Progress dashboard
│   │   │
│   │   ├── common/                  # Shared components
│   │   │   ├── Header.tsx           # Top navigation
│   │   │   ├── BottomNav.tsx        # Mobile bottom navigation
│   │   │   ├── CalendarView.tsx     # Calendar display
│   │   │   ├── ClassDetail.tsx      # Class detail view
│   │   │   ├── AssignmentsView.tsx  # Assignment list
│   │   │   ├── ProfileView.tsx      # User profile
│   │   │   └── Skeletons.tsx        # Loading states
│   │   │
│   │   ├── AppLayout.tsx            # Main app layout wrapper
│   │   └── theme-provider.tsx       # Theme context provider
│   │
│   ├── contexts/                    # React Context providers
│   │   ├── AuthContext.tsx          # Authentication state & logic
│   │   └── AppContext.tsx           # App-wide state (sidebar, etc.)
│   │
│   ├── hooks/                       # Custom React hooks
│   │   ├── useApi.ts                # Generic API data fetching hook
│   │   ├── use-toast.ts             # Toast notification hook
│   │   └── use-mobile.tsx           # Mobile detection hook
│   │
│   ├── lib/                         # Core utilities and services
│   │   ├── api.ts                   # API client with interceptors
│   │   ├── types.ts                 # TypeScript type definitions
│   │   ├── mockData.ts              # Mock data for development
│   │   └── utils.ts                 # Utility functions
│   │
│   ├── pages/                       # Page components
│   │   ├── Index.tsx                # Home/main page
│   │   └── NotFound.tsx             # 404 page
│   │
│   ├── App.tsx                      # Root app component
│   ├── main.tsx                     # Entry point
│   ├── App.css                      # Global styles
│   └── index.css                    # Tailwind directives
│
├── .env.example                     # Environment variables template
├── .gitignore                       # Git ignore rules
├── components.json                  # shadcn/ui configuration
├── eslint.config.js                 # ESLint configuration
├── index.html                       # HTML entry point
├── package.json                     # Dependencies and scripts
├── postcss.config.js                # PostCSS configuration
├── tailwind.config.ts               # Tailwind CSS configuration
├── tsconfig.json                    # TypeScript configuration
├── tsconfig.app.json                # App-specific TS config
├── tsconfig.node.json               # Node-specific TS config
├── vite.config.ts                   # Vite configuration
└── README.md                        # Project readme
```

---

## Data Models

All TypeScript interfaces are defined in [src/lib/types.ts](src/lib/types.ts).

### User
```typescript
interface User {
  _id: string;
  username: string;
  email: string;
  category: 'Student' | 'Tutor' | 'Admin';
  instructorId?: string[];        // Array of instructor IDs (for students)
  courses?: string[];             // Enrolled courses
  classes?: string[];             // Associated class IDs
  assignment?: string[];          // Assignment IDs
  academyId?: string;             // Academy affiliation
  teachingMode?: string;          // Teaching preferences
  bio?: string;
  avatar?: string;                // Profile picture URL
  phone?: string;
  createdAt?: string;
  updatedAt?: string;
}
```

### ClassSession
```typescript
interface ClassSession {
  _id: string;
  title: string;                  // Class name
  course?: string;                // Course identifier
  instructor: string | User;      // Instructor ID or populated User
  startTime: string;              // ISO 8601 datetime
  endTime: string;                // ISO 8601 datetime
  recurrenceType?: string;        // Recurring pattern (if any)
  recordingUrl?: string;          // Class recording URL
  status: 'scheduled' | 'completed' | 'cancelled';
  evaluation?: ClassEvaluation;
  students?: string[];            // Array of student IDs
  createdAt?: string;
  updatedAt?: string;
}

interface ClassEvaluation {
  joinLink?: string;              // Online meeting link
  location?: string;              // Physical location
  audioFeedbackUrl?: string;      // Audio feedback file
  recordings?: string[];          // Multiple recording URLs
  notes?: string;                 // Class notes
}
```

### Assignment
```typescript
interface Assignment {
  _id: string;
  title: string;
  classId: string | ClassSession;
  userId: string[];               // Students assigned
  currentAssignmentStatus: 'PENDING' | 'SUBMITTED' | 'APPROVED';
  submissions: Submission[];
  fileUrl?: string;               // Assignment file/instructions
  dueDate?: string;               // ISO 8601 datetime
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface Submission {
  studentId: string;
  fileUrl: string;                // Submitted file URL
  submittedAt: string;            // Submission timestamp
  fileName?: string;
}
```

### Feedback
```typescript
interface Feedback {
  _id: string;
  userId: string;                 // Student ID
  classId: string;                // Class ID
  attendance?: boolean;
  feedbackRating?: number;        // 1-5 stars
  feedbackText?: string;
  audioUrl?: string;              // Audio feedback URL
  createdAt?: string;
  updatedAt?: string;
}
```

### DashboardStats
```typescript
interface DashboardStats {
  totalClasses: number;
  completedClasses: number;
  upcomingClasses: number;
  totalAssignments: number;
  approvedAssignments: number;
  submittedAssignments: number;
  pendingAssignments: number;
  completionRate: number;         // Percentage (0-100)
  weeklyData: {
    week: string;                 // Week label (e.g., "Jan 15")
    classes: number;              // Classes that week
    assignments: number;          // Assignments that week
  }[];
  recentFeedback: Feedback[];
}
```

---

## Authentication System

The authentication system is implemented in [src/contexts/AuthContext.tsx](src/contexts/AuthContext.tsx) and [src/lib/api.ts](src/lib/api.ts).

### Flow Diagram
```
1. User enters email
   ↓
2. sendOtp() → POST /auth/send-otp
   ↓
3. Backend sends 6-digit code to email
   ↓
4. User enters OTP code
   ↓
5. verifyOtp() → POST /auth/verify-otp
   ↓
6. Backend validates OTP
   ↓
7. Returns: { token, refreshToken, user }
   ↓
8. Tokens stored in localStorage
   ↓
9. User authenticated → App loads
```

### Token Management
- **Access Token**: Short-lived JWT stored in `localStorage` as `auth_token`
- **Refresh Token**: Long-lived token stored as `refresh_token`
- **Automatic Refresh**: On 401 response, automatically attempts token refresh
- **Token Expiration**: Emits auth expired event to force logout

### AuthContext API
```typescript
interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  role: UserRole | null;
  isLoading: boolean;
  sendOtp: (email: string) => Promise<boolean>;
  verifyOtp: (email: string, otp: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (data: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
}
```

### Security Features
- **No password storage**: Passwordless authentication
- **Token rotation**: Refresh tokens prevent session hijacking
- **Auto-logout on 401**: Expired sessions automatically logged out
- **Cached user data**: Fallback to cached data if network fails
- **Silent failures**: Network errors don't disrupt user experience

---

## API Layer

The API layer is implemented in [src/lib/api.ts](src/lib/api.ts) with a comprehensive request/response interceptor system.

### Base Configuration
```typescript
const BASE_URL = import.meta.env.VITE_API_URL || '/api';
```

### Core Request Function
The `request()` function handles:
- **Authorization headers**: Automatically adds `Bearer ${token}`
- **Content-Type**: Sets `application/json`
- **Error handling**: Network errors, HTTP errors
- **Token refresh**: Automatic retry on 401 with refreshed token
- **Toast notifications**: User-friendly error messages

### API Endpoints

#### Auth API ([src/lib/api.ts:160-169](src/lib/api.ts#L160-L169))
```typescript
authApi.sendOtp(email: string)
  → POST /auth/send-otp

authApi.verifyOtp(email: string, otp: string)
  → POST /auth/verify-otp
  → Returns: { token, refreshToken, user }

authApi.refreshToken(refreshToken: string)
  → POST /auth/refresh
  → Returns: { token, refreshToken? }

authApi.getMe()
  → GET /auth/me
  → Returns: User
```

#### Class API ([src/lib/api.ts:172-185](src/lib/api.ts#L172-L185))
```typescript
classApi.getByInstructor(instructorId: string)
  → GET /classes?instructor={instructorId}

classApi.getByStudent(studentId: string)
  → GET /classes/student/{studentId}

classApi.getById(id: string)
  → GET /classes/{id}

classApi.create(data: Partial<ClassSession>)
  → POST /classes

classApi.update(id: string, data: Partial<ClassSession>)
  → PUT /classes/{id}

classApi.uploadRecording(id: string, recordingUrl: string)
  → POST /classes/{id}/recording
```

#### Assignment API ([src/lib/api.ts:188-203](src/lib/api.ts#L188-L203))
```typescript
assignmentApi.getByClass(classId: string)
  → GET /assignments?classId={classId}

assignmentApi.getByStudent(studentId: string)
  → GET /assignments/student/{studentId}

assignmentApi.getByInstructor(instructorId: string)
  → GET /assignments/instructor/{instructorId}

assignmentApi.getById(id: string)
  → GET /assignments/{id}

assignmentApi.create(data: Partial<Assignment>)
  → POST /assignments

assignmentApi.submit(id: string, submission: {studentId, fileUrl})
  → POST /assignments/{id}/submit

assignmentApi.updateStatus(id: string, status: string)
  → PUT /assignments/{id}/status
```

#### Feedback API ([src/lib/api.ts:206-213](src/lib/api.ts#L206-L213))
```typescript
feedbackApi.getByClass(classId: string)
  → GET /feedback?classId={classId}

feedbackApi.getByStudent(studentId: string)
  → GET /feedback/student/{studentId}

feedbackApi.create(data: Partial<Feedback>)
  → POST /feedback
```

#### User API ([src/lib/api.ts:216-225](src/lib/api.ts#L216-L225))
```typescript
userApi.getById(id: string)
  → GET /users/{id}

userApi.getStudentsByInstructor(instructorId: string)
  → GET /users?instructorId={instructorId}&category=Student

userApi.getInstructorForStudent(studentId: string)
  → GET /users/instructors/{studentId}

userApi.update(id: string, data: Partial<User>)
  → PUT /users/{id}
```

#### Dashboard API ([src/lib/api.ts:228-231](src/lib/api.ts#L228-L231))
```typescript
dashboardApi.getStudentStats(studentId: string)
  → GET /dashboard/student/{studentId}
  → Returns: DashboardStats
```

### Error Handling
Custom `ApiError` class with status codes:
```typescript
class ApiError extends Error {
  status: number;      // HTTP status code
  code?: string;       // Custom error code
}
```

---

## Components Breakdown

### Core Layout Components

#### AppLayout ([src/components/AppLayout.tsx](src/components/AppLayout.tsx))
**Purpose**: Main application wrapper that handles authentication and view routing

**Key Features**:
- Authentication check and redirect to login
- View switching (calendar, assignments, dashboard, profile)
- Class detail overlay management
- Loading states and error boundaries
- Header and bottom navigation integration

**State**:
- `activeView`: Current view type ('calendar' | 'assignments' | 'dashboard' | 'profile')
- `selectedClass`: Currently selected class for detail view

---

### Authentication Components

#### LoginScreen ([src/components/auth/LoginScreen.tsx](src/components/auth/LoginScreen.tsx))
**Purpose**: Two-step OTP-based authentication interface

**Features**:
- Email input with validation
- 6-digit OTP input with auto-focus progression
- Paste support for OTP codes
- Auto-submit when OTP complete
- Resend code functionality
- Beautiful gradient background with decorative elements

**State Management**:
- `step`: 'email' | 'otp'
- `email`: User's email address
- `otp`: Array of 6 digits
- `loading`: Submit state
- `error`: Validation/API errors

---

### Calendar Components

#### CalendarView ([src/components/common/CalendarView.tsx](src/components/common/CalendarView.tsx))
**Purpose**: Weekly/daily calendar with class scheduling

**Features**:
- **Two view modes**: Day and Week
- Week navigation (previous/next, today button)
- Visual week selector with date highlighting
- Color-coded class status badges
- Time display (start/end times)
- Online/in-person indicators
- Empty state handling

**Props**:
```typescript
{
  classes: ClassSession[];
  onClassClick: (cls: ClassSession) => void;
}
```

**Key Logic** ([src/components/common/CalendarView.tsx:26-52](src/components/common/CalendarView.tsx#L26-L52)):
- Filters classes by selected date or week
- Groups classes by day for week view
- Sorts classes chronologically

#### ClassDetail ([src/components/common/ClassDetail.tsx](src/components/common/ClassDetail.tsx))
**Purpose**: Detailed view of a single class session

**Features**:
- Full class information display
- Join link for online classes
- Recording playback
- Class notes
- Student list (for tutors)
- Attendance tracking
- Assignment creation (tutors)
- Feedback submission (students)

**Role-Based Features**:
- **Students**: Submit feedback, view recordings
- **Tutors**: Add recordings, manage students, view feedback

---

### Assignment Components

#### AssignmentsView ([src/components/common/AssignmentsView.tsx](src/components/common/AssignmentsView.tsx))
**Purpose**: List and manage assignments

**Features**:
- Assignment filtering by status (All, Pending, Submitted, Approved)
- Due date display with overdue warnings
- File upload for submissions
- Status badges with color coding
- Assignment detail expansion

**Role-Based Views**:
- **Students**: Submit assignments, view feedback
- **Tutors**: Create assignments, review submissions, approve work

---

### Dashboard Components

#### StudentDashboard ([src/components/student/StudentDashboard.tsx](src/components/student/StudentDashboard.tsx))
**Purpose**: Visual progress tracking for students

**Key Features** ([src/components/student/StudentDashboard.tsx:71-175](src/components/student/StudentDashboard.tsx#L71-L175)):

1. **Completion Ring** (lines 85-108)
   - Circular progress indicator
   - Shows task completion percentage
   - Animated SVG circle

2. **Stat Cards** (lines 110-124)
   - Classes Attended (with total)
   - Tasks Completed (with total)
   - Pending Tasks
   - Upcoming Classes
   - Color-coded icons

3. **Weekly Activity Chart** (lines 126-148)
   - Bar chart using Recharts
   - Dual bars: Classes and Assignments
   - Last 4 weeks of data
   - Interactive tooltips

4. **Recent Feedback** (lines 150-175)
   - Star ratings visualization
   - Feedback text
   - Timestamp

**Data Fetching**:
- Primary: Dedicated dashboard API endpoint
- Fallback: Computes stats from individual endpoints

---

### Navigation Components

#### Header ([src/components/common/Header.tsx](src/components/common/Header.tsx))
**Purpose**: Top navigation bar

**Features**:
- User avatar and name
- Role badge (Student/Tutor)
- App branding
- Responsive design

#### BottomNav ([src/components/common/BottomNav.tsx](src/components/common/BottomNav.tsx))
**Purpose**: Mobile bottom navigation

**Features**:
- Icon-based navigation
- Active state highlighting
- Role-based menu items
- Badge notifications (optional)

**Navigation Items**:
- Calendar
- Assignments
- Dashboard (students only)
- Profile

---

### Shared UI Components

#### Skeletons ([src/components/common/Skeletons.tsx](src/components/common/Skeletons.tsx))
**Purpose**: Loading state placeholders

**Components**:
- `CalendarSkeleton`: Calendar loading state
- `DashboardSkeleton`: Dashboard loading state
- `ErrorState`: Error display with retry

---

## State Management

### Context Providers

#### AuthContext ([src/contexts/AuthContext.tsx](src/contexts/AuthContext.tsx))
**Responsibilities**:
- User authentication state
- Token management
- Login/logout operations
- User profile updates
- Auth event handling

**Bootstrap Process** ([src/contexts/AuthContext.tsx:67-134](src/contexts/AuthContext.tsx#L67-L134)):
1. Check for existing access token
2. Validate token by fetching user data
3. On failure, attempt token refresh
4. Fall back to cached user data if available
5. Clear tokens if all attempts fail

#### AppContext ([src/contexts/AppContext.tsx](src/contexts/AppContext.tsx))
**Responsibilities**:
- Sidebar open/close state
- Global UI state

**API**:
```typescript
{
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}
```

---

### Custom Hooks

#### useApi ([src/hooks/useApi.ts](src/hooks/useApi.ts))
**Purpose**: Generic data fetching hook with loading/error states

**Usage**:
```typescript
const { data, isLoading, error, refetch } = useApi(
  fetchFunction,
  dependencies,
  { enabled: true }
);
```

**Features**:
- Automatic refetch on dependency change
- Loading and error state management
- Optional enable/disable
- Manual refetch trigger

#### use-toast ([src/hooks/use-toast.ts](src/hooks/use-toast.ts))
**Purpose**: Toast notification management

**Usage**:
```typescript
import { toast } from '@/hooks/use-toast';

toast({
  title: 'Success',
  description: 'Operation completed',
  variant: 'default' | 'destructive'
});
```

---

## Styling & UI

### Tailwind CSS Configuration
The project uses a custom Tailwind configuration ([tailwind.config.ts](tailwind.config.ts)) with:

**Custom Colors**:
- Primary: Indigo (`indigo-500`, `indigo-600`)
- Success: Emerald
- Warning: Amber
- Error: Red
- Neutral: Gray scale

**Custom Spacing**:
- Mobile-optimized spacing scale
- Max-width container: `lg` (1024px)

**Plugins**:
- `@tailwindcss/typography` - Beautiful prose styling
- `tailwindcss-animate` - Animation utilities

### Design System

**Component Library**: shadcn/ui (50+ components)
- Built on Radix UI primitives
- Fully customizable
- Accessible by default
- TypeScript-first

**Typography Scale**:
- `text-xs` (10px) - Captions, metadata
- `text-sm` (14px) - Body text
- `text-base` (16px) - Default
- `text-lg` (18px) - Headings
- `text-xl` (20px) - Page titles
- `text-2xl` (24px) - Hero text

**Border Radius**:
- `rounded-lg` (8px) - Cards
- `rounded-xl` (12px) - Buttons, inputs
- `rounded-2xl` (16px) - Large containers
- `rounded-full` - Avatars, badges

**Shadows**:
- `shadow-sm` - Subtle elevation
- `shadow-md` - Cards
- `shadow-lg` - Modals, dropdowns

### Responsive Design
- **Mobile-first approach**: Optimized for 375px-430px screens
- **Max-width container**: `max-w-lg` (512px) for mobile layout
- **Touch-friendly**: 44px minimum tap target
- **Bottom navigation**: Mobile-optimized navigation

---

## Setup & Installation

### Prerequisites
- Node.js 18+ and npm/yarn/pnpm
- Backend API running (MongoDB/Mongoose)

### Environment Variables
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Configure your backend API URL:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

### Installation Steps

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```
   - Opens at `http://localhost:5173`
   - Hot Module Replacement (HMR) enabled

3. **Build for production**:
   ```bash
   npm run build
   ```
   - Output directory: `dist/`
   - Optimized and minified

4. **Preview production build**:
   ```bash
   npm run preview
   ```

5. **Lint code**:
   ```bash
   npm run lint
   ```

### Project Scripts
```json
{
  "dev": "vite",                    // Start dev server
  "build": "vite build",            // Production build
  "build:dev": "vite build --mode development",
  "lint": "eslint .",               // Lint code
  "preview": "vite preview"         // Preview build
}
```

---

## Development Guide

### Code Style

#### TypeScript
- **Strict mode enabled**: Full type checking
- **No implicit any**: All types must be explicit
- **Interface over type**: Prefer interfaces for objects

#### React
- **Functional components only**: No class components
- **Hooks for state**: useState, useEffect, custom hooks
- **Props interface**: Every component has typed props

#### File Naming
- **Components**: PascalCase (e.g., `CalendarView.tsx`)
- **Hooks**: camelCase with "use" prefix (e.g., `useApi.ts`)
- **Utilities**: camelCase (e.g., `utils.ts`)
- **Types**: Singular, PascalCase (e.g., `User`, `ClassSession`)

### Component Structure Template
```typescript
import React, { useState } from 'react';
import type { PropType } from '@/lib/types';

interface ComponentProps {
  prop1: string;
  prop2: number;
  onAction?: () => void;
}

const Component: React.FC<ComponentProps> = ({ prop1, prop2, onAction }) => {
  const [state, setState] = useState<string>('');

  // Event handlers
  const handleClick = () => {
    // logic
    onAction?.();
  };

  return (
    <div>
      {/* JSX */}
    </div>
  );
};

export default Component;
```

### Adding a New Feature

1. **Define types** in `src/lib/types.ts`
2. **Create API methods** in `src/lib/api.ts`
3. **Build component** in appropriate directory
4. **Add routing** (if needed) in `App.tsx`
5. **Test thoroughly** with real API

### Performance Best Practices

1. **Memoization**:
   ```typescript
   const memoizedValue = useMemo(() =>
     expensiveComputation(data),
     [data]
   );
   ```

2. **Callback memoization**:
   ```typescript
   const handleClick = useCallback(() => {
     // handler logic
   }, [dependencies]);
   ```

3. **Code splitting** (if needed):
   ```typescript
   const Component = React.lazy(() => import('./Component'));
   ```

4. **Avoid prop drilling**: Use Context for deeply nested state

### Common Patterns

#### Data Fetching
```typescript
const fetchData = useCallback(async () => {
  if (!userId) return [];
  return api.getData(userId);
}, [userId]);

const { data, isLoading, error, refetch } = useApi(
  fetchData,
  [userId],
  { enabled: !!userId }
);

if (isLoading) return <Skeleton />;
if (error) return <ErrorState message={error} onRetry={refetch} />;
```

#### Form Handling
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
});

type FormData = z.infer<typeof schema>;

const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
  resolver: zodResolver(schema),
});
```

#### Toast Notifications
```typescript
import { toast } from '@/hooks/use-toast';

toast({
  title: 'Success',
  description: 'Data saved successfully',
});

// Error toast
toast({
  title: 'Error',
  description: 'Failed to save data',
  variant: 'destructive',
});
```

---

## API Integration

### Backend Requirements
The frontend expects a REST API with these endpoints:

**Auth**:
- `POST /auth/send-otp` - Send OTP to email
- `POST /auth/verify-otp` - Verify OTP and get tokens
- `POST /auth/refresh` - Refresh access token
- `GET /auth/me` - Get current user

**Classes**:
- `GET /classes?instructor={id}` - Get instructor classes
- `GET /classes/student/{id}` - Get student classes
- `GET /classes/{id}` - Get class details
- `POST /classes` - Create class
- `PUT /classes/{id}` - Update class
- `POST /classes/{id}/recording` - Upload recording

**Assignments**:
- `GET /assignments?classId={id}` - Get class assignments
- `GET /assignments/student/{id}` - Get student assignments
- `GET /assignments/instructor/{id}` - Get instructor assignments
- `GET /assignments/{id}` - Get assignment details
- `POST /assignments` - Create assignment
- `POST /assignments/{id}/submit` - Submit assignment
- `PUT /assignments/{id}/status` - Update status

**Feedback**:
- `GET /feedback?classId={id}` - Get class feedback
- `GET /feedback/student/{id}` - Get student feedback
- `POST /feedback` - Create feedback

**Users**:
- `GET /users/{id}` - Get user by ID
- `GET /users?instructorId={id}&category=Student` - Get students
- `GET /users/instructors/{id}` - Get instructors for student
- `PUT /users/{id}` - Update user

**Dashboard**:
- `GET /dashboard/student/{id}` - Get student stats

### Response Format
All endpoints should return JSON with this structure:

**Success**:
```json
{
  "data": { ... },
  "message": "Operation successful"
}
```

**Error**:
```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "status": 400
}
```

---

## Troubleshooting

### Common Issues

#### 1. API Connection Failed
**Problem**: Cannot connect to backend
**Solution**:
- Check `VITE_API_URL` in `.env`
- Ensure backend is running
- Check CORS configuration on backend

#### 2. Authentication Loop
**Problem**: Keeps redirecting to login
**Solution**:
- Clear localStorage
- Check token expiration on backend
- Verify refresh token endpoint

#### 3. Build Errors
**Problem**: TypeScript or build errors
**Solution**:
```bash
# Clear cache
rm -rf node_modules dist
npm install
npm run build
```

#### 4. Styling Issues
**Problem**: Tailwind styles not working
**Solution**:
- Check `tailwind.config.ts` content paths
- Ensure PostCSS is configured
- Verify `index.css` imports Tailwind directives

---

## Future Enhancements

### Planned Features
1. **Push Notifications**: Remind students of upcoming classes
2. **Chat System**: Real-time messaging between students and tutors
3. **Video Conferencing**: Integrated video calls
4. **Payment Integration**: Handle tuition payments
5. **Analytics Dashboard**: Advanced progress analytics
6. **Mobile Apps**: Native iOS and Android apps
7. **Multi-language Support**: i18n implementation
8. **Dark Mode**: Full dark theme support (infrastructure exists)
9. **Offline Mode**: PWA with offline capabilities
10. **Export Reports**: PDF export for progress reports

### Technical Improvements
- Server-side rendering (SSR) with Next.js
- End-to-end testing with Playwright
- Unit testing with Vitest
- Storybook for component documentation
- GraphQL API integration option
- WebSocket for real-time updates

---

## Contributing Guidelines

### Git Workflow
1. Create feature branch: `git checkout -b feature/feature-name`
2. Make changes with clear commits
3. Run linter: `npm run lint`
4. Test thoroughly
5. Create pull request with description

### Commit Message Format
```
type(scope): description

[optional body]

[optional footer]
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Formatting, missing semicolons
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Build process, tooling

---

## License & Credits

### Dependencies Credits
- **React**: Meta Platforms, Inc.
- **Vite**: Evan You and Vite contributors
- **Tailwind CSS**: Tailwind Labs
- **Radix UI**: WorkOS
- **shadcn/ui**: shadcn
- **Lucide**: Lucide contributors
- **Recharts**: Recharts contributors

### Project Structure Inspired By
- [Bulletproof React](https://github.com/alan2207/bulletproof-react)
- [shadcn/ui](https://ui.shadcn.com/)

---

**Last Updated**: February 12, 2026

**Documentation Version**: 1.0.0
