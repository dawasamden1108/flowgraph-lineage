import { Router, Request, Response } from 'express';
import sql from 'mssql';
import { poolPromise } from '../db/connection';

const router = Router();

router.post('/github', async (req: Request, res: Response) => {
  try {
    const { repoUrl } = req.body;
    if (!repoUrl || typeof repoUrl !== 'string') {
      return res.status(400).json({ error: 'repoUrl is required' });
    }

    // Parse owner and repo from URL
    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (!match) {
      return res.status(400).json({ error: 'Invalid GitHub repository URL' });
    }
    const owner = match[1];
    const repo = match[2].replace(/\.git$/, '');

    // Fetch repository file tree from GitHub public API
    const ghRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`);
    if (!ghRes.ok) {
      return res.status(404).json({ error: 'Could not read repository (make sure it is public and uses the main branch)' });
    }

    const ghData = (await ghRes.json()) as { tree: { path: string; type: string }[] };
    const files = ghData.tree.filter((item) => item.type === 'blob');

    const pool = await poolPromise;
    const createdNodes: { id: number; name: string; node_type: string }[] = [];

    let rawCount = 0;
    let etlCount = 0;
    let sqlCount = 0;

    for (const file of files) {
      const name = file.path.split('/').pop() || file.path;
      let node_type: 'SOURCE' | 'ETL_JOB' | 'TABLE' | 'VIEW' | null = null;
      let layer: 'raw' | 'staging' | 'warehouse' | 'bi' = 'raw';
      let pos_x = 50;
      let pos_y = 80;

      if (/\.(csv|json|xlsx)$/i.test(name)) {
        node_type = 'SOURCE';
        layer = 'raw';
        pos_x = 60;
        pos_y = 80 + rawCount * 120;
        rawCount++;
      } else if (/\.(py|js|ts)$/i.test(name) && !name.endsWith('.d.ts')) {
        node_type = 'ETL_JOB';
        layer = 'staging';
        pos_x = 340;
        pos_y = 80 + etlCount * 120;
        etlCount++;
      } else if (/\.sql$/i.test(name)) {
        node_type = name.toLowerCase().includes('view') ? 'VIEW' : 'TABLE';
        layer = node_type === 'VIEW' ? 'bi' : 'warehouse';
        pos_x = node_type === 'VIEW' ? 880 : 620;
        pos_y = 80 + sqlCount * 120;
        sqlCount++;
      }

      if (!node_type) continue;

      try {
        const result = await pool
          .request()
          .input('name', sql.VarChar, file.path)
          .input('node_type', sql.VarChar, node_type)
          .input('layer', sql.VarChar, layer)
          .input('description', sql.VarChar, `Imported from ${owner}/${repo}`)
          .input('repo_url', sql.VarChar, repoUrl)
          .input('pos_x', sql.Float, pos_x)
          .input('pos_y', sql.Float, pos_y)
          .query(`
            INSERT INTO nodes (name, node_type, layer, description, repo_url, pos_x, pos_y)
            OUTPUT INSERTED.id, INSERTED.name, INSERTED.node_type
            VALUES (@name, @node_type, @layer, @description, @repo_url, @pos_x, @pos_y)
          `);
        createdNodes.push(result.recordset[0]);
      } catch {
        // Skip duplicates if repo was already imported
      }
    }

    // Auto-connect SOURCE -> ETL_JOB -> TABLE/VIEW
    const sources = createdNodes.filter((n) => n.node_type === 'SOURCE');
    const jobs = createdNodes.filter((n) => n.node_type === 'ETL_JOB');
    const tables = createdNodes.filter((n) => n.node_type === 'TABLE' || n.node_type === 'VIEW');

    for (const s of sources) {
      if (jobs[0]) {
        await pool.request()
          .input('src', sql.Int, s.id)
          .input('tgt', sql.Int, jobs[0].id)
          .input('rel', sql.VarChar, 'EXTRACTS_FROM')
          .query('INSERT INTO edges (source_node_id, target_node_id, relationship_type) VALUES (@src, @tgt, @rel)');
      }
    }
    for (const j of jobs) {
      for (const t of tables) {
        await pool.request()
          .input('src', sql.Int, j.id)
          .input('tgt', sql.Int, t.id)
          .input('rel', sql.VarChar, t.node_type === 'VIEW' ? 'FEEDS_VIEW' : 'LOADS_INTO')
          .query('INSERT INTO edges (source_node_id, target_node_id, relationship_type) VALUES (@src, @tgt, @rel)');
      }
    }

    res.status(201).json({
      message: `Imported ${createdNodes.length} nodes from ${owner}/${repo}`,
      importedCount: createdNodes.length,
    });
  } catch (err) {
    res.status(500).json({ error: 'GitHub import failed' });
  }
});

export default router;