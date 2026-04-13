"use client";

import { useState, useMemo, useTransition } from 'react';
import { addLinkAction } from './actions';

type LinkItem = {
  title: string;
  url: string;
  type: 'exercise' | 'video' | 'file' | 'link';
};

type Category = {
  category: string;
  items: LinkItem[];
};

export default function HomeClient({ initialData }: { initialData: Category[] }) {
  const [search, setSearch] = useState('');
  const [isModalOpen, setModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Filter logic
  const filteredData = useMemo(() => {
    if (!search) return initialData;
    const lowerSearch = search.toLowerCase();
    return initialData.map(cat => ({
      ...cat,
      items: cat.items.filter(item => 
        item.title.toLowerCase().includes(lowerSearch) || 
        cat.category.toLowerCase().includes(lowerSearch)
      )
    })).filter(cat => cat.items.length > 0);
  }, [search, initialData]);

  const getIcon = (type: LinkItem['type']) => {
    switch (type) {
      case 'video': return '🎬';
      case 'file': return '📑';
      case 'exercise': return '📝';
      default: return '🔗';
    }
  };

  const handleAddLink = async (formData: FormData) => {
    setError(null);
    startTransition(async () => {
      const result = await addLinkAction(formData);
      if (result.success) {
        setModalOpen(false);
        // Page will refresh automatically via revalidatePath
      } else {
        setError(result.error || 'Terjadi kesalahan.');
      }
    });
  };

  return (
    <main className="main-container">
      <header>
        <h1>TOEFL Hub Premium</h1>
        <p style={{ color: '#94a3b8', fontSize: '1.2rem' }}>Pusat Sumber Belajar Bahasa Inggris Terbaik</p>
      </header>

      <div className="search-section">
        <input 
          type="text" 
          placeholder="Cari materi, latihan, atau video..." 
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="admin-btn" onClick={() => setModalOpen(true)}>
          + Tambah Link
        </button>
      </div>

      <div className="categories-grid">
        {filteredData.map((category, idx) => (
          <div key={idx} className="category-card">
            <h2 className="category-title">
              <span>{category.category}</span>
            </h2>
            <ul className="link-list">
              {category.items.map((item, i) => (
                <li key={i} className="link-item">
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="link-anchor" title={item.title}>
                    <span className="icon">{getIcon(item.type)}</span>
                    <span>{item.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="category-card" style={{ maxWidth: '500px', width: '90%', padding: '2rem' }} onClick={e => e.stopPropagation()}>
            <h2 className="category-title">Tambah Materi Baru</h2>
            {error && <p style={{ color: '#f87171', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
            
            <form action={handleAddLink} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <select name="category" className="search-input" style={{ appearance: 'auto' }} required>
                {initialData.map((cat, i) => (
                  <option key={i} value={cat.category}>{cat.category}</option>
                ))}
                <option value="Kategori Baru">+ Kategori Baru</option>
              </select>
              <input name="title" type="text" placeholder="Judul Materi" className="search-input" required />
              <input name="url" type="text" placeholder="URL Link" className="search-input" required />
              <select name="type" className="search-input" style={{ appearance: 'auto' }}>
                <option value="link">Link Biasa</option>
                <option value="video">Video</option>
                <option value="file">File/PPT</option>
                <option value="exercise">Latihan/Soal</option>
              </select>
              <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '0.5rem 0' }} />
              <input name="password" type="password" placeholder="Password Admin" className="search-input" required />
              
              <button type="submit" className="admin-btn" disabled={isPending}>
                {isPending ? 'Menyimpan...' : 'Simpan ke Database'}
              </button>
            </form>
          </div>
        </div>
      )}

      {filteredData.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#64748b' }}>
          <p>Materi tidak ditemukan. Coba kata kunci lain.</p>
        </div>
      )}
    </main>
  );
}
