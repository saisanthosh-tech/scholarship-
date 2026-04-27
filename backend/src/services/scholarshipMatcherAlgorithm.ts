import { StudentProfile, Scholarship } from './mockDatabase';

export interface MatchResult {
  scholarshipId: string;
  scholarshipName: string;
  matchPercentage: number;
  matchReasons: string[];
  amount: number;
  currency: string;
  country: string;
  organization: string;
  deadline: string;
  applicationUrl: string;
}

export class ScholarshipMatcher {
  private majorCategories: Record<string, string[]> = {
    STEM: ['Computer Science', 'Engineering', 'Physics', 'Chemistry', 'Biology', 'Mathematics', 'Data Science'],
    Business: ['Business', 'Economics', 'Finance', 'Entrepreneurship', 'Accounting'],
    Healthcare: ['Biology', 'Pre-Med', 'Nursing', 'Public Health', 'Medical Science'],
    Arts: ['Art', 'Music', 'Literature', 'History', 'Philosophy', 'Theater'],
  };

  calculateMatches(profile: StudentProfile, scholarships: Scholarship[]): MatchResult[] {
    const matches = scholarships
      .map((scholarship) => {
        const eligible = this.isEligible(profile, scholarship);
        if (!eligible) {
          return {
            scholarship,
            score: 0,
          };
        }

        const score = this.calculateMatchScore(profile, scholarship);
        return {
          scholarship,
          score,
        };
      })
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20); // Top 20 matches

    return matches.map((m) => ({
      scholarshipId: m.scholarship.id,
      scholarshipName: m.scholarship.name,
      matchPercentage: Math.round(m.score * 100),
      matchReasons: this.getMatchReasons(profile, m.scholarship, m.score),
      amount: m.scholarship.amount,
      currency: m.scholarship.currency,
      country: m.scholarship.country,
      organization: m.scholarship.organization,
      deadline: m.scholarship.deadline,
      applicationUrl: m.scholarship.application_url,
    }));
  }

  private isEligible(profile: StudentProfile, scholarship: Scholarship): boolean {
    const eligibility = scholarship.eligibility;

    if (eligibility.gpa_min !== undefined && profile.gpa !== undefined && profile.gpa < eligibility.gpa_min) {
      return false;
    }

    if (eligibility.gpa_max !== undefined && profile.gpa !== undefined && profile.gpa > eligibility.gpa_max) {
      return false;
    }

    if (eligibility.first_gen && profile.first_gen_college === false) {
      return false;
    }

    if (
      profile.major_interest &&
      eligibility.majors &&
      eligibility.majors.length > 0 &&
      !this.isMajorMatch(profile.major_interest, eligibility.majors)
    ) {
      return false;
    }

    if (
      profile.state &&
      eligibility.states &&
      eligibility.states.length > 0 &&
      !eligibility.states.includes(profile.state.toUpperCase())
    ) {
      return false;
    }

    if (profile.country && !this.isCountryMatch(profile.country, scholarship.country)) {
      return false;
    }

    return true;
  }

  private isMajorMatch(profileMajor: string, scholarshipMajors: string[]): boolean {
    const normalizedProfileMajor = profileMajor.trim().toLowerCase();

    if (scholarshipMajors.some((major) => major.toLowerCase().includes(normalizedProfileMajor))) {
      return true;
    }

    return Object.values(this.majorCategories).some((categoryMajors) => {
      const profileInCategory = categoryMajors.some((m) => m.toLowerCase() === normalizedProfileMajor);
      if (!profileInCategory) return false;

      return scholarshipMajors.some((major) =>
        categoryMajors.some((categoryMajor) => major.toLowerCase() === categoryMajor.toLowerCase())
      );
    });
  }

  private isCountryMatch(profileCountry: string, scholarshipCountry: string): boolean {
    const normalizedProfileCountry = profileCountry.trim().toLowerCase();
    const normalizedScholarshipCountry = scholarshipCountry.trim().toLowerCase();

    return normalizedScholarshipCountry === 'global' || normalizedScholarshipCountry === normalizedProfileCountry;
  }

  private calculateMatchScore(profile: StudentProfile, scholarship: Scholarship): number {
    let score = 0.35; // Base score

    const eligibility = scholarship.eligibility;

    // GPA matching (30 points max)
    if (profile.gpa) {
      if (eligibility.gpa_min) {
        const gpaMatch = Math.min(1, profile.gpa / (eligibility.gpa_min * 1.2));
        score += gpaMatch * 0.3;
      } else {
        score += 0.3; // No GPA requirement, full points
      }
    }

    // Major matching (25 points max)
    if (profile.major_interest && eligibility.majors && eligibility.majors.length > 0) {
      if (this.isMajorMatch(profile.major_interest, eligibility.majors)) {
        score += 0.25;
      }
    } else if (!eligibility.majors || eligibility.majors.length === 0) {
      score += 0.15; // No major restriction, partial points
    }

    // First-gen matching (20 points max)
    if (eligibility.first_gen && profile.first_gen_college) {
      score += 0.2;
    } else if (!eligibility.first_gen) {
      score += 0.1; // No first-gen requirement
    }

    // State matching (15 points max)
    if (profile.state && eligibility.states && eligibility.states.length > 0) {
      if (eligibility.states.includes(profile.state.toUpperCase())) {
        score += 0.15;
      }
    } else if (!eligibility.states || eligibility.states.length === 0) {
      score += 0.1; // No state restriction
    }

    // Country matching (15 points max)
    if (profile.country && this.isCountryMatch(profile.country, scholarship.country)) {
      score += 0.15;
    } else if (scholarship.country === 'Global') {
      score += 0.1;
    }

    // Extracurriculars (10 points max)
    if (profile.extracurriculars && profile.extracurriculars.length > 0) {
      score += 0.1;
    }

    // Normalize to 0-1 range
    return Math.min(1, score);
  }

  private getMatchReasons(profile: StudentProfile, scholarship: Scholarship, score: number): string[] {
    const reasons: string[] = [];
    const eligibility = scholarship.eligibility;

    if (profile.gpa && eligibility.gpa_min && profile.gpa >= eligibility.gpa_min) {
      reasons.push(`Your GPA of ${profile.gpa} meets the requirement`);
    }

    if (profile.major_interest && eligibility.majors && this.isMajorMatch(profile.major_interest, eligibility.majors)) {
      reasons.push(`Your major aligns with scholarship focus`);
    }

    if (eligibility.first_gen && profile.first_gen_college) {
      reasons.push(`Scholarship for first-generation college students`);
    }

    if (profile.state && eligibility.states?.includes(profile.state.toUpperCase())) {
      reasons.push(`Scholarship available in your state`);
    }

    if (profile.country && this.isCountryMatch(profile.country, scholarship.country)) {
      reasons.push(scholarship.country === 'Global' ? `Open to international students` : `Scholarship available in ${profile.country}`);
    }

    if (profile.extracurriculars && profile.extracurriculars.length > 0) {
      reasons.push(`Your activities strengthen your application`);
    }

    if (profile.income_bracket) {
      reasons.push(`Income-based eligibility considered`);
    }

    if (reasons.length === 0) {
      reasons.push(`Good overall match for your profile`);
    }

    return reasons.slice(0, 3); // Return top 3 reasons
  }
}

export const scholarshipMatcher = new ScholarshipMatcher();
