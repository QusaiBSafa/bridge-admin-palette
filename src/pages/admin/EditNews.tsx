import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Newspaper, Loader2 } from "lucide-react";
import { newsApi, News as NewsType } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { ModernEditor } from "@/components/ui/modern-editor";

const EditNews = () => {
  const { newsId } = useParams<{ newsId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [content, setContent] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    status: "draft" as "draft" | "published" | "archived"
  });

  useEffect(() => {
    if (!newsId) {
      navigate("/admin/news");
      return;
    }
    fetchNews();
  }, [newsId]);

  const fetchNews = async () => {
    if (!newsId) return;
    
    setIsFetching(true);
    try {
      // First try to get all news and find the one we need
      const response = await newsApi.getAll({ page: 1, limit: 100 });
      const news = response.data.items.find(n => n.id === parseInt(newsId));
      
      if (!news) {
        throw new Error("News article not found");
      }
      
      setFormData({
        title: news.title || "",
        status: news.status || "draft"
      });
      setContent(news.content || "");
    } catch (error: any) {
      console.error("Failed to fetch news:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch news",
        variant: "destructive",
      });
      navigate("/admin/news");
    } finally {
      setIsFetching(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submission triggered:", { 
      timestamp: new Date().toISOString(),
      title: formData.title,
      contentLength: content.length 
    });
    
    if (!formData.title.trim()) {
      toast({
        title: "Error",
        description: "Title is required",
        variant: "destructive",
      });
      return;
    }

    if (!newsId) return;

    setIsLoading(true);
    try {
      const newsData: Partial<NewsType> = {
        title: formData.title,
        content: content,
        status: formData.status
      };
      
      await newsApi.update(parseInt(newsId), newsData);
      toast({
        title: "Success",
        description: "News article updated successfully",
      });
      navigate("/admin/news");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update news",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading news...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate("/admin/news")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to News
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Newspaper className="h-8 w-8 text-primary" />
              Edit News Article
            </h1>
            <p className="text-muted-foreground">Update article details</p>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <Card className="border-primary/10">
        <CardHeader>
          <CardTitle>Article Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Enter news title..."
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content</Label>
              <ModernEditor
                content={content}
                onChange={setContent}
                placeholder="Write your news content..."
                className="min-h-[400px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleInputChange("status", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/admin/news")}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary hover:bg-primary-dark"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Article"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditNews;