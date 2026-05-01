import { useState } from 'react';
import { uploadBook } from '../services/api';

export default function Upload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setStatus('Processing your book...');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title || file.name);

    const result = await uploadBook(formData);

    if (result.error) {
      setStatus(`Error: ${result.error}`);
    } else {
      setStatus(`✅ Done! ${result.flashcards_generated} flashcards generated.`);
      if (onUploadSuccess) onUploadSuccess(result);
    }
    setLoading(false);
  };

  return (
    <div className="upload-container">
      <h2>Upload a Book</h2>
      <form onSubmit={handleUpload}>
        <input type="text" placeholder="Book title (optional)"
          value={title} onChange={e => setTitle(e.target.value)} />
        <input type="file" accept=".pdf,.docx"
          onChange={e => setFile(e.target.files[0])} required />
        <button type="submit" disabled={loading}>
          {loading ? 'Processing...' : 'Upload & Generate Flashcards'}
        </button>
      </form>
      {status && <p className="status">{status}</p>}
    </div>
  );
}
