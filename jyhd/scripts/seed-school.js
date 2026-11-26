const { connectToDatabase } = require('./database');

(async () => {
  const c = await connectToDatabase();
  const [tables] = await c.query('SHOW TABLES');
  console.log('tables', tables);

  await c.query(
    `INSERT INTO schools
      (name, logo, category, verified, course_count, main_tags, description, phone, address, founded_year, student_count, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [
      '优进好课',
      'https://example.com/logo.png',
      '学历提升',
      1,
      12,
      '成考,网教',
      '专业学历提升机构',
      '400-000-0000',
      '北京市朝阳区',
      2015,
      8000,
    ],
  );

  const [rows] = await c.query('SELECT id, name, category FROM schools');
  console.log('schools', rows);
  await c.end();
})();
