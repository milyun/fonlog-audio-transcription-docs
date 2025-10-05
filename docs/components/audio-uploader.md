# AudioUploader Component Documentation

## Overview
AudioUploader is a specialized sensor uploader component that manages the audio file processing pipeline, including transcription, data persistence, and integration with the broader logging system. It serves as the bridge between raw audio files and structured transcript data.

## Core Responsibilities

### 1. **Audio File Processing Pipeline**
- Batch processing of accumulated audio files from AudioRecorder
- Coordination between transcription services and data storage
- File lifecycle management from recording to final processing
- Integration with both WiFi and cellular transcription paths

### 2. **Transcription Orchestration**
- Manages transcription requests with proper context attribution
- Handles both activity-specific and general transcription scenarios
- Coordinates with Transcribe component for actual API communication
- Supports targeted transcription for time study scenarios

### 3. **Data Integration**
- Converts transcription results into structured database entries
- Manages both JsonDB and SQLite persistence layers
- Handles transcript attribution to specific activities
- Maintains data consistency across storage systems

## Key Methods

### Core Processing Methods

#### `handleTranscribeOnly()`
Processes accumulated audio files for transcription without uploading.
- **Behavior**: 
  - Scans audio directory for unprocessed files
  - Triggers transcription pipeline for each valid audio file
  - Manages file locking and cleanup after processing
- **Network Policy**: Respects WiFi connectivity preferences via `DoPost.checkWifiConnected()`
- **Use Case**: Standard transcription workflow for time study and activity recording
- **Error Handling**: Graceful handling of file access errors and transcription failures

#### `handleTranscribeAndUpload()`
Comprehensive processing that includes both transcription and data upload.
- **Behavior**:
  - Extends `handleTranscribeOnly()` functionality
  - Adds upload phase for processed transcript data
  - Coordinates with network layer for data synchronization
- **Upload Target**: Sends processed data to remote storage/analytics systems
- **Use Case**: Complete processing workflow when network connectivity is available
- **Data Flow**: Audio files → Transcription → Local storage → Remote upload

### Activity-Specific Processing

#### `setTargetActivityId(String activityId)`
Configures the uploader for activity-specific transcription context.
- **Parameters**: `activityId` - unique identifier for target activity
- **Behavior**: Sets internal state for subsequent transcription attribution
- **Context Persistence**: Target ID applies to all files processed in the current batch
- **Use Case**: Time study scenarios where transcripts need specific activity attribution

#### `processWithActivity(String activityId)`
Direct processing method with explicit activity context.
- **Parameters**: `activityId` - activity identifier for transcript attribution
- **Workflow**:
  1. Sets target activity ID internally
  2. Triggers `handleTranscribeOnly()` or `handleTranscribeAndUpload()`
  3. Ensures all transcripts are attributed to specified activity
- **Use Case**: Activity start/stop recording scenarios via ActBox integration

### File Management Methods

#### `scanAudioFiles()`
Discovery and validation of audio files ready for processing.
- **Scan Location**: Primary audio directory via `FileIO.audioDir()`
- **File Validation**: 
  - Checks file existence and readability
  - Validates audio format and minimum size requirements
  - Excludes locked files currently being written
- **Returns**: List of `File` objects ready for transcription
- **Filtering**: Excludes files already processed or currently in use

#### `processAudioFile(File audioFile)`
Individual file processing with comprehensive error handling.
- **Parameters**: `audioFile` - validated audio file for processing
- **Processing Steps**:
  1. File locking to prevent concurrent access
  2. Transcription via Transcribe component
  3. Data persistence to JsonDB and SQLite
  4. File cleanup and lock release
- **Error Recovery**: Retry logic for transient failures
- **Resource Management**: Proper cleanup even on exceptions

### Data Persistence Methods

#### `saveTranscriptionResult(Paragraphs paragraphs, String activityId)`
Persists structured transcript data to multiple storage systems.
- **Parameters**:
  - `paragraphs` - structured transcript data from Transcribe component
  - `activityId` - activity context for attribution
- **Storage Targets**:
  - **JsonDB**: For quick access and UI updates
  - **SQLite**: For robust querying and data integrity
  - **File System**: Sensor data files for analytics
- **Data Format**: Converts Paragraphs objects to appropriate storage formats

