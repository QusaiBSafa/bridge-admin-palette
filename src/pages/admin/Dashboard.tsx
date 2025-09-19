import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Newspaper, FileText, Activity, TrendingUp, Eye, Calendar, Shield } from "lucide-react";

const Dashboard = () => {
  const stats = [
    { title: "Total Users", value: "12,458", icon: Users, trend: "+12%", color: "text-blue-600" },
    { title: "Published News", value: "342", icon: Newspaper, trend: "+8%", color: "text-green-600" },
    { title: "Active Posts", value: "1,247", icon: FileText, trend: "+15%", color: "text-purple-600" },
    { title: "Active Sessions", value: "892", icon: Shield, trend: "-3%", color: "text-orange-600" },
  ];

  const recentActivity = [
    { action: "New user registered", user: "john.doe@email.com", time: "2 min ago", type: "user" },
    { action: "News article published", user: "admin", time: "5 min ago", type: "news" },
    { action: "Post updated", user: "editor", time: "10 min ago", type: "post" },
    { action: "User session revoked", user: "admin", time: "15 min ago", type: "session" },
  ];

  const topContent = [
    { title: "Bridge Platform Updates", views: "15.2k", type: "News", status: "Published" },
    { title: "Community Guidelines", views: "12.8k", type: "Post", status: "Published" },
    { title: "Monthly Newsletter", views: "9.4k", type: "News", status: "Draft" },
    { title: "Feature Announcement", views: "8.1k", type: "Post", status: "Published" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to Bridge Admin Portal</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Last 30 days
          </Button>
          <Button className="bg-primary hover:bg-primary-dark">
            <Activity className="h-4 w-4 mr-2" />
            View Analytics
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="border-primary/10 hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                <span className={stat.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}>
                  {stat.trend}
                </span>
                from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card className="border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">by {activity.user}</p>
                  </div>
                  <div className="text-right">
                    <Badge 
                      variant="secondary" 
                      className={`text-xs ${
                        activity.type === 'user' ? 'bg-blue-100 text-blue-800' :
                        activity.type === 'news' ? 'bg-green-100 text-green-800' :
                        activity.type === 'post' ? 'bg-purple-100 text-purple-800' :
                        'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {activity.type}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Content */}
        <Card className="border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              Top Performing Content
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topContent.map((content, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{content.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {content.type}
                      </Badge>
                      <Badge 
                        variant={content.status === 'Published' ? 'default' : 'secondary'} 
                        className="text-xs"
                      >
                        {content.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary">{content.views}</p>
                    <p className="text-xs text-muted-foreground">views</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;