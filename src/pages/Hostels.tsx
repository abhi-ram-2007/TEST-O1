import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, MapPin, Star, Users, Wifi, Shield, Car, Building } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Navbar from '@/components/layout/Navbar';
import { supabase } from '@/integrations/supabase/client';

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

const Hostels = () => {
  const [hostels, setHostels] = useState<Hostel[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchHostels();
  }, []);

  const fetchHostels = async () => {
    try {
      const { data, error } = await supabase
        .from('hostels')
        .select('*')
        .order('rating', { ascending: false });

      if (error) throw error;
      setHostels(data || []);
    } catch (error) {
      console.error('Error fetching hostels:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredHostels = hostels.filter(hostel =>
    hostel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hostel.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hostel.amenities.some(amenity => 
      amenity.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4 text-gradient">Discover Hostels</h1>
          <p className="text-xl text-muted-foreground">
            Find the perfect student accommodation near your campus
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search hostels, cities, or amenities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" className="w-full sm:w-auto">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            {filteredHostels.length} hostel{filteredHostels.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {/* Hostels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredHostels.map((hostel) => (
            <Card 
              key={hostel.id} 
              className="card-elegant hover-lift cursor-pointer group overflow-hidden"
              onClick={() => navigate(`/hostels/${hostel.id}`)}
            >
              <div className="relative">
                <div className="h-48 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <Building className="h-16 w-16 text-primary/40" />
                </div>
                <div className="absolute top-4 right-4">
                  <Badge variant="secondary" className="bg-white/90 text-primary font-semibold">
                    {hostel.available_rooms} available
                  </Badge>
                </div>
              </div>
              
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl mb-2 group-hover:text-primary transition-colors">
                      {hostel.name}
                    </CardTitle>
                    <div className="flex items-center text-sm text-muted-foreground mb-2">
                      <MapPin className="h-4 w-4 mr-1" />
                      {hostel.city}, {hostel.state}
                    </div>
                    <div className="flex items-center mb-3">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="ml-1 font-semibold">{hostel.rating}</span>
                        <span className="ml-1 text-sm text-muted-foreground">
                          ({hostel.total_reviews} reviews)
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">
                      ₹{hostel.price_per_month.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">per month</div>
                  </div>
                </div>
                <CardDescription className="line-clamp-2">
                  {hostel.short_description}
                </CardDescription>
              </CardHeader>

              <CardContent>
                {/* Amenities */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {hostel.amenities.slice(0, 3).map((amenity, index) => {
                    const Icon = getAmenityIcon(amenity);
                    return (
                      <Badge key={index} variant="outline" className="text-xs">
                        <Icon className="h-3 w-3 mr-1" />
                        {amenity}
                      </Badge>
                    );
                  })}
                  {hostel.amenities.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{hostel.amenities.length - 3} more
                    </Badge>
                  )}
                </div>

                <Button variant="default" className="w-full group-hover:variant-hero transition-all duration-300">
                  View Details
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredHostels.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏠</div>
            <h3 className="text-xl font-semibold mb-2">No hostels found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search criteria or browse all hostels
            </p>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={() => setSearchTerm('')}
            >
              Clear Search
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Hostels;