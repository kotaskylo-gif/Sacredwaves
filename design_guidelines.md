# Design Guidelines: Ancient Sacred Sounds & Backwards Audio App

## Design Approach
**Hybrid Approach:** Combining Calm/Headspace's contemplative aesthetics with functional audio tool interfaces (inspired by modern audio apps). The design balances spiritual serenity with technical precision.

## Core Design Principles
1. **Sacred Minimalism:** Clean, uncluttered interfaces that promote focus and contemplation
2. **Geometric Harmony:** Subtle sacred geometry patterns (Flower of Life, Sri Yantra) as decorative elements
3. **Fluid Interaction:** Smooth, purposeful animations that feel meditative rather than flashy

## Typography
- **Primary Font:** Cormorant Garamond (elegant, spiritual feel for headings)
- **Secondary Font:** Inter (clean, readable for UI and body text)
- **Hierarchy:**
  - Display: 3xl to 5xl, medium weight
  - Headings: xl to 2xl, semibold
  - Body: base to lg, regular
  - Captions: sm, light

## Layout System
**Spacing Units:** Consistent use of Tailwind units: 2, 4, 6, 8, 12, 16, 24
- Section padding: py-16 to py-24
- Component spacing: gap-6 to gap-8
- Container: max-w-6xl for content sections

## Page Structure

### Hero Section (50vh - 70vh)
- Centered layout with gradient background suggesting ethereal/cosmic atmosphere
- Large prominent heading: "Unlock Ancient Sacred Sounds"
- Subheading explaining backwards audio + sacred teachings
- Dual CTA buttons: "Start Recording" and "Explore Teachings"
- Subtle animated sacred geometry watermark (slow rotation)

### Audio Tools Section
**Two-Column Layout (desktop) / Stacked (mobile):**

**Column 1: Backwards Audio Recorder**
- Large circular record button (breathing pulse animation when active)
- Waveform visualization display
- Text input field for text-to-speech
- Playback controls (play/pause, speed control)
- Download reversed audio button

**Column 2: Live Waveform Display**
- Real-time visual feedback
- Side-by-side comparison: original vs reversed
- Frequency analyzer option

### Sacred Sounds Library
**Grid Layout:** 3 columns (desktop), 2 (tablet), 1 (mobile)
- Cards for each sacred sound (Om, Hu, AUM, various mantras)
- Each card includes:
  - Large icon or symbol
  - Sound name and origin
  - Brief description (2-3 lines)
  - "Play" button with visual indicator
  - "Learn More" link

### Educational Content Section
**Alternating Layout Pattern:**
- Left: Teaching content + explanation
- Right: Interactive audio player or visualization
- Switch sides for each teaching block
- 4-6 teaching blocks total

### Practice Section
- Full-width interactive workspace
- Combine audio recording with guided exercises
- Progress tracker showing sounds explored
- Meditation timer integration

## Component Library

### Cards
- Soft rounded corners (rounded-xl)
- Subtle elevation (shadow-lg with soft spread)
- Padding: p-6 to p-8
- Hover: gentle lift (transform scale-102)

### Buttons
- Primary: Rounded-full, px-8 py-3
- Secondary: Outlined variant
- Icon buttons: Circular, p-4
- CTA buttons over images: backdrop-blur-md background

### Audio Controls
- Custom-styled range sliders with thumb indicators
- Circular play/pause buttons (large, at least 60px)
- Waveform: Canvas-based with gradient fills
- Volume: Vertical slider with icon

### Navigation
- Sticky top navbar with blur backdrop
- Logo/app name left-aligned
- Navigation links: centered or right-aligned
- "Get Started" CTA button

### Footer
- Three-column layout (desktop)
  - About & Philosophy
  - Quick Links (Teachings, Tools, Resources)
  - Newsletter signup
- Social links
- Copyright and attribution

## Images

### Hero Section
**Large background image:** Abstract cosmic/ethereal imagery suggesting sound waves, sacred geometry, or spiritual energy. Can be gradient overlay or actual photo. Should span full width, 50-70vh height.

### Educational Blocks
**Inline images:** Each teaching section includes relevant imagery:
- Ancient manuscripts or symbols
- Sacred geometry diagrams
- Cultural context photos (temples, meditation spaces)
- Size: approximately 400-600px width
- Placement: Alternating left/right with text

### Sacred Sounds Cards
**Icon-based imagery:** Each sound card has a symbolic representation (can be SVG icons or small images, 80-120px)

## Accessibility
- ARIA labels for all audio controls
- Keyboard navigation for playback
- Visual indicators for audio recording status
- Transcripts for educational audio content
- Focus states: 2px ring with appropriate offset

## Animations
**Minimal & Purposeful:**
- Recording button: gentle pulse (1.5s cycle)
- Waveform: smooth real-time updates
- Sacred geometry: subtle slow rotation (60s+ duration)
- Page transitions: fade-in-up for content blocks
- No distracting scroll-triggered animations

## Interactive States
- Hover: Subtle scale (102%) or shadow increase
- Active/Recording: Color shift to indicate status
- Playing: Animated waveform
- Loading: Smooth spinner matching sacred geometry theme

This design creates a harmonious blend of functional audio tools with spiritual aesthetics, encouraging both learning and contemplation.