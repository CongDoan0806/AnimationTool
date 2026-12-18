const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const dbPath = process.env.STUDIO_DB_PATH || path.join(__dirname, '..', 'data', 'studio.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

let db = null;

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    story_idea TEXT,
    style TEXT,
    duration INTEGER,
    resolution TEXT,
    frame_rate INTEGER,
    language TEXT DEFAULT 'vi',
    tone TEXT,
    audience TEXT,
    characters_count INTEGER DEFAULT 3,
    dialogue_requirements TEXT,
    music_requirements TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS characters (
    id TEXT PRIMARY KEY,
    project_id TEXT REFERENCES projects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    species TEXT,
    age_category TEXT,
    personality TEXT,
    role TEXT,
    body_proportions TEXT,
    main_colors TEXT,
    clothing TEXT,
    accessories TEXT,
    voice_profile TEXT,
    animation_profile TEXT,
    design_references TEXT,
    approved INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS stories (
    id TEXT PRIMARY KEY,
    project_id TEXT REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT,
    synopsis TEXT,
    genre TEXT,
    theme TEXT,
    setting TEXT,
    characters TEXT,
    beginning TEXT,
    conflict TEXT,
    development TEXT,
    climax TEXT,
    ending TEXT,
    narration TEXT,
    emotional_beats TEXT,
    raw_json TEXT,
    validated INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS scenes (
    id TEXT PRIMARY KEY,
    story_id TEXT REFERENCES stories(id) ON DELETE CASCADE,
    scene_id TEXT NOT NULL,
    title TEXT,
    location TEXT,
    time_of_day TEXT,
    characters_present TEXT,
    duration INTEGER,
    camera_framing TEXT,
    camera_movement TEXT,
    character_actions TEXT,
    facial_expressions TEXT,
    dialogue TEXT,
    audio_requirements TEXT,
    transition TEXT,
    background_requirements TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS shots (
    id TEXT PRIMARY KEY,
    scene_id TEXT REFERENCES scenes(id) ON DELETE CASCADE,
    shot_id TEXT NOT NULL,
    visual_description TEXT,
    character_positions TEXT,
    camera_angle TEXT,
    camera_distance TEXT,
    camera_movement TEXT,
    background TEXT,
    character_expressions TEXT,
    character_actions TEXT,
    estimated_duration INTEGER,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS backgrounds (
    id TEXT PRIMARY KEY,
    project_id TEXT REFERENCES projects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT,
    path TEXT,
    day_night TEXT DEFAULT 'day',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS dialogues (
    id TEXT PRIMARY KEY,
    scene_id TEXT REFERENCES scenes(id) ON DELETE CASCADE,
    character_id TEXT REFERENCES characters(id) ON DELETE SET NULL,
    text TEXT,
    voice_id TEXT,
    start_timestamp INTEGER,
    end_timestamp INTEGER,
    audio_file TEXT,
    volume REAL DEFAULT 1.0,
    playback_speed REAL DEFAULT 1.0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS render_jobs (
    id TEXT PRIMARY KEY,
    project_id TEXT REFERENCES projects(id) ON DELETE CASCADE,
    scene_id TEXT REFERENCES scenes(id) ON DELETE SET NULL,
    status TEXT DEFAULT 'pending',
    progress INTEGER DEFAULT 0,
    start_time TEXT,
    end_time TEXT,
    error_log TEXT,
    output_file TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS ai_configs (
    id TEXT PRIMARY KEY,
    gateway_url TEXT,
    provider TEXT,
    model TEXT,
    timeout INTEGER,
    retry_count INTEGER,
    fallback_model TEXT,
    request_limits TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS project_history (
    id TEXT PRIMARY KEY,
    project_id TEXT REFERENCES projects(id) ON DELETE CASCADE,
    action TEXT,
    details TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`;

async function init() {
  const SQL = await initSqlJs();
  db = fs.existsSync(dbPath)
    ? new SQL.Database(fs.readFileSync(dbPath))
    : new SQL.Database();
  db.run('PRAGMA foreign_keys = ON');
  db.exec(SCHEMA);
  const projectColumns = db.exec('PRAGMA table_info(projects)')[0].values;
  if (!projectColumns.some(column => column[1] === 'characters_count')) {
    db.run('ALTER TABLE projects ADD COLUMN characters_count INTEGER DEFAULT 3');
  }
  save();
  return db;
}

function save() {
  fs.writeFileSync(dbPath, db.export());
}

function runSql(sql, params = []) {
  const stmt = db.prepare(sql);
  try {
    stmt.run(params.map(value => value === undefined ? null : value));
  } finally {
    stmt.free();
  }
  save();
}

function getSql(sql, params = []) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params.map(value => value === undefined ? null : value));
    return stmt.step() ? stmt.getAsObject() : null;
  } finally {
    stmt.free();
  }
}

function allSql(sql, params = []) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params.map(value => value === undefined ? null : value));
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    return rows;
  } finally {
    stmt.free();
  }
}

module.exports = { init, runSql, getSql, allSql, dbPath, save };
