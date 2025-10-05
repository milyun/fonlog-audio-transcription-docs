# FonLog Audio Transcription Documentation

Comprehensive documentation for the FonLog audio transcription system, including system architecture, component details, and user flows.

## 🌐 Live Documentation

Visit the live documentation at: **[GitHub Pages URL will be here after deployment]**

## 📚 Documentation Structure

### Overview
- **Architecture**: System architecture with component interactions
- **Flow Diagram**: High-level process flows and data movement

### Core Components
- **AudioRecorder**: Core audio capture and recording functionality
- **Transcribe**: Audio-to-text conversion using Deepgram API
- **AudioUploader**: File processing and transcription orchestration
- **WavSegmenter**: Voice Activity Detection (VAD) and audio segmentation

### User Flows
- **Time Study Recording**: Continuous recording workflow with VAD processing
- **Manual Recording**: Activity-specific start/stop recording
- **AI Interaction**: Real-time voice interaction with ChatGPT integration

## 🚀 Features

- **Interactive Mermaid Diagrams**: Visual flowcharts showing system processes
- **Comprehensive API Documentation**: Detailed method signatures and behavior
- **Technical Specifications**: Audio processing, network handling, and performance details
- **Multiple Recording Scenarios**: Different workflows for various use cases

## 🛠️ Local Development

To run the documentation locally:

\`\`\`bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
\`\`\`

## 📋 Technical Details

- **Framework**: VitePress for static site generation
- **Diagrams**: Mermaid.js for interactive flowcharts
- **Deployment**: GitHub Actions with automatic GitHub Pages deployment
- **Audio Processing**: 16kHz mono 16-bit PCM with VAD segmentation
- **Transcription**: Deepgram API with cellular/WiFi-aware processing

## 🎯 Key Workflows Documented

1. **Time Study Flow**: `timestudyBox` → Recording → VAD Segmentation → Batch Transcription
2. **Activity Recording**: `ActBox` → Context-aware Recording → Activity Attribution
3. **AI Interaction**: Long-press → Immediate Transcription → ChatGPT Integration

## 📱 Mobile Responsive

The documentation is fully responsive and works on desktop, tablet, and mobile devices.

## 🤝 Contributing

To update the documentation:

1. Edit the markdown files in the \`docs/\` directory
2. Test locally with \`npm run dev\`
3. Commit and push changes
4. GitHub Actions will automatically deploy updates

## 📞 Support

For questions about the FonLog system or this documentation, contact the development team.