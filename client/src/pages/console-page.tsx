
import { useAuth } from "@/hooks/use-auth";
import { useApps, useAdminStats, useUpdateAppStatus, useAllApps, useUsers, useUpdateUserRole, useDeleteApp } from "@/hooks/use-apps";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, AppWindow, Users, Settings, LogOut, Search, Menu, X, Check, Eye, UserCog, ShieldCheck, ShieldAlert, Trash2, Home, Palette, Monitor, Type, Box } from "lucide-react";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Upload, Percent, DownloadCloud, MousePointerClick } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { motion } from "framer-motion";

export default function ConsolePage() {
    const { user, logout } = useAuth();
    const [location, setLocation] = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [activeSection, setActiveSection] = useState<"dashboard" | "apps" | "users" | "settings">("dashboard");
    const { toast } = useToast();
    const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

    // Protect Route
    if (!user || user.role !== 'super_admin') {
        setLocation("/");
        return null;
    }

    // Data Fetching
    const { data: stats } = useAdminStats() as { data: any };
    const { data: pendingApps, isLoading: isLoadingPending } = useApps({ status: 'pending' });
    const { data: allApps, isLoading: isLoadingAllApps } = useAllApps();
    const { data: allUsers, isLoading: isLoadingUsers } = useUsers();
    const { mutate: updateStatus } = useUpdateAppStatus();
    const { mutate: updateUserRole } = useUpdateUserRole();
    const { mutate: deleteApp } = useDeleteApp();
    const { settings, updateSettings, isUpdating } = useSiteSettings();

    const [tempSettings, setTempSettings] = useState<any>(null);

    // Sync temp settings with real settings once loaded
    if (settings && !tempSettings) {
        setTempSettings(settings);
    }

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploadingPhoto(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `branding/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('app-assets')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('app-assets')
                .getPublicUrl(filePath);

            setTempSettings({ ...tempSettings, appPhoto: publicUrl });
            toast({
                title: "Photo Uploaded",
                description: "Brand photo updated. Save settings to apply globally.",
            });
        } catch (error: any) {
            toast({
                title: "Upload Failed",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            setIsUploadingPhoto(false);
        }
    };

    const conversionRate = stats?.realVisits ? ((stats.realDownloads / stats.realVisits) * 100).toFixed(1) : "0.0";

    const renderContent = () => {
        switch (activeSection) {
            case "dashboard":
                return (
                    <div className="space-y-8">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <StatCard
                                title="App Downloads (Real)"
                                value={stats?.realDownloads || 0}
                                icon={<DownloadCloud className="h-5 w-5 text-green-400" />}
                                trend={`Public: ${stats?.fakeDownloads || 0}`}
                            />
                            <StatCard
                                title="Site Visits (Real)"
                                value={stats?.realVisits || 0}
                                icon={<MousePointerClick className="h-5 w-5 text-cyan-400" />}
                                trend={`Public: ${stats?.fakeVisits || 0}`}
                            />
                            <StatCard
                                title="Conversion Rate"
                                value={`${conversionRate}%`}
                                icon={<Percent className="h-5 w-5 text-yellow-400" />}
                                trend="Visit-to-Install"
                            />
                            <StatCard
                                title="Total Users"
                                value={stats?.totalUsers || 0}
                                icon={<Users className="h-5 w-5 text-purple-400" />}
                                trend="Registered accounts"
                            />
                        </div>

                        {/* Pending Apps Table */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-display font-semibold">Pending Approvals</h2>
                            <AppTable
                                apps={pendingApps}
                                isLoading={isLoadingPending}
                                showActions
                                updateStatus={updateStatus}
                                deleteApp={deleteApp}
                                actionType="approval"
                            />
                        </div>
                    </div>
                );
            case "apps":
                return (
                    <div className="space-y-4">
                        <h2 className="text-xl font-display font-semibold">All Tools & Apps</h2>
                        <AppTable
                            apps={allApps}
                            isLoading={isLoadingAllApps}
                            showActions
                            updateStatus={updateStatus}
                            deleteApp={deleteApp}
                            actionType="all"
                        />
                    </div>
                );
            case "users":
                return (
                    <div className="space-y-4">
                        <h2 className="text-xl font-display font-semibold">User Management</h2>
                        <div className="rounded-xl border border-white/5 bg-[#11161D] overflow-x-auto">
                            <Table className="min-w-[800px] md:min-w-full">
                                <TableHeader className="bg-white/5">
                                    <TableRow className="border-white/5">
                                        <TableHead>User</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Registered</TableHead>
                                        <TableHead className="text-right">Manage Role</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {isLoadingUsers ? (
                                        <TableRow><TableCell colSpan={5} className="text-center py-8 text-primary">Scanning records...</TableCell></TableRow>
                                    ) : allUsers?.map((u: any) => (
                                        <TableRow key={u.id} className="border-white/5">
                                            <TableCell className="font-medium text-primary">{u.name}</TableCell>
                                            <TableCell className="text-muted-foreground">{u.email}</TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        u.role === 'super_admin' ? 'border-primary text-primary bg-primary/5' :
                                                            u.role === 'admin' ? 'border-cyan-400 text-cyan-400 bg-cyan-400/5' : 'border-white/20'
                                                    }
                                                >
                                                    {u.role === 'admin' ? 'DEVELOPER' : u.role.toUpperCase()}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {new Date(u.created_at || Date.now()).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {u.id !== user.id && (
                                                    <div className="flex justify-end gap-2">
                                                        {u.role === 'user' ? (
                                                            <Button
                                                                size="sm"
                                                                className="h-8 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-white border border-cyan-500/20"
                                                                onClick={() => updateUserRole({ id: u.id, role: 'admin' })}
                                                            >
                                                                <ShieldCheck className="mr-2 h-3.5 w-3.5" /> Make Developer
                                                            </Button>
                                                        ) : u.role === 'admin' ? (
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="h-8 text-red-400 hover:bg-red-400/10"
                                                                onClick={() => updateUserRole({ id: u.id, role: 'user' })}
                                                            >
                                                                <ShieldAlert className="mr-2 h-3.5 w-3.5" /> Demote to User
                                                            </Button>
                                                        ) : null}
                                                    </div>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                );
            case "settings":
                return (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Branding Settings */}
                            <section className="p-6 rounded-2xl bg-[#11161D] border border-white/5 space-y-6">
                                <div className="flex items-center gap-2 text-primary font-display font-bold">
                                    <Type className="w-5 h-5" />
                                    <span>BRANDING & IDENTITY</span>
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-muted-foreground">App Name</label>
                                        <Input 
                                            value={tempSettings?.appName || ""} 
                                            onChange={(e) => setTempSettings({...tempSettings, appName: e.target.value})}
                                            className="bg-black/40 border-white/10 focus:border-primary/50" 
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-sm font-medium text-muted-foreground">App Photo (Logo)</label>
                                        <div className="flex items-center gap-4">
                                            <div className="h-20 w-20 rounded-xl bg-black/40 border border-white/10 overflow-hidden flex items-center justify-center relative group">
                                                {tempSettings?.appPhoto ? (
                                                    <img src={tempSettings.appPhoto} className="w-full h-full object-cover" />
                                                ) : (
                                                    <Box className="w-8 h-8 text-white/20" />
                                                )}
                                                {isUploadingPhoto && (
                                                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <input
                                                    type="file"
                                                    id="photo-upload"
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={handlePhotoUpload}
                                                    disabled={isUploadingPhoto}
                                                />
                                                <Button
                                                    variant="outline"
                                                    className="w-full border-dashed border-white/20 hover:border-primary/50 hover:bg-primary/5"
                                                    onClick={() => document.getElementById('photo-upload')?.click()}
                                                    disabled={isUploadingPhoto}
                                                >
                                                    <Upload className="w-4 h-4 mr-2" />
                                                    {tempSettings?.appPhoto ? "CHANGE PHOTO" : "UPLOAD PHOTO"}
                                                </Button>
                                                <p className="text-[10px] text-muted-foreground mt-2 uppercase tracking-widest">Square image (PNG/JPG) recommended</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-4 pt-4 border-t border-white/5">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Visit Offset</label>
                                                <Input 
                                                    type="number"
                                                    value={tempSettings?.fakeVisitsOffset || 0} 
                                                    onChange={(e) => setTempSettings({...tempSettings, fakeVisitsOffset: parseInt(e.target.value)})}
                                                    className="bg-black/40 border-white/10 focus:border-primary/50" 
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Download Offset</label>
                                                <Input 
                                                    type="number"
                                                    value={tempSettings?.fakeDownloadsOffset || 0} 
                                                    onChange={(e) => setTempSettings({...tempSettings, fakeDownloadsOffset: parseInt(e.target.value)})}
                                                    className="bg-black/40 border-white/10 focus:border-primary/50" 
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Theme & Visuals */}
                            <section className="p-6 rounded-2xl bg-[#11161D] border border-white/5 space-y-6">
                                <div className="flex items-center gap-2 text-primary font-display font-bold">
                                    <Palette className="w-5 h-5" />
                                    <span>HACKER STYLE PRESETS</span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    <PresetButton 
                                        label="Midnight" 
                                        colors={["#00ff9f", "#00c3ff"]} 
                                        active={tempSettings?.primaryColor === "#00ff9f"}
                                        onClick={() => setTempSettings({...tempSettings, primaryColor: "#00ff9f", secondaryColor: "#00c3ff", themePreset: "midnight"})}
                                    />
                                    <PresetButton 
                                        label="Matrix" 
                                        colors={["#00FF41", "#003B00"]} 
                                        active={tempSettings?.primaryColor === "#00FF41"}
                                        onClick={() => setTempSettings({...tempSettings, primaryColor: "#00FF41", secondaryColor: "#003B00", themePreset: "matrix"})}
                                    />
                                    <PresetButton 
                                        label="Toxic" 
                                        colors={["#adff2f", "#228b22"]} 
                                        active={tempSettings?.primaryColor === "#adff2f"}
                                        onClick={() => setTempSettings({...tempSettings, primaryColor: "#adff2f", secondaryColor: "#228b22", themePreset: "toxic"})}
                                    />
                                    <PresetButton 
                                        label="Nebula" 
                                        colors={["#bd00ff", "#4b0082"]} 
                                        active={tempSettings?.primaryColor === "#bd00ff"}
                                        onClick={() => setTempSettings({...tempSettings, primaryColor: "#bd00ff", secondaryColor: "#4b0082", themePreset: "nebula"})}
                                    />
                                    <PresetButton 
                                        label="Breach" 
                                        colors={["#ff003c", "#450000"]} 
                                        active={tempSettings?.primaryColor === "#ff003c"}
                                        onClick={() => setTempSettings({...tempSettings, primaryColor: "#ff003c", secondaryColor: "#450000", themePreset: "dracula"})}
                                    />
                                    <PresetButton 
                                        label="Gold" 
                                        colors={["#ffcc00", "#332200"]} 
                                        active={tempSettings?.primaryColor === "#ffcc00"}
                                        onClick={() => setTempSettings({...tempSettings, primaryColor: "#ffcc00", secondaryColor: "#332200", themePreset: "gold"})}
                                    />
                                </div>
                                
                                <div className="space-y-2 pt-4">
                                    <label className="text-sm font-medium text-muted-foreground">Custom Primary Color</label>
                                    <div className="flex gap-2 items-center">
                                        <input 
                                            type="color" 
                                            value={tempSettings?.primaryColor || "#00ff9f"} 
                                            onChange={(e) => setTempSettings({...tempSettings, primaryColor: e.target.value})}
                                            className="w-10 h-10 rounded bg-transparent border-none cursor-pointer"
                                        />
                                        <Input value={tempSettings?.primaryColor || ""} readOnly className="flex-1 bg-black/40 border-white/10 text-xs font-mono" />
                                    </div>
                                </div>
                            </section>

                            {/* Background Images */}
                            <section className="p-6 rounded-2xl bg-[#11161D] border border-white/5 space-y-6">
                                <div className="flex items-center gap-2 text-primary font-display font-bold">
                                    <Box className="w-5 h-5" />
                                    <span>HACKER BACKGROUNDS</span>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <BgOption 
                                        url="https://images.unsplash.com/photo-1550751827-4bd374c3f58b" 
                                        active={tempSettings?.backgroundImage?.includes("550751827")}
                                        onClick={() => setTempSettings({...tempSettings, backgroundImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1920&q=80"})}
                                    />
                                    <BgOption 
                                        url="https://images.unsplash.com/photo-1558494949-ef010cbdcc48" 
                                        active={tempSettings?.backgroundImage?.includes("558494949")}
                                        onClick={() => setTempSettings({...tempSettings, backgroundImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc48?w=1920&q=80"})}
                                    />
                                    <BgOption 
                                        url="https://images.unsplash.com/photo-1510511459019-5dda7724fd87" 
                                        active={tempSettings?.backgroundImage?.includes("510511459")}
                                        onClick={() => setTempSettings({...tempSettings, backgroundImage: "https://images.unsplash.com/photo-1510511459019-5dda7724fd87?w=1920&q=80"})}
                                    />
                                    <div 
                                        onClick={() => setTempSettings({...tempSettings, backgroundImage: ""})}
                                        className={`h-20 rounded-lg border-2 flex items-center justify-center cursor-pointer transition-all ${!tempSettings?.backgroundImage ? 'border-primary bg-primary/10' : 'border-white/5 bg-black/40 hover:border-white/20'}`}
                                    >
                                        <span className="text-xs font-bold">NONE</span>
                                    </div>
                                </div>
                            </section>

                            {/* Special Effects */}
                            <section className="p-6 rounded-2xl bg-[#11161D] border border-white/5 space-y-6">
                                <div className="flex items-center gap-2 text-primary font-display font-bold">
                                    <Monitor className="w-5 h-5" />
                                    <span>SPECIAL EFFECTS</span>
                                </div>
                                <div className="flex items-center justify-between p-4 rounded-xl bg-black/40 border border-white/5">
                                    <div>
                                        <div className="font-medium">Matrix Rain Effect</div>
                                        <div className="text-xs text-muted-foreground">Dynamic terminal background animation</div>
                                    </div>
                                    <Button 
                                        variant={tempSettings?.backgroundEffect === 'matrix-rain' ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setTempSettings({...tempSettings, backgroundEffect: tempSettings?.backgroundEffect === 'matrix-rain' ? 'none' : 'matrix-rain'})}
                                        className={tempSettings?.backgroundEffect === 'matrix-rain' ? "bg-primary text-black" : ""}
                                    >
                                        {tempSettings?.backgroundEffect === 'matrix-rain' ? "ENABLED" : "DISABLED"}
                                    </Button>
                                </div>
                            </section>

                            {/* Save Actions */}
                            <div className="lg:col-span-2 flex justify-end gap-2">
                                <Button 
                                    variant="ghost" 
                                    onClick={() => setTempSettings(settings)}
                                    disabled={isUpdating}
                                >
                                    Reset Changes
                                </Button>
                                <Button 
                                    className="bg-primary text-black font-bold px-8 hover:bg-primary/90"
                                    onClick={() => updateSettings(tempSettings)}
                                    disabled={isUpdating}
                                >
                                    {isUpdating ? "APPLYING..." : "SAVE GLOBAL SETTINGS"}
                                </Button>
                            </div>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen bg-[#06080B] text-white flex font-sans selection:bg-primary/30">
            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0A0C0F] border-r border-white/5 transition-transform duration-300 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
                <div className="h-20 flex items-center px-6 border-b border-primary/20 bg-primary/5">
                    <div className="font-display font-bold text-xl tracking-tighter text-primary animate-pulse">SUPER ADMIN</div>
                </div>

                <nav className="p-4 space-y-1">
                    <NavItem icon={<LayoutDashboard />} label="Dashboard" active={activeSection === 'dashboard'} onClick={() => setActiveSection('dashboard')} />
                    <NavItem icon={<AppWindow />} label="All Apps" active={activeSection === 'apps'} onClick={() => setActiveSection('apps')} />
                    <NavItem icon={<Users />} label="Users" active={activeSection === 'users'} onClick={() => setActiveSection('users')} />
                    <NavItem icon={<Settings />} label="Settings" active={activeSection === 'settings'} onClick={() => setActiveSection('settings')} />
                    <div className="pt-4 mt-4 border-t border-white/5">
                        <Link href="/">
                            <div className="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all text-muted-foreground hover:text-white hover:bg-white/5 group">
                                <Home className="group-hover:text-primary transition-colors" />
                                <span className="font-medium text-sm">Go to Home</span>
                            </div>
                        </Link>
                    </div>
                </nav>

                <div className="absolute bottom-4 left-4 right-4">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 mb-4">
                        <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 border border-white/10"><AvatarFallback className="bg-primary/20 text-primary">{user.name.charAt(0)}</AvatarFallback></Avatar>
                            <div className="overflow-hidden"><div className="font-medium truncate">{user.name}</div><div className="text-xs text-muted-foreground truncate">{user.email}</div></div>
                        </div>
                    </div>
                    <Button variant="ghost" className="w-full justify-start text-red-400 hover:bg-red-400/10" onClick={() => logout()}><LogOut className="mr-2 h-4 w-4" /> Log Out</Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? "md:ml-64" : ""}`}>
                <header className="h-16 bg-[#0B0F14]/80 backdrop-blur sticky top-0 z-40 border-b border-white/5 px-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsSidebarOpen(!isSidebarOpen)}><Menu className="h-5 w-5" /></Button>
                        <h1 className="text-lg font-semibold text-muted-foreground capitalize">{activeSection}</h1>
                    </div>
                </header>

                <div className="p-6">{renderContent()}</div>
            </main>
        </div>
    );
}

