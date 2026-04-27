import { OpenAI } from 'openai';
import { Pool } from 'pg';

let openai: OpenAI | null = null;

function getOpenAI() {
  if (!openai && process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-demo-key-for-testing') {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openai;
}

export interface ScholarshipMatch {
  scholarshipId: string;
  matchScore: number;
  reason: string;
  keyStrengths: string[];
  improvementAreas: string[];
}

export class ScholarshipMatcher {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Main algorithm: Match student profile against scholarships using AI
   */
  async findMatches(userId: string): Promise<ScholarshipMatch[]> {
    try {
      // Get student profile
      const studentResult = await this.pool.query(
        `SELECT u.*, sp.* FROM users u 
         LEFT JOIN student_profile sp ON u.id = sp.user_id 
         WHERE u.id = $1`,
        [userId]
      );

      if (studentResult.rows.length === 0) {
        throw new Error('Student not found');
      }

      const student = studentResult.rows[0];

      // Get all scholarships
      const scholarshipsResult = await this.pool.query(
        'SELECT * FROM scholarships WHERE deadline > NOW()'
      );

      const scholarships = scholarshipsResult.rows;
      const matches: ScholarshipMatch[] = [];

      // Score each scholarship
      for (const scholarship of scholarships) {
        const match = await this.scoreScholarship(student, scholarship);
        if (match.matchScore >= 30) {
          // Only include meaningful matches
          matches.push(match);
        }
      }

      // Sort by score descending
      matches.sort((a, b) => b.matchScore - a.matchScore);

      // Save matches to database
      for (const match of matches) {
        await this.pool.query(
          `INSERT INTO matches (user_id, scholarship_id, match_score, reason)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (user_id, scholarship_id) 
           DO UPDATE SET match_score = $3, reason = $4, updated_at = NOW()`,
          [userId, match.scholarshipId, match.matchScore, match.reason]
        );
      }

      return matches;
    } catch (error) {
      console.error('Error finding matches:', error);
      throw error;
    }
  }

  /**
   * Score a single scholarship for a student using AI analysis
   */
  private async scoreScholarship(
    student: any,
    scholarship: any
  ): Promise<ScholarshipMatch> {
    const studentProfile = JSON.stringify({
      gpa: student.gpa,
      highSchool: student.high_school,
      graduationYear: student.graduation_year,
      extracurriculars: student.extracurriculars,
      interests: student.interests,
      majorInterest: student.major_interest,
      ethnicity: student.ethnicity,
      firstGenCollege: student.first_gen_college,
      incomeBracket: student.income_bracket,
      state: student.state,
    });

    const scholarshipProfile = JSON.stringify({
      name: scholarship.name,
      organization: scholarship.organization,
      amount: scholarship.amount,
      requirements: scholarship.requirements,
      gpaRequirement: scholarship.gpa_requirement,
      targetMajor: scholarship.target_major,
      targetDemographics: scholarship.target_demographics,
      keywords: scholarship.keywords,
    });

    const prompt = `You are an expert scholarship matching AI. Analyze if this student is a good fit for this scholarship.

STUDENT PROFILE:
${studentProfile}

SCHOLARSHIP DETAILS:
${scholarshipProfile}

Provide a JSON response with:
{
  "matchScore": (number 0-100 indicating fit percentage),
  "reason": (1-2 sentence explanation),
  "keyStrengths": (array of 2-3 reasons they're a good fit),
  "improvementAreas": (array of 1-2 things they could improve)
}

Be objective and consider GPA, demographics, interests, and major alignment.`;

    try {
      const aiClient = getOpenAI();
      if (!aiClient) {
        // Use fallback if no API key
        return this.basicScoring(student, scholarship);
      }
      
      const response = await aiClient.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 300,
      });

      const content = response.choices[0].message.content || '{}';
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const result = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

      return {
        scholarshipId: scholarship.id,
        matchScore: result.matchScore || 0,
        reason: result.reason || 'Unable to determine fit',
        keyStrengths: result.keyStrengths || [],
        improvementAreas: result.improvementAreas || [],
      };
    } catch (error) {
      console.error('Error scoring scholarship:', error);
      // Fallback to basic scoring if AI fails
      return this.basicScoring(student, scholarship);
    }
  }

  /**
   * Fallback basic scoring algorithm
   */
  private basicScoring(student: any, scholarship: any): ScholarshipMatch {
    let score = 50; // Base score

    // GPA match
    if (
      scholarship.gpa_requirement &&
      student.gpa >= scholarship.gpa_requirement
    ) {
      score += 20;
    }

    // Major alignment
    if (
      scholarship.target_major &&
      student.major_interest &&
      scholarship.target_major.includes(student.major_interest)
    ) {
      score += 15;
    }

    // Demographic match
    if (
      scholarship.target_demographics &&
      student.ethnicity &&
      scholarship.target_demographics.some((d: string) =>
        student.ethnicity.includes(d)
      )
    ) {
      score += 10;
    }

    // First-gen college bonus
    if (scholarship.target_demographics?.includes('first-gen') && student.first_gen_college) {
      score += 5;
    }

    return {
      scholarshipId: scholarship.id,
      matchScore: Math.min(score, 100),
      reason: `Matched based on GPA, interests, and demographics`,
      keyStrengths: ['Strong academic profile'],
      improvementAreas: [],
    };
  }
}
