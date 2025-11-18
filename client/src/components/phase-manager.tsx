import { useState } from 'react';
import { Plus, Edit2, Trash2, FileText } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import type { Phase } from '@shared/schema';

interface PhaseWithPages extends Phase {
  assignedPages?: number[];
}

interface PhaseManagerProps {
  phases: PhaseWithPages[];
  onCreatePhase: (name: string, description: string) => void;
  onUpdatePhase: (id: string, name: string, description: string) => void;
  onDeletePhase: (id: string) => void;
  onAssignPages: (phaseId: string, pageNumbers: number[]) => void;
  availablePages: Array<{ pageNumber: number; fileName: string; category?: string }>;
}

export function PhaseManager({
  phases,
  onCreatePhase,
  onUpdatePhase,
  onDeletePhase,
  onAssignPages,
  availablePages,
}: PhaseManagerProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingPhase, setEditingPhase] = useState<Phase | null>(null);
  const [newPhaseName, setNewPhaseName] = useState('');
  const [newPhaseDesc, setNewPhaseDesc] = useState('');

  const handleCreate = () => {
    if (newPhaseName.trim()) {
      onCreatePhase(newPhaseName.trim(), newPhaseDesc.trim());
      setNewPhaseName('');
      setNewPhaseDesc('');
      setIsCreateOpen(false);
    }
  };

  const handleUpdate = () => {
    if (editingPhase && newPhaseName.trim()) {
      onUpdatePhase(editingPhase.id, newPhaseName.trim(), newPhaseDesc.trim());
      setEditingPhase(null);
      setNewPhaseName('');
      setNewPhaseDesc('');
    }
  };

  const openEditDialog = (phase: Phase) => {
    setEditingPhase(phase);
    setNewPhaseName(phase.name);
    setNewPhaseDesc(phase.description || '');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Construction Phases</h2>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-phase">
              <Plus className="w-4 h-4 mr-2" />
              Add Phase
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="dialog-create-phase">
            <DialogHeader>
              <DialogTitle>Create New Phase</DialogTitle>
              <DialogDescription>
                Define a construction phase and assign plan sheets to it
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="phase-name">Phase Name *</Label>
                <Input
                  id="phase-name"
                  placeholder="e.g., Phase 1 - Site Preparation"
                  value={newPhaseName}
                  onChange={(e) => setNewPhaseName(e.target.value)}
                  data-testid="input-phase-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phase-desc">Description</Label>
                <Textarea
                  id="phase-desc"
                  placeholder="Optional phase description"
                  value={newPhaseDesc}
                  onChange={(e) => setNewPhaseDesc(e.target.value)}
                  data-testid="input-phase-description"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} data-testid="button-create-phase-confirm">
                Create Phase
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {phases.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Phases Yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Create construction phases to organize your quantity takeoffs
          </p>
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-add-first-phase">
            <Plus className="w-4 h-4 mr-2" />
            Add First Phase
          </Button>
        </Card>
      ) : (
        <Accordion type="multiple" className="space-y-4">
          {phases.map((phase) => (
            <AccordionItem
              key={phase.id}
              value={phase.id}
              className="border rounded-md"
              data-testid={`accordion-phase-${phase.id}`}
            >
              <AccordionTrigger className="px-6 hover:no-underline hover-elevate">
                <div className="flex items-center justify-between w-full pr-4">
                  <div className="text-left">
                    <h3 className="font-semibold">{phase.name}</h3>
                    {phase.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {phase.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {phase.assignedPages?.length || 0} pages
                    </Badge>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditDialog(phase);
                      }}
                      data-testid={`button-edit-phase-${phase.id}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeletePhase(phase.id);
                      }}
                      data-testid={`button-delete-phase-${phase.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Assigned Pages</Label>
                    {phase.assignedPages && phase.assignedPages.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {phase.assignedPages.map((pageNum) => (
                          <Badge
                            key={pageNum}
                            variant="outline"
                            className="font-mono"
                            data-testid={`badge-page-${pageNum}`}
                          >
                            Page {pageNum}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No pages assigned to this phase yet
                      </p>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}

      <Dialog open={!!editingPhase} onOpenChange={() => setEditingPhase(null)}>
        <DialogContent data-testid="dialog-edit-phase">
          <DialogHeader>
            <DialogTitle>Edit Phase</DialogTitle>
            <DialogDescription>Update phase details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-phase-name">Phase Name *</Label>
              <Input
                id="edit-phase-name"
                value={newPhaseName}
                onChange={(e) => setNewPhaseName(e.target.value)}
                data-testid="input-edit-phase-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-phase-desc">Description</Label>
              <Textarea
                id="edit-phase-desc"
                value={newPhaseDesc}
                onChange={(e) => setNewPhaseDesc(e.target.value)}
                data-testid="input-edit-phase-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingPhase(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} data-testid="button-update-phase-confirm">
              Update Phase
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
