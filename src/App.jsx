import React, { useState, useCallback, useRef, useEffect } from 'react'
import TreeVisualizer from './components/TreeVisualizer'
import sampleJson from './sample.json'

export default function App(){
  const [jsonText, setJsonText] = useState(JSON.stringify(sampleJson, null, 2))
  const [parsed, setParsed] = useState(null)
  const [error, setError] = useState('')
  const visualizerRef = useRef()
  const [theme, setTheme] = useState('light')

  useEffect(()=>{
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const handleVisualize = () => {
    try {
      const obj = JSON.parse(jsonText)
      setParsed(obj)
      setError('')
    } catch(e){
      setParsed(null)
      setError(e.message)
    }
  }

  const handleClear = () => {
    setJsonText('')
    setParsed(null)
    setError('')
    if(visualizerRef.current?.clear) visualizerRef.current.clear()
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <h1>JSON Tree Visualizer</h1>
          <div className="header-actions">
            <label className="theme-toggle">
              <input type="checkbox" checked={theme==='dark'} onChange={(e)=>setTheme(e.target.checked? 'dark':'light')} />
              <span>{theme==='dark' ? 'Dark' : 'Light'}</span>
            </label>
          </div>
        </div>
      </header>

      <main className="main">
        <section className="left">
          <label className="input-label">Paste JSON here</label>
          <textarea
            className="json-input"
            value={jsonText}
            onChange={(e)=>setJsonText(e.target.value)}
            placeholder="Paste JSON here (sample preloaded)"
          />
          <div className="controls">
            <button className="btn primary" onClick={handleVisualize}>Visualize</button>
            <button className="btn" onClick={handleClear}>Clear / Reset</button>
          </div>
          {error && <div className="error">Invalid JSON: {error}</div>}
          <details className="help">
            <summary>Search guide</summary>
            <p>Search by JSONPath-like syntax:</p>
            <ul>
              <li><code>$.user.address.city</code></li>
              <li><code>items[0].name</code></li>
              <li>Root can be referenced with <code>$</code> or omitted</li>
            </ul>
          </details>
        </section>

        <section className="right">
          <TreeVisualizer ref={visualizerRef} data={parsed} />
        </section>
      </main>

      <footer className="footer">
        <small>Build: JSON Tree Visualizer • React + React Flow</small>
      </footer>
    </div>
  )
}
