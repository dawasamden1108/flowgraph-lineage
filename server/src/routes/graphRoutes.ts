import { Router, Request, Response } from 'express';
import { poolPromise } from '../db/connection';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const pool = await poolPromise;
    const nodesResult = await pool.request().query('SELECT * FROM nodes ORDER BY id');
    const edgesResult = await pool.request().query('SELECT * FROM edges ORDER BY id');

    res.json({
      nodes: nodesResult.recordset,
      edges: edgesResult.recordset,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load graph data' });
  }
});

export default router;