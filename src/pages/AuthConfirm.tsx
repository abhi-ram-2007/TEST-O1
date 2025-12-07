import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const AuthConfirm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    const handleAuthConfirmation = async () => {
      const token_hash = searchParams.get('token_hash');
      const type = searchParams.get('type');
      const redirect_to = searchParams.get('redirect_to') || '/dashboard';

      if (token_hash && type) {
        try {
          const { data, error } = await supabase.auth.verifyOtp({
            token_hash,
            type: type as any
          });

          if (error) {
            console.error('Auth confirmation error:', error);
            toast({
              title: "Verification failed",
              description: error.message,
              variant: "destructive",
            });
            navigate('/auth');
          } else if (data.user) {
            toast({
              title: "Email verified successfully!",
              description: "Welcome to Campus Nest. You can now access all features.",
            });
            
            // Force page reload to ensure clean auth state
            window.location.href = redirect_to;
          }
        } catch (error: any) {
          console.error('Auth confirmation error:', error);
          toast({
            title: "Verification failed",
            description: "There was an error verifying your email. Please try again.",
            variant: "destructive",
          });
          navigate('/auth');
        }
      } else {
        toast({
          title: "Invalid verification link",
          description: "Please check your email for a valid verification link.",
          variant: "destructive",
        });
        navigate('/auth');
      }
    };

    handleAuthConfirmation();
  }, [searchParams, navigate, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="mt-2 text-muted-foreground">Verifying your email...</p>
      </div>
    </div>
  );
};

export default AuthConfirm;