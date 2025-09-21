import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, User, Calendar, Hash } from "lucide-react";

// Dummy data for referred users
const getReferredUsers = (referrerId: string) => {
  const baseUsers = [
    { id: "REF001", name: "Alex Johnson", createdAt: "2024-01-15", status: "Active" },
    { id: "REF002", name: "Maria Garcia", createdAt: "2024-01-18", status: "Active" },
    { id: "REF003", name: "Tom Wilson", createdAt: "2024-01-22", status: "Pending" },
    { id: "REF004", name: "Emma Davis", createdAt: "2024-01-25", status: "Active" },
    { id: "REF005", name: "James Brown", createdAt: "2024-02-01", status: "Active" },
    { id: "REF006", name: "Sofia Rodriguez", createdAt: "2024-02-05", status: "Inactive" },
    { id: "REF007", name: "Daniel Lee", createdAt: "2024-02-10", status: "Active" },
    { id: "REF008", name: "Olivia Martinez", createdAt: "2024-02-15", status: "Active" },
    { id: "REF009", name: "Ryan Taylor", createdAt: "2024-02-18", status: "Pending" },
    { id: "REF010", name: "Isabella Clark", createdAt: "2024-02-22", status: "Active" }
  ];

  // Return different number of users based on referrer ID
  const userCounts = {
    "USER001": 8,
    "USER002": 6,
    "USER003": 10,
    "USER004": 4,
    "USER005": 10,
    "USER006": 3,
    "USER007": 7,
    "USER008": 5
  };

  const count = userCounts[referrerId as keyof typeof userCounts] || 5;
  return baseUsers.slice(0, count).map((user, index) => ({
    ...user,
    id: `${referrerId}_REF${(index + 1).toString().padStart(3, '0')}`
  }));
};

const getReferrerInfo = (referrerId: string) => {
  const referrers = {
    "USER001": { name: "John Smith", totalReferrals: 25 },
    "USER002": { name: "Sarah Johnson", totalReferrals: 18 },
    "USER003": { name: "Mike Davis", totalReferrals: 32 },
    "USER004": { name: "Emily Chen", totalReferrals: 12 },
    "USER005": { name: "David Wilson", totalReferrals: 41 },
    "USER006": { name: "Lisa Brown", totalReferrals: 7 },
    "USER007": { name: "Robert Taylor", totalReferrals: 23 },
    "USER008": { name: "Jessica Garcia", totalReferrals: 15 }
  };

  return referrers[referrerId as keyof typeof referrers] || { name: "Unknown User", totalReferrals: 0 };
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "Active":
      return "default";
    case "Pending":
      return "secondary";
    case "Inactive":
      return "destructive";
    default:
      return "outline";
  }
};

export default function ReferralDetails() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  
  if (!userId) {
    return <div>User ID not found</div>;
  }

  const referrerInfo = getReferrerInfo(userId);
  const referredUsers = getReferredUsers(userId);

  return (
    <div className="space-y-6">
      {/* Header with back button */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => navigate("/admin/referrals")}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Referrals
        </Button>
      </div>

      {/* Referrer Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Referrer Details
          </CardTitle>
          <CardDescription>
            Information about the user and their referral activity
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">User ID</p>
              <p className="text-lg font-semibold">{userId}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Name</p>
              <p className="text-lg font-semibold">{referrerInfo.name}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Total Referrals</p>
              <p className="text-lg font-semibold">{referrerInfo.totalReferrals}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Referred Users Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5" />
            Referred Users ({referredUsers.length})
          </CardTitle>
          <CardDescription>
            Users who were referred by {referrerInfo.name}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Date Created</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {referredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.id}</TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    {new Date(user.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(user.status)}>
                      {user.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}