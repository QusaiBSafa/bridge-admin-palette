import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, FileText, Loader2 } from "lucide-react";
import { postsApi, Post as PostType } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { ModernEditor } from "@/components/ui/modern-editor";
import { CoverImagesUpload } from "@/components/ui/cover-images-upload";

const EditPost = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [content, setContent] = useState("");
  const [coverImages, setCoverImages] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    status: "draft" as "draft" | "published" | "archived"
  });

  useEffect(() => {
    if (!postId) {
      navigate("/admin/posts");
      return;
    }
    fetchPost();
  }, [postId]);

  const fetchPost = async () => {
    if (!postId) return;
    
    setIsFetching(true);
    try {
      // First try to get all posts and find the one we need
      const response = await postsApi.getAll({ page: 1, limit: 100 });
      const post = response.data.items.find(p => p.id === parseInt(postId));
      
      if (!post) {
        throw new Error("Post not found");
      }
      
      setFormData({
        title: post.title || "",
        status: post.status || "draft"
      });
      setContent(post.content || "");
      setCoverImages(post.coverImages || []);
    } catch (error: any) {
      console.error("Failed to fetch post:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch post",
        variant: "destructive",
      });
      navigate("/admin/posts");
    } finally {
      setIsFetching(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast({
        title: "Error",
        description: "Title is required",
        variant: "destructive",
      });
      return;
    }

    if (!postId) return;

    setIsLoading(true);
    try {
      const postData: Partial<PostType> = {
        title: formData.title,
        content: content,
        coverImages: coverImages.length > 0 ? coverImages : undefined,
        status: formData.status
      };
      
      await postsApi.update(parseInt(postId), postData);
      toast({
        title: "Success",
        description: "Post updated successfully",
      });
      navigate("/admin/posts");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update post",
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
        <span className="ml-2 text-muted-foreground">Loading post...</span>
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
            onClick={() => navigate("/admin/posts")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Posts
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <FileText className="h-8 w-8 text-primary" />
              Edit Post
            </h1>
            <p className="text-muted-foreground">Update post details</p>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <Card className="border-primary/10">
        <CardHeader>
          <CardTitle>Post Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Enter post title..."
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
                placeholder="Write your post content..."
                className="min-h-[400px]"
              />
            </div>

            <CoverImagesUpload
              images={coverImages}
              onChange={setCoverImages}
              disabled={isLoading}
              maxImages={5}
            />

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
                onClick={() => navigate("/admin/posts")}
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
                  "Update Post"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditPost;