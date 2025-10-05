# FonLog Audio Transcription Feature Documentation

## Overview

This feature captures audio from FonLog mobile application and converts it to text using advanced speech recognition. It supports multiple recording modes and intelligent speech segmentation.

## Key Features

- **Continuous Recording**: Background audio capture during time studies
- **Manual Recording**: User-controlled start/stop recording
- **AI Voice Input**: Long-press voice interaction with immediate transcription
- **Smart Segmentation**: Voice Activity Detection (VAD) for speech isolation
- **Offline Queue**: Audio files stored locally when offline, processed when online

## General Flow

```mermaid
flowchart LR
    A["User<br/>Interaction"] --> B["Audio<br/>Recording"]
    B --> C["Speech<br/>Segmentation"]
    C --> D["Transcription<br/>API"]
    D --> E["Text<br/>Storage"]
    E --> F["UI<br/>Display"]
```

