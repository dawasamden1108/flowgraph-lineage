import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import graphRoutes from './routes/graphRoutes';
import nodeRoutes from './routes/nodeRoutes';
import githubRoutes from './routes/githubRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/graph', graphRoutes);
app.use('/api/nodes', nodeRoutes);
app.use('/api/import', githubRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'FlowGraph API' });
});

app.listen(PORT, () => {
  console.log(`FlowGraph API running on http://localhost:${PORT}`);
});