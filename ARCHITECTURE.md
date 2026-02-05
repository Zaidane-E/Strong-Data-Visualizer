# Strong CSV Visualizer

A client-side web application for analyzing and visualizing workout data exported from the Strong app.
The system is designed to be static, privacy-preserving, maintainable, and extensible, with no dedicated backend.

---

## 1. Goals and Constraints

### Primary Goals
- Visualize Strong CSV gym data clearly and interactively
- Keep user data local to the browser
- Deploy as a static app on Vercel
- Remain maintainable as features and contributors grow
- Support exporting analyzed data to Google Sheets

### Explicit Constraints
- No traditional backend or database
- CSV size expected ≤ 1–2 MB
- No background jobs or live syncing
- Google Sheets is an output, not a data source

---

## 2. Architectural Principles

This project follows a **layered, data-first architecture**:

- Data parsing and normalization are isolated from UI
- Analysis logic is deterministic and framework-agnostic
- UI is a thin projection layer over derived data
- External integrations are treated as adapters

This avoids React-driven data coupling and keeps the system testable.

---

## 3. Tech Stack

### Core
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Deployment**: Vercel (static output)

### Data Handling
- **CSV Parsing**: PapaParse (client-side)
- **Data Storage**: In-memory normalized model
- **Optional Caching**: LocalStorage or IndexedDB

### Visualization
- **Charts**: Chart.js (single charting library)

### External Integration
- **Google Sheets**: Google Identity Services + Sheets API (OAuth, write-only)

### Styling
- **CSS**: Tailwind CSS (utility-first, consistent UI primitives)

---

## 4. High-Level Data Flow

1. User uploads Strong CSV
2. CSV is parsed and normalized into domain entities
3. Derived metrics are computed from normalized data
4. UI renders visualizations based on derived data
5. Optional: user pushes selected tables to Google Sheets

The CSV is the single source of truth.

---

## 5. Folder Architecture

src/
├── app/
│ ├── layout.tsx # App shell
│ ├── page.tsx # Main dashboard entry
│ └── globals.css
│
├── components/
│ ├── charts/ # Chart components (pure, reusable)
│ │ ├── VolumeOverTime.tsx
│ │ ├── ExerciseProgress.tsx
│ │ └── FrequencyHeatmap.tsx
│ │
│ ├── ui/ # Generic UI components
│ │ ├── Button.tsx
│ │ ├── Card.tsx
│ │ └── Select.tsx
│ │
│ └── UploadCSV.tsx # CSV upload entry point
│
├── domain/
│ ├── models/ # Core domain types
│ │ ├── Set.ts
│ │ ├── Exercise.ts
│ │ ├── Workout.ts
│ │ └── Metrics.ts
│ │
│ ├── normalizers/ # CSV → domain translation
│ │ └── strongNormalizer.ts
│ │
│ └── analytics/ # Pure analysis functions
│ ├── volume.ts
│ ├── oneRM.ts
│ ├── frequency.ts
│ └── trends.ts
│
├── services/
│ ├── csv/
│ │ └── parseCSV.ts # PapaParse wrapper
│ │
│ ├── sheets/
│ │ ├── auth.ts # Google OAuth logic
│ │ └── writeSheet.ts # Sheets API adapter
│ │
│ └── storage/
│ └── cache.ts # Optional local persistence
│
├── state/
│ └── useWorkoutData.ts # Central app state hook
│
├── workers/
│ └── csvWorker.ts # Optional Web Worker for parsing
│
├── utils/
│ ├── dates.ts
│ ├── units.ts
│ └── math.ts
│
└── types/
  └── strongCSV.ts # Raw CSV column typings

## 6. Domain Model

This section defines the domain model and derived metrics based on the **actual Strong CSV export format**.

The CSV is semicolon-delimited and represents **one row per set**, not per workout or per exercise.  
All higher-level concepts are derived from this flat structure.

---

## Raw CSV Structure (Source of Truth)

Each row corresponds to a single performed set.

Relevant columns from Strong:

- `Workout #`  
- `Date` (timestamp)
- `Workout Name`
- `Duration (sec)`
- `Exercise Name`
- `Set Order`
- `Weight (kg)`
- `Reps`
- `RPE`
- `Distance (meters)`
- `Seconds`
- `Notes`
- `Workout Notes`

