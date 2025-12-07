import { Switch, Route, useRoute } from "wouter";
import { useStore } from "@/lib/store";
import { DashboardLayout } from "@/components/layout";
import { FileExplorer } from "@/components/file-explorer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, User, LogIn } from "lucide-react";

// --- Login Page ---
function LoginPage() {
  const { login } = useStore();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("admin");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, role as any);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 p-4">
      <Card className="w-full max-w-md shadow-lg border-primary/10">
        <CardHeader className="text-center pb-2">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground mx-auto mb-4 text-xl font-bold">C</div>
          <CardTitle className="text-2xl font-heading">Welcome Back</CardTitle>
          <CardDescription>Enter your credentials to access the portal</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input 
                type="email" 
                placeholder="you@agency.com" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label>Select Role (For Demo)</Label>
              <select 
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={role}
                onChange={e => setRole(e.target.value)}
              >
                <option value="admin">Admin</option>
                <option value="reels">Reels Account</option>
                <option value="graphics">Graphics Account</option>
                <option value="social_media">Social Media Account</option>
                <option value="sales">Sales Account</option>
                <option value="client">Client Account</option>
              </select>
            </div>
            <Button type="submit" className="w-full gap-2 font-semibold">
              <LogIn className="w-4 h-4" />
              Sign In
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 text-xs text-center text-muted-foreground">
          <div className="p-3 bg-secondary rounded w-full">
            <p className="font-semibold mb-1">Demo Credentials:</p>
            <p>Admin: admin@agency.com</p>
            <p>Reels: reels@agency.com</p>
            <p>Client: smith@clinic.com</p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

// --- Dashboard Router ---
function Dashboard() {
  const [match, params] = useRoute("/dashboard/:featureId");
  const featureId = match ? params!.featureId : "dashboard";
  const { currentUser } = useStore();

  if (!currentUser) return null; // Should redirect to login handled in App

  // Permission Logic
  const getPermissions = (feature: string, role: string) => {
    const perms = {
      upload: false,
      delete: false,
      download: false,
      addData: false
    };

    if (role === 'admin') return { upload: true, delete: true, download: true, addData: true };

    switch (feature) {
      case 'reels':
        if (role === 'reels') { perms.upload = true; perms.download = true; }
        break;
      case 'graphics':
      case 'festival_posts':
        if (role === 'graphics') { perms.upload = true; perms.download = true; }
        break;
      case 'gmb_report':
      case 'seo_report':
      case 'project_report':
        if (['social_media', 'sales'].includes(role)) {
          perms.upload = true; perms.download = true; perms.delete = true;
        }
        break;
      case 'podcasts':
        if (['reels', 'social_media', 'sales'].includes(role)) {
          perms.addData = true; // Add/Edit/Update data
        }
        break;
      case 'medical_camps':
        if (role === 'social_media') {
          perms.addData = true;
        }
        break;
      case 'reporting_meeting':
        if (role === 'sales') {
          perms.addData = true;
        }
        break;
      case 'agreement':
        if (role === 'sales') {
          perms.upload = true; perms.download = true; perms.delete = true;
        }
        break;
      case 'client_details':
      case 'support':
      case 'suggestion':
      case 'rating':
        if (role === 'client') {
          perms.addData = true; // Fill details, submit support/suggestion/rating
        }
        break;
      case 'video_shoot':
        if (role === 'client') {
          perms.upload = true; // Upload only, cannot delete
        }
        break;
    }
    return perms;
  };

  const permissions = getPermissions(featureId, currentUser.role);

  return (
    <DashboardLayout>
      {match ? (
        <FileExplorer featureId={featureId} allowedActions={permissions} />
      ) : (
        <div className="p-10 flex flex-col items-center justify-center h-full text-center">
           <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-6">
             <Shield className="w-10 h-10" />
           </div>
           <h2 className="text-3xl font-heading font-bold mb-2">Welcome, {currentUser.name}</h2>
           <p className="text-muted-foreground max-w-md mb-8">
             Select a module from the sidebar to access your workspace.
           </p>
        </div>
      )}
    </DashboardLayout>
  );
}

function App() {
  const { currentUser } = useStore();

  return (
    <Switch>
      {!currentUser ? (
        <Route path="*" component={LoginPage} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/dashboard/:featureId" component={Dashboard} />
          {/* Catch all redirect to dashboard */}
          <Route path="/:rest*" component={Dashboard} /> 
        </>
      )}
    </Switch>
  );
}

export default App;
