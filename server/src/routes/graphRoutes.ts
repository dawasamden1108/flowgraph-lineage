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

router.delete('/', async (_req, res) => {
  try {
    const pool = await poolPromise;
    // Delete child tables first so foreign key constraints don't fail
    await pool.request().query('DELETE FROM pipeline_runs');
    await pool.request().query('DELETE FROM table_columns');
    await pool.request().query('DELETE FROM edges');
    await pool.request().query('DELETE FROM nodes');
    res.json({ message: 'Graph cleared successfully' });
  } catch (err) {
    console.error('Error clearing graph:', err);
    res.status(500).json({ error: 'Failed to clear graph' });
  }
});

export default router;