import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { 
  User, 
  Mail, 
  Phone, 
  Globe, 
  Shield, 
  Calendar, 
  Edit, 
  Trash2, 
  ArrowLeft,
  CheckCircle,
  XCircle,
  Loader2
} from "lucide-react";
import { usersApi, User as UserType } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const MemberDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [member, setMember] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMember = async () => {
      if (!id) return;
      
      setIsLoading(true);
      try {
        const response = await usersApi.getById(parseInt(id));
        setMember(response.data.user);
      } catch (error: any) {
        console.error("Failed to fetch member:", error);
        toast({
          title: "Error",
          description: "Failed to fetch member details",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchMember();
  }, [id, toast]);

  const handleDelete = async () => {
    if (!member) return;
    
    try {
      await usersApi.delete(member.id);
      toast({
        title: "Success",
        description: "Member status updated to Deleted",
      });
      navigate("/admin/users");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete member",
        variant: "destructive",
      });
    }
  };

  const handleEdit = () => {
    navigate(`/admin/users/edit/${member?.id}`);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "Admin": return "bg-red-100 text-red-800";
      case "Moderator": return "bg-orange-100 text-orange-800";
      case "Publisher": return "bg-blue-100 text-blue-800";
      case "Analyst": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800";
      case "Pending": return "bg-yellow-100 text-yellow-800";
      case "Inactive": return "bg-gray-100 text-gray-800";
      case "Terminated": return "bg-red-100 text-red-800";
      case "Suspended": return "bg-orange-100 text-orange-800";
      case "Deleted": return "bg-red-200 text-red-900";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-muted-foreground">Loading member details...</span>
        </div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate("/admin/users")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Members
          </Button>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Member Not Found</h3>
            <p className="text-muted-foreground">The requested member could not be found.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Back Button and Action Buttons */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate("/admin/users")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Members
        </Button>
        <div className="flex gap-2">
          <Button onClick={handleEdit}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Member
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Member
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Member</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this member? This will change their status to "Deleted" and cannot be easily undone.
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

      {/* Member Details Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 p-3 rounded-full">
              <User className="h-8 w-8 text-primary" />
            </div>
            <div>
              <CardTitle className="text-2xl">
                {member.firstName} {member.lastName}
              </CardTitle>
              <p className="text-muted-foreground">Member Details</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <User className="h-5 w-5" />
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  Email
                </div>
                <p className="font-medium">{member.email}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  Mobile Number
                </div>
                <p className="font-medium">{member.mobileNumber || "—"}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Globe className="h-4 w-4" />
                  Country
                </div>
                <p className="font-medium">{member.country || "—"}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="h-4 w-4" />
                  Role
                </div>
                <Badge className={getRoleBadgeColor(member.role)}>
                  {member.role}
                </Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* Account Status */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Account Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Account Status</div>
                <Badge className={getStatusBadgeColor(member.status || (member.active ? "Active" : "Inactive"))}>
                  {member.status || (member.active ? "Active" : "Inactive")}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">KYC Verification</div>
                <div className="flex items-center gap-2">
                  {member.kycVerified ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <span className={member.kycVerified ? "text-green-600" : "text-red-600"}>
                    {member.kycVerified ? "Verified" : "Not Verified"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Referral Information */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Referral Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Referral Code</div>
                <code className="bg-muted px-3 py-2 rounded text-sm font-mono block w-fit">
                  {member.referralCode || "—"}
                </code>
              </div>
              {member.referrer && (
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Referred By</div>
                  <div className="flex items-center gap-2">
                    <div className="bg-primary/10 p-2 rounded-full">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {member.referrer.firstName} {member.referrer.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Member ID: {member.referrer.id}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              {!member.referrer && member.referredBy && (
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Referred By</div>
                  <p className="text-muted-foreground">User ID: {member.referredBy}</p>
                </div>
              )}
              {!member.referrer && !member.referredBy && (
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Referred By</div>
                  <p className="text-muted-foreground">Direct signup (no referrer)</p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Account Timeline */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Account Timeline
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Member Since</div>
                <p className="font-medium">
                  {new Date(member.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Last Updated</div>
                <p className="font-medium">
                  {new Date(member.updatedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MemberDetail;