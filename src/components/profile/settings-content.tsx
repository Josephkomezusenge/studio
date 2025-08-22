
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Phone, Lock, Zap, MapPin, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';
import type { Consumer } from '@/services/consumer-data';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';

export function SettingsContent() {
  const [username, setUsername] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const [consumer, setConsumer] = useState<Consumer | null>(null);

  useEffect(() => {
    async function loadData() {
      const userString = localStorage.getItem('user');
      if (userString) {
        const user = JSON.parse(userString);
        const allUsers = JSON.parse(localStorage.getItem('signed_up_users') || '[]');
        const currentUserData = allUsers.find((u: any) => u.username === user.username);
        
        try {
            const response = await fetch(`/api/consumers?name=${encodeURIComponent(user.username)}`);
            if(response.ok) {
                const consumerData = await response.json();
                setConsumer(consumerData || null);
            }
        } catch (error) {
            console.error("Failed to fetch consumer data", error);
        }

        if(currentUserData){
          setUsername(currentUserData.username);
          setPhoneNumber(currentUserData.phoneNumber || '');
        } else {
          // Fallback for seeded users who don't have accounts yet
          setUsername(user.username);
        }
      }
      setLoading(false);
    }
    loadData();
  }, []);
  
  const getStatusBadgeVariant = (status: 'Active' | 'Inactive' | 'Alert' | undefined): 'default' | 'secondary' | 'destructive' => {
        if (!status) return 'secondary';
        switch (status) {
        case 'Active':
            return 'default';
        case 'Inactive':
            return 'secondary';
        case 'Alert':
            return 'destructive';
        default:
            return 'secondary';
        }
    }

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      toast({
        title: "Update Failed",
        description: "New passwords do not match.",
        variant: "destructive",
      });
      return;
    }
    setSaving(true);

    setTimeout(() => {
      const userString = localStorage.getItem('user');
      if (userString) {
        const user = JSON.parse(userString);
        let allUsers = JSON.parse(localStorage.getItem('signed_up_users') || '[]');
        
        const userIndex = allUsers.findIndex((u: any) => u.username === user.username);

        if (userIndex !== -1) {
          allUsers[userIndex] = {
            ...allUsers[userIndex],
            username: username,
            phoneNumber: phoneNumber,
            password: password ? password : allUsers[userIndex].password,
          };

          localStorage.setItem('signed_up_users', JSON.stringify(allUsers));
          
          // Also update the current session
          const updatedUserSession = { ...user, username: username, phoneNumber: phoneNumber };
          localStorage.setItem('user', JSON.stringify(updatedUserSession));

          toast({
            title: "Profile Updated",
            description: "Your account details have been saved.",
          });
        } else {
             // This case handles seeded users who don't have a full account in local storage yet.
            const newUserEntry = {
                username: username,
                phoneNumber: phoneNumber,
                password: password || 'password', // Assign a default or the new one
                meterId: user.meterId,
                location: user.location,
                role: 'consumer'
            };
            allUsers.push(newUserEntry);
            localStorage.setItem('signed_up_users', JSON.stringify(allUsers));
             const updatedUserSession = { ...user, username: username, phoneNumber: phoneNumber };
            localStorage.setItem('user', JSON.stringify(updatedUserSession));

            toast({
                title: "Profile Updated",
                description: "Your account details have been saved.",
            });
        }
      }
      
      setSaving(false);
      // Reset password fields after submission
      setPassword('');
      setConfirmPassword('');
    }, 1500);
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Settings</CardTitle>
        <CardDescription>Manage your personal, security, and account information.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Account Info Display */}
        <div className="space-y-4">
            <h3 className="font-semibold text-lg">Account Information</h3>
            <div className="rounded-lg border p-6 space-y-4">
              <div className="grid grid-cols-2 items-center">
                <div className="flex items-center gap-3 font-medium text-muted-foreground"><Zap className="h-5 w-5" /> Meter ID</div>
                <div className="text-right font-mono">{consumer?.id}</div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 items-center">
                <div className="flex items-center gap-3 font-medium text-muted-foreground"><MapPin className="h-5 w-5" /> Location</div>
                <div className="text-right">{consumer?.location}</div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 items-center">
                <div className="flex items-center gap-3 font-medium text-muted-foreground"><ShieldCheck className="h-5 w-5" /> Account Status</div>
                <div className="text-right">
                  <Badge variant={getStatusBadgeVariant(consumer?.status)}>{consumer?.status}</Badge>
                </div>
              </div>
            </div>
        </div>
        
        <Separator/>

        {/* Edit Form */}
        <form onSubmit={handleUpdate} className="space-y-6">
            <div>
                 <h3 className="font-semibold text-lg">Personal Details</h3>
                 <p className="text-sm text-muted-foreground">Update your username and phone number.</p>
            </div>

            <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="pl-10"
                />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    id="phoneNumber"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Enter your phone number"
                    required
                    className="pl-10"
                />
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
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    id="confirm-password"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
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
