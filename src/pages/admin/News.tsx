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
import { Newspaper, Plus, Search, Edit, Trash2, Eye, Send, Loader2 } from "lucide-react";
import { newsApi, News as NewsType } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

const News = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsType | null>(null);
  const [news, setNews] = useState<NewsType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalNews, setTotalNews] = useState(0);
  const limit = 10;
  const [createContent, setCreateContent] = useState("");
  const [editContent, setEditContent] = useState("");
  const { toast } = useToast();

  // Fetch news
  const fetchNews = async () => {
    setIsLoading(true);
    try {
      const params = {
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter !== "all" && { status: statusFilter }),
        page: currentPage,
        limit: limit
      };
      
      console.log("Fetching news with params:", params);
      const response = await newsApi.getAll(params);
      console.log("News API response:", response);
      
      // Handle the correct API response structure
      if (response && response.data && Array.isArray(response.data.items)) {
        setNews(response.data.items);
        setTotalNews(response.data.pagination.total);
        setTotalPages(response.data.pagination.totalPages);
      } else {
        console.error("Unexpected news API response structure:", response);
        setNews([]); // Fallback to empty array
        setTotalNews(0);
        setTotalPages(1);
      }
    } catch (error: any) {
      console.error("Failed to fetch news:", error);
      setNews([]); // Ensure news is never undefined
      setTotalNews(0);
      setTotalPages(1);
      toast({
        title: "Error",
        description: "Failed to fetch news",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [searchTerm, statusFilter, currentPage]);

  // Reset to first page when search or filter changes
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [searchTerm, statusFilter]);

  const handleCreateNews = async (newsData: Partial<NewsType>) => {
    try {
      await newsApi.create(newsData);
      toast({
        title: "Success",
        description: "News article created successfully",
      });
      setIsCreateModalOpen(false);
      setCreateContent("");
      fetchNews();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create news",
        variant: "destructive",
      });
    }
  };

  const handleEditNews = async (newsData: Partial<NewsType>) => {
    if (!selectedNews) return;
    
    try {
      await newsApi.update(selectedNews.id, newsData);
      toast({
        title: "Success",
        description: "News article updated successfully",
      });
      setIsEditModalOpen(false);
      setSelectedNews(null);
      setEditContent("");
      fetchNews();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update news",
        variant: "destructive",
      });
    }
  };

  const handleOpenEditModal = (newsItem: NewsType) => {
    setSelectedNews(newsItem);
    setEditContent(newsItem.content || "");
    setIsEditModalOpen(true);
  };

  const handlePublishNews = async (id: number) => {
    try {
      await newsApi.publish(id);
      toast({
        title: "Success",
        description: "News article published successfully",
      });
      fetchNews();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to publish news",
        variant: "destructive",
      });
    }
  };

  // Handle page changes
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleDeleteNews = async (id: number) => {
    try {
      await newsApi.delete(id);
      toast({
        title: "Success",
        description: "News article deleted successfully",
      });
      fetchNews();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete news",
        variant: "destructive",
      });
    }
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
            <Newspaper className="h-8 w-8 text-primary" />
            News Management
          </h1>
          <p className="text-muted-foreground">Create and manage news articles</p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary-dark">
              <Plus className="h-4 w-4 mr-2" />
              Create News
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create News Article</DialogTitle>
            </DialogHeader>
              <div className="grid gap-4 py-4">
                <form id="create-news-form">
                  <div className="space-y-2">
                    <Label htmlFor="newsTitle">Title</Label>
                    <Input id="newsTitle" name="title" placeholder="Enter news title..." required />
                  </div>
              <div className="space-y-2">
                <Label htmlFor="newsContent">Content</Label>
                <RichTextEditor
                  value={createContent}
                  onChange={setCreateContent}
                  placeholder="Write your news content..."
                  className="min-h-[200px]"
                />
              </div>
                  <div className="space-y-2">
                    <Label htmlFor="newsStatus">Status</Label>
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
                    const formData = new FormData(document.getElementById('create-news-form') as HTMLFormElement);
                    const newsData = {
                      title: formData.get('title') as string,
                      content: createContent,
                      status: formData.get('status') as "draft" | "published"
                    };
                    handleCreateNews(newsData);
                  }}
                >
                  Create News
                </Button>
              </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Search */}
      <Card className="border-primary/10">
        <CardHeader>
          <CardTitle className="text-lg">Filter News</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search news..."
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

      {/* News Table */}
      <Card className="border-primary/10">
        <CardHeader>
          <CardTitle>News Articles ({totalNews})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Loading news...</span>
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
                  {news && news.length > 0 ? news.map((newsItem) => (
                    <TableRow key={newsItem.id}>
                      <TableCell>
                        <div className="max-w-xs">
                          <p className="font-medium truncate">{newsItem.title}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {newsItem.content}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadgeColor(newsItem.status)}>
                          {newsItem.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{newsItem.created_by}</TableCell>
                      <TableCell>{formatDate(newsItem.createdAt)}</TableCell>
                      <TableCell>{formatDate(newsItem.published_at)}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleOpenEditModal(newsItem)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          {newsItem.status === "draft" && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-green-600"
                              onClick={() => handlePublishNews(newsItem.id)}
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-destructive"
                            onClick={() => handleDeleteNews(newsItem.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                     </TableRow>
                   )) : (
                     <TableRow>
                       <TableCell colSpan={6} className="text-center py-8">
                         {isLoading ? "Loading..." : "No news articles found"}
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

      {/* Edit News Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={(open) => {
        // Only allow closing via X button, not by clicking outside
        if (!open) {
          return;
        }
      }}>
        <DialogContent className="sm:max-w-[600px]" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Edit News Article</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <form id="edit-news-form">
              <div className="space-y-2">
                <Label htmlFor="editNewsTitle">Title</Label>
                <Input 
                  id="editNewsTitle" 
                  name="title" 
                  placeholder="Enter news title..." 
                  defaultValue={selectedNews?.title || ""}
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editNewsContent">Content</Label>
                <RichTextEditor
                  value={editContent}
                  onChange={setEditContent}
                  placeholder="Write your news content..."
                  className="min-h-[200px]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editNewsStatus">Status</Label>
                <Select name="status" defaultValue={selectedNews?.status || "draft"}>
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
                const formData = new FormData(document.getElementById('edit-news-form') as HTMLFormElement);
                const newsData = {
                  title: formData.get('title') as string,
                  content: editContent,
                  status: formData.get('status') as "draft" | "published" | "archived"
                };
                handleEditNews(newsData);
              }}
            >
              Update News
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default News;