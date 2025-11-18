import { useCallback } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  pageCount?: number;
}

interface FileUploadZoneProps {
  files: UploadedFile[];
  onFilesAdded: (files: File[]) => void;
  onFileRemove: (id: string) => void;
  isUploading?: boolean;
  uploadProgress?: number;
}

export function FileUploadZone({
  files,
  onFilesAdded,
  onFileRemove,
  isUploading = false,
  uploadProgress = 0,
}: FileUploadZoneProps) {
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const droppedFiles = Array.from(e.dataTransfer.files).filter(
        file => file.type === 'application/pdf' || file.type.startsWith('image/')
      );
      onFilesAdded(droppedFiles);
    },
    [onFilesAdded]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        const selectedFiles = Array.from(e.target.files);
        onFilesAdded(selectedFiles);
      }
    },
    [onFilesAdded]
  );

  return (
    <div className="space-y-6">
      <Card
        className="border-2 border-dashed border-muted-foreground/25 bg-muted/20 hover-elevate transition-colors"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        data-testid="dropzone-upload"
      >
        <label className="flex flex-col items-center justify-center min-h-64 cursor-pointer p-8">
          <input
            type="file"
            className="hidden"
            multiple
            accept=".pdf,image/*"
            onChange={handleFileInput}
            data-testid="input-file"
          />
          <Upload className="w-16 h-16 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">Upload Plan Sheets</h3>
          <p className="text-sm text-muted-foreground text-center max-w-md">
            Drag and drop PDF files or images here, or click to browse
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Supported formats: PDF, PNG, JPG
          </p>
        </label>
      </Card>

      {isUploading && (
        <Card className="p-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Uploading files...</span>
              <span className="text-muted-foreground">{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} data-testid="progress-upload" />
          </div>
        </Card>
      )}

      {files.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Uploaded Files ({files.length})</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {files.map((file) => (
              <Card key={file.id} className="relative group overflow-hidden">
                <div className="aspect-[3/4] bg-muted flex items-center justify-center p-4">
                  {file.preview ? (
                    <img
                      src={file.preview}
                      alt={file.file.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <FileText className="w-12 h-12 text-muted-foreground" />
                  )}
                </div>
                <div className="p-2 border-t">
                  <p className="text-xs truncate font-medium" title={file.file.name}>
                    {file.file.name}
                  </p>
                  {file.pageCount && (
                    <p className="text-xs text-muted-foreground">
                      {file.pageCount} {file.pageCount === 1 ? 'page' : 'pages'}
                    </p>
                  )}
                </div>
                <Button
                  size="icon"
                  variant="destructive"
                  className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => onFileRemove(file.id)}
                  data-testid={`button-remove-${file.id}`}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
