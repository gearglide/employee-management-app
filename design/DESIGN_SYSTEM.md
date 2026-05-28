---
name: Kinetic Enterprise
colors:
surface: '#f8f9fa'
surface-dim: '#d9dadb'
surface-bright: '#f8f9fa'
surface-container-lowest: '#ffffff'
surface-container-low: '#f3f4f5'
surface-container: '#edeeef'
surface-container-high: '#e7e8e9'
surface-container-highest: '#e1e3e4'
on-surface: '#191c1d'
on-surface-variant: '#44474f'
inverse-surface: '#2e3132'
inverse-on-surface: '#f0f1f2'
outline: '#747780'
outline-variant: '#c4c6d0'
surface-tint: '#425e91'
primary: '#002452'
on-primary: '#ffffff'
primary-container: '#1b3a6b'
on-primary-container: '#89a5dd'
inverse-primary: '#acc7ff'
secondary: '#505f76'
on-secondary: '#ffffff'
secondary-container: '#d0e1fb'
on-secondary-container: '#54647a'
tertiary: '#002b25'
on-tertiary: '#ffffff'
tertiary-container: '#00433b'
on-tertiary-container: '#00b9a6'
error: '#ba1a1a'
on-error: '#ffffff'
error-container: '#ffdad6'
on-error-container: '#93000a'
primary-fixed: '#d7e2ff'
primary-fixed-dim: '#acc7ff'
on-primary-fixed: '#001a40'
on-primary-fixed-variant: '#294678'
secondary-fixed: '#d3e4fe'
secondary-fixed-dim: '#b7c8e1'
on-secondary-fixed: '#0b1c30'
on-secondary-fixed-variant: '#38485d'
tertiary-fixed: '#62fae3'
tertiary-fixed-dim: '#3cddc7'
on-tertiary-fixed: '#00201c'
on-tertiary-fixed-variant: '#005047'
background: '#f8f9fa'
on-background: '#191c1d'
surface-variant: '#e1e3e4'
typography:
display:
fontFamily: Sora
fontSize: 48px
fontWeight: '700'
lineHeight: '1.1'
letterSpacing: -0.02em
headline-lg:
fontFamily: Sora
fontSize: 32px
fontWeight: '600'
lineHeight: '1.2'
letterSpacing: -0.01em
headline-lg-mobile:
fontFamily: Sora
fontSize: 24px
fontWeight: '600'
lineHeight: '1.2'
headline-md:
fontFamily: Sora
fontSize: 24px
fontWeight: '600'
lineHeight: '1.3'
body-lg:
fontFamily: Plus Jakarta Sans
fontSize: 18px
fontWeight: '400'
lineHeight: '1.6'
body-md:
fontFamily: Plus Jakarta Sans
fontSize: 16px
fontWeight: '400'
lineHeight: '1.5'
body-sm:
fontFamily: Plus Jakarta Sans
fontSize: 14px
fontWeight: '400'
lineHeight: '1.5'
label-md:
fontFamily: Plus Jakarta Sans
fontSize: 14px
fontWeight: '600'
lineHeight: '1'
letterSpacing: 0.01em
label-sm:
fontFamily: Plus Jakarta Sans
fontSize: 12px
fontWeight: '700'
lineHeight: '1'
letterSpacing: 0.03em
rounded:
sm: 0.25rem
DEFAULT: 0.5rem
md: 0.75rem
lg: 1rem
xl: 1.5rem
full: 9999px
spacing:
base: 8px
xs: 4px
sm: 8px
md: 16px
lg: 24px
xl: 32px
sidebar_width: 240px
container_max_width: 1440px
gutter: 24px
Brand & Style
The design system is engineered for WorkSync Pro, focusing on high-efficiency employee management. The brand personality is professional, authoritative, and frictionless, aimed at HR administrators and department leads who require clarity over complexity.
The visual style follows a Modern Corporate Minimalism approach. It prioritizes information density without sacrificing breathing room. The aesthetic is defined by "Quiet Precision"—using ample whitespace, a constrained color palette, and geometric rigor to create a sense of organized calm in a data-heavy environment. The UI should feel reliable and high-end, evoking the stability of an established institution with the speed of a modern SaaS tool.
Colors
The palette is anchored by Deep Navy (#1B3A6B), providing a strong sense of trust and hierarchy.
Primary: Deep Navy is reserved for primary actions, active navigation states, and key brand moments.
Secondary: Slate Gray (#64748B) is used for secondary text, icons, and non-critical UI elements to reduce visual noise.
Tertiary: Muted Teal (#2DD4BF) serves as a functional accent for success states and "positive" data trends.
Backgrounds: A tiered system using pure White (#FFFFFF) for cards/elevated surfaces and Off-White (#F8F9FA) for the main application canvas to create subtle depth.
Borders: Light Gray (#E2E8F0) provides structure without creating heavy visual barriers.
Typography
This design system utilizes a dual-typeface strategy to balance modern tech with corporate reliability.
Sora is used for headlines. Its geometric construction and unique ink traps provide a distinct, tech-forward look that commands attention in dashboard summaries and page titles.
Plus Jakarta Sans is the workhorse for body copy and UI labels. It offers exceptional legibility at small sizes and a friendly, open feel that reduces "form fatigue" during long sessions of data entry or employee review.
Text hierarchy is strictly enforced: headings use tighter line-heights and slight negative letter-spacing, while body text is given generous leading to ensure readability across data-dense tables.
Layout & Spacing
The layout is built on a rigorous 8px grid system. All padding, margins, and component heights must be multiples of 8 to ensure visual harmony and developer predictability.
Desktop: A 12-column fluid grid is used for the main content area, positioned to the right of a fixed 240px sidebar. Content is housed within a max-width container of 1440px for readability on ultrawide monitors.
Tablets: The sidebar collapses into a narrow icon-only rail (64px) or a hidden hamburger menu. The 12-column grid transitions to 8 columns.
Mobile: A single-column fluid layout with 16px side margins.
The "Space-First" philosophy dictates that data groups should be separated by whitespace rather than lines whenever possible, using the `lg` (24px) spacing unit for vertical rhythm between sections.
Elevation & Depth
This design system avoids heavy skeuomorphism, relying instead on Tonal Layering and subtle Ambient Shadows.
Depth is communicated through three levels:
Level 0 (Canvas): Background color (#F8F9FA). This is the lowest point of the UI.
Level 1 (Cards/Surfaces): White (#FFFFFF) with a 1px border (#E2E8F0) and a very soft shadow: `0 2px 12px rgba(0,0,0,0.07)`. This is used for the primary content blocks and data tables.
Level 2 (Overlays/Popovers): White (#FFFFFF) with a more pronounced shadow: `0 10px 25px rgba(27,58,107,0.10)`. This is used for dropdowns, modals, and tooltips to pull them away from the interface.
Interactive elements like buttons should not shift in elevation on hover; instead, they use color shifts to indicate state change, maintaining a flat, stable feel.
Shapes
The shape language is defined by "The Soft Square." A consistent 16px (1rem) radius is applied to all primary containers and cards, creating a modern and approachable silhouette.
Standard Radius: 16px (cards, modals, large sections).
Component Radius: 8px (input fields, buttons).
Pill Radius: 9999px (status badges, toggle switches, search bars).
The use of pill-shaped badges provides a necessary organic contrast to the rigid 8px grid and square card layouts, helping status indicators stand out immediately.
Components
Buttons
Primary buttons use the Deep Navy background with white text. Secondary buttons use the Light Gray border with Deep Navy text. All buttons have an 8px radius and a height of 40px for standard actions.
Data Tables
Tables are the heart of this system. They should have no outer border, only 1px horizontal dividers (#E2E8F0). The header row uses a subtle background (#F1F4F8) and `label-sm` typography. Row hovering should trigger a change to #F8F9FA.
Status Badges
Pill-shaped (fully rounded) with low-opacity backgrounds and high-contrast text.
Active: Teal background (10% opacity) + Teal text.
Inactive: Slate Gray (10% opacity) + Slate Gray text.
Navigation
The 240px sidebar uses a clean, vertical list. Active links are indicated by a 4px Deep Navy vertical "accent bar" on the left edge and a weighted font (`label-md`). Icons are Lucide-style, 20px in size, using thin 1.5pt strokes.
Input Fields
Inputs use a 1px #E2E8F0 border, 8px radius, and White background. On focus, the border shifts to Deep Navy (#1B3A6B) with a subtle 2px glow of the same color at 10% opacity. Labels always sit above the field using `label-md`.