Important observations:
- Workouts are implicitly grouped by `Workout #`
- Exercises are identified by name only
- Units are already normalized (kg, seconds, meters)
- Cardio and lifting sets share the same schema

---

## Normalized Domain Model

The application converts raw rows into **explicit domain entities**.
These entities do not map 1:1 to CSV rows; they are constructed.

---

### `Set`

Atomic unit. One CSV row → one Set.

```ts
Set {
  workoutId: string
  exerciseId: string
  date: Date
  setOrder: number

  weightKg: number | null
  reps: number | null
  rpe: number | null

  distanceMeters: number | null
  durationSeconds: number | null

  volumeKg: number | null
}
Workout {
  id: string
  date: Date
  name: string
  durationSeconds: number
  sets: Set[]
}
Exercise {
  id: string
  name: string
}
```

## Derived Metrics

All derived metrics are **pure computations** over the normalized domain model.
They are never persisted and can be recomputed deterministically from the CSV.

Metrics are grouped by intent, not by visualization.

---

### Strength Training Metrics

Computed only for sets where `weightKg` and `reps` are present.

#### Volume
- Volume per set  
  `volumeKg = weightKg * reps`
- Total volume per workout
- Daily volume
- Weekly volume
- Volume per exercise
- Rolling volume averages (e.g. 7-day, 28-day)

Used for workload tracking and trend analysis.

---

### Performance and Progression Metrics

Computed per exercise.

#### Maximums
- Max weight per workout
- Max weight per day
- All-time max per exercise

#### Estimated Strength
- Estimated 1RM per set  
  `1RM ≈ weightKg * (1 + reps / 30)`
- Best estimated 1RM per day
- Estimated 1RM trend over time

Used to visualize long-term strength progression independent of rep ranges.

---

### Frequency and Consistency Metrics

Computed from workouts and sets.

- Workouts per week
- Training days per week
- Sets per exercise per week
- Exercise frequency distribution
- Weekday heatmap (training consistency)

Used to show adherence and habit patterns.

---

### Exercise Distribution Metrics

- Set count per exercise
- Volume share per exercise
- Top N exercises by volume
- Exercise diversity over time

Used to detect bias or imbalance in training.

---

### Cardio Metrics

Computed only for sets with cardio-related fields.

- Total distance per workout
- Total duration per workout
- Distance over time
- Time spent in cardio per week
- Pace trends where both distance and duration exist

Cardio and strength metrics are never mixed.

---

### Time-Based Aggregations

All metrics can be aggregated by:
- Day
- Week (ISO week)
- Month

Aggregation is configurable and applied at query time.

---

### Explicit Non-Metrics

The system intentionally does NOT compute:
- Muscle group workload
- Fatigue or recovery scores
- Program detection
- Exercise equivalency normalization

These require additional user input or external data and are considered future extensions.

---

### Design Guarantees

- Metrics are reproducible
- Metrics are composable
- Metrics do not mutate domain entities
- Adding a new metric does not require schema changes

The normalized data model is the ceiling.
Metrics are projections.


## 7. State Management Strategy

- One top-level hook (`useWorkoutData`)
- Stores:
  - normalized domain data
  - memoized derived metrics
- UI components subscribe to derived outputs only

This prevents:
- duplicated parsing
- unnecessary re-renders
- logic leakage into components

---

## 8. Google Sheets Integration Design

- Explicit user action only
- OAuth handled entirely in-browser
- Sheets treated as an export target
- Writes:
  - Normalized raw sets (tab 1)
  - Aggregated metrics (tab 2+)

No background sync. No bidirectional coupling.

---

## 9. Maintainability and Team Scaling

### Why this architecture scales
- Domain logic is framework-agnostic
- Analysis functions are pure and testable
- UI components are replaceable projections
- External services are isolated adapters

### Contributor boundaries
- Data engineers work in `domain/analytics`
- Frontend devs work in `components/`
- Integrations live in `services/`

Minimal cross-team friction.

---

## 10. Explicit Non-Goals

- Multi-user accounts
- Persistent server-side storage
- Real-time syncing
- Mobile-native clients (for now)

---

## 11. Summary

This project is intentionally:
- Client-side
- Deterministic
- Privacy-first
- Data-oriented

The architecture favors long-term clarity over short-term shortcuts, while remaining lightweight enough to build and iterate quickly.