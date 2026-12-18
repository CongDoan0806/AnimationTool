const { init, runSql, getSql, allSql } = require('./src/db');

async function runTest() {
  console.log('Initializing database...');
  await init();

  console.log('Testing project creation...');
  const projectId = 'test-proj-1';
  runSql(
    `INSERT OR REPLACE INTO projects (id, name, description, story_idea, style, duration, resolution, frame_rate, language, tone, audience)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [projectId, 'Test Project', 'Desc', 'Idea', '2D cartoon', 30, '1080p', 24, 'vi', 'Humor', 'Children']
  );

  const proj = getSql('SELECT * FROM projects WHERE id = ?', [projectId]);
  console.log('Retrieved project:', proj);

  console.log('Testing character creation...');
  const charId = 'test-char-1';
  runSql(
    `INSERT OR REPLACE INTO characters (id, project_id, name, species, age_category, role)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [charId, projectId, 'Thỏ Nhỏ', 'Thỏ', 'Trẻ em', 'Chính']
  );
  const chars = allSql('SELECT * FROM characters WHERE project_id = ?', [projectId]);
  console.log('Retrieved characters count:', chars.length);

  console.log('Database test passed successfully!');
}

runTest().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
