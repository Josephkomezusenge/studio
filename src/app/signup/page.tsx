
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Zap, User, Gauge, Phone, Lock, MapPin, Eye, EyeOff, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';
import { addConsumerToFirestore } from '@/services/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function SignupPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [meterId, setMeterId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const validatePassword = (password: string) => {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    return hasUpperCase && hasNumber && hasSpecialChar;
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({
        title: "Signup Failed",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      return;
    }

    if (!validatePassword(password)) {
       toast({
        title: "Password Not Strong Enough",
        description: "Password must include at least one uppercase letter, one number, and one special character.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
        // Check for duplicate username or meterId
        const consumersRef = collection(db, "consumers");
        const usernameQuery = query(consumersRef, where("username", "==", username));
        const meterIdQuery = query(consumersRef, where("meterId", "==", meterId));

        const [usernameSnapshot, meterIdSnapshot] = await Promise.all([
            getDocs(usernameQuery),
            getDocs(meterIdQuery),
        ]);

        if (!usernameSnapshot.empty) {
            toast({
                title: "Signup Failed",
                description: "This username is already taken. Please choose another one.",
                variant: "destructive",
            });
            setLoading(false);
            return;
        }

        if (!meterIdSnapshot.empty) {
            toast({
                title: "Signup Failed",
                description: "This meter ID is already registered. Please check the ID and try again.",
                variant: "destructive",
            });
            setLoading(false);
            return;
        }

        // Save to Firestore, which is our primary database for consumers
        const firestoreResult = await addConsumerToFirestore({
          username,
          meterId,
          phoneNumber,
          location,
          role: 'consumer',
        });

        if (firestoreResult.success) {
          // Also save user credentials to localStorage for login simulation
          const existingUsers = JSON.parse(localStorage.getItem('signed_up_users') || '[]');
          const newUser = { username, password, meterId, phoneNumber, location, role: 'consumer' };
          existingUsers.push(newUser);
          localStorage.setItem('signed_up_users', JSON.stringify(existingUsers));

          toast({
            title: "Account Created",
            description: "You can now log in with your new credentials.",
          });
          router.push('/login');
        } else {
          throw new Error(firestoreResult.error || "Could not create your account.");
        }
    } catch (error) {
        toast({
            title: "Signup Failed",
            description: (error instanceof Error) ? error.message : "An unknown error occurred. Please try again.",
            variant: "destructive",
        });
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md relative">
        <div className="absolute top-4 right-4">
            <ThemeToggle />
        </div>
        <CardHeader className="text-center pt-12">
           <div className="flex justify-center items-center gap-2 mb-2">
                <Zap className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-bold">Kweza Power</h1>
            </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your desired username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="meterId">Meter ID</Label>
               <div className="relative">
                <Gauge className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="meterId"
                  type="text"
                  placeholder="Enter your meter ID"
                  value={meterId}
                  onChange={(e) => setMeterId(e.target.value)}
                  required
                  className="pl-10"
                />
              </div>
            </div>
             <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="location"
                  type="text"
                  placeholder="e.g., Kacyiru, Kigali"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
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
                  placeholder="Enter your phone number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pl-10 pr-10"
                  aria-describedby="password-hint"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p id="password-hint" className="text-xs text-muted-foreground">
                Must include an uppercase letter, a number, and a special character.
              </p>
            </div>
             <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <div className="relative">
                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Select defaultValue="consumer" disabled>
                        <SelectTrigger className="pl-10">
                            <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="consumer">Consumer</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
             <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating Account...' : 'Sign Up'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center text-sm">
          <p>
            Already have an account?{" "}
            <Link href="/login" className="underline text-primary">
              Login
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

    