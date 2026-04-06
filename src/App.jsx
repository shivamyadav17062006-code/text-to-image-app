import { useState } from 'react'
import './App.css'

const API_URL =
  'https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0'

function App() {
  const [prompt, setPrompt] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleGenerateImage = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt first.')
      return
    }

    if (!import.meta.env.VITE_HF_KEY) {
      setError('Missing API key. Add VITE_HF_KEY in your .env file.')
      return
    }

    setLoading(true)
    setError('')

    // Revoke previous object URL to avoid browser memory leaks.
    if (imageUrl) {
      URL.revokeObjectURL(imageUrl)
      setImageUrl('')
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_HF_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ inputs: prompt }),
      })

      if (!response.ok) {
        let errorMessage = `Failed to generate image (${response.status})`
        try {
          const data = await response.json()
          if (data?.error) {
            errorMessage = data.error
          }
        } catch {
          // no-op, fallback to the default status-based message.
        }
        throw new Error(errorMessage)
      }

      const blob = await response.blob()
      const nextImageUrl = URL.createObjectURL(blob)
      setImageUrl(nextImageUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="app">
      <section className="generator-card">
        <div className="title-wrap">
          <h1>AI Text to Image</h1>
          <p>Describe anything and generate an image with Stable Diffusion.</p>
        </div>

        <label className="label" htmlFor="prompt">
          Prompt
        </label>
        <textarea
          id="prompt"
          className="prompt-input"
          rows="5"
          placeholder="A cinematic neon city skyline at sunset, ultra detailed"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
        />

        <button
          className="generate-btn"
          type="button"
          onClick={handleGenerateImage}
          disabled={loading}
        >
          {loading ? (
            <span className="loader-wrap">
              <span className="loader" aria-hidden="true"></span>
              Generating...
            </span>
          ) : (
            'Generate Image'
          )}
        </button>

        {error ? <p className="error-message">{error}</p> : null}

        <div className="preview">
          <h2>Preview</h2>
          {imageUrl ? (
            <img src={imageUrl} alt="Generated from prompt" className="preview-image" />
          ) : (
            <p className="placeholder-text">
              Your generated image will appear here after you click the button.
            </p>
          )}
        </div>
      </section>
    </main>
  )
}

export default App
