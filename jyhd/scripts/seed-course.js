const { connectToDatabase } = require('./database');

(async () => {
  const c = await connectToDatabase();

  await c.query(
    `INSERT INTO courses
      (title, school_id, category, region, mode, students, cover, description, target_audience, syllabus, teachers, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [
      '2026年成人高考专升本全程班',
      1,
      '成人高考',
      '全国',
      '线上',
      328,
      'https://example.com/cover.png',
      '系统备考课程',
      '在职人员',
      JSON.stringify([{ week: 1, title: '入学导学' }]),
      JSON.stringify([{ name: '张老师', title: '主讲' }]),
    ],
  );

  const [rows] = await c.query('SELECT id, title, school_id FROM courses');
  console.log(rows);
  await c.end();
})();
