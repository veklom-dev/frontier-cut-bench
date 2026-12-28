import { timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import {
  createM2mEngine,
  type AppsScriptBatchRequest,
  type LifecyclePhase,
  type ResourceStatus,
} from './src/lib/m2mLifecycle.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function verifyOptionalAppsScriptToken(req: Request): boolean {
  const configured = process.env.APPS_SCRIPT_WEBHOOK_SECRET?.trim();
  if (!configured) return true;
  const headerToken = String(
    req.header('X-Apps-Script-Token') ||
      req.header('Authorization')?.replace(/^Bearer\s+/i, '') ||
      ''
  ).trim();
  if (!headerToken) return false;
  const a = Buffer.from(configured, 'utf8');
  const b = Buffer.from(headerToken, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function startServer() {
  const app = express();
  const stateFile =
    process.env.VEKLOM_STATE_FILE?.trim() || path.resolve(__dirname, '.data', 'veklom-ledger.json');
  const engine = createM2mEngine({ stateFile, seed: false });

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  // Baseline security headers for API responses
  app.use('/api', (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (IS_PROD) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // 1. Full-Maturity GET Root Directory (Richardson Level 3 HATEOAS)
  app.get('/api/v1', (req: Request, res: Response) => {
    const etag = engine.computeCollectionEtag();
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'no-cache');
    if (req.header('If-None-Match') === etag) {
      res.status(304).end();
      return;
    }
    const dir = engine.getDirectory();
    res.setHeader('X-Veklom-Epoch', String(dir.epoch));
    res.status(200).json(dir);
  });

  // 2. Real Runtime Health & Measured Telemetry
  app.get('/api/v1/health', (_req: Request, res: Response) => {
    const snap = engine.getLifecycleSnapshot();
    const metrics = engine.getMetrics();
    const mem = process.memoryUsage();
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Veklom-Epoch', String(snap.epoch));
    res.status(metrics.receiptChainValid ? 200 : 503).json({
      status: metrics.receiptChainValid ? 'nominal' : 'degraded',
      epoch: snap.epoch,
      activePhase: snap.activePhase,
      grantedToolCount: snap.grantedTools.length,
      appsScriptTokenConfigured: Boolean(process.env.APPS_SCRIPT_WEBHOOK_SECRET?.trim()),
      persistenceEnabled: metrics.persistenceEnabled,
      runtime: {
        nodeVersion: process.version,
        uptimeSec: Number(process.uptime().toFixed(2)),
        rssMb: Number((mem.rss / (1024 * 1024)).toFixed(2)),
        heapUsedMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
      },
      ledger: {
        resourceCount: metrics.resourceCount,
        receiptCount: metrics.receiptCount,
        receiptChainValid: metrics.receiptChainValid,
        headDigest: metrics.headDigest,
        lastVerifyLatencyMs: metrics.lastVerifyLatencyMs,
        lastExecuteLatencyMs: metrics.lastExecuteLatencyMs,
        latestReceiptWireBytes: metrics.latestReceiptWireBytes,
      },
    });
  });

  // 3. Active Lifecycle Snapshot + JIT Tool Surface
  app.get('/api/v1/lifecycle', (req: Request, res: Response) => {
    const snap = engine.getLifecycleSnapshot();
    res.setHeader('ETag', snap.etag);
    res.setHeader('X-Veklom-Epoch', String(snap.epoch));
    res.setHeader('Cache-Control', 'no-cache');
    if (req.header('If-None-Match') === snap.etag) {
      res.status(304).end();
      return;
    }
    res.status(200).json(snap);
  });

  app.post('/api/v1/lifecycle/phase', (req: Request, res: Response) => {
    const phase = String(req.body?.phase ?? '').trim() as LifecyclePhase;
    const result = engine.setPhase(phase);
    res.setHeader('Cache-Control', 'no-store');
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.setHeader('X-Veklom-Epoch', String(result.data.epoch));
    res.status(200).json(result.data);
  });

  // 4. Full-Maturity Resource Collection & Item CRUD (GET w/ ETag, POST w/ Idempotency, PATCH w/ HTTP 423, DELETE w/ VCP Erasure)
  app.get('/api/v1/resources', (req: Request, res: Response) => {
    const etag = engine.computeCollectionEtag();
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'no-cache');
    if (req.header('If-None-Match') === etag && !req.query.status && !req.query.app) {
      res.status(304).end();
      return;
    }
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const appFilter = typeof req.query.app === 'string' ? req.query.app : undefined;
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;
    const data = engine.listResources({
      status,
      app: appFilter,
      limit: Number.isFinite(limit) ? limit : undefined,
    });
    res.setHeader('X-Veklom-Epoch', String(data.epoch));
    res.status(200).json(data);
  });

  app.get('/api/v1/resources/:id', (req: Request, res: Response) => {
    const item = engine.getResourceById(String(req.params.id || ''));
    if (!item) {
      res.status(404).json({ error: 'Resource not found.' });
      return;
    }
    res.setHeader('X-Veklom-Epoch', String(item.epoch));
    res.status(200).json(item);
  });

  app.post('/api/v1/resources', (req: Request, res: Response) => {
    const idemKey = req.header('Idempotency-Key')?.trim();
    const result = engine.createResource(
      {
        title: String(req.body?.title ?? ''),
        app: String(req.body?.app ?? ''),
        amountUsd: Number(req.body?.amountUsd ?? 0),
        source:
          req.body?.source === 'Google Apps Script' || req.body?.source === 'Local AI Manager'
            ? req.body.source
            : 'WebMCP',
      },
      idemKey
    );
    res.setHeader('Cache-Control', 'no-store');
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.setHeader('Location', result.data._links.self);
    res.setHeader('X-Veklom-Epoch', String(result.data.epoch));
    res.status(result.status).json(result.data);
  });

  app.patch('/api/v1/resources/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const status = typeof req.body?.status === 'string' ? (req.body.status as ResourceStatus) : undefined;
    const cmdEpoch = typeof req.body?.cmdEpoch === 'number' ? req.body.cmdEpoch : undefined;
    const actor = typeof req.body?.actor === 'string' ? req.body.actor.slice(0, 64) : undefined;

    const result = engine.patchResource(id, { status, cmdEpoch, actor });
    res.setHeader('Cache-Control', 'no-store');
    if (!result.ok) {
      res.status(result.status).json({ error: result.error, epoch: 'epoch' in result ? result.epoch : undefined });
      return;
    }
    res.setHeader('X-Veklom-Epoch', String(result.data.epoch));
    res.status(200).json({ resource: result.data, receipt: result.receipt });
  });

  app.delete('/api/v1/resources/:id', (req: Request, res: Response) => {
    const result = engine.deleteResourceVcpErasure(String(req.params.id || ''));
    res.setHeader('Cache-Control', 'no-store');
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.setHeader('X-Veklom-Epoch', String(result.data.epoch));
    res.status(200).json({ resource: result.data, receipt: result.receipt });
  });

  // 5. Verifiable SCITT / Vaara / Sello Receipts Ledger
  app.get('/api/v1/receipts', (req: Request, res: Response) => {
    const resourceId = typeof req.query.resourceId === 'string' ? req.query.resourceId : undefined;
    const data = engine.listReceipts(resourceId);
    res.setHeader('X-Veklom-Epoch', String(data.epoch));
    res.status(200).json(data);
  });

  app.get('/api/v1/receipts/verify', (_req: Request, res: Response) => {
    const verification = engine.verifyReceiptChain();
    res.setHeader('Cache-Control', 'no-store');
    res.status(verification.valid ? 200 : 409).json(verification);
  });

  // 6. WebMCP Just-In-Time (JIT) Least-Privilege Tool Discovery & Execution Gateway
  app.get('/api/webmcp/tools', (req: Request, res: Response) => {
    const snap = engine.getLifecycleSnapshot();
    res.setHeader('ETag', snap.etag);
    res.setHeader('X-Veklom-Epoch', String(snap.epoch));
    res.setHeader('Cache-Control', 'no-cache');
    if (req.header('If-None-Match') === snap.etag) {
      res.status(304).end();
      return;
    }
    res.status(200).json({
      protocol: 'W3C WebMCP / JIT Phase-Scoped Manifest',
      epoch: snap.epoch,
      activePhase: snap.activePhase,
      policy: 'Least-privilege: only tools authorized for the active lifecycle phase are exposed.',
      tools: snap.grantedTools,
      withheldCount: snap.withheldTools.length,
    });
  });

  app.post('/api/webmcp/invoke', (req: Request, res: Response) => {
    const name = String(req.body?.name ?? '').trim();
    const args =
      req.body?.arguments && typeof req.body.arguments === 'object'
        ? (req.body.arguments as Record<string, unknown>)
        : {};
    const outcome = engine.invokeWebMcpTool(name, args);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Veklom-Epoch', String(outcome.epoch));
    res.status(outcome.status).json(outcome);
  });

  // 7. 100% Google Apps Script-Compatible Bulk Batch Webhook
  app.post('/api/apps-script/webhook', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!verifyOptionalAppsScriptToken(req)) {
      res.status(401).json({ error: 'Invalid or missing X-Apps-Script-Token.' });
      return;
    }
    const idemKey = req.header('Idempotency-Key')?.trim();
    const body = req.body as AppsScriptBatchRequest;
    const result = engine.processAppsScriptBatch(body, idemKey);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.setHeader('X-Veklom-Epoch', String(result.data.epoch));
    res.status(200).json(result.data);
  });

  // Frontend mounting: Vite middlewares in dev, built static dist/ in prod
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Veklom Sovereign M2M + WebMCP Server listening on http://0.0.0.0:${PORT}`);
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}; shutting down Veklom Sovereign server cleanly...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start Veklom Sovereign server:', err);
  process.exit(1);
});
