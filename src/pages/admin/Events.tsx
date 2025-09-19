import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, Users, Star } from "lucide-react";

const Events = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Calendar className="h-8 w-8 text-primary" />
            Events Management
          </h1>
          <p className="text-muted-foreground">Manage platform events and activities</p>
        </div>
      </div>

      {/* Coming Soon Card */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="bg-primary/10 rounded-full p-6 mb-6">
            <Calendar className="h-12 w-12 text-primary" />
          </div>
          
          <h2 className="text-2xl font-bold text-foreground mb-3">
            Events Management Coming Soon
          </h2>
          
          <p className="text-muted-foreground text-center max-w-md mb-8">
            We're working on an exciting events management system that will allow you to create, 
            schedule, and manage platform events seamlessly.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-2xl">
            <div className="text-center">
              <div className="bg-primary/10 rounded-lg p-4 mb-3">
                <Calendar className="h-8 w-8 text-primary mx-auto" />
              </div>
              <h3 className="font-semibold mb-2">Event Scheduling</h3>
              <p className="text-sm text-muted-foreground">
                Create and schedule events with custom dates and times
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary/10 rounded-lg p-4 mb-3">
                <Users className="h-8 w-8 text-primary mx-auto" />
              </div>
              <h3 className="font-semibold mb-2">Attendee Management</h3>
              <p className="text-sm text-muted-foreground">
                Manage event registrations and attendee lists
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary/10 rounded-lg p-4 mb-3">
                <Star className="h-8 w-8 text-primary mx-auto" />
              </div>
              <h3 className="font-semibold mb-2">Event Analytics</h3>
              <p className="text-sm text-muted-foreground">
                Track event performance and engagement metrics
              </p>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground flex items-center gap-2 justify-center">
              <Clock className="h-4 w-4" />
              Expected release: Q2 2024
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Feature Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-primary/10">
          <CardHeader>
            <CardTitle>Upcoming Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-sm">Event creation and editing</span>
              </div>
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-sm">Registration management</span>
              </div>
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-sm">Email notifications</span>
              </div>
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-sm">Calendar integration</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/10">
          <CardHeader>
            <CardTitle>Stay Updated</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Want to be notified when Events Management is available? 
                We'll keep you updated on the development progress.
              </p>
              
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm font-medium mb-2">Follow our progress:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Check the dashboard for updates</li>
                  <li>• Join our community newsletter</li>
                  <li>• Follow our changelog</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Events;