
"use client";

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Lock, Wrench } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';
import { getTechnicianByName, updateTechnician, Technician } from '@/services/technician-data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Separator } from '../ui/separator';

interface TechnicianSettingsProps {
    technicianName: string;
}

export function TechnicianSettings({ technicianName }: TechnicianSettingsProps) {
  const [technician, setTechnician] = useState<Technician | null>(null);
  const [formData, setFormData] = useState({
      name: '',
      specialization: 'General' as Technician['specialization'],
      password: '',
      confirmPassword: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    async function loadData() {
        if(!technicianName) return;
        setLoading(true);
        const techData = await getTechnicianByName(technicianName);
        if (techData) {
            setTechnician(techData);
            setFormData({
                name: techData.name,
                specialization: techData.specialization,
                password: '',
                confirmPassword: ''
            });
        }
        setLoading(false);
    }
    loadData();
  }, [technicianName]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({...prev, [name]: value}));
  }
  
   const handleSelectChange = (value: Technician['specialization']) => {
    setFormData(prev => ({ ...prev, specialization: value }));
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!technician) return;
    if (formData.password && formData.password !== formData.confirmPassword) {
      toast({
        title: "Update Failed",
        description: "New passwords do not match.",
        variant: "destructive",
      });
      return;
    }
    setSaving(true);
    
    try {
        const updates: Partial<Technician> = {
            name: formData.name,
            specialization: formData.specialization,
        };
        if(formData.password) {
            updates.password = formData.password;
        }

        await updateTechnician(technician.id, updates);
        
        toast({
            title: "Profile Updated",
            description: "Your account details have been saved.",
        });

        // Also update user in local storage if name changed
        if (technician.name !== formData.name) {
             const userString = localStorage.getItem('user');
             if (userString) {
                const user = JSON.parse(userString);
                user.username = formData.name;
                localStorage.setItem('user', JSON.stringify(user));
             }
        }
    } catch (error) {
         toast({
            title: "Update Failed",
            description: "Could not save your details. Please try again.",
            variant: "destructive",
        });
    } finally {
        setSaving(false);
        setFormData(prev => ({...prev, password: '', confirmPassword: ''}));
    }
  };

  if (loading) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
                <CardDescription>Update your account information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-32" />
            </CardContent>
        </Card>
    )
  }
  
  if(!technician) {
      return (
          <Card>
              <CardHeader>
                  <CardTitle>Error</CardTitle>
              </CardHeader>
              <CardContent>
                  <p>Could not load technician details.</p>
              </CardContent>
          </Card>
      )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Technician Profile Settings</CardTitle>
        <CardDescription>Manage your personal, security, and professional information.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleUpdate} className="space-y-6">
            <div>
                 <h3 className="font-semibold text-lg">Personal Details</h3>
                 <p className="text-sm text-muted-foreground">Update your name and specialization.</p>
            </div>

            <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="pl-10"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="specialization">Specialization</Label>
                 <div className="relative">
                    <Wrench className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Select value={formData.specialization} onValueChange={handleSelectChange}>
                        <SelectTrigger className="pl-10">
                            <SelectValue placeholder="Select a specialization" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="General">General</SelectItem>
                            <SelectItem value="Metering">Metering</SelectItem>
                            <SelectItem value="Network">Network</SelectItem>
                            <SelectItem value="High-Voltage">High-Voltage</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            
            <Separator/>

            <div>
                <h3 className="font-semibold text-lg">Security</h3>
                <p className="text-sm text-muted-foreground">
                    Only fill in the password fields below if you want to change your current password.
                </p>
            </div>

            <div className="space-y-2">
                <Label htmlFor="password">New Password</Label>
                <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={handleInputChange}
                        className="pl-10"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        className="pl-10"
                    />
                </div>
            </div>
            
            <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
            </Button>
        </form>
      </CardContent>
    </Card>
  );
}

