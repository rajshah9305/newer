import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Maximize2, Download, Eye, Code, Fullscreen, Play, Pause } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import PreviewWindow from "./preview-window";
import type { Preview } from "@shared/schema";

interface MultiPreviewPanelProps {
  previews: Preview[];
  completedCount: number;
  totalCount: number;
}

export default function MultiPreviewPanel({ previews, completedCount, totalCount }: MultiPreviewPanelProps) {
  const [selectedPreview, setSelectedPreview] = useState<Preview | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [fullscreenPreview, setFullscreenPreview] = useState<Preview | null>(null);

  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  // Ensure we always show 4 preview slots
  const previewSlots = [
    { type: 'hero-focused', name: 'Hero-Focused', color: 'bg-blue-500' },
    { type: 'feature-grid', name: 'Feature Grid', color: 'bg-green-500' },
    { type: 'social-proof', name: 'Social Proof', color: 'bg-purple-500' },
    { type: 'minimalist', name: 'Minimalist', color: 'bg-orange-500' }
  ];

  const getPreviewForType = (type: string) => {
    return previews.find(p => p.type === type) || null;
  };

  const handlePreviewClick = (preview: Preview | null) => {
    if (preview) {
      setSelectedPreview(preview);
    }
  };

  const handleFullscreen = (preview: Preview) => {
    setFullscreenPreview(preview);
  };

  const renderLivePreview = (preview: Preview) => {
    if (!preview?.previewHtml) return null;

    return (
      <div className="w-full h-full border border-border rounded-lg overflow-hidden bg-white">
        <iframe
          srcDoc={preview.previewHtml}
          className="w-full h-full border-0"
          sandbox="allow-scripts allow-same-origin"
          title={`Preview: ${preview.type}`}
        />
      </div>
    );
  };

  const renderCodeView = (preview: Preview) => {
    if (!preview?.generatedCode) return null;

    return (
      <div className="w-full h-full bg-gray-900 rounded-lg overflow-hidden">
        <pre className="p-4 text-sm text-green-400 font-mono overflow-auto h-full custom-scrollbar">
          <code>{preview.generatedCode}</code>
        </pre>
      </div>
    );
  };

  return (
    <div className="w-full lg:w-2/5 glass-card border-t lg:border-t-0 lg:border-l border-border/50 flex flex-col min-h-0 backdrop-blur-xl">
      {/* Preview Header */}
      <div className="p-3 lg:p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <h2 className="font-semibold text-foreground text-responsive-sm">Live Previews</h2>
            <p className="text-responsive-xs text-muted-foreground">4 concurrent UI generations</p>
          </div>
          <div className="flex items-center space-responsive-x">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setAutoRefresh(!autoRefresh)}
              className="hidden sm:inline-flex touch-target" 
              data-testid="button-auto-refresh"
            >
              {autoRefresh ? <Pause className="w-4 h-4 text-green-500" /> : <Play className="w-4 h-4 text-muted-foreground" />}
            </Button>
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex touch-target" data-testid="button-refresh-previews">
              <RefreshCw className="w-4 h-4 text-muted-foreground" />
            </Button>
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex touch-target" data-testid="button-maximize-previews">
              <Maximize2 className="w-4 h-4 text-muted-foreground" />
            </Button>
            <Button variant="ghost" size="sm" className="touch-target" data-testid="button-download-previews">
              <Download className="w-3 lg:w-4 h-3 lg:h-4 text-muted-foreground" />
            </Button>
          </div>
        </div>
      </div>

      {/* Preview Grid */}
      <div className="flex-1 p-3 lg:p-4 min-h-0">
        <div className="responsive-grid h-full">
          {previewSlots.map((slot) => {
            const preview = getPreviewForType(slot.type);
            return (
              <div key={slot.type} className="relative group">
                <div className="h-full min-h-[200px] lg:min-h-[250px] border border-border rounded-lg overflow-hidden bg-card hover-lift">
                  {/* Preview Header */}
                  <div className="flex items-center justify-between p-2 border-b border-border bg-secondary/50">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${slot.color}`} />
                      <span className="text-responsive-xs font-medium">{slot.name}</span>
                      {preview && (
                        <Badge variant="secondary" className="text-xs">
                          {preview.status === 'complete' ? 'Ready' : 'Generating...'}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-1">
                      {preview && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handlePreviewClick(preview)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleFullscreen(preview)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Fullscreen className="w-3 h-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Preview Content */}
                  <div className="h-[calc(100%-40px)]">
                    {preview ? (
                      preview.status === 'complete' ? (
                        renderLivePreview(preview)
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <div className="text-center">
                            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                            <p className="text-responsive-xs text-muted-foreground">Generating...</p>
                          </div>
                        </div>
                      )
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                          <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center mb-2">
                            <Code className="w-6 h-6 text-muted-foreground" />
                          </div>
                          <p className="text-responsive-xs text-muted-foreground">Waiting for generation...</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Preview Actions */}
      <div className="p-3 lg:p-4 border-t border-border bg-secondary/50">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
          <div className="flex items-center space-x-2">
            <span className="text-responsive-xs text-muted-foreground" data-testid="text-preview-progress">
              {completedCount}/{totalCount} Complete
            </span>
            <div className="w-16 lg:w-20 bg-border rounded-full h-1">
              <div 
                className="bg-primary h-1 rounded-full transition-all duration-300" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            {autoRefresh && (
              <Badge variant="outline" className="text-xs">
                Auto-refresh
              </Badge>
            )}
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              disabled={completedCount === 0}
              data-testid="button-compare-all"
              className="text-responsive-xs touch-target"
            >
              <span className="hidden sm:inline">Compare All</span>
              <span className="sm:hidden">Compare</span>
            </Button>
            <Button 
              size="sm"
              disabled={completedCount === 0}
              data-testid="button-export-best"
              className="text-responsive-xs touch-target"
            >
              <span className="hidden sm:inline">Export Best</span>
              <span className="sm:hidden">Export</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Preview Detail Dialog */}
      <Dialog open={!!selectedPreview} onOpenChange={() => setSelectedPreview(null)}>
        <DialogContent className="max-w-4xl h-[80vh]">
          <DialogHeader>
            <DialogTitle>Preview: {selectedPreview?.type}</DialogTitle>
          </DialogHeader>
          <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as 'preview' | 'code')}>
            <TabsList>
              <TabsTrigger value="preview">Live Preview</TabsTrigger>
              <TabsTrigger value="code">Source Code</TabsTrigger>
            </TabsList>
            <TabsContent value="preview" className="h-[calc(80vh-120px)]">
              {selectedPreview && renderLivePreview(selectedPreview)}
            </TabsContent>
            <TabsContent value="code" className="h-[calc(80vh-120px)]">
              {selectedPreview && renderCodeView(selectedPreview)}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Fullscreen Preview Dialog */}
      <Dialog open={!!fullscreenPreview} onOpenChange={() => setFullscreenPreview(null)}>
        <DialogContent className="max-w-[95vw] h-[95vh] p-0">
          <div className="h-full">
            {fullscreenPreview && renderLivePreview(fullscreenPreview)}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
