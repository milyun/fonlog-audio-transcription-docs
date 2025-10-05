# AI Button Long Press Audio Recording Flow

```mermaid
flowchart TD
    A[User long presses AI button] --> B[AI button onLongClick]
    B --> C["AudioRecorder.startRecording(true)"]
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

    S --> T[User releases AI button]
    T --> U[AI button onLongClickEnd]
    U --> V[AudioRecorder.stopRecording]
    V --> W["stopBlockRecording(true)"]
    W --> X[Signal running = false]
    X --> Y[Wait for file stabilization]
    Y --> Z[Release WakeLock]

    Z --> AA[AudioRecorder.startTranscribeWithResponse]
    AA --> BB["Snackbar.show('音声解析中')"]
    BB --> CC[FileIO.lockFile]
    CC --> DD[Create new Thread]
    DD --> EE[Create Transcribe instance]
    EE --> FF[Transcribe.transcribeAllowCellular]
    FF --> GG[Call Deepgram API with cellular]
    GG --> HH[Parse JSON response]
    HH --> II[Extract transcript text]
    II --> JJ[Save transcript]
    JJ --> KK["trans.save(localId, true)"]
    KK --> LL[JsonDB.saveTranscript]
    LL --> MM[Show Snackbar with result]
    MM --> NN[ChatGPT.interactAI]
    NN --> OO[FileIO.deleteLock]

    style A fill:#e1f5fe
    style T fill:#ffeb3b
    style AA fill:#fff3e0
    style FF fill:#f3e5f5
    style NN fill:#e8f5e8
```

## Key Method Call Sequence

### 1. Recording Start (AI Button Long Press)
```java
// User long presses AI button
AIButton.onLongClick()
→ AudioRecorder.startRecording(true) // force=true, ignores preferences
→ stopBlockRecording()
→ startBlockRecording()
→ new Thread(() -> {
    // Same audio recording setup as other scenarios
    PowerManager.newWakeLock()
    File audioFile = new File(FileIO.audioDir(), FileIO.audioFileName(started))
    FileIO.lockFile(file)

    // AudioRecord initialization (identical to other scenarios)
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

### 2. Recording Stop & Immediate Transcription with UI Response
```java
// User releases AI button
AIButton.onLongClickEnd()
→ AudioRecorder.stopRecording()
→ stopBlockRecording(true) // transcribe = true
→ running = false
→ closeCurrentWavSafely()
→ patchWavHeader(raf, dataBytesWritten, ...)

// Immediate transcription with UI feedback
→ AudioRecorder.startTranscribeWithResponse()
→ Snackbar.show("  ー 音声解析中 ー", false)
→ FileIO.lockFile(file)
→ new Thread(() -> {
    Date ts = (started != null) ? started : FileIO.getTimeStamp(file)
    Transcribe trans = new Transcribe(file, ts)
    boolean onWifi = DoPost.checkWifiConnected()
    
    // Allow cellular data for AI interactions
    String text = onWifi ? trans.transcribe() : trans.transcribeAllowCellular()
    
    if (text != null && !text.isEmpty()) {
        // Resolve local_id for transcript association
        String localId = resolveLocalIdForTranscript()
        
        // Save transcript with dialog mode flag
        trans.save(localId, true) // dialogMode = true
        JsonDB.saveTranscript(trans.paragraphs())
        
        // Update UI with result and trigger AI interaction
        MainActivity.context.runOnUiThread(() -> {
            Snackbar.show("「" + text + "」", true)
            ChatGPT.interactAI(text) // Send to AI for response
        })
    } else {
        MainActivity.context.runOnUiThread(Snackbar::hide)
    }
})
```

### 3. Cellular Data Transcription
```java
// transcribeAllowCellular() - bypasses WiFi requirement
→ updateTranscribingState(true) // Update UI state
→ transcribe("ja") // Direct Deepgram API call
→ OkHttpClient with extended timeouts
→ POST to Deepgram API with audio file
→ Parse JSON response for transcript
→ updateTranscribingState(false) // Reset UI state
```

### 4. AI Interaction
```java
// ChatGPT.interactAI(text)
→ Send transcript to ChatGPT API
→ Process AI response
→ Display response in UI
```

## Key Differences from Other Scenarios

### 1. Force Recording
- **AI Button**: `startRecording(true)` - **always records regardless of preferences**
- **ActBox**: `startRecording(false)` - respects `Preference.recordAudio()`
- **Timestudy**: `startRecording(true)` - forces recording

### 2. Transcription Method
- **AI Button**: `startTranscribeWithResponse()` → `transcribeAllowCellular()`
- **ActBox/Timestudy**: `transcribeWithSegmentationSync()` → `transcribeWithSegmentation()`

### 3. Network Requirements
- **AI Button**: **Allows cellular data** via `transcribeAllowCellular()`
- **ActBox/Timestudy**: **WiFi-only** unless `Preference.allowUploadWithoutWifi()` enabled

### 4. VAD Segmentation
- **AI Button**: **No VAD segmentation** - transcribes entire file as single segment
- **ActBox/Timestudy**: **Uses VAD segmentation** - splits audio into speech segments

### 5. UI Feedback
- **AI Button**: **Immediate UI feedback** with Snackbar showing transcript and AI interaction
- **ActBox/Timestudy**: **Background processing** with `MainActivity.redraw()` update

### 6. Dialog Mode Flag
- **AI Button**: `trans.save(localId, true)` - **dialogMode = true**
- **ActBox/Timestudy**: `trans.save(localId, false)` - **dialogMode = false**

### 7. File Processing Priority
- **AI Button**: **Immediate processing** with instant user feedback
- **ActBox/Timestudy**: **Batch processing** via `LogService.triggerAudioUploader()`

### 8. Activity Context Resolution
- **AI Button**: Uses same `resolveLocalIdForTranscript()` logic as ActBox
- **Timestudy**: Prioritizes `ActsUI.timestudyBox.uniqueID()` first
- **ActBox**: Prioritizes open dialog or last activity box

### 9. Error Handling
- **AI Button**: Graceful fallback with Snackbar hiding on failure
- **ActBox/Timestudy**: File retention for retry attempts

### 10. Audio Effects & Quality
- All scenarios use identical audio recording setup:
  - 16kHz sample rate, mono channel, 16-bit PCM
  - NoiseSuppressor, AutomaticGainControl, AcousticEchoCanceler
  - Same wake lock and file management
