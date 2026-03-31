import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { APP_CATEGORIES } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Set up authentication first
  setupAuth(app, storage);

  // === App Routes ===

  // List Apps (Public or User)
  app.get(api.apps.list.path, async (req, res) => {
    try {
      const { category, search } = req.query;
      // Access Control: 
      // 1. Super Admin sees everything
      // 2. Others only see 'approved' apps
      const status = req.isAuthenticated() && (req.user as any).role === 'super_admin' ? undefined : 'approved';

      const apps = await storage.getApps({
        category: category as string,
        search: search as string,
        status
      });

      const appsWithDev = await Promise.all(apps.map(async (app) => {
        const dev = await storage.getUser(app.developerId);
        
        let finalDownloads = app.downloads;
        const user = req.user as any;
        if (user?.role !== 'super_admin') {
          const settings = await storage.getSiteSettings();
          finalDownloads += (settings?.fakeDownloadsOffset || 0);
        }

        return { 
          ...app, 
          downloads: finalDownloads,
          developer: { name: dev?.name || 'Unknown' } 
        };
      }));

      res.json(appsWithDev);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get App Details
  app.get(api.apps.get.path, async (req, res) => {
    try {
      const appItem = await storage.getApp(req.params.id);

      if (!appItem) {
        return res.status(404).json({ message: "App not found" });
      }

      // Access Control:
      // 1. Super Admin can see everything
      // 2. Developer can see their own apps (even if pending)
      // 3. Public/Other Users can ONLY see 'approved' apps

      const user = req.user as any;
      const isSuperAdmin = user?.role === 'super_admin';
      const isOwner = user?.id === appItem.developerId;
      const isApproved = appItem.status === 'approved';

      if (!isApproved && !isSuperAdmin && !isOwner) {
        return res.status(404).json({ message: "App not found" });
      }

      const dev = await storage.getUser(appItem.developerId);
      res.json({ ...appItem, developer: { name: dev?.name || 'Unknown' } });
    } catch (err) {
      console.error("Error getting app:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Create App (Submit)
  app.post(api.apps.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");
    
    // Both super_admin and admin (Developer) can submit
    const user = req.user as any;
    if (user.role !== 'super_admin' && user.role !== 'admin') {
      return res.status(403).send("Forbidden - Only Developers can submit tools");
    }

    try {
      const input = api.apps.create.input.parse(req.body);
      const newApp = await storage.createApp({
        ...input,
        developerId: user.id,
        status: "pending", // Default to pending for everyone
        screenshots: input.screenshots || []
      });
      res.status(201).json(newApp);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get My Apps
  app.get(api.apps.myApps.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");
    const myApps = await storage.getApps({ developerId: (req.user as any).id });
    res.json(myApps);
  });

  // === Admin Routes (Super Admin Only) ===

  // Update App Status
  app.patch(api.apps.updateStatus.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== 'super_admin') {
      return res.status(403).send("Forbidden - Super Admin access required");
    }
    try {
      const { status } = req.body;
      const updated = await storage.updateAppStatus(req.params.id, status);
      if (!updated) return res.status(404).json({ message: "App not found" });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin Stats
  app.get(api.admin.stats.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== 'super_admin') {
      return res.status(403).send("Forbidden - Super Admin access required");
    }
    const stats = await storage.getStats();
    const settings = await storage.getSiteSettings();
    
    // Add visit & download stats to admin dashboard
    const allApps = await storage.getApps();
    const totalDownloads = allApps.reduce((acc, app) => acc + (app.downloads || 0), 0);

    res.json({
      ...stats,
      realVisits: settings?.totalVisits || 0,
      realDownloads: totalDownloads,
      fakeVisits: (settings?.totalVisits || 0) + (settings?.fakeVisitsOffset || 0),
      fakeDownloads: totalDownloads + (settings?.fakeDownloadsOffset || 0)
    });
  });

  app.get(api.settings.get.path, async (req, res) => {
    const settings = await storage.getSiteSettings();
    if (!settings) return res.json({});

    const user = req.user as any;
    if (user?.role === 'super_admin') {
      return res.json(settings);
    }

    // Obfuscate for non-super-admins
    res.json({
      ...settings,
      totalVisits: settings.totalVisits + settings.fakeVisitsOffset
    });
  });

  app.patch(api.settings.update.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== 'super_admin') {
      return res.status(403).send("Forbidden - Super Admin access required");
    }
    try {
      const updated = await storage.updateSiteSettings(req.body);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.settings.incrementVisits.path, async (req, res) => {
    try {
      await storage.incrementVisits();
      res.sendStatus(200);
    } catch (err) {
      res.status(500).send("Error incrementing visits");
    }
  });

  app.post("/api/apps/:id/download", async (req, res) => {
    try {
      await storage.incrementAppDownloads(req.params.id);
      res.sendStatus(200);
    } catch (err) {
      res.status(500).send("Error incrementing downloads");
    }
  });

  // Delete App
  app.delete(api.apps.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");

    const appItem = await storage.getApp(req.params.id);
    if (!appItem) return res.status(404).json({ message: "App not found" });

    // Only super_admin or owner can delete
    if ((req.user as any).role !== 'super_admin' && appItem.developerId !== (req.user as any).id) {
      return res.status(403).send("Forbidden");
    }

    await storage.deleteApp(req.params.id);
    res.status(204).send();
  });




  // Seed Data
  await seedDatabase(storage);

  return httpServer;
}

export async function seedDatabase(storage: any) {
  // Check if super_admin exists
  // We check by email commonly used in seeding or just check if any super_admin exists
  const appsCount = await storage.getApps();
  if (appsCount.length > 0) return; // Already seeded

  console.log("Seeding apps...");
  // Create a dummy developer
  let dev = await storage.getUserByUsername("dev@sona.com");
  if (!dev) {
    dev = await storage.createUser({
      email: "dev@sona.com",
      name: "Sona Dev",
      password: "scrypt_hash_placeholder",
      role: "admin" // Developer role
    });
  }

  const seedApps = [
    {
      name: "Nmap Scanner Pro",
      shortDescription: "Advanced network reconnaissance tool.",
      fullDescription: "A powerful wrapper for Nmap providing a clean UI for network scanning, vulnerability detection, and port mapping.",
      iconUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc48?w=100&h=100&fit=crop",
      pwa_url: "https://nmap-pro.brog.tools",
      category: "Network Tools",
      screenshots: ["https://images.unsplash.com/photo-1558494949-ef010cbdcc48?w=800&q=80"],
      status: "approved" as const,
      developerId: dev.id,
      fileSize: 15400,
      versionName: "2.4.0",
      versionCode: 24
    },
    {
      name: "Cyber Recon X",
      shortDescription: "OSINT and reconnaissance framework.",
      fullDescription: "Aggregate data from multiple sources for comprehensive target reconnaissance. Professional grade ethical hacking utility.",
      iconUrl: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=100&h=100&fit=crop",
      pwa_url: "https://recon-x.brog.tools",
      category: "Recon Tools",
      screenshots: ["https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&q=80"],
      status: "approved" as const,
      developerId: dev.id
    },
    {
      name: "AI Guardian",
      shortDescription: "Neural network security auditor.",
      fullDescription: "Audit your AI models for adversarial attacks and data poisoning. Specialized toolkit for modern AI security.",
      iconUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=100&h=100&fit=crop",
      pwa_url: "https://ai-guardian.brog.tools",
      category: "AI Security",
      screenshots: [],
      status: "approved" as const,
      developerId: dev.id
    }
  ];

  for (const app of seedApps) {
    await storage.createApp(app);
  }
  console.log("Seeding complete.");
}
