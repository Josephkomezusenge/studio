
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Zap, User, Lock, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';
import { getConsumerByName } from '@/services/consumer-data';
import { getTechnicianByName } from '@/services/technician-data';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Hardcoded admin/dispatch/technician/consumer logins
    if (username === 'dispatch@123' && password === '@Reg123') {
      localStorage.setItem('user', JSON.stringify({ username: 'REG Dispatch', role: 'dispatch' }));
      toast({ title: "Login Successful", description: "Welcome back, REG Dispatch!" });
      router.push('/');
      setLoading(false);
      return;
    } 
    if (username === 'admin123' && password === '@admin123') {
      localStorage.setItem('user', JSON.stringify({ username: 'Admin', role: 'admin' }));
      toast({ title: "Login Successful", description: "Welcome back, Admin!" });
      router.push('/admin');
      setLoading(false);
      return;
    } 
    if (username === 'technician@1234' && password === '@Technician1234') {
      localStorage.setItem('user', JSON.stringify({ username: 'technician@1234', role: 'technician' }));
      toast({ title: "Login Successful", description: `Welcome back, Technician!` });
      router.push('/technician');
      setLoading(false);
      return;
    } 
    if (username === 'joseph123' && password === '@joe123456') {
      const user = { username: 'joseph123', role: 'consumer', meterId: 'METER-789', location: 'Kicukiro, Kigali' };
      localStorage.setItem('user', JSON.stringify(user));
      
      // Also add to signed_up_users if not present for consistency
      const signedUpUsers = JSON.parse(localStorage.getItem('signed_up_users') || '[]');
      const userExists = signedUpUsers.some((u: any) => u.username === user.username);
      if (!userExists) {
        signedUpUsers.push({ ...user, password: password });
        localStorage.setItem('signed_up_users', JSON.stringify(signedUpUsers));
      }

      toast({ title: "Login Successful", description: `Welcome back, ${user.username}!` });
      router.push('/profile');
      setLoading(false);
      return;
    }

    // Check localStorage for any user (including newly signed up)
    const signedUpUsers = JSON.parse(localStorage.getItem('signed_up_users') || '[]');
    const localUser = signedUpUsers.find((u: any) => u.username === username && u.password === password);

    if (localUser) {
        localStorage.setItem('user', JSON.stringify({ username: localUser.username, role: 'consumer', meterId: localUser.meterId, location: localUser.location }));
        toast({ title: "Login Successful", description: `Welcome back, ${localUser.username}!` });
        router.push('/profile');
        setLoading(false);
        return;
    }

    // Check Firestore if no local user is found
    try {
        const q = query(collection(db, "consumers"), where("username", "==", username));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            // A user with this username exists in the database.
            // Now we need to find their password from the local simulation.
            // This is not secure for production but matches the app's current auth model.
            const storedUserWithPassword = signedUpUsers.find((u:any) => u.username === username);
            
            if (storedUserWithPassword && storedUserWithPassword.password === password) {
                 const dbUserDoc = querySnapshot.docs[0];
                 const dbUserData = dbUserDoc.data();
                 localStorage.setItem('user', JSON.stringify({ username: dbUserData.username, role: 'consumer', meterId: dbUserData.meterId, location: dbUserData.location }));
                 toast({ title: "Login Successful", description: `Welcome back, ${dbUserData.username}!` });
                 router.push('/profile');
            } else {
                 toast({ title: "Login Failed", description: "Invalid username or password.", variant: "destructive" });
            }
        } else {
             // Fallback for original seeded users with generic password
            const seededConsumer = await getConsumerByName(username);
            if (seededConsumer && password === 'password') {
                localStorage.setItem('user', JSON.stringify({ username: seededConsumer.name, role: 'consumer', meterId: seededConsumer.id, location: seededConsumer.location }));
                toast({ title: "Login Successful", description: `Welcome back, ${seededConsumer.name}!` });
                router.push('/profile');
            } else {
                toast({ title: "Login Failed", description: "Invalid username or password.", variant: "destructive" });
            }
        }
    } catch (error) {
        console.error("Login error:", error);
        toast({ title: "Login Failed", description: "An error occurred during login. Please try again.", variant: "destructive" });
    }

    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-sm relative">
        <div className="absolute top-4 right-4">
            <ThemeToggle />
        </div>
        <CardHeader className="text-center pt-12">
            <div className="flex justify-center items-center gap-2 mb-4">
                <Zap className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-bold">Kweza Power</h1>
            </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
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
            </div>
             <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center text-sm">
          <p>
            Don't have an account?{" "}
            <Link href="/signup" className="underline text-primary">
              Sign up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

    