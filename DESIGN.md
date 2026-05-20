# Design Brief: Employee Attendance & Payroll Manager

## Purpose & Tone
Professional, corporate HR SaaS dashboard. Trustworthy, organized, functional. Anti-decorative.

## Visual Direction
Clean modernism: deep blue primary (#003F7F in OKLCH 0.35 0.15 270), green accents (present/paid), amber (warnings), red (absent/unpaid). Mobile-first responsive. No gradients, no animations except functional transitions.

## Palette
| Name | Light | Dark | Usage |
|------|-------|------|-------|
| Primary | 0.35 0.15 270 | 0.72 0.12 270 | Buttons, navigation, borders, text emphasis |
| Success | 0.55 0.15 142 | 0.65 0.14 142 | Present attendance, paid salary, approved leaves |
| Warning | 0.7 0.16 65 | 0.72 0.15 65 | Pending states, action required |
| Destructive | 0.55 0.2 25 | 0.65 0.18 25 | Absent, unpaid, errors |
| Neutral | 0.92 0.01 0 | 0.25 0.01 270 | Backgrounds, dividers, disabled states |

## Typography
Display: General Sans 700; Body: General Sans 400; Mono: JetBrains Mono 400 for data tables. Type scale: 12px (xs), 14px (sm), 16px (base), 18px (lg), 20px (xl), 24px (2xl).

## Structural Zones
| Zone | Treatment | Purpose |
|------|-----------|----------|
| Header | bg-card, border-b-border | Org name, user role badge, logout |
| Sidebar (mobile: collapsed nav) | bg-sidebar, text-sidebar-foreground | Primary navigation: Dashboard, Attendance, Leaves, Payroll |
| Content | bg-background | Main view area with forms, tables, cards |
| Card surfaces | bg-card, shadow-card, border-border | Data cards, forms, employee records |
| Status badges | Color-coded (success/warning/destructive) | Attendance, salary, leave state |

## Spacing & Density
Mobile-first: 16px base spacing, 8px increments. Tables: 12px padding, 8px gaps. Cards: 16px padding. Header: 12px vertical, 16px horizontal.

## Component Patterns
Buttons: primary (solid blue), secondary (outline blue), destructive (solid red), ghost (text). Badges: status-present, status-absent, status-pending. Tables: striped rows (muted alternate), sortable headers (primary text). Forms: label-input stacks, inline validation.

## Motion
FadeIn (200ms ease-out), SlideIn (300ms ease-out) for new content. Smooth transitions (300ms) on hover states. No bounce, no bloom.

## Differentiation
State-coded UI: color-coding attendance (green/red) and salary (green/red/amber) removes cognitive load. Data-first layout prioritizes readability over decoration. Minimal shadows, no gloss.

## Dark Mode
Palette inverted intentionally: lighter blues for text contrast, darker card backgrounds, desaturated muted for secondary text. Full parity with light mode.

## Constraints
- No decorative gradients or glows.
- All colors map to semantic tokens (success, warning, destructive).
- Mobile-first breakpoints: sm (640px), md (768px), lg (1024px).
- Accessible: WCAG AA contrast minimum, semantic HTML, ARIA labels for complex widgets.
