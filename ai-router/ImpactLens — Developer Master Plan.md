# **ImpactLens — Developer Master Plan**

**Version:** 1.0.0 | **Status:** Production Specification | **Classification:** Engineering Internal

---

## **Table of Contents**

1. [Executive Summary](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#1-executive-summary)  
2. [System Architecture Overview](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#2-system-architecture-overview)  
3. [Project Structure & Folder Tree](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#3-project-structure--folder-tree)  
4. [Technology Stack & Dependency Manifest](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#4-technology-stack--dependency-manifest)  
5. [Data Architecture & Database Schema](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#5-data-architecture--database-schema)  
6. [Authentication & RBAC System](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#6-authentication--rbac-system)  
7. [State Management Architecture](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#7-state-management-architecture)  
8. [Feature Modules — Detailed Specifications](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#8-feature-modules--detailed-specifications)  
   * [8.1 Application Shell & Navigation](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#81-application-shell--navigation)  
   * [8.2 Analytics Command Center](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#82-analytics-command-center)  
   * [8.3 Geospatial Map Engine](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#83-geospatial-map-engine)  
   * [8.4 Request Data Grid](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#84-request-data-grid)  
   * [8.5 Real-Time Pipeline](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#85-real-time-pipeline)  
9. [Advanced Geospatial Capabilities](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#9-advanced-geospatial-capabilities)  
10. [Mobile Responsiveness Specification](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#10-mobile-responsiveness-specification)  
11. [Error Handling & Resilience](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#11-error-handling--resilience)  
12. [Performance & Code Quality Standards](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#12-performance--code-quality-standards)  
13. [Environment Configuration](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#13-environment-configuration)  
14. [Testing Strategy](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#14-testing-strategy)  
15. [Deployment Checklist](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#15-deployment-checklist)

---

## **1\. Executive Summary**

ImpactLens is a **multi-tenant, enterprise SaaS platform** for real-time emergency coordination in social work contexts. It upgrades the original hackathon prototype—a single-screen Mapbox \+ Supabase demo—into a production-grade system with role-based access control, an analytics command center, advanced geospatial tooling, and a heavy-duty data grid.

### **Core Principles for This Build**

| Principle | Implementation |
| ----- | ----- |
| **Real-time first** | Supabase Realtime Channels \+ Postgres triggers are the source of truth |
| **Type-safe everywhere** | Strict TypeScript throughout; no `any` types permitted |
| **Accessible by default** | All interactive UI via Radix UI primitives (shadcn/ui) |
| **Role-driven UX** | Three distinct user personas; feature gates at the component level |
| **Crash-resistant** | React Error Boundaries on every major module boundary |

### **What Is Being Preserved From MVP**

* Next.js App Router as the framework  
* Mapbox GL JS via `react-map-gl` for the map engine  
* Supabase as the database, real-time layer, and auth provider  
* Dark-mode-first aesthetic with live map at the center  
* Toast notification system for AI analysis feedback

### **What Is Being Upgraded**

* Single layout → multi-page shell with collapsible navigation  
* Raw `useEffect` fetching → TanStack Query (v5) with caching  
* Ad hoc state → Zustand stores with typed slices  
* Plain Tailwind components → shadcn/ui \+ Radix primitives  
* Single map view → full Analytics, Map, Grid, and Settings modules  
* No auth → Supabase Auth with three RBAC tiers

---

## **2\. System Architecture Overview**

### **2.1 High-Level System Diagram**

graph TB  
    subgraph "External Inputs"  
        WA\[WhatsApp / Twilio Webhook\]  
        FIELD\[Field Volunteer App\]  
    end

    subgraph "AI Processing Layer"  
        GEMINI\[Gemini API\<br/\>Classification Engine\]  
    end

    subgraph "Supabase Platform"  
        AUTH\[Supabase Auth\<br/\>JWT \+ RLS Policies\]  
        DB\[(Postgres Database\<br/\>incidents · orgs · users)\]  
        RT\[Realtime Channels\<br/\>Postgres CDC\]  
        STORAGE\[Supabase Storage\<br/\>Media Attachments\]  
    end

    subgraph "Next.js Application (App Router)"  
        MW\[Middleware\<br/\>Auth Guard \+ Tenant Routing\]  
        SA\[Server Actions\<br/\>Mutations \+ Form Handling\]  
        subgraph "Client Feature Modules"  
            SHELL\[App Shell\<br/\>Collapsible Sidebar\]  
            ANALYTICS\[Analytics Command Center\<br/\>Recharts \+ Heatmaps\]  
            MAP\[Map Engine\<br/\>Mapbox GL \+ Clustering\]  
            GRID\[Request Data Grid\<br/\>TanStack Table\]  
            DISPATCH\[Dispatch & Routing\<br/\>Mapbox Directions API\]  
        end  
    end

    subgraph "Client State Layer"  
        TQ\[TanStack Query\<br/\>Server State Cache\]  
        ZS\[Zustand Stores\<br/\>UI \+ Map \+ Filter State\]  
    end

    WA \--\> GEMINI  
    GEMINI \--\> DB  
    FIELD \--\> SA  
    SA \--\> DB  
    AUTH \--\> MW  
    MW \--\> SHELL  
    DB \--\> RT  
    RT \--\> MAP  
    RT \--\> ANALYTICS  
    DB \--\> TQ  
    TQ \--\> GRID  
    TQ \--\> ANALYTICS  
    ZS \--\> MAP  
    ZS \--\> GRID  
    ZS \--\> DISPATCH  
    STORAGE \--\> MAP

### **2.2 Request Lifecycle — Real-Time Event Flow**

sequenceDiagram  
    participant WA as WhatsApp User  
    participant GEM as Gemini API  
    participant DB as Postgres DB  
    participant RT as Supabase Realtime  
    participant CL as ImpactLens Client

    WA-\>\>GEM: Message (text \+ location)  
    GEM-\>\>GEM: Classify category \+ urgency (1–5)  
    GEM-\>\>DB: INSERT INTO incidents (...)  
    DB-\>\>RT: Postgres WAL → CDC Event  
    RT-\>\>CL: Broadcast on 'incidents' channel  
    CL-\>\>CL: Zustand: add pin to mapState  
    CL-\>\>CL: TanStack Query: invalidate \['incidents'\] cache  
    CL-\>\>CL: Toast notification rendered  
    CL-\>\>CL: Sidebar list updated (live)  
    CL-\>\>CL: Map pin dropped with animation

### **2.3 Multi-Tenant Data Isolation**

Every table that contains organization-specific data includes an `org_id` foreign key. Supabase Row Level Security (RLS) policies enforce that authenticated users can only access rows belonging to their organization. This is non-negotiable and must be validated before any data query is written.

\-- Representative RLS Policy Pattern (apply to all tenant tables)  
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant\_isolation" ON incidents  
  USING (org\_id \= (SELECT org\_id FROM profiles WHERE id \= auth.uid()));

---

## **3\. Project Structure & Folder Tree**

The structure follows Next.js App Router conventions with a strict **feature-first** organization inside `/app` and **domain-first** organization inside `/lib`.

impactlens/  
├── .env.local                          \# Local secrets (never committed)  
├── .env.example                        \# Template with all required keys  
├── next.config.ts  
├── tailwind.config.ts  
├── tsconfig.json                       \# Strict mode enabled  
├── components.json                     \# shadcn/ui configuration  
│  
├── app/  
│   ├── layout.tsx                      \# Root layout: fonts, global providers  
│   ├── (auth)/                         \# Auth route group (no shell)  
│   │   ├── login/page.tsx  
│   │   └── onboarding/page.tsx  
│   │  
│   ├── (dashboard)/                    \# Protected route group (with shell)  
│   │   ├── layout.tsx                  \# AppShell: sidebar \+ topbar  
│   │   ├── overview/  
│   │   │   └── page.tsx               \# Analytics Command Center  
│   │   ├── map/  
│   │   │   └── page.tsx               \# Live Map Engine  
│   │   ├── incidents/  
│   │   │   ├── page.tsx               \# Data Grid (table view)  
│   │   │   └── \[id\]/page.tsx          \# Single Incident Detail  
│   │   ├── dispatch/  
│   │   │   └── page.tsx               \# Dispatch & Routing Console  
│   │   └── settings/  
│   │       ├── page.tsx               \# Org settings (Super Admin only)  
│   │       └── team/page.tsx          \# Team management  
│   │  
│   └── api/  
│       ├── webhooks/  
│       │   └── twilio/route.ts        \# Incoming WhatsApp webhook  
│       └── incidents/  
│           └── export/route.ts        \# CSV export endpoint  
│  
├── components/  
│   ├── ui/                            \# shadcn/ui generated components (DO NOT EDIT)  
│   │   ├── button.tsx  
│   │   ├── dialog.tsx  
│   │   ├── sheet.tsx  
│   │   ├── skeleton.tsx  
│   │   ├── toast.tsx  
│   │   └── ...  
│   │  
│   ├── shell/                         \# App shell components  
│   │   ├── AppShell.tsx  
│   │   ├── Sidebar.tsx  
│   │   ├── SidebarNav.tsx  
│   │   ├── TopBar.tsx  
│   │   └── UserMenu.tsx  
│   │  
│   ├── map/                           \# Map module components  
│   │   ├── MapEngine.tsx              \# Core Mapbox wrapper  
│   │   ├── IncidentMarker.tsx  
│   │   ├── ClusterLayer.tsx  
│   │   ├── RouteLayer.tsx  
│   │   ├── GeofenceDrawTool.tsx  
│   │   └── MapControls.tsx  
│   │  
│   ├── analytics/                     \# Analytics dashboard components  
│   │   ├── StatCard.tsx  
│   │   ├── ResponseTimeChart.tsx  
│   │   ├── CategoryBreakdown.tsx  
│   │   ├── IncidentHeatmap.tsx  
│   │   └── UrgencyTrendChart.tsx  
│   │  
│   ├── incidents/                     \# Data grid components  
│   │   ├── IncidentTable.tsx  
│   │   ├── IncidentTableColumns.tsx  
│   │   ├── IncidentFilters.tsx  
│   │   └── IncidentDetail.tsx  
│   │  
│   ├── dispatch/                      \# Dispatch console components  
│   │   ├── DispatchPanel.tsx  
│   │   ├── ETABadge.tsx  
│   │   └── DispatchHistory.tsx  
│   │  
│   └── shared/                        \# Truly shared, domain-agnostic  
│       ├── ErrorBoundary.tsx  
│       ├── PageSkeleton.tsx  
│       ├── RoleBadge.tsx  
│       └── EmptyState.tsx  
│  
├── lib/  
│   ├── supabase/  
│   │   ├── client.ts                  \# Browser Supabase client (singleton)  
│   │   ├── server.ts                  \# Server Supabase client (cookies)  
│   │   ├── middleware.ts              \# Auth session refresh helper  
│   │   └── types.ts                  \# Generated Database types (supabase gen types)  
│   │  
│   ├── queries/                       \# TanStack Query hooks (one file per domain)  
│   │   ├── useIncidents.ts  
│   │   ├── useOrganization.ts  
│   │   ├── useTeamMembers.ts  
│   │   └── useAnalytics.ts  
│   │  
│   ├── stores/                        \# Zustand stores  
│   │   ├── useMapStore.ts  
│   │   ├── useFilterStore.ts  
│   │   └── useUIStore.ts  
│   │  
│   ├── mapbox/  
│   │   ├── clustering.ts              \# Supercluster configuration  
│   │   ├── routing.ts                 \# Mapbox Directions API client  
│   │   └── geofence.ts               \# MapboxDraw integration helpers  
│   │  
│   ├── realtime/  
│   │   └── useIncidentChannel.ts     \# Supabase Realtime subscription hook  
│   │  
│   └── utils/  
│       ├── urgency.ts                 \# Urgency score → color/label mappers  
│       ├── distance.ts                \# Haversine formula utility  
│       ├── csv.ts                     \# CSV serialization for export  
│       └── cn.ts                     \# clsx \+ twMerge utility  
│  
├── hooks/                             \# Generic, reusable custom hooks  
│   ├── useMediaQuery.ts  
│   ├── useLocalStorage.ts  
│   └── useDebounce.ts  
│  
├── middleware.ts                      \# Next.js edge middleware (auth guard)  
│  
└── types/  
    ├── database.ts                    \# Mirrors lib/supabase/types.ts (re-export)  
    ├── map.ts                         \# Map-specific domain types  
    └── rbac.ts                        \# Role enum and permission types

---

## **4\. Technology Stack & Dependency Manifest**

### **4.1 Core Framework**

{  
  "next": "15.x",  
  "react": "19.x",  
  "typescript": "5.x"  
}

### **4.2 Full `package.json` Dependencies**

{  
  "dependencies": {  
    "next": "^15.0.0",  
    "react": "^19.0.0",  
    "react-dom": "^19.0.0",

    "@supabase/ssr": "^0.5.0",  
    "@supabase/supabase-js": "^2.45.0",

    "@tanstack/react-query": "^5.56.0",  
    "@tanstack/react-table": "^8.20.0",  
    "zustand": "^4.5.0",

    "react-map-gl": "^7.1.0",  
    "mapbox-gl": "^3.0.0",  
    "@mapbox/mapbox-gl-draw": "^1.4.0",  
    "supercluster": "^8.0.1",  
    "@types/supercluster": "^7.1.3",

    "recharts": "^2.12.0",

    "class-variance-authority": "^0.7.0",  
    "clsx": "^2.1.0",  
    "tailwind-merge": "^2.5.0",  
    "tailwindcss-animate": "^1.0.7",  
    "@radix-ui/react-dialog": "^1.1.0",  
    "@radix-ui/react-dropdown-menu": "^2.1.0",  
    "@radix-ui/react-select": "^2.1.0",  
    "@radix-ui/react-slot": "^1.1.0",  
    "@radix-ui/react-tooltip": "^1.1.0",  
    "@radix-ui/react-separator": "^1.1.0",  
    "lucide-react": "^0.441.0",  
    "sonner": "^1.5.0",

    "date-fns": "^3.6.0",  
    "papaparse": "^5.4.1",  
    "@types/papaparse": "^5.3.14"  
  },  
  "devDependencies": {  
    "@types/node": "^22.0.0",  
    "@types/react": "^19.0.0",  
    "@types/react-dom": "^19.0.0",  
    "@types/mapbox-gl": "^3.0.0",  
    "typescript": "^5.6.0",  
    "tailwindcss": "^3.4.0",  
    "postcss": "^8.4.0",  
    "autoprefixer": "^10.4.0",  
    "eslint": "^9.0.0",  
    "eslint-config-next": "^15.0.0",  
    "@typescript-eslint/eslint-plugin": "^8.0.0",  
    "vitest": "^2.1.0",  
    "@testing-library/react": "^16.0.0",  
    "@testing-library/user-event": "^14.5.0"  
  }  
}

### **4.3 Shadcn/UI Initialization**

Run the following to initialize shadcn/ui. **Do not manually edit files in `components/ui/`.**

npx shadcn@latest init

\# Select: TypeScript, App Router, dark mode (class strategy)  
\# Tailwind CSS config path: tailwind.config.ts  
\# Components directory: components/ui

\# Install components used in this project:  
npx shadcn@latest add button card dialog dropdown-menu input \\  
  label select separator sheet skeleton table badge \\  
  tooltip popover command scroll-area avatar switch

---

## **5\. Data Architecture & Database Schema**

### **5.1 Entity Relationship Diagram**

erDiagram  
    ORGANIZATIONS {  
        uuid id PK  
        text name  
        text slug  
        text plan "free|pro|enterprise"  
        jsonb settings  
        timestamp created\_at  
    }

    PROFILES {  
        uuid id PK "refs auth.users"  
        uuid org\_id FK  
        text full\_name  
        text avatar\_url  
        text role "super\_admin|dispatcher|volunteer"  
        boolean is\_active  
        timestamp created\_at  
    }

    INCIDENTS {  
        uuid id PK  
        uuid org\_id FK  
        text message\_raw  
        text category "medical|shelter|food|rescue|other"  
        integer urgency "1–5"  
        text status "open|assigned|in\_progress|resolved|closed"  
        float8 latitude  
        float8 longitude  
        text location\_name  
        text reporter\_phone  
        uuid assigned\_to FK  
        uuid dispatched\_by FK  
        timestamp reported\_at  
        timestamp assigned\_at  
        timestamp resolved\_at  
        jsonb metadata  
    }

    DISPATCH\_ROUTES {  
        uuid id PK  
        uuid incident\_id FK  
        uuid volunteer\_id FK  
        jsonb route\_geometry "GeoJSON LineString"  
        integer eta\_seconds  
        float8 distance\_meters  
        text status "pending|en\_route|arrived"  
        timestamp created\_at  
    }

    GEOFENCES {  
        uuid id PK  
        uuid org\_id FK  
        text name  
        jsonb geometry "GeoJSON Polygon"  
        text color  
        boolean is\_active  
        timestamp created\_at  
    }

    ORGANIZATIONS ||--o{ PROFILES : "has many"  
    ORGANIZATIONS ||--o{ INCIDENTS : "owns"  
    ORGANIZATIONS ||--o{ GEOFENCES : "defines"  
    PROFILES ||--o{ INCIDENTS : "assigned\_to"  
    INCIDENTS ||--o{ DISPATCH\_ROUTES : "has"  
    PROFILES ||--o{ DISPATCH\_ROUTES : "volunteer"

### **5.2 Supabase Type Generation**

After running migrations, generate TypeScript types and commit them:

npx supabase gen types typescript \--project-id YOUR\_PROJECT\_ID \> lib/supabase/types.ts

**Strict rule:** All database queries must use the generated `Database` type. No raw string column names.

### **5.3 Required Postgres Functions & Triggers**

\-- Function: auto-set org\_id from authenticated user on INSERT  
CREATE OR REPLACE FUNCTION set\_org\_id()  
RETURNS TRIGGER AS $$  
BEGIN  
  NEW.org\_id := (SELECT org\_id FROM profiles WHERE id \= auth.uid());  
  RETURN NEW;  
END;  
$$ LANGUAGE plpgsql SECURITY DEFINER;

\-- Apply to incidents table  
CREATE TRIGGER incidents\_set\_org\_id  
  BEFORE INSERT ON incidents  
  FOR EACH ROW EXECUTE FUNCTION set\_org\_id();

\-- Function: update timestamps  
CREATE OR REPLACE FUNCTION update\_updated\_at()  
RETURNS TRIGGER AS $$  
BEGIN  
  NEW.updated\_at := NOW();  
  RETURN NEW;  
END;  
$$ LANGUAGE plpgsql;

---

## **6\. Authentication & RBAC System**

### **6.1 Role Definitions**

// types/rbac.ts

export type UserRole \= 'super\_admin' | 'dispatcher' | 'volunteer';

export const PERMISSIONS \= {  
  super\_admin: {  
    canManageTeam: true,  
    canManageOrg: true,  
    canViewAnalytics: true,  
    canDispatch: true,  
    canDrawGeofences: true,  
    canExportData: true,  
    canDeleteIncidents: true,  
  },  
  dispatcher: {  
    canManageTeam: false,  
    canManageOrg: false,  
    canViewAnalytics: true,  
    canDispatch: true,  
    canDrawGeofences: false,  
    canExportData: true,  
    canDeleteIncidents: false,  
  },  
  volunteer: {  
    canManageTeam: false,  
    canManageOrg: false,  
    canViewAnalytics: false,  
    canDispatch: false,  
    canDrawGeofences: false,  
    canExportData: false,  
    canDeleteIncidents: false,  
  },  
} as const satisfies Record\<UserRole, Record\<string, boolean\>\>;

export type Permission \= keyof (typeof PERMISSIONS)\['super\_admin'\];

export function can(role: UserRole, permission: Permission): boolean {  
  return PERMISSIONS\[role\]\[permission\];  
}

### **6.2 Role-Based UX Flows**

| Feature | Super Admin | Dispatcher | Volunteer |
| ----- | ----- | ----- | ----- |
| Analytics Dashboard | ✅ Full access | ✅ Full access | ❌ Hidden in nav |
| Map View | ✅ All pins \+ geofence draw | ✅ All pins | ✅ Assigned pins only |
| Incidents Table | ✅ All \+ delete | ✅ All \+ export | ✅ Assigned only |
| Dispatch Panel | ✅ | ✅ | ❌ |
| Team Settings | ✅ | ❌ Redirected | ❌ Redirected |
| Geofence Drawing | ✅ | ❌ View only | ❌ Hidden |

### **6.3 Middleware Guard**

// middleware.ts  
import { createServerClient } from '@supabase/ssr';  
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {  
  let supabaseResponse \= NextResponse.next({ request });

  const supabase \= createServerClient(  
    process.env.NEXT\_PUBLIC\_SUPABASE\_URL\!,  
    process.env.NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY\!,  
    {  
      cookies: {  
        getAll() { return request.cookies.getAll(); },  
        setAll(cookiesToSet) {  
          cookiesToSet.forEach(({ name, value, options }) \=\>  
            supabaseResponse.cookies.set(name, value, options)  
          );  
        },  
      },  
    }  
  );

  const { data: { user } } \= await supabase.auth.getUser();

  const isAuthRoute \= request.nextUrl.pathname.startsWith('/login') ||  
                      request.nextUrl.pathname.startsWith('/onboarding');

  if (\!user && \!isAuthRoute) {  
    return NextResponse.redirect(new URL('/login', request.url));  
  }

  if (user && isAuthRoute) {  
    return NextResponse.redirect(new URL('/overview', request.url));  
  }

  return supabaseResponse;  
}

export const config \= {  
  matcher: \['/((?\!\_next/static|\_next/image|favicon.ico|api/webhooks).\*)'\],  
};

### **6.4 Permission Gate Component**

// components/shared/PermissionGate.tsx  
'use client';

import { useUserRole } from '@/lib/queries/useOrganization';  
import { can, type Permission } from '@/types/rbac';

interface Props {  
  permission: Permission;  
  fallback?: React.ReactNode;  
  children: React.ReactNode;  
}

export function PermissionGate({ permission, fallback \= null, children }: Props) {  
  const { role } \= useUserRole();

  if (\!role || \!can(role, permission)) {  
    return \<\>{fallback}\</\>;  
  }

  return \<\>{children}\</\>;  
}

---

## **7\. State Management Architecture**

Two distinct state categories: **server state** (owned by TanStack Query) and **client/UI state** (owned by Zustand). These must never be mixed.

┌──────────────────────────────────────────────────────────┐  
│                     State Boundary                       │  
│                                                          │  
│  SERVER STATE (TanStack Query)                           │  
│  ─────────────────────────────                           │  
│  • incidents list & pagination                           │  
│  • analytics aggregates                                  │  
│  • team members                                          │  
│  • organization settings                                 │  
│                                                          │  
│  CLIENT/UI STATE (Zustand)                               │  
│  ─────────────────────────────                           │  
│  • map viewport (center, zoom, bearing)                  │  
│  • selected incident ID (for detail panel)               │  
│  • active filter set (category, urgency, date range)     │  
│  • sidebar collapsed state                               │  
│  • active geofence polygons (draw state)                 │  
│  • dispatch route geometry (ephemeral)                   │  
└──────────────────────────────────────────────────────────┘

### **7.1 TanStack Query Setup**

// app/layout.tsx (root)  
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

function makeQueryClient() {  
  return new QueryClient({  
    defaultOptions: {  
      queries: {  
        staleTime: 60 \* 1000,         // 1 minute  
        gcTime: 5 \* 60 \* 1000,        // 5 minutes (formerly cacheTime)  
        retry: 2,  
        refetchOnWindowFocus: false,  // Realtime handles live updates  
      },  
    },  
  });  
}

### **7.2 TanStack Query Key Conventions**

All query keys must follow this strict hierarchy to ensure targeted cache invalidation:

// lib/queries/keys.ts  
export const queryKeys \= {  
  incidents: {  
    all: \['incidents'\] as const,  
    list: (filters: IncidentFilters) \=\> \['incidents', 'list', filters\] as const,  
    detail: (id: string) \=\> \['incidents', 'detail', id\] as const,  
  },  
  analytics: {  
    overview: (dateRange: DateRange) \=\> \['analytics', 'overview', dateRange\] as const,  
    heatmap: (month: string) \=\> \['analytics', 'heatmap', month\] as const,  
  },  
  organization: {  
    current: \['organization', 'current'\] as const,  
    team: \['organization', 'team'\] as const,  
  },  
} as const;

### **7.3 Zustand Map Store**

// lib/stores/useMapStore.ts  
import { create } from 'zustand';  
import { immer } from 'zustand/middleware/immer';  
import type { ViewState } from 'react-map-gl';  
import type { Incident } from '@/types/database';

interface MapState {  
  viewport: Partial\<ViewState\>;  
  selectedIncidentId: string | null;  
  liveIncidents: Incident\[\];       // Updated by Realtime channel  
  activeGeofences: GeoJSON.Feature\<GeoJSON.Polygon\>\[\];  
  routeGeometry: GeoJSON.LineString | null;

  actions: {  
    setViewport: (viewport: Partial\<ViewState\>) \=\> void;  
    selectIncident: (id: string | null) \=\> void;  
    addLiveIncident: (incident: Incident) \=\> void;  
    setRouteGeometry: (geometry: GeoJSON.LineString | null) \=\> void;  
  };  
}

export const useMapStore \= create\<MapState\>()(  
  immer((set) \=\> ({  
    viewport: { longitude: 77.5946, latitude: 12.9716, zoom: 11 }, // Bengaluru default  
    selectedIncidentId: null,  
    liveIncidents: \[\],  
    activeGeofences: \[\],  
    routeGeometry: null,

    actions: {  
      setViewport: (viewport) \=\> set((state) \=\> { state.viewport \= viewport; }),  
      selectIncident: (id) \=\> set((state) \=\> { state.selectedIncidentId \= id; }),  
      addLiveIncident: (incident) \=\> set((state) \=\> {  
        const exists \= state.liveIncidents.some(i \=\> i.id \=== incident.id);  
        if (\!exists) state.liveIncidents.unshift(incident);  
      }),  
      setRouteGeometry: (geometry) \=\> set((state) \=\> { state.routeGeometry \= geometry; }),  
    },  
  }))  
);

### **7.4 Zustand Filter Store**

// lib/stores/useFilterStore.ts  
import { create } from 'zustand';  
import { persist } from 'zustand/middleware';

export interface IncidentFilters {  
  categories: string\[\];  
  urgencyMin: number;  
  urgencyMax: number;  
  status: string\[\];  
  dateFrom: string | null;  
  dateTo: string | null;  
  searchQuery: string;  
}

const DEFAULT\_FILTERS: IncidentFilters \= {  
  categories: \[\],  
  urgencyMin: 1,  
  urgencyMax: 5,  
  status: \[\],  
  dateFrom: null,  
  dateTo: null,  
  searchQuery: '',  
};

interface FilterState {  
  filters: IncidentFilters;  
  setFilter: \<K extends keyof IncidentFilters\>(key: K, value: IncidentFilters\[K\]) \=\> void;  
  resetFilters: () \=\> void;  
}

export const useFilterStore \= create\<FilterState\>()(  
  persist(  
    (set) \=\> ({  
      filters: DEFAULT\_FILTERS,  
      setFilter: (key, value) \=\> set((state) \=\> ({  
        filters: { ...state.filters, \[key\]: value },  
      })),  
      resetFilters: () \=\> set({ filters: DEFAULT\_FILTERS }),  
    }),  
    { name: 'impactlens-filters' }  
  )  
);

---

## **8\. Feature Modules — Detailed Specifications**

### **8.1 Application Shell & Navigation**

#### **Architecture**

The shell is a **React Server Component layout** (`app/(dashboard)/layout.tsx`) that renders the `AppShell` client component. The sidebar collapse state is persisted in `useUIStore` (Zustand) and synced to localStorage.

// components/shell/Sidebar.tsx (key logic)  
'use client';

import { useUIStore } from '@/lib/stores/useUIStore';  
import { useUserRole } from '@/lib/queries/useOrganization';  
import { can } from '@/types/rbac';  
import { SidebarNav } from './SidebarNav';

const NAV\_ITEMS \= \[  
  { href: '/overview',   label: 'Overview',   icon: 'LayoutDashboard', permission: 'canViewAnalytics' },  
  { href: '/map',        label: 'Live Map',    icon: 'Map',             permission: null },  
  { href: '/incidents',  label: 'Incidents',   icon: 'AlertTriangle',   permission: null },  
  { href: '/dispatch',   label: 'Dispatch',    icon: 'Navigation',      permission: 'canDispatch' },  
  { href: '/settings',   label: 'Settings',    icon: 'Settings',        permission: 'canManageOrg' },  
\] as const;

#### **Responsive Behavior**

* **Desktop (≥1024px):** Fixed left sidebar, 64px collapsed / 240px expanded. Main content adjusts via CSS Grid `grid-template-columns`.  
* **Tablet (768–1023px):** Sidebar is a slide-over `Sheet` (Radix). Triggered by hamburger in `TopBar`.  
* **Mobile (\<768px):** Bottom navigation bar with icon-only items. Map becomes full-viewport.

#### **Collapsible Sidebar Implementation**

// CSS Grid approach in app/(dashboard)/layout.tsx  
\<div  
  className={cn(  
    "grid min-h-screen transition-all duration-300",  
    isCollapsed  
      ? "grid-cols-\[64px\_1fr\]"  
      : "grid-cols-\[240px\_1fr\]"  
  )}  
\>  
  \<Sidebar /\>  
  \<main className="overflow-auto"\>{children}\</main\>  
\</div\>

---

### **8.2 Analytics Command Center**

#### **Page: `/overview`**

This is the primary data overview screen. It must load with skeleton states before data resolves.

**Layout Grid:**

┌──────────┬──────────┬──────────┬──────────┐  
│ Stat Card│ Stat Card│ Stat Card│ Stat Card│  ← Row 1: KPI cards  
│ Total    │ Open     │ Avg Resp │ Critical  │  
└──────────┴──────────┴──────────┴──────────┘  
┌────────────────────────┬───────────────────┐  
│ Urgency Trend Chart    │ Category Breakdown│  ← Row 2: Charts  
│ (Line \- Recharts)      │ (Pie \- Recharts)  │  
└────────────────────────┴───────────────────┘  
┌───────────────────────────────────────────┐  
│ Incident Heatmap (historical frequency)   │  ← Row 3: Full width  
└───────────────────────────────────────────┘  
┌───────────────────────────────────────────┐  
│ Response Time by Category (Bar Chart)     │  ← Row 4: Full width  
└───────────────────────────────────────────┘

#### **KPI Stat Cards**

// components/analytics/StatCard.tsx  
interface StatCardProps {  
  title: string;  
  value: string | number;  
  delta?: { value: number; label: string };  
  icon: LucideIcon;  
  isLoading?: boolean;  
}

When `isLoading` is true, render a `<Skeleton>` from shadcn/ui matching the card's exact dimensions. **Never show partial data.**

#### **Urgency Trend Chart**

// Use Recharts ResponsiveContainer \+ LineChart  
// Data shape: Array\<{ date: string; urgency\_1: number; urgency\_2: number; ... urgency\_5: number }\>  
// Color scale: urgency 1 → green (\#22c55e), ..., urgency 5 → red (\#ef4444)  
// Include a brush (zoom) control for date range selection

#### **Historical Heatmap**

Implement a calendar-style heatmap using a CSS Grid approach (not a library). Each cell represents one day; color intensity maps to incident count. Clicking a cell filters the incidents table.

// components/analytics/IncidentHeatmap.tsx  
// Grid: 53 columns (weeks) × 7 rows (days)  
// Color: use Tailwind arbitrary values based on count buckets  
// Tooltip: shadcn Tooltip showing date \+ count on hover  
// onClick: setFilter('dateFrom', ...) in useFilterStore

---

### **8.3 Geospatial Map Engine**

#### **Page: `/map`**

The map is the operational heart of ImpactLens. This module has the most complexity and must be wrapped in an `ErrorBoundary`.

#### **Core Map Component**

// components/map/MapEngine.tsx  
'use client';

import Map, { Source, Layer, type MapRef } from 'react-map-gl';  
import 'mapbox-gl/dist/mapbox-gl.css';  
import { useRef, useCallback } from 'react';  
import { ClusterLayer } from './ClusterLayer';  
import { RouteLayer } from './RouteLayer';  
import { GeofenceDrawTool } from './GeofenceDrawTool';  
import { useMapStore } from '@/lib/stores/useMapStore';  
import { useIncidentChannel } from '@/lib/realtime/useIncidentChannel';

export function MapEngine() {  
  const mapRef \= useRef\<MapRef\>(null);  
  const { viewport, actions } \= useMapStore();

  // Subscribe to Supabase Realtime  
  useIncidentChannel();

  return (  
    \<Map  
      ref={mapRef}  
      mapboxApiAccessToken={process.env.NEXT\_PUBLIC\_MAPBOX\_TOKEN}  
      mapStyle="mapbox://styles/mapbox/dark-v11"  
      {...viewport}  
      onMove={(evt) \=\> actions.setViewport(evt.viewState)}  
      style={{ width: '100%', height: '100%' }}  
    \>  
      \<ClusterLayer /\>  
      \<RouteLayer /\>  
      \<GeofenceDrawTool /\>  
      \<MapControls mapRef={mapRef} /\>  
    \</Map\>  
  );  
}

#### **Map Page Layout**

// app/(dashboard)/map/page.tsx  
// Layout: full-viewport map with an absolutely-positioned sidebar panel  
// Sidebar panel: scrollable list of live incidents (urgency, distance, category)  
// Panel is collapsible on mobile

#### **Incident Sidebar Panel (Live Feed)**

// Key behavior:  
// 1\. Sorted by urgency DESC, then by reported\_at DESC  
// 2\. New incidents animate in with a slide+fade (use CSS animation, not a library)  
// 3\. Clicking an incident flies the map to that location (mapRef.flyTo)  
// 4\. Urgency score displayed as colored badge: 5 \= red, 4 \= orange, 3 \= yellow, 2 \= blue, 1 \= green  
// 5\. Distance calculated client-side using haversine from user's current location (navigator.geolocation)

---

### **8.4 Request Data Grid**

#### **Page: `/incidents`**

A production-grade table built with **TanStack Table v8**. This is the primary data management interface for dispatchers.

#### **Column Definitions**

// components/incidents/IncidentTableColumns.tsx  
import { createColumnHelper } from '@tanstack/react-table';  
import type { Incident } from '@/types/database';

const columnHelper \= createColumnHelper\<Incident\>();

export const incidentColumns \= \[  
  columnHelper.display({  
    id: 'select',  
    header: ({ table }) \=\> \<Checkbox ... /\>,   // Bulk selection  
    cell: ({ row }) \=\> \<Checkbox ... /\>,  
  }),  
  columnHelper.accessor('urgency', {  
    header: 'Urgency',  
    cell: ({ getValue }) \=\> \<UrgencyBadge score={getValue()} /\>,  
    sortingFn: 'basic',  
    filterFn: 'inNumberRange',  
  }),  
  columnHelper.accessor('category', {  
    header: 'Category',  
    cell: ({ getValue }) \=\> \<CategoryBadge category={getValue()} /\>,  
    filterFn: 'arrIncludesSome',  
  }),  
  columnHelper.accessor('status', {  
    header: 'Status',  
    cell: ({ row, getValue }) \=\> (  
      \<PermissionGate permission="canDispatch"\>  
        \<StatusSelect incidentId={row.original.id} current={getValue()} /\>  
      \</PermissionGate\>  
    ),  
  }),  
  columnHelper.accessor('location\_name', { header: 'Location' }),  
  columnHelper.accessor('reported\_at', {  
    header: 'Reported',  
    cell: ({ getValue }) \=\> formatDistanceToNow(new Date(getValue())),  
    sortingFn: 'datetime',  
  }),  
  columnHelper.accessor('assigned\_to', {  
    header: 'Assigned To',  
    cell: ({ getValue }) \=\> \<AssigneeCell userId={getValue()} /\>,  
  }),  
  columnHelper.display({  
    id: 'actions',  
    cell: ({ row }) \=\> \<IncidentRowActions incident={row.original} /\>,  
  }),  
\];

#### **Table Features Checklist**

* \[x\] Column sorting (click header, shift+click for multi-sort)  
* \[x\] Server-side pagination (page size: 25/50/100)  
* \[x\] Column visibility toggle (hide/show columns via dropdown)  
* \[x\] Global search (debounced 300ms, queries `message_raw` \+ `location_name`)  
* \[x\] Multi-column filtering (category multi-select, urgency range slider, status multi-select, date range picker)  
* \[x\] Row selection (checkbox, select all on page, select all matching)  
* \[x\] Bulk actions: assign, change status, export selection  
* \[x\] CSV export (selected rows or full filtered result set)  
* \[x\] Sticky header on scroll  
* \[x\] Loading skeleton (10 placeholder rows with animated shimmer)  
* \[x\] Empty state with contextual message based on active filters

#### **CSV Export Implementation**

// lib/utils/csv.ts  
import Papa from 'papaparse';

export function exportIncidentsToCsv(incidents: Incident\[\], filename: string) {  
  const EXPORT\_FIELDS: (keyof Incident)\[\] \= \[  
    'id', 'category', 'urgency', 'status',  
    'location\_name', 'latitude', 'longitude',  
    'reporter\_phone', 'reported\_at', 'resolved\_at',  
  \];

  const data \= incidents.map((i) \=\>  
    Object.fromEntries(EXPORT\_FIELDS.map((f) \=\> \[f, i\[f\]\]))  
  );

  const csv \= Papa.unparse(data);  
  const blob \= new Blob(\[csv\], { type: 'text/csv;charset=utf-8;' });  
  const url \= URL.createObjectURL(blob);  
  const link \= document.createElement('a');  
  link.href \= url;  
  link.download \= \`${filename}-${new Date().toISOString().split('T')\[0\]}.csv\`;  
  link.click();  
  URL.revokeObjectURL(url);  
}

---

### **8.5 Real-Time Pipeline**

#### **Supabase Realtime Hook**

This hook is the bridge between Supabase's Postgres CDC and the Zustand map store. It must be mounted at the `/map` page level only.

// lib/realtime/useIncidentChannel.ts  
'use client';

import { useEffect } from 'react';  
import { createClient } from '@/lib/supabase/client';  
import { useMapStore } from '@/lib/stores/useMapStore';  
import { useQueryClient } from '@tanstack/react-query';  
import { queryKeys } from '@/lib/queries/keys';  
import { toast } from 'sonner';  
import type { Incident } from '@/types/database';

export function useIncidentChannel() {  
  const { actions } \= useMapStore();  
  const queryClient \= useQueryClient();  
  const supabase \= createClient();

  useEffect(() \=\> {  
    const channel \= supabase  
      .channel('incidents-live')  
      .on(  
        'postgres\_changes',  
        { event: 'INSERT', schema: 'public', table: 'incidents' },  
        (payload) \=\> {  
          const incident \= payload.new as Incident;

          // 1\. Update Zustand for instant map pin  
          actions.addLiveIncident(incident);

          // 2\. Invalidate TanStack Query cache for table \+ analytics  
          queryClient.invalidateQueries({ queryKey: queryKeys.incidents.all });  
          queryClient.invalidateQueries({ queryKey: \['analytics'\] });

          // 3\. Toast notification  
          toast(\`New ${incident.category} incident\`, {  
            description: \`Urgency ${incident.urgency}/5 — ${incident.location\_name}\`,  
            action: {  
              label: 'View on Map',  
              onClick: () \=\> actions.selectIncident(incident.id),  
            },  
          });  
        }  
      )  
      .subscribe();

    return () \=\> {  
      supabase.removeChannel(channel);  
    };  
  }, \[actions, queryClient, supabase\]);  
}

---

## **9\. Advanced Geospatial Capabilities**

### **9.1 Marker Clustering with Supercluster**

// components/map/ClusterLayer.tsx  
'use client';

import { useCallback, useMemo } from 'react';  
import { Source, Layer, useMap } from 'react-map-gl';  
import Supercluster from 'supercluster';  
import { useMapStore } from '@/lib/stores/useMapStore';  
import { useIncidents } from '@/lib/queries/useIncidents';

export function ClusterLayer() {  
  const { viewport } \= useMapStore();  
  const { data: incidents \= \[\] } \= useIncidents();

  const supercluster \= useMemo(() \=\> {  
    const sc \= new Supercluster({ radius: 60, maxZoom: 16 });  
    sc.load(  
      incidents.map((i) \=\> ({  
        type: 'Feature',  
        geometry: { type: 'Point', coordinates: \[i.longitude, i.latitude\] },  
        properties: { id: i.id, urgency: i.urgency, category: i.category },  
      }))  
    );  
    return sc;  
  }, \[incidents\]);

  const clusters \= useMemo(() \=\> {  
    const bounds \= \[-180, \-85, 180, 85\] as \[number, number, number, number\];  
    return supercluster.getClusters(bounds, Math.floor(viewport.zoom ?? 11));  
  }, \[supercluster, viewport.zoom\]);

  // Render as Mapbox GL Source \+ Layer for GPU-accelerated rendering  
  const geojson: GeoJSON.FeatureCollection \= {  
    type: 'FeatureCollection',  
    features: clusters,  
  };

  return (  
    \<Source id="incidents-cluster" type="geojson" data={geojson} cluster={false}\>  
      {/\* Cluster circles \*/}  
      \<Layer  
        id="cluster-circle"  
        type="circle"  
        filter={\['has', 'point\_count'\]}  
        paint={{  
          'circle-color': \['step', \['get', 'point\_count'\], '\#22c55e', 10, '\#f59e0b', 30, '\#ef4444'\],  
          'circle-radius': \['step', \['get', 'point\_count'\], 20, 10, 30, 30, 40\],  
          'circle-opacity': 0.85,  
        }}  
      /\>  
      {/\* Cluster count labels \*/}  
      \<Layer  
        id="cluster-count"  
        type="symbol"  
        filter={\['has', 'point\_count'\]}  
        layout={{ 'text-field': '{point\_count\_abbreviated}', 'text-size': 13 }}  
        paint={{ 'text-color': '\#ffffff' }}  
      /\>  
      {/\* Individual incident pins (color by urgency) \*/}  
      \<Layer  
        id="unclustered-point"  
        type="circle"  
        filter={\['\!', \['has', 'point\_count'\]\]}  
        paint={{  
          'circle-color': \[  
            'match', \['get', 'urgency'\],  
            5, '\#ef4444', 4, '\#f97316', 3, '\#eab308', 2, '\#3b82f6', '\#22c55e',  
          \],  
          'circle-radius': 10,  
          'circle-stroke-color': '\#ffffff',  
          'circle-stroke-width': 2,  
        }}  
      /\>  
    \</Source\>  
  );  
}

### **9.2 Routing & Dispatch Layer**

// lib/mapbox/routing.ts  
const MAPBOX\_DIRECTIONS\_BASE \= 'https://api.mapbox.com/directions/v5/mapbox/driving';

export async function fetchRoute(  
  origin: \[number, number\],  
  destination: \[number, number\]  
): Promise\<{ geometry: GeoJSON.LineString; duration: number; distance: number }\> {  
  const coords \= \`${origin.join(',')};${destination.join(',')}\`;  
  const url \= \`${MAPBOX\_DIRECTIONS\_BASE}/${coords}?geometries=geojson\&access\_token=${process.env.NEXT\_PUBLIC\_MAPBOX\_TOKEN}\`;

  const res \= await fetch(url);  
  if (\!res.ok) throw new Error('Failed to fetch route');

  const data \= await res.json();  
  const route \= data.routes\[0\];

  return {  
    geometry: route.geometry,  
    duration: route.duration,   // seconds  
    distance: route.distance,   // meters  
  };  
}

// components/map/RouteLayer.tsx  
import { Source, Layer } from 'react-map-gl';  
import { useMapStore } from '@/lib/stores/useMapStore';

export function RouteLayer() {  
  const { routeGeometry } \= useMapStore();

  if (\!routeGeometry) return null;

  return (  
    \<Source id="route" type="geojson" data={{ type: 'Feature', geometry: routeGeometry, properties: {} }}\>  
      \<Layer  
        id="route-line"  
        type="line"  
        layout={{ 'line-join': 'round', 'line-cap': 'round' }}  
        paint={{  
          'line-color': '\#3b82f6',  
          'line-width': 4,  
          'line-dasharray': \[2, 1\],  
        }}  
      /\>  
    \</Source\>  
  );  
}

### **9.3 Geofencing — Draw Tool**

// components/map/GeofenceDrawTool.tsx  
'use client';

import { useEffect, useRef } from 'react';  
import { useControl } from 'react-map-gl';  
import MapboxDraw from '@mapbox/mapbox-gl-draw';  
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';  
import { useMapStore } from '@/lib/stores/useMapStore';  
import { can } from '@/types/rbac';  
import { useUserRole } from '@/lib/queries/useOrganization';

export function GeofenceDrawTool() {  
  const { role } \= useUserRole();  
  const { actions } \= useMapStore();

  // Only Super Admins can draw geofences  
  if (\!role || \!can(role, 'canDrawGeofences')) return null;

  const draw \= useControl(  
    () \=\> new MapboxDraw({  
      displayControlsDefault: false,  
      controls: { polygon: true, trash: true },  
    }),  
    {  
      position: 'top-left',  
    }  
  );

  // Listen for draw events and persist to Supabase  
  useEffect(() \=\> {  
    const map \= draw.getMap?.();  
    if (\!map) return;

    const onDrawCreate \= async (e: { features: GeoJSON.Feature\[\] }) \=\> {  
      for (const feature of e.features) {  
        if (feature.geometry.type \!== 'Polygon') continue;  
        // Save to Supabase geofences table via server action  
        await saveGeofence(feature.geometry);  
        actions.addGeofence(feature);  
      }  
    };

    map.on('draw.create', onDrawCreate);  
    return () \=\> { map.off('draw.create', onDrawCreate); };  
  }, \[draw, actions\]);

  return null;  
}

---

## **10\. Mobile Responsiveness Specification**

Field dispatchers and volunteers often work on tablets (768–1024px) or phones. The following breakpoint behaviors are mandatory.

### **10.1 Breakpoint Map**

| Breakpoint | Range | Primary Interface Change |
| ----- | ----- | ----- |
| `sm` | \< 640px | Mobile phone: bottom nav bar, single column layout |
| `md` | 640–767px | Large phone / small tablet: stacked layout, sheet sidebar |
| `lg` | 768–1023px | Tablet: sheet sidebar, visible map \+ reduced sidebar panel |
| `xl` | ≥ 1024px | Desktop: fixed sidebar, full feature layout |

### **10.2 Map Page — Tablet Behavior**

// On tablets (lg), the incident sidebar panel slides over the map  
// (not beside it) to maximize map real estate.  
// Implement using shadcn Sheet with side="left" on lg, inline panel on xl+

const isTablet \= useMediaQuery('(max-width: 1023px)');

return isTablet ? (  
  \<Sheet open={panelOpen} onOpenChange={setPanelOpen}\>  
    \<SheetTrigger asChild\>  
      \<Button className="absolute top-4 left-4 z-10"\>  
        \<List className="h-4 w-4 mr-2" /\> Incidents  
      \</Button\>  
    \</SheetTrigger\>  
    \<SheetContent side="left" className="w-\[360px\]"\>  
      \<IncidentSidebarPanel /\>  
    \</SheetContent\>  
  \</Sheet\>  
) : (  
  \<div className="absolute left-0 top-0 h-full w-\[360px\]"\>  
    \<IncidentSidebarPanel /\>  
  \</div\>  
);

### **10.3 Data Grid — Mobile Behavior**

* On `sm/md`: Hide non-essential columns (assigned\_to, location\_name). Show urgency, category, status, and action button only.  
* Implement column visibility control that persists to localStorage.  
* Row tap opens a full-screen `Sheet` detail view rather than an inline expansion.

### **10.4 Touch Targets**

All interactive elements must meet a minimum touch target size of **44×44px** on mobile. Use Tailwind's `min-h-11 min-w-11` utilities as a baseline.

---

## **11\. Error Handling & Resilience**

### **11.1 Error Boundary Placement**

Error Boundaries must be placed at each of these boundaries. A crash in one must not propagate to others.

app/(dashboard)/layout.tsx  
├── \<ErrorBoundary name="shell"\>             ← Catches sidebar/topbar crashes  
│   ├── \<Sidebar /\>  
│   └── \<TopBar /\>  
│  
└── \<main\>  
    ├── overview/page.tsx  
    │   └── \<ErrorBoundary name="analytics"\> ← Catches chart render failures  
    │  
    ├── map/page.tsx  
    │   └── \<ErrorBoundary name="map"        ← CRITICAL: Mapbox hydration failures  
    │         fallback={\<MapFallback /\>}\>  
    │       \<MapEngine /\>  
    │     \</ErrorBoundary\>  
    │  
    └── incidents/page.tsx  
        └── \<ErrorBoundary name="grid"\>      ← Catches table render failures

### **11.2 Error Boundary Implementation**

// components/shared/ErrorBoundary.tsx  
'use client';

import React from 'react';  
import { AlertTriangle, RefreshCw } from 'lucide-react';  
import { Button } from '@/components/ui/button';

interface Props {  
  name: string;  
  children: React.ReactNode;  
  fallback?: React.ReactNode;  
}

interface State {  
  hasError: boolean;  
  error: Error | null;  
}

export class ErrorBoundary extends React.Component\<Props, State\> {  
  constructor(props: Props) {  
    super(props);  
    this.state \= { hasError: false, error: null };  
  }

  static getDerivedStateFromError(error: Error): State {  
    return { hasError: true, error };  
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {  
    // TODO: Send to error monitoring (Sentry, etc.)  
    console.error(\`\[ErrorBoundary:${this.props.name}\]\`, error, info);  
  }

  render() {  
    if (this.state.hasError) {  
      if (this.props.fallback) return this.props.fallback;

      return (  
        \<div className="flex flex-col items-center justify-center h-full min-h-\[200px\] gap-4 p-8"\>  
          \<AlertTriangle className="h-10 w-10 text-destructive" /\>  
          \<div className="text-center"\>  
            \<p className="font-semibold"\>Something went wrong\</p\>  
            \<p className="text-sm text-muted-foreground mt-1"\>  
              The {this.props.name} module encountered an error.  
            \</p\>  
          \</div\>  
          \<Button  
            variant="outline"  
            size="sm"  
            onClick={() \=\> this.setState({ hasError: false, error: null })}  
          \>  
            \<RefreshCw className="h-4 w-4 mr-2" /\>  
            Try Again  
          \</Button\>  
        \</div\>  
      );  
    }

    return this.props.children;  
  }  
}

### **11.3 Map Hydration Fallback**

The Mapbox GL JS library requires WebGL. If the user's browser does not support it, render this fallback instead of crashing.

// components/map/MapFallback.tsx  
export function MapFallback() {  
  return (  
    \<div className="h-full flex flex-col items-center justify-center gap-3 bg-muted/30 rounded-lg"\>  
      \<Map className="h-12 w-12 text-muted-foreground" /\>  
      \<div className="text-center"\>  
        \<p className="font-medium"\>Map unavailable\</p\>  
        \<p className="text-sm text-muted-foreground"\>  
          Your browser may not support WebGL, which is required for the live map.  
        \</p\>  
      \</div\>  
      \<Button variant="outline" asChild\>  
        \<a href="/incidents"\>View Incidents Table Instead\</a\>  
      \</Button\>  
    \</div\>  
  );  
}

### **11.4 Loading State Standards**

**Rule:** Every data-dependent component must render a skeleton that matches its exact layout before data loads. Never show a spinner in place of content that has a predictable shape.

// components/analytics/StatCard.tsx — skeleton version  
function StatCardSkeleton() {  
  return (  
    \<div className="rounded-lg border p-6 space-y-3"\>  
      \<Skeleton className="h-4 w-24" /\>  
      \<Skeleton className="h-9 w-16" /\>  
      \<Skeleton className="h-3 w-32" /\>  
    \</div\>  
  );  
}

// Usage (always export alongside the real component)  
export { StatCardSkeleton };

---

## **12\. Performance & Code Quality Standards**

### **12.1 TypeScript Configuration**

// tsconfig.json — enforce strict mode, no exceptions  
{  
  "compilerOptions": {  
    "strict": true,  
    "noUncheckedIndexedAccess": true,  
    "exactOptionalPropertyTypes": true,  
    "noImplicitReturns": true,  
    "noFallthroughCasesInSwitch": true,  
    "forceConsistentCasingInFileNames": true  
  }  
}

### **12.2 ESLint Rules**

// .eslintrc.json additions  
{  
  "rules": {  
    "@typescript-eslint/no-explicit-any": "error",  
    "@typescript-eslint/no-non-null-assertion": "warn",  
    "@typescript-eslint/consistent-type-imports": "error",  
    "no-console": \["warn", { "allow": \["warn", "error"\] }\],  
    "react-hooks/exhaustive-deps": "error"  
  }  
}

### **12.3 Performance Rules**

* **`react-map-gl` must be dynamically imported** with `next/dynamic` and `ssr: false`. Mapbox GL accesses `window` at import time and will break SSR.

// app/(dashboard)/map/page.tsx  
import dynamic from 'next/dynamic';

const MapEngine \= dynamic(  
  () \=\> import('@/components/map/MapEngine').then((m) \=\> m.MapEngine),  
  {  
    ssr: false,  
    loading: () \=\> \<MapSkeleton /\>,  
  }  
);

* **Recharts charts** must also be dynamically imported to avoid bloating the initial JS bundle.  
* **Mapbox token** must be restricted in the Mapbox dashboard to your production domain. Never expose the secret key.  
* **Supabase queries** must use `.select()` with explicit column lists — never `select('*')` in production.  
* **TanStack Table** renders large datasets via virtual scrolling. Use `@tanstack/react-virtual` if row counts exceed 500\.

### **12.4 Naming Conventions**

| Item | Convention | Example |
| ----- | ----- | ----- |
| React components | PascalCase | `IncidentTable.tsx` |
| Custom hooks | camelCase with `use` prefix | `useIncidents.ts` |
| Zustand stores | camelCase with `use` prefix | `useMapStore.ts` |
| Utility functions | camelCase | `formatUrgency.ts` |
| Types/Interfaces | PascalCase | `type IncidentStatus` |
| Tailwind class merging | Always use `cn()` util | `cn('base', conditional)` |
| Server actions | PascalCase verbs | `AssignIncident.ts` |

---

## **13\. Environment Configuration**

### **13.1 Required Environment Variables**

\# .env.example — commit this file, never .env.local

\# Supabase  
NEXT\_PUBLIC\_SUPABASE\_URL=https://your-project.supabase.co  
NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY=your-anon-key           \# Safe to expose (RLS enforces security)  
SUPABASE\_SERVICE\_ROLE\_KEY=your-service-role-key       \# Server-only. NEVER expose to client.

\# Mapbox  
NEXT\_PUBLIC\_MAPBOX\_TOKEN=pk.your-mapbox-token         \# Restrict to domain in Mapbox dashboard

\# AI Processing  
GEMINI\_API\_KEY=your-gemini-key                        \# Server-only

\# Twilio (WhatsApp webhook authentication)  
TWILIO\_AUTH\_TOKEN=your-twilio-token                   \# Server-only  
TWILIO\_ACCOUNT\_SID=your-account-sid                   \# Server-only

\# Application  
NEXT\_PUBLIC\_APP\_URL=https://impactlens.app

### **13.2 Variable Access Rules**

* Variables prefixed with `NEXT_PUBLIC_` are embedded into the client bundle at build time. They are visible to all users.  
* All secret keys (`SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `TWILIO_AUTH_TOKEN`) must only be accessed in `app/api/` route handlers or `lib/supabase/server.ts`.  
* Add a runtime check in `next.config.ts` to throw at build time if required server variables are missing.

---

## **14\. Testing Strategy**

### **14.1 Test Layers**

| Layer | Tool | Coverage Target |
| ----- | ----- | ----- |
| Unit tests | Vitest | Utility functions, RBAC logic, store actions |
| Component tests | Testing Library \+ Vitest | All shared components, permission gates |
| Integration tests | Testing Library | Data grid filtering, form submissions |
| E2E (future) | Playwright | Login flow, incident creation, dispatch |

### **14.2 Critical Test Cases — Implement Before Launch**

// tests/rbac.test.ts  
describe('can()', () \=\> {  
  it('grants super\_admin all permissions', () \=\> { ... });  
  it('denies volunteer canDispatch', () \=\> { ... });  
  it('denies dispatcher canManageOrg', () \=\> { ... });  
});

// tests/useFilterStore.test.ts  
describe('useFilterStore', () \=\> {  
  it('persists filters across remounts', () \=\> { ... });  
  it('resetFilters returns to DEFAULT\_FILTERS', () \=\> { ... });  
});

// tests/csv.test.ts  
describe('exportIncidentsToCsv', () \=\> {  
  it('produces valid CSV with correct headers', () \=\> { ... });  
  it('handles incidents with null fields gracefully', () \=\> { ... });  
});

---

## **15\. Deployment Checklist**

Before merging to `main` and triggering a production deployment, the following gates must pass:

### **Pre-Deploy**

* \[ \] `npx tsc --noEmit` passes with zero errors  
* \[ \] `npx eslint . --max-warnings 0` passes  
* \[ \] All unit tests pass (`vitest run`)  
* \[ \] `SUPABASE_SERVICE_ROLE_KEY` is **not** referenced anywhere in `components/` or `app/` (except `app/api/`)  
* \[ \] All Supabase tables have RLS enabled and policies applied  
* \[ \] Mapbox token is restricted to production domain  
* \[ \] `next build` completes without warnings about large bundle sizes  
* \[ \] Dynamic import applied to `MapEngine` and all Recharts components  
* \[ \] Error Boundaries are present around map, analytics, and grid modules

### **Post-Deploy**

* \[ \] Supabase Realtime is enabled for the `incidents` table in the Supabase dashboard  
* \[ \] Test a live WhatsApp message → confirm pin drops on map in \< 3 seconds  
* \[ \] Confirm `volunteer` role cannot access `/settings` (redirected to `/map`)  
* \[ \] Confirm CSV export works for a dispatchers's filtered incident set  
* \[ \] Confirm map clusters on zoom-out and expands on zoom-in  
* \[ \] Test on a physical tablet (768px) — sidebar is a Sheet, map is full-width

---

*ImpactLens Developer Master Plan — End of Document*

*This document is the single source of truth for the engineering team. All architectural decisions not covered here should be raised as a GitHub Discussion before implementation. Do not deviate from the state management boundaries, RBAC rules, or TypeScript strictness settings defined above.*

# **ImpactLens — Developer Master Plan**

**Version:** 1.0.0 | **Status:** Production Specification | **Classification:** Engineering Internal

---

## **Table of Contents**

1. [Executive Summary](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#1-executive-summary)  
2. [System Architecture Overview](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#2-system-architecture-overview)  
3. [Project Structure & Folder Tree](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#3-project-structure--folder-tree)  
4. [Technology Stack & Dependency Manifest](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#4-technology-stack--dependency-manifest)  
5. [Data Architecture & Database Schema](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#5-data-architecture--database-schema)  
6. [Authentication & RBAC System](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#6-authentication--rbac-system)  
7. [State Management Architecture](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#7-state-management-architecture)  
8. [Feature Modules — Detailed Specifications](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#8-feature-modules--detailed-specifications)  
   * [8.1 Application Shell & Navigation](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#81-application-shell--navigation)  
   * [8.2 Analytics Command Center](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#82-analytics-command-center)  
   * [8.3 Geospatial Map Engine](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#83-geospatial-map-engine)  
   * [8.4 Request Data Grid](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#84-request-data-grid)  
   * [8.5 Real-Time Pipeline](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#85-real-time-pipeline)  
9. [Advanced Geospatial Capabilities](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#9-advanced-geospatial-capabilities)  
10. [Mobile Responsiveness Specification](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#10-mobile-responsiveness-specification)  
11. [Error Handling & Resilience](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#11-error-handling--resilience)  
12. [Performance & Code Quality Standards](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#12-performance--code-quality-standards)  
13. [Environment Configuration](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#13-environment-configuration)  
14. [Testing Strategy](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#14-testing-strategy)  
15. [Deployment Checklist](https://claude.ai/chat/0af147b7-5680-47a1-96e7-3c2d1179f0ac#15-deployment-checklist)

---

## **1\. Executive Summary**

ImpactLens is a **multi-tenant, enterprise SaaS platform** for real-time emergency coordination in social work contexts. It upgrades the original hackathon prototype—a single-screen Mapbox \+ Supabase demo—into a production-grade system with role-based access control, an analytics command center, advanced geospatial tooling, and a heavy-duty data grid.

### **Core Principles for This Build**

| Principle | Implementation |
| ----- | ----- |
| **Real-time first** | Supabase Realtime Channels \+ Postgres triggers are the source of truth |
| **Type-safe everywhere** | Strict TypeScript throughout; no `any` types permitted |
| **Accessible by default** | All interactive UI via Radix UI primitives (shadcn/ui) |
| **Role-driven UX** | Three distinct user personas; feature gates at the component level |
| **Crash-resistant** | React Error Boundaries on every major module boundary |

### **What Is Being Preserved From MVP**

* Next.js App Router as the framework  
* Mapbox GL JS via `react-map-gl` for the map engine  
* Supabase as the database, real-time layer, and auth provider  
* Dark-mode-first aesthetic with live map at the center  
* Toast notification system for AI analysis feedback

### **What Is Being Upgraded**

* Single layout → multi-page shell with collapsible navigation  
* Raw `useEffect` fetching → TanStack Query (v5) with caching  
* Ad hoc state → Zustand stores with typed slices  
* Plain Tailwind components → shadcn/ui \+ Radix primitives  
* Single map view → full Analytics, Map, Grid, and Settings modules  
* No auth → Supabase Auth with three RBAC tiers

---

## **2\. System Architecture Overview**

### **2.1 High-Level System Diagram**

graph TB  
    subgraph "External Inputs"  
        WA\[WhatsApp / Twilio Webhook\]  
        FIELD\[Field Volunteer App\]  
    end

    subgraph "AI Processing Layer"  
        GEMINI\[Gemini API\<br/\>Classification Engine\]  
    end

    subgraph "Supabase Platform"  
        AUTH\[Supabase Auth\<br/\>JWT \+ RLS Policies\]  
        DB\[(Postgres Database\<br/\>incidents · orgs · users)\]  
        RT\[Realtime Channels\<br/\>Postgres CDC\]  
        STORAGE\[Supabase Storage\<br/\>Media Attachments\]  
    end

    subgraph "Next.js Application (App Router)"  
        MW\[Middleware\<br/\>Auth Guard \+ Tenant Routing\]  
        SA\[Server Actions\<br/\>Mutations \+ Form Handling\]  
        subgraph "Client Feature Modules"  
            SHELL\[App Shell\<br/\>Collapsible Sidebar\]  
            ANALYTICS\[Analytics Command Center\<br/\>Recharts \+ Heatmaps\]  
            MAP\[Map Engine\<br/\>Mapbox GL \+ Clustering\]  
            GRID\[Request Data Grid\<br/\>TanStack Table\]  
            DISPATCH\[Dispatch & Routing\<br/\>Mapbox Directions API\]  
        end  
    end

    subgraph "Client State Layer"  
        TQ\[TanStack Query\<br/\>Server State Cache\]  
        ZS\[Zustand Stores\<br/\>UI \+ Map \+ Filter State\]  
    end

    WA \--\> GEMINI  
    GEMINI \--\> DB  
    FIELD \--\> SA  
    SA \--\> DB  
    AUTH \--\> MW  
    MW \--\> SHELL  
    DB \--\> RT  
    RT \--\> MAP  
    RT \--\> ANALYTICS  
    DB \--\> TQ  
    TQ \--\> GRID  
    TQ \--\> ANALYTICS  
    ZS \--\> MAP  
    ZS \--\> GRID  
    ZS \--\> DISPATCH  
    STORAGE \--\> MAP

### **2.2 Request Lifecycle — Real-Time Event Flow**

sequenceDiagram  
    participant WA as WhatsApp User  
    participant GEM as Gemini API  
    participant DB as Postgres DB  
    participant RT as Supabase Realtime  
    participant CL as ImpactLens Client

    WA-\>\>GEM: Message (text \+ location)  
    GEM-\>\>GEM: Classify category \+ urgency (1–5)  
    GEM-\>\>DB: INSERT INTO incidents (...)  
    DB-\>\>RT: Postgres WAL → CDC Event  
    RT-\>\>CL: Broadcast on 'incidents' channel  
    CL-\>\>CL: Zustand: add pin to mapState  
    CL-\>\>CL: TanStack Query: invalidate \['incidents'\] cache  
    CL-\>\>CL: Toast notification rendered  
    CL-\>\>CL: Sidebar list updated (live)  
    CL-\>\>CL: Map pin dropped with animation

### **2.3 Multi-Tenant Data Isolation**

Every table that contains organization-specific data includes an `org_id` foreign key. Supabase Row Level Security (RLS) policies enforce that authenticated users can only access rows belonging to their organization. This is non-negotiable and must be validated before any data query is written.

\-- Representative RLS Policy Pattern (apply to all tenant tables)  
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant\_isolation" ON incidents  
  USING (org\_id \= (SELECT org\_id FROM profiles WHERE id \= auth.uid()));

---

## **3\. Project Structure & Folder Tree**

The structure follows Next.js App Router conventions with a strict **feature-first** organization inside `/app` and **domain-first** organization inside `/lib`.

impactlens/  
├── .env.local                          \# Local secrets (never committed)  
├── .env.example                        \# Template with all required keys  
├── next.config.ts  
├── tailwind.config.ts  
├── tsconfig.json                       \# Strict mode enabled  
├── components.json                     \# shadcn/ui configuration  
│  
├── app/  
│   ├── layout.tsx                      \# Root layout: fonts, global providers  
│   ├── (auth)/                         \# Auth route group (no shell)  
│   │   ├── login/page.tsx  
│   │   └── onboarding/page.tsx  
│   │  
│   ├── (dashboard)/                    \# Protected route group (with shell)  
│   │   ├── layout.tsx                  \# AppShell: sidebar \+ topbar  
│   │   ├── overview/  
│   │   │   └── page.tsx               \# Analytics Command Center  
│   │   ├── map/  
│   │   │   └── page.tsx               \# Live Map Engine  
│   │   ├── incidents/  
│   │   │   ├── page.tsx               \# Data Grid (table view)  
│   │   │   └── \[id\]/page.tsx          \# Single Incident Detail  
│   │   ├── dispatch/  
│   │   │   └── page.tsx               \# Dispatch & Routing Console  
│   │   └── settings/  
│   │       ├── page.tsx               \# Org settings (Super Admin only)  
│   │       └── team/page.tsx          \# Team management  
│   │  
│   └── api/  
│       ├── webhooks/  
│       │   └── twilio/route.ts        \# Incoming WhatsApp webhook  
│       └── incidents/  
│           └── export/route.ts        \# CSV export endpoint  
│  
├── components/  
│   ├── ui/                            \# shadcn/ui generated components (DO NOT EDIT)  
│   │   ├── button.tsx  
│   │   ├── dialog.tsx  
│   │   ├── sheet.tsx  
│   │   ├── skeleton.tsx  
│   │   ├── toast.tsx  
│   │   └── ...  
│   │  
│   ├── shell/                         \# App shell components  
│   │   ├── AppShell.tsx  
│   │   ├── Sidebar.tsx  
│   │   ├── SidebarNav.tsx  
│   │   ├── TopBar.tsx  
│   │   └── UserMenu.tsx  
│   │  
│   ├── map/                           \# Map module components  
│   │   ├── MapEngine.tsx              \# Core Mapbox wrapper  
│   │   ├── IncidentMarker.tsx  
│   │   ├── ClusterLayer.tsx  
│   │   ├── RouteLayer.tsx  
│   │   ├── GeofenceDrawTool.tsx  
│   │   └── MapControls.tsx  
│   │  
│   ├── analytics/                     \# Analytics dashboard components  
│   │   ├── StatCard.tsx  
│   │   ├── ResponseTimeChart.tsx  
│   │   ├── CategoryBreakdown.tsx  
│   │   ├── IncidentHeatmap.tsx  
│   │   └── UrgencyTrendChart.tsx  
│   │  
│   ├── incidents/                     \# Data grid components  
│   │   ├── IncidentTable.tsx  
│   │   ├── IncidentTableColumns.tsx  
│   │   ├── IncidentFilters.tsx  
│   │   └── IncidentDetail.tsx  
│   │  
│   ├── dispatch/                      \# Dispatch console components  
│   │   ├── DispatchPanel.tsx  
│   │   ├── ETABadge.tsx  
│   │   └── DispatchHistory.tsx  
│   │  
│   └── shared/                        \# Truly shared, domain-agnostic  
│       ├── ErrorBoundary.tsx  
│       ├── PageSkeleton.tsx  
│       ├── RoleBadge.tsx  
│       └── EmptyState.tsx  
│  
├── lib/  
│   ├── supabase/  
│   │   ├── client.ts                  \# Browser Supabase client (singleton)  
│   │   ├── server.ts                  \# Server Supabase client (cookies)  
│   │   ├── middleware.ts              \# Auth session refresh helper  
│   │   └── types.ts                  \# Generated Database types (supabase gen types)  
│   │  
│   ├── queries/                       \# TanStack Query hooks (one file per domain)  
│   │   ├── useIncidents.ts  
│   │   ├── useOrganization.ts  
│   │   ├── useTeamMembers.ts  
│   │   └── useAnalytics.ts  
│   │  
│   ├── stores/                        \# Zustand stores  
│   │   ├── useMapStore.ts  
│   │   ├── useFilterStore.ts  
│   │   └── useUIStore.ts  
│   │  
│   ├── mapbox/  
│   │   ├── clustering.ts              \# Supercluster configuration  
│   │   ├── routing.ts                 \# Mapbox Directions API client  
│   │   └── geofence.ts               \# MapboxDraw integration helpers  
│   │  
│   ├── realtime/  
│   │   └── useIncidentChannel.ts     \# Supabase Realtime subscription hook  
│   │  
│   └── utils/  
│       ├── urgency.ts                 \# Urgency score → color/label mappers  
│       ├── distance.ts                \# Haversine formula utility  
│       ├── csv.ts                     \# CSV serialization for export  
│       └── cn.ts                     \# clsx \+ twMerge utility  
│  
├── hooks/                             \# Generic, reusable custom hooks  
│   ├── useMediaQuery.ts  
│   ├── useLocalStorage.ts  
│   └── useDebounce.ts  
│  
├── middleware.ts                      \# Next.js edge middleware (auth guard)  
│  
└── types/  
    ├── database.ts                    \# Mirrors lib/supabase/types.ts (re-export)  
    ├── map.ts                         \# Map-specific domain types  
    └── rbac.ts                        \# Role enum and permission types

---

## **4\. Technology Stack & Dependency Manifest**

### **4.1 Core Framework**

{  
  "next": "15.x",  
  "react": "19.x",  
  "typescript": "5.x"  
}

### **4.2 Full `package.json` Dependencies**

{  
  "dependencies": {  
    "next": "^15.0.0",  
    "react": "^19.0.0",  
    "react-dom": "^19.0.0",

    "@supabase/ssr": "^0.5.0",  
    "@supabase/supabase-js": "^2.45.0",

    "@tanstack/react-query": "^5.56.0",  
    "@tanstack/react-table": "^8.20.0",  
    "zustand": "^4.5.0",

    "react-map-gl": "^7.1.0",  
    "mapbox-gl": "^3.0.0",  
    "@mapbox/mapbox-gl-draw": "^1.4.0",  
    "supercluster": "^8.0.1",  
    "@types/supercluster": "^7.1.3",

    "recharts": "^2.12.0",

    "class-variance-authority": "^0.7.0",  
    "clsx": "^2.1.0",  
    "tailwind-merge": "^2.5.0",  
    "tailwindcss-animate": "^1.0.7",  
    "@radix-ui/react-dialog": "^1.1.0",  
    "@radix-ui/react-dropdown-menu": "^2.1.0",  
    "@radix-ui/react-select": "^2.1.0",  
    "@radix-ui/react-slot": "^1.1.0",  
    "@radix-ui/react-tooltip": "^1.1.0",  
    "@radix-ui/react-separator": "^1.1.0",  
    "lucide-react": "^0.441.0",  
    "sonner": "^1.5.0",

    "date-fns": "^3.6.0",  
    "papaparse": "^5.4.1",  
    "@types/papaparse": "^5.3.14"  
  },  
  "devDependencies": {  
    "@types/node": "^22.0.0",  
    "@types/react": "^19.0.0",  
    "@types/react-dom": "^19.0.0",  
    "@types/mapbox-gl": "^3.0.0",  
    "typescript": "^5.6.0",  
    "tailwindcss": "^3.4.0",  
    "postcss": "^8.4.0",  
    "autoprefixer": "^10.4.0",  
    "eslint": "^9.0.0",  
    "eslint-config-next": "^15.0.0",  
    "@typescript-eslint/eslint-plugin": "^8.0.0",  
    "vitest": "^2.1.0",  
    "@testing-library/react": "^16.0.0",  
    "@testing-library/user-event": "^14.5.0"  
  }  
}

### **4.3 Shadcn/UI Initialization**

Run the following to initialize shadcn/ui. **Do not manually edit files in `components/ui/`.**

npx shadcn@latest init

\# Select: TypeScript, App Router, dark mode (class strategy)  
\# Tailwind CSS config path: tailwind.config.ts  
\# Components directory: components/ui

\# Install components used in this project:  
npx shadcn@latest add button card dialog dropdown-menu input \\  
  label select separator sheet skeleton table badge \\  
  tooltip popover command scroll-area avatar switch

---

## **5\. Data Architecture & Database Schema**

### **5.1 Entity Relationship Diagram**

erDiagram  
    ORGANIZATIONS {  
        uuid id PK  
        text name  
        text slug  
        text plan "free|pro|enterprise"  
        jsonb settings  
        timestamp created\_at  
    }

    PROFILES {  
        uuid id PK "refs auth.users"  
        uuid org\_id FK  
        text full\_name  
        text avatar\_url  
        text role "super\_admin|dispatcher|volunteer"  
        boolean is\_active  
        timestamp created\_at  
    }

    INCIDENTS {  
        uuid id PK  
        uuid org\_id FK  
        text message\_raw  
        text category "medical|shelter|food|rescue|other"  
        integer urgency "1–5"  
        text status "open|assigned|in\_progress|resolved|closed"  
        float8 latitude  
        float8 longitude  
        text location\_name  
        text reporter\_phone  
        uuid assigned\_to FK  
        uuid dispatched\_by FK  
        timestamp reported\_at  
        timestamp assigned\_at  
        timestamp resolved\_at  
        jsonb metadata  
    }

    DISPATCH\_ROUTES {  
        uuid id PK  
        uuid incident\_id FK  
        uuid volunteer\_id FK  
        jsonb route\_geometry "GeoJSON LineString"  
        integer eta\_seconds  
        float8 distance\_meters  
        text status "pending|en\_route|arrived"  
        timestamp created\_at  
    }

    GEOFENCES {  
        uuid id PK  
        uuid org\_id FK  
        text name  
        jsonb geometry "GeoJSON Polygon"  
        text color  
        boolean is\_active  
        timestamp created\_at  
    }

    ORGANIZATIONS ||--o{ PROFILES : "has many"  
    ORGANIZATIONS ||--o{ INCIDENTS : "owns"  
    ORGANIZATIONS ||--o{ GEOFENCES : "defines"  
    PROFILES ||--o{ INCIDENTS : "assigned\_to"  
    INCIDENTS ||--o{ DISPATCH\_ROUTES : "has"  
    PROFILES ||--o{ DISPATCH\_ROUTES : "volunteer"

### **5.2 Supabase Type Generation**

After running migrations, generate TypeScript types and commit them:

npx supabase gen types typescript \--project-id YOUR\_PROJECT\_ID \> lib/supabase/types.ts

**Strict rule:** All database queries must use the generated `Database` type. No raw string column names.

### **5.3 Required Postgres Functions & Triggers**

\-- Function: auto-set org\_id from authenticated user on INSERT  
CREATE OR REPLACE FUNCTION set\_org\_id()  
RETURNS TRIGGER AS $$  
BEGIN  
  NEW.org\_id := (SELECT org\_id FROM profiles WHERE id \= auth.uid());  
  RETURN NEW;  
END;  
$$ LANGUAGE plpgsql SECURITY DEFINER;

\-- Apply to incidents table  
CREATE TRIGGER incidents\_set\_org\_id  
  BEFORE INSERT ON incidents  
  FOR EACH ROW EXECUTE FUNCTION set\_org\_id();

\-- Function: update timestamps  
CREATE OR REPLACE FUNCTION update\_updated\_at()  
RETURNS TRIGGER AS $$  
BEGIN  
  NEW.updated\_at := NOW();  
  RETURN NEW;  
END;  
$$ LANGUAGE plpgsql;

---

## **6\. Authentication & RBAC System**

### **6.1 Role Definitions**

// types/rbac.ts

export type UserRole \= 'super\_admin' | 'dispatcher' | 'volunteer';

export const PERMISSIONS \= {  
  super\_admin: {  
    canManageTeam: true,  
    canManageOrg: true,  
    canViewAnalytics: true,  
    canDispatch: true,  
    canDrawGeofences: true,  
    canExportData: true,  
    canDeleteIncidents: true,  
  },  
  dispatcher: {  
    canManageTeam: false,  
    canManageOrg: false,  
    canViewAnalytics: true,  
    canDispatch: true,  
    canDrawGeofences: false,  
    canExportData: true,  
    canDeleteIncidents: false,  
  },  
  volunteer: {  
    canManageTeam: false,  
    canManageOrg: false,  
    canViewAnalytics: false,  
    canDispatch: false,  
    canDrawGeofences: false,  
    canExportData: false,  
    canDeleteIncidents: false,  
  },  
} as const satisfies Record\<UserRole, Record\<string, boolean\>\>;

export type Permission \= keyof (typeof PERMISSIONS)\['super\_admin'\];

export function can(role: UserRole, permission: Permission): boolean {  
  return PERMISSIONS\[role\]\[permission\];  
}

### **6.2 Role-Based UX Flows**

| Feature | Super Admin | Dispatcher | Volunteer |
| ----- | ----- | ----- | ----- |
| Analytics Dashboard | ✅ Full access | ✅ Full access | ❌ Hidden in nav |
| Map View | ✅ All pins \+ geofence draw | ✅ All pins | ✅ Assigned pins only |
| Incidents Table | ✅ All \+ delete | ✅ All \+ export | ✅ Assigned only |
| Dispatch Panel | ✅ | ✅ | ❌ |
| Team Settings | ✅ | ❌ Redirected | ❌ Redirected |
| Geofence Drawing | ✅ | ❌ View only | ❌ Hidden |

### **6.3 Middleware Guard**

// middleware.ts  
import { createServerClient } from '@supabase/ssr';  
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {  
  let supabaseResponse \= NextResponse.next({ request });

  const supabase \= createServerClient(  
    process.env.NEXT\_PUBLIC\_SUPABASE\_URL\!,  
    process.env.NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY\!,  
    {  
      cookies: {  
        getAll() { return request.cookies.getAll(); },  
        setAll(cookiesToSet) {  
          cookiesToSet.forEach(({ name, value, options }) \=\>  
            supabaseResponse.cookies.set(name, value, options)  
          );  
        },  
      },  
    }  
  );

  const { data: { user } } \= await supabase.auth.getUser();

  const isAuthRoute \= request.nextUrl.pathname.startsWith('/login') ||  
                      request.nextUrl.pathname.startsWith('/onboarding');

  if (\!user && \!isAuthRoute) {  
    return NextResponse.redirect(new URL('/login', request.url));  
  }

  if (user && isAuthRoute) {  
    return NextResponse.redirect(new URL('/overview', request.url));  
  }

  return supabaseResponse;  
}

export const config \= {  
  matcher: \['/((?\!\_next/static|\_next/image|favicon.ico|api/webhooks).\*)'\],  
};

### **6.4 Permission Gate Component**

// components/shared/PermissionGate.tsx  
'use client';

import { useUserRole } from '@/lib/queries/useOrganization';  
import { can, type Permission } from '@/types/rbac';

interface Props {  
  permission: Permission;  
  fallback?: React.ReactNode;  
  children: React.ReactNode;  
}

export function PermissionGate({ permission, fallback \= null, children }: Props) {  
  const { role } \= useUserRole();

  if (\!role || \!can(role, permission)) {  
    return \<\>{fallback}\</\>;  
  }

  return \<\>{children}\</\>;  
}

---

## **7\. State Management Architecture**

Two distinct state categories: **server state** (owned by TanStack Query) and **client/UI state** (owned by Zustand). These must never be mixed.

┌──────────────────────────────────────────────────────────┐  
│                     State Boundary                       │  
│                                                          │  
│  SERVER STATE (TanStack Query)                           │  
│  ─────────────────────────────                           │  
│  • incidents list & pagination                           │  
│  • analytics aggregates                                  │  
│  • team members                                          │  
│  • organization settings                                 │  
│                                                          │  
│  CLIENT/UI STATE (Zustand)                               │  
│  ─────────────────────────────                           │  
│  • map viewport (center, zoom, bearing)                  │  
│  • selected incident ID (for detail panel)               │  
│  • active filter set (category, urgency, date range)     │  
│  • sidebar collapsed state                               │  
│  • active geofence polygons (draw state)                 │  
│  • dispatch route geometry (ephemeral)                   │  
└──────────────────────────────────────────────────────────┘

### **7.1 TanStack Query Setup**

// app/layout.tsx (root)  
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

function makeQueryClient() {  
  return new QueryClient({  
    defaultOptions: {  
      queries: {  
        staleTime: 60 \* 1000,         // 1 minute  
        gcTime: 5 \* 60 \* 1000,        // 5 minutes (formerly cacheTime)  
        retry: 2,  
        refetchOnWindowFocus: false,  // Realtime handles live updates  
      },  
    },  
  });  
}

### **7.2 TanStack Query Key Conventions**

All query keys must follow this strict hierarchy to ensure targeted cache invalidation:

// lib/queries/keys.ts  
export const queryKeys \= {  
  incidents: {  
    all: \['incidents'\] as const,  
    list: (filters: IncidentFilters) \=\> \['incidents', 'list', filters\] as const,  
    detail: (id: string) \=\> \['incidents', 'detail', id\] as const,  
  },  
  analytics: {  
    overview: (dateRange: DateRange) \=\> \['analytics', 'overview', dateRange\] as const,  
    heatmap: (month: string) \=\> \['analytics', 'heatmap', month\] as const,  
  },  
  organization: {  
    current: \['organization', 'current'\] as const,  
    team: \['organization', 'team'\] as const,  
  },  
} as const;

### **7.3 Zustand Map Store**

// lib/stores/useMapStore.ts  
import { create } from 'zustand';  
import { immer } from 'zustand/middleware/immer';  
import type { ViewState } from 'react-map-gl';  
import type { Incident } from '@/types/database';

interface MapState {  
  viewport: Partial\<ViewState\>;  
  selectedIncidentId: string | null;  
  liveIncidents: Incident\[\];       // Updated by Realtime channel  
  activeGeofences: GeoJSON.Feature\<GeoJSON.Polygon\>\[\];  
  routeGeometry: GeoJSON.LineString | null;

  actions: {  
    setViewport: (viewport: Partial\<ViewState\>) \=\> void;  
    selectIncident: (id: string | null) \=\> void;  
    addLiveIncident: (incident: Incident) \=\> void;  
    setRouteGeometry: (geometry: GeoJSON.LineString | null) \=\> void;  
  };  
}

export const useMapStore \= create\<MapState\>()(  
  immer((set) \=\> ({  
    viewport: { longitude: 77.5946, latitude: 12.9716, zoom: 11 }, // Bengaluru default  
    selectedIncidentId: null,  
    liveIncidents: \[\],  
    activeGeofences: \[\],  
    routeGeometry: null,

    actions: {  
      setViewport: (viewport) \=\> set((state) \=\> { state.viewport \= viewport; }),  
      selectIncident: (id) \=\> set((state) \=\> { state.selectedIncidentId \= id; }),  
      addLiveIncident: (incident) \=\> set((state) \=\> {  
        const exists \= state.liveIncidents.some(i \=\> i.id \=== incident.id);  
        if (\!exists) state.liveIncidents.unshift(incident);  
      }),  
      setRouteGeometry: (geometry) \=\> set((state) \=\> { state.routeGeometry \= geometry; }),  
    },  
  }))  
);

### **7.4 Zustand Filter Store**

// lib/stores/useFilterStore.ts  
import { create } from 'zustand';  
import { persist } from 'zustand/middleware';

export interface IncidentFilters {  
  categories: string\[\];  
  urgencyMin: number;  
  urgencyMax: number;  
  status: string\[\];  
  dateFrom: string | null;  
  dateTo: string | null;  
  searchQuery: string;  
}

const DEFAULT\_FILTERS: IncidentFilters \= {  
  categories: \[\],  
  urgencyMin: 1,  
  urgencyMax: 5,  
  status: \[\],  
  dateFrom: null,  
  dateTo: null,  
  searchQuery: '',  
};

interface FilterState {  
  filters: IncidentFilters;  
  setFilter: \<K extends keyof IncidentFilters\>(key: K, value: IncidentFilters\[K\]) \=\> void;  
  resetFilters: () \=\> void;  
}

export const useFilterStore \= create\<FilterState\>()(  
  persist(  
    (set) \=\> ({  
      filters: DEFAULT\_FILTERS,  
      setFilter: (key, value) \=\> set((state) \=\> ({  
        filters: { ...state.filters, \[key\]: value },  
      })),  
      resetFilters: () \=\> set({ filters: DEFAULT\_FILTERS }),  
    }),  
    { name: 'impactlens-filters' }  
  )  
);

---

## **8\. Feature Modules — Detailed Specifications**

### **8.1 Application Shell & Navigation**

#### **Architecture**

The shell is a **React Server Component layout** (`app/(dashboard)/layout.tsx`) that renders the `AppShell` client component. The sidebar collapse state is persisted in `useUIStore` (Zustand) and synced to localStorage.

// components/shell/Sidebar.tsx (key logic)  
'use client';

import { useUIStore } from '@/lib/stores/useUIStore';  
import { useUserRole } from '@/lib/queries/useOrganization';  
import { can } from '@/types/rbac';  
import { SidebarNav } from './SidebarNav';

const NAV\_ITEMS \= \[  
  { href: '/overview',   label: 'Overview',   icon: 'LayoutDashboard', permission: 'canViewAnalytics' },  
  { href: '/map',        label: 'Live Map',    icon: 'Map',             permission: null },  
  { href: '/incidents',  label: 'Incidents',   icon: 'AlertTriangle',   permission: null },  
  { href: '/dispatch',   label: 'Dispatch',    icon: 'Navigation',      permission: 'canDispatch' },  
  { href: '/settings',   label: 'Settings',    icon: 'Settings',        permission: 'canManageOrg' },  
\] as const;

#### **Responsive Behavior**

* **Desktop (≥1024px):** Fixed left sidebar, 64px collapsed / 240px expanded. Main content adjusts via CSS Grid `grid-template-columns`.  
* **Tablet (768–1023px):** Sidebar is a slide-over `Sheet` (Radix). Triggered by hamburger in `TopBar`.  
* **Mobile (\<768px):** Bottom navigation bar with icon-only items. Map becomes full-viewport.

#### **Collapsible Sidebar Implementation**

// CSS Grid approach in app/(dashboard)/layout.tsx  
\<div  
  className={cn(  
    "grid min-h-screen transition-all duration-300",  
    isCollapsed  
      ? "grid-cols-\[64px\_1fr\]"  
      : "grid-cols-\[240px\_1fr\]"  
  )}  
\>  
  \<Sidebar /\>  
  \<main className="overflow-auto"\>{children}\</main\>  
\</div\>

---

### **8.2 Analytics Command Center**

#### **Page: `/overview`**

This is the primary data overview screen. It must load with skeleton states before data resolves.

**Layout Grid:**

┌──────────┬──────────┬──────────┬──────────┐  
│ Stat Card│ Stat Card│ Stat Card│ Stat Card│  ← Row 1: KPI cards  
│ Total    │ Open     │ Avg Resp │ Critical  │  
└──────────┴──────────┴──────────┴──────────┘  
┌────────────────────────┬───────────────────┐  
│ Urgency Trend Chart    │ Category Breakdown│  ← Row 2: Charts  
│ (Line \- Recharts)      │ (Pie \- Recharts)  │  
└────────────────────────┴───────────────────┘  
┌───────────────────────────────────────────┐  
│ Incident Heatmap (historical frequency)   │  ← Row 3: Full width  
└───────────────────────────────────────────┘  
┌───────────────────────────────────────────┐  
│ Response Time by Category (Bar Chart)     │  ← Row 4: Full width  
└───────────────────────────────────────────┘

#### **KPI Stat Cards**

// components/analytics/StatCard.tsx  
interface StatCardProps {  
  title: string;  
  value: string | number;  
  delta?: { value: number; label: string };  
  icon: LucideIcon;  
  isLoading?: boolean;  
}

When `isLoading` is true, render a `<Skeleton>` from shadcn/ui matching the card's exact dimensions. **Never show partial data.**

#### **Urgency Trend Chart**

// Use Recharts ResponsiveContainer \+ LineChart  
// Data shape: Array\<{ date: string; urgency\_1: number; urgency\_2: number; ... urgency\_5: number }\>  
// Color scale: urgency 1 → green (\#22c55e), ..., urgency 5 → red (\#ef4444)  
// Include a brush (zoom) control for date range selection

#### **Historical Heatmap**

Implement a calendar-style heatmap using a CSS Grid approach (not a library). Each cell represents one day; color intensity maps to incident count. Clicking a cell filters the incidents table.

// components/analytics/IncidentHeatmap.tsx  
// Grid: 53 columns (weeks) × 7 rows (days)  
// Color: use Tailwind arbitrary values based on count buckets  
// Tooltip: shadcn Tooltip showing date \+ count on hover  
// onClick: setFilter('dateFrom', ...) in useFilterStore

---

### **8.3 Geospatial Map Engine**

#### **Page: `/map`**

The map is the operational heart of ImpactLens. This module has the most complexity and must be wrapped in an `ErrorBoundary`.

#### **Core Map Component**

// components/map/MapEngine.tsx  
'use client';

import Map, { Source, Layer, type MapRef } from 'react-map-gl';  
import 'mapbox-gl/dist/mapbox-gl.css';  
import { useRef, useCallback } from 'react';  
import { ClusterLayer } from './ClusterLayer';  
import { RouteLayer } from './RouteLayer';  
import { GeofenceDrawTool } from './GeofenceDrawTool';  
import { useMapStore } from '@/lib/stores/useMapStore';  
import { useIncidentChannel } from '@/lib/realtime/useIncidentChannel';

export function MapEngine() {  
  const mapRef \= useRef\<MapRef\>(null);  
  const { viewport, actions } \= useMapStore();

  // Subscribe to Supabase Realtime  
  useIncidentChannel();

  return (  
    \<Map  
      ref={mapRef}  
      mapboxApiAccessToken={process.env.NEXT\_PUBLIC\_MAPBOX\_TOKEN}  
      mapStyle="mapbox://styles/mapbox/dark-v11"  
      {...viewport}  
      onMove={(evt) \=\> actions.setViewport(evt.viewState)}  
      style={{ width: '100%', height: '100%' }}  
    \>  
      \<ClusterLayer /\>  
      \<RouteLayer /\>  
      \<GeofenceDrawTool /\>  
      \<MapControls mapRef={mapRef} /\>  
    \</Map\>  
  );  
}

#### **Map Page Layout**

// app/(dashboard)/map/page.tsx  
// Layout: full-viewport map with an absolutely-positioned sidebar panel  
// Sidebar panel: scrollable list of live incidents (urgency, distance, category)  
// Panel is collapsible on mobile

#### **Incident Sidebar Panel (Live Feed)**

// Key behavior:  
// 1\. Sorted by urgency DESC, then by reported\_at DESC  
// 2\. New incidents animate in with a slide+fade (use CSS animation, not a library)  
// 3\. Clicking an incident flies the map to that location (mapRef.flyTo)  
// 4\. Urgency score displayed as colored badge: 5 \= red, 4 \= orange, 3 \= yellow, 2 \= blue, 1 \= green  
// 5\. Distance calculated client-side using haversine from user's current location (navigator.geolocation)

---

### **8.4 Request Data Grid**

#### **Page: `/incidents`**

A production-grade table built with **TanStack Table v8**. This is the primary data management interface for dispatchers.

#### **Column Definitions**

// components/incidents/IncidentTableColumns.tsx  
import { createColumnHelper } from '@tanstack/react-table';  
import type { Incident } from '@/types/database';

const columnHelper \= createColumnHelper\<Incident\>();

export const incidentColumns \= \[  
  columnHelper.display({  
    id: 'select',  
    header: ({ table }) \=\> \<Checkbox ... /\>,   // Bulk selection  
    cell: ({ row }) \=\> \<Checkbox ... /\>,  
  }),  
  columnHelper.accessor('urgency', {  
    header: 'Urgency',  
    cell: ({ getValue }) \=\> \<UrgencyBadge score={getValue()} /\>,  
    sortingFn: 'basic',  
    filterFn: 'inNumberRange',  
  }),  
  columnHelper.accessor('category', {  
    header: 'Category',  
    cell: ({ getValue }) \=\> \<CategoryBadge category={getValue()} /\>,  
    filterFn: 'arrIncludesSome',  
  }),  
  columnHelper.accessor('status', {  
    header: 'Status',  
    cell: ({ row, getValue }) \=\> (  
      \<PermissionGate permission="canDispatch"\>  
        \<StatusSelect incidentId={row.original.id} current={getValue()} /\>  
      \</PermissionGate\>  
    ),  
  }),  
  columnHelper.accessor('location\_name', { header: 'Location' }),  
  columnHelper.accessor('reported\_at', {  
    header: 'Reported',  
    cell: ({ getValue }) \=\> formatDistanceToNow(new Date(getValue())),  
    sortingFn: 'datetime',  
  }),  
  columnHelper.accessor('assigned\_to', {  
    header: 'Assigned To',  
    cell: ({ getValue }) \=\> \<AssigneeCell userId={getValue()} /\>,  
  }),  
  columnHelper.display({  
    id: 'actions',  
    cell: ({ row }) \=\> \<IncidentRowActions incident={row.original} /\>,  
  }),  
\];

#### **Table Features Checklist**

* \[x\] Column sorting (click header, shift+click for multi-sort)  
* \[x\] Server-side pagination (page size: 25/50/100)  
* \[x\] Column visibility toggle (hide/show columns via dropdown)  
* \[x\] Global search (debounced 300ms, queries `message_raw` \+ `location_name`)  
* \[x\] Multi-column filtering (category multi-select, urgency range slider, status multi-select, date range picker)  
* \[x\] Row selection (checkbox, select all on page, select all matching)  
* \[x\] Bulk actions: assign, change status, export selection  
* \[x\] CSV export (selected rows or full filtered result set)  
* \[x\] Sticky header on scroll  
* \[x\] Loading skeleton (10 placeholder rows with animated shimmer)  
* \[x\] Empty state with contextual message based on active filters

#### **CSV Export Implementation**

// lib/utils/csv.ts  
import Papa from 'papaparse';

export function exportIncidentsToCsv(incidents: Incident\[\], filename: string) {  
  const EXPORT\_FIELDS: (keyof Incident)\[\] \= \[  
    'id', 'category', 'urgency', 'status',  
    'location\_name', 'latitude', 'longitude',  
    'reporter\_phone', 'reported\_at', 'resolved\_at',  
  \];

  const data \= incidents.map((i) \=\>  
    Object.fromEntries(EXPORT\_FIELDS.map((f) \=\> \[f, i\[f\]\]))  
  );

  const csv \= Papa.unparse(data);  
  const blob \= new Blob(\[csv\], { type: 'text/csv;charset=utf-8;' });  
  const url \= URL.createObjectURL(blob);  
  const link \= document.createElement('a');  
  link.href \= url;  
  link.download \= \`${filename}-${new Date().toISOString().split('T')\[0\]}.csv\`;  
  link.click();  
  URL.revokeObjectURL(url);  
}

---

### **8.5 Real-Time Pipeline**

#### **Supabase Realtime Hook**

This hook is the bridge between Supabase's Postgres CDC and the Zustand map store. It must be mounted at the `/map` page level only.

// lib/realtime/useIncidentChannel.ts  
'use client';

import { useEffect } from 'react';  
import { createClient } from '@/lib/supabase/client';  
import { useMapStore } from '@/lib/stores/useMapStore';  
import { useQueryClient } from '@tanstack/react-query';  
import { queryKeys } from '@/lib/queries/keys';  
import { toast } from 'sonner';  
import type { Incident } from '@/types/database';

export function useIncidentChannel() {  
  const { actions } \= useMapStore();  
  const queryClient \= useQueryClient();  
  const supabase \= createClient();

  useEffect(() \=\> {  
    const channel \= supabase  
      .channel('incidents-live')  
      .on(  
        'postgres\_changes',  
        { event: 'INSERT', schema: 'public', table: 'incidents' },  
        (payload) \=\> {  
          const incident \= payload.new as Incident;

          // 1\. Update Zustand for instant map pin  
          actions.addLiveIncident(incident);

          // 2\. Invalidate TanStack Query cache for table \+ analytics  
          queryClient.invalidateQueries({ queryKey: queryKeys.incidents.all });  
          queryClient.invalidateQueries({ queryKey: \['analytics'\] });

          // 3\. Toast notification  
          toast(\`New ${incident.category} incident\`, {  
            description: \`Urgency ${incident.urgency}/5 — ${incident.location\_name}\`,  
            action: {  
              label: 'View on Map',  
              onClick: () \=\> actions.selectIncident(incident.id),  
            },  
          });  
        }  
      )  
      .subscribe();

    return () \=\> {  
      supabase.removeChannel(channel);  
    };  
  }, \[actions, queryClient, supabase\]);  
}

---

## **9\. Advanced Geospatial Capabilities**

### **9.1 Marker Clustering with Supercluster**

// components/map/ClusterLayer.tsx  
'use client';

import { useCallback, useMemo } from 'react';  
import { Source, Layer, useMap } from 'react-map-gl';  
import Supercluster from 'supercluster';  
import { useMapStore } from '@/lib/stores/useMapStore';  
import { useIncidents } from '@/lib/queries/useIncidents';

export function ClusterLayer() {  
  const { viewport } \= useMapStore();  
  const { data: incidents \= \[\] } \= useIncidents();

  const supercluster \= useMemo(() \=\> {  
    const sc \= new Supercluster({ radius: 60, maxZoom: 16 });  
    sc.load(  
      incidents.map((i) \=\> ({  
        type: 'Feature',  
        geometry: { type: 'Point', coordinates: \[i.longitude, i.latitude\] },  
        properties: { id: i.id, urgency: i.urgency, category: i.category },  
      }))  
    );  
    return sc;  
  }, \[incidents\]);

  const clusters \= useMemo(() \=\> {  
    const bounds \= \[-180, \-85, 180, 85\] as \[number, number, number, number\];  
    return supercluster.getClusters(bounds, Math.floor(viewport.zoom ?? 11));  
  }, \[supercluster, viewport.zoom\]);

  // Render as Mapbox GL Source \+ Layer for GPU-accelerated rendering  
  const geojson: GeoJSON.FeatureCollection \= {  
    type: 'FeatureCollection',  
    features: clusters,  
  };

  return (  
    \<Source id="incidents-cluster" type="geojson" data={geojson} cluster={false}\>  
      {/\* Cluster circles \*/}  
      \<Layer  
        id="cluster-circle"  
        type="circle"  
        filter={\['has', 'point\_count'\]}  
        paint={{  
          'circle-color': \['step', \['get', 'point\_count'\], '\#22c55e', 10, '\#f59e0b', 30, '\#ef4444'\],  
          'circle-radius': \['step', \['get', 'point\_count'\], 20, 10, 30, 30, 40\],  
          'circle-opacity': 0.85,  
        }}  
      /\>  
      {/\* Cluster count labels \*/}  
      \<Layer  
        id="cluster-count"  
        type="symbol"  
        filter={\['has', 'point\_count'\]}  
        layout={{ 'text-field': '{point\_count\_abbreviated}', 'text-size': 13 }}  
        paint={{ 'text-color': '\#ffffff' }}  
      /\>  
      {/\* Individual incident pins (color by urgency) \*/}  
      \<Layer  
        id="unclustered-point"  
        type="circle"  
        filter={\['\!', \['has', 'point\_count'\]\]}  
        paint={{  
          'circle-color': \[  
            'match', \['get', 'urgency'\],  
            5, '\#ef4444', 4, '\#f97316', 3, '\#eab308', 2, '\#3b82f6', '\#22c55e',  
          \],  
          'circle-radius': 10,  
          'circle-stroke-color': '\#ffffff',  
          'circle-stroke-width': 2,  
        }}  
      /\>  
    \</Source\>  
  );  
}

### **9.2 Routing & Dispatch Layer**

// lib/mapbox/routing.ts  
const MAPBOX\_DIRECTIONS\_BASE \= 'https://api.mapbox.com/directions/v5/mapbox/driving';

export async function fetchRoute(  
  origin: \[number, number\],  
  destination: \[number, number\]  
): Promise\<{ geometry: GeoJSON.LineString; duration: number; distance: number }\> {  
  const coords \= \`${origin.join(',')};${destination.join(',')}\`;  
  const url \= \`${MAPBOX\_DIRECTIONS\_BASE}/${coords}?geometries=geojson\&access\_token=${process.env.NEXT\_PUBLIC\_MAPBOX\_TOKEN}\`;

  const res \= await fetch(url);  
  if (\!res.ok) throw new Error('Failed to fetch route');

  const data \= await res.json();  
  const route \= data.routes\[0\];

  return {  
    geometry: route.geometry,  
    duration: route.duration,   // seconds  
    distance: route.distance,   // meters  
  };  
}

// components/map/RouteLayer.tsx  
import { Source, Layer } from 'react-map-gl';  
import { useMapStore } from '@/lib/stores/useMapStore';

export function RouteLayer() {  
  const { routeGeometry } \= useMapStore();

  if (\!routeGeometry) return null;

  return (  
    \<Source id="route" type="geojson" data={{ type: 'Feature', geometry: routeGeometry, properties: {} }}\>  
      \<Layer  
        id="route-line"  
        type="line"  
        layout={{ 'line-join': 'round', 'line-cap': 'round' }}  
        paint={{  
          'line-color': '\#3b82f6',  
          'line-width': 4,  
          'line-dasharray': \[2, 1\],  
        }}  
      /\>  
    \</Source\>  
  );  
}

### **9.3 Geofencing — Draw Tool**

// components/map/GeofenceDrawTool.tsx  
'use client';

import { useEffect, useRef } from 'react';  
import { useControl } from 'react-map-gl';  
import MapboxDraw from '@mapbox/mapbox-gl-draw';  
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';  
import { useMapStore } from '@/lib/stores/useMapStore';  
import { can } from '@/types/rbac';  
import { useUserRole } from '@/lib/queries/useOrganization';

export function GeofenceDrawTool() {  
  const { role } \= useUserRole();  
  const { actions } \= useMapStore();

  // Only Super Admins can draw geofences  
  if (\!role || \!can(role, 'canDrawGeofences')) return null;

  const draw \= useControl(  
    () \=\> new MapboxDraw({  
      displayControlsDefault: false,  
      controls: { polygon: true, trash: true },  
    }),  
    {  
      position: 'top-left',  
    }  
  );

  // Listen for draw events and persist to Supabase  
  useEffect(() \=\> {  
    const map \= draw.getMap?.();  
    if (\!map) return;

    const onDrawCreate \= async (e: { features: GeoJSON.Feature\[\] }) \=\> {  
      for (const feature of e.features) {  
        if (feature.geometry.type \!== 'Polygon') continue;  
        // Save to Supabase geofences table via server action  
        await saveGeofence(feature.geometry);  
        actions.addGeofence(feature);  
      }  
    };

    map.on('draw.create', onDrawCreate);  
    return () \=\> { map.off('draw.create', onDrawCreate); };  
  }, \[draw, actions\]);

  return null;  
}

---

## **10\. Mobile Responsiveness Specification**

Field dispatchers and volunteers often work on tablets (768–1024px) or phones. The following breakpoint behaviors are mandatory.

### **10.1 Breakpoint Map**

| Breakpoint | Range | Primary Interface Change |
| ----- | ----- | ----- |
| `sm` | \< 640px | Mobile phone: bottom nav bar, single column layout |
| `md` | 640–767px | Large phone / small tablet: stacked layout, sheet sidebar |
| `lg` | 768–1023px | Tablet: sheet sidebar, visible map \+ reduced sidebar panel |
| `xl` | ≥ 1024px | Desktop: fixed sidebar, full feature layout |

### **10.2 Map Page — Tablet Behavior**

// On tablets (lg), the incident sidebar panel slides over the map  
// (not beside it) to maximize map real estate.  
// Implement using shadcn Sheet with side="left" on lg, inline panel on xl+

const isTablet \= useMediaQuery('(max-width: 1023px)');

return isTablet ? (  
  \<Sheet open={panelOpen} onOpenChange={setPanelOpen}\>  
    \<SheetTrigger asChild\>  
      \<Button className="absolute top-4 left-4 z-10"\>  
        \<List className="h-4 w-4 mr-2" /\> Incidents  
      \</Button\>  
    \</SheetTrigger\>  
    \<SheetContent side="left" className="w-\[360px\]"\>  
      \<IncidentSidebarPanel /\>  
    \</SheetContent\>  
  \</Sheet\>  
) : (  
  \<div className="absolute left-0 top-0 h-full w-\[360px\]"\>  
    \<IncidentSidebarPanel /\>  
  \</div\>  
);

### **10.3 Data Grid — Mobile Behavior**

* On `sm/md`: Hide non-essential columns (assigned\_to, location\_name). Show urgency, category, status, and action button only.  
* Implement column visibility control that persists to localStorage.  
* Row tap opens a full-screen `Sheet` detail view rather than an inline expansion.

### **10.4 Touch Targets**

All interactive elements must meet a minimum touch target size of **44×44px** on mobile. Use Tailwind's `min-h-11 min-w-11` utilities as a baseline.

---

## **11\. Error Handling & Resilience**

### **11.1 Error Boundary Placement**

Error Boundaries must be placed at each of these boundaries. A crash in one must not propagate to others.

app/(dashboard)/layout.tsx  
├── \<ErrorBoundary name="shell"\>             ← Catches sidebar/topbar crashes  
│   ├── \<Sidebar /\>  
│   └── \<TopBar /\>  
│  
└── \<main\>  
    ├── overview/page.tsx  
    │   └── \<ErrorBoundary name="analytics"\> ← Catches chart render failures  
    │  
    ├── map/page.tsx  
    │   └── \<ErrorBoundary name="map"        ← CRITICAL: Mapbox hydration failures  
    │         fallback={\<MapFallback /\>}\>  
    │       \<MapEngine /\>  
    │     \</ErrorBoundary\>  
    │  
    └── incidents/page.tsx  
        └── \<ErrorBoundary name="grid"\>      ← Catches table render failures

### **11.2 Error Boundary Implementation**

// components/shared/ErrorBoundary.tsx  
'use client';

import React from 'react';  
import { AlertTriangle, RefreshCw } from 'lucide-react';  
import { Button } from '@/components/ui/button';

interface Props {  
  name: string;  
  children: React.ReactNode;  
  fallback?: React.ReactNode;  
}

interface State {  
  hasError: boolean;  
  error: Error | null;  
}

export class ErrorBoundary extends React.Component\<Props, State\> {  
  constructor(props: Props) {  
    super(props);  
    this.state \= { hasError: false, error: null };  
  }

  static getDerivedStateFromError(error: Error): State {  
    return { hasError: true, error };  
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {  
    // TODO: Send to error monitoring (Sentry, etc.)  
    console.error(\`\[ErrorBoundary:${this.props.name}\]\`, error, info);  
  }

  render() {  
    if (this.state.hasError) {  
      if (this.props.fallback) return this.props.fallback;

      return (  
        \<div className="flex flex-col items-center justify-center h-full min-h-\[200px\] gap-4 p-8"\>  
          \<AlertTriangle className="h-10 w-10 text-destructive" /\>  
          \<div className="text-center"\>  
            \<p className="font-semibold"\>Something went wrong\</p\>  
            \<p className="text-sm text-muted-foreground mt-1"\>  
              The {this.props.name} module encountered an error.  
            \</p\>  
          \</div\>  
          \<Button  
            variant="outline"  
            size="sm"  
            onClick={() \=\> this.setState({ hasError: false, error: null })}  
          \>  
            \<RefreshCw className="h-4 w-4 mr-2" /\>  
            Try Again  
          \</Button\>  
        \</div\>  
      );  
    }

    return this.props.children;  
  }  
}

### **11.3 Map Hydration Fallback**

The Mapbox GL JS library requires WebGL. If the user's browser does not support it, render this fallback instead of crashing.

// components/map/MapFallback.tsx  
export function MapFallback() {  
  return (  
    \<div className="h-full flex flex-col items-center justify-center gap-3 bg-muted/30 rounded-lg"\>  
      \<Map className="h-12 w-12 text-muted-foreground" /\>  
      \<div className="text-center"\>  
        \<p className="font-medium"\>Map unavailable\</p\>  
        \<p className="text-sm text-muted-foreground"\>  
          Your browser may not support WebGL, which is required for the live map.  
        \</p\>  
      \</div\>  
      \<Button variant="outline" asChild\>  
        \<a href="/incidents"\>View Incidents Table Instead\</a\>  
      \</Button\>  
    \</div\>  
  );  
}

### **11.4 Loading State Standards**

**Rule:** Every data-dependent component must render a skeleton that matches its exact layout before data loads. Never show a spinner in place of content that has a predictable shape.

// components/analytics/StatCard.tsx — skeleton version  
function StatCardSkeleton() {  
  return (  
    \<div className="rounded-lg border p-6 space-y-3"\>  
      \<Skeleton className="h-4 w-24" /\>  
      \<Skeleton className="h-9 w-16" /\>  
      \<Skeleton className="h-3 w-32" /\>  
    \</div\>  
  );  
}

// Usage (always export alongside the real component)  
export { StatCardSkeleton };

---

## **12\. Performance & Code Quality Standards**

### **12.1 TypeScript Configuration**

// tsconfig.json — enforce strict mode, no exceptions  
{  
  "compilerOptions": {  
    "strict": true,  
    "noUncheckedIndexedAccess": true,  
    "exactOptionalPropertyTypes": true,  
    "noImplicitReturns": true,  
    "noFallthroughCasesInSwitch": true,  
    "forceConsistentCasingInFileNames": true  
  }  
}

### **12.2 ESLint Rules**

// .eslintrc.json additions  
{  
  "rules": {  
    "@typescript-eslint/no-explicit-any": "error",  
    "@typescript-eslint/no-non-null-assertion": "warn",  
    "@typescript-eslint/consistent-type-imports": "error",  
    "no-console": \["warn", { "allow": \["warn", "error"\] }\],  
    "react-hooks/exhaustive-deps": "error"  
  }  
}

### **12.3 Performance Rules**

* **`react-map-gl` must be dynamically imported** with `next/dynamic` and `ssr: false`. Mapbox GL accesses `window` at import time and will break SSR.

// app/(dashboard)/map/page.tsx  
import dynamic from 'next/dynamic';

const MapEngine \= dynamic(  
  () \=\> import('@/components/map/MapEngine').then((m) \=\> m.MapEngine),  
  {  
    ssr: false,  
    loading: () \=\> \<MapSkeleton /\>,  
  }  
);

* **Recharts charts** must also be dynamically imported to avoid bloating the initial JS bundle.  
* **Mapbox token** must be restricted in the Mapbox dashboard to your production domain. Never expose the secret key.  
* **Supabase queries** must use `.select()` with explicit column lists — never `select('*')` in production.  
* **TanStack Table** renders large datasets via virtual scrolling. Use `@tanstack/react-virtual` if row counts exceed 500\.

### **12.4 Naming Conventions**

| Item | Convention | Example |
| ----- | ----- | ----- |
| React components | PascalCase | `IncidentTable.tsx` |
| Custom hooks | camelCase with `use` prefix | `useIncidents.ts` |
| Zustand stores | camelCase with `use` prefix | `useMapStore.ts` |
| Utility functions | camelCase | `formatUrgency.ts` |
| Types/Interfaces | PascalCase | `type IncidentStatus` |
| Tailwind class merging | Always use `cn()` util | `cn('base', conditional)` |
| Server actions | PascalCase verbs | `AssignIncident.ts` |

---

## **13\. Environment Configuration**

### **13.1 Required Environment Variables**

\# .env.example — commit this file, never .env.local

\# Supabase  
NEXT\_PUBLIC\_SUPABASE\_URL=https://your-project.supabase.co  
NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY=your-anon-key           \# Safe to expose (RLS enforces security)  
SUPABASE\_SERVICE\_ROLE\_KEY=your-service-role-key       \# Server-only. NEVER expose to client.

\# Mapbox  
NEXT\_PUBLIC\_MAPBOX\_TOKEN=pk.your-mapbox-token         \# Restrict to domain in Mapbox dashboard

\# AI Processing  
GEMINI\_API\_KEY=your-gemini-key                        \# Server-only

\# Twilio (WhatsApp webhook authentication)  
TWILIO\_AUTH\_TOKEN=your-twilio-token                   \# Server-only  
TWILIO\_ACCOUNT\_SID=your-account-sid                   \# Server-only

\# Application  
NEXT\_PUBLIC\_APP\_URL=https://impactlens.app

### **13.2 Variable Access Rules**

* Variables prefixed with `NEXT_PUBLIC_` are embedded into the client bundle at build time. They are visible to all users.  
* All secret keys (`SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `TWILIO_AUTH_TOKEN`) must only be accessed in `app/api/` route handlers or `lib/supabase/server.ts`.  
* Add a runtime check in `next.config.ts` to throw at build time if required server variables are missing.

---

## **14\. Testing Strategy**

### **14.1 Test Layers**

| Layer | Tool | Coverage Target |
| ----- | ----- | ----- |
| Unit tests | Vitest | Utility functions, RBAC logic, store actions |
| Component tests | Testing Library \+ Vitest | All shared components, permission gates |
| Integration tests | Testing Library | Data grid filtering, form submissions |
| E2E (future) | Playwright | Login flow, incident creation, dispatch |

### **14.2 Critical Test Cases — Implement Before Launch**

// tests/rbac.test.ts  
describe('can()', () \=\> {  
  it('grants super\_admin all permissions', () \=\> { ... });  
  it('denies volunteer canDispatch', () \=\> { ... });  
  it('denies dispatcher canManageOrg', () \=\> { ... });  
});

// tests/useFilterStore.test.ts  
describe('useFilterStore', () \=\> {  
  it('persists filters across remounts', () \=\> { ... });  
  it('resetFilters returns to DEFAULT\_FILTERS', () \=\> { ... });  
});

// tests/csv.test.ts  
describe('exportIncidentsToCsv', () \=\> {  
  it('produces valid CSV with correct headers', () \=\> { ... });  
  it('handles incidents with null fields gracefully', () \=\> { ... });  
});

---

## **15\. Deployment Checklist**

Before merging to `main` and triggering a production deployment, the following gates must pass:

### **Pre-Deploy**

* \[ \] `npx tsc --noEmit` passes with zero errors  
* \[ \] `npx eslint . --max-warnings 0` passes  
* \[ \] All unit tests pass (`vitest run`)  
* \[ \] `SUPABASE_SERVICE_ROLE_KEY` is **not** referenced anywhere in `components/` or `app/` (except `app/api/`)  
* \[ \] All Supabase tables have RLS enabled and policies applied  
* \[ \] Mapbox token is restricted to production domain  
* \[ \] `next build` completes without warnings about large bundle sizes  
* \[ \] Dynamic import applied to `MapEngine` and all Recharts components  
* \[ \] Error Boundaries are present around map, analytics, and grid modules

### **Post-Deploy**

* \[ \] Supabase Realtime is enabled for the `incidents` table in the Supabase dashboard  
* \[ \] Test a live WhatsApp message → confirm pin drops on map in \< 3 seconds  
* \[ \] Confirm `volunteer` role cannot access `/settings` (redirected to `/map`)  
* \[ \] Confirm CSV export works for a dispatchers's filtered incident set  
* \[ \] Confirm map clusters on zoom-out and expands on zoom-in  
* \[ \] Test on a physical tablet (768px) — sidebar is a Sheet, map is full-width

---

*ImpactLens Developer Master Plan — End of Document*

*This document is the single source of truth for the engineering team. All architectural decisions not covered here should be raised as a GitHub Discussion before implementation. Do not deviate from the state management boundaries, RBAC rules, or TypeScript strictness settings defined above.*

