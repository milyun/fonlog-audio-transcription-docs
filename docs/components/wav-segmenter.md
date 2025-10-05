# WavSegmenter Documentation

## Overview

**WavSegmenter** is a Voice Activity Detection (VAD) utility class that provides speech segmentation capabilities for 16kHz mono 16-bit PCM WAV audio files. It analyzes audio data to identify speech segments and can extract those segments into separate WAV files for targeted transcription processing.

## Core Responsibilities

### 1. **Voice Activity Detection (VAD)**
- Energy-based speech detection using dBFS (decibels relative to full scale) analysis
- Frame-by-frame audio analysis with configurable parameters
- Hangover mechanism to bridge short gaps in speech
- Minimum duration filtering to eliminate spurious noise detections

### 2. **Audio Segmentation**
- Identifies continuous speech regions within audio recordings
- Generates segment metadata with precise timing information
- Supports configurable thresholds for different acoustic environments
- Handles edge cases like file boundaries and silence padding

### 3. **WAV File Processing**
- Direct PCM data manipulation for 16kHz/mono/16-bit WAV files
- Segment extraction with proper WAV header generation
- File format validation and audio parameter verification
- Memory-efficient streaming processing for large files

## Key Classes and Structures

### **Segment Class**
Represents a detected speech segment with timing information.

```java
public static class Segment {
    public final long startMs;    // Segment start time in milliseconds
    public final long endMs;      // Segment end time in milliseconds
    
    public long durationMs() {    // Calculated segment duration
        return endMs - startMs;
    }
}
```

## Core Methods

### Speech Detection Methods

#### `detectSpeech(File wavFile, int sampleRate, int channels, int bitsPerSample, double thresholdDb, int frameMs, int hangoverMs, int minSpeechMs)`
Primary VAD method that analyzes an entire WAV file for speech segments.

- **Parameters**:
  - `wavFile` - Source WAV file for analysis
  - `sampleRate` - Audio sample rate (typically 16000 Hz)
  - `channels` - Number of audio channels (1 for mono)
  - `bitsPerSample` - Bit depth (16 for standard PCM)
  - `thresholdDb` - Energy threshold in dBFS for speech detection (e.g., -95.0)
  - `frameMs` - Analysis frame duration in milliseconds (e.g., 20ms)
  - `hangoverMs` - Duration to bridge gaps between speech segments (e.g., 3000ms)
  - `minSpeechMs` - Minimum segment duration to consider valid speech (e.g., 150ms)

- **Returns**: `List<Segment>` - Collection of detected speech segments
- **Behavior**:
  1. Validates input file format and parameters
  2. Reads audio data in configurable frame sizes
  3. Calculates RMS energy for each frame
  4. Applies threshold-based speech/silence classification
  5. Uses hangover logic to merge nearby speech segments
  6. Filters segments based on minimum duration requirements
  7. Returns chronologically ordered segment list

- **Error Handling**: 
  - File format validation (WAV header, sample rate, channels)
  - Graceful handling of corrupted or incomplete files
  - Parameter validation with sensible defaults

#### `slice(File sourceWav, Segment segment, int sampleRate, int channels, int bitsPerSample, File outputFile)`
Extracts a specific speech segment into a standalone WAV file.

- **Parameters**:
  - `sourceWav` - Original WAV file containing the segment
  - `segment` - Segment object with timing information
  - `sampleRate`, `channels`, `bitsPerSample` - Audio format parameters
  - `outputFile` - Destination file for extracted segment

- **Behavior**:
  1. Calculates byte offsets from millisecond timestamps
  2. Seeks to segment start position in source file
  3. Copies PCM data for segment duration
  4. Generates proper WAV header for extracted segment
  5. Writes complete standalone WAV file

- **Data Integrity**:
  - Maintains audio format consistency
  - Proper WAV header generation with correct chunk sizes
  - Sample-accurate timing preservation
  - Handles edge cases at file boundaries

### Audio Analysis Helpers

#### `calculateRMSEnergy(byte[] pcmData, int channels, int bitsPerSample)`
Computes RMS (Root Mean Square) energy for audio frame analysis.

- **Parameters**:
  - `pcmData` - Raw PCM audio data for analysis
  - `channels` - Number of audio channels for proper sample interpretation
  - `bitsPerSample` - Bit depth for sample value scaling

- **Returns**: `double` - RMS energy value in linear scale
- **Calculation**:
  1. Converts byte data to appropriate sample values (16-bit signed)
  2. Squares sample values and accumulates sum
  3. Calculates mean of squared values
  4. Returns square root of mean (RMS)

#### `linearToDecibels(double linear)`
Converts linear RMS energy values to dBFS scale for threshold comparison.

- **Parameters**: `linear` - Linear energy value from RMS calculation
- **Returns**: `double` - Energy level in dBFS (decibels relative to full scale)
- **Formula**: `20 * log10(linear)` with protection against log(0)
- **Range**: Typically -∞ to 0 dBFS, where 0 represents maximum possible amplitude

### File Management Methods

#### `validateWavFormat(File wavFile, int expectedSampleRate, int expectedChannels, int expectedBitsPerSample)`
Ensures input files meet processing requirements.

- **Validation Checks**:
  - File existence and readability
  - WAV header format ("RIFF" and "WAVE" markers)
  - Sample rate, channel count, and bit depth matching
  - Minimum file size requirements
  - Data chunk presence and validity

- **Returns**: `boolean` - True if file passes all validation checks
- **Error Logging**: Detailed diagnostics for validation failures

## Processing Flow

### Standard VAD Processing Pipeline
```
Input WAV File → Format Validation → Frame-by-Frame Analysis →
Energy Calculation → Threshold Application → Hangover Logic →
Segment Merging → Duration Filtering → Segment List Output
```

### Segment Extraction Pipeline
```
Source WAV + Segment → Timing Conversion → Data Extraction →
Header Generation → Output File Creation → Validation
```

## Integration with AudioRecorder

### **Primary Integration Point**
WavSegmenter is primarily used by `AudioRecorder.transcribeWithSegmentation()`:

```java
List<WavSegmenter.Segment> segments = WavSegmenter.detectSpeech(
    audioFile,
    SAMPLE_RATE,     // 16000 Hz
    CHANNELS,        // 1 (mono)
    BITS_PER_SAMPLE, // 16-bit
    thresholdDb,     // -95.0 dBFS
    frameMs,         // 20ms frames
    hangoverMs,      // 3000ms hangover
    minSpeechMs      // 150ms minimum
);
```

### **Segment Processing Workflow**
1. **Detection**: WavSegmenter identifies speech segments in recorded audio
2. **Extraction**: Each segment is sliced into a temporary WAV file
3. **Transcription**: Individual segments are sent to Transcribe component
4. **Attribution**: Transcripts are associated with specific activities
5. **Cleanup**: Temporary segment files are deleted after processing