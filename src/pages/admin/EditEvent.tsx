import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, Edit, Tag, Globe, Loader2, Clock } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ModernEditor } from "@/components/ui/modern-editor";
import { CoverImagesUpload } from "@/components/ui/cover-images-upload";
import { eventsApi, Event } from "@/lib/api";
import { cn } from "@/lib/utils";

const eventSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title must be less than 200 characters"),
  summary: z.string().min(1, "Summary is required").max(500, "Summary must be less than 500 characters"),
  content: z.string().min(1, "Content is required"),
  category: z.string().min(1, "Category is required"),
  tags: z.string().min(1, "At least one tag is required"),
  eventDate: z.date({ required_error: "Event date is required" }),
  meetingLink: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  status: z.enum(["draft", "published", "archived"]),
  coverImages: z.array(z.string()).optional(),
});

type EventFormData = z.infer<typeof eventSchema>;

const EditEvent = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingEvent, setIsLoadingEvent] = useState(true);
  const [event, setEvent] = useState<Event | null>(null);
  const [coverImages, setCoverImages] = useState<string[]>([]);

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      summary: "",
      content: "",
      category: "",
      tags: "",
      meetingLink: "",
      status: "draft",
      coverImages: [],
    },
  });

  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) {
        navigate("/admin/events");
        return;
      }

      try {
        setIsLoadingEvent(true);
        const response = await eventsApi.getById(parseInt(id));
        const eventData = response.data.event;
        setEvent(eventData);
        setCoverImages(eventData.coverImages || []);
        
        form.reset({
          title: eventData.title,
          summary: eventData.summary || "",
          content: eventData.content,
          category: eventData.category,
          tags: eventData.tags.join(", "),
          eventDate: new Date(eventData.eventDate),
          meetingLink: eventData.meetingLink || "",
          status: eventData.status,
          coverImages: eventData.coverImages || [],
        });
      } catch (error) {
        console.error("Error fetching event:", error);
        toast.error("Failed to load event");
        navigate("/admin/events");
      } finally {
        setIsLoadingEvent(false);
      }
    };

    fetchEvent();
  }, [id, navigate, form]);

  const onSubmit = async (data: EventFormData) => {
    if (!event) return;

    setIsLoading(true);
    try {
      const eventData = {
        title: data.title,
        content: data.content,
        summary: data.summary,
        category: data.category as 'Workshop' | 'Conference' | 'Webinar' | 'Training' | 'Meetup' | 'Seminar' | 'Other',
        tags: data.tags.split(",").map(tag => tag.trim()).filter(Boolean),
        eventDate: data.eventDate.toISOString(),
        meetingLink: data.meetingLink || undefined,
        status: data.status as 'draft' | 'published' | 'archived',
        coverImages: coverImages.length > 0 ? coverImages : undefined,
      };

      await eventsApi.update(event.id, eventData);
      toast.success("Event updated successfully");
      navigate("/admin/events");
    } catch (error) {
      console.error("Error updating event:", error);
      toast.error(error instanceof Error ? error.message : "Failed to update event");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingEvent) {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Edit className="h-8 w-8 text-primary" />
            Edit Event
          </h1>
          <p className="text-muted-foreground">Edit event: {event.title}</p>
        </div>
        <Button variant="outline" onClick={() => navigate("/admin/events")}>
          Back to Events
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Event Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter event title..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="summary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event Summary</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Brief summary of the event..."
                            className="min-h-[100px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event Content</FormLabel>
                        <FormControl>
                          <ModernEditor
                            content={field.value}
                            onChange={field.onChange}
                            placeholder="Write your event content here..."
                          />
                        </FormControl>
                        <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <FormLabel>Cover Images</FormLabel>
                <CoverImagesUpload
                  images={coverImages}
                  onChange={setCoverImages}
                  disabled={isLoading}
                  maxImages={5}
                />
              </div>
            </CardContent>
          </Card>
        </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Event Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="eventDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Event Date & Time</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP p")
                                ) : (
                                  <span>Pick event date & time</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <div className="space-y-3">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={(date) => {
                                  if (date) {
                                    const currentDate = field.value || new Date();
                                    const newDate = new Date(date);
                                    newDate.setHours(currentDate.getHours());
                                    newDate.setMinutes(currentDate.getMinutes());
                                    field.onChange(newDate);
                                  } else {
                                    field.onChange(date);
                                  }
                                }}
                                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                                initialFocus
                                className="p-3 pointer-events-auto"
                              />
                              <div className="border-t px-3 pb-3">
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-sm font-medium">Time</span>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                  <select
                                    value={field.value ? field.value.getHours() : 9}
                                    onChange={(e) => {
                                      const currentDate = field.value || new Date();
                                      const newDate = new Date(currentDate);
                                      newDate.setHours(parseInt(e.target.value));
                                      field.onChange(newDate);
                                    }}
                                    className="flex h-8 w-16 rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                  >
                                    {Array.from({ length: 24 }, (_, i) => (
                                      <option key={i} value={i}>
                                        {i.toString().padStart(2, '0')}
                                      </option>
                                    ))}
                                  </select>
                                  <span className="text-sm text-muted-foreground">:</span>
                                  <select
                                    value={field.value ? field.value.getMinutes() : 0}
                                    onChange={(e) => {
                                      const currentDate = field.value || new Date();
                                      const newDate = new Date(currentDate);
                                      newDate.setMinutes(parseInt(e.target.value));
                                      field.onChange(newDate);
                                    }}
                                    className="flex h-8 w-16 rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                  >
                                    {Array.from({ length: 60 }, (_, i) => (
                                      <option key={i} value={i}>
                                        {i.toString().padStart(2, '0')}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="meetingLink"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Meeting Link (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="https://zoom.us/j/..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="webinar">Webinar</SelectItem>
                            <SelectItem value="workshop">Workshop</SelectItem>
                            <SelectItem value="conference">Conference</SelectItem>
                            <SelectItem value="meetup">Meetup</SelectItem>
                            <SelectItem value="training">Training</SelectItem>
                            <SelectItem value="networking">Networking</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Tag className="h-4 w-4" />
                          Tags
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="tag1, tag2, tag3..."
                            {...field} 
                          />
                        </FormControl>
                        <p className="text-xs text-muted-foreground">
                          Separate tags with commas
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="published">Published</SelectItem>
                            <SelectItem value="archived">Archived</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <div className="flex gap-2">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? "Updating..." : "Update Event"}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default EditEvent;