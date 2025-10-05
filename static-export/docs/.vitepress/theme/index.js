// .vitepress/theme/index.js
import DefaultTheme from 'vitepress/theme'
import { onMounted, watch, nextTick } from 'vue'
import { useRoute } from 'vitepress'
import mermaid from 'mermaid'
import './mermaid.css'

export default {
  ...DefaultTheme,
  enhanceApp({ app, router, siteData }) {
    // Initialize mermaid only in browser
    if (typeof window !== 'undefined') {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'default',
        securityLevel: 'loose',
        fontFamily: 'inherit'
      })
    }
  },
  setup() {
    const route = useRoute()
    
    const renderMermaid = async () => {
      if (typeof window === 'undefined') return
      
      await nextTick()
      
      const mermaidElements = document.querySelectorAll('.mermaid:not([data-processed])')
      
      if (mermaidElements.length === 0) return
      
      // Process each mermaid element
      for (let i = 0; i < mermaidElements.length; i++) {
        const element = mermaidElements[i]
        const id = `mermaid-${Date.now()}-${i}`
        
        try {
          // Get the original content and preserve line breaks
          let graphDefinition = element.innerHTML
          
          // Clean up HTML entities but preserve structure
          graphDefinition = graphDefinition
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .trim()
          
          // Convert HTML line breaks back to actual newlines
          graphDefinition = graphDefinition
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/\s*\n\s*/g, '\n')
            .replace(/^\s+/gm, '    ') // Re-add proper indentation
          
          console.log('Processed Mermaid content:')
          console.log(graphDefinition)
          
          if (graphDefinition.trim()) {
            // Render the mermaid diagram
            const { svg } = await mermaid.render(id, graphDefinition)
            element.innerHTML = svg
            element.setAttribute('data-processed', 'true')
          }
        } catch (error) {
          console.error('Mermaid rendering error:', error)
          console.error('Content that failed:', element.innerHTML)
          element.innerHTML = `<pre style="color: red;">Mermaid Error: ${error.message}<br>Content: ${element.innerHTML}</pre>`
        }
      }
    }

    onMounted(() => {
      setTimeout(renderMermaid, 100)
    })
    
    watch(
      () => route.path,
      () => {
        setTimeout(renderMermaid, 100)
      },
      { immediate: true }
    )
  }
}