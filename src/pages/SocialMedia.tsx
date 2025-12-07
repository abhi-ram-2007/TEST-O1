import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/layout/Navbar';
import { MessageCircle, Instagram, Facebook, Users, ExternalLink } from 'lucide-react';

interface SocialGroup {
  id: string;
  name: string;
  description: string;
  platform: 'whatsapp' | 'instagram' | 'facebook';
  link: string;
  members: number;
  category: string;
}

const socialGroups: SocialGroup[] = [
  {
    id: '1',
    name: 'NIAT Students WhatsApp',
    description: 'Main student group for updates, discussions, and networking',
    platform: 'whatsapp',
    link: 'https://wa.me/group/example1',
    members: 245,
    category: 'General'
  },
  {
    id: '2',
    name: 'NIAT Hostellers',
    description: 'Connect with fellow hostel residents',
    platform: 'whatsapp',
    link: 'https://wa.me/group/example2',
    members: 128,
    category: 'Hostels'
  },
  {
    id: '3',
    name: 'Campus Food Reviews',
    description: 'Share reviews and recommendations for local restaurants',
    platform: 'whatsapp',
    link: 'https://wa.me/group/example3',
    members: 89,
    category: 'Food'
  },
  {
    id: '4',
    name: '@niat_student_life',
    description: 'Daily campus life, events, and student highlights',
    platform: 'instagram',
    link: 'https://instagram.com/niat_student_life',
    members: 567,
    category: 'Campus Life'
  },
  {
    id: '5',
    name: 'NIAT Study Groups',
    description: 'Academic discussions and study material sharing',
    platform: 'facebook',
    link: 'https://facebook.com/groups/niat-study',
    members: 312,
    category: 'Academic'
  },
  {
    id: '6',
    name: 'Local Events & Meetups',
    description: 'Stay updated on events happening around campus',
    platform: 'whatsapp',
    link: 'https://wa.me/group/example4',
    members: 156,
    category: 'Events'
  }
];

const SocialMedia = () => {
  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'whatsapp':
        return <MessageCircle className="h-5 w-5" />;
      case 'instagram':
        return <Instagram className="h-5 w-5" />;
      case 'facebook':
        return <Facebook className="h-5 w-5" />;
      default:
        return <Users className="h-5 w-5" />;
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'whatsapp':
        return 'text-green-600';
      case 'instagram':
        return 'text-pink-600';
      case 'facebook':
        return 'text-blue-600';
      default:
        return 'text-primary';
    }
  };

  const handleJoinGroup = (link: string) => {
    window.open(link, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gradient mb-4">
              Local Social Media
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Connect with your campus community through WhatsApp groups, Instagram pages, and Facebook communities
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {socialGroups.map((group) => (
              <Card key={group.id} className="card-elegant hover-lift">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded-lg bg-background ${getPlatformColor(group.platform)}`}>
                      {getPlatformIcon(group.platform)}
                    </div>
                    <span className="text-sm text-muted-foreground capitalize">
                      {group.category}
                    </span>
                  </div>
                  <CardTitle className="text-lg">{group.name}</CardTitle>
                  <CardDescription>{group.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{group.members} members</span>
                    <span className="capitalize">{group.platform}</span>
                  </div>
                  
                  <Button 
                    className="w-full"
                    variant="hero"
                    onClick={() => handleJoinGroup(group.link)}
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Join Group
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Card className="card-elegant max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="text-gradient">Want to add your group?</CardTitle>
                <CardDescription>
                  Have a student group, club, or community page? Let us know and we'll add it to the list!
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Contact Admin
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialMedia;