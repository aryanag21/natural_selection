import { useState, useCallback } from 'react';

export function useFlySelection() {
  const [selectedFlyId, setSelectedFlyId] = useState<string | null>(null);
  const [flyDetails, setFlyDetails] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const selectFly = useCallback(async (id: string | null) => {
    setSelectedFlyId(id);
    if (!id) {
      setFlyDetails(null);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`/api/simulation/flies/${id}`);
      if (res.ok) {
        const data = await res.json();
        setFlyDetails(data);
      } else {
        setFlyDetails(null);
      }
    } catch (err) {
      console.error('Failed to load fly details:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshDetails = useCallback(async () => {
    if (!selectedFlyId) return;
    try {
      const res = await fetch(`/api/simulation/flies/${selectedFlyId}`);
      if (res.ok) {
        const data = await res.json();
        setFlyDetails(data);
      }
    } catch (err) {
      console.error('Failed to refresh fly details:', err);
    }
  }, [selectedFlyId]);

  return {
    selectedFlyId,
    flyDetails,
    isLoading,
    selectFly,
    refreshDetails
  };
}
