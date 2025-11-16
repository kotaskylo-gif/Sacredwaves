# Sacred Sounds Reversed - Ancient Phonological Teachings

A spiritual web application that combines audio technology with ancient wisdom, allowing users to explore sacred sounds in reverse while learning about their profound meanings.

## Overview

This app teaches users about ancient phonological sacred sounds from various spiritual traditions while providing tools to record and reverse audio, revealing hidden sonic layers and meanings.

## Core Features

### 1. Audio Reversal Tools
- **Microphone Recording**: Record your voice with live waveform visualization, then hear it played backwards with true audio buffer reversal
- **Waveform Comparison**: Side-by-side visualization of original vs reversed audio
- **Playback Controls**: Adjust speed from 0.5x to 2x
- **Download**: Save reversed audio as WAV files

### 2. Sacred Sounds Library
Six ancient sacred sounds from world spiritual traditions:
- **Om (Aum)** - Hindu/Buddhist primordial sound
- **Hu** - Sufi divine breath
- **So Hum** - Vedic breath mantra
- **Nam-myoho-renge-kyo** - Buddhist Lotus Sutra chant
- **Shalom** - Hebrew peace and wholeness
- **Amen** - Abrahamic affirmation

Each sound includes: symbol, origin, description, pronunciation guide, spiritual meaning, and frequency information.

### 3. Educational Teachings
Eight detailed teachings organized by category:
- Foundational Sounds
- Breath & Sound
- Buddhist Wisdom
- Sacred Words
- Modern Insights

Teachings explore the spiritual significance, historical context, and scientific perspectives on sacred phonology.

### 4. Beautiful UI
- Cosmic hero section with sacred geometry
- Dark mode support
- Purple/violet spiritual color palette
- Responsive design
- Full accessibility

## Technical Stack

### Frontend
- React 18 + TypeScript
- Wouter for routing
- TanStack Query for data fetching
- Shadcn UI components
- Tailwind CSS
- Web Audio API for audio processing

### Backend
- Express.js
- In-memory storage (MemStorage)
- RESTful API endpoints

### Audio Technology
- MediaRecorder API for capturing microphone input
- AnalyserNode for live waveform visualization
- AudioBuffer reversal (sample-by-sample inversion)
- Canvas API for waveform rendering

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── audio-recorder.tsx       # Main audio tools
│   │   │   ├── sacred-sounds-library.tsx # Sound cards grid
│   │   │   ├── educational-section.tsx   # Teachings display
│   │   │   ├── hero-section.tsx         # Landing hero
│   │   │   ├── navbar.tsx               # Top navigation
│   │   │   ├── footer.tsx               # Site footer
│   │   │   ├── theme-provider.tsx       # Dark mode
│   │   │   └── ui/                      # Shadcn components
│   │   ├── pages/
│   │   │   └── home.tsx                 # Main page
│   │   └── App.tsx                      # Root component
│   └── index.html
├── server/
│   ├── index.ts                         # Express server
│   ├── routes.ts                        # API endpoints
│   └── storage.ts                       # Data storage & seed
├── shared/
│   └── schema.ts                        # Type definitions
└── attached_assets/
    └── generated_images/                # Spiritual imagery
```

## API Endpoints

### Sacred Sounds
- `GET /api/sacred-sounds` - List all sacred sounds
- `GET /api/sacred-sounds/:id` - Get specific sound
- `POST /api/sacred-sounds` - Create new sound

### Teachings
- `GET /api/teachings` - List all teachings
- `GET /api/teachings/:id` - Get specific teaching
- `GET /api/teachings/sound/:soundId` - Get teachings for a sound
- `POST /api/teachings` - Create new teaching

## Known Limitations

### Text-to-Speech Auto-Reversal
The Web Speech API (`speechSynthesis`) operates independently from the Web Audio API, making it impossible to programmatically capture synthesized speech output in browsers. 

**Current Solution**: The "Text-to-Speech" feature speaks text aloud and guides users to capture it with the microphone for reversal. This two-step workflow provides the same result while working within browser constraints.

**Future Enhancement**: Could be implemented with server-side TTS API (Google Cloud TTS, AWS Polly, etc.) or client-side TTS library that produces AudioBuffer.

## Running the Application

```bash
npm run dev
```

The application runs on port 5000 and serves both frontend and backend.

## Design Philosophy

The app follows a "Sacred Minimalism" design approach:
- Clean, uncluttered interfaces promoting focus
- Subtle sacred geometry patterns as decorative elements
- Calming purple/violet color palette (270° hue)
- Smooth, purposeful animations
- Balance between functional audio tools and spiritual aesthetics

## Future Enhancements

- Server-side TTS for automated text reversal
- More sacred sounds from additional traditions
- User accounts to save recordings
- Social sharing of reversed audio
- Advanced audio effects (pitch shift, echo, etc.)
- Meditation timer with reversed mantras
- Progressive Web App (PWA) for offline use

## Credits

Spiritual imagery generated for the project, including cosmic backgrounds and sacred symbols (Om, Hu, Flower of Life, Sri Yantra).
