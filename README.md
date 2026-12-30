# FlowGraph — SQL & Pipeline Lineage Visualizer

**FlowGraph** is a full-stack data lineage visualizer that imports public GitHub repositories, automatically classifies pipeline files (`SOURCE`, `ETL_JOB`, `TABLE`, `VIEW`), stores nodes and relationships in **Microsoft SQL Server**, and renders an interactive node-and-edge graph using **React Flow**.

---

## Screenshots

### Lineage Graph Canvas
![FlowGraph Lineage Graph](screenshots/result_lineage_graph.png)

### Interactive Node Inspector Drawer
![FlowGraph Node Inspector](screenshots/result_inspector_drawer.png)

---

## Key Features

* **Automated GitHub Import:** Paste any public GitHub repository URL to scan its file tree via the GitHub API and classify files by extension:
  * `.csv`, `.json`, `.xlsx` → `SOURCE` (`raw`)
  * `.py`, `.js`, `.ts` → `ETL_JOB` (`staging`)
  * `.sql` → `TABLE` / `VIEW` (`warehouse` / `bi`)
* **Interactive Lineage Canvas:** Built with `@xyflow/react` featuring custom node cards, animated `LOADS_INTO` edges, pan/zoom controls, dot-grid background, and a minimap.
* **Node Inspector Drawer:** Click any node to view its full path, type, layer, description, and direct repository link—or delete the node (along with its connected edges) from SQL Server.
* **Parameterized SQL Server Backend:** Uses a reusable `mssql` connection pool and parameterized queries across all REST endpoints.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, TypeScript, Tailwind CSS, React Flow (`@xyflow/react`), Lucide React |
| **Backend** | Node.js, Express, TypeScript (`tsx`), `mssql`, `cors`, `dotenv` |
| **Database** | Microsoft SQL Server (`flowgraph_db`) |

---

## Project Structure

```text
flowgraph-lineage/
├── client/                     # React + Vite + TypeScript frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── CustomNode.tsx
│   │   │   ├── ImportModal.tsx
│   │   │   └── InspectorDrawer.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   └── index.css
│   └── vite.config.ts
├── server/                     # Node.js + Express + TypeScript backend
│   ├── src/
│   │   ├── db/
│   │   │   ├── connection.ts
│   │   │   └── schema.sql
│   │   ├── routes/
│   │   │   ├── graphRoutes.ts
│   │   │   ├── nodeRoutes.ts
│   │   │   └── githubRoutes.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── .env.example
│   └── tsconfig.json
└── screenshots/                # Verification screenshots
```

---

## Getting Started (Local Setup)

### 1. Database Setup
Create the `flowgraph_db` database in **SQL Server Management Studio (SSMS)** and run the schema script located at `server/src/db/schema.sql`.

### 2. Backend Setup (`server/`)
```powershell
cd server
npm install
```

Copy `.env.example` to `.env` and fill in your local SQL Server credentials:
```env
PORT=5000
DB_SERVER=localhost
DB_NAME=flowgraph_db
DB_USER=your_username
DB_PASSWORD=your_password
DB_PORT=1433
```

Start the backend server:
```powershell
npm run dev
```
The API will run at `http://localhost:5000`.

### 3. Frontend Setup (`client/`)
Open a second terminal:
```powershell
cd client
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check backend and database status |
| `GET` | `/api/graph` | Fetch all nodes and lineage edges |
| `GET` | `/api/nodes/:id` | Fetch details, columns, and run history for a single node |
| `POST` | `/api/nodes` | Create a new node |
| `DELETE` | `/api/nodes/:id` | Delete a node and its connected edges |
| `POST` | `/api/import/github` | Import and classify a public GitHub repository |

---

## Roadmap

* [x] Phase 1: SQL Server schema design & connectivity
* [x] Phase 2: Express + TypeScript backend & GitHub importer
* [x] Phase 3: React Flow canvas & custom node components
* [x] Phase 4A: GitHub Import Modal & live repo verification
* [x] Phase 4B: Node Inspector Drawer & delete action
* [ ] Future: Drag-and-drop position persistence, column-level lineage view, and pipeline run history display

---

## Author

Built by **Dawa Samden Sherpa** — [@dawasamden1108](https://github.com/dawasamden1108)