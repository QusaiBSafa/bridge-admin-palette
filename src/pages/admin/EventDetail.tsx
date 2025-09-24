import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { format } from "date-fns";
import { 
  Calendar, 
  Users, 
  Edit, 
  Trash2, 
  ExternalLink, 
  Clock, 
  Tag, 
  Eye, 
  UserPlus, 
  UserMinus,
  Loader2
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import { eventsApi, Event, EventRegistration } from "@/lib/api";

const EventDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(true);
  const [event, setEvent] = useState<Event | null>(null);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [isLoadingRegistrations, setIsLoadingRegistrations] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) {
        navigate("/admin/events");
        return;
      }

      try {
        setIsLoading(true);
        const response = await eventsApi.getById(parseInt(id));
        setEvent(response.data.event);
      } catch (error) {
        console.error("Error fetching event:", error);
        toast.error("Failed to load event");
        navigate("/admin/events");
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvent();
  }, [id, navigate]);

  const fetchRegistrations = async () => {
    if (!id) return;

    try {
      setIsLoadingRegistrations(true);
      const response = await eventsApi.getRegistrations(parseInt(id));
      setRegistrations(response.data.registrations);
    } catch (error) {
      console.error("Error fetching registrations:", error);
      toast.error("Failed to load registrations");
    } finally {
      setIsLoadingRegistrations(false);
    }
  };

  useEffect(() => {
    if (event) {
      fetchRegistrations();
    }
  }, [event, id]);

  const handleDelete = async () => {
    if (!event) return;

    try {
      await eventsApi.delete(event.id);
      toast.success("Event deleted successfully");
      navigate("/admin/events");
    } catch (error) {
      console.error("Error deleting event:", error);
      toast.error("Failed to delete event");
    }
  };

  const handleUnregisterUser = async (registrationId: number, userId: number) => {
    if (!event) return;

    try {
      await eventsApi.unregisterUser(event.id, userId);
      toast.success("User unregistered successfully");
      fetchRegistrations();
      // Update event registered count
      setEvent({ ...event, registeredCount: (event.registeredCount || 0) - 1 });
    } catch (error) {
      console.error("Error unregistering user:", error);
      toast.error("Failed to unregister user");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Event not found</p>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "published":
        return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Published</Badge>;
      case "draft":
        return <Badge variant="outline">Draft</Badge>;
      case "archived":
        return <Badge variant="secondary">Archived</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Eye className="h-8 w-8 text-primary" />
            Event Details
          </h1>
          <p className="text-muted-foreground">View and manage event information</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate("/admin/events")}>
            Back to Events
          </Button>
          <Button onClick={() => navigate(`/admin/events/edit/${event.id}`)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Event</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this event? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <Tabs defaultValue="details" className="space-y-6">
        <TabsList>
          <TabsTrigger value="details">Event Details</TabsTrigger>
          <TabsTrigger value="registrations">
            Registrations ({event.registeredCount || registrations?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <CardTitle className="text-2xl">{event.title}</CardTitle>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(event.status)}
                        <Badge variant="outline">{event.category}</Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Summary</h3>
                    <p className="text-muted-foreground">{event.summary}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Content</h3>
                    <div 
                      className="prose prose-sm max-w-none text-foreground"
                      dangerouslySetInnerHTML={{ __html: event.content }}
                    />
                  </div>

                  {event.coverImages && Array.isArray(event.coverImages) && event.coverImages.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2">Cover Images</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {event.coverImages.map((imageUrl, index) => (
                          <div key={index} className="relative aspect-video rounded-lg overflow-hidden border bg-muted">
                            <img
                              src={imageUrl}
                              alt={`Cover image ${index + 1} for ${event.title}`}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300 cursor-pointer"
                              onClick={() => window.open(imageUrl, '_blank')}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Event Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Date:</span>
                    <span>{format(new Date(event.eventDate), "PPP p")}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Registered:</span>
                    <span>{event.registeredCount || registrations?.length || 0} members</span>
                  </div>

                  {event.meetingLink && (
                    <div className="flex items-start gap-2 text-sm">
                      <ExternalLink className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <span className="font-medium block">Meeting Link:</span>
                        <a 
                          href={event.meetingLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:underline break-all"
                        >
                          {event.meetingLink}
                        </a>
                      </div>
                    </div>
                  )}

                  {event.tags && Array.isArray(event.tags) && event.tags.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 text-sm mb-2">
                        <Tag className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">Tags:</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {event.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Event Meta</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Created:</span>
                    <span className="ml-2 text-muted-foreground">
                      {format(new Date(event.createdAt), "PPP")}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Updated:</span>
                    <span className="ml-2 text-muted-foreground">
                      {format(new Date(event.updatedAt), "PPP")}
                    </span>
                  </div>
                  {event.publishedAt && (
                    <div>
                      <span className="font-medium">Published:</span>
                      <span className="ml-2 text-muted-foreground">
                        {format(new Date(event.publishedAt), "PPP")}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="registrations">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Event Registrations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingRegistrations ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : registrations && registrations.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Registered At</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {registrations.map((registration) => (
                      <TableRow key={registration.id}>
                        <TableCell className="font-medium">
                          {registration.user.firstName} {registration.user.lastName}
                        </TableCell>
                        <TableCell>{registration.user.email}</TableCell>
                        <TableCell>{registration.user.mobileNumber || "N/A"}</TableCell>
                        <TableCell>{format(new Date(registration.registrationDate), "PPP p")}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={registration.status === "registered" ? "default" : "secondary"}
                          >
                            {registration.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {registration.status === "registered" && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="outline">
                                  <UserMinus className="h-4 w-4 mr-1" />
                                  Unregister
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Unregister User</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to unregister {registration.user.firstName} {registration.user.lastName} from this event?
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction 
                                    onClick={() => handleUnregisterUser(registration.id, registration.userId)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Unregister
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Registrations Yet</h3>
                  <p className="text-muted-foreground">
                    No members have registered for this event yet.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EventDetail;