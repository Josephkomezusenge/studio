
"use client";

import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Incident, updateIncident, IncidentResolution } from '@/services/consumer-data';
import { Camera, CheckCircle, FileText, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';
import { addActivity } from '@/services/user-data';
import { Separator } from '../ui/separator';

interface IncidentReportDialogProps {
  incident: Incident | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateIncident: (updatedIncident: Incident) => void;
}

export function IncidentReportDialog({ incident, isOpen, onClose, onUpdateIncident }: IncidentReportDialogProps) {
  const [resolutionDetails, setResolutionDetails] = useState('');
  const [beforePhoto, setBeforePhoto] = useState<string | null>(null);
  const [afterPhoto, setAfterPhoto] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const beforePhotoInputRef = useRef<HTMLInputElement>(null);
  const afterPhotoInputRef = useRef<HTMLInputElement>(null);
  const [currentUser, setCurrentUser] = useState('');

  useEffect(() => {
    const userString = localStorage.getItem('user');
    if (userString) {
      setCurrentUser(JSON.parse(userString).username);
    }
    if (incident && isOpen) {
        setResolutionDetails(incident.resolution?.details || '');
        setBeforePhoto(incident.resolution?.beforePhotoUrl || null);
        setAfterPhoto(incident.resolution?.afterPhotoUrl || null);
    }
  }, [incident, isOpen]);
  
  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'before' | 'after') => {
    if (event.target.files && event.target.files[0]) {
        const file = event.target.files[0];
        const reader = new FileReader();
        reader.onloadend = () => {
            const dataUrl = reader.result as string;
            if (type === 'before') {
                setBeforePhoto(dataUrl);
            } else {
                setAfterPhoto(dataUrl);
            }
        };
        reader.readAsDataURL(file);
    }
  };


  const handleSubmitReport = async () => {
    if (!resolutionDetails || !beforePhoto || !afterPhoto || !incident) {
        toast({
            title: "Incomplete Report",
            description: "Please fill in all fields and upload both photos.",
            variant: "destructive",
        });
        return;
    }
    setIsSubmitting(true);
    
    const resolutionData: IncidentResolution = {
        details: resolutionDetails,
        beforePhotoUrl: beforePhoto,
        afterPhotoUrl: afterPhoto
    };

    const updatedIncidentData: Partial<Incident> = {
        status: 'Resolved',
        resolution: resolutionData,
        resolutionDate: new Date().toISOString()
    }
    
    try {
        const updated = await updateIncident(incident.id, updatedIncidentData);
        onUpdateIncident(updated);
        
        await addActivity({
            user: currentUser,
            action: 'Submitted Report',
            details: `Submitted resolution report for case ${incident.id}`
        });

        toast({
            title: "Report Submitted",
            description: `Case ${incident.id} has been marked as resolved.`,
        });
        
        onClose();
    } catch (error) {
        toast({
            title: "Submission Failed",
            description: "Could not save the report. Please try again.",
            variant: "destructive",
        })
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const handleClose = () => {
    onClose();
  };

  if (!incident) return null;

  const isResolved = incident.status === 'Resolved';

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Incident Report: {incident.id}</DialogTitle>
          <DialogDescription>
            {isResolved ? "Viewing the resolution report." : "File your resolution report for this incident."}
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-4 space-y-6">
            {/* Original Report */}
            <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-2"><FileText className="text-primary"/> Original Incident Details</h3>
                <div className="p-4 bg-muted rounded-lg space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                       <div><strong className="text-muted-foreground">Consumer:</strong> {incident.consumerName}</div>
                       <div><strong className="text-muted-foreground">Location:</strong> {incident.location}</div>
                       <div><strong className="text-muted-foreground">Meter ID:</strong> {incident.meterId}</div>
                       <div><strong className="text-muted-foreground">Date Reported:</strong> {incident.date}</div>
                    </div>
                     <Separator />
                    <div>
                        <Label htmlFor="report">Initial Report from Dispatch</Label>
                        <Textarea id="report" readOnly value={incident.report} rows={4} className="bg-background" />
                    </div>
                </div>
            </div>

            {/* Resolution Section */}
            <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-2">
                    <CheckCircle className={isResolved ? "text-green-500" : "text-primary"}/> 
                    Technician's Report
                </h3>
                 <div className="p-4 border rounded-lg space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="resolution-details">Final Report & Actions Taken</Label>
                        <Textarea 
                            id="resolution-details"
                            placeholder="Describe the issue you found, the actions you took to resolve it, and the final state of the equipment."
                            value={resolutionDetails}
                            onChange={(e) => setResolutionDetails(e.target.value)}
                            rows={6}
                            readOnly={isResolved}
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Before Photo */}
                        <div className="space-y-2">
                             <Label>Before Photo</Label>
                             <div className="relative w-full aspect-video rounded-md overflow-hidden bg-muted flex items-center justify-center">
                                {beforePhoto ? (
                                    <Image src={beforePhoto} alt="Before resolution" layout="fill" objectFit="cover" data-ai-hint="damaged meter" />
                                ) : (
                                    <div className="text-center text-muted-foreground">
                                        <Camera className="mx-auto h-12 w-12" />
                                        <p>Upload a photo of the initial state.</p>
                                    </div>
                                )}
                             </div>
                             {!isResolved && (
                                <>
                                 <input 
                                     type="file" 
                                     accept="image/*" 
                                     ref={beforePhotoInputRef} 
                                     onChange={(e) => handlePhotoUpload(e, 'before')}
                                     className="hidden"
                                 />
                                 <Button variant="outline" className="w-full" onClick={() => beforePhotoInputRef.current?.click()}>
                                    <Upload className="mr-2 h-4 w-4"/> Upload Before Photo
                                 </Button>
                                </>
                             )}
                        </div>
                         {/* After Photo */}
                        <div className="space-y-2">
                             <Label>After Photo</Label>
                             <div className="relative w-full aspect-video rounded-md overflow-hidden bg-muted flex items-center justify-center">
                                {afterPhoto ? (
                                    <Image src={afterPhoto} alt="After resolution" layout="fill" objectFit="cover" data-ai-hint="repaired meter" />
                                ) : (
                                    <div className="text-center text-muted-foreground">
                                        <Camera className="mx-auto h-12 w-12" />
                                        <p>Upload a photo of the final state.</p>
                                    </div>
                                )}
                             </div>
                             {!isResolved && (
                                <>
                                 <input 
                                     type="file" 
                                     accept="image/*" 
                                     ref={afterPhotoInputRef} 
                                     onChange={(e) => handlePhotoUpload(e, 'after')}
                                     className="hidden"
                                 />
                                  <Button variant="outline" className="w-full" onClick={() => afterPhotoInputRef.current?.click()}>
                                    <Upload className="mr-2 h-4 w-4"/> Upload After Photo
                                  </Button>
                                </>
                             )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <DialogFooter className="border-t pt-4">
          <Button variant="outline" onClick={handleClose}>
            Close
          </Button>
           {!isResolved && (
             <Button onClick={handleSubmitReport} disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Final Report & Resolve'}
              </Button>
           )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
