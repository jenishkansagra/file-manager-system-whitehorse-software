import { useState, useEffect } from "react";
import { useStore, FileMetadata, FormDataItem } from "@/lib/store";
import { Folder, File as FileIcon, Upload, Plus, ChevronRight, Download, Trash2, Eye, Edit, Star, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Forms
import { MedicalCampForm } from "./forms/medical-camp-form";
import { PodcastForm } from "./forms/podcast-form";
import { ReportingMeetingForm } from "./forms/reporting-meeting-form";
import { ClientDetailsForm } from "./forms/client-details-form";
import { SupportForm } from "./forms/support-form";
import { RatingForm } from "./forms/rating-form";

interface FileExplorerProps {
  featureId: string;
  allowedActions: {
    upload: boolean;
    delete: boolean;
    download: boolean;
    addData: boolean; // For forms like Podcasts, Medical Camps
  };
}

const YEARS = ["2024", "2025", "2026"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

const DIRECT_VIEW_FEATURES = ['client_details', 'support', 'suggestion', 'rating'];

// Helper to determine accepted file types based on feature
const getAcceptedFileTypes = (featureId: string) => {
  if (featureId === 'reels' || featureId === 'video_shoot') return "video/*";
  if (featureId === 'graphics' || featureId === 'festival_posts') return "image/*";
  if (featureId.includes('report') || featureId === 'agreement') return ".pdf,.doc,.docx,.xls,.xlsx,.csv";
  return "*"; // Default
};

export function FileExplorer({ featureId, allowedActions }: FileExplorerProps) {
  const [path, setPath] = useState<string[]>([]); // [Year, Month]
  const { files, formData, addFile, deleteFile, currentUser, clients, loadFiles, loadFormData, loadClients } = useStore();
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isAddDataOpen, setIsAddDataOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileMetadata | null>(null);

  const isDirectView = DIRECT_VIEW_FEATURES.includes(featureId);

  useEffect(() => {
    loadFiles();
    loadFormData();
    loadClients();
  }, []);

  const [selectedClientId, setSelectedClientId] = useState<string | null>(
    currentUser?.role === 'client' ? currentUser.clientId! : null
  );

  if (!selectedClientId && currentUser?.role !== 'client') {
    return (
      <div className="p-8">
        <h2 className="text-2xl font-bold font-heading mb-6">Select Client</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {clients.map(client => (
            <div 
              key={client.id}
              onClick={() => setSelectedClientId(client.id)}
              className="bg-card hover:bg-secondary/50 border p-6 rounded-xl cursor-pointer transition-all hover:scale-[1.02] shadow-sm hover:shadow-md group"
            >
              <Folder className="w-12 h-12 text-primary/80 mb-4 group-hover:text-primary transition-colors" />
              <h3 className="font-medium text-lg">{client.name}</h3>
              <p className="text-sm text-muted-foreground">{client.folderName}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const currentClient = clients.find(c => c.id === selectedClientId);
  
  // Navigation Handlers
  const handleYearClick = (year: string) => setPath([year]);
  const handleMonthClick = (month: string) => setPath([...path, month]);
  const goBack = () => {
    if (path.length > 0) setPath(path.slice(0, -1));
    else if (currentUser?.role !== 'client') setSelectedClientId(null);
  };

  // Content Rendering
  const currentLevel = isDirectView ? 2 : path.length; 

  // Filter Files/Data for current path
  const currentPathString = isDirectView 
    ? `${currentClient?.folderName}/${featureId}` // No Year/Month
    : `${currentClient?.folderName}/${path[0] || ''}/${path[1] || ''}/${featureId}`;
  
  const currentFiles = files.filter(f => 
    isDirectView 
      ? f.path.startsWith(`${currentClient?.folderName}`) && f.path.endsWith(featureId)
      : f.path === currentPathString
  );
  
  const currentData = formData.filter(f => 
     isDirectView
     ? f.path.startsWith(`${currentClient?.folderName}`) && f.path.includes(featureId) // Only current client's data
     : f.path === currentPathString
  );

  const clientDetails = currentClient?.details;

  const handleFileUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fileInput = form.elements.namedItem('file') as HTMLInputElement;
    const file = fileInput.files?.[0];

    if (file && currentUser) {
      try {
        await addFile({
          name: file.name,
          type: file.type,
          size: `${(file.size / 1024).toFixed(1)} KB`,
          url: URL.createObjectURL(file),
          uploadedBy: {
            name: currentUser.name,
            role: currentUser.role,
            email: currentUser.email
          },
          uploadedAt: new Date().toISOString(),
          path: currentPathString
        });
        setIsUploadOpen(false);
      } catch (error) {
        console.error('Upload failed:', error);
      }
    }
  };

  const handleDownload = (file: FileMetadata) => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header / Breadcrumbs */}
      <div className="p-6 border-b flex items-center justify-between bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {currentUser?.role !== 'client' && (
             <>
               <span 
                 onClick={() => setSelectedClientId(null)} 
                 className="hover:text-primary cursor-pointer hover:underline"
               >
                 Clients
               </span>
               <ChevronRight className="w-4 h-4" />
             </>
          )}
          <span className={cn(path.length === 0 && !isDirectView && "font-semibold text-foreground")}>
            {currentClient?.name}
          </span>
          
          {!isDirectView && path.map((segment, i) => (
            <div key={segment} className="flex items-center gap-2">
              <ChevronRight className="w-4 h-4" />
              <span 
                onClick={() => setPath(path.slice(0, i + 1))}
                className={cn(
                  "cursor-pointer hover:text-primary hover:underline",
                  i === path.length - 1 && "font-semibold text-foreground pointer-events-none no-underline"
                )}
              >
                {segment}
              </span>
            </div>
          ))}
          
          {isDirectView && (
             <div className="flex items-center gap-2">
              <ChevronRight className="w-4 h-4" />
              <span className="font-semibold text-foreground">{featureId.replace('_', ' ')}</span>
             </div>
          )}
        </div>

        {currentLevel === 2 && (
          <div className="flex gap-2">
            {allowedActions.addData && (
              <Button onClick={() => setIsAddDataOpen(true)} variant={featureId === 'client_details' && clientDetails ? "outline" : "default"} className="gap-2">
                {featureId === 'client_details' && clientDetails ? <Edit className="w-4 h-4"/> : <Plus className="w-4 h-4" />}
                {featureId === 'client_details' ? (clientDetails ? "Edit Details" : "Add Details") : "Add Entry"}
              </Button>
            )}
            {allowedActions.upload && (
              <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Upload className="w-4 h-4" />
                    Upload File
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Upload File</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleFileUpload} className="space-y-4">
                    <div>
                      <Label htmlFor="file">Select File</Label>
                      <Input 
                        id="file" 
                        name="file" 
                        type="file" 
                        accept={getAcceptedFileTypes(featureId)}
                        required 
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Accepted: {getAcceptedFileTypes(featureId) === '*' ? 'All files' : getAcceptedFileTypes(featureId)}
                      </p>
                    </div>
                    <Button type="submit" className="w-full">Upload</Button>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6 overflow-y-auto bg-background/50">
        <AnimatePresence mode="wait">
          {currentLevel === 0 && (
            <motion.div 
              key="years"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
            >
              {YEARS.map(year => (
                <div 
                  key={year}
                  onClick={() => handleYearClick(year)}
                  className="bg-card hover:bg-secondary/50 border p-6 rounded-xl cursor-pointer transition-all hover:scale-[1.02] shadow-sm hover:shadow-md group flex flex-col items-center justify-center text-center h-40"
                >
                  <Folder className="w-12 h-12 text-blue-500/80 mb-3 group-hover:text-blue-500 transition-colors" />
                  <span className="font-heading font-bold text-xl">{year}</span>
                </div>
              ))}
            </motion.div>
          )}

          {currentLevel === 1 && (
            <motion.div 
              key="months"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            >
              {MONTHS.map(month => (
                <div 
                  key={month}
                  onClick={() => handleMonthClick(month)}
                  className="bg-card hover:bg-secondary/50 border p-4 rounded-xl cursor-pointer transition-all hover:scale-[1.02] shadow-sm hover:shadow-md group flex flex-col items-center justify-center text-center h-32"
                >
                  <Folder className="w-10 h-10 text-yellow-500/80 mb-2 group-hover:text-yellow-500 transition-colors" />
                  <span className="font-medium">{month}</span>
                </div>
              ))}
            </motion.div>
          )}

          {currentLevel === 2 && (
            <motion.div 
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              
              {/* Special View for Client Details */}
              {featureId === 'client_details' && clientDetails && (
                <div className="bg-card border rounded-xl p-8 shadow-sm max-w-4xl mx-auto">
                    <div className="flex items-start gap-6">
                        <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center text-3xl font-bold text-primary overflow-hidden">
                            {clientDetails.logo ? <img src={clientDetails.logo} className="w-full h-full object-cover"/> : clientDetails.doctorName?.[0]}
                        </div>
                        <div className="flex-1 space-y-4">
                            <div>
                                <h2 className="text-2xl font-bold font-heading">{clientDetails.doctorName}</h2>
                                <p className="text-muted-foreground">{clientDetails.speciality}</p>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h4 className="text-sm font-semibold text-muted-foreground uppercase mb-2">Contact</h4>
                                    <p>{clientDetails.contactNos}</p>
                                    <p>{currentClient?.email}</p>
                                    <a href={clientDetails.website} target="_blank" className="text-primary hover:underline">{clientDetails.website}</a>
                                </div>
                                <div>
                                    <h4 className="text-sm font-semibold text-muted-foreground uppercase mb-2">Address</h4>
                                    <p className="whitespace-pre-wrap">{clientDetails.address}</p>
                                </div>
                            </div>

                             <div>
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase mb-2">Services</h4>
                                <p className="whitespace-pre-wrap">{clientDetails.services}</p>
                            </div>
                        </div>
                    </div>
                </div>
              )}

              {/* Files Section */}
              {currentFiles.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Files</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {currentFiles.map(file => (
                      <div key={file.id} className="bg-card border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
                        {/* Thumbnail Preview Area */}
                        <div className="aspect-video bg-secondary/30 flex items-center justify-center relative overflow-hidden">
                          {file.type.startsWith('image/') ? (
                            <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                          ) : file.type.startsWith('video/') ? (
                             <video src={file.url} className="w-full h-full object-cover" />
                          ) : (
                            <FileIcon className="w-12 h-12 text-muted-foreground" />
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                             {allowedActions.download && (
                               <Button 
                                 size="icon" 
                                 variant="secondary" 
                                 className="h-8 w-8 rounded-full"
                                 onClick={() => handleDownload(file)}
                               >
                                 <Download className="w-4 h-4" />
                               </Button>
                             )}
                             <Button 
                                size="icon" 
                                variant="secondary" 
                                className="h-8 w-8 rounded-full"
                                onClick={() => setPreviewFile(file)}
                             >
                               <Eye className="w-4 h-4" />
                             </Button>
                          </div>
                        </div>
                        
                        {/* Metadata */}
                        <div className="p-3">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <p className="font-medium text-sm truncate" title={file.name}>{file.name}</p>
                            {allowedActions.delete && (
                              <button 
                                onClick={async () => {
                                  try {
                                    await deleteFile(file.id);
                                  } catch (error) {
                                    console.error('Delete failed:', error);
                                  }
                                }}
                                className="text-muted-foreground hover:text-destructive transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>{file.size}</span>
                                <span>{format(new Date(file.uploadedAt), 'MMM d, yyyy')}</span>
                            </div>
                            <div className="pt-2 mt-2 border-t text-xs">
                              <span className="text-muted-foreground">Uploaded by: </span>
                              <span className="font-medium text-foreground">{file.uploadedBy.name}</span>
                              <span className="text-muted-foreground ml-1">({file.uploadedBy.email})</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Data Section */}
              {currentData.length > 0 && featureId !== 'client_details' && (
                <div>
                   <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Data Entries</h3>
                   <div className="space-y-3">
                     {currentData.map(item => (
                       <div key={item.id} className="bg-card border p-4 rounded-lg shadow-sm">
                          <div className="flex justify-between items-start mb-2">
                            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium uppercase">{item.type.replace('_', ' ')}</span>
                            <span className="text-xs text-muted-foreground">{format(new Date(item.submittedAt), 'PP p')}</span>
                          </div>
                          
                          {/* Rating Specific View */}
                          {item.type === 'rating' ? (
                              <div className="grid grid-cols-2 gap-4">
                                  {Object.entries(item.data).map(([key, val]) => (
                                      <div key={key} className="flex justify-between items-center border-b pb-1">
                                          <span className="capitalize text-sm font-medium">{key.replace('_', ' ')}</span>
                                          <div className="flex text-yellow-400">
                                              {[...Array(5)].map((_, i) => (
                                                  <Star key={i} className={cn("w-4 h-4", i < (val as number) ? "fill-current" : "text-gray-200 fill-none")} />
                                              ))}
                                          </div>
                                      </div>
                                  ))}
                              </div>
                          ) : (
                              <pre className="text-sm bg-secondary/50 p-3 rounded-md overflow-x-auto whitespace-pre-wrap font-sans">
                                {JSON.stringify(item.data, null, 2)}
                              </pre>
                          )}

                          <p className="text-xs text-muted-foreground mt-2 pt-2 border-t">Submitted by {item.submittedBy.name}</p>
                       </div>
                     ))}
                   </div>
                </div>
              )}

              {currentFiles.length === 0 && currentData.length === 0 && (!clientDetails || featureId !== 'client_details') && (
                <div className="text-center py-20 text-muted-foreground">
                  <Folder className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p>No files or data in this section yet.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* File Preview Modal */}
      <Dialog open={!!previewFile} onOpenChange={(open) => !open && setPreviewFile(null)}>
        <DialogContent className="max-w-4xl w-full h-[80vh] flex flex-col p-0 overflow-hidden bg-black/90 border-none text-white">
             <div className="absolute top-4 right-4 z-50">
                 <Button variant="ghost" size="icon" onClick={() => setPreviewFile(null)} className="text-white hover:bg-white/20 rounded-full">
                     <X className="w-6 h-6" />
                 </Button>
             </div>
             <div className="flex-1 flex items-center justify-center overflow-auto p-4">
                 {previewFile?.type.startsWith('image/') ? (
                     <img src={previewFile.url} alt={previewFile.name} className="max-w-full max-h-full object-contain" />
                 ) : previewFile?.type.startsWith('video/') ? (
                     <video src={previewFile.url} controls className="max-w-full max-h-full" />
                 ) : (
                     <div className="text-center">
                         <FileIcon className="w-24 h-24 mx-auto mb-4 opacity-50" />
                         <p className="text-xl font-medium">{previewFile?.name}</p>
                         <p className="text-sm opacity-70 mt-2">Preview not available for this file type.</p>
                         <Button onClick={() => handleDownload(previewFile!)} className="mt-6" variant="secondary">
                             Download to View
                         </Button>
                     </div>
                 )}
             </div>
             <div className="p-4 bg-black/50 backdrop-blur-sm flex justify-between items-center">
                 <div>
                     <p className="font-medium">{previewFile?.name}</p>
                     <p className="text-sm opacity-70">{previewFile?.size} • Uploaded by {previewFile?.uploadedBy.name}</p>
                 </div>
                 {allowedActions.download && (
                     <Button onClick={() => handleDownload(previewFile!)} variant="outline" className="text-black border-white/20 hover:bg-white hover:text-black">
                         <Download className="w-4 h-4 mr-2" /> Download
                     </Button>
                 )}
             </div>
        </DialogContent>
      </Dialog>

      {/* Add Data Dialogs */}
      <Dialog open={isAddDataOpen} onOpenChange={setIsAddDataOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
                {featureId === 'client_details' ? (clientDetails ? "Edit Client Details" : "Add Client Details") : "Add New Entry"}
            </DialogTitle>
          </DialogHeader>
          
          {featureId === 'medical_camps' && (
            <MedicalCampForm onSubmit={() => setIsAddDataOpen(false)} path={currentPathString} />
          )}
          {featureId === 'podcasts' && (
            <PodcastForm onSubmit={() => setIsAddDataOpen(false)} path={currentPathString} />
          )}
          {featureId === 'reporting_meeting' && (
            <ReportingMeetingForm onSubmit={() => setIsAddDataOpen(false)} path={currentPathString} />
          )}
           {featureId === 'client_details' && (
            <ClientDetailsForm onSubmit={() => setIsAddDataOpen(false)} clientId={currentClient?.id!} />
          )}
           {featureId === 'support' && (
            <SupportForm onSubmit={() => setIsAddDataOpen(false)} path={currentPathString} />
          )}
          {featureId === 'suggestion' && (
            <SupportForm onSubmit={() => setIsAddDataOpen(false)} path={currentPathString} /> 
          )}
           {featureId === 'rating' && (
            <RatingForm onSubmit={() => setIsAddDataOpen(false)} path={currentPathString} />
          )}
          {/* Default fallback if no specific form */}
          {!['medical_camps', 'podcasts', 'reporting_meeting', 'client_details', 'support', 'suggestion', 'rating'].includes(featureId) && (
            <div className="text-center py-10">No data form configured for this section.</div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
