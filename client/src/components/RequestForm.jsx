import { useState } from 'react';
import { api, errorMessage } from '../api/client.js';
import { ErrorMessage } from './Status.jsx';

/** Button that opens a small form for sending a collaboration request. */
export default function RequestForm({ receiverId, projectId, label = 'Send request' }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState({ sending: false, sent: false, error: '' });

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ sending: true, sent: false, error: '' });
    try {
      await api.post('/requests', { receiverId, projectId, message });
      setStatus({ sending: false, sent: true, error: '' });
    } catch (error) {
      setStatus({ sending: false, sent: false, error: errorMessage(error) });
    }
  }

  if (status.sent) return <p className="alert success">Request sent</p>;
  if (!open) return <button onClick={() => setOpen(true)}>{label}</button>;

  return (
    <form onSubmit={handleSubmit} className="stack">
      <label>
        Message
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={500} rows={3} />
      </label>
      <ErrorMessage>{status.error}</ErrorMessage>
      <div className="row">
        <button disabled={status.sending}>{status.sending ? 'Sending…' : 'Send'}</button>
        <button type="button" className="secondary" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
