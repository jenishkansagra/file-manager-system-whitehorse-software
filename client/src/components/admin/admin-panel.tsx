import { useState, useEffect } from "react";
import { useStore, User, Role } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Key, Folder, Edit, Clock } from "lucide-react";
import { format } from "date-fns";

export function AdminPanel() {
  const { users, clients, createUser, createClient, deleteUser, updateUser, formData, loginLogs, loadUsers, loadClients, loadFormData, loadLoginLogs } = useStore();
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddClientOpen, setIsAddClientOpen] = useState(false);
  const [isEditPasswordOpen, setIsEditPasswordOpen] = useState<string | null>(null);
  const [selectedUserFilter, setSelectedUserFilter] = useState<string>('');

  useEffect(() => {
    loadUsers();
    loadClients();
    loadFormData();
    loadLoginLogs();
  }, []);

  // Forms State
  const [newClient, setNewClient] = useState({ name: '', email: '', password: '' });
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'reels', password: '' });
  const [passwordUpdate, setPasswordUpdate] = useState('');

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createClient({
        name: newClient.name,
        email: newClient.email,
        folderName: newClient.name.replace(/\s+/g, '_')
      }, newClient.password);
      setIsAddClientOpen(false);
      setNewClient({ name: '', email: '', password: '' });
    } catch (error) {
      console.error('Create client failed:', error);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createUser({
        name: newUser.name,
        email: newUser.email,
        role: newUser.role as Role,
        password: newUser.password
      });
      setIsAddUserOpen(false);
      setNewUser({ name: '', email: '', role: 'reels', password: '' });
    } catch (error) {
      console.error('Create user failed:', error);
    }
  };

  const handleUpdatePassword = async (userId: string) => {
    if (passwordUpdate) {
      try {
        await updateUser(userId, { password: passwordUpdate } as any);
        setIsEditPasswordOpen(null);
        setPasswordUpdate('');
      } catch (error) {
        console.error('Update password failed:', error);
      }
    }
  };

  // Get client submissions (Support, Suggestions, Ratings)
  const clientSubmissions = formData.filter(item => 
    ['support', 'suggestion', 'rating'].includes(item.type)
  );

  // Filter login logs by selected user
  const filteredLoginLogs = selectedUserFilter 
    ? loginLogs.filter(log => log.userId === selectedUserFilter)
    : loginLogs;

  // Handle filter change
  const handleUserFilterChange = (userId: string) => {
    setSelectedUserFilter(userId);
    if (userId) {
      loadLoginLogs(userId);
    } else {
      loadLoginLogs();
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-heading">Admin Control Panel</h1>
        <p className="text-muted-foreground">Manage users, clients, and system settings.</p>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-4 max-w-2xl mb-8">
          <TabsTrigger value="users">System Users</TabsTrigger>
          <TabsTrigger value="clients">Client Accounts</TabsTrigger>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
          <TabsTrigger value="login-logs">Login Logs</TabsTrigger>
        </TabsList>

        {/* --- USERS TAB --- */}
        <TabsContent value="users" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Staff Members</h2>
            <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2"><Plus className="w-4 h-4" /> Add Staff User</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Staff Member</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input required value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" required value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input type="password" required value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <select 
                      className="w-full h-10 px-3 rounded-md border border-input bg-background"
                      value={newUser.role}
                      onChange={e => setNewUser({...newUser, role: e.target.value})}
                    >
                      <option value="reels">Reels Account</option>
                      <option value="graphics">Graphics Account</option>
                      <option value="social_media">Social Media Account</option>
                      <option value="sales">Sales Account</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <Button type="submit" className="w-full">Create User</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.filter(u => u.role !== 'client').map(user => (
              <Card key={user.id}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-medium">{user.name}</CardTitle>
                  <span className="text-xs px-2 py-1 rounded-full bg-secondary uppercase font-bold">{user.role}</span>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground mb-4">{user.email}</div>
                  <div className="flex gap-2">
                    <Dialog open={isEditPasswordOpen === user.id} onOpenChange={(open) => setIsEditPasswordOpen(open ? user.id : null)}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="w-full gap-2">
                          <Key className="w-4 h-4" /> Reset Pwd
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Reset Password for {user.name}</DialogTitle></DialogHeader>
                        <div className="space-y-4">
                          <Input placeholder="New Password" value={passwordUpdate} onChange={e => setPasswordUpdate(e.target.value)} />
                          <Button onClick={() => handleUpdatePassword(user.id)} className="w-full">Update</Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    {user.role !== 'admin' && (
                        <Button variant="destructive" size="sm" onClick={async () => {
                          try {
                            await deleteUser(user.id);
                          } catch (error) {
                            console.error('Delete user failed:', error);
                          }
                        }}>
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* --- CLIENTS TAB --- */}
        <TabsContent value="clients" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Client Accounts</h2>
            <Dialog open={isAddClientOpen} onOpenChange={setIsAddClientOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2"><Plus className="w-4 h-4" /> Add Client</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Client Account</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateClient} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Client Name</Label>
                    <Input required value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} placeholder="e.g. Dr. Smith Clinic" />
                  </div>
                  <div className="space-y-2">
                    <Label>Login Email</Label>
                    <Input type="email" required value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input type="password" required value={newClient.password} onChange={e => setNewClient({...newClient, password: e.target.value})} />
                  </div>
                  <Button type="submit" className="w-full">Create Account</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clients.map(client => {
              const clientUser = users.find(u => u.clientId === client.id);
              return (
                <Card key={client.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Folder className="w-5 h-5 text-blue-500" />
                        {client.name}
                    </CardTitle>
                    <CardDescription>Folder: {client.folderName}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm space-y-1 mb-4">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Email:</span>
                            <span>{client.email}</span>
                        </div>
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Login Access:</span>
                            <span className={clientUser ? "text-green-600 font-medium" : "text-red-500"}>{clientUser ? "Active" : "No User"}</span>
                        </div>
                    </div>
                    {clientUser && (
                        <Dialog open={isEditPasswordOpen === clientUser.id} onOpenChange={(open) => setIsEditPasswordOpen(open ? clientUser.id : null)}>
                        <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="w-full gap-2">
                            <Key className="w-4 h-4" /> Manage Password
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Reset Password for {client.name}</DialogTitle></DialogHeader>
                            <div className="space-y-4">
                            <Input placeholder="New Password" value={passwordUpdate} onChange={e => setPasswordUpdate(e.target.value)} />
                            <Button onClick={() => handleUpdatePassword(clientUser.id)} className="w-full">Update</Button>
                            </div>
                        </DialogContent>
                        </Dialog>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* --- SUBMISSIONS TAB --- */}
        <TabsContent value="submissions">
            <h2 className="text-xl font-semibold mb-6">Client Feedback & Support</h2>
            <div className="space-y-4">
                {clientSubmissions.length === 0 && <p className="text-muted-foreground">No submissions found.</p>}
                {clientSubmissions.map(item => (
                    <Card key={item.id}>
                        <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                                <div>
                                    <span className="inline-block px-2 py-1 rounded bg-primary/10 text-primary text-xs font-bold uppercase mb-2">{item.type}</span>
                                    <CardTitle className="text-base">{item.submittedBy.name} <span className="text-muted-foreground font-normal text-sm">({item.submittedBy.role})</span></CardTitle>
                                </div>
                                <span className="text-xs text-muted-foreground">{format(new Date(item.submittedAt), 'PP p')}</span>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <pre className="text-sm bg-secondary/50 p-4 rounded-lg overflow-x-auto font-sans">
                                {JSON.stringify(item.data, null, 2)}
                            </pre>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </TabsContent>

        {/* --- LOGIN LOGS TAB --- */}
        <TabsContent value="login-logs" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Login Activity Logs</h2>
            <div className="flex gap-2 items-center">
              <Label htmlFor="user-filter" className="text-sm">Filter by User:</Label>
              <Select value={selectedUserFilter} onValueChange={handleUserFilterChange}>
                <SelectTrigger id="user-filter" className="w-[250px]" data-testid="select-user-filter">
                  <SelectValue placeholder="All Users" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="" data-testid="option-all-users">All Users</SelectItem>
                  {users.map(user => (
                    <SelectItem key={user.id} value={user.id} data-testid={`option-user-${user.id}`}>
                      {user.name} ({user.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Login History
              </CardTitle>
              <CardDescription>
                {selectedUserFilter 
                  ? `Showing logs for ${users.find(u => u.id === selectedUserFilter)?.name || 'selected user'}` 
                  : `Showing all login attempts (${filteredLoginLogs.length} total)`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredLoginLogs.length === 0 ? (
                <p className="text-muted-foreground text-center py-8" data-testid="text-no-logs">No login logs found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b">
                      <tr className="text-left text-sm text-muted-foreground">
                        <th className="pb-3 font-medium">Email</th>
                        <th className="pb-3 font-medium">Timestamp</th>
                        <th className="pb-3 font-medium">IP Address</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLoginLogs.map(log => (
                        <tr key={log.id} className="border-b last:border-0" data-testid={`row-login-log-${log.id}`}>
                          <td className="py-3" data-testid={`text-email-${log.id}`}>{log.email}</td>
                          <td className="py-3 text-sm text-muted-foreground" data-testid={`text-timestamp-${log.id}`}>
                            {format(new Date(log.timestamp), 'PPpp')}
                          </td>
                          <td className="py-3 text-sm font-mono text-muted-foreground" data-testid={`text-ip-${log.id}`}>
                            {log.ipAddress || 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
