import { useState, useRef, useCallback } from 'react';
import { Button } from './button';
import { Card, CardContent } from './card';
import { Label } from './label';
import { ImageIcon, X, Upload, Loader2 } from 'lucide-react';
import { filesApi } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

interface CoverImagesUploadProps {
  images: string[];
  onChange: (images: string[]) => void;
  disabled?: boolean;
  maxImages?: number;
}

export const CoverImagesUpload = ({ 
  images, 
  onChange, 
  disabled = false,
  maxImages = 5 
}: CoverImagesUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const uploadImages = useCallback(async (files: File[]) => {
    if (files.length === 0) return;

    // Check if adding these files would exceed the max limit
    if (images.length + files.length > maxImages) {
      toast({
        title: "Error",
        description: `Maximum ${maxImages} images allowed`,
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const uploadPromises = files.map(file => filesApi.upload(file, 'POSTS'));
      const responses = await Promise.all(uploadPromises);
      
      const newImageUrls = responses.map(response => response.data.fileUrl);
      onChange([...images, ...newImageUrls]);

      toast({
        title: "Success",
        description: `${files.length} image(s) uploaded successfully`,
      });
    } catch (error) {
      console.error('Failed to upload images:', error);
      toast({
        title: "Error",
        description: "Failed to upload images. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  }, [images, onChange, maxImages, toast]);

  const handleFileSelect = useCallback(() => {
    if (disabled || isUploading) return;
    fileInputRef.current?.click();
  }, [disabled, isUploading]);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    // Validate file types
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    if (imageFiles.length !== files.length) {
      toast({
        title: "Error",
        description: "Please select only image files",
        variant: "destructive",
      });
    }

    // Validate file sizes (max 10MB each)
    const validFiles = imageFiles.filter(file => {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "Error",
          description: `Image "${file.name}" is too large. Maximum size is 10MB`,
          variant: "destructive",
        });
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      uploadImages(validFiles);
    }

    // Clear the input
    if (event.target) {
      event.target.value = '';
    }
  }, [uploadImages, toast]);

  const removeImage = useCallback(async (imageUrl: string, index: number) => {
    try {
      // Extract file path from URL to delete from server
      if (imageUrl.includes('/files/')) {
        const urlParts = imageUrl.split('/files/');
        if (urlParts.length > 1) {
          const filePath = urlParts[1];
          await filesApi.delete(filePath);
        }
      }

      // Remove from local state
      const newImages = images.filter((_, i) => i !== index);
      onChange(newImages);

      toast({
        title: "Success",
        description: "Image removed successfully",
      });
    } catch (error) {
      console.error('Failed to delete image:', error);
      toast({
        title: "Warning",
        description: "Image removed from post but may still exist on server",
        variant: "destructive",
      });
      
      // Still remove from UI even if server deletion failed
      const newImages = images.filter((_, i) => i !== index);
      onChange(newImages);
    }
  }, [images, onChange, toast]);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    
    if (disabled || isUploading) return;

    const files = Array.from(event.dataTransfer.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    if (imageFiles.length === 0) {
      toast({
        title: "Error",
        description: "Please drop image files only",
        variant: "destructive",
      });
      return;
    }

    uploadImages(imageFiles);
  }, [disabled, isUploading, uploadImages, toast]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
  }, []);

  return (
    <div className="space-y-3">
      <Label>Cover Images (Optional)</Label>
      <div className="space-y-4">
        {/* Upload Area */}
        <Card 
          className={cn(
            "border-2 border-dashed transition-colors",
            isUploading ? "border-primary/50" : "border-muted-foreground/25 hover:border-primary/50",
            disabled && "opacity-50 cursor-not-allowed"
          )}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <CardContent className="flex flex-col items-center justify-center py-8">
            {isUploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Uploading images...</p>
              </div>
            ) : (
              <>
                <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">
                    Drag and drop images here, or{' '}
                    <button
                      type="button"
                      onClick={handleFileSelect}
                      className="text-primary underline hover:no-underline"
                      disabled={disabled}
                    >
                      browse files
                    </button>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Maximum {maxImages} images, up to 10MB each
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleFileSelect}
                  disabled={disabled || images.length >= maxImages}
                  className="mt-2"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Select Images
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* Image Preview Grid */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((imageUrl, index) => (
              <div key={index} className="relative group">
                <div className="aspect-square rounded-lg overflow-hidden border border-border">
                  <img
                    src={imageUrl}
                    alt={`Cover image ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeImage(imageUrl, index)}
                  className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-destructive/90"
                  disabled={disabled}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {images.length > 0 && (
          <p className="text-xs text-muted-foreground">
            {images.length} of {maxImages} images uploaded
          </p>
        )}
      </div>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};