---
name: Kinship Finance
colors:
  surface: '#fef8f7'
  surface-dim: '#ded9d8'
  surface-bright: '#fef8f7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f8f2f1'
  surface-container: '#f2edec'
  surface-container-high: '#ece7e6'
  surface-container-highest: '#e7e1e0'
  on-surface: '#1d1b1b'
  on-surface-variant: '#4e4544'
  inverse-surface: '#323030'
  inverse-on-surface: '#f5efef'
  outline: '#807474'
  outline-variant: '#d1c3c3'
  surface-tint: '#685b5b'
  primary: '#685b5b'
  on-primary: '#ffffff'
  primary-container: '#ffedec'
  on-primary-container: '#776a6a'
  inverse-primary: '#d3c3c2'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#5a605c'
  on-tertiary: '#ffffff'
  tertiary-container: '#edf2ed'
  on-tertiary-container: '#696e6b'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#f0dfde'
  primary-fixed-dim: '#d3c3c2'
  on-primary-fixed: '#221919'
  on-primary-fixed-variant: '#4f4444'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#dfe4df'
  tertiary-fixed-dim: '#c3c8c3'
  on-tertiary-fixed: '#171d1a'
  on-tertiary-fixed-variant: '#424845'
  background: '#fef8f7'
  on-background: '#1d1b1b'
  surface-variant: '#e7e1e0'
typography:
  display:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 48px
---

## Brand & Style

The design system is anchored in a philosophy of "Transparent Warmth." It aims to transform the often-stressful nature of shared finances into a calm, collective experience. The brand personality is dependable and professional, yet retains a soft, approachable edge to reflect the intimacy of a household.

The design style is **Minimalist** with **Modern Fintech** influences. It prioritizes clarity through generous whitespace, high-quality typography, and a "soft-touch" interface. By eschewing heavy borders and aggressive shadows in favor of tonal layering and subtle depth, the UI feels lightweight and premium, fostering a sense of financial safety and social harmony.

## Colors

The palette is designed to be low-friction and legible. 

- **Primary (Warm Peach):** Used sparingly as a brand accent, for CTA highlights, or to soften the "cold" nature of financial data.
- **Background & Surface:** The foundation is Pure White (`#FFFFFF`). We use the Surface Light Grey (`#F9FAFB`) to create subtle containment for cards and input regions without the need for harsh lines.
- **Semantic Colors:** Success Green (`#10B981`) and Error Red (`#EF4444`) are used exclusively for directional cash flow (inflow vs. outflow) and status indicators.
- **Typography:** Deep Charcoal (`#111827`) provides maximum contrast for headlines, while Cool Grey (`#6B7280`) is reserved for metadata and secondary labels to maintain visual hierarchy.

## Typography

This design system utilizes **Inter** across all levels to ensure a systematic, utilitarian, yet modern feel. 

- **Headlines:** Use tighter letter-spacing and semi-bold weights to create a strong visual anchor for page titles and section headers.
- **Body:** Standardized at 16px for optimal readability. Use the `body-lg` variant for introductory text or featured card content.
- **Numerical Data:** For fund balances and transaction amounts, use `headline-lg` with tabular lining figures if available, ensuring numbers align vertically for easy comparison.

## Layout & Spacing

The layout follows a **Fluid Grid** model with high internal margins to maintain a spacious, "breathable" feel. 

- **Desktop:** 12-column grid with 24px gutters. Content is centered with a max-width of 1200px.
- **Mobile:** 4-column grid with 16px margins. 
- **Spacing Logic:** All spacing is based on a 4px baseline. Use `lg` (24px) for padding inside cards and `xl` (32px) for vertical separation between major page sections.

## Elevation & Depth

Hierarchy is established through **Tonal Layers** supplemented by **Ambient Shadows**.

- **Level 0 (Background):** Pure White (`#FFFFFF`).
- **Level 1 (Surface):** Light Grey (`#F9FAFB`). Used for recessed areas or subtle section backgrounds.
- **Level 2 (Cards):** Elevated White. Uses a soft shadow: `0px 4px 20px rgba(0, 0, 0, 0.04)`. This is the primary container for key metrics.
- **Level 3 (Interactive):** Floating elements like Modals or Popovers. Uses a more pronounced shadow: `0px 10px 32px rgba(0, 0, 0, 0.08)`.

Avoid using borders for elevation; rely on the contrast between the surface color and the white cards.

## Shapes

The shape language is consistently **Rounded** to evoke friendliness and safety.

- **Standard Components:** Buttons and small chips use `rounded` (0.5rem / 8px).
- **Cards & Containers:** Key dashboard elements use `rounded-lg` (1rem / 16px) or `rounded-xl` (1.5rem / 24px) to create a soft, approachable framing for financial data.
- **Interactive States:** Focus rings should follow the radius of the element they surround, typically offset by 2px.

## Components

- **Buttons:** Primary buttons use the Warm Peach accent with Deep Charcoal text. For secondary actions, use a ghost style (no background) with a subtle hover state.
- **Cards:** The hallmark of the system. Large, white containers with 24px padding and soft shadows. Use for "Current Balance," "Total Due," or "Shared Goals."
- **Input Fields:** Minimalist and borderless. Use a `Surface` background (`#F9FAFB`) with a 12px corner radius. On focus, transition the background to white with a subtle 1px stroke in the Primary color.
- **Transaction List:** Rows are separated by whitespace rather than lines. Positive amounts (`+`) use the Success Green; expenses (`-`) use the Error Red. Use the `label-md` for timestamps and metadata.
- **Chips:** Small, pill-shaped indicators for "Paid," "Pending," or "Overdue." Use low-opacity versions of the semantic colors (e.g., 10% opacity Green background with 100% Green text).
- **Progress Bars:** Used for household savings goals. Use a thick 8px track with the Primary Peach for the background and Success Green for the progress fill.