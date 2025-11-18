import { useState } from 'react';
import { CheckSquare, Square } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { SHEET_CATEGORIES, type SheetCategory } from '@shared/schema';

interface ScopeItem {
  category: SheetCategory;
  workItems: string[];
}

const SCOPE_ITEMS: Record<SheetCategory, string[]> = {
  Phasing: ['Phase boundaries', 'Traffic control', 'Construction limits'],
  Drainage: ['Storm pipes', 'Culverts', 'Catch basins', 'Manholes', 'Headwalls'],
  Utilities: ['Water lines', 'Sewer lines', 'Gas lines', 'Electric conduit', 'Service connections'],
  Grading: ['Excavation', 'Fill', 'Topsoil', 'Grading limits', 'Slopes'],
  Paving: ['Asphalt surface', 'Base course', 'Subbase', 'Mill and overlay', 'Pavement repair'],
  Striping: ['Lane lines', 'Edge lines', 'Centerlines', 'Crosswalks', 'Arrows and symbols'],
  Signage: ['Regulatory signs', 'Warning signs', 'Guide signs', 'Sign posts', 'Sign foundations'],
  Details: ['Junction boxes', 'Valve boxes', 'Access points', 'Special structures'],
  General: ['Erosion control', 'Traffic control devices', 'Landscaping', 'Fencing'],
};

interface ScopeSelectorProps {
  selectedScope: Record<SheetCategory, string[]>;
  onScopeChange: (scope: Record<SheetCategory, string[]>) => void;
  availableCategories: SheetCategory[];
}

export function ScopeSelector({
  selectedScope,
  onScopeChange,
  availableCategories,
}: ScopeSelectorProps) {
  const toggleCategory = (category: SheetCategory) => {
    const items = SCOPE_ITEMS[category];
    const currentItems = selectedScope[category] || [];
    
    if (currentItems.length === items.length) {
      onScopeChange({
        ...selectedScope,
        [category]: [],
      });
    } else {
      onScopeChange({
        ...selectedScope,
        [category]: items,
      });
    }
  };

  const toggleItem = (category: SheetCategory, item: string) => {
    const currentItems = selectedScope[category] || [];
    const newItems = currentItems.includes(item)
      ? currentItems.filter(i => i !== item)
      : [...currentItems, item];
    
    onScopeChange({
      ...selectedScope,
      [category]: newItems,
    });
  };

  const selectAll = () => {
    const allSelected: Record<SheetCategory, string[]> = {} as any;
    availableCategories.forEach(cat => {
      allSelected[cat] = SCOPE_ITEMS[cat];
    });
    onScopeChange(allSelected);
  };

  const clearAll = () => {
    onScopeChange({} as Record<SheetCategory, string[]>);
  };

  const totalSelected = Object.values(selectedScope).reduce(
    (sum, items) => sum + items.length,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-semibold">Select Scope of Work</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Choose which quantities to extract from your plan sheets
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="font-mono">
            {totalSelected} items selected
          </Badge>
          <Button variant="outline" size="sm" onClick={selectAll} data-testid="button-select-all-scope">
            Select All
          </Button>
          <Button variant="outline" size="sm" onClick={clearAll} data-testid="button-clear-all-scope">
            Clear All
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {availableCategories.map((category) => {
          const items = SCOPE_ITEMS[category];
          const selectedItems = selectedScope[category] || [];
          const allSelected = selectedItems.length === items.length;
          const someSelected = selectedItems.length > 0 && selectedItems.length < items.length;

          return (
            <Card key={category} className="p-6" data-testid={`card-scope-${category}`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleCategory(category)}
                    className="hover-elevate active-elevate-2 rounded-md p-1 -m-1"
                    data-testid={`button-toggle-category-${category}`}
                  >
                    {allSelected ? (
                      <CheckSquare className="w-5 h-5 text-primary" />
                    ) : someSelected ? (
                      <Square className="w-5 h-5 text-primary fill-primary/20" />
                    ) : (
                      <Square className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>
                  <h3 className="font-semibold">{category}</h3>
                </div>
                <Badge variant="outline" className="font-mono text-xs">
                  {selectedItems.length}/{items.length}
                </Badge>
              </div>
              <Separator className="mb-4" />
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item} className="flex items-center space-x-3">
                    <Checkbox
                      id={`${category}-${item}`}
                      checked={selectedItems.includes(item)}
                      onCheckedChange={() => toggleItem(category, item)}
                      data-testid={`checkbox-scope-${category}-${item.replace(/\s+/g, '-')}`}
                    />
                    <Label
                      htmlFor={`${category}-${item}`}
                      className="text-sm cursor-pointer leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {item}
                    </Label>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      {availableCategories.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">
            No categories available. Please organize your plan sheets first.
          </p>
        </Card>
      )}
    </div>
  );
}
