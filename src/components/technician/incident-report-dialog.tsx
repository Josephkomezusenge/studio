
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

const translations = {
    en: {
        title: "Incident Report",
        descriptionViewing: "Viewing the resolution report.",
        descriptionFiling: "File your resolution report for this incident.",
        originalTitle: "Original Incident Details",
        consumer: "Consumer",
        location: "Location",
        meterId: "Meter ID",
        dateReported: "Date Reported",
        initialReport: "Initial Report from Dispatch",
        technicianReportTitle: "Technician's Report",
        finalReportLabel: "Final Report & Actions Taken",
        finalReportPlaceholder: "Describe the issue you found, the actions you took to resolve it, and the final state of the equipment.",
        beforePhotoLabel: "Before Photo",
        beforePhotoPlaceholder: "Upload a photo of the initial state.",
        uploadBefore: "Upload Before Photo",
        afterPhotoLabel: "After Photo",
        afterPhotoPlaceholder: "Upload a photo of the final state.",
        uploadAfter: "Upload After Photo",
        close: "Close",
        submit: "Submit Final Report & Resolve",
        submitting: "Submitting...",
        incompleteToast: "Incomplete Report",
        incompleteToastDesc: "Please fill in all fields and upload both photos.",
        successToast: "Report Submitted",
        successToastDesc: "has been marked as resolved.",
        failToast: "Submission Failed",
        failToastDesc: "Could not save the report. Please try again.",
    },
    fr: {
        title: "Rapport d'Incident",
        descriptionViewing: "Consultation du rapport de résolution.",
        descriptionFiling: "Soumettez votre rapport de résolution pour cet incident.",
        originalTitle: "Détails de l'Incident Original",
        consumer: "Consommateur",
        location: "Emplacement",
        meterId: "ID du Compteur",
        dateReported: "Date de Signalement",
        initialReport: "Rapport Initial du Dispatch",
        technicianReportTitle: "Rapport du Technicien",
        finalReportLabel: "Rapport Final & Actions Prises",
        finalReportPlaceholder: "Décrivez le problème que vous avez trouvé, les actions que vous avez prises pour le résoudre et l'état final de l'équipement.",
        beforePhotoLabel: "Photo Avant",
        beforePhotoPlaceholder: "Téléchargez une photo de l'état initial.",
        uploadBefore: "Télécharger Photo Avant",
        afterPhotoLabel: "Photo Après",
        afterPhotoPlaceholder: "Téléchargez une photo de l'état final.",
        uploadAfter: "Télécharger Photo Après",
        close: "Fermer",
        submit: "Soumettre le Rapport Final & Résoudre",
        submitting: "Envoi...",
        incompleteToast: "Rapport Incomplet",
        incompleteToastDesc: "Veuillez remplir tous les champs et télécharger les deux photos.",
        successToast: "Rapport Soumis",
        successToastDesc: "a été marqué comme résolu.",
        failToast: "Échec de la Soumission",
        failToastDesc: "Impossible d'enregistrer le rapport. Veuillez réessayer.",
    },
    rw: {
        title: "Raporo y'Ikibazo",
        descriptionViewing: "Kureba raporo y'igisubizo.",
        descriptionFiling: "Tanga raporo y'igisubizo cy'iki kibazo.",
        originalTitle: "Amakuru y'Ikibazo Cyabaye",
        consumer: "Umufatabuguzi",
        location: "Aho biherereye",
        meterId: "Nimero ya Metero",
        dateReported: "Itariki Cyamenyekaniyeko",
        initialReport: "Raporo y'Ibanze y'uwakiriye ikibazo",
        technicianReportTitle: "Raporo ya Tekinisiye",
        finalReportLabel: "Raporo ya Nyuma n'Ibyakozwe",
        finalReportPlaceholder: "Sobanura ikibazo wasanze, ibyo wakoze kugira ngo ugikemure, n'uko ibikoresho bisigaye bimeze.",
        beforePhotoLabel: "Ifoto ya Mbere",
        beforePhotoPlaceholder: "Ongeramo ifoto y'uko byari bimeze mbere.",
        uploadBefore: "Ongeramo Ifoto ya Mbere",
        afterPhotoLabel: "Ifoto ya Nyuma",
        afterPhotoPlaceholder: "Ongeramo ifoto y'uko bimeze nyuma.",
        uploadAfter: "Ongeramo Ifoto ya Nyuma",
        close: "Funga",
        submit: "Tanga Raporo & Kemura",
        submitting: "Kohereza...",
        incompleteToast: "Raporo ntiruzuye",
        incompleteToastDesc: "Nyamunekauzuza imyanya yose kandi wongeremo amafoto yombi.",
        successToast: "Raporo yoherejwe",
        successToastDesc: "cyakemuwe.",
        failToast: "Kwohereza Byanze",
        failToastDesc: "Ntibishoboye kubika raporo. Nyamuneka ongera ugerageze.",
    }
};


