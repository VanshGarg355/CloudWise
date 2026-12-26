import { Router } from 'express';
import { execSync } from 'node:child_process';
import { estimateWorkload, RATE_CARD, TRAFFIC_TEMPLATES } from './engine.js';
import {
  getAllScenarios,
  getScenarioById,
  createScenario,
  deleteScenario,
  isValidUUID,
  getStorageMode,
} from './storage.js';

const router = Router();

function resolveCommitHash() {
  if (process.env.GIT_COMMIT) return process.env.GIT_COMMIT;
  if (process.env.RENDER_GIT_COMMIT) return process.env.RENDER_GIT_COMMIT;
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'dev';
  }
}

export function buildHealthPayload() {
  return {
    app: 'NimbusIQ',
    roll_no: process.env.ROLL_NO || 'YOUR_ROLL_NUMBER',
    problem: Number(process.env.PROBLEM || 2),
    commit: resolveCommitHash(),
    storage: getStorageMode(),
  };
}

// Health check
router.get('/health', (_req, res) => {
  res.json(buildHealthPayload());
});

// Rate card & traffic templates metadata
router.get('/rate-card', (_req, res) => {
  res.json({ rateCard: RATE_CARD, templates: TRAFFIC_TEMPLATES });
});

// Workload estimation engine endpoint
router.post('/estimate', (req, res) => {
  const result = estimateWorkload(req.body);
  if (!result.ok) {
    return res.status(400).json({ error: 'Validation failed', details: result.errors });
  }
  return res.json(result);
});

// Saved scenarios CRUD
router.get('/scenarios', async (_req, res, next) => {
  try {
    const scenarios = await getAllScenarios();
    return res.json(scenarios);
  } catch (err) {
    return next(err);
  }
});

router.get('/scenarios/:id', async (req, res, next) => {
  try {
    if (!isValidUUID(req.params.id)) {
      return res.status(400).json({ error: 'Invalid scenario UUID' });
    }
    const scenario = await getScenarioById(req.params.id);
    if (!scenario) {
      return res.status(404).json({ error: 'Scenario not found' });
    }
    return res.json(scenario);
  } catch (err) {
    return next(err);
  }
});

router.post('/scenarios', async (req, res, next) => {
  try {
    const result = estimateWorkload(req.body);
    if (!result.ok) {
      return res.status(400).json({ error: 'Validation failed', details: result.errors });
    }
    const saved = await createScenario(req.body, result);
    return res.status(201).json(saved);
  } catch (err) {
    return next(err);
  }
});

router.delete('/scenarios/:id', async (req, res, next) => {
  try {
    if (!isValidUUID(req.params.id)) {
      return res.status(400).json({ error: 'Invalid scenario UUID' });
    }
    const removed = await deleteScenario(req.params.id);
    if (!removed) {
      return res.status(404).json({ error: 'Scenario not found' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
