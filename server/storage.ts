import {
  type Project,
  type InsertProject,
  type PlanSheet,
  type InsertPlanSheet,
  type Phase,
  type InsertPhase,
  type PhaseSheetAssignment,
  type InsertPhaseSheetAssignment,
  type QuantityTakeoff,
  type InsertQuantityTakeoff,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createProject(project: InsertProject): Promise<Project>;
  getProject(id: string): Promise<Project | undefined>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  
  createPlanSheet(sheet: InsertPlanSheet): Promise<PlanSheet>;
  getPlanSheetsByProject(projectId: string): Promise<PlanSheet[]>;
  updatePlanSheet(id: string, updates: Partial<InsertPlanSheet>): Promise<PlanSheet | undefined>;
  deletePlanSheet(id: string): Promise<void>;
  
  createPhase(phase: InsertPhase): Promise<Phase>;
  getPhasesByProject(projectId: string): Promise<Phase[]>;
  getPhase(id: string): Promise<Phase | undefined>;
  updatePhase(id: string, updates: Partial<InsertPhase>): Promise<Phase | undefined>;
  deletePhase(id: string): Promise<void>;
  
  createPhaseSheetAssignment(assignment: InsertPhaseSheetAssignment): Promise<PhaseSheetAssignment>;
  getAssignmentsByPhase(phaseId: string): Promise<PhaseSheetAssignment[]>;
  deleteAssignmentsBySheet(sheetId: string): Promise<void>;
  
  createQuantityTakeoff(takeoff: InsertQuantityTakeoff): Promise<QuantityTakeoff>;
  getTakeoffsByProject(projectId: string): Promise<QuantityTakeoff[]>;
  getTakeoffsByPhase(phaseId: string): Promise<QuantityTakeoff[]>;
  deleteTakeoffsByProject(projectId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private projects: Map<string, Project>;
  private planSheets: Map<string, PlanSheet>;
  private phases: Map<string, Phase>;
  private phaseSheetAssignments: Map<string, PhaseSheetAssignment>;
  private quantityTakeoffs: Map<string, QuantityTakeoff>;

  constructor() {
    this.projects = new Map();
    this.planSheets = new Map();
    this.phases = new Map();
    this.phaseSheetAssignments = new Map();
    this.quantityTakeoffs = new Map();
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const project: Project = {
      ...insertProject,
      id,
      createdAt: new Date(),
    };
    this.projects.set(id, project);
    return project;
  }

  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async updateProject(id: string, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;

    const updated = { ...project, ...updates };
    this.projects.set(id, updated);
    return updated;
  }

  async createPlanSheet(insertSheet: InsertPlanSheet): Promise<PlanSheet> {
    const id = randomUUID();
    const sheet: PlanSheet = {
      ...insertSheet,
      id,
      uploadedAt: new Date(),
    };
    this.planSheets.set(id, sheet);
    return sheet;
  }

  async getPlanSheetsByProject(projectId: string): Promise<PlanSheet[]> {
    return Array.from(this.planSheets.values()).filter(
      (sheet) => sheet.projectId === projectId
    );
  }

  async updatePlanSheet(id: string, updates: Partial<InsertPlanSheet>): Promise<PlanSheet | undefined> {
    const sheet = this.planSheets.get(id);
    if (!sheet) return undefined;

    const updated = { ...sheet, ...updates };
    this.planSheets.set(id, updated);
    return updated;
  }

  async deletePlanSheet(id: string): Promise<void> {
    this.planSheets.delete(id);
    await this.deleteAssignmentsBySheet(id);
  }

  async createPhase(insertPhase: InsertPhase): Promise<Phase> {
    const id = randomUUID();
    const phase: Phase = {
      ...insertPhase,
      id,
      createdAt: new Date(),
    };
    this.phases.set(id, phase);
    return phase;
  }

  async getPhasesByProject(projectId: string): Promise<Phase[]> {
    return Array.from(this.phases.values())
      .filter((phase) => phase.projectId === projectId)
      .sort((a, b) => a.order - b.order);
  }

  async getPhase(id: string): Promise<Phase | undefined> {
    return this.phases.get(id);
  }

  async updatePhase(id: string, updates: Partial<InsertPhase>): Promise<Phase | undefined> {
    const phase = this.phases.get(id);
    if (!phase) return undefined;

    const updated = { ...phase, ...updates };
    this.phases.set(id, updated);
    return updated;
  }

  async deletePhase(id: string): Promise<void> {
    this.phases.delete(id);
    Array.from(this.phaseSheetAssignments.entries()).forEach(([key, assignment]) => {
      if (assignment.phaseId === id) {
        this.phaseSheetAssignments.delete(key);
      }
    });
  }

  async createPhaseSheetAssignment(insertAssignment: InsertPhaseSheetAssignment): Promise<PhaseSheetAssignment> {
    const id = randomUUID();
    const assignment: PhaseSheetAssignment = {
      ...insertAssignment,
      id,
    };
    this.phaseSheetAssignments.set(id, assignment);
    return assignment;
  }

  async getAssignmentsByPhase(phaseId: string): Promise<PhaseSheetAssignment[]> {
    return Array.from(this.phaseSheetAssignments.values()).filter(
      (assignment) => assignment.phaseId === phaseId
    );
  }

  async deleteAssignmentsBySheet(sheetId: string): Promise<void> {
    Array.from(this.phaseSheetAssignments.entries()).forEach(([key, assignment]) => {
      if (assignment.sheetId === sheetId) {
        this.phaseSheetAssignments.delete(key);
      }
    });
  }

  async createQuantityTakeoff(insertTakeoff: InsertQuantityTakeoff): Promise<QuantityTakeoff> {
    const id = randomUUID();
    const takeoff: QuantityTakeoff = {
      ...insertTakeoff,
      id,
      analyzedAt: new Date(),
    };
    this.quantityTakeoffs.set(id, takeoff);
    return takeoff;
  }

  async getTakeoffsByProject(projectId: string): Promise<QuantityTakeoff[]> {
    return Array.from(this.quantityTakeoffs.values()).filter(
      (takeoff) => takeoff.projectId === projectId
    );
  }

  async getTakeoffsByPhase(phaseId: string): Promise<QuantityTakeoff[]> {
    return Array.from(this.quantityTakeoffs.values()).filter(
      (takeoff) => takeoff.phaseId === phaseId
    );
  }

  async deleteTakeoffsByProject(projectId: string): Promise<void> {
    Array.from(this.quantityTakeoffs.entries()).forEach(([key, takeoff]) => {
      if (takeoff.projectId === projectId) {
        this.quantityTakeoffs.delete(key);
      }
    });
  }
}

export const storage = new MemStorage();
