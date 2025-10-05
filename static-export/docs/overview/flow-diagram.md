# Transcription Flow Process

The audio transcription system follows a modular architecture where each component has a specific responsibility in the recording and transcription pipeline. The system is designed to handle continuous audio recording, intelligent speech segmentation, and efficient transcription processing across multiple user scenarios.

### Audio Processing Flow
All scenarios converge on the same core processing:
1. WavSegmenter detects speech segments using Voice Activity Detection (VAD)
2. Transcribe sends segments to Deepgram API
3. AudioUploader handles the processing queue regardless of recording source
4. LogService acts as the central coordinator, managing the transition from recording to transcription

## Recording Scenarios

### 1. Time Study Recording
- Triggered by: Time Study button in MainActivity
- Target Activity: ActsUI.timestudyBox.uniqueID()
- Recording Mode: Continuous until stopped
- Flow: MainActivity → AudioRecorder → continuous recording → LogService coordination
- Characteristics: Long-duration recording with full VAD segmentation
- Transcription: Full segmentation with VAD

### 2. Activity Start/Stop Recording
- Triggered by: Start/Stop buttons in ActBox
- Target Activity: act.uniqueID() (specific activity)
- Recording Mode: Activity-bound recording
- Flow: ActBox → AudioRecorder → activity-bound recording → LogService coordination
- Characteristics: Activity-scoped recording with contextual transcription
- Transcription: Full segmentation with activity context

### 3. AI Button Recording
- Triggered by: Long press AI button
- Target Activity: resolveLocalIdForTranscript() (fallback logic)
- Recording Mode: Immediate transcription of current file
- Transcription: Quick response with Snackbar + ChatGPT integration
- Flow: MainActivity → AudioRecorder → immediate transcription → ChatGPT integration
- Characteristics: Immediate response with Snackbar display and AI interaction
- Special: Allows cellular data (transcribeAllowCellular())

## Component Interaction


```mermaid
sequenceDiagram
    participant U as User
    participant M as MainActivity
    participant AB as ActBox
    participant AR as AudioRecorder
    participant AU as AudioUploader
    participant WS as WavSegmenter
    participant T as Transcribe
    participant API as Deepgram API
    participant LS as LogService
    participant CG as ChatGPT

    Note over U,CG: Scenario 1: Time Study Recording
    U->>M: Start Time Study Button
    M->>AR: startRecording(force=true)
    AR->>AR: startBlockRecording()
    
    loop Continuous Recording
        AR->>AR: Record audio chunks
        AR->>AR: Write to WAV file
    end
    
    U->>M: Stop Time Study Button
    M->>AR: stopRecording()
    AR->>LS: triggerAudioUploader()
    LS->>AU: setTargetActivityId(timestudyBox.uniqueID())
    AU->>WS: detectSpeech(audioFile)
    WS-->>AU: List of Segments
    
    loop For each speech segment
        AU->>WS: slice(audioFile, segment)
        AU->>T: transcribe(segmentFile)
        T->>API: POST /v1/listen
        API-->>T: JSON response
        T->>T: save(timestudyBox.uniqueID(), transcript)
    end

    Note over U,CG: Scenario 2: Activity Start/Stop Recording
    U->>AB: Start Activity Recording
    AB->>AR: startRecording(force=true)
    AR->>AR: startBlockRecording()
    
    loop Activity Recording
        AR->>AR: Record audio chunks
        AR->>AR: Write to WAV file
    end
    
    U->>AB: Stop Activity Recording
    AB->>AR: stopRecording()
    AR->>LS: triggerAudioUploaderWithActivity(act.uniqueID())
    LS->>AU: setTargetActivityId(act.uniqueID())
    AU->>WS: detectSpeech(audioFile)
    WS-->>AU: List of Segments
    
    loop For each speech segment
        AU->>WS: slice(audioFile, segment)
        AU->>T: transcribe(segmentFile)
        T->>API: POST /v1/listen
        API-->>T: JSON response
        T->>T: save(act.uniqueID(), transcript)
    end

    Note over U,CG: Scenario 3: AI Button Quick Recording
    U->>M: Long Press AI Button
    M->>AR: startTranscribeWithResponse()
    AR->>AR: Record current audio file
    AR->>T: transcribe(allowCellular=true)
    T->>API: POST /v1/listen
    API-->>T: JSON response
    T->>T: save(resolvedLocalId, transcript)
    T->>M: Show Snackbar with transcript
    M->>CG: interactAI(transcript)
    CG-->>M: AI Response

    Note over U,CG: Common Audio Processing
    AU->>AU: validateAudioFile()
    AU->>AU: handleTranscribeOnly() or handleTranscribeAndUpload()
    T->>T: updateTranscribingState(true/false)
```


## Component Roles

### 1. User
**Role**: System initiator and interaction point

**Responsibilities**:
- Initiates recording through various UI elements (Time Study button, Activity buttons, AI button)
- Provides input through different interaction patterns (single press, long press)
- Receives feedback through UI responses and Snackbar notifications

### 2. MainActivity
**Role**: Primary application controller and UI coordinator

**Responsibilities**:
- Manages Time Study recording workflow (start/stop buttons)
- Handles AI button long-press interactions
- Coordinates with AudioRecorder for recording operations
- Displays transcription results via Snackbar
- Manages ChatGPT integration and AI responses
- Provides central hub for user interactions

### 3. ActBox
**Role**: Activity-specific recording management

**Responsibilities**:
- Manages recording for individual activities within the app
- Provides activity-scoped start/stop recording functionality
- Coordinates with LogService for activity-specific processing
- Maintains activity context throughout recording lifecycle
- Handles activity-bound recording scenarios

### 4. AudioRecorder
**Role**: Core audio capture engine

**Responsibilities**:
- Supports three distinct recording modes (Time Study, Activity, AI)
- Handles continuous recording with proper file management
- Manages immediate transcription for AI scenarios (`startTranscribeWithResponse()`)
- Provides activity-specific recording for ActBox scenarios
- Maintains audio quality and file integrity across different recording contexts
- Coordinates with LogService for post-recording processing

### 5. LogService
**Role**: Central coordination and routing service

**Responsibilities**:
- Coordinates between recording scenarios and processing pipeline
- Manages targetActivityId assignment for proper transcript attribution
- Triggers AudioUploader with appropriate context (`triggerAudioUploader()`, `triggerAudioUploaderWithActivity()`)
- Bridges the gap between UI components and backend processing
- Provides centralized routing logic for different recording scenarios

### 6. AudioUploader
**Role**: Processing queue manager and workflow coordinator

**Responsibilities**:
- Processes files from all three recording scenarios uniformly
- Maintains processing queue integrity regardless of source
- Handles network-aware transcription decisions
- Manages file lifecycle and cleanup operations
- Validates audio files before processing (`validateAudioFile()`)
- Coordinates between transcription-only and full upload workflows
- Sets target activity IDs for proper transcript association

### 7. WavSegmenter
**Role**: Voice activity detection and audio segmentation specialist

**Responsibilities**:
- Performs Voice Activity Detection (VAD) on audio files
- Identifies speech segments within recorded audio (`detectSpeech()`)
- Creates focused audio slices from identified segments (`slice()`)
- Filters out non-speech portions to optimize transcription efficiency
- Provides segment metadata for downstream processing

### 8. Transcribe
**Role**: Transcription orchestrator and API interface

**Responsibilities**:
- Manages communication with Deepgram API for all scenarios
- Handles different transcription modes (standard vs cellular-allowed)
- Processes transcription responses and extracts meaningful text
- Saves transcripts with proper activity association (using targetActivityId)
- Updates transcription state indicators (`updateTranscribingState()`)
- Provides transcription results to appropriate UI components
- Handles immediate vs queued transcription based on scenario

### 9. Deepgram API
**Role**: External speech-to-text service provider

**Responsibilities**:
- Processes audio segments and converts them to text
- Provides high-accuracy speech recognition via REST API
- Returns structured JSON responses with transcription data
- Supports various audio formats and quality levels
- Handles both real-time and batch processing requests

### 10. ChatGPT
**Role**: AI interaction and intelligent response generation

**Responsibilities**:
- Processes transcribed text for AI-powered interactions
- Generates contextual and intelligent responses to user input
- Provides conversational AI capabilities within the app
- Integrates seamlessly with the transcription workflow for immediate AI feedback
- Returns AI-generated responses for display in MainActivity


