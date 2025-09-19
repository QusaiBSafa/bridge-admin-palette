import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings as SettingsIcon, Plus, Edit, Trash2, Save } from "lucide-react";

const Settings = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Mock settings data
  const settings = [
    {
      id: 1,
      key: "max_upload_size",
      value: "10485760",
      description: "Maximum file upload size in bytes",
      type: "number",
      category: "Files"
    },
    {
      id: 2,
      key: "allow_user_registration",
      value: "true",
      description: "Allow new users to register",
      type: "boolean",
      category: "Authentication"
    },
    {
      id: 3,
      key: "site_name",
      value: "Bridge Platform",
      description: "Name of the platform displayed in headers",
      type: "string",
      category: "General"
    },
    {
      id: 4,
      key: "maintenance_mode",
      value: "false",
      description: "Enable maintenance mode",
      type: "boolean",
      category: "System"
    },
    {
      id: 5,
      key: "session_timeout",
      value: "3600",
      description: "User session timeout in seconds",
      type: "number",
      category: "Authentication"
    },
    {
      id: 6,
      key: "welcome_message",
      value: "Welcome to Bridge Platform! We're excited to have you here.",
      description: "Welcome message shown to new users",
      type: "text",
      category: "General"
    }
  ];

  const categories = [...new Set(settings.map(s => s.category))];

  const getSettingsByCategory = (category: string) => {
    return settings.filter(s => s.category === category);
  };

  const renderSettingValue = (setting: any) => {
    switch (setting.type) {
      case "boolean":
        return (
          <div className="flex items-center space-x-2">
            <Switch checked={setting.value === "true"} />
            <span className="text-sm">{setting.value === "true" ? "Enabled" : "Disabled"}</span>
          </div>
        );
      case "number":
        return (
          <Input 
            type="number" 
            defaultValue={setting.value} 
            className="w-32"
          />
        );
      case "text":
        return (
          <Textarea 
            defaultValue={setting.value}
            className="min-h-[60px]"
          />
        );
      default:
        return (
          <Input 
            defaultValue={setting.value}
            className="w-64"
          />
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <SettingsIcon className="h-8 w-8 text-primary" />
            System Settings
          </h1>
          <p className="text-muted-foreground">Configure platform settings and preferences</p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary-dark">
              <Plus className="h-4 w-4 mr-2" />
              Add Setting
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Setting</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="settingKey">Key</Label>
                <Input id="settingKey" placeholder="setting_key" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="settingValue">Value</Label>
                <Input id="settingValue" placeholder="Setting value" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="settingType">Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="string">String</SelectItem>
                    <SelectItem value="number">Number</SelectItem>
                    <SelectItem value="boolean">Boolean</SelectItem>
                    <SelectItem value="text">Text</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="settingCategory">Category</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General">General</SelectItem>
                    <SelectItem value="Authentication">Authentication</SelectItem>
                    <SelectItem value="Files">Files</SelectItem>
                    <SelectItem value="System">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="settingDescription">Description</Label>
                <Textarea 
                  id="settingDescription" 
                  placeholder="Describe what this setting does..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button className="bg-primary hover:bg-primary-dark">
                Create Setting
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Settings by Category */}
      {categories.map((category) => (
        <Card key={category} className="border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{category} Settings</span>
              <Button size="sm" variant="outline">
                <Save className="h-4 w-4 mr-2" />
                Save {category}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {getSettingsByCategory(category).map((setting) => (
                <div key={setting.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Label className="font-medium">{setting.key}</Label>
                        <span className="text-xs bg-muted px-2 py-1 rounded">
                          {setting.type}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {setting.description}
                      </p>
                      {renderSettingValue(setting)}
                    </div>
                    <div className="flex gap-1 ml-4">
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Quick Actions */}
      <Card className="border-primary/10">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button variant="outline">
              Backup Settings
            </Button>
            <Button variant="outline">
              Restore Settings
            </Button>
            <Button variant="outline">
              Export Configuration
            </Button>
            <Button variant="outline" className="text-destructive">
              Reset to Defaults
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;