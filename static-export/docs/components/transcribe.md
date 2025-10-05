# Transcribe Component Documentation

## Overview
The Transcribe component handles the conversion of audio files to text using external transcription services (primarily Deepgram API). It manages the entire transcription workflow from audio processing to data persistence, supporting both WiFi and cellular connectivity scenarios.

## Core Responsibilities

### 1. **Audio-to-Text Conversion**
- Integration with Deepgram API for high-quality speech recognition
- Support for multiple audio formats (primarily WAV files from AudioRecorder)
- Handling of different network connectivity scenarios (WiFi vs cellular)
- Robust error handling and retry mechanisms

### 2. **Data Management**
- Conversion of transcription results into structured Paragraph objects
- Integration with JsonDB for local storage
- Activity context attribution for transcript organization
- Timestamp-based data organization

### 3. **Network Optimization**
- WiFi-preferred transcription with cellular fallback
- Bandwidth-conscious processing for different connection types
- Timeout and retry logic for network reliability

## Key Methods

### Core Transcription Methods

#### `transcribe()`
Primary transcription method that respects WiFi connectivity preferences.
- **Behavior**: Uses Deepgram API via WiFi connection only
- **Network Policy**: Blocks transcription if WiFi unavailable and `allowUploadWithoutWifi()` is false
- **Returns**: String containing transcribed text or null on failure
- **Use Case**: Standard transcription for time study and activity recording

#### `transcribeAllowCellular()`
Emergency transcription method that bypasses WiFi restrictions.
- **Behavior**: Allows transcription over cellular data connection
- **Network Policy**: Overrides WiFi-only preference for immediate response scenarios
- **Returns**: String containing transcribed text or null on failure  
- **Use Case**: AI quick response feature where immediate feedback is required

### Data Processing Methods

#### `paragraphs()`
Converts raw transcription JSON into structured Paragraph objects.
- **Processing**: 
  - Parses Deepgram API response format
  - Handles word-level timing information
  - Groups words into logical paragraphs with timestamps
- **Returns**: `Paragraphs` object containing structured transcript data
- **Error Handling**: Returns null for invalid or empty transcriptions

#### `save(String local_id, boolean dialogMode)`
Persists transcription results with activity context and mode information.
- **Parameters**: 
  - `local_id` - Activity unique identifier for context attribution
  - `dialogMode` - Whether transcription originated from dialog interaction vs start/stop recording
- **Behavior**: 
  - Creates Paragraph objects for each transcript segment
  - Associates transcripts with specific activities for organization
  - Handles both dialog and start_stop recording modes
- **Data Flow**: Paragraph creation → Context attribution → Storage persistence

### Network Communication

#### `makeTranscriptionRequest(File audioFile, boolean allowCellular)`
Low-level HTTP communication with Deepgram API.
- **Parameters**:
  - `audioFile` - Audio file to transcribe
  - `allowCellular` - Whether to allow cellular data usage
- **HTTP Configuration**:
  - **Endpoint**: Deepgram `/v1/listen` API
  - **Method**: POST with multipart audio file upload
  - **Model**: `whisper-tiny` for optimal speed/accuracy balance
  - **Timeout**: Configurable based on file size and connection type
- **Response Handling**: Parses JSON response and extracts transcript text
- **Error Management**: Network timeouts, API errors, and malformed responses

### Utility Methods

#### `validateAudioFile(File file)`
Comprehensive audio file validation before transcription.
- **Validation Checks**:
  - File existence and readability
  - Minimum file size (must exceed WAV header size)
  - Audio format compatibility
  - File corruption detection
- **Returns**: Boolean indicating file validity for transcription
- **Use Case**: Pre-transcription validation to prevent API errors

#### `extractTranscriptText(JSONObject response)`
Parses Deepgram API response to extract clean transcript text.
- **JSON Processing**:
  - Handles nested response structure (`results.channels[0].alternatives[0].transcript`)
  - Manages multiple alternative transcriptions
  - Filters empty or low-confidence results
- **Returns**: Clean string text or null for invalid responses
- **Error Handling**: Graceful handling of malformed API responses

## Transcription Flow Scenarios

### Scenario 1: Standard WiFi Transcription
```
AudioRecorder → transcribe() → Deepgram API → paragraphs() → save() → JsonDB
```

### Scenario 2: Emergency Cellular Transcription  
```
AudioRecorder → transcribeAllowCellular() → Deepgram API → paragraphs() → save() → JsonDB → ChatGPT
```

### Scenario 3: Activity-Scoped Transcription
```
ActBox → transcribe() → paragraphs() → save(activityId) → JsonDB → UI Update
```

## Integration Points

### **AudioRecorder Integration**
- **File Input**: Receives timestamped WAV files from AudioRecorder
- **Context Passing**: Activity IDs for transcript attribution
- **Lifecycle Coordination**: Handles both continuous and segmented recording scenarios

### **Network Layer Integration**
- **DoPost**: WiFi connectivity checking and validation
- **Preference**: User settings for upload and connectivity policies
- **OkHttpClient**: HTTP communication with timeout and retry logic

### **Data Layer Integration**
- **JsonDB**: Local transcript storage and retrieval
- **Paragraphs/Paragraph**: Structured data models for transcript organization
- **FileIO**: Audio file management and locking mechanisms

### **UI Integration**
- **MainActivity**: UI updates after successful transcription
- **ActsUI**: Activity context resolution for transcript attribution
- **Snackbar**: User feedback for transcription status

## Technical Specifications

### Audio Processing
- **Supported Formats**: WAV (16kHz, mono, 16-bit PCM)
- **File Size Limits**: Configurable based on network type and API constraints
- **Validation**: Comprehensive pre-processing checks for file integrity

### Network Configuration
- **Primary API**: Deepgram `/v1/listen` with `whisper-tiny` model
- **Timeout Strategy**: 
  - WiFi: Extended timeout for higher quality
  - Cellular: Reduced timeout for responsiveness
- **Retry Logic**: Exponential backoff for transient failures
- **Data Usage**: Bandwidth-conscious with cellular usage controls

### Data Structure
- **Input**: Raw audio files with timestamp metadata
- **Processing**: Word-level timing and confidence scoring
- **Output**: Structured Paragraph objects with activity context
- **Storage**: JSON-based local persistence with SQLite backup

### Error Handling
- **Network Failures**: Graceful degradation with retry mechanisms
- **API Errors**: Proper error parsing and user notification
- **File Corruption**: Validation and recovery procedures
- **Memory Management**: Efficient processing for large audio files

## Performance Characteristics

### **Processing Speed**
- **WiFi**: Optimized for accuracy with longer processing time
- **Cellular**: Balanced for responsiveness with acceptable accuracy
- **File Size**: Processing time scales linearly with audio duration

### **Resource Usage**
- **Memory**: Streaming processing to minimize memory footprint
- **Storage**: Temporary file cleanup after successful transcription
- **Battery**: Efficient network usage to preserve device battery

### **Reliability Features**
- **Timeout Protection**: Prevents indefinite hanging on network issues
- **File Locking**: Prevents concurrent access during processing
- **Error Recovery**: Automatic retry with exponential backoff
- **Data Integrity**: Validation at multiple processing stages

This documentation provides a comprehensive overview of the Transcribe component's capabilities and its role in the audio processing pipeline, enabling developers to understand both the technical implementation and integration patterns within the larger system.