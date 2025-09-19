import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Search, X, AlertTriangle, Monitor, Smartphone, Tablet, Loader2 } from "lucide-react";
import { sessionsApi, Session as SessionType } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const Sessions = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sessions, setSessions] = useState<SessionType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Fetch sessions
  const fetchSessions = async () => {
    setIsLoading(true);
    try {
      const params = {
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter !== "all" && { status: statusFilter })
      };
      
      console.log("Fetching sessions with params:", params);
      const response = await sessionsApi.getAll(params);
      console.log("Sessions API response:", response);
      
      // Handle the correct API response structure
      if (response && response.data && Array.isArray(response.data.items)) {
        setSessions(response.data.items);
      } else {
        console.error("Unexpected sessions API response structure:", response);
        setSessions([]); // Fallback to empty array
      }
    } catch (error: any) {
      console.error("Failed to fetch sessions:", error);
      setSessions([]); // Ensure sessions is never undefined
      toast({
        title: "Error",
        description: "Failed to fetch sessions",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [searchTerm, statusFilter]);

  const filteredSessions = sessions.filter(session => {
    const userName = session.user ? `${session.user.firstName} ${session.user.lastName}` : '';
    const userEmail = session.user?.email || '';
    
    const matchesSearch = 
      userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.user_agent?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.ip_address?.includes(searchTerm);
    const matchesStatus = statusFilter === "all" || session.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleRevokeSession = async (sessionId: number) => {
    try {
      await sessionsApi.revoke(sessionId);
      toast({
        title: "Success",
        description: "Session revoked successfully",
      });
      fetchSessions(); // Refresh the list
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to revoke session",
        variant: "destructive",
      });
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "expired": return "bg-yellow-100 text-yellow-800";
      case "revoked": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getDeviceIcon = (userAgent?: string) => {
    if (!userAgent) return <Monitor className="h-4 w-4" />;
    
    const agent = userAgent.toLowerCase();
    if (agent.includes('mobile') || agent.includes('iphone') || agent.includes('android')) {
      return <Smartphone className="h-4 w-4" />;
    }
    if (agent.includes('tablet') || agent.includes('ipad')) {
      return <Tablet className="h-4 w-4" />;
    }
    return <Monitor className="h-4 w-4" />;
  };

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleString();
  };

  const getDeviceInfo = (userAgent?: string) => {
    if (!userAgent) return "Unknown device";
    return userAgent;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            Session Management
          </h1>
          <p className="text-muted-foreground">Monitor and manage active user sessions</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="px-3 py-1">
            {sessions?.filter(s => s.status === "active").length || 0} Active Sessions
          </Badge>
        </div>
      </div>

      {/* Session Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { 
            title: "Active Sessions", 
            value: sessions?.filter(s => s.status === "active").length || 0,
            color: "text-green-600",
            bg: "bg-green-50"
          },
          { 
            title: "Expired Sessions", 
            value: sessions?.filter(s => s.status === "expired").length || 0,
            color: "text-yellow-600",
            bg: "bg-yellow-50"
          },
          { 
            title: "Revoked Sessions", 
            value: sessions?.filter(s => s.status === "revoked").length || 0,
            color: "text-red-600",
            bg: "bg-red-50"
          },
          { 
            title: "Total Sessions", 
            value: sessions?.length || 0,
            color: "text-blue-600",
            bg: "bg-blue-50"
          }
        ].map((stat, index) => (
          <Card key={index} className={`${stat.bg} border-primary/10`}>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters and Search */}
      <Card className="border-primary/10">
        <CardHeader>
          <CardTitle className="text-lg">Filter Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by user, device, or IP address..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sessions</SelectItem>
                <SelectItem value="active">Active Only</SelectItem>
                <SelectItem value="expired">Expired Only</SelectItem>
                <SelectItem value="revoked">Revoked Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Sessions Table */}
      <Card className="border-primary/10">
        <CardHeader>
          <CardTitle>User Sessions ({sessions?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Loading sessions...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Device</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Login Time</TableHead>
                    <TableHead>Last Activity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions && sessions.length > 0 ? sessions.map((session) => (
                    <TableRow key={session.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {session.user ? `${session.user.firstName} ${session.user.lastName}` : 'Unknown User'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {session.user?.email || '—'}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getDeviceIcon(session.user_agent)}
                          <div>
                            <p className="text-sm">{getDeviceInfo(session.user_agent)}</p>
                            <p className="text-xs text-muted-foreground">{session.ip_address || '—'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{session.location || '—'}</TableCell>
                      <TableCell className="text-sm">
                        {formatDateTime(session.createdAt)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDateTime(session.updatedAt)}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadgeColor(session.status || "active")}>
                          {session.status || "active"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {(session.status === "active" || !session.status) && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="text-destructive">
                                <X className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                  <AlertTriangle className="h-5 w-5 text-destructive" />
                                  Revoke Session
                                </DialogTitle>
                                <DialogDescription>
                                  Are you sure you want to revoke this session? The user will be logged out immediately and will need to sign in again.
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-2">
                                <p><strong>User:</strong> {session.user ? `${session.user.firstName} ${session.user.lastName}` : 'Unknown User'}</p>
                                <p><strong>Device:</strong> {getDeviceInfo(session.user_agent)}</p>
                                <p><strong>IP Address:</strong> {session.ip_address || '—'}</p>
                              </div>
                              <div className="flex justify-end gap-2 pt-4">
                                <Button variant="outline">Cancel</Button>
                                <Button 
                                  variant="destructive" 
                                  onClick={() => handleRevokeSession(session.id)}
                                >
                                  Revoke Session
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        {isLoading ? "Loading..." : "No sessions found"}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Sessions;