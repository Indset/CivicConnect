import { useCallback, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { complaintsApi } from '@/services/api/endpoints';

export default function usePendingComplaint(onSuccess) {
  const { user, isAuthLoading, openAuthModal } = useAuth();
  const pendingPayload = useRef(null);
  const requestInFlight = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [canRetry, setCanRetry] = useState(false);

  const submitPending = useCallback(async () => {
    if (!pendingPayload.current || requestInFlight.current) return;

    requestInFlight.current = true;
    setIsSubmitting(true);
    setError('');
    setCanRetry(false);

    let complaint;
    try {
      const response = await complaintsApi.create(pendingPayload.current);
      complaint = response.data.complaint;
      pendingPayload.current = null;
    } catch (requestError) {
      setError(requestError.errors?.join(' ') || requestError.message);
      setCanRetry(true);
      return;
    } finally {
      requestInFlight.current = false;
      setIsSubmitting(false);
    }

    onSuccess?.(complaint);
  }, [onSuccess]);

  const submit = useCallback(
    (payload) => {
      if (isAuthLoading || requestInFlight.current) return;
      pendingPayload.current = payload;
      setError('');
      setCanRetry(false);

      if (!user) {
        openAuthModal({ onSuccess: submitPending });
        return;
      }

      return submitPending();
    },
    [isAuthLoading, openAuthModal, submitPending, user],
  );

  return { submit, isSubmitting, error, canRetry, isAuthLoading };
}
