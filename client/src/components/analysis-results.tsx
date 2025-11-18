import { useState } from 'react';
import { Download, FileText, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import type { QuantityTakeoff, Phase } from '@shared/schema';

interface AnalysisResultsProps {
  phases: Phase[];
  takeoffs: QuantityTakeoff[];
  onExport?: () => void;
}

interface GroupedTakeoffs {
  [phaseId: string]: {
    [category: string]: QuantityTakeoff[];
  };
}

export function AnalysisResults({ phases, takeoffs, onExport }: AnalysisResultsProps) {
  const [activePhase, setActivePhase] = useState<string>(phases[0]?.id || 'all');

  const groupedTakeoffs: GroupedTakeoffs = takeoffs.reduce((acc, takeoff) => {
    const phaseId = takeoff.phaseId || 'unassigned';
    if (!acc[phaseId]) acc[phaseId] = {};
    if (!acc[phaseId][takeoff.category]) acc[phaseId][takeoff.category] = [];
    acc[phaseId][takeoff.category].push(takeoff);
    return acc;
  }, {} as GroupedTakeoffs);

  const calculateCategoryTotal = (items: QuantityTakeoff[], unit: string): number => {
    return items
      .filter(item => item.unit === unit)
      .reduce((sum, item) => sum + parseFloat(item.quantity), 0);
  };

  const getUnitsInCategory = (items: QuantityTakeoff[]): string[] => {
    return Array.from(new Set(items.map(item => item.unit)));
  };

  const formatQuantity = (value: number | string): string => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
  };

  const getTotalsByPhase = (phaseId: string) => {
    const phaseTakeoffs = groupedTakeoffs[phaseId] || {};
    const totals: Record<string, number> = {};
    
    Object.values(phaseTakeoffs).forEach(categoryItems => {
      categoryItems.forEach(item => {
        totals[item.unit] = (totals[item.unit] || 0) + parseFloat(item.quantity);
      });
    });
    
    return totals;
  };

  const renderPhaseResults = (phaseId: string) => {
    const phaseTakeoffs = groupedTakeoffs[phaseId] || {};
    const categories = Object.keys(phaseTakeoffs).sort();

    if (categories.length === 0) {
      return (
        <Card className="p-12 text-center">
          <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Results Yet</h3>
          <p className="text-sm text-muted-foreground">
            Analysis results will appear here once processing is complete
          </p>
        </Card>
      );
    }

    return (
      <div className="space-y-6">
        {categories.map((category) => {
          const items = phaseTakeoffs[category];
          const units = getUnitsInCategory(items);

          return (
            <Card key={category} className="overflow-hidden" data-testid={`card-category-${category}`}>
              <div className="bg-muted/50 px-6 py-4 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">{category}</h3>
                  <Badge variant="secondary">{items.length} items</Badge>
                </div>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead>Unit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item, index) => (
                      <TableRow
                        key={item.id}
                        className="hover-elevate"
                        data-testid={`row-takeoff-${index}`}
                      >
                        <TableCell className="font-mono text-muted-foreground">
                          {index + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          {item.itemDescription}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {item.itemType}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium">
                          {formatQuantity(item.quantity)}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {item.unit}
                        </TableCell>
                      </TableRow>
                    ))}
                    {units.map((unit) => {
                      const total = calculateCategoryTotal(items, unit);
                      return (
                        <TableRow key={`total-${unit}`} className="bg-muted/30 font-semibold">
                          <TableCell colSpan={3} className="text-right">
                            Category Subtotal ({unit})
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {formatQuantity(total)}
                          </TableCell>
                          <TableCell className="font-mono">{unit}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </Card>
          );
        })}

        <Card className="bg-primary/5 border-primary/20">
          <div className="p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Phase Totals
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(getTotalsByPhase(phaseId)).map(([unit, total]) => (
                <div key={unit} className="space-y-1" data-testid={`total-${unit}`}>
                  <p className="text-sm text-muted-foreground">{unit}</p>
                  <p className="text-2xl font-bold font-mono">
                    {formatQuantity(total)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    );
  };

  if (phases.length === 0 && takeoffs.length === 0) {
    return (
      <Card className="p-12 text-center">
        <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Analysis Results</h3>
        <p className="text-sm text-muted-foreground">
          Complete the analysis to view quantity takeoffs
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-semibold">Quantity Takeoff Results</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Detailed breakdown of quantities by phase and category
          </p>
        </div>
        {onExport && (
          <Button onClick={onExport} data-testid="button-export-results">
            <Download className="w-4 h-4 mr-2" />
            Export Results
          </Button>
        )}
      </div>

      {phases.length > 0 ? (
        <Tabs value={activePhase} onValueChange={setActivePhase}>
          <TabsList className="w-full justify-start overflow-x-auto flex-wrap h-auto gap-2">
            <TabsTrigger value="all" data-testid="tab-all-phases">
              All Phases
            </TabsTrigger>
            {phases.map((phase) => (
              <TabsTrigger
                key={phase.id}
                value={phase.id}
                data-testid={`tab-phase-${phase.id}`}
              >
                {phase.name}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all" className="mt-6">
            {renderPhaseResults('all')}
          </TabsContent>

          {phases.map((phase) => (
            <TabsContent key={phase.id} value={phase.id} className="mt-6">
              {renderPhaseResults(phase.id)}
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        renderPhaseResults('unassigned')
      )}
    </div>
  );
}
