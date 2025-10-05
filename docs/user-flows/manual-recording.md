# Activity ActBox Audio Recording Flow

```mermaid
flowchart TD
    A[User clicks start button in ActBox] --> B[ActBox.startRecording]
    B --> C["AudioRecorder.startRecording(false)"]
    C --> D[stopBlockRecording]
    D --> E[startBlockRecording]
    E --> F[Create new Thread]
    F --> G[Acquire WakeLock]
    G --> H[Create audio file with timestamp]
    H --> I[FileIO.lockFile]
    I --> J[Initialize AudioRecord]
    J --> K[Attach audio effects]
    K --> L[openNewWavFile]
    L --> M[writeWavHeaderPlaceholder]
    M --> N[Start recording loop]
    N --> O[audioRecord.startRecording]
    O --> P[Read audio data in loop]
    P --> Q{Still recording?}
    Q -->|Yes| R[Write PCM data to WAV]
    R --> P
    Q -->|No| S[Stop recording]

    S --> T[User clicks stop button]
    T --> U[ActBox.stopRecording]
    U --> V[AudioRecorder.stopRecording]
    V --> W["stopBlockRecording(true)"]
    W --> X[Signal running = false]
    X --> Y[Wait for file stabilization]
    Y --> Z[Release WakeLock]

    Z --> AA[LogService.triggerAudioUploader]
    AA --> BB[AudioUploader.handleTranscribeOnly]
    BB --> CC[AudioRecorder.transcribeWithSegmentationSync]
    CC --> DD[transcribeWithSegmentation]
    DD --> EE[WavSegmenter.detectSpeech]
    EE --> FF[Create speech segments]
    FF --> GG{For each segment}
    GG -->|Process segment| HH[WavSegmenter.slice]
    HH --> II[Transcribe.transcribe]
    II --> JJ[Call Deepgram API]
    JJ --> KK[Save transcript]
    KK --> GG
    GG -->|All segments done| LL[JsonDB.saveTranscript]
    LL --> MM[MainActivity.redraw]

    style A fill:#e1f5fe
    style T fill:#ffeb3b
    style AA fill:#fff3e0
    style LL fill:#e8f5e8
```

## Key Method Call Sequence

### 1. Recording Start (Activity-Specific)
```java
// User clicks start in ActBox
ActBox.startRecording()
→ AudioRecorder.startRecording(false) // force=false, respects preferences
→ stopBlockRecording()
→ startBlockRecording()
→ new Thread(() -> {
    // Audio recording setup (same as timestudy)
    PowerManager.newWakeLock()
    File audioFile = new File(FileIO.audioDir(), FileIO.audioFileName(started))
    FileIO.lockFile(file)

    // AudioRecord initialization
    AudioRecord audioRecord = new AudioRecord(...)
    openNewWavFile(file)
    writeWavHeaderPlaceholder(bos, ...)

    // Recording loop
    audioRecord.startRecording()
    while (running) {
        int read = audioRecord.read(buffer, 0, buffer.length)
        bos.write(buffer, 0, read)
        dataBytesWritten += read
    }
})
```

### 2. Recording Stop & Activity-Linked Transcription
```java
// User clicks stop in ActBox
ActBox.stopRecording()
→ AudioRecorder.stopRecording()
→ stopBlockRecording(true) // transcribe = true
→ running = false
→ closeCurrentWavSafely()
→ patchWavHeader(raf, dataBytesWritten, ...)
→ LogService.triggerAudioUploader()

// Activity-specific transcription
→ AudioUploader.handleTranscribeOnly(file, started)
→ AudioRecorder.transcribeWithSegmentationSync(file, null) // no explicit activityId
→ transcribeWithSegmentation(file, null)
→ resolveLocalIdForTranscript() // Determines activity context
→ WavSegmenter.detectSpeech(audioFile, ...)
→ for each segment: {
    WavSegmenter.slice(audioFile, segment, ...)
    Transcribe.transcribe()
    trans.save(localId, false)
    JsonDB.saveTranscript(trans.paragraphs())
}
→ MainActivity.redraw()
```

### 3. Activity Context Resolution
```java
// resolveLocalIdForTranscript() logic for ActBox recording
if (ActsUI.isDialogOpen() && ActsUI.dialog != null && ActsUI.dialog.act != null) {
    // If detail dialog is open, tie to that activity
    localId = ActsUI.dialog.act.uniqueID();
    log("Transcribe local_id via open dialog: " + localId);
} else {
    // Fallback to last activity box
    ActBox last = ActsUI.lastActBox();
    if (last != null && last.isActivity()) {
        localId = last.uniqueID();
        log("Transcribe local_id via lastActBox: " + localId);
    } else {
        localId = "MainActivity"; // Default fallback
    }
}
```

## Key Differences from Timestudy Flow

### 1. Context Resolution Priority
**ActBox Recording:**
1. Open detail dialog activity → `ActsUI.dialog.act.uniqueID()`
2. Last activity box → `ActsUI.lastActBox().uniqueID()`
3. Default → `"MainActivity"`

**Timestudy Recording:**
1. Timestudy box → `ActsUI.timestudyBox.uniqueID()`
2. Open detail dialog activity
3. Last activity box
4. Default → `"MainActivity"`

### 2. Recording Trigger
- **ActBox**: `startRecording(false)` - respects `Preference.recordAudio()`
- **Timestudy**: `startRecording(true)` - forces recording regardless of preferences

### 3. Activity Association
- **ActBox**: Transcript linked to currently active/focused activity
- **Timestudy**: Transcript explicitly linked to timestudy button's activity

### 4. UI State Variables
- **ActBox**: Uses general `isRecording` and `staticIsRecording` flags
- **Timestudy**: Also sets `LogService.timeStudying` state flag

### 5. File Processing
- Audio files named: `audio_YYYYMMDD_HHMMSS_SSS.wav`
- Same VAD segmentation and Deepgram transcription process
- Same lock file management and WAV header patching
- Same cleanup and error handling procedures