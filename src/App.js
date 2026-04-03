import { useEffect, useState } from 'react';
import './App.css';

// Must end exactly with /posts — no hidden chars (e.g. U+2060) or the site returns {}
const apiUrl = 'https://jsonplaceholder.typicode.com/posts';
const perPage = 10;

function sortPosts(arr, mode) {
  const out = [...arr];
  if (mode === 'id-up') out.sort((a, b) => a.id - b.id);
  else if (mode === 'id-down') out.sort((a, b) => b.id - a.id);
  else if (mode === 'user-up') out.sort((a, b) => a.userId - b.userId);
  else if (mode === 'user-down') out.sort((a, b) => b.userId - a.userId);
  else if (mode === 'title-up')
    out.sort((a, b) => a.title.localeCompare(b.title));
  else if (mode === 'title-down')
    out.sort((a, b) => b.title.localeCompare(a.title));
  return out;
}

export default function App() {
  const [allPosts, setAllPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [sortMode, setSortMode] = useState('id-up');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(apiUrl)
      .then((res) => {
        if (!res.ok) throw new Error('bad response');
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        if (!Array.isArray(data) || data.length === 0) {
          setAllPosts([]);
        } else {
          setAllPosts(data);
        }
      })
      .catch(() => {
        if (!cancelled) setAllPosts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const needle = searchText.trim().toLowerCase();
  let filtered = allPosts;
  if (needle) {
    filtered = allPosts.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        p.body.toLowerCase().includes(needle)
    );
  }
  filtered = sortPosts(filtered, sortMode);

  const total = filtered.length;
  const numPages = Math.max(1, Math.ceil(total / perPage));

  useEffect(() => {
    setPage((p) => Math.min(p, numPages));
  }, [numPages]);

  useEffect(() => {
    setPage(1);
  }, [searchText, sortMode]);

  const start = (page - 1) * perPage;
  const rows = filtered.slice(start, start + perPage);

  function jumpTo(n) {
    if (n < 1) n = 1;
    if (n > numPages) n = numPages;
    setPage(n);
  }

  const from = total === 0 ? 0 : start + 1;
  const to = Math.min(page * perPage, total);

  const listEmpty = !loading && allPosts.length === 0;
  const searchEmpty = !loading && allPosts.length > 0 && total === 0;

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Posts</h1>
        <p className="app-subtitle">
          from jsonplaceholder · {perPage} per page
        </p>
      </header>

      <div className="toolbar">
        <label className="field search-field">
          <span className="field-label">Search</span>
          <input
            className="input"
            type="search"
            placeholder="type here..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            disabled={listEmpty}
          />
        </label>
        <label className="field">
          <span className="field-label">Sort</span>
          <select
            className="input select"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value)}
            disabled={listEmpty}
          >
            <option value="id-up">id small to big</option>
            <option value="id-down">id big to small</option>
            <option value="user-up">user id small to big</option>
            <option value="user-down">user id big to small</option>
            <option value="title-up">title a to z</option>
            <option value="title-down">title z to a</option>
          </select>
        </label>
      </div>

      <div className="meta-bar">
        {loading ? (
          <span className="meta-strong">loading...</span>
        ) : (
          <>
            <span className="meta-strong">
              showing {from} to {to} of {total}
            </span>
            <span className="meta-muted">
              {' '}
              · {perPage} per page · page {page} / {numPages}
            </span>
          </>
        )}
      </div>

      {loading ? null : listEmpty ? (
        <p className="empty">no posts</p>
      ) : searchEmpty ? (
        <p className="empty">nothing found</p>
      ) : (
        <ul className="post-list">
          {rows.map((p) => (
            <li className="post-card" key={p.id}>
              <div className="post-meta">
                <span className="post-id">#{p.id}</span>
                <span className="post-user">user {p.userId}</span>
              </div>
              <h2 className="post-title">{p.title}</h2>
              <p className="post-body">{p.body}</p>
            </li>
          ))}
        </ul>
      )}

      {!loading && total > 0 && (
        <nav className="pagination">
          <button
            type="button"
            className="page-btn"
            disabled={page <= 1}
            onClick={() => jumpTo(1)}
          >
            first
          </button>
          <button
            type="button"
            className="page-btn"
            disabled={page <= 1}
            onClick={() => jumpTo(page - 1)}
          >
            back
          </button>
          <span className="page-indicator">
            page <strong>{page}</strong> of {numPages}
          </span>
          <button
            type="button"
            className="page-btn"
            disabled={page >= numPages}
            onClick={() => jumpTo(page + 1)}
          >
            next
          </button>
          <button
            type="button"
            className="page-btn"
            disabled={page >= numPages}
            onClick={() => jumpTo(numPages)}
          >
            last
          </button>
        </nav>
      )}
    </div>
  );
}