function AppTable({ apps, isLoading, showActions, updateStatus, deleteApp, actionType }: { apps: any[] | undefined, isLoading: boolean, showActions: boolean, updateStatus?: any, deleteApp: any, actionType: "approval" | "all" }) {
    return (
        <div className="rounded-xl border border-white/5 bg-[#11161D] overflow-x-auto">
            <Table className="min-w-[700px] md:min-w-full">
                <TableHeader className="bg-white/5">
                    <TableRow className="border-white/5">
                        <TableHead>App Info</TableHead>
                        <TableHead>Developer</TableHead>
                        <TableHead>Status</TableHead>
                        {showActions && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <TableRow><TableCell colSpan={showActions ? 4 : 3} className="text-center py-8">Accessing tools...</TableCell></TableRow>
                    ) : apps?.length === 0 ? (
                        <TableRow><TableCell colSpan={showActions ? 4 : 3} className="text-center py-8 text-muted-foreground">No apps found.</TableCell></TableRow>
                    ) : apps?.map((app) => (
                        <TableRow key={app.id} className="border-white/5 hover:bg-white/5 transition-colors">
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-lg bg-white/5 overflow-hidden"><img src={app.iconUrl} className="h-full w-full object-cover" /></div>
                                    <div><div className="font-medium">{app.name}</div><div className="text-xs text-muted-foreground">{app.category}</div></div>
                                </div>
                            </TableCell>
                            <TableCell>{app.developer?.name || 'Unknown'}</TableCell>
                            <TableCell><Badge variant="outline" className={app.status === 'approved' ? 'border-primary text-primary' : 'border-yellow-500 text-yellow-500'}>{app.status}</Badge></TableCell>
                            {showActions && (
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        {app.status !== 'approved' && (
                                            <Button
                                                size="sm"
                                                className="bg-primary/20 text-primary border border-primary/20 h-8 px-2"
                                                onClick={() => updateStatus({ id: app.id, status: 'approved' })}
                                            >
                                                Approve
                                            </Button>
                                        )}
                                        {app.status === 'approved' && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="text-red-400 h-8 px-2"
                                                onClick={() => updateStatus({ id: app.id, status: 'rejected' })}
                                            >
                                                Reject
                                            </Button>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="text-red-500 hover:bg-red-500/10 h-8 px-2"
                                            onClick={() => {
                                                if (confirm(`Are you sure you want to delete ${app.name} permanently?`)) {
                                                    deleteApp(app.id);
                                                }
                                            }}
                                        >
                                            <Trash2 className="h-4 w-4 mr-1" /> Delete
                                        </Button>
                                    </div>
                                </TableCell>
                            )}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

function NavItem({ icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick: () => void }) {
    return (
        <div
            onClick={onClick}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all ${active ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:text-white hover:bg-white/5'}`}
        >
            {icon}
            <span className="font-medium text-sm">{label}</span>
        </div>
    );
}

function StatCard({ title, value, icon, trend }: { title: string, value: string | number, icon: any, trend: string }) {
    return (
        <div className="p-6 rounded-2xl bg-[#11161D] border border-white/5 flex flex-col gap-4 hover:border-primary/20 transition-colors group">
            <div className="flex justify-between items-start">
                <div className="p-2 rounded-lg bg-white/5 group-hover:bg-primary/10 transition-colors">{icon}</div>
                <span className="text-xs text-muted-foreground bg-white/5 px-2 py-1 rounded-full">{trend}</span>
            </div>
            <div><div className="text-2xl font-bold font-display">{value}</div><div className="text-sm text-muted-foreground">{title}</div></div>
        </div>
    );
}

function PresetButton({ label, colors, active, onClick }: { label: string, colors: string[], active: boolean, onClick: () => void }) {
    return (
        <div 
            onClick={onClick}
            className={`p-3 rounded-xl border-2 transition-all cursor-pointer flex flex-col items-center gap-2 ${active ? 'border-primary bg-primary/10' : 'border-white/5 bg-black/40 hover:border-white/20'}`}
        >
            <div className="flex gap-1">
                {colors.map((c, i) => (
                    <div key={i} className="w-4 h-4 rounded-full border border-black/50" style={{ backgroundColor: c }} />
                ))}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
        </div>
    );
}

function BgOption({ url, active, onClick }: { url: string, active: boolean, onClick: () => void }) {
    return (
        <div 
            onClick={onClick}
            className={`h-20 rounded-lg border-2 overflow-hidden cursor-pointer transition-all relative ${active ? 'border-primary' : 'border-white/5 hover:border-white/20'}`}
        >
            <img src={`${url}?w=200&q=40`} className="w-full h-full object-cover opacity-60" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                {active && <Check className="w-5 h-5 text-primary" />}
            </div>
        </div>
    );
}

