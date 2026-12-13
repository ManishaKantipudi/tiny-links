import { useState } from 'react';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');

export default function App() {
  const [url, setUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setShortUrl('');
    setCopied(false);
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/urls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || 'We couldn’t shorten that link. Please try again.');
      setShortUrl(body.shortUrl);
    } catch (err) {
      setError(err.message === 'Failed to fetch'
        ? 'The service is unavailable right now. Please try again in a moment.'
        : err.message);
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard access is unavailable. Select and copy the link instead.');
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Tiny Links home"><span className="brand-mark">↗</span>tiny links</a>
        <span className="top-note"><span className="status-dot" />Free link shortening</span>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" />A little less link</p>
          <h1>Make room<br />for <span>what matters.</span></h1>
          <p className="intro">Long links have a way of taking over. Give yours a little breathing room.</p>
          <div className="tiny-proof"><span className="proof-icon">✳</span><span>No account. No fuss.<br /><strong>Just a link that fits.</strong></span></div>
        </div>

        <div className="form-card">
          <div className="card-heading">
            <span className="step-number">01 <span>—</span> 02</span>
            <span className="card-kicker">Make it shorter</span>
          </div>
          <h2>Paste your long link</h2>
          <p className="card-subtitle">We’ll make you a neat little one.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="url-input">Your destination URL</label>
            <div className="input-wrap">
              <span className="link-icon" aria-hidden="true">↗</span>
              <input id="url-input" type="url" inputMode="url" placeholder="https://somewhere.com/a-very-long-link" value={url} onChange={(event) => setUrl(event.target.value)} required />
            </div>
            <button className="create-button" type="submit" disabled={loading}>
              {loading ? <><span className="spinner" />Making it tiny…</> : <>Make it tiny <span aria-hidden="true">↗</span></>}
            </button>
          </form>
          {error && <p className="error-message" role="alert">{error}</p>}
          {shortUrl && (
            <div className="result-card" aria-live="polite">
              <div className="result-top"><span className="result-check">✓</span><span>All set. Here’s your little link.</span></div>
              <div className="result-row"><a href={shortUrl} target="_blank" rel="noreferrer">{shortUrl}</a><button type="button" className="copy-button" onClick={copyLink}>{copied ? 'Copied ✓' : 'Copy link'}</button></div>
            </div>
          )}
          <p className="privacy-note"><span>◌</span> Your original link stays just as it is.</p>
        </div>
      </section>

      <footer className="footer"><span>SMALL LINKS, BIG POSSIBILITIES.</span><span>Made for sharing <span className="footer-heart">♥</span></span><span>01 / 01</span></footer>
    </main>
  );
}
