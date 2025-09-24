import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Users,
  Newspaper,
  FileText,
  Settings,
  Shield,
  Calendar,
  Star,
  User,
  LogOut,
} from "lucide-react";

const sidebarItems = [
  { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Members", url: "/admin/users", icon: Users },
  { title: "News", url: "/admin/news", icon: Newspaper },
  { title: "Posts", url: "/admin/posts", icon: FileText },
  { title: "Sessions", url: "/admin/sessions", icon: Shield },
  { title: "Settings", url: "/admin/settings", icon: Settings },
  { title: "Events", url: "/admin/events", icon: Calendar },
  { title: "Referrals", url: "/admin/referrals", icon: Users },
];

const profileItems = [
  { title: "Profile", url: "/admin/profile", icon: User },
  { title: "Logout", url: "/", icon: LogOut, isLogout: true },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const { logout } = useAuth();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === "collapsed";

  const isActive = (path: string) => currentPath === path;
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/50";

  const handleItemClick = (item: any) => {
    if (item.isLogout) {
      logout();
    }
  };

  return (
    <Sidebar className={collapsed ? "w-14" : "w-64"} collapsible="icon">
      <SidebarContent className="bg-sidebar text-sidebar-foreground">
        {/* Logo Section */}
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="bg-sidebar-primary rounded-lg p-2">
              <Star className="h-5 w-5 text-sidebar-primary-foreground" />
            </div>
            {!collapsed && (
              <div>
                <h1 className="text-lg font-bold">Victory ASH</h1>
                <p className="text-xs text-sidebar-foreground/70">Admin Portal</p>
              </div>
            )}
          </div>
        </div>

        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/70">
            {!collapsed && "Main Navigation"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sidebarItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} className={getNavCls}>
                      <item.icon className="h-4 w-4 flex-shrink-0" />
                      {!collapsed && <span className="ml-2">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Profile Section */}
        <div className="mt-auto border-t border-sidebar-border">
          <SidebarGroup>
            <SidebarGroupLabel className="text-sidebar-foreground/70">
              {!collapsed && "Account"}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {profileItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild={!item.isLogout}>
                      {item.isLogout ? (
                        <div 
                          className={`flex items-center px-3 py-2 cursor-pointer ${getNavCls({ isActive: false })}`}
                          onClick={() => handleItemClick(item)}
                        >
                          <item.icon className="h-4 w-4 flex-shrink-0" />
                          {!collapsed && <span className="ml-2">{item.title}</span>}
                        </div>
                      ) : (
                        <NavLink to={item.url} className={getNavCls}>
                          <item.icon className="h-4 w-4 flex-shrink-0" />
                          {!collapsed && <span className="ml-2">{item.title}</span>}
                        </NavLink>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}