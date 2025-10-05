// .vitepress/config.js

import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Fonlog Audio Transcription Features',
  description: 'Documentation for audio recording and transcription',
  base: '/fonlog-audio-transcription-docs/', // GitHub Pages base URL
  
  markdown: {
    config: (md) => {
      // Custom fence rule for mermaid
      const defaultRender = md.renderer.rules.fence || function(tokens, idx, options, env, renderer) {
        return renderer.renderToken(tokens, idx, options)
      }

      md.renderer.rules.fence = (tokens, idx, options, env, renderer) => {
        const token = tokens[idx]
        const info = token.info.trim()
        
        if (info === 'mermaid') {
          // Preserve the original content with proper formatting
          const content = token.content.replace(/\n/g, '<br>')
          return `<div class="mermaid">${content}</div>`
        }
        
        return defaultRender(tokens, idx, options, env, renderer)
      }
    }
  },

  mermaid: {
    theme: 'default',
    startOnLoad: false,
    securityLevel: 'loose'
  },

  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Architecture', link: '/overview/architecture' },
      { text: 'Components', link: '/components/audio-recorder' },
      { text: 'User Flows', link: '/user-flows/time-study' }
    ],
    sidebar: {
      '/': [
        {
          text: 'Overview',
          items: [
            { text: 'Architecture', link: '/overview/architecture' },
            { text: 'Flow Diagram', link: '/overview/flow-diagram' }
          ]
        },
        {
          text: 'Core Components',
          items: [
            { text: 'AudioRecorder', link: '/components/audio-recorder' },
            { text: 'Transcribe', link: '/components/transcribe' },
            { text: 'AudioUploader', link: '/components/audio-uploader' },
            { text: 'WavSegmenter', link: '/components/wav-segmenter' }
          ]
        },
        {
          text: 'User Flows',
          items: [
            { text: 'Time Study Recording', link: '/user-flows/time-study' },
            { text: 'Activity ActBox Recording', link: '/user-flows/activity-actbox-recording' },
            { text: 'AI Voice Interaction', link: '/user-flows/ai-interaction' }
          ]
        }
      ]
    }
  }
})
