import { useState, useEffect } from 'react';
import { Phone, Shield, User, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface MobileAuthFormProps {
  mode: 'signup' | 'login' | 'verify';
  onModeChange: (mode: 'signup' | 'login' | 'verify') => void;
  onSuccess: () => void;
}

const MobileAuthForm = ({ mode, onModeChange, onSuccess }: MobileAuthFormProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    otp: '',
  });
  const [sessionId, setSessionId] = useState<string>('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpError, setOtpError] = useState<string>('');
  const { toast } = useToast();

  // Cooldown timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const handleInputChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    if (field === 'otp') {
      setOtpError(''); // Clear error when user types
    }
  };

  const formatMobileNumber = (mobile: string) => {
    // Remove any non-digits and ensure it starts with +91
    const cleanMobile = mobile.replace(/\D/g, '');
    return cleanMobile.startsWith('91') ? `+${cleanMobile}` : `+91${cleanMobile}`;
  };

  const generateSessionId = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formattedMobile = formatMobileNumber(formData.mobile);
      
      // Check if this is a login attempt and user exists
      if (mode === 'login') {
        const { data: userData } = await supabase
          .rpc('verify_user_phone', { phone_number: formattedMobile });
        
        if (!userData) {
          toast({
            title: "Account not found",
            description: "No account found with this mobile number. Please sign up first.",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }
      }

      // Generate OTP and session
      const otp = generateOTP();
      const newSessionId = generateSessionId();
      setSessionId(newSessionId);
      
      // Store OTP in localStorage for demo (in production, send via SMS)
      localStorage.setItem(`otp_${newSessionId}`, JSON.stringify({
        otp,
        mobile: formattedMobile,
        fullName: formData.fullName,
        mode,
        timestamp: Date.now()
      }));
      
      toast({
        title: "OTP Sent!",
        description: `Verification code: ${otp} (Demo mode - normally sent via SMS)`,
      });
      
      // Start cooldown timer
      setResendCooldown(30);
      onModeChange('verify');
    } catch (error: any) {
      toast({
        title: "Failed to send OTP",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createUserSession = async (userData: any) => {
    // Create a custom session token
    const sessionToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    // Store session in localStorage
    localStorage.setItem('niat_session', JSON.stringify({
      user: userData,
      token: sessionToken,
      timestamp: Date.now()
    }));
    
    // Set a custom auth cookie/token for consistency
    return sessionToken;
  };

  const handleResendOTP = async () => {
    if (resendCooldown > 0) return;
    
    setResendLoading(true);
    try {
      const storedData = localStorage.getItem(`otp_${sessionId}`);
      if (!storedData) {
        throw new Error('Session expired. Please start over.');
      }

      const otpData = JSON.parse(storedData);
      const newOtp = generateOTP();
      
      // Update stored OTP data
      localStorage.setItem(`otp_${sessionId}`, JSON.stringify({
        ...otpData,
        otp: newOtp,
        timestamp: Date.now()
      }));
      
      toast({
        title: "New OTP Sent!",
        description: `New verification code: ${newOtp} (Demo mode)`,
      });
      
      setResendCooldown(30);
    } catch (error: any) {
      toast({
        title: "Failed to resend OTP",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    } finally {
      setResendLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setOtpError('');

    try {
      // Get stored OTP data
      const storedData = localStorage.getItem(`otp_${sessionId}`);
      if (!storedData) {
        setOtpError('OTP session expired. Please request a new OTP.');
        return;
      }

      const otpData = JSON.parse(storedData);
      
      // Check if OTP is expired (5 minutes)
      if (Date.now() - otpData.timestamp > 5 * 60 * 1000) {
        localStorage.removeItem(`otp_${sessionId}`);
        setOtpError('OTP expired. Please request a new one.');
        return;
      }

      // Verify OTP
      if (formData.otp !== otpData.otp) {
        setOtpError('Invalid OTP. Please check and try again.');
        return;
      }

      const formattedMobile = otpData.mobile;

      if (otpData.mode === 'signup') {
        // Create new user
        const { data, error } = await supabase
          .rpc('create_user_with_phone', { 
            phone_number: formattedMobile,
            full_name: otpData.fullName
          });

        if (error) throw error;

        const result = data[0];
        if (!result.success) {
          throw new Error(result.error_message);
        }

        // Create session for new user
        const userData = {
          id: result.user_id,
          phone: formattedMobile,
          fullName: otpData.fullName
        };

        await createUserSession(userData);

        toast({
          title: "Account created!",
          description: "Welcome to Campus Nest!",
        });
      } else {
        // Login existing user
        const { data: userData } = await supabase
          .rpc('verify_user_phone', { phone_number: formattedMobile });

        if (!userData || userData.length === 0) {
          throw new Error('Account not found.');
        }

        // Create session for existing user
        const user = userData[0].user_data as any;
        await createUserSession({
          id: user.user_id,
          phone: formattedMobile,
          fullName: user.full_name
        });

        toast({
          title: "Login successful!",
          description: "Welcome back to Campus Nest!",
        });
      }

      // Clean up OTP data
      localStorage.removeItem(`otp_${sessionId}`);
      
      onSuccess();
    } catch (error: any) {
      setOtpError(error.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'verify') {
    return (
      <Card className="w-full max-w-md card-elegant">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-gradient">Verify Mobile</CardTitle>
          <CardDescription>
            Enter the OTP sent to your mobile number
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="otp">Enter OTP</Label>
              <div className="relative">
                <Shield className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="otp"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={formData.otp}
                  onChange={handleInputChange('otp')}
                  className="pl-10"
                  maxLength={6}
                  required
                />
              </div>
              {otpError && (
                <p className="text-sm text-destructive">{otpError}</p>
              )}
              <p className="text-sm text-muted-foreground">
                Check console for OTP (demo mode)
              </p>
            </div>
            <Button 
              type="submit" 
              className="w-full" 
              variant="hero"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </Button>
            
            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={handleResendOTP}
                disabled={resendCooldown > 0 || resendLoading}
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${resendLoading ? 'animate-spin' : ''}`} />
                {resendCooldown > 0 ? `Resend (${resendCooldown}s)` : 'Resend OTP'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="flex-1"
                onClick={() => onModeChange('signup')}
              >
                Back
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md card-elegant">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl text-gradient">
          {mode === 'signup' ? 'Join Campus Nest' : 'Login to Campus Nest'}
        </CardTitle>
        <CardDescription>
          {mode === 'signup' 
            ? 'Create your account with mobile verification'
            : 'Login with your mobile number'
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSendOTP} className="space-y-4">
          {mode === 'signup' && (
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleInputChange('fullName')}
                  className="pl-10"
                  required
                />
              </div>
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="mobile">Mobile Number</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="mobile"
                type="tel"
                placeholder="Enter your mobile number"
                value={formData.mobile}
                onChange={handleInputChange('mobile')}
                className="pl-10"
                required
              />
            </div>
            <p className="text-sm text-muted-foreground">
              We'll send an OTP to verify your number
            </p>
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            variant="hero"
            disabled={loading}
          >
            {loading ? 'Sending OTP...' : 'Send OTP'}
          </Button>
          
          <div className="text-center">
            <Button
              type="button"
              variant="ghost"
              className="text-sm"
              onClick={() => onModeChange(mode === 'signup' ? 'login' : 'signup')}
            >
              {mode === 'signup' 
                ? 'Already have an account? Login'
                : "Don't have an account? Sign up"
              }
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default MobileAuthForm;