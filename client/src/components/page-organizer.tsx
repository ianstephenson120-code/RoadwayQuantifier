import { useState } from 'react';
import { FileText, Check } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SHEET_CATEGORIES, type SheetCategory } from '@shared/schema';

interface PageData {
  id: string;
  pageNumber: number;
  fileName: string;
  category?: SheetCategory;
  preview?: string;
}

interface PageOrganizerProps {
  pages: PageData[];
  onCategoryAssign: (pageIds: string[], category: SheetCategory) => void;
}

export function PageOrganizer({ pages, onCategoryAssign }: PageOrganizerProps) {
  const [selectedPages, setSelectedPages] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<SheetCategory>();

  const togglePageSelection = (pageId: string) => {
    const newSelection = new Set(selectedPages);
    if (newSelection.has(pageId)) {
      newSelection.delete(pageId);
    } else {
      newSelection.add(pageId);
    }
    setSelectedPages(newSelection);
  };

  const selectAll = () => {
    if (selectedPages.size === pages.length) {
      setSelectedPages(new Set());
    } else {
      setSelectedPages(new Set(pages.map(p => p.id)));
    }
  };

  const assignCategory = () => {
    if (selectedCategory && selectedPages.size > 0) {
      onCategoryAssign(Array.from(selectedPages), selectedCategory);
      setSelectedPages(new Set());
    }
  };

  const getCategoryColor = (category: SheetCategory): string => {
    const colors: Record<SheetCategory, string> = {
      Phasing: 'bg-chart-1/10 text-chart-1 border-chart-1/20',
      Drainage: 'bg-chart-2/10 text-chart-2 border-chart-2/20',
      Utilities: 'bg-chart-3/10 text-chart-3 border-chart-3/20',
      Grading: 'bg-chart-4/10 text-chart-4 border-chart-4/20',
      Paving: 'bg-chart-5/10 text-chart-5 border-chart-5/20',
      Striping: 'bg-primary/10 text-primary border-primary/20',
      Signage: 'bg-secondary text-secondary-foreground border-secondary',
      Details: 'bg-muted text-muted-foreground border-muted',
      General: 'bg-accent text-accent-foreground border-accent',
    };
    return colors[category];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={selectAll}
            data-testid="button-select-all"
          >
            {selectedPages.size === pages.length ? 'Deselect All' : 'Select All'}
          </Button>
          <span className="text-sm text-muted-foreground">
            {selectedPages.size} of {pages.length} selected
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={selectedCategory}
            onValueChange={(value) => setSelectedCategory(value as SheetCategory)}
          >
            <SelectTrigger className="w-48" data-testid="select-category">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {SHEET_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat} data-testid={`option-category-${cat}`}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={assignCategory}
            disabled={!selectedCategory || selectedPages.size === 0}
            data-testid="button-assign-category"
          >
            Assign Category
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {pages.map((page) => (
          <Card
            key={page.id}
            className={`relative group cursor-pointer transition-all ${
              selectedPages.has(page.id) ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => togglePageSelection(page.id)}
            data-testid={`card-page-${page.pageNumber}`}
          >
            <div className="absolute top-2 left-2 z-10">
              <Checkbox
                checked={selectedPages.has(page.id)}
                onCheckedChange={() => togglePageSelection(page.id)}
                className="bg-background"
                data-testid={`checkbox-page-${page.pageNumber}`}
              />
            </div>

            <div className="aspect-[3/4] bg-muted flex items-center justify-center p-4 relative">
              {page.preview ? (
                <img
                  src={page.preview}
                  alt={`Page ${page.pageNumber}`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <FileText className="w-12 h-12 text-muted-foreground" />
              )}
              <div className="absolute bottom-2 right-2 bg-background/90 px-2 py-1 rounded-md text-xs font-mono font-medium">
                {page.pageNumber}
              </div>
            </div>

            <div className="p-2 border-t space-y-1">
              <p className="text-xs font-medium truncate" title={page.fileName}>
                {page.fileName}
              </p>
              {page.category && (
                <Badge
                  variant="outline"
                  className={`text-xs ${getCategoryColor(page.category)}`}
                  data-testid={`badge-category-${page.pageNumber}`}
                >
                  {page.category}
                </Badge>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
