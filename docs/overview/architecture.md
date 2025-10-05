# System Architecture

## Architecture Overview

The FonLog audio transcription system follows a layered component architecture with clear separation of concerns across UI, service, processing, and data layers.

## Component Architecture Diagram

```mermaid
flowchart TD
    %% UI Layer
    MA["MainActivity<br/>startRecording<br/>pauseRecording<br/>stopRecording"] 
    UI["UI Updates<br/>redraw<br/>Snackbar.show"]
    AB["ActBox<br/>onStartStopClick<br/>longPress"]
    
    %% Service Layer  
    AR["AudioRecorder<br/>startRecording<br/>startBlockRecording<br/>rotateRecording<br/>startTranscribeWithResponse"]
    LS["LogService<br/>triggerAudioUploader<br/>triggerAudioUploaderWithActivity"]
    
    %% Processing Layer
    WS["WavSegmenter<br/>detectSpeech<br/>slice"]
    AU["AudioUploader<br/>post<br/>handleTranscribeOnly<br/>handleTranscribeAndUpload"]
    
    %% Data Layer
    TR["Transcribe<br/>transcribe<br/>transcribeAllowCellular<br/>paragraphs"]
    JDB["JsonDB<br/>saveTranscript<br/>getTranscript"]
    DG["Deepgram API<br/>POST /v1/listen<br/>whisper-tiny"]
    
    %% Main UI Flow
    MA --> AR
    AB --> AR
    AR --> UI
    AR --> LS
    LS --> AU
    
    %% Processing Flow - Three Recording Scenarios
    AU --> |"timestudy/continuous"| WS
    AU --> |"activity scoped"| TR
    AR --> |"AI quick response"| TR
    WS --> TR
    
    %% Data Flow
    TR --> JDB
    TR --> DG
    JDB --> UI
    TR --> |"AI response"| UI
    
    %% Compact styling - boxes fit to content
    classDef uiLayer fill:#e1f5fe,stroke:#01579b,stroke-width:1px,font-size:10px
    classDef serviceLayer fill:#f3e5f5,stroke:#4a148c,stroke-width:1px,font-size:10px
    classDef processLayer fill:#e8f5e8,stroke:#1b5e20,stroke-width:1px,font-size:10px
    classDef dataLayer fill:#fff3e0,stroke:#e65100,stroke-width:1px,font-size:10px
    
    class MA,UI,AB uiLayer
    class AR,LS serviceLayer
    class WS,AU processLayer
    class TR,JDB,DG dataLayer
```

## Architecture Layers

### UI Layer (Light Blue)
**Components**: MainActivity, UI Updates, ActBox
- **MainActivity**: Primary user interface controller handling recording operations
  - `startRecording()` - Initiates audio recording process
  - `pauseRecording()` - Pauses active recording session
  - `stopRecording()` - Terminates recording and processes audio
- **UI Updates**: Manages visual feedback and notifications
  - `redraw()` - Updates interface elements
  - `Snackbar.show()` - Displays transcription results and feedback
- **ActBox**: Activity-specific UI component for user interactions
  - `onStartStopClick()` - Handles activity start/stop button presses
  - `longPress()` - Manages long press gestures for quick actions

### Service Layer (Light Purple)  
**Components**: AudioRecorder, LogService
- **AudioRecorder**: Core audio capture and processing service
  - `startRecording()` - Initiates audio recording process
  - `startBlockRecording()` - Begins block-based recording for continuous capture
  - `rotateRecording()` - Manages file rotation for long recordings
  - `startTranscribeWithResponse()` - Initiates recording with immediate AI transcription
- **LogService**: Coordination and routing service
  - `triggerAudioUploader()` - Initiates standard audio processing pipeline
  - `triggerAudioUploaderWithActivity()` - Triggers activity-scoped processing

### Processing Layer (Light Green)
**Components**: WavSegmenter, AudioUploader
- **WavSegmenter**: Voice activity detection and segmentation
  - `detectSpeech()` - Identifies speech segments in audio
  - `slice()` - Extracts speech segments for processing
- **AudioUploader**: Processing queue and workflow manager
  - `post()` - Handles standard file upload and processing
  - `handleTranscribeOnly()` - Manages transcription-only operations
  - `handleTranscribeAndUpload()` - Coordinates both transcription and upload

### Data Layer (Light Orange)
**Components**: Transcribe, JsonDB, Deepgram API
- **Transcribe**: Transcription orchestrator with multiple processing modes
  - `transcribe()` - Standard transcription process
  - `transcribeAllowCellular()` - Transcription with cellular data permission
  - `paragraphs()` - Formats transcription output into structured text
- **JsonDB**: Local data persistence
  - `saveTranscript()` - Stores transcription results locally
  - `getTranscript()` - Retrieves stored transcriptions
- **Deepgram API**: External speech-to-text service
  - `POST /v1/listen` - RESTful transcription endpoint
  - `whisper-tiny` - Optimized model for mobile processing

## Data Flow Summary

### Recording Flow (Three Main Scenarios)
1. **Time Study/Continuous Recording** → MainActivity/ActBox → AudioRecorder → LogService → AudioUploader → WavSegmenter → Transcribe
2. **Activity-Scoped Recording** → ActBox → AudioRecorder → LogService → AudioUploader → Transcribe (bypasses segmentation)
3. **AI Quick Response** → ActBox long press → AudioRecorder → Transcribe (direct path for immediate feedback)

### Transcription Flow  
1. **Speech Processing** → WavSegmenter identifies and segments speech (for continuous recordings)
2. **API Processing** → Transcribe coordinates with Deepgram API
3. **Data Storage** → JsonDB persists results locally
4. **UI Feedback** → Results displayed through UI Updates with immediate AI responses