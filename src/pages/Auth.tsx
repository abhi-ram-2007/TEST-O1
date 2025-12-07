import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { AuthForm } from '@/components/auth/AuthForm';
import campusHero from '@/assets/campus-hero.jpg';

const Auth = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  const handleSuccess = () => {
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show auth form only if user is not authenticated
  if (!user) {
    return (
      <div className="min-h-screen flex">
        {/* Left side - Hero Image */}
        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-accent/80 z-10" />
          <img 
            src={campusHero} 
            alt="Campus life" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 z-20 flex flex-col justify-center px-12 text-white">
            <h1 className="text-5xl font-bold mb-6 leading-tight">
              Welcome to <br />
              <span className="text-gradient bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                Campus Nest
              </span>
            </h1>
            <p className="text-xl text-white/90 leading-relaxed">
              Your comprehensive student management platform. Access hostels, restaurants, 
              places to visit, and manage your academic journey with ease.
            </p>
            <div className="mt-8 flex space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-white rounded-full" />
                <span className="text-sm">Verified Hostels</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-white rounded-full" />
                <span className="text-sm">Student Reviews</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-white rounded-full" />
                <span className="text-sm">Secure Booking</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Auth Form */}
        <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-background to-muted/50">
          <div className="w-full max-w-md">
            <div className="text-center mb-8 lg:hidden">
              <h1 className="text-3xl font-bold text-gradient mb-2">Campus Nest</h1>
              <p className="text-muted-foreground">Your gateway to student life</p>
            </div>
            
            <AuthForm onSuccess={handleSuccess} />
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default Auth;