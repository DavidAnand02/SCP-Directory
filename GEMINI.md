# SCP Foundation Internal Directory & Admin Terminal (v4.0.2)

## Project Overview
This application is a high-fidelity, immersive internal directory and administrative terminal for the SCP Foundation. It provides a secure interface for Level 4 and Level 5 personnel to browse, analyze, and manage anomalous entities within the Foundation's database.

The project is designed with a "Terminal/Brutalist" aesthetic, utilizing high-contrast typography, glass-morphism panels, and scanline effects to evoke a sense of classified government hardware.

## Core Capabilities
- **Advanced Directory**: Browse the full SCP database with real-time filtering by Object Class, Disruption Class, Risk Class, and more.
- **Deep Analytics**: A comprehensive data visualization suite using Recharts, featuring:
    - Strategic Overviews (Containment, Disruption, Risk).
    - Anomalous Profiling (Ontology, Morphology, Anomaly Types).
    - Containment & Logistics (Status, Facility Distribution, Departmental Workload).
    - Historical Data (Discovery Timelines, Methods, and Locations).
    - Advanced Anomaly Profiling (Origin Analysis, Interaction Types, Natural Law Violations, Spread Mechanisms).
- **Admin Terminal (CRUD)**: Full administrative control for authorized personnel to create, edit, and delete SCP entries.
- **Secure Media Storage**: Integrated file upload system for SCP visual data (images) and audio logs, powered by Supabase Storage.
- **Data Integrity**: Automatic sanitization of non-informative values (e.g., 'missing', 'not mentioned') in analytical views and consistent redaction (`[REDACTED]`) in detail views.

## Tech Stack
- **Frontend**: React 18+, TypeScript, Vite.
- **Styling**: Tailwind CSS (Utility-first, mobile-responsive).
- **Animations**: Framer Motion (Page transitions, panel entrances).
- **Icons**: Lucide React.
- **Charts**: Recharts (Customized for instant feedback and terminal aesthetic).
- **Backend**: Supabase (PostgreSQL database, Auth, and Storage).

## Database Schema (77 Columns)
The application uses a highly granular schema to capture every forensic detail of an anomaly. Key fields include:
- **Identification**: `scp_designation`, `code_name`, `rating`, `original_scp_article_author`.
- **Classification**: `object_containment_class`, `disruption_class`, `risk_class`, `ontological_category`, `morphology`, `anomaly_type`.
- **Forensics**: `origin`, `interaction_type`, `affected_natural_laws`, `spread_mechanism`, `abilities`, `weaknesses`.
- **Logistics**: `containment_facility`, `respective_department`, `involved_personnel` (Doctors, Researchers, Agents, MTFs).
- **Historical**: `date_discovered`, `country_of_discovery`, `discovery_method`.

## Instructions for Future Models
If you are taking over this project, please adhere to the following guidelines:

### 1. UI/UX Consistency
- Maintain the **Foundation Aesthetic**: Use the `terminal-text`, `glass-panel`, and `scanline-container` classes.
- **Typography**: Headers should be uppercase, tracking-widest, and often use `font-mono`.
- **Color Palette**: Stick to the established `foundation-accent` (#ff4400), `foundation-terminal` (#00ff41), and `foundation-muted` (#888).

### 2. Data Handling
- **Normalization**: Always use the `normalizeValue` utility in `src/App.tsx` when processing data for charts to ensure consistency across the 77-column dataset.
- **Exclusion**: When building new charts, ensure you filter out values in the `EXCLUDED_VALUES` list (e.g., 'missing', 'not in source') to keep the analysis informative.
- **Redaction**: Use the `DetailItem` component for displaying SCP details; it handles the logic for replacing missing/non-informative data with `[REDACTED]`.

### 3. Charting (Recharts)
- **Instant Feedback**: Always set `isAnimationActive={false}` on `Tooltip` components to prevent "fly-in" animations, as per user preference for a snappier feel.
- **Custom Tooltips**: Use the `CustomBarTooltip` and `CustomPieTooltip` components to maintain the terminal look.

### 4. Supabase Integration
- **Client Initialization**: The client is initialized in `src/lib/supabase.ts`. It includes logic to handle missing or placeholder credentials gracefully.
- **RLS Policies**: Ensure that any new tables or storage buckets have appropriate Row Level Security policies configured in the Supabase dashboard.

## Setup & Environment Variables
The following environment variables are required in the `.env` file:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Recent Refinements
- Implemented **Advanced Anomaly Profiling** charts (Origin, Interaction, Natural Laws, Spread).
- Corrected bar chart hover effects (removed oversized white outlines).
- Global exclusion of 'missing' values from all analytical charts.
- Enhanced error handling for Supabase network failures with user-friendly hints.
