import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Shield, Users, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-primary/5">
      {/* Header */}
      <header className="border-b border-primary/20 bg-background/95 backdrop-blur">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary rounded-lg p-2">
              <Star className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Bridge Platform</h1>
          </div>
          <Button 
            className="bg-primary hover:bg-primary-dark"
            onClick={() => navigate('/admin/login')}
          >
            Admin Login
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-foreground mb-6">
            Welcome to Bridge Platform
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A comprehensive platform for user management, content publishing, and community engagement.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="border-primary/20 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="bg-primary/10 rounded-lg p-3 w-fit">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>User Management</CardTitle>
              <CardDescription>
                Comprehensive user administration with roles, permissions, and account management.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-primary/20 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="bg-primary/10 rounded-lg p-3 w-fit">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>Security & Sessions</CardTitle>
              <CardDescription>
                Advanced session management and security features to protect your platform.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-primary/20 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="bg-primary/10 rounded-lg p-3 w-fit">
                <Settings className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>Platform Settings</CardTitle>
              <CardDescription>
                Flexible configuration options to customize your platform experience.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <Card className="max-w-md mx-auto border-primary/20">
            <CardHeader>
              <CardTitle>Access Admin Portal</CardTitle>
              <CardDescription>
                Login to access the comprehensive admin dashboard and manage your platform.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full bg-primary hover:bg-primary-dark"
                onClick={() => navigate('/admin/login')}
              >
                Go to Admin Portal
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-primary/20 bg-background/50 backdrop-blur">
        <div className="container mx-auto px-6 py-8 text-center">
          <p className="text-muted-foreground">
            © 2024 Bridge Platform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
