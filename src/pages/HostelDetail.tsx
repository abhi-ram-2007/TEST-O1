import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Star, Users, Wifi, Shield, Car, Send, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import Navbar from '@/components/layout/Navbar';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Hostel {
  id: string;
  name: string;
  description: string;
  short_description: string;
  price_per_month: number;
  address: string;
  city: string;
  state: string;
  amenities: string[];
  images: string[];
  total_rooms: number;
  available_rooms: number;
  rating: number;
  total_reviews: number;
}

interface Review {
  id: string;
  rating: number;
  title: string;
  comment: string;
  created_at: string;
}

const HostelDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [hostel, setHostel] = useState<Hostel | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [bookingMessage, setBookingMessage] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);

  useEffect(() => {
    if (id) {
      fetchHostelDetails();
      fetchReviews();
    }
    checkUser();
  }, [id]);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUser(session?.user);
  };

  const fetchHostelDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('hostels')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setHostel(data);
    } catch (error) {
      console.error('Error fetching hostel details:', error);
      toast({
        title: "Error",
        description: "Failed to load hostel details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('hostel_id', id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setReviews(data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleBookingRequest = async () => {
    if (!bookingMessage.trim()) {
      toast({
        title: "Message required",
        description: "Please add a message for your booking request",
        variant: "destructive",
      });
      return;
    }

    // choose phone based on hostel name
    const name = (hostel?.name || '').toLowerCase();
    let phoneNumber = '7330659594'; // default


    // sanitize and ensure country code
    let phone = String(phoneNumber).replace(/\D/g, '');
    if (!phone.startsWith('91')) phone = `91${phone}`;

    // Use the message from the textarea input box
    const text = `Hi, I'm interested in booking "${hostel?.name ?? 'this hostel'}".\n\nMessage:\n${bookingMessage}`;
    const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

    console.log('Opening WhatsApp:', { hostel: hostel?.name, phone, waUrl });

    // Open WhatsApp synchronously before DB save
    const newWindow = window.open(waUrl, '_blank');

    setSubmittingBooking(true);
    try {
      // Save booking request to DB (with or without user login)
      const { error } = await supabase
        .from('booking_requests')
        .insert({
          user_id: user?.id || null, // allow anonymous bookings
          hostel_id: id,
          message: bookingMessage,
        });

      if (error) throw error;

      // If popup was blocked, fallback to same-tab navigation
      if (!newWindow) window.location.href = waUrl;

      toast({
        title: "Booking request sent!",
        description: "Your booking request sent and WhatsApp opened.",
      });
      setBookingMessage('');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to submit booking request",
        variant: "destructive",
      });
    } finally {
      setSubmittingBooking(false);
    }
  };

  const getAmenityIcon = (amenity: string) => {
    const lowerAmenity = amenity.toLowerCase();
    if (lowerAmenity.includes('wifi')) return Wifi;
    if (lowerAmenity.includes('security') || lowerAmenity.includes('24/7')) return Shield;
    if (lowerAmenity.includes('parking')) return Car;
    return Users;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!hostel) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">Hostel not found</h1>
          <Button onClick={() => navigate('/hostels')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Hostels
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          className="mb-6"
          onClick={() => navigate('/hostels')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Hostels
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero Section */}
            <Card className="card-elegant overflow-hidden">
              <div className="h-64 sm:h-80 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center relative">
                <div className="text-6xl opacity-30">🏠</div>
                <div className="absolute top-4 right-4">
                  <Badge variant="secondary" className="bg-white/90 text-primary font-semibold">
                    {hostel.available_rooms} rooms available
                  </Badge>
                </div>
              </div>
              
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-3xl mb-3">{hostel.name}</CardTitle>
                    <div className="flex items-center text-muted-foreground mb-4">
                      <MapPin className="h-5 w-5 mr-2" />
                      <span>{hostel.address}, {hostel.city}, {hostel.state}</span>
                    </div>
                    <div className="flex items-center">
                      <div className="flex items-center">
                        <Star className="h-5 w-5 text-yellow-500 fill-current" />
                        <span className="ml-2 text-lg font-semibold">{hostel.rating}</span>
                        <span className="ml-2 text-muted-foreground">
                          ({hostel.total_reviews} reviews)
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-primary">
                      ₹{hostel.price_per_month.toLocaleString()}
                    </div>
                    <div className="text-muted-foreground">per month</div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {hostel.description}
                </p>
              </CardContent>
            </Card>

            {/* Amenities */}
            <Card className="card-elegant">
              <CardHeader>
                <CardTitle className="text-xl">Amenities & Facilities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {hostel.amenities.map((amenity, index) => {
                    const Icon = getAmenityIcon(amenity);
                    return (
                      <div key={index} className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                        <Icon className="h-5 w-5 text-primary" />
                        <span className="text-sm font-medium">{amenity}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Reviews Section */}
            <Card className="card-elegant">
              <CardHeader>
                <CardTitle className="text-xl">Recent Reviews</CardTitle>
                <CardDescription>
                  What students are saying about this hostel
                </CardDescription>
              </CardHeader>
              <CardContent>
                {reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b border-border/50 last:border-0 pb-4 last:pb-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < review.rating
                                      ? 'text-yellow-500 fill-current'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-medium">Student</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {review.title && (
                          <h4 className="font-medium mb-1">{review.title}</h4>
                        )}
                        <p className="text-muted-foreground text-sm">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    No reviews yet. Be the first to review this hostel!
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Booking Card */}
            <Card className="card-elegant sticky top-24">
              <CardHeader>
                <CardTitle className="text-xl">Book This Hostel</CardTitle>
                <CardDescription>
                  Send a booking request to the hostel management
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    placeholder="Tell us about your requirements, preferred move-in date, etc."
                    value={bookingMessage}
                    onChange={(e) => setBookingMessage(e.target.value)}
                    rows={4}
                  />
                </div>
                
                <Button 
                  variant="hero" 
                  className="w-full" 
                  onClick={handleBookingRequest}
                  disabled={submittingBooking}
                >
                  {submittingBooking ? (
                    <>Sending...</>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send Booking Request
                    </>
                  )}
                </Button>
                
                <Button variant="outline" className="w-full">
                  <Heart className="h-4 w-4 mr-2" />
                  Save to Favorites
                </Button>
              </CardContent>
            </Card>

            {/* Quick Info */}
            <Card className="card-elegant">
              <CardHeader>
                <CardTitle className="text-lg">Quick Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Total Rooms</span>
                  <span className="font-semibold">{hostel.total_rooms}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Available</span>
                  <span className="font-semibold text-green-600">{hostel.available_rooms}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Rating</span>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-yellow-500 fill-current mr-1" />
                    <span className="font-semibold">{hostel.rating}/5</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Reviews</span>
                  <span className="font-semibold">{hostel.total_reviews}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default HostelDetail;