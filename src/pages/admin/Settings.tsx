import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Settings as SettingsIcon, Plus, Edit, Trash2, Loader2 } from "lucide-react";
import { settingsApi, Setting } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const Settings = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedSetting, setSelectedSetting] = useState<Setting | null>(null);
  const [settings, setSettings] = useState<Setting[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Fetch settings
  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const response = await settingsApi.getAll();
      console.log("Settings API response:", response);
      
      if (response && response.data && Array.isArray(response.data.items)) {
        setSettings(response.data.items);
      } else {
        console.error("Unexpected settings API response structure:", response);
        setSettings([]);
      }
    } catch (error: any) {
      console.error("Failed to fetch settings:", error);
      setSettings([]);
      toast({
        title: "Error",
        description: "Failed to fetch settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleCreateSetting = async (settingData: Partial<Setting>) => {
    try {
      await settingsApi.create(settingData);
      toast({
        title: "Success",
        description: "Setting created successfully",
      });
      setIsCreateModalOpen(false);
      fetchSettings();
    } catch (error: any) {
      toast({
        title: "Error", 
        description: error.message || "Failed to create setting",
        variant: "destructive",
      });
    }
  };

  const handleUpdateSetting = async (settingData: Partial<Setting>) => {
    if (!selectedSetting) return;
    
    try {
      await settingsApi.update(selectedSetting.key, settingData);
      toast({
        title: "Success",
        description: "Setting updated successfully",
      });
      setIsEditModalOpen(false);
      setSelectedSetting(null);
      fetchSettings();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update setting",
        variant: "destructive",
      });
    }
  };

  const handleOpenEditModal = (setting: Setting) => {
    setSelectedSetting(setting);
    setIsEditModalOpen(true);
  };

  const handleDeleteSetting = async (key: string) => {
    try {
      await settingsApi.delete(key);
      toast({
        title: "Success",
        description: "Setting deleted successfully",
      });
      fetchSettings();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete setting",
        variant: "destructive",
      });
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
              <form id="create-setting-form">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="settingKey">Key</Label>
                    <Input id="settingKey" name="key" placeholder="setting_key" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="settingValue">Value</Label>
                    <Input id="settingValue" name="value" placeholder="Setting value" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="settingDescription">Description (Optional)</Label>
                    <Textarea 
                      id="settingDescription" 
                      name="description"
                      placeholder="Describe what this setting does..."
                    />
                  </div>
                </div>
              </form>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button 
                className="bg-primary hover:bg-primary-dark"
                onClick={() => {
                  const formData = new FormData(document.getElementById('create-setting-form') as HTMLFormElement);
                  const settingData = {
                    key: formData.get('key') as string,
                    value: formData.get('value') as string,
                    description: formData.get('description') as string || undefined,
                  };
                  handleCreateSetting(settingData);
                }}
              >
                Create Setting
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Settings Table */}
      <Card className="border-primary/10">
        <CardHeader>
          <CardTitle>All Settings</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Loading settings...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Key</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {settings && settings.length > 0 ? settings.map((setting) => (
                    <TableRow key={setting.id}>
                      <TableCell className="font-medium font-mono text-sm">
                        {setting.key}
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="truncate" title={setting.value}>
                          {setting.value}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-md">
                        <div className="truncate" title={setting.description || ""}>
                          {setting.description || "—"}
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(setting.updatedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleOpenEditModal(setting)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-destructive"
                            onClick={() => handleDeleteSetting(setting.key)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        {isLoading ? "Loading..." : "No settings found"}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Setting Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Setting</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <form id="edit-setting-form">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="editSettingKey">Key</Label>
                  <Input 
                    id="editSettingKey" 
                    name="key" 
                    defaultValue={selectedSetting?.key || ""} 
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">Key cannot be changed</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editSettingValue">Value</Label>
                  <Input 
                    id="editSettingValue" 
                    name="value" 
                    defaultValue={selectedSetting?.value || ""} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editSettingDescription">Description (Optional)</Label>
                  <Textarea 
                    id="editSettingDescription" 
                    name="description"
                    defaultValue={selectedSetting?.description || ""}
                    placeholder="Describe what this setting does..."
                  />
                </div>
              </div>
            </form>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              className="bg-primary hover:bg-primary-dark"
              onClick={() => {
                const formData = new FormData(document.getElementById('edit-setting-form') as HTMLFormElement);
                const settingData = {
                  value: formData.get('value') as string,
                  description: formData.get('description') as string || undefined,
                };
                handleUpdateSetting(settingData);
              }}
            >
              Update Setting
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Settings;