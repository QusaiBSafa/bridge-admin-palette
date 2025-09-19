import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Search, X, AlertTriangle, Monitor, Smartphone, Tablet } from "lucide-react";

const Sessions = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Mock session data
  const sessions = [
    {
      id: "sess_1",
      userId: 1,
      userName: "John Doe",
      userEmail: "john.doe@example.com",
      deviceType: "desktop",
      deviceInfo: "Chrome 120.0 on Windows 11",
      ipAddress: "192.168.1.100",
      location: "New York, USA",
      loginTime: "2024-01-15T09:30:00Z",
      lastActivity: "2024-01-15T14:20:00Z",
      status: "active"
    },
    {
      id: "sess_2",
      userId: 2,
      userName: "Jane Smith",
      userEmail: "jane.smith@example.com",
      deviceType: "mobile",
      deviceInfo: "Safari 17.2 on iPhone 15",
      ipAddress: "10.0.0.45",
      location: "Toronto, Canada",
      loginTime: "2024-01-15T08:15:00Z",
      lastActivity: "2024-01-15T14:15:00Z",
      status: "active"
    },
    {
      id: "sess_3",
      userId: 1,
      userName: "John Doe",
      userEmail: "john.doe@example.com",
      deviceType: "tablet",
      deviceInfo: "Edge 120.0 on iPad Pro",
      ipAddress: "192.168.1.101",
      location: "New York, USA",
      loginTime: "2024-01-14T16:45:00Z",
      lastActivity: "2024-01-14T18:30:00Z",
      status: "expired"
    },
    {
      id: "sess_4",
      userId: 3,
      userName: "Bob Johnson",
      userEmail: "bob.johnson@example.com",
      deviceType: "desktop",
      deviceInfo: "Firefox 121.0 on Ubuntu 22.04",
      ipAddress: "203.0.113.15",
      location: "London, UK",
      loginTime: "2024-01-15T12:00:00Z",
      lastActivity: "2024-01-15T14:10:00Z",
      status: "revoked"
    }
  ];

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = 
      session.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.deviceInfo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.ipAddress.includes(searchTerm);
    const matchesStatus = statusFilter === "all" || session.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "expired": return "bg-yellow-100 text-yellow-800";
      case "revoked": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case "mobile": return <Smartphone className="h-4 w-4" />;
      case "tablet": return <Tablet className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const handleRevokeSession = (sessionId: string) => {
    console.log("Revoking session:", sessionId);
    // API call to revoke session would go here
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
            {sessions.filter(s => s.status === "active").length} Active Sessions
          </Badge>
        </div>
      </div>

      {/* Session Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { 
            title: "Active Sessions", 
            value: sessions.filter(s => s.status === "active").length,
            color: "text-green-600",
            bg: "bg-green-50"
          },
          { 
            title: "Expired Sessions", 
            value: sessions.filter(s => s.status === "expired").length,
            color: "text-yellow-600",
            bg: "bg-yellow-50"
          },
          { 
            title: "Revoked Sessions", 
            value: sessions.filter(s => s.status === "revoked").length,
            color: "text-red-600",
            bg: "bg-red-50"
          },
          { 
            title: "Total Sessions", 
            value: sessions.length,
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
          <CardTitle>User Sessions ({filteredSessions.length})</CardTitle>
        </CardHeader>
        <CardContent>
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
                {filteredSessions.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{session.userName}</p>
                        <p className="text-xs text-muted-foreground">{session.userEmail}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getDeviceIcon(session.deviceType)}
                        <div>
                          <p className="text-sm">{session.deviceInfo}</p>
                          <p className="text-xs text-muted-foreground">{session.ipAddress}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{session.location}</TableCell>
                    <TableCell className="text-sm">
                      {formatDateTime(session.loginTime)}
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDateTime(session.lastActivity)}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeColor(session.status)}>
                        {session.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {session.status === "active" && (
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
                              <p><strong>User:</strong> {session.userName}</p>
                              <p><strong>Device:</strong> {session.deviceInfo}</p>
                              <p><strong>Location:</strong> {session.location}</p>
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
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Sessions;