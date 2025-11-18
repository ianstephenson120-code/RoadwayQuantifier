import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { FileText, Layers, Target, BarChart3, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { FileUploadZone } from '@/components/file-upload-zone';
import { PageOrganizer } from '@/components/page-organizer';
import { PhaseManager } from '@/components/phase-manager';
import { ScopeSelector } from '@/components/scope-selector';
import { AnalysisResults } from '@/components/analysis-results';
import type { SheetCategory, PlanSheet, Phase, QuantityTakeoff } from '@shared/schema';

type WorkflowStep = 'upload' | 'organize' | 'phases' | 'scope' | 'results';

interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  pageCount?: number;
}

const DEFAULT_PROJECT_ID = 'default-project';

export default function Home() {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState<WorkflowStep>('upload');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedScope, setSelectedScope] = useState<Record<SheetCategory, string[]>>({} as any);

  const { data: sheets = [], refetch: refetchSheets } = useQuery<PlanSheet[]>({
    queryKey: ['/api/projects', DEFAULT_PROJECT_ID, 'sheets'],
    queryFn: async () => {
      const response = await fetch(`/api/projects/${DEFAULT_PROJECT_ID}/sheets`);
      if (!response.ok) return [];
      return response.json();
    },
  });

  const { data: phases = [], refetch: refetchPhases } = useQuery<Phase[]>({
    queryKey: ['/api/projects', DEFAULT_PROJECT_ID, 'phases'],
    queryFn: async () => {
      const response = await fetch(`/api/projects/${DEFAULT_PROJECT_ID}/phases`);
      if (!response.ok) return [];
      return response.json();
    },
  });

  const { data: takeoffs = [] } = useQuery<QuantityTakeoff[]>({
    queryKey: ['/api/projects', DEFAULT_PROJECT_ID, 'takeoffs'],
    queryFn: async () => {
      const response = await fetch(`/api/projects/${DEFAULT_PROJECT_ID}/takeoffs`);
      if (!response.ok) return [];
      return response.json();
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('files', file);
      });
      formData.append('projectId', DEFAULT_PROJECT_ID);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      return response.json();
    },
    onSuccess: (data) => {
      refetchSheets();
      setUploadedFiles([]);
      toast({
        title: 'Files uploaded',
        description: `${data.sheets.length} file(s) uploaded successfully`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Upload failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateSheetMutation = useMutation({
    mutationFn: async ({ id, category }: { id: string; category: SheetCategory }) => {
      return apiRequest('PATCH', `/api/sheets/${id}`, { category });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', DEFAULT_PROJECT_ID, 'sheets'] });
    },
  });

  const createPhaseMutation = useMutation({
    mutationFn: async ({ name, description }: { name: string; description: string }) => {
      return apiRequest('POST', `/api/projects/${DEFAULT_PROJECT_ID}/phases`, {
        name,
        description,
        order: phases.length + 1,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', DEFAULT_PROJECT_ID, 'phases'] });
      toast({
        title: 'Phase created',
        description: 'Phase has been added successfully',
      });
    },
  });

  const updatePhaseMutation = useMutation({
    mutationFn: async ({ id, name, description }: { id: string; name: string; description: string }) => {
      return apiRequest('PATCH', `/api/phases/${id}`, { name, description });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', DEFAULT_PROJECT_ID, 'phases'] });
      toast({
        title: 'Phase updated',
        description: 'Changes saved successfully',
      });
    },
  });

  const deletePhaseMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/phases/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', DEFAULT_PROJECT_ID, 'phases'] });
      toast({
        title: 'Phase deleted',
        description: 'Phase removed successfully',
      });
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const sheetIds = sheets.map(s => s.id);
      const phaseId = phases[0]?.id || null;

      return apiRequest('POST', '/api/analyze', {
        projectId: DEFAULT_PROJECT_ID,
        phaseId,
        sheetIds,
        scope: selectedScope,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', DEFAULT_PROJECT_ID, 'takeoffs'] });
      setCurrentStep('results');
      toast({
        title: 'Analysis complete',
        description: 'Quantity takeoffs generated successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Analysis failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleFilesAdded = (files: File[]) => {
    const newFiles: UploadedFile[] = files.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      pageCount: file.type === 'application/pdf' ? 1 : undefined,
    }));

    setUploadedFiles((prev) => [...prev, ...newFiles]);
  };

  const handleFileRemove = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleUploadComplete = () => {
    if (uploadedFiles.length > 0) {
      const filesToUpload = uploadedFiles.map(f => f.file);
      uploadMutation.mutate(filesToUpload);
    }
  };

  const handleCategoryAssign = (pageIds: string[], category: SheetCategory) => {
    pageIds.forEach((id) => {
      updateSheetMutation.mutate({ id, category });
    });
    
    toast({
      title: 'Category assigned',
      description: `${pageIds.length} page(s) categorized as ${category}`,
    });
  };

  const handleCreatePhase = (name: string, description: string) => {
    createPhaseMutation.mutate({ name, description });
  };

  const handleUpdatePhase = (id: string, name: string, description: string) => {
    updatePhaseMutation.mutate({ id, name, description });
  };

  const handleDeletePhase = (id: string) => {
    deletePhaseMutation.mutate(id);
  };

  const handleAnalyze = () => {
    analyzeMutation.mutate();
  };

  const pages = sheets.map((sheet) => ({
    id: sheet.id,
    pageNumber: sheet.pageNumber,
    fileName: sheet.fileName,
    category: sheet.category as SheetCategory | undefined,
    preview: undefined,
  }));

  const getAvailableCategories = (): SheetCategory[] => {
    const categories = new Set(
      sheets.filter((s) => s.category).map((s) => s.category)
    );
    return Array.from(categories) as SheetCategory[];
  };

  const steps = [
    { id: 'upload', label: 'Upload', icon: FileText },
    { id: 'organize', label: 'Organize', icon: Layers },
    { id: 'phases', label: 'Phases', icon: Target },
    { id: 'scope', label: 'Scope', icon: Target },
    { id: 'results', label: 'Results', icon: BarChart3 },
  ];

  const getStepIndex = (step: WorkflowStep) =>
    steps.findIndex((s) => s.id === step);

  const canProceedToNext = () => {
    switch (currentStep) {
      case 'upload':
        return sheets.length > 0;
      case 'organize':
        return sheets.every((s) => s.category);
      case 'phases':
        return phases.length > 0;
      case 'scope':
        return Object.values(selectedScope).some((items) => items.length > 0);
      default:
        return true;
    }
  };

  const goToNext = () => {
    const currentIndex = getStepIndex(currentStep);
    if (currentIndex < steps.length - 1) {
      if (currentStep === 'upload' && uploadedFiles.length > 0) {
        handleUploadComplete();
      }
      setCurrentStep(steps[currentIndex + 1].id as WorkflowStep);
    }
  };

  const goToPrevious = () => {
    const currentIndex = getStepIndex(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].id as WorkflowStep);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Roadway Plan Analysis</h1>
              <p className="text-muted-foreground mt-1">
                AI-powered quantity takeoff for construction estimating
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <Card className="p-6 mb-8">
          <div className="flex items-center justify-between gap-4 overflow-x-auto">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = step.id === currentStep;
              const isCompleted = getStepIndex(currentStep) > index;

              return (
                <div key={step.id} className="flex items-center gap-4">
                  <button
                    onClick={() => setCurrentStep(step.id as WorkflowStep)}
                    className={`flex flex-col items-center gap-2 min-w-24 hover-elevate active-elevate-2 p-2 rounded-md ${
                      isActive ? 'text-primary' : isCompleted ? 'text-foreground' : 'text-muted-foreground'
                    }`}
                    data-testid={`button-step-${step.id}`}
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                        isActive
                          ? 'border-primary bg-primary text-primary-foreground'
                          : isCompleted
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-muted-foreground bg-background'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-sm font-medium">{step.label}</span>
                  </button>
                  {index < steps.length - 1 && (
                    <Separator className="w-12 md:w-24" />
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-8">
          {currentStep === 'upload' && (
            <FileUploadZone
              files={uploadedFiles}
              onFilesAdded={handleFilesAdded}
              onFileRemove={handleFileRemove}
              isUploading={uploadMutation.isPending}
              uploadProgress={uploadProgress}
            />
          )}

          {currentStep === 'organize' && (
            <PageOrganizer pages={pages} onCategoryAssign={handleCategoryAssign} />
          )}

          {currentStep === 'phases' && (
            <PhaseManager
              phases={phases}
              onCreatePhase={handleCreatePhase}
              onUpdatePhase={handleUpdatePhase}
              onDeletePhase={handleDeletePhase}
              onAssignPages={() => {}}
              availablePages={pages}
            />
          )}

          {currentStep === 'scope' && (
            <ScopeSelector
              selectedScope={selectedScope}
              onScopeChange={setSelectedScope}
              availableCategories={getAvailableCategories()}
            />
          )}

          {currentStep === 'results' && (
            <AnalysisResults
              phases={phases}
              takeoffs={takeoffs}
              onExport={() => {
                toast({
                  title: 'Export started',
                  description: 'Downloading results...',
                });
              }}
            />
          )}

          <div className="flex items-center justify-between gap-4 pt-6 border-t">
            <Button
              variant="outline"
              onClick={goToPrevious}
              disabled={currentStep === 'upload'}
              data-testid="button-previous"
            >
              Previous
            </Button>

            {currentStep === 'scope' ? (
              <Button
                onClick={handleAnalyze}
                disabled={!canProceedToNext() || analyzeMutation.isPending}
                size="lg"
                className="px-8"
                data-testid="button-analyze"
              >
                {analyzeMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing Plans...
                  </>
                ) : (
                  'Analyze Plans'
                )}
              </Button>
            ) : currentStep === 'results' ? (
              <Button variant="outline" onClick={() => setCurrentStep('upload')} data-testid="button-new-analysis">
                New Analysis
              </Button>
            ) : (
              <Button
                onClick={goToNext}
                disabled={!canProceedToNext()}
                data-testid="button-next"
              >
                {currentStep === 'upload' && uploadedFiles.length > 0 ? 'Upload & Continue' : 'Continue'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
