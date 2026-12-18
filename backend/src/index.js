const express = require('express');
const cors = require('cors');
const fs = require('node:fs');
const path = require('node:path');
const { v4: uuidv4 } = require('uuid');
const { init, runSql, getSql, allSql } = require('./db');
const { createRenderWorker } = require('./render_worker');

const app = express();
const renderWorker = createRenderWorker();
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
}));
app.use(express.json({ limit: '1mb' }));

init().then(() => {
  renderWorker.start();
  const PORT = process.env.PORT || 3001;
  const server = app.listen(PORT, '127.0.0.1', () => {
    console.log(`Cartoon Studio backend running on http://127.0.0.1:${PORT}`);
  });
  const shutdown = () => {
    void renderWorker.shutdown();
    server.close();
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}).catch(error => {
  console.error('Failed to initialize Cartoon Studio database:', error);
  process.exitCode = 1;
});

// ---- Projects ----
app.get('/api/projects', (req, res) => {
  res.json(allSql('SELECT * FROM projects ORDER BY updated_at DESC'));
});

app.post('/api/projects', (req, res) => {
  const id = uuidv4();
  const { name, description, story_idea, style, duration, resolution, frame_rate, language, tone, audience, characters_count = 3, dialogue_requirements, music_requirements } = req.body;
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Project name is required' });
  }
  if (!Number.isInteger(characters_count) || characters_count < 1) {
    return res.status(400).json({ error: 'characters_count must be a positive integer' });
  }
  runSql(
    `INSERT INTO projects (id, name, description, story_idea, style, duration, resolution, frame_rate, language, tone, audience, characters_count, dialogue_requirements, music_requirements)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, name.trim(), description || '', story_idea || '', style || '', duration || 0, resolution || '1080p', frame_rate || 24, language || 'vi', tone || '', audience || '', characters_count, dialogue_requirements || '', music_requirements || '']
  );
  res.status(201).json({ id, name: name.trim(), description, story_idea, style, duration, resolution, frame_rate, language, tone, audience, characters_count, dialogue_requirements, music_requirements });
});

app.get('/api/projects/:id', (req, res) => {
  const project = getSql('SELECT * FROM projects WHERE id = ?', [req.params.id]);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(project);
});

app.put('/api/projects/:id', (req, res) => {
  const { name, description, story_idea, style, duration, resolution, frame_rate, language, tone, audience, characters_count = 3, dialogue_requirements, music_requirements } = req.body;
  if (!getSql('SELECT id FROM projects WHERE id = ?', [req.params.id])) {
    return res.status(404).json({ error: 'Project not found' });
  }
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Project name is required' });
  }
  if (!Number.isInteger(characters_count) || characters_count < 1) {
    return res.status(400).json({ error: 'characters_count must be a positive integer' });
  }
  runSql(
    `UPDATE projects SET name=?, description=?, story_idea=?, style=?, duration=?, resolution=?, frame_rate=?, language=?, tone=?, audience=?, characters_count=?, dialogue_requirements=?, music_requirements=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
    [name.trim(), description || '', story_idea || '', style || '', duration || 0, resolution || '1080p', frame_rate || 24, language || 'vi', tone || '', audience || '', characters_count, dialogue_requirements || '', music_requirements || '', req.params.id]
  );
  res.json({ id: req.params.id });
});

// ---- Characters ----
app.get('/api/projects/:projectId/characters', (req, res) => {
  res.json(allSql('SELECT * FROM characters WHERE project_id = ?', [req.params.projectId]));
});

app.post('/api/projects/:projectId/characters', (req, res) => {
  const id = uuidv4();
  const { name, species, age_category, personality, role, body_proportions, main_colors, clothing, accessories, voice_profile, animation_profile, design_references } = req.body;
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Character name is required' });
  }
  runSql(
    `INSERT INTO characters (id, project_id, name, species, age_category, personality, role, body_proportions, main_colors, clothing, accessories, voice_profile, animation_profile, design_references)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, req.params.projectId, name.trim(), species, age_category, personality, role, body_proportions, main_colors, clothing, accessories, voice_profile, animation_profile, design_references]
  );
  res.status(201).json({ id, ...req.body, name: name.trim() });
});

app.delete('/api/characters/:id', (req, res) => {
  runSql('DELETE FROM characters WHERE id = ?', [req.params.id]);
  res.status(204).end();
});

app.put('/api/characters/:id', (req, res) => {
  const { approved } = req.body;
  if (approved !== undefined) {
    runSql('UPDATE characters SET approved = ? WHERE id = ?', [approved ? 1 : 0, req.params.id]);
  }
  res.json({ id: req.params.id });
});

// ---- Stories ----
app.get('/api/stories', (req, res) => {
  res.json(allSql('SELECT * FROM stories ORDER BY created_at DESC'));
});

app.post('/api/stories', (req, res) => {
  const id = uuidv4();
  const { project_id, title, synopsis, genre, theme, setting, characters, beginning, conflict, development, climax, ending, narration, emotional_beats, raw_json } = req.body;
  if (!getSql('SELECT id FROM projects WHERE id = ?', [project_id])) {
    return res.status(400).json({ error: 'A valid project_id is required' });
  }
  runSql(
    `INSERT INTO stories (id, project_id, title, synopsis, genre, theme, setting, characters, beginning, conflict, development, climax, ending, narration, emotional_beats, raw_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, project_id, title, synopsis, genre, theme, setting, characters, beginning, conflict, development, climax, ending, narration, emotional_beats, raw_json]
  );
  res.status(201).json({ id, ...req.body });
});

app.get('/api/stories/:id', (req, res) => {
  const story = getSql('SELECT * FROM stories WHERE id = ?', [req.params.id]);
  if (!story) return res.status(404).json({ error: 'Story not found' });
  res.json(story);
});

