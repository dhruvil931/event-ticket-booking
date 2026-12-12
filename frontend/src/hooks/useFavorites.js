import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { fetchFavorites, toggleFavoriteRequest } from '../api/favoritesApi.js';
import { getErrorMessage } from '../utils/formatters.js';

// Loads and toggles the signed-in user's favorite events by ID.
export function useFavorites() {
  const [favoriteEvents, setFavoriteEvents] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [loadingFavorites, setLoadingFavorites] = useState(true);

  const loadFavorites = useCallback(async (signal) => {
    setLoadingFavorites(true);
    try {
      const list = await fetchFavorites(signal);
      setFavoriteEvents(list);
      setFavoriteIds(new Set(list.map((e) => e.id)));
    } catch (err) {
      if (err?.code !== 'ERR_CANCELED' && err?.name !== 'CanceledError') {
        toast.error(getErrorMessage(err, 'Failed to load favorites'));
      }
    } finally {
      if (!signal?.aborted) setLoadingFavorites(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadFavorites(controller.signal);
    return () => controller.abort();
  }, [loadFavorites]);

  const toggleFavorite = useCallback(async (eventId) => {
    try {
      const { favorited } = await toggleFavoriteRequest(eventId);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (favorited) next.add(eventId);
        else next.delete(eventId);
        return next;
      });
      if (!favorited) setFavoriteEvents((prev) => prev.filter((e) => e.id !== eventId));
      toast.success(favorited ? 'Added to favorites' : 'Removed from favorites');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update favorite'));
    }
  }, []);

  return { favoriteEvents, favoriteIds, loadingFavorites, loadFavorites, toggleFavorite };
}
