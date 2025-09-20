import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { FileText, Plus, Search, Edit, Trash2, Eye, Send, Loader2 } from "lucide-react";
import { postsApi, Post as PostType } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

const Posts = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostType | null>(null);
  const [posts, setPosts] = useState<PostType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);
  const limit = 10;
  const [createContent, setCreateContent] = useState("");
  const [editContent, setEditContent] = useState("");
  const { toast } = useToast();

  // Fetch posts
  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const params = {
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter !== "all" && { status: statusFilter }),
        page: currentPage,
        limit: limit
      };
      
      console.log("Fetching posts with params:", params);
      const response = await postsApi.getAll(params);
      console.log("Posts API response:", response);
      
      // Handle the correct API response structure
      if (response && response.data && Array.isArray(response.data.items)) {
        setPosts(response.data.items);
        setTotalPosts(response.data.pagination.total);
        setTotalPages(response.data.pagination.totalPages);
      } else {
        console.error("Unexpected posts API response structure:", response);
        setPosts([]); // Fallback to empty array
        setTotalPosts(0);
        setTotalPages(1);
      }
    } catch (error: any) {
      console.error("Failed to fetch posts:", error);
      setPosts([]); // Ensure posts is never undefined
      setTotalPosts(0);
      setTotalPages(1);
      toast({
        title: "Error",
        description: "Failed to fetch posts",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [searchTerm, statusFilter, currentPage]);

  // Reset to first page when search or filter changes
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [searchTerm, statusFilter]);

  const handleCreatePost = async (postData: Partial<PostType>) => {
    try {
      await postsApi.create(postData);
      toast({
        title: "Success",
        description: "Post created successfully",
      });
      setIsCreateModalOpen(false);
      setCreateContent("");
      fetchPosts();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create post",
        variant: "destructive",
      });
    }
  };

  const handleEditPost = async (postData: Partial<PostType>) => {
    if (!selectedPost) return;
    
    try {
      await postsApi.update(selectedPost.id, postData);
      toast({
        title: "Success",
        description: "Post updated successfully",
      });
      setIsEditModalOpen(false);
      setSelectedPost(null);
      setEditContent("");
      fetchPosts();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update post",
        variant: "destructive",
      });
    }
  };

  const handleOpenEditModal = (post: PostType) => {
    setSelectedPost(post);
    setEditContent(post.content || "");
    setIsEditModalOpen(true);
  };

  const handlePublishPost = async (id: number) => {
    try {
      await postsApi.publish(id);
      toast({
        title: "Success",
        description: "Post published successfully",
      });
      fetchPosts();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to publish post",
        variant: "destructive",
      });
    }
  };

  const handleDeletePost = async (id: number) => {
    try {
      await postsApi.delete(id);
      toast({
        title: "Success",
        description: "Post deleted successfully",
      });
      fetchPosts();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete post",
        variant: "destructive",
      });
    }
  };

  // Remove client-side filtering since it's now handled server-side
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "published": return "bg-green-100 text-green-800";
      case "draft": return "bg-yellow-100 text-yellow-800";
      case "archived": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <FileText className="h-8 w-8 text-primary" />
            Posts Management
          </h1>
          <p className="text-muted-foreground">Create and manage community posts</p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary-dark">
              <Plus className="h-4 w-4 mr-2" />
              Create Post
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Post</DialogTitle>
            </DialogHeader>
              <div className="grid gap-4 py-4">
                <form id="create-post-form">
                  <div className="space-y-2">
                    <Label htmlFor="postTitle">Title</Label>
                    <Input id="postTitle" name="title" placeholder="Enter post title..." required />
                  </div>
              <div className="space-y-2">
                <Label htmlFor="postContent">Content</Label>
                <RichTextEditor
                  value={createContent}
                  onChange={setCreateContent}
                  placeholder="Write your post content..."
                  className="min-h-[200px]"
                />
              </div>
                  <div className="space-y-2">
                    <Label htmlFor="postStatus">Status</Label>
                    <Select name="status" defaultValue="draft">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                      </SelectContent>
                    </Select>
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
                    const formData = new FormData(document.getElementById('create-post-form') as HTMLFormElement);
                    const postData = {
                      title: formData.get('title') as string,
                      content: createContent,
                      status: formData.get('status') as "draft" | "published"
                    };
                    handleCreatePost(postData);
                  }}
                >
                  Create Post
                </Button>
              </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Search */}
      <Card className="border-primary/10">
        <CardHeader>
          <CardTitle className="text-lg">Filter Posts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search posts..."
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
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Posts Table */}
      <Card className="border-primary/10">
        <CardHeader>
          <CardTitle>Posts ({totalPosts})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Loading posts...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created By</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead>Published At</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts && posts.length > 0 ? posts.map((post) => (
                    <TableRow key={post.id}>
                      <TableCell>
                        <div className="max-w-xs">
                          <p className="font-medium truncate">{post.title}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {post.content}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadgeColor(post.status)}>
                          {post.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{post.created_by}</TableCell>
                      <TableCell>{formatDate(post.createdAt)}</TableCell>
                      <TableCell>{formatDate(post.published_at)}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleOpenEditModal(post)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          {post.status === "draft" && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-green-600"
                              onClick={() => handlePublishPost(post.id)}
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-destructive"
                            onClick={() => handleDeletePost(post.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        {isLoading ? "Loading..." : "No posts found"}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) handlePageChange(currentPage - 1);
                  }}
                  className={currentPage <= 1 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
              
              {/* Show first page */}
              {currentPage > 2 && (
                <>
                  <PaginationItem>
                    <PaginationLink 
                      href="#" 
                      onClick={(e) => { e.preventDefault(); handlePageChange(1); }}
                    >
                      1
                    </PaginationLink>
                  </PaginationItem>
                  {currentPage > 3 && <PaginationEllipsis />}
                </>
              )}

              {/* Show current page and adjacent pages */}
              {Array.from({ length: Math.min(3, totalPages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(totalPages - 2, currentPage - 1)) + i;
                if (pageNum > totalPages) return null;
                
                return (
                  <PaginationItem key={pageNum}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => { e.preventDefault(); handlePageChange(pageNum); }}
                      isActive={pageNum === currentPage}
                    >
                      {pageNum}
                    </PaginationLink>
                  </PaginationItem>
                );
              })}

              {/* Show last page */}
              {currentPage < totalPages - 1 && (
                <>
                  {currentPage < totalPages - 2 && <PaginationEllipsis />}
                  <PaginationItem>
                    <PaginationLink 
                      href="#" 
                      onClick={(e) => { e.preventDefault(); handlePageChange(totalPages); }}
                    >
                      {totalPages}
                    </PaginationLink>
                  </PaginationItem>
                </>
              )}

              <PaginationItem>
                <PaginationNext 
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages) handlePageChange(currentPage + 1);
                  }}
                  className={currentPage >= totalPages ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Edit Post Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={(open) => {
        // Only allow closing via X button, not by clicking outside
        if (!open) {
          return;
        }
      }}>
        <DialogContent className="sm:max-w-[600px]" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Edit Post</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <form id="edit-post-form">
              <div className="space-y-2">
                <Label htmlFor="editPostTitle">Title</Label>
                <Input 
                  id="editPostTitle" 
                  name="title" 
                  placeholder="Enter post title..." 
                  defaultValue={selectedPost?.title || ""}
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editPostContent">Content</Label>
                <RichTextEditor
                  value={editContent}
                  onChange={setEditContent}
                  placeholder="Write your post content..."
                  className="min-h-[200px]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editPostStatus">Status</Label>
                <Select name="status" defaultValue={selectedPost?.status || "draft"}>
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
            </form>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              className="bg-primary hover:bg-primary-dark"
              onClick={() => {
                const formData = new FormData(document.getElementById('edit-post-form') as HTMLFormElement);
                const postData = {
                  title: formData.get('title') as string,
                  content: editContent,
                  status: formData.get('status') as "draft" | "published" | "archived"
                };
                handleEditPost(postData);
              }}
            >
              Update Post
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Posts;