// ---- Scenes ----
app.get('/api/stories/:storyId/scenes', (req, res) => {
  res.json(allSql('SELECT * FROM scenes WHERE story_id = ? ORDER BY scene_id', [req.params.storyId]));
});

app.post('/api/scenes', (req, res) => {
  const id = uuidv4();
  const { story_id, scene_id, title, location, time_of_day, characters_present, duration, camera_framing, camera_movement, character_actions, facial_expressions, dialogue, audio_requirements, transition, background_requirements } = req.body;
  if (!getSql('SELECT id FROM stories WHERE id = ?', [story_id]) || typeof scene_id !== 'string' || !scene_id.trim()) {
    return res.status(400).json({ error: 'A valid story_id and scene_id are required' });
  }
  runSql(
    `INSERT INTO scenes (id, story_id, scene_id, title, location, time_of_day, characters_present, duration, camera_framing, camera_movement, character_actions, facial_expressions, dialogue, audio_requirements, transition, background_requirements)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, story_id, scene_id, title, location, time_of_day, characters_present, duration, camera_framing, camera_movement, character_actions, facial_expressions, dialogue, audio_requirements, transition, background_requirements]
  );
  res.status(201).json({ id, ...req.body });
});

// ---- Shots ----
app.get('/api/scenes/:sceneId/shots', (req, res) => {
  res.json(allSql('SELECT * FROM shots WHERE scene_id = ? ORDER BY shot_id', [req.params.sceneId]));
});

app.post('/api/shots', (req, res) => {
  const id = uuidv4();
  const { scene_id, shot_id, visual_description, character_positions, camera_angle, camera_distance, camera_movement, background, character_expressions, character_actions, estimated_duration } = req.body;
  if (!getSql('SELECT id FROM scenes WHERE id = ?', [scene_id]) || typeof shot_id !== 'string' || !shot_id.trim()) {
    return res.status(400).json({ error: 'A valid scene_id and shot_id are required' });
  }
  runSql(
    `INSERT INTO shots (id, scene_id, shot_id, visual_description, character_positions, camera_angle, camera_distance, camera_movement, background, character_expressions, character_actions, estimated_duration)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, scene_id, shot_id, visual_description, character_positions, camera_angle, camera_distance, camera_movement, background, character_expressions, character_actions, estimated_duration]
  );
  res.status(201).json({ id, ...req.body });
});

// ---- Render jobs ----
app.get('/api/render-jobs', (req, res) => {
  res.json(allSql('SELECT * FROM render_jobs ORDER BY created_at DESC'));
});

app.post('/api/render-jobs', (req, res) => {
  const id = uuidv4();
  const { project_id, scene_id } = req.body;
  if (!getSql('SELECT id FROM projects WHERE id = ?', [project_id])) {
    return res.status(400).json({ error: 'A valid project_id is required' });
  }
  if (scene_id && !getSql('SELECT id FROM scenes WHERE id = ?', [scene_id])) {
    return res.status(400).json({ error: 'A valid scene_id is required' });
  }
  runSql(
    `INSERT INTO render_jobs (id, project_id, scene_id, status, progress)
     VALUES (?, ?, ?, 'pending', 0)`,
    [id, project_id, scene_id || null]
  );
  renderWorker.enqueue();
  res.status(201).json(getSql('SELECT * FROM render_jobs WHERE id = ?', [id]));
});

app.post('/api/render-jobs/:id/cancel', (req, res) => {
  const result = renderWorker.cancel(req.params.id);
  if (result.error) return res.status(result.statusCode).json({ error: result.error });
  res.json(result.job);
});

app.post('/api/render-jobs/:id/retry', (req, res) => {
  const result = renderWorker.retry(req.params.id);
  if (result.error) return res.status(result.statusCode).json({ error: result.error });
  res.json(result.job);
});

app.get('/api/render-jobs/:id/video', (req, res) => {
  const job = getSql('SELECT status, output_file FROM render_jobs WHERE id = ?', [req.params.id]);
  if (!job) return res.status(404).json({ error: 'Render job not found' });
  if (job.status !== 'completed' || !job.output_file) {
    return res.status(409).json({ error: 'Video is not ready for preview or download.' });
  }
  try {
    const outputPath = renderWorker.getOutputPath(job.output_file);
    const exportRoot = `${path.resolve(path.join(__dirname, '..', 'exports'))}${path.sep}`;
    if (!fs.existsSync(outputPath) || !fs.realpathSync(outputPath).startsWith(exportRoot)) {
      return res.status(404).json({ error: 'Verified video file is missing.' });
    }
    res.sendFile(outputPath);
  } catch (error) {
    res.status(400).json({ error: 'Invalid render output path.' });
  }
});

// ---- AI config ----
app.get('/api/ai-config', (req, res) => {
  res.json(getSql('SELECT * FROM ai_configs ORDER BY created_at DESC LIMIT 1'));
});

app.post('/api/ai-config', (req, res) => {
  const id = uuidv4();
  const { gateway_url, provider, model, timeout, retry_count, fallback_model, request_limits } = req.body;
  runSql(
    `INSERT INTO ai_configs (id, gateway_url, provider, model, timeout, retry_count, fallback_model, request_limits)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, gateway_url, provider, model, timeout, retry_count, fallback_model, request_limits]
  );
  res.status(201).json({ id, ...req.body });
});

app.post('/api/ai-config/test', (req, res) => {
  // Connection test placeholder - actual provider test happens on the frontend side
  res.json({ connected: false, message: 'Configure an AI provider in settings to test connection' });
});

// Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use((error, req, res, next) => {
  console.error('API request failed:', error);
  res.status(error.status || 500).json({ error: 'Request failed' });
});
