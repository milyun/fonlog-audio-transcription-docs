# AudioRecorder Component Documentation

## Overview
AudioRecorder is the core audio capture component that handles continuous recording, file management, and transcription initiation across all recording scenarios in the system.

## Core Responsibilities

### 1. **Audio Capture Management**
- Continuous audio recording using `AudioRecord` API
- High-quality WAV file creation with proper headers
- Automatic file rotation every hour to prevent oversized files
- Background recording with wake lock to prevent device sleep

### 2. **Recording Lifecycle Control**
- Multiple recording modes: continuous, activity-scoped, and quick response
- Graceful start/stop/pause operations with proper resource cleanup
- Crash recovery with automatic restart attempts (max 3)

### 3. **File Management**
- Timestamped WAV file creation with consistent naming
- Proper file locking during recording and processing
- File validation and diagnostics logging
- Cleanup and resource management

### 4. **Transcription Coordination**
- Integration with segmentation and transcription pipeline
- Context-aware transcript attribution using activity IDs
- Multiple transcription modes based on recording scenario

## Key Methods

### Recording Control Methods

#### `startRecording(boolean force)`
Initiates continuous recording with hourly rotation.
- **Parameters**: `force` - bypass preference checks
- **Behavior**: Creates scheduled rotation, starts block recording
- **Use Case**: Time study recording scenario

#### `startRecordingFromPause(boolean force)`
Resume recording after pause without auto-transcribing previous segment.
- **Parameters**: `force` - bypass preference checks  
- **Behavior**: Similar to `startRecording` but skips transcription of previous file
- **Use Case**: Resume after temporary pause

#### `stopRecording()` / `stopRecording(boolean autoTranscribe)`
Gracefully stops recording and optionally triggers transcription.
- **Parameters**: `autoTranscribe` - whether to process the completed file
- **Behavior**: Stops recording loop, finalizes WAV file, triggers processing
- **Use Case**: End of recording session

#### `pauseRecording()`
Temporarily stops recording without triggering transcription.
- **Behavior**: Calls `stopBlockRecording(false)`
- **Use Case**: Temporary pause during time study

### Core Recording Implementation

#### `startBlockRecording()`
The core recording implementation using AudioRecord API.
- **Audio Settings**: 16kHz, mono, 16-bit PCM
- **Features**: Wake lock acquisition, audio effects (NS/AGC/AEC)
- **Threading**: Runs in dedicated background thread
- **File Output**: Real-time WAV writing with header patching

#### `rotateRecording()`
Gapless rotation to new audio file.
- **Behavior**: Closes current file, starts new timestamped file
- **Triggering**: Scheduled every hour during continuous recording
- **Processing**: Triggers transcription of completed file

### Transcription Integration Methods

#### `transcribeWithSegmentation(File audioFile, String activityId)`
Static method for segmented transcription with activity context.
- **Parameters**: 
  - `audioFile` - audio file to process
  - `activityId` - target activity for transcript attribution
- **Behavior**: Uses WavSegmenter for voice activity detection
- **Threading**: Asynchronous processing in background thread

#### `transcribeWithSegmentationSync(File audioFile, String activityId)`
Synchronous wrapper that waits for transcription completion.
- **Returns**: `boolean` - success/failure of transcription
- **Timeout**: Waits up to specific duration for completion
- **Use Case**: When immediate feedback is required

#### `startTranscribeWithResponse()`
Quick transcription for AI voice input with immediate UI feedback.
- **Behavior**: 
  - Shows "音声解析中" (Processing audio) snackbar
  - Uses `transcribeAllowCellular()` to bypass WiFi restrictions
  - Integrates with ChatGPT for AI response
- **Use Case**: AI button long-press scenario

### Activity Context Methods

#### `startTranscribe(ActBox act)`
Transcription with specific activity context.
- **Parameters**: `act` - ActBox containing activity information
- **Behavior**: Extracts activity ID and triggers contextual transcription
- **Use Case**: Activity-scoped recording

#### `startTranscribeWithActivityId(String activityId)`
Direct transcription with activity ID for timestudy scenarios.
- **Parameters**: `activityId` - target activity unique identifier
- **Use Case**: Time study with specific activity focus

#### `resolveLocalIdForTranscript()`
Static method to determine appropriate activity context for transcription.
- **Logic Priority**:
  1. Open dialog activity
  2. Time study mode (timestudyBox)
  3. Last active ActBox
  4. Default to "MainActivity"
- **Returns**: String activity ID for transcript attribution

### File Management Methods

#### `validateAudioFile(File file)`
Comprehensive audio file validation with fallback analysis.
- **Validation**: File existence, size, duration via MediaMetadataRetriever
- **Fallback**: Manual WAV header analysis for unsupported formats
- **Logging**: Detailed diagnostics for troubleshooting
- **Returns**: `boolean` indicating file validity

#### `openNewWavFile(File f)` / `closeCurrentWavSafely()`
WAV file lifecycle management with proper header handling.
- **Opening**: Creates placeholder header, initializes streams
- **Closing**: Patches header with actual sizes, releases locks
- **Safety**: Exception handling to prevent data corruption

## Recording Flow Scenarios

### Scenario 1: Time Study Recording
```
MainActivity → startRecording(force) → startBlockRecording() → rotateRecording() → transcribeWithSegmentation()
```

### Scenario 2: Activity Start/Stop Recording  
```
ActBox → startTranscribe(act) → LogService.triggerAudioUploaderWithActivity()
```

### Scenario 3: AI Quick Recording
```
MainActivity → startTranscribeWithResponse() → transcribeAllowCellular() → ChatGPT integration
```

## Technical Specifications

### Audio Configuration
- **Sample Rate**: 16,000 Hz
- **Channels**: Mono (1 channel)
- **Bit Depth**: 16-bit PCM
- **Format**: WAV with proper RIFF headers
- **Buffer Size**: 4KB minimum (optimized for device)

### Performance Features
- **Audio Effects**: Noise suppression, automatic gain control, echo cancellation
- **Threading**: Background recording thread with proper lifecycle management
- **Memory Management**: Chunked recording to prevent memory issues
- **Error Recovery**: Automatic restart with exponential backoff (max 3 attempts)

### File Management
- **Naming Convention**: Timestamped filenames for chronological ordering
- **Rotation**: Automatic 1-hour segments to prevent oversized files
- **Locking**: File locking during recording/processing to prevent conflicts
- **Cleanup**: Automatic resource release and file cleanup on completion

This documentation provides a comprehensive overview of the AudioRecorder component's capabilities and integration points within the larger audio processing system.