interface IncidentReportDialogProps {
  incident: Incident | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateIncident: (updatedIncident: Incident) => void;
  language?: 'en' | 'fr' | 'rw';
}

export function IncidentReportDialog({ incident, isOpen, onClose, onUpdateIncident, language = 'en' }: IncidentReportDialogProps) {
  const [resolutionDetails, setResolutionDetails] = useState('');
  const [beforePhoto, setBeforePhoto] = useState<string | null>(null);
  const [afterPhoto, setAfterPhoto] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const beforePhotoInputRef = useRef<HTMLInputElement>(null);
  const afterPhotoInputRef = useRef<HTMLInputElement>(null);
  const [currentUser, setCurrentUser] = useState('');
  const t = translations[language];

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
            title: t.incompleteToast,
            description: t.incompleteToastDesc,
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
            title: t.successToast,
            description: `Case ${incident.id} ${t.successToastDesc}`,
        });
        
        onClose();
    } catch (error) {
        toast({
            title: t.failToast,
            description: t.failToastDesc,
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
          <DialogTitle>{t.title}: {incident.id}</DialogTitle>
          <DialogDescription>
            {isResolved ? t.descriptionViewing : t.descriptionFiling}
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-4 space-y-6">
            {/* Original Report */}
            <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-2"><FileText className="text-primary"/> {t.originalTitle}</h3>
                <div className="p-4 bg-muted rounded-lg space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                       <div><strong className="text-muted-foreground">{t.consumer}:</strong> {incident.consumerName}</div>
                       <div><strong className="text-muted-foreground">{t.location}:</strong> {incident.location}</div>
                       <div><strong className="text-muted-foreground">{t.meterId}:</strong> {incident.meterId}</div>
                       <div><strong className="text-muted-foreground">{t.dateReported}:</strong> {incident.date}</div>
                    </div>
                     <Separator />
                    <div>
                        <Label htmlFor="report">{t.initialReport}</Label>
                        <Textarea id="report" readOnly value={incident.report} rows={4} className="bg-background" />
                    </div>
                </div>
            </div>

            {/* Resolution Section */}
            <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-2">
                    <CheckCircle className={isResolved ? "text-green-500" : "text-primary"}/> 
                    {t.technicianReportTitle}
                </h3>
                 <div className="p-4 border rounded-lg space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="resolution-details">{t.finalReportLabel}</Label>
                        <Textarea 
                            id="resolution-details"
                            placeholder={t.finalReportPlaceholder}
                            value={resolutionDetails}
                            onChange={(e) => setResolutionDetails(e.target.value)}
                            rows={6}
                            readOnly={isResolved}
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Before Photo */}
                        <div className="space-y-2">
                             <Label>{t.beforePhotoLabel}</Label>
                             <div className="relative w-full aspect-video rounded-md overflow-hidden bg-muted flex items-center justify-center">
                                {beforePhoto ? (
                                    <Image src={beforePhoto} alt="Before resolution" layout="fill" objectFit="cover" data-ai-hint="damaged meter" />
                                ) : (
                                    <div className="text-center text-muted-foreground">
                                        <Camera className="mx-auto h-12 w-12" />
                                        <p>{t.beforePhotoPlaceholder}</p>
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
                                    <Upload className="mr-2 h-4 w-4"/> {t.uploadBefore}
                                 </Button>
                                </>
                             )}
                        </div>
                         {/* After Photo */}
                        <div className="space-y-2">
                             <Label>{t.afterPhotoLabel}</Label>
                             <div className="relative w-full aspect-video rounded-md overflow-hidden bg-muted flex items-center justify-center">
                                {afterPhoto ? (
                                    <Image src={afterPhoto} alt="After resolution" layout="fill" objectFit="cover" data-ai-hint="repaired meter" />
                                ) : (
                                    <div className="text-center text-muted-foreground">
                                        <Camera className="mx-auto h-12 w-12" />
                                        <p>{t.afterPhotoPlaceholder}</p>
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
                                    <Upload className="mr-2 h-4 w-4"/> {t.uploadAfter}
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
            {t.close}
          </Button>
           {!isResolved && (
             <Button onClick={handleSubmitReport} disabled={isSubmitting}>
                {isSubmitting ? t.submitting : t.submit}
              </Button>
           )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