#### `updateTranscriptDatabase(String text, Date timestamp, String activityId)`
Direct database update for transcript entries.
- **Parameters**:
  - `text` - raw transcript text
  - `timestamp` - recording start time for chronological ordering
  - `activityId` - activity context for organization
- **Database Operations**:
  - Upsert operations to handle duplicate processing
  - Timestamp-based indexing for efficient retrieval
  - Activity relationship management

## Integration Points

### **AudioRecorder Integration**
- **File Input**: Receives timestamped WAV files from recording sessions
- **Lifecycle Coordination**: Processes files after recording completion
- **Context Passing**: Maintains activity context from recording to transcription

### **Transcribe Component Integration**
- **API Orchestration**: Manages transcription API calls via Transcribe class
- **Network Coordination**: Handles both WiFi and cellular transcription scenarios
- **Error Propagation**: Manages transcription failures and retry logic

### **LogService Integration**
- **Service Lifecycle**: Operates within LogService background processing
- **Trigger Mechanism**: Responds to `triggerAudioUploader()` calls
- **Resource Sharing**: Shares execution context with other sensor uploaders

### **Data Layer Integration**
- **JsonDB**: Real-time transcript storage for UI responsiveness
- **SQLite**: Persistent storage via SqliteTranscript for data integrity
- **FileIO**: File system operations and lock management

### **UI Integration**
- **MainActivity**: Triggers UI updates after successful processing
- **ActsUI**: Activity context resolution and timestudy integration
- **Progress Feedback**: Updates transcription status for user feedback

## Processing Flow Scenarios

### Scenario 1: Time Study Transcription
```
LogService.triggerAudioUploader() → AudioUploader.handleTranscribeOnly() → 
scanAudioFiles() → processAudioFile() → Transcribe.transcribe() → 
saveTranscriptionResult() → JsonDB.saveTranscript() → MainActivity.redraw()
```

### Scenario 2: Activity-Specific Processing
```
ActBox.stopRecording() → LogService.triggerAudioUploaderWithActivity(activityId) → 
AudioUploader.setTargetActivityId() → processWithActivity() → 
Transcribe.transcribeWithSegmentation() → saveTranscriptionResult()
```

### Scenario 3: Batch Upload Processing
```
WiFi Connected → LogService.triggerAudioUploader() → 
AudioUploader.handleTranscribeAndUpload() → processAudioFile() → 
Transcribe.transcribe() → saveTranscriptionResult() → uploadToRemoteServer()
```

## Technical Specifications

### File Processing
- **Supported Formats**: WAV files (16kHz, mono, 16-bit PCM) from AudioRecorder
- **Batch Size**: Processes all accumulated files in audio directory
- **Concurrency**: Single-threaded processing to prevent resource conflicts
- **Memory Management**: Streaming processing to handle large audio files

### Network Behavior
- **WiFi Preference**: Prioritizes WiFi connectivity for transcription
- **Cellular Fallback**: Supports cellular transcription for urgent scenarios
- **Timeout Handling**: Configurable timeouts based on connection type
- **Retry Logic**: Exponential backoff for transient network failures

### Data Management
- **Storage Redundancy**: Multiple persistence layers for data reliability
- **Transaction Safety**: Atomic operations to prevent data corruption
- **Cleanup Strategy**: Automatic cleanup of processed files and temporary data
- **Error Recovery**: Robust error handling with recovery mechanisms

### Performance Characteristics
- **Processing Speed**: Optimized for background operation without UI blocking
- **Resource Usage**: Efficient memory and CPU usage for battery preservation
- **Scalability**: Handles varying numbers of accumulated audio files
- **Reliability**: Comprehensive error handling and recovery procedures

## Error Handling Strategies

### **Network Failures**
- **WiFi Unavailable**: Graceful degradation with cellular option
- **API Timeouts**: Retry logic with exponential backoff
- **Service Outages**: Queue for retry when service becomes available

### **File System Issues**
- **File Corruption**: Validation and recovery procedures
- **Disk Space**: Cleanup strategies for storage management
- **Concurrent Access**: File locking to prevent conflicts

### **Data Consistency**
- **Duplicate Processing**: Idempotent operations to handle retries
- **Partial Failures**: Transaction rollback for data integrity
- **Storage Conflicts**: Conflict resolution between storage systems

This comprehensive documentation provides developers with a complete understanding of the AudioUploader component's role in the audio processing pipeline, enabling effective integration and maintenance within the larger system architecture.