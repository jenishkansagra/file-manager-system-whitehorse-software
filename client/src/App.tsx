import { Switch, Route, useRoute } from "wouter";
import { useStore } from "@/lib/store";
import { DashboardLayout } from "@/components/layout";
import { FileExplorer } from "@/components/file-explorer";
import { AdminPanel } from "@/components/admin/admin-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, User, LogIn, Lock, Loader2 } from "lucide-react";

// --- Login Page ---
function LoginPage() {
  const { login, error: storeError, clearError, isLoading } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    clearError();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    await login(email, password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 p-4">
      <Card className="w-full max-w-md shadow-lg border-primary/10">
        <CardHeader className="text-center pb-2">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground mx-auto mb-4 text-xl font-bold">C</div>
          <CardTitle className="text-2xl font-heading">ClientFlow Portal</CardTitle>
          <CardDescription>Secure Agency Access</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input 
                type="email" 
                placeholder="name@company.com" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input 
                type="password" 
                placeholder="••••••••" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
              />
            </div>
            {storeError && <p className="text-sm text-destructive font-medium">{storeError}</p>}
            <Button type="submit" className="w-full gap-2 font-semibold" disabled={isLoading} data-testid="button-login">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              {isLoading ? "Signing In..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 text-xs text-center text-muted-foreground">
          <div className="p-3 bg-secondary rounded w-full text-left space-y-1">
            <p className="font-semibold border-b pb-1 mb-1">Default Credentials (Password: 123)</p>
            <div className="grid grid-cols-2 gap-2">
                <p>admin@agency.com</p>
                <p>reels@agency.com</p>
                <p>graphics@agency.com</p>
                <p>social@agency.com</p>
                <p>sales@agency.com</p>
                <p>smith@clinic.com (Client)</p>
            </div>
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

  if (!currentUser) return null;

  // Permission Logic
  const getPermissions = (feature: string, role: string) => {
    // Admin has full control
    if (role === 'admin') return { upload: true, delete: true, download: true, addData: true };

    const perms = {
      upload: false,
      delete: false,
      download: false,
      addData: false
    };

    // Client Logic: 
    // - Can SEE everything in their folder (Download/View)
    // - Can EDIT only specific forms
    if (role === 'client') {
        perms.download = true; // View/Download all reports/files
        
        if (['client_details', 'support', 'suggestion', 'rating'].includes(feature)) {
            perms.addData = true;
        }
        if (feature === 'video_shoot') {
            perms.upload = true; // Upload only
        }
        // Explicitly denied internal tabs? 
        // User requirement: "Cannot access any internal team tabs" vs "Client can see own data all filed..."
        // Resolution: Client has READ access to output folders, WRITE access to input forms.
        return perms;
    }

    // Staff Logic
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
          perms.addData = true; 
        }
        break;
      case 'medical_camps':
        if (role === 'social_media') {
          perms.addData = true;
        }
        // Reels/Graphics have read access (perms default to false for addData/upload/delete)
        if (['reels', 'graphics'].includes(role)) {
            perms.download = true; 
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
      case 'video_shoot':
         // Reels/Graphics/Social/Sales can VIEW Client Details/Video Shoot
         if (['reels', 'graphics', 'social_media', 'sales'].includes(role)) {
            perms.download = true;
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
  const { currentUser, checkAuth, isLoading } = useStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    checkAuth().finally(() => setIsInitializing(false));
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary/30">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!currentUser ? (
        <Route path="*" component={LoginPage} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          {currentUser.role === 'admin' && (
             <Route path="/admin">
                <DashboardLayout>
                    <AdminPanel />
                </DashboardLayout>
             </Route>
          )}
          <Route path="/dashboard/:featureId" component={Dashboard} />
          {/* Catch all redirect to dashboard */}
          <Route path="/:rest*" component={Dashboard} /> 
        </>
      )}
    </Switch>
  );
}

export default App;
