import { type User, type InsertUser, type Certificate, type InsertCertificate, type Course, type InsertCourse, type StudentProgress, type InsertStudentProgress } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getUsersByType(userType: string): Promise<User[]>;

  // Certificate operations
  getCertificate(id: string): Promise<Certificate | undefined>;
  getCertificateByUserId(userId: string): Promise<Certificate[]>;
  getCertificateByCertificateId(certificateId: string): Promise<Certificate | undefined>;
  createCertificate(certificate: InsertCertificate): Promise<Certificate>;
  updateCertificate(id: string, updates: Partial<Certificate>): Promise<Certificate | undefined>;
  searchCertificates(filters: { skills?: string[], nsqfLevel?: number, provider?: string }): Promise<Certificate[]>;

  // Course operations
  getCourse(id: string): Promise<Course | undefined>;
  getCoursesByProviderId(providerId: string): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, updates: Partial<Course>): Promise<Course | undefined>;
  getAllCourses(): Promise<Course[]>;

  // Student progress operations
  getStudentProgress(studentId: string, courseId: string): Promise<StudentProgress | undefined>;
  getProgressByStudentId(studentId: string): Promise<StudentProgress[]>;
  getProgressByCourseId(courseId: string): Promise<StudentProgress[]>;
  createStudentProgress(progress: InsertStudentProgress): Promise<StudentProgress>;
  updateStudentProgress(id: string, updates: Partial<StudentProgress>): Promise<StudentProgress | undefined>;

  // Search operations
  searchLearners(filters: { skills?: string[], nsqfLevel?: number, location?: string }): Promise<User[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private certificates: Map<string, Certificate>;
  private courses: Map<string, Course>;
  private studentProgress: Map<string, StudentProgress>;

  constructor() {
    this.users = new Map();
    this.certificates = new Map();
    this.courses = new Map();
    this.studentProgress = new Map();
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      title: insertUser.title ?? null,
      location: insertUser.location ?? null,
      avatar: insertUser.avatar ?? null,
      id,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUsersByType(userType: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.userType === userType);
  }

  // Certificate operations
  async getCertificate(id: string): Promise<Certificate | undefined> {
    return this.certificates.get(id);
  }

  async getCertificateByUserId(userId: string): Promise<Certificate[]> {
    return Array.from(this.certificates.values()).filter(cert => cert.userId === userId);
  }

  async getCertificateByCertificateId(certificateId: string): Promise<Certificate | undefined> {
    return Array.from(this.certificates.values()).find(cert => cert.certificateId === certificateId);
  }

  async createCertificate(insertCertificate: InsertCertificate): Promise<Certificate> {
    const id = randomUUID();
    const certificateId = `CERT-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const qrCode = `https://credentialhub.com/verify/${certificateId}`;
    
    const certificate: Certificate = {
      ...insertCertificate,
      skills: insertCertificate.skills as string[],
      status: insertCertificate.status ?? "pending",
      id,
      certificateId,
      qrCode,
      createdAt: new Date()
    };
    this.certificates.set(id, certificate);
    return certificate;
  }

  async updateCertificate(id: string, updates: Partial<Certificate>): Promise<Certificate | undefined> {
    const certificate = this.certificates.get(id);
    if (!certificate) return undefined;
    
    const updatedCertificate = { ...certificate, ...updates };
    this.certificates.set(id, updatedCertificate);
    return updatedCertificate;
  }

  async searchCertificates(filters: { skills?: string[], nsqfLevel?: number, provider?: string }): Promise<Certificate[]> {
    return Array.from(this.certificates.values()).filter(cert => {
      if (filters.skills && filters.skills.length > 0) {
        const hasMatchingSkill = filters.skills.some(skill => 
          cert.skills.some(certSkill => 
            certSkill.toLowerCase().includes(skill.toLowerCase())
          )
        );
        if (!hasMatchingSkill) return false;
      }
      
      if (filters.nsqfLevel && cert.nsqfLevel < filters.nsqfLevel) return false;
      
      if (filters.provider && !cert.provider.toLowerCase().includes(filters.provider.toLowerCase())) return false;
      
      return true;
    });
  }

  // Course operations
  async getCourse(id: string): Promise<Course | undefined> {
    return this.courses.get(id);
  }

  async getCoursesByProviderId(providerId: string): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(course => course.providerId === providerId);
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const id = randomUUID();
    const course: Course = {
      ...insertCourse,
      skills: insertCourse.skills as string[],
      description: insertCourse.description ?? null,
      duration: insertCourse.duration ?? null,
      status: insertCourse.status ?? "active",
      id,
      createdAt: new Date()
    };
    this.courses.set(id, course);
    return course;
  }

  async updateCourse(id: string, updates: Partial<Course>): Promise<Course | undefined> {
    const course = this.courses.get(id);
    if (!course) return undefined;
    
    const updatedCourse = { ...course, ...updates };
    this.courses.set(id, updatedCourse);
    return updatedCourse;
  }

  async getAllCourses(): Promise<Course[]> {
    return Array.from(this.courses.values());
  }

  // Student progress operations
  async getStudentProgress(studentId: string, courseId: string): Promise<StudentProgress | undefined> {
    return Array.from(this.studentProgress.values())
      .find(progress => progress.studentId === studentId && progress.courseId === courseId);
  }

  async getProgressByStudentId(studentId: string): Promise<StudentProgress[]> {
    return Array.from(this.studentProgress.values()).filter(progress => progress.studentId === studentId);
  }

  async getProgressByCourseId(courseId: string): Promise<StudentProgress[]> {
    return Array.from(this.studentProgress.values()).filter(progress => progress.courseId === courseId);
  }

  async createStudentProgress(insertProgress: InsertStudentProgress): Promise<StudentProgress> {
    const id = randomUUID();
    const progress: StudentProgress = {
      ...insertProgress,
      status: insertProgress.status ?? "enrolled",
      progressPercentage: insertProgress.progressPercentage ?? 0,
      id,
      enrolledAt: new Date(),
      completedAt: null
    };
    this.studentProgress.set(id, progress);
    return progress;
  }

  async updateStudentProgress(id: string, updates: Partial<StudentProgress>): Promise<StudentProgress | undefined> {
    const progress = this.studentProgress.get(id);
    if (!progress) return undefined;
    
    const updatedProgress = { ...progress, ...updates };
    if (updates.status === 'completed' && !updatedProgress.completedAt) {
      updatedProgress.completedAt = new Date();
    }
    this.studentProgress.set(id, updatedProgress);
    return updatedProgress;
  }

  // Search operations
  async searchLearners(filters: { skills?: string[], nsqfLevel?: number, location?: string }): Promise<User[]> {
    const learners = await this.getUsersByType('learner');
    
    const results = [];
    for (const learner of learners) {
      const certificates = await this.getCertificateByUserId(learner.id);
      
      let matches = true;
      
      if (filters.skills && filters.skills.length > 0) {
        const hasMatchingSkill = certificates.some(cert =>
          filters.skills!.some(skill =>
            cert.skills.some(certSkill =>
              certSkill.toLowerCase().includes(skill.toLowerCase())
            )
          )
        );
        if (!hasMatchingSkill) matches = false;
      }
      
      if (filters.nsqfLevel && certificates.length > 0) {
        const maxNsqfLevel = Math.max(...certificates.map(cert => cert.nsqfLevel));
        if (maxNsqfLevel < filters.nsqfLevel) matches = false;
      }
      
      if (filters.location && learner.location && 
          !learner.location.toLowerCase().includes(filters.location.toLowerCase())) {
        matches = false;
      }
      
      if (matches) {
        results.push(learner);
      }
    }
    
    return results;
  }
}

export const storage = new MemStorage();
