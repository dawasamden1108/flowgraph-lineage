import { Router, Request, Response } from 'express';
import sql from 'mssql';
import { poolPromise } from '../db/connection';

const router = Router();

// Get single node + its columns and recent runs
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const pool = await poolPromise;
    const id = Number(req.params.id);

    const node = await pool.request().input('id', sql.Int, id).query('SELECT * FROM nodes WHERE id = @id');
    if (node.recordset.length === 0) {
      return res.status(404).json({ error: 'Node not found' });
    }

    const columns = await pool.request().input('id', sql.Int, id).query('SELECT * FROM table_columns WHERE node_id = @id');
    const runs = await pool.request().input('id', sql.Int, id).query('SELECT * FROM pipeline_runs WHERE node_id = @id ORDER BY run_time DESC');

    res.json({
      ...node.recordset[0],
      columns: columns.recordset,
      runs: runs.recordset,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch node details' });
  }
});

// Create a new node
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, node_type, layer, description, repo_url, pos_x = 100, pos_y = 100 } = req.body;
    const pool = await poolPromise;

    const result = await pool
      .request()
      .input('name', sql.VarChar, name)
      .input('node_type', sql.VarChar, node_type)
      .input('layer', sql.VarChar, layer)
      .input('description', sql.VarChar, description || null)
      .input('repo_url', sql.VarChar, repo_url || null)
      .input('pos_x', sql.Float, pos_x)
      .input('pos_y', sql.Float, pos_y)
      .query(`
        INSERT INTO nodes (name, node_type, layer, description, repo_url, pos_x, pos_y)
        OUTPUT INSERTED.*
        VALUES (@name, @node_type, @layer, @description, @repo_url, @pos_x, @pos_y)
      `);

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    res.status(400).json({ error: 'Failed to create node (it may already exist for this repo)' });
  }
});

// Delete a node and its connected records
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const pool = await poolPromise;
    const id = Number(req.params.id);

    await pool.request().input('id', sql.Int, id).query('DELETE FROM edges WHERE source_node_id = @id OR target_node_id = @id');
    await pool.request().input('id', sql.Int, id).query('DELETE FROM table_columns WHERE node_id = @id');
    await pool.request().input('id', sql.Int, id).query('DELETE FROM pipeline_runs WHERE node_id = @id');
    await pool.request().input('id', sql.Int, id).query('DELETE FROM nodes WHERE id = @id');

    res.json({ message: 'Node deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete node' });
  }
});

export default router;