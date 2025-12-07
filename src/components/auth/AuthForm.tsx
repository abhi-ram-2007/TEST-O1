import { useState } from 'react';
import { EmailAuthForm } from './EmailAuthForm';

interface AuthFormProps {
  onSuccess: () => void;
}

export const AuthForm = ({ onSuccess }: AuthFormProps) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md">
        <EmailAuthForm
          mode={mode}
          onModeChange={setMode}
          onSuccess={onSuccess}
        />
      </div>
    </div>
  );
};