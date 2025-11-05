import { useEffect, useMemo, useState } from 'react';

/**
 * useImageSearch
 * Tries Unsplash → Pexels → Pixabay based on available env keys.
 * Returns { images, loading, error, provider }
 *
 * Env vars (set in frontend/.env):
 * - VITE_UNSPLASH_ACCESS_KEY
 * - VITE_PEXELS_API_KEY
 * - VITE_PIXABAY_API_KEY
 */
export function useImageSearch({ queries, perPage = 6 }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [provider, setProvider] = useState(null);

  const keys = useMemo(() => ({
    unsplash: import.meta.env.VITE_UNSPLASH_ACCESS_KEY,
    pexels: import.meta.env.VITE_PEXELS_API_KEY,
    pixabay: import.meta.env.VITE_PIXABAY_API_KEY,
  }), []);

  useEffect(() => {
    let isCancelled = false;
    async function run() {
      setLoading(true);
      setError(null);
      setImages([]);

      const q = encodeURIComponent(queries.join(' '));

      // Try Unsplash
      if (keys.unsplash) {
        try {
          const url = `https://api.unsplash.com/search/photos?query=${q}&per_page=${perPage}&orientation=landscape`;
          const res = await fetch(url, {
            headers: { Authorization: `Client-ID ${keys.unsplash}` },
          });
          if (!res.ok) throw new Error('Unsplash request failed');
          const data = await res.json();
          const mapped = (data.results || []).map((p) => ({
            id: p.id,
            url: p.urls?.regular || p.urls?.full,
            thumb: p.urls?.small,
            alt: p.alt_description || 'Healthcare image',
            credit: p.user?.name,
            creditLink: p.user?.links?.html,
          }));
          if (!isCancelled) {
            setImages(mapped);
            setProvider('unsplash');
            setLoading(false);
          }
          return;
        } catch (e) {
          // fallthrough
        }
      }

      // Try Pexels
      if (keys.pexels) {
        try {
          const url = `https://api.pexels.com/v1/search?query=${q}&per_page=${perPage}&orientation=landscape`;
          const res = await fetch(url, {
            headers: { Authorization: keys.pexels },
          });
          if (!res.ok) throw new Error('Pexels request failed');
          const data = await res.json();
          const mapped = (data.photos || []).map((p) => ({
            id: String(p.id),
            url: p.src?.large2x || p.src?.large || p.src?.original,
            thumb: p.src?.medium,
            alt: p.alt || 'Healthcare image',
            credit: p.photographer,
            creditLink: p.photographer_url,
          }));
          if (!isCancelled) {
            setImages(mapped);
            setProvider('pexels');
            setLoading(false);
          }
          return;
        } catch (e) {
          // fallthrough
        }
      }

      // Try Pixabay (note: requires key in query string)
      if (keys.pixabay) {
        try {
          const url = `https://pixabay.com/api/?key=${keys.pixabay}&q=${q}&image_type=photo&per_page=${perPage}&orientation=horizontal`;
          const res = await fetch(url);
          if (!res.ok) throw new Error('Pixabay request failed');
          const data = await res.json();
          const mapped = (data.hits || []).map((p) => ({
            id: String(p.id),
            url: p.largeImageURL,
            thumb: p.webformatURL,
            alt: p.tags || 'Healthcare image',
            credit: p.user,
            creditLink: `https://pixabay.com/users/${p.user}-${p.user_id}/`,
          }));
          if (!isCancelled) {
            setImages(mapped);
            setProvider('pixabay');
            setLoading(false);
          }
          return;
        } catch (e) {
          // fallthrough
        }
      }

      // No keys or all failed
      if (!isCancelled) {
        // Fall back to Unsplash Source (no API key) and curated HD images
        // Build a few distinct URLs using keyword combos and random seeds
        const keywordCombos = [
          'rural+healthcare+india',
          'village+doctor+india',
          'telemedicine+india',
          'health+worker+rural+india',
          'clinic+india+rural',
          'community+health+india'
        ];

        const fallback = Array.from({ length: perPage }).map((_, i) => {
          const kw = keywordCombos[i % keywordCombos.length];
          const sig = Math.floor(Math.random() * 10000) + i;
          const url = `https://source.unsplash.com/1600x900/?${kw}&sig=${sig}`;
          const thumb = `https://source.unsplash.com/600x400/?${kw}&sig=${sig}`;
          return {
            id: `fallback-${sig}`,
            url,
            thumb,
            alt: 'Rural healthcare in India',
            credit: 'Unsplash Source',
            creditLink: 'https://unsplash.com',
          };
        });

        // Additional curated, royalty-free HD backups
        const curated = [
          'https://images.unsplash.com/photo-1585307001593-0914cbdeb7e7?q=80&w=1600&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1600&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1600&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1576765608648-9367d7f4a4d8?q=80&w=1600&auto=format&fit=crop'
        ].map((u, i) => ({
          id: `curated-${i}`,
          url: u,
          thumb: u,
          alt: 'Healthcare image',
          credit: 'Unsplash',
          creditLink: 'https://unsplash.com',
        }));

        setImages([...fallback, ...curated].slice(0, perPage));
        setProvider('fallback');
        setError(null);
        setLoading(false);
      }
    }

    run();
    return () => { isCancelled = true; };
  }, [queries, perPage, keys]);

  return { images, loading, error, provider };
}


