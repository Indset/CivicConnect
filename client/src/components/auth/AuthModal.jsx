import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AuthForm from '@/components/auth/AuthForm';
import Modal from '@/components/ui/Modal';

export default function AuthModal() {
  const {
    isAuthModalOpen,
    authModalMode,
    authModalOnSuccess,
    closeAuthModal,
  } = useAuth();
  const [mode, setMode] = useState(authModalMode);

  useEffect(() => {
    if (isAuthModalOpen) setMode(authModalMode);
  }, [authModalMode, isAuthModalOpen]);

  const handleSuccess = (user) => {
    const onSuccess = authModalOnSuccess;
    closeAuthModal();
    onSuccess?.(user);
  };
  const title =
    mode === 'register'
      ? 'Create your account'
      : mode === 'forgot-password'
        ? 'Reset your password'
        : 'Welcome back';

  return (
    <Modal
      open={isAuthModalOpen}
      title={title}
      description="Your community, connected."
      onClose={closeAuthModal}
      size="max-w-md"
    >
      {mode !== 'forgot-password' && (
        <div aria-label="Account access" className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="tablist">
          {[
            ['login', 'Login'],
            ['register', 'Register'],
          ].map(([tabMode, label]) => (
            <button
              aria-selected={mode === tabMode}
              className={`min-h-10 rounded-lg px-3 py-2 text-sm font-bold transition ${
                mode === tabMode
                  ? 'bg-white text-civic-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              key={tabMode}
              onClick={() => setMode(tabMode)}
              role="tab"
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <AuthForm
        className="space-y-4"
        mode={mode}
        onModeChange={setMode}
        onSuccess={handleSuccess}
        showAuthSwitchLinks={false}
        showHeading={false}
      />
    </Modal>
  );
}
