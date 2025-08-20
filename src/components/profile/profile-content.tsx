
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { User, Mail, Phone, MapPin } from "lucide-react";

export function ProfileContent() {
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-primary">
                My Profile
            </h1>
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Avatar className="h-20 w-20 border-2 border-primary">
                           <AvatarImage src="https://i.pravatar.cc/150?u=a042581f4e29026704d" data-ai-hint="profile person" />
                           <AvatarFallback>KC</AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="text-2xl">Kweza Consumer</CardTitle>
                            <CardDescription>Update your personal details and account settings.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg">Personal Information</h3>
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input id="name" defaultValue="Kweza Consumer" className="pl-10" />
                            </div>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input id="email" type="email" defaultValue="consumer@kweza.com" className="pl-10" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input id="phone" type="tel" defaultValue="+250 788 123 456" className="pl-10" />
                            </div>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="location">Location</Label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input id="location" defaultValue="Kacyiru Sector, Kigali" className="pl-10" />
                            </div>
                        </div>
                    </div>
                    <div className="space-y-4">
                         <h3 className="font-semibold text-lg">Account Settings</h3>
                         <div className="space-y-2">
                            <Label htmlFor="meterId">Meter ID</Label>
                            <Input id="meterId" defaultValue="CON-001" readOnly disabled />
                         </div>
                         <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input id="username" defaultValue="consumer" />
                         </div>
                          <div className="space-y-2">
                            <Label>Change Password</Label>
                            <Input type="password" placeholder="Current Password" />
                            <Input type="password" placeholder="New Password" />
                            <Input type="password" placeholder="Confirm New Password" />
                         </div>
                    </div>
                </CardContent>
                <CardContent>
                    <Button>Save Changes</Button>
                </CardContent>
            </Card>
        </div>
    )
}
