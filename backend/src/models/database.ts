import { Pool } from 'pg';

export async function initializeDatabase(pool: Pool) {
  const client = await pool.connect();
  
  try {
    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        gpa DECIMAL(3, 2),
        high_school VARCHAR(255),
        graduation_year INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create student_profile table
    await client.query(`
      CREATE TABLE IF NOT EXISTS student_profile (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        extracurriculars TEXT[],
        interests TEXT[],
        major_interest VARCHAR(255),
        ethnicity VARCHAR(100)[],
        first_gen_college BOOLEAN,
        income_bracket VARCHAR(50),
        state VARCHAR(2),
        essay_topics TEXT[],
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create scholarships table
    await client.query(`
      CREATE TABLE IF NOT EXISTS scholarships (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        organization VARCHAR(255),
        amount DECIMAL(10, 2),
        description TEXT,
        requirements TEXT,
        deadline DATE,
        contact_email VARCHAR(255),
        website VARCHAR(500),
        keywords TEXT[],
        gpa_requirement DECIMAL(3, 2),
        target_major VARCHAR(255)[],
        target_demographics VARCHAR(100)[],
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create matches table
    await client.query(`
      CREATE TABLE IF NOT EXISTS matches (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        scholarship_id UUID NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
        match_score DECIMAL(5, 2),
        reason TEXT,
        application_status VARCHAR(50) DEFAULT 'not_started',
        applied_date DATE,
        decision_date DATE,
        decision VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, scholarship_id)
      );
    `);

    // Create indexes for performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_student_profile_user_id ON student_profile(user_id);
      CREATE INDEX IF NOT EXISTS idx_matches_user_id ON matches(user_id);
      CREATE INDEX IF NOT EXISTS idx_matches_scholarship_id ON matches(scholarship_id);
    `);

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  } finally {
    client.release();
  }
}
