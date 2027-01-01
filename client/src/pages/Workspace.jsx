import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, errorMessage } from '../api/client.js';

export default function Workspace() {
  const { id } = useParams();
  const url = `/projects/${id}/files`;
  const [data, setData] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [draft, setDraft] = useState('');
  const [name, setName] = useState('');
  const [folder, setFolder] = useState('');
  const [error, setError] = useState('');
  const file = data?.files.find((f) => f._id === activeId);
  const dirty = file && draft !== file.content;

  const isPdf = /\.pdf$/i.test(file?.name ?? '');
  const folderOf = (f) => f.name.split('/').slice(0, -1).join('/');
  const load = () => api.get(url).then((res) => setData(res.data));
  useEffect(() => { load().catch((e) => setError(errorMessage(e))); }, [id]);

  const run = async (action) => {
    setError('');
    try { await action(); } catch (e) { setError(errorMessage(e)); }
  };
  const canLeave = () => !dirty || window.confirm('Discard unsaved changes?');
  const open = (f) => { setActiveId(f._id); setDraft(f.content); setError(''); };

  const create = (fileName, content) =>
    run(async () => {
      const res = await api.post(url, { name: fileName, content });
      await load();
      open(res.data.file);
      setName('');
    });
  const save = () =>
    run(async () => {
      await api.put(`${url}/${file._id}`, { content: draft, version: file.version });
      await load();
    });
  const remove = () =>
    window.confirm(`Delete ${file.name}?`) &&
    run(async () => {
      await api.delete(`${url}/${file._id}`);
      setActiveId(null);
      await load();
    });
  const restore = (old) =>
    window.confirm(`Restore version ${old.version}? Unsaved changes will be lost.`) &&
    run(async () => {
      const res = await api.put(`${url}/${file._id}`, { content: old.content, version: file.version });
      setDraft(res.data.file.content);
      await load();
    });
  const upload = async (event) => {
    const picked = event.target.files[0];
    event.target.value = '';
    if (!picked || !canLeave()) return;
    const isPdf = /\.pdf$/i.test(picked.name);
    if (!/\.(java|js|jsx|ts|html|css|json|md|txt|py|pdf)$/i.test(picked.name)) return setError('This file type is not supported');
    if (picked.size > (isPdf ? 100000 : 20000)) return setError('Limit: 100 KB for PDFs, 20 KB for text files');
    const content = isPdf
      ? await new Promise((resolve) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.readAsDataURL(picked); })
      : await picked.text();
    create(folder.trim() ? `${folder.trim()}/${picked.name}` : picked.name, content);
  };
  const download = () => {
    const link = document.createElement('a');
    link.href = isPdf ? draft : URL.createObjectURL(new Blob([draft]));
    link.download = file.name.split('/').pop();
    link.click();
    URL.revokeObjectURL(link.href);
  };

  if (!data) return <p className={error ? 'alert error' : 'muted'}>{error || 'Loading…'}</p>;

  return (
    <>
      <p><Link to="/projects">Back to projects</Link></p>
      <h1>{data.title} workspace</h1>
      {error && <p className="alert error" role="alert">{error}</p>}
      <div className="workspace">
        <aside className="card stack">
          <form className="stack" onSubmit={(e) => { e.preventDefault(); if (canLeave()) create(name, ''); }}>
            <input aria-label="New file name" placeholder="src/Main.java" value={name} onChange={(e) => setName(e.target.value)} required />
            <button>Create file</button>
          </form>
          <input aria-label="Folder for uploads" placeholder="Upload folder (optional)" value={folder} onChange={(e) => setFolder(e.target.value)} />
          <label>Upload a code, text or PDF file<input type="file" onChange={upload} /></label>
          {[...new Set(data.files.map(folderOf))].sort().map((dir) => (
            <div className="stack" key={dir}>
              {dir && <strong>📁 {dir}</strong>}
              {data.files.filter((f) => folderOf(f) === dir).map((f) => (
                <button key={f._id} className={f._id === activeId ? '' : 'secondary'} onClick={() => canLeave() && open(f)}>{f.name.split('/').pop()}</button>
              ))}
            </div>
          ))}
        </aside>
        {file ? (
          <section className="card stack">
            <h3>{file.name}</h3>
            <p className="muted">Version {file.version}, saved by {file.updatedBy}</p>
            {isPdf ? <p>PDF files can be downloaded, not edited.</p> : <textarea className="editor" aria-label="File content" spellCheck="false" value={draft} onChange={(e) => setDraft(e.target.value)} />}
            <div className="row">
              <button onClick={save} disabled={!dirty}>Save</button>
              <button className="secondary" onClick={download}>Download</button>
              {data.isOwner && <button className="danger" onClick={remove}>Delete</button>}
            </div>
            <h3>History</h3>
            {file.history.length === 0 && <p className="muted">Earlier versions appear here after you save changes.</p>}
            {file.history.map((h) => (
              <div className="row" key={h.version}>
                <span>Version {h.version} by {h.by}, {new Date(h.at).toLocaleString()}</span>
                <button className="link" onClick={() => restore(h)}>Restore</button>
              </div>
            ))}
          </section>
        ) : (
          <p className="card muted">Create, upload or pick a file to start working.</p>
        )}
      </div>
    </>
  );
}
