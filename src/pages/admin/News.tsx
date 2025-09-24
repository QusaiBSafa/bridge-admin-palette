import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Newspaper, Plus, Search, Edit, Trash2, Send, Loader2 } from "lucide-react";
import { newsApi, News as NewsType } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const News = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [news, setNews] = useState<NewsType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalNews, setTotalNews] = useState(0);
  const limit = 10;
  const { toast } = useToast();
  const [newsToDelete, setNewsToDelete] = useState<NewsType | null>(null);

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

  // Handle page changes
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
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

  const handleDeleteNews = async () => {
    if (!newsToDelete) return;
    
    try {
      await newsApi.delete(newsToDelete.id);
      toast({
        title: "Success",
        description: "News article deleted successfully",
      });
      fetchNews();
      setNewsToDelete(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete news",
        variant: "destructive",
      });
    }
  };

  const openDeleteDialog = (newsItem: NewsType) => {
    setNewsToDelete(newsItem);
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
        <Button 
          className="bg-primary hover:bg-primary-dark"
          onClick={() => navigate("/admin/news/create")}
        >
          <Plus className="h-4 w-4 mr-2" />
          Create News
        </Button>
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
                    <TableRow 
                      key={newsItem.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => navigate(`/admin/news/${newsItem.id}`)}
                    >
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
                      <TableCell>{newsItem.createdBy}</TableCell>
                      <TableCell>{formatDate(newsItem.createdAt)}</TableCell>
                      <TableCell>{formatDate(newsItem.publishedAt)}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/admin/news/edit/${newsItem.id}`);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          {newsItem.status === "draft" && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-green-600"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePublishNews(newsItem.id);
                              }}
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDeleteDialog(newsItem);
                            }}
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!newsToDelete} onOpenChange={() => setNewsToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete News Article</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{newsToDelete?.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteNews} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
};

export default News;