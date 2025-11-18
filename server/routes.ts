import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import sharp from "sharp";
import { storage } from "./storage";
import { analyzePlanSheet } from "./openai";
import { convertPdfToImage, generateThumbnail } from "./pdf-processor";
import {
  insertProjectSchema,
  insertPlanSheetSchema,
  insertPhaseSchema,
  type SheetCategory,
} from "@shared/schema";
import { fromError } from "zod-validation-error";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/projects", async (req, res) => {
    try {
      const data = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(data);
      res.json(project);
    } catch (error: any) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/upload", upload.array('files', 20), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      const projectId = req.body.projectId || 'default-project';

      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const existingSheets = await storage.getPlanSheetsByProject(projectId);
      let pageNumber = existingSheets.length + 1;
      const uploadedSheets = [];

      for (const file of files) {
        let imageBuffer: Buffer;

        if (file.mimetype === 'application/pdf') {
          imageBuffer = await convertPdfToImage(file.buffer);
        } else if (file.mimetype.startsWith('image/')) {
          imageBuffer = await sharp(file.buffer)
            .jpeg({ quality: 90 })
            .toBuffer();
        } else {
          continue;
        }

        const thumbnailBuffer = await generateThumbnail(imageBuffer);
        
        const fullBase64 = imageBuffer.toString('base64');
        const thumbnailBase64 = thumbnailBuffer.toString('base64');

        const sheet = await storage.createPlanSheet({
          projectId,
          fileName: file.originalname,
          fileUrl: `data:image/jpeg;base64,${fullBase64}`,
          pageNumber: pageNumber++,
          category: null,
        });

        uploadedSheets.push({
          ...sheet,
          preview: `data:image/jpeg;base64,${thumbnailBase64}`,
        });
      }

      res.json({ sheets: uploadedSheets });
    } catch (error: any) {
      console.error('Upload error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/projects/:projectId/sheets", async (req, res) => {
    try {
      const sheets = await storage.getPlanSheetsByProject(req.params.projectId);
      res.json(sheets);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/sheets/:id", async (req, res) => {
    try {
      const validData = insertPlanSheetSchema.partial().parse(req.body);
      const sheet = await storage.updatePlanSheet(req.params.id, validData);
      if (!sheet) {
        return res.status(404).json({ error: "Sheet not found" });
      }
      res.json(sheet);
    } catch (error: any) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  app.delete("/api/sheets/:id", async (req, res) => {
    try {
      await storage.deletePlanSheet(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/projects/:projectId/phases", async (req, res) => {
    try {
      const data = insertPhaseSchema.parse({
        ...req.body,
        projectId: req.params.projectId,
      });
      const phase = await storage.createPhase(data);
      res.json(phase);
    } catch (error: any) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  app.get("/api/projects/:projectId/phases", async (req, res) => {
    try {
      const phases = await storage.getPhasesByProject(req.params.projectId);
      res.json(phases);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/phases/:id", async (req, res) => {
    try {
      const validData = insertPhaseSchema.partial().parse(req.body);
      const phase = await storage.updatePhase(req.params.id, validData);
      if (!phase) {
        return res.status(404).json({ error: "Phase not found" });
      }
      res.json(phase);
    } catch (error: any) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  app.delete("/api/phases/:id", async (req, res) => {
    try {
      await storage.deletePhase(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const { projectId, phaseId, sheetIds, scope } = req.body;

      if (!projectId || !sheetIds || !Array.isArray(sheetIds) || !scope) {
        return res.status(400).json({ error: "Invalid request parameters" });
      }

      await storage.deleteTakeoffsByProject(projectId);

      const allSheets = await storage.getPlanSheetsByProject(projectId);
      const allTakeoffs = [];

      for (const sheetId of sheetIds) {
        const targetSheet = allSheets.find(s => s.id === sheetId);

        if (!targetSheet || !targetSheet.category) {
          continue;
        }

        const category = targetSheet.category as SheetCategory;
        const scopeItems = scope[category] || [];

        if (scopeItems.length === 0) {
          continue;
        }

        const base64Match = targetSheet.fileUrl.match(/^data:image\/[^;]+;base64,(.+)$/);
        if (!base64Match) {
          console.error(`Invalid image data format for sheet ${sheetId}`);
          continue;
        }

        const base64Data = base64Match[1];

        try {
          const results = await analyzePlanSheet(base64Data, category, scopeItems);

          for (const result of results) {
            const takeoff = await storage.createQuantityTakeoff({
              projectId,
              phaseId: phaseId || null,
              category: result.category,
              itemDescription: result.itemDescription,
              quantity: result.quantity,
              unit: result.unit,
              itemType: result.itemType,
              metadata: { sheetId: targetSheet.id },
            });

            allTakeoffs.push(takeoff);
          }
        } catch (analysisError) {
          console.error(`Analysis failed for sheet ${sheetId}:`, analysisError);
        }
      }

      res.json({ takeoffs: allTakeoffs });
    } catch (error: any) {
      console.error('Analysis error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/projects/:projectId/takeoffs", async (req, res) => {
    try {
      const takeoffs = await storage.getTakeoffsByProject(req.params.projectId);
      res.json(takeoffs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/phases/:phaseId/takeoffs", async (req, res) => {
    try {
      const takeoffs = await storage.getTakeoffsByPhase(req.params.phaseId);
      res.json(takeoffs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
