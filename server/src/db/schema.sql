CREATE DATABASE flowgraph_db;
GO

USE flowgraph_db;
GO

-- 1. Nodes table: Every box on the map (file, script, table, or view)
CREATE TABLE nodes (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    node_type VARCHAR(30) NOT NULL,   -- SOURCE, ETL_JOB, TABLE, or VIEW
    layer VARCHAR(20) NOT NULL,       -- raw, staging, warehouse, or bi
    description VARCHAR(500),
    repo_url VARCHAR(255),
    pos_x FLOAT DEFAULT 0,
    pos_y FLOAT DEFAULT 0,
    created_at DATETIME DEFAULT GETDATE(),
    UNIQUE (name, repo_url)           -- Prevents duplicate files in the same repo
);

-- 2. Edges table: Arrows connecting one node to another
CREATE TABLE edges (
    id INT IDENTITY(1,1) PRIMARY KEY,
    source_node_id INT NOT NULL,
    target_node_id INT NOT NULL,
    relationship_type VARCHAR(50) NOT NULL,  -- e.g. EXTRACTS_FROM, FEEDS_VIEW
    created_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (source_node_id) REFERENCES nodes(id),
    FOREIGN KEY (target_node_id) REFERENCES nodes(id)
);

-- 3. Table Columns: Saves column details for SQL tables and views
CREATE TABLE table_columns (
    id INT IDENTITY(1,1) PRIMARY KEY,
    node_id INT NOT NULL,
    column_name VARCHAR(100) NOT NULL,
    data_type VARCHAR(50) NOT NULL,
    is_primary_key BIT DEFAULT 0,     -- 1 = Yes, 0 = No
    is_foreign_key BIT DEFAULT 0,     -- 1 = Yes, 0 = No
    FOREIGN KEY (node_id) REFERENCES nodes(id)
);

-- 4. Pipeline Runs: Logs whether an ETL job passed or failed
CREATE TABLE pipeline_runs (
    id INT IDENTITY(1,1) PRIMARY KEY,
    node_id INT NOT NULL,
    status VARCHAR(20) NOT NULL,      -- SUCCESS, FAILED, or RUNNING
    rows_processed INT DEFAULT 0,
    rows_rejected INT DEFAULT 0,
    duration_ms INT DEFAULT 0,
    run_time DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (node_id) REFERENCES nodes(id)
);
GO

