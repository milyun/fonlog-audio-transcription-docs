# Time Study Recording Flow


```mermaid
flowchart TD
    A[User clicks timestudy button] --> B[ActsUI.timestudyBox.startRecording]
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
    
    S --> T[audioRecord.stop]
    T --> U[Release audio effects]
    U --> V[closeCurrentWavSafely]
    V --> W[patchWavHeader]
    W --> X[FileIO.deleteLock]
    X --> Y[releaseWakeLock]
    
    Y --> Z[User stops timestudy]
    Z --> AA[ActsUI.timestudyBox.stopRecording]
    AA --> BB[AudioRecorder.stopRecording]
    BB --> CC["stopBlockRecording(true)"]
    CC --> DD[Signal running = false]
    DD --> EE[Wait for file stabilization]
    EE --> FF[LogService.triggerAudioUploader]
    
    FF --> GG[AudioUploader.handleTranscribeOnly]
    GG --> HH[AudioRecorder.transcribeWithSegmentationSync]
    HH --> II[transcribeWithSegmentation]
    II --> JJ[WavSegmenter.detectSpeech]
    JJ --> KK[Create speech segments]
    KK --> LL{For each segment}
    LL -->|Process segment| MM[WavSegmenter.slice]
    MM --> NN[Transcribe.transcribe]
    NN --> OO[Call Deepgram API]
    OO --> PP[Save transcript]
    PP --> LL
    LL -->|All segments done| QQ[JsonDB.saveTranscript]
    QQ --> RR[MainActivity.redraw]
    
    style A fill:#e1f5fe
    style FF fill:#fff3e0
    style QQ fill:#e8f5e8
```

## Key Method Call Sequence

### 1. Recording Start
```java
// User interaction
ActsUI.timestudyBox.onClick() 
→ AudioRecorder.startRecording(true)
→ stopBlockRecording()
→ startBlockRecording()
→ new Thread(() -> {
    // Audio recording setup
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

### 2. Recording Stop & Transcription
```java
// User stops timestudy
ActsUI.timestudyBox.stopRecording()
→ AudioRecorder.stopRecording()
→ stopBlockRecording(true) // transcribe = true
→ running = false
→ closeCurrentWavSafely()
→ patchWavHeader(raf, dataBytesWritten, ...)
→ LogService.triggerAudioUploader()

// Transcription processing
→ AudioUploader.handleTranscribeOnly(file, started)
→ AudioRecorder.transcribeWithSegmentationSync(file, targetActivityId)
→ transcribeWithSegmentation(file, activityId)
→ WavSegmenter.detectSpeech(audioFile, ...)
→ for each segment: {
    WavSegmenter.slice(audioFile, segment, ...)
    Transcribe.transcribe()
    trans.save(localId, false)
    JsonDB.saveTranscript(trans.paragraphs())
}
→ MainActivity.redraw()
```

### 3. Critical State Variables
- `running`: Controls the audio recording loop
- `isRecording`: Instance recording state
- `staticIsRecording`: Global recording state
- `targetActivityId`: Links transcript to timestudy activity
- `LogService.timeStudying`: Indicates timestudy mode is active

### 4. File Management
- Audio files saved as: `audio_YYYYMMDD_HHMMSS_SSS.wav`
- Lock files prevent concurrent access during recording/processing
- WAV headers patched after recording completion
- Temporary segment files created and deleted during transcription

