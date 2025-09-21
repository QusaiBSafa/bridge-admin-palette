import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Dummy data for referrals
const dummyReferralData = [
  {
    userId: "USER001",
    name: "John Smith",
    referralCount: 25,
    totalCommission: 1250.00
  },
  {
    userId: "USER002", 
    name: "Sarah Johnson",
    referralCount: 18,
    totalCommission: 900.00
  },
  {
    userId: "USER003",
    name: "Mike Davis", 
    referralCount: 32,
    totalCommission: 1600.00
  },
  {
    userId: "USER004",
    name: "Emily Chen",
    referralCount: 12,
    totalCommission: 600.00
  },
  {
    userId: "USER005",
    name: "David Wilson",
    referralCount: 41,
    totalCommission: 2050.00
  },
  {
    userId: "USER006",
    name: "Lisa Brown",
    referralCount: 7,
    totalCommission: 350.00
  },
  {
    userId: "USER007",
    name: "Robert Taylor",
    referralCount: 23,
    totalCommission: 1150.00
  },
  {
    userId: "USER008",
    name: "Jessica Garcia",
    referralCount: 15,
    totalCommission: 750.00
  }
];

export default function Referrals() {
  const navigate = useNavigate();
  
  const totalReferrers = dummyReferralData.length;
  const totalReferrals = dummyReferralData.reduce((sum, user) => sum + user.referralCount, 0);
  const totalCommissions = dummyReferralData.reduce((sum, user) => sum + user.totalCommission, 0);

  const handleViewReferrals = (userId: string) => {
    navigate(`/admin/referrals/${userId}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Referral Cycle</h1>
        <p className="text-muted-foreground">
          Track user referrals and manage the referral program
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Referrers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReferrers}</div>
            <p className="text-xs text-muted-foreground">Active referrers</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReferrals}</div>
            <p className="text-xs text-muted-foreground">Users referred</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commissions</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalCommissions.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Commission earned</p>
          </CardContent>
        </Card>
      </div>

      {/* Referrals Table */}
      <Card>
        <CardHeader>
          <CardTitle>Referral Overview</CardTitle>
          <CardDescription>
            Users with their referral counts and commission earnings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Referrals Count</TableHead>
                <TableHead>Commission Earned</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dummyReferralData.map((user) => (
                <TableRow key={user.userId}>
                  <TableCell className="font-medium">{user.userId}</TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {user.referralCount} users
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    ${user.totalCommission.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewReferrals(user.userId)}
                    >
                      View Details
                    </Button>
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