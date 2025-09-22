import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertCertificateSchema, insertCourseSchema, insertStudentProgressSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // User routes
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid user data" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(req.params.id, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Certificate routes
  app.get("/api/certificates/user/:userId", async (req, res) => {
    try {
      const certificates = await storage.getCertificateByUserId(req.params.userId);
      res.json(certificates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch certificates" });
    }
  });

  app.post("/api/certificates", async (req, res) => {
    try {
      const certificateData = insertCertificateSchema.parse(req.body);
      const certificate = await storage.createCertificate(certificateData);
      res.json(certificate);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid certificate data" });
    }
  });

  app.get("/api/certificates/verify/:certificateId", async (req, res) => {
    try {
      const certificate = await storage.getCertificateByCertificateId(req.params.certificateId);
      if (!certificate) {
        return res.status(404).json({ message: "Certificate not found" });
      }
      
      const user = await storage.getUser(certificate.userId);
      res.json({
        ...certificate,
        holder: user?.name || "Unknown"
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to verify certificate" });
    }
  });

  app.put("/api/certificates/:id", async (req, res) => {
    try {
      const updates = req.body;
      const certificate = await storage.updateCertificate(req.params.id, updates);
      if (!certificate) {
        return res.status(404).json({ message: "Certificate not found" });
      }
      res.json(certificate);
    } catch (error) {
      res.status(500).json({ message: "Failed to update certificate" });
    }
  });

  // Search routes
  app.get("/api/search/learners", async (req, res) => {
    try {
      const { skills, nsqfLevel, location } = req.query;
      
      const filters: { skills?: string[], nsqfLevel?: number, location?: string } = {};
      
      if (skills) {
        filters.skills = Array.isArray(skills) ? skills as string[] : [skills as string];
      }
      
      if (nsqfLevel) {
        filters.nsqfLevel = parseInt(nsqfLevel as string);
      }
      
      if (location) {
        filters.location = location as string;
      }
      
      const learners = await storage.searchLearners(filters);
      
      // Enrich with certificate data
      const enrichedLearners = await Promise.all(
        learners.map(async (learner) => {
          const certificates = await storage.getCertificateByUserId(learner.id);
          const avgNsqfLevel = certificates.length > 0 
            ? certificates.reduce((sum, cert) => sum + cert.nsqfLevel, 0) / certificates.length
            : 0;
          
          return {
            ...learner,
            certificates,
            avgNsqfLevel: Math.round(avgNsqfLevel * 10) / 10
          };
        })
      );
      
      res.json(enrichedLearners);
    } catch (error) {
      res.status(500).json({ message: "Failed to search learners" });
    }
  });

  // Course routes
  app.get("/api/courses/provider/:providerId", async (req, res) => {
    try {
      const courses = await storage.getCoursesByProviderId(req.params.providerId);
      res.json(courses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.post("/api/courses", async (req, res) => {
    try {
      const courseData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse(courseData);
      res.json(course);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid course data" });
    }
  });

  // Student progress routes
  app.get("/api/progress/student/:studentId", async (req, res) => {
    try {
      const progress = await storage.getProgressByStudentId(req.params.studentId);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student progress" });
    }
  });

  app.get("/api/progress/course/:courseId", async (req, res) => {
    try {
      const progress = await storage.getProgressByCourseId(req.params.courseId);
      
      // Enrich with student data
      const enrichedProgress = await Promise.all(
        progress.map(async (p) => {
          const student = await storage.getUser(p.studentId);
          const course = await storage.getCourse(p.courseId);
          return {
            ...p,
            student,
            course
          };
        })
      );
      
      res.json(enrichedProgress);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch course progress" });
    }
  });

  app.post("/api/progress", async (req, res) => {
    try {
      const progressData = insertStudentProgressSchema.parse(req.body);
      const progress = await storage.createStudentProgress(progressData);
      res.json(progress);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid progress data" });
    }
  });

  app.put("/api/progress/:id", async (req, res) => {
    try {
      const updates = req.body;
      const progress = await storage.updateStudentProgress(req.params.id, updates);
      if (!progress) {
        return res.status(404).json({ message: "Progress record not found" });
      }
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to update progress" });
    }
  });

  // Statistics routes
  app.get("/api/stats/provider/:providerId", async (req, res) => {
    try {
      const courses = await storage.getCoursesByProviderId(req.params.providerId);
      const certificates = await storage.searchCertificates({ provider: req.params.providerId });
      
      let totalStudents = 0;
      let completedStudents = 0;
      
      for (const course of courses) {
        const progress = await storage.getProgressByCourseId(course.id);
        totalStudents += progress.length;
        completedStudents += progress.filter(p => p.status === 'completed').length;
      }
      
      res.json({
        totalStudents,
        certificatesIssued: certificates.length,
        activeCourses: courses.filter(c => c.status === 'active').length,
        averageRating: 4.8 // Mock rating for demo
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch provider stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
