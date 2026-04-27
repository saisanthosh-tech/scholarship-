import { v4 as uuidv4 } from 'uuid';

export interface User {
  id: string;
  email: string;
  password_hash: string;
  first_name?: string;
  last_name?: string;
  gpa?: number;
  high_school?: string;
  graduation_year?: number;
}

export interface Scholarship {
  id: string;
  name: string;
  organization: string;
  amount: number;
  currency: string;
  country: string;
  description: string;
  eligibility: {
    gpa_min?: number;
    gpa_max?: number;
    majors?: string[];
    states?: string[];
    citizenship?: string;
    first_gen?: boolean;
    essay_required: boolean;
    recommendations_required: number;
  };
  deadline: string;
  application_url: string;
  created_at: string;
}

export interface StudentProfile {
  user_id: string;
  gpa?: number;
  high_school?: string;
  graduation_year?: number;
  extracurriculars?: string[];
  interests?: string[];
  major_interest?: string;
  ethnicity?: string;
  first_gen_college?: boolean;
  income_bracket?: string;
  state?: string;
  country?: string;
  updated_at?: string;
}

export interface Match {
  id: string;
  user_id: string;
  scholarship_id: string;
  match_percentage: number;
  match_reasons: string[];
  created_at: string;
}

export interface Application {
  id: string;
  user_id: string;
  scholarship_id: string;
  status: 'draft' | 'submitted' | 'accepted' | 'rejected';
  submitted_at?: string;
  created_at: string;
}

class MockDatabase {
  private users: Map<string, User> = new Map();
  private scholarships: Map<string, Scholarship> = new Map();
  private profiles: Map<string, StudentProfile> = new Map();
  private matches: Map<string, Match> = new Map();
  private applications: Map<string, Application> = new Map();
  private usersByEmail: Map<string, string> = new Map();

  constructor() {
    this.seedScholarships();
  }

  private seedScholarships() {
    const scholarships: Scholarship[] = [
      // ===== UNITED STATES =====
      { id: uuidv4(), name: 'The Gates Scholarship', organization: 'Bill & Melinda Gates Foundation', amount: 77000, currency: 'USD', country: 'United States', description: 'A highly selective, full scholarship for exceptional, Pell-eligible, minority high school seniors.', eligibility: { gpa_min: 3.3, first_gen: true, essay_required: true, recommendations_required: 2, citizenship: 'US Citizen/Permanent Resident' }, deadline: '2026-09-15', application_url: 'https://www.thegatesscholarship.org/scholarship', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Coca-Cola Scholars Program', organization: 'Coca-Cola Scholars Foundation', amount: 20000, currency: 'USD', country: 'United States', description: 'Achievement-based scholarship awarded to 150 high school seniors each year for leadership and community service.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 1, citizenship: 'US Citizen/Permanent Resident' }, deadline: '2026-09-30', application_url: 'https://www.coca-colascholarsfoundation.org/apply/', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'QuestBridge National College Match', organization: 'QuestBridge', amount: 100000, currency: 'USD', country: 'United States', description: 'Full four-year scholarships at top colleges for exceptional low-income high school seniors.', eligibility: { gpa_min: 3.5, first_gen: true, essay_required: true, recommendations_required: 2, citizenship: 'US Citizen/Permanent Resident' }, deadline: '2026-09-26', application_url: 'https://www.questbridge.org/high-school-students/national-college-match', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Jack Kent Cooke College Scholarship', organization: 'Jack Kent Cooke Foundation', amount: 55000, currency: 'USD', country: 'United States', description: 'Up to $55,000/year for high-achieving seniors with financial need at top universities.', eligibility: { gpa_min: 3.5, essay_required: true, recommendations_required: 2, citizenship: 'US Citizen/Permanent Resident' }, deadline: '2026-11-18', application_url: 'https://www.jkcf.org/our-scholarships/college-scholarship-program/', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Dell Scholars Program', organization: 'Michael & Susan Dell Foundation', amount: 20000, currency: 'USD', country: 'United States', description: 'Supports underprivileged students who have overcome obstacles. Includes laptop and textbook credits.', eligibility: { gpa_min: 2.4, first_gen: true, essay_required: true, recommendations_required: 1, citizenship: 'US Citizen/Permanent Resident' }, deadline: '2026-12-01', application_url: 'https://www.dellscholars.org/scholarship/', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Regeneron Science Talent Search', organization: 'Society for Science', amount: 250000, currency: 'USD', country: 'United States', description: 'The nation\'s most prestigious science and math competition for high school seniors.', eligibility: { gpa_min: 3.5, majors: ['Computer Science', 'Engineering', 'Physics', 'Chemistry', 'Biology', 'Mathematics'], essay_required: true, recommendations_required: 1, citizenship: 'US Citizen/Permanent Resident' }, deadline: '2026-11-12', application_url: 'https://www.societyforscience.org/regeneron-sts/', created_at: new Date().toISOString() },

      // ===== INDIA =====
      { id: uuidv4(), name: 'INSPIRE Scholarship (SHE)', organization: 'Dept. of Science & Technology, Govt. of India', amount: 80000, currency: 'INR', country: 'India', description: 'Innovation in Science Pursuit for Inspired Research — for students pursuing B.Sc/B.S. in Natural Sciences.', eligibility: { gpa_min: 3.0, majors: ['Physics', 'Chemistry', 'Biology', 'Mathematics'], essay_required: false, recommendations_required: 0, citizenship: 'Indian Citizen' }, deadline: '2026-10-31', application_url: 'https://online-inspire.gov.in', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'J.N. Tata Endowment Loan Scholarship', organization: 'J.N. Tata Endowment', amount: 1000000, currency: 'INR', country: 'India', description: 'For Indian graduates pursuing higher studies abroad. Partial loan scholarship with generous terms.', eligibility: { gpa_min: 3.2, essay_required: true, recommendations_required: 2, citizenship: 'Indian Citizen' }, deadline: '2026-03-15', application_url: 'https://www.jntataendowment.org', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Tata Capital Pankh Scholarship', organization: 'Tata Capital', amount: 50000, currency: 'INR', country: 'India', description: 'For students from economically weaker sections pursuing UG or diploma courses in India.', eligibility: { gpa_min: 2.5, first_gen: true, essay_required: false, recommendations_required: 0 }, deadline: '2026-12-31', application_url: 'https://www.buddy4study.com/page/tata-capital-pankh-scholarship-program', created_at: new Date().toISOString() },

      // ===== UNITED KINGDOM =====
      { id: uuidv4(), name: 'Chevening Scholarship', organization: 'UK Foreign, Commonwealth & Development Office', amount: 18000, currency: 'GBP', country: 'United Kingdom', description: 'UK government\'s international awards for outstanding professionals to study one-year master\'s in UK.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-11-05', application_url: 'https://www.chevening.org/scholarships/', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Rhodes Scholarship', organization: 'Rhodes Trust, University of Oxford', amount: 75000, currency: 'GBP', country: 'United Kingdom', description: 'The world\'s oldest international scholarship for postgraduate study at the University of Oxford.', eligibility: { gpa_min: 3.7, essay_required: true, recommendations_required: 3 }, deadline: '2026-10-01', application_url: 'https://www.rhodeshouse.ox.ac.uk/scholarships/apply/', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Commonwealth Scholarship', organization: 'Commonwealth Scholarship Commission', amount: 12000, currency: 'GBP', country: 'United Kingdom', description: 'For students from Commonwealth countries to pursue Master\'s and PhD studies in the UK.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-12-19', application_url: 'https://cscuk.fcdo.gov.uk/scholarships/', created_at: new Date().toISOString() },

      // ===== CANADA =====
      { id: uuidv4(), name: 'Schulich Leader Scholarship', organization: 'Schulich Foundation', amount: 120000, currency: 'CAD', country: 'Canada', description: 'Canada\'s most prestigious STEM scholarship. Up to $120,000 for undergraduate STEM students.', eligibility: { gpa_min: 3.5, majors: ['Computer Science', 'Engineering', 'Physics', 'Chemistry', 'Biology', 'Mathematics'], essay_required: true, recommendations_required: 1, citizenship: 'Canadian Citizen/Permanent Resident' }, deadline: '2026-01-28', application_url: 'https://www.schulichleaders.com', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Lester B. Pearson International Scholarship', organization: 'University of Toronto', amount: 220000, currency: 'CAD', country: 'Canada', description: 'Full tuition, books, incidental fees, and residence support for four years at University of Toronto.', eligibility: { gpa_min: 3.5, essay_required: true, recommendations_required: 1 }, deadline: '2026-11-07', application_url: 'https://future.utoronto.ca/pearson/', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Vanier Canada Graduate Scholarship', organization: 'Government of Canada', amount: 50000, currency: 'CAD', country: 'Canada', description: 'For doctoral students who demonstrate leadership skills and a high standard of scholarly achievement.', eligibility: { gpa_min: 3.5, essay_required: true, recommendations_required: 2, citizenship: 'Canadian/International' }, deadline: '2026-11-01', application_url: 'https://vanier.gc.ca/en/nomination_process-processus_de_mise_en_candidature.html', created_at: new Date().toISOString() },

      // ===== AUSTRALIA =====
      { id: uuidv4(), name: 'John Monash Scholarship', organization: 'John Monash Foundation', amount: 60000, currency: 'AUD', country: 'Australia', description: 'For outstanding Australians to pursue postgraduate study at the world\'s leading universities.', eligibility: { gpa_min: 3.5, essay_required: true, recommendations_required: 3, citizenship: 'Australian Citizen' }, deadline: '2026-06-30', application_url: 'https://www.johnmonash.com', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Australia Awards Scholarship', organization: 'Australian Government (DFAT)', amount: 50000, currency: 'AUD', country: 'Australia', description: 'Long-term awards for students from developing countries to study full-time in Australian universities.', eligibility: { gpa_min: 2.8, essay_required: true, recommendations_required: 2 }, deadline: '2026-05-01', application_url: 'https://www.dfat.gov.au/people-to-people/australia-awards/australia-awards-scholarships', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Destination Australia Scholarship', organization: 'Australian Government', amount: 15000, currency: 'AUD', country: 'Australia', description: 'Supports domestic and international students to study at regional Australian educational institutions.', eligibility: { gpa_min: 2.5, essay_required: false, recommendations_required: 0 }, deadline: '2026-12-31', application_url: 'https://www.education.gov.au/destination-australia', created_at: new Date().toISOString() },

      // ===== GERMANY =====
      { id: uuidv4(), name: 'DAAD Scholarship', organization: 'German Academic Exchange Service (DAAD)', amount: 12000, currency: 'EUR', country: 'Germany', description: 'Germany\'s largest funding organization for international academic exchange. Covers Master\'s and PhD.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-10-15', application_url: 'https://www.daad.de/en/study-and-research-in-germany/scholarships/', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Erasmus Mundus Joint Masters', organization: 'European Commission', amount: 25000, currency: 'EUR', country: 'Germany', description: 'Fully-funded EU scholarships for international Master\'s programs across European universities.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-01-15', application_url: 'https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Deutschlandstipendium', organization: 'German Federal Government', amount: 3600, currency: 'EUR', country: 'Germany', description: 'Merit-based scholarship of €300/month for talented students at German universities.', eligibility: { gpa_min: 3.0, essay_required: false, recommendations_required: 0 }, deadline: '2026-07-15', application_url: 'https://www.deutschlandstipendium.de/de/english-1700.html', created_at: new Date().toISOString() },

      // ===== JAPAN =====
      { id: uuidv4(), name: 'MEXT Scholarship', organization: 'Ministry of Education, Culture, Sports, Science and Technology', amount: 1440000, currency: 'JPY', country: 'Japan', description: 'Japanese Government scholarship covering tuition, living expenses, and round-trip airfare.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-04-30', application_url: 'https://www.studyinjapan.go.jp/en/smap-stopj-applications-scholarship.html', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'JASSO Student Exchange Scholarship', organization: 'Japan Student Services Organization', amount: 960000, currency: 'JPY', country: 'Japan', description: 'Monthly stipend of ¥80,000 for international students on exchange programs at Japanese universities.', eligibility: { gpa_min: 2.8, essay_required: false, recommendations_required: 1 }, deadline: '2026-05-31', application_url: 'https://www.jasso.go.jp/en/ryugaku/scholarship_j/shoreihi/', created_at: new Date().toISOString() },

      // ===== SOUTH KOREA =====
      { id: uuidv4(), name: 'Global Korea Scholarship (GKS)', organization: 'National Institute for International Education (NIIED)', amount: 25000000, currency: 'KRW', country: 'South Korea', description: 'Korean Government scholarship for international students to pursue degrees at Korean universities.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-03-31', application_url: 'https://www.studyinkorea.go.kr/en/sub/gks/allnew_invite.do', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Korean Government Support Program', organization: 'Korea Foundation for Advanced Studies', amount: 5000000, currency: 'KRW', country: 'South Korea', description: 'Provides tuition and living support for international graduate students in South Korea.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 1 }, deadline: '2026-05-15', application_url: 'https://www.studyinkorea.go.kr/en/sub/gks/allnew_invite.do', created_at: new Date().toISOString() },

      // ===== NIGERIA =====
      { id: uuidv4(), name: 'MTN Foundation Scholarship', organization: 'MTN Nigeria Foundation', amount: 200000, currency: 'NGN', country: 'Nigeria', description: 'For 300-level STEM students in Nigerian public universities. Covers tuition and living expenses.', eligibility: { gpa_min: 3.0, majors: ['Computer Science', 'Engineering', 'Physics', 'Chemistry', 'Biology', 'Mathematics'], essay_required: false, recommendations_required: 0, citizenship: 'Nigerian Citizen' }, deadline: '2026-09-30', application_url: 'https://www.mtn.ng/scholarships/', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Agbami Medical & Engineering Scholarship', organization: 'Star Deep Water Petroleum', amount: 500000, currency: 'NGN', country: 'Nigeria', description: 'For Nigerian undergraduates studying Medicine, Dentistry, Pharmacy, or Engineering.', eligibility: { gpa_min: 3.0, majors: ['Engineering', 'Pre-Med', 'Nursing', 'Public Health'], essay_required: false, recommendations_required: 0, citizenship: 'Nigerian Citizen' }, deadline: '2026-08-31', application_url: 'https://scholastica.ng/schemes/agbami', created_at: new Date().toISOString() },

      // ===== SOUTH AFRICA =====
      { id: uuidv4(), name: 'Mandela Rhodes Scholarship', organization: 'Mandela Rhodes Foundation', amount: 120000, currency: 'ZAR', country: 'South Africa', description: 'For exceptional young African leaders pursuing Honours or Master\'s degrees at South African universities.', eligibility: { gpa_min: 3.2, essay_required: true, recommendations_required: 2, citizenship: 'African Citizen' }, deadline: '2026-06-30', application_url: 'https://www.mandelarhodes.org/scholarship/apply/', created_at: new Date().toISOString() },
      { id: uuidv4(), name: 'Allan Gray Orbis Foundation Fellowship', organization: 'Allan Gray Orbis Foundation', amount: 100000, currency: 'ZAR', country: 'South Africa', description: 'Full scholarship for young South Africans with entrepreneurial potential to study at partner universities.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2, citizenship: 'South African Citizen' }, deadline: '2026-07-31', application_url: 'https://www.allangrayorbis.org/fellowship/', created_at: new Date().toISOString() },
    ];

    const additionalScholarships: Array<Omit<Scholarship, 'id' | 'created_at'>> = [
      // ===== GLOBAL / MULTI-COUNTRY =====
      { name: 'Fulbright Foreign Student Program', organization: 'U.S. Department of State', amount: 30000, currency: 'USD', country: 'Global', description: 'Graduate study and research awards for international students from more than 150 countries.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 3 }, deadline: '2026-10-15', application_url: 'https://foreign.fulbrightonline.org/' },
      { name: 'Joint Japan/World Bank Graduate Scholarship', organization: 'World Bank', amount: 40000, currency: 'USD', country: 'Global', description: 'Graduate scholarships for students from developing countries pursuing development-related master\'s programs.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-05-24', application_url: 'https://www.worldbank.org/en/programs/scholarships' },
      { name: 'Aga Khan Foundation International Scholarship', organization: 'Aga Khan Foundation', amount: 35000, currency: 'USD', country: 'Global', description: 'Need-based postgraduate support for outstanding students from selected developing countries.', eligibility: { gpa_min: 3.2, essay_required: true, recommendations_required: 2 }, deadline: '2026-03-31', application_url: 'https://the.akdn/en/how-we-work/our-agencies/aga-khan-foundation/international-scholarship-programme' },
      { name: 'OFID Scholarship Award', organization: 'OPEC Fund for International Development', amount: 50000, currency: 'USD', country: 'Global', description: 'Scholarship for students from developing countries pursuing master\'s study in development-related fields.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-04-15', application_url: 'https://opecfund.org/what-we-offer/beyond-the-scope/scholarship-award' },

      // ===== EUROPE =====
      { name: 'Eiffel Excellence Scholarship', organization: 'Campus France', amount: 14400, currency: 'EUR', country: 'France', description: 'French government scholarship for top international master\'s and doctoral students.', eligibility: { gpa_min: 3.3, essay_required: true, recommendations_required: 2 }, deadline: '2026-01-08', application_url: 'https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence' },
      { name: 'Invest Your Talent in Italy', organization: 'Italian Ministry of Foreign Affairs', amount: 9000, currency: 'EUR', country: 'Italy', description: 'Scholarship for international students admitted to selected Italian master\'s programs.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 1 }, deadline: '2026-02-28', application_url: 'https://investyourtalentapplication.esteri.it/' },
      { name: 'Swiss Government Excellence Scholarship', organization: 'Swiss Confederation', amount: 23000, currency: 'CHF', country: 'Switzerland', description: 'Research and postgraduate scholarships for international students and young researchers.', eligibility: { gpa_min: 3.4, essay_required: true, recommendations_required: 2 }, deadline: '2026-09-30', application_url: 'https://www.sbfi.admin.ch/scholarships_eng' },
      { name: 'Orange Tulip Scholarship', organization: 'Nuffic', amount: 15000, currency: 'EUR', country: 'Netherlands', description: 'Scholarships for talented international students applying to participating Dutch institutions.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 1 }, deadline: '2026-04-01', application_url: 'https://www.studyinnl.org/finances/orange-tulip-scholarship-programme' },
      { name: 'SISGP Scholarship', organization: 'Swedish Institute', amount: 12000, currency: 'SEK', country: 'Sweden', description: 'Fully funded master\'s scholarships in Sweden for future global professionals.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-02-28', application_url: 'https://si.se/en/apply/scholarships/' },
      { name: 'Danish Government Scholarship', organization: 'Danish Ministry of Higher Education and Science', amount: 10000, currency: 'EUR', country: 'Denmark', description: 'Tuition waivers and grants for highly qualified non-EU international students.', eligibility: { gpa_min: 3.2, essay_required: true, recommendations_required: 1 }, deadline: '2026-03-01', application_url: 'https://studyindenmark.dk/study-options/tuition-fees-scholarships' },
      { name: 'Finland Scholarship', organization: 'Finnish National Agency for Education', amount: 5000, currency: 'EUR', country: 'Finland', description: 'First-year scholarship support for non-EU students admitted to Finnish master\'s programs.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 1 }, deadline: '2026-01-22', application_url: 'https://www.studyinfinland.fi/scholarships' },
      { name: 'Government of Ireland International Education Scholarship', organization: 'Higher Education Authority', amount: 10000, currency: 'EUR', country: 'Ireland', description: 'Scholarship for high-caliber international students studying in Ireland.', eligibility: { gpa_min: 3.2, essay_required: true, recommendations_required: 2 }, deadline: '2026-03-13', application_url: 'https://hea.ie/policy/internationalisation/goi-ies/' },
      { name: 'Becas MAEC-AECID', organization: 'Spanish Agency for International Development Cooperation', amount: 12000, currency: 'EUR', country: 'Spain', description: 'Scholarship programs supporting international study, research, and cultural cooperation in Spain.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-04-10', application_url: 'https://www.aecid.gob.es/' },
      { name: 'VLIR-UOS ICP Connect Scholarship', organization: 'VLIR-UOS', amount: 12000, currency: 'EUR', country: 'Belgium', description: 'Scholarship for students from eligible countries pursuing development-focused master\'s programs in Belgium.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-02-01', application_url: 'https://www.vliruos.be/en/scholarships' },
      { name: 'Portugal Government Scholarships', organization: 'Directorate-General for Higher Education', amount: 7000, currency: 'EUR', country: 'Portugal', description: 'Public scholarship support for eligible students enrolled in Portuguese higher education.', eligibility: { gpa_min: 2.8, essay_required: true, recommendations_required: 1 }, deadline: '2026-09-30', application_url: 'https://www.dges.gov.pt/' },
      { name: 'Stipendium Hungaricum', organization: 'Tempus Public Foundation', amount: 8000, currency: 'EUR', country: 'Hungary', description: 'Hungarian government scholarship for international bachelor\'s, master\'s, and doctoral study.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-01-15', application_url: 'https://stipendiumhungaricum.hu/' },
      { name: 'Poland NAWA Scholarships', organization: 'Polish National Agency for Academic Exchange', amount: 12000, currency: 'PLN', country: 'Poland', description: 'Scholarships and exchange programs for international students and researchers in Poland.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-06-30', application_url: 'https://nawa.gov.pl/en/students' },
      { name: 'Turkiye Scholarships', organization: 'Presidency for Turks Abroad and Related Communities', amount: 120000, currency: 'TRY', country: 'Turkey', description: 'Fully funded government scholarships for international students at Turkish universities.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-02-20', application_url: 'https://www.turkiyeburslari.gov.tr/' },

      // ===== ASIA =====
      { name: 'Chinese Government Scholarship', organization: 'China Scholarship Council', amount: 42000, currency: 'CNY', country: 'China', description: 'Scholarships for international students pursuing study at Chinese universities.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-03-31', application_url: 'https://www.campuschina.org/' },
      { name: 'Taiwan Scholarship', organization: 'Taiwan Ministry of Education', amount: 300000, currency: 'TWD', country: 'Taiwan', description: 'Scholarship for international students pursuing degree programs at universities in Taiwan.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-03-31', application_url: 'https://taiwanscholarship.moe.gov.tw/' },
      { name: 'Hong Kong PhD Fellowship Scheme', organization: 'Research Grants Council', amount: 331200, currency: 'HKD', country: 'Hong Kong', description: 'Prestigious fellowship for outstanding students pursuing PhD study in Hong Kong.', eligibility: { gpa_min: 3.5, essay_required: true, recommendations_required: 2 }, deadline: '2026-12-01', application_url: 'https://cerg1.ugc.edu.hk/hkpfs/index.html' },
      { name: 'Singapore International Graduate Award', organization: 'A*STAR', amount: 27000, currency: 'SGD', country: 'Singapore', description: 'Fully funded PhD scholarship for international students in science and engineering fields.', eligibility: { gpa_min: 3.4, majors: ['Computer Science', 'Engineering', 'Physics', 'Chemistry', 'Biology', 'Mathematics'], essay_required: true, recommendations_required: 2 }, deadline: '2026-06-01', application_url: 'https://www.a-star.edu.sg/Scholarships/singa' },
      { name: 'Malaysia International Scholarship', organization: 'Ministry of Higher Education Malaysia', amount: 15000, currency: 'MYR', country: 'Malaysia', description: 'Scholarship for talented international students pursuing postgraduate study in Malaysia.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-05-18', application_url: 'https://biasiswa.mohe.gov.my/INTER/index.php' },
      { name: 'Thailand International Postgraduate Programme', organization: 'Thailand International Cooperation Agency', amount: 300000, currency: 'THB', country: 'Thailand', description: 'Postgraduate scholarships for international students in development-related fields.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-07-31', application_url: 'https://tica-thaigov.mfa.go.th/en/page/tipp' },
      { name: 'Brunei Darussalam Government Scholarship', organization: 'Ministry of Foreign Affairs Brunei Darussalam', amount: 20000, currency: 'BND', country: 'Brunei', description: 'Government scholarship for international students studying at selected Brunei institutions.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-02-15', application_url: 'https://www.mfa.gov.bn/Pages/bdgs.aspx' },
      { name: 'Monbukagakusho Honors Scholarship', organization: 'Japan Student Services Organization', amount: 576000, currency: 'JPY', country: 'Japan', description: 'Monthly financial support for privately financed international students in Japan.', eligibility: { gpa_min: 2.8, essay_required: false, recommendations_required: 1 }, deadline: '2026-05-31', application_url: 'https://www.jasso.go.jp/en/ryugaku/scholarship_j/shoreihi/' },
      { name: 'LPDP Scholarship', organization: 'Indonesia Endowment Fund for Education', amount: 250000000, currency: 'IDR', country: 'Indonesia', description: 'Indonesian government scholarship supporting master\'s and doctoral study domestically and abroad.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2, citizenship: 'Indonesian Citizen' }, deadline: '2026-07-31', application_url: 'https://lpdp.kemenkeu.go.id/' },
      { name: 'DOST-SEI Undergraduate Scholarship', organization: 'Department of Science and Technology', amount: 120000, currency: 'PHP', country: 'Philippines', description: 'Science and technology scholarship for Filipino students pursuing priority STEM degrees.', eligibility: { gpa_min: 3.0, majors: ['Computer Science', 'Engineering', 'Physics', 'Chemistry', 'Biology', 'Mathematics'], essay_required: false, recommendations_required: 1, citizenship: 'Filipino Citizen' }, deadline: '2026-12-31', application_url: 'https://www.science-scholarships.ph/' },
      { name: 'HEC Overseas Scholarship', organization: 'Higher Education Commission Pakistan', amount: 2500000, currency: 'PKR', country: 'Pakistan', description: 'Scholarship support for Pakistani students pursuing advanced study and research.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2, citizenship: 'Pakistani Citizen' }, deadline: '2026-06-30', application_url: 'https://www.hec.gov.pk/' },
      { name: 'Bangladesh Prime Minister Fellowship', organization: 'Prime Minister\'s Office Bangladesh', amount: 3000000, currency: 'BDT', country: 'Bangladesh', description: 'Fellowship support for Bangladeshi students pursuing higher education at top institutions.', eligibility: { gpa_min: 3.2, essay_required: true, recommendations_required: 2, citizenship: 'Bangladeshi Citizen' }, deadline: '2026-05-31', application_url: 'https://pmeat.gov.bd/' },
      { name: 'Mahapola Higher Education Scholarship', organization: 'Mahapola Trust Fund', amount: 60000, currency: 'LKR', country: 'Sri Lanka', description: 'Financial assistance for Sri Lankan undergraduate students in higher education.', eligibility: { gpa_min: 2.8, essay_required: false, recommendations_required: 0, citizenship: 'Sri Lankan Citizen' }, deadline: '2026-12-31', application_url: 'https://www.mahapola.lk/' },
      { name: 'Israel Council for Higher Education Scholarships', organization: 'Council for Higher Education Israel', amount: 30000, currency: 'ILS', country: 'Israel', description: 'Scholarship and fellowship opportunities for students and researchers in Israeli higher education.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-06-30', application_url: 'https://che.org.il/en/' },
      { name: 'Qatar University Scholarships', organization: 'Qatar University', amount: 50000, currency: 'QAR', country: 'Qatar', description: 'Competitive scholarships for undergraduate and graduate students at Qatar University.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 1 }, deadline: '2026-06-15', application_url: 'https://www.qu.edu.qa/students/admission/scholarships' },
      { name: 'Khalifa University Graduate Scholarship', organization: 'Khalifa University', amount: 96000, currency: 'AED', country: 'United Arab Emirates', description: 'Graduate scholarship support for master\'s and doctoral students in Abu Dhabi.', eligibility: { gpa_min: 3.2, majors: ['Computer Science', 'Engineering', 'Physics', 'Chemistry', 'Biology', 'Mathematics'], essay_required: true, recommendations_required: 2 }, deadline: '2026-04-30', application_url: 'https://www.ku.ac.ae/scholarships' },
      { name: 'King Abdullah University Fellowship', organization: 'KAUST', amount: 30000, currency: 'USD', country: 'Saudi Arabia', description: 'Fully funded graduate fellowship for master\'s and PhD students at KAUST.', eligibility: { gpa_min: 3.3, majors: ['Computer Science', 'Engineering', 'Physics', 'Chemistry', 'Biology', 'Mathematics'], essay_required: true, recommendations_required: 2 }, deadline: '2026-01-15', application_url: 'https://www.kaust.edu.sa/en/study/admissions' },

      // ===== AFRICA =====
      { name: 'Mastercard Foundation Scholars Program Ghana', organization: 'Mastercard Foundation', amount: 25000, currency: 'USD', country: 'Ghana', description: 'Comprehensive scholarship support for academically talented students with financial need.', eligibility: { gpa_min: 3.0, first_gen: true, essay_required: true, recommendations_required: 2, citizenship: 'Ghanaian Citizen' }, deadline: '2026-04-30', application_url: 'https://mastercardfdn.org/all/scholars/' },
      { name: 'Kenya Higher Education Loans Board Scholarship', organization: 'HELB Kenya', amount: 200000, currency: 'KES', country: 'Kenya', description: 'Student financing and scholarship support for Kenyan learners in higher education.', eligibility: { gpa_min: 2.8, essay_required: true, recommendations_required: 1, citizenship: 'Kenyan Citizen' }, deadline: '2026-08-31', application_url: 'https://www.helb.co.ke/' },
      { name: 'Tanzania Higher Education Students Loans Board', organization: 'HESLB Tanzania', amount: 5000000, currency: 'TZS', country: 'Tanzania', description: 'Need-based higher education financing for eligible Tanzanian students.', eligibility: { gpa_min: 2.8, essay_required: true, recommendations_required: 1, citizenship: 'Tanzanian Citizen' }, deadline: '2026-08-31', application_url: 'https://www.heslb.go.tz/' },
      { name: 'Uganda Students Higher Education Financing Scheme', organization: 'Higher Education Students Financing Board', amount: 10000000, currency: 'UGX', country: 'Uganda', description: 'Higher education financing support for eligible Ugandan students.', eligibility: { gpa_min: 2.8, essay_required: true, recommendations_required: 1, citizenship: 'Ugandan Citizen' }, deadline: '2026-08-31', application_url: 'https://www.hesfb.go.ug/' },
      { name: 'Rwanda Presidential Scholars Program', organization: 'Government of Rwanda', amount: 20000, currency: 'USD', country: 'Rwanda', description: 'Scholarship pathway supporting high-achieving Rwandan students in priority fields.', eligibility: { gpa_min: 3.3, majors: ['Computer Science', 'Engineering', 'Physics', 'Chemistry', 'Biology', 'Mathematics'], essay_required: true, recommendations_required: 2, citizenship: 'Rwandan Citizen' }, deadline: '2026-05-31', application_url: 'https://www.mineduc.gov.rw/' },
      { name: 'Egypt-Japan Education Partnership Scholarship', organization: 'Ministry of Higher Education Egypt', amount: 30000, currency: 'USD', country: 'Egypt', description: 'Scholarship support for Egyptian students pursuing study and research in priority fields.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2, citizenship: 'Egyptian Citizen' }, deadline: '2026-06-30', application_url: 'https://mohe.gov.eg/' },
      { name: 'Moroccan Government Scholarships', organization: 'Moroccan Agency for International Cooperation', amount: 12000, currency: 'MAD', country: 'Morocco', description: 'Scholarship support for students participating in Moroccan higher education programs.', eligibility: { gpa_min: 2.8, essay_required: true, recommendations_required: 1 }, deadline: '2026-08-31', application_url: 'https://www.amci.ma/' },
      { name: 'Algerian Government Scholarship', organization: 'Ministry of Higher Education and Scientific Research Algeria', amount: 400000, currency: 'DZD', country: 'Algeria', description: 'Scholarship and study support programs for eligible students in Algerian higher education.', eligibility: { gpa_min: 2.8, essay_required: true, recommendations_required: 1, citizenship: 'Algerian Citizen' }, deadline: '2026-07-31', application_url: 'https://www.mesrs.dz/' },
      { name: 'Botswana Top Achievers Scholarship', organization: 'Government of Botswana', amount: 250000, currency: 'BWP', country: 'Botswana', description: 'Scholarship for top-performing Botswana students pursuing priority undergraduate study.', eligibility: { gpa_min: 3.5, essay_required: true, recommendations_required: 2, citizenship: 'Botswana Citizen' }, deadline: '2026-06-30', application_url: 'https://www.gov.bw/' },

      // ===== AMERICAS =====
      { name: 'Vanier Canada Graduate Scholarship', organization: 'Government of Canada', amount: 50000, currency: 'CAD', country: 'Canada', description: 'Doctoral scholarship for students demonstrating academic excellence, research potential, and leadership.', eligibility: { gpa_min: 3.5, essay_required: true, recommendations_required: 2 }, deadline: '2026-11-01', application_url: 'https://vanier.gc.ca/' },
      { name: 'CONACYT Graduate Scholarship', organization: 'CONACYT', amount: 300000, currency: 'MXN', country: 'Mexico', description: 'Scholarship support for Mexican students pursuing graduate study and research.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2, citizenship: 'Mexican Citizen' }, deadline: '2026-06-30', application_url: 'https://conahcyt.mx/' },
      { name: 'Becas Chile', organization: 'ANID Chile', amount: 30000, currency: 'USD', country: 'Chile', description: 'Scholarship program for Chilean students pursuing graduate study in Chile or abroad.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2, citizenship: 'Chilean Citizen' }, deadline: '2026-05-31', application_url: 'https://www.anid.cl/' },
      { name: 'Colfuturo Scholarship Credit', organization: 'COLFUTURO', amount: 50000, currency: 'USD', country: 'Colombia', description: 'Scholarship-credit program supporting Colombian students in postgraduate study abroad.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2, citizenship: 'Colombian Citizen' }, deadline: '2026-02-28', application_url: 'https://www.colfuturo.org/' },
      { name: 'Becas Progresar', organization: 'Government of Argentina', amount: 240000, currency: 'ARS', country: 'Argentina', description: 'Student financial aid program supporting Argentine students in education and training.', eligibility: { gpa_min: 2.5, essay_required: false, recommendations_required: 0, citizenship: 'Argentine Citizen' }, deadline: '2026-08-31', application_url: 'https://www.argentina.gob.ar/educacion/progresar' },
      { name: 'CAPES Graduate Scholarships', organization: 'CAPES Brazil', amount: 36000, currency: 'BRL', country: 'Brazil', description: 'Scholarship support for graduate education and research in Brazil.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2, citizenship: 'Brazilian Citizen' }, deadline: '2026-06-30', application_url: 'https://www.gov.br/capes/' },
      { name: 'PRONABEC Beca 18', organization: 'Government of Peru', amount: 50000, currency: 'PEN', country: 'Peru', description: 'Scholarship for talented Peruvian students from vulnerable or high-achieving backgrounds.', eligibility: { gpa_min: 3.0, first_gen: true, essay_required: true, recommendations_required: 1, citizenship: 'Peruvian Citizen' }, deadline: '2026-10-31', application_url: 'https://www.pronabec.gob.pe/beca-18/' },
      { name: 'SENESCYT Scholarships', organization: 'Government of Ecuador', amount: 30000, currency: 'USD', country: 'Ecuador', description: 'Scholarship and higher education funding programs for Ecuadorian students.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2, citizenship: 'Ecuadorian Citizen' }, deadline: '2026-07-31', application_url: 'https://www.educacionsuperior.gob.ec/' },
      { name: 'Jamaica Tertiary Scholarship', organization: 'Ministry of Education and Youth Jamaica', amount: 500000, currency: 'JMD', country: 'Jamaica', description: 'Scholarship support for Jamaican students pursuing tertiary education.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 1, citizenship: 'Jamaican Citizen' }, deadline: '2026-06-30', application_url: 'https://moey.gov.jm/' },

      // ===== OCEANIA =====
      { name: 'Manaaki New Zealand Scholarships', organization: 'New Zealand Ministry of Foreign Affairs and Trade', amount: 40000, currency: 'NZD', country: 'New Zealand', description: 'Fully funded scholarships for eligible international students to study in New Zealand.', eligibility: { gpa_min: 3.0, essay_required: true, recommendations_required: 2 }, deadline: '2026-02-28', application_url: 'https://www.nzscholarships.govt.nz/' },
      { name: 'Tertiary Scholarship and Loans Service', organization: 'Government of Fiji', amount: 20000, currency: 'FJD', country: 'Fiji', description: 'Scholarship and loan support for eligible Fijian students in tertiary education.', eligibility: { gpa_min: 2.8, essay_required: true, recommendations_required: 1, citizenship: 'Fijian Citizen' }, deadline: '2026-12-31', application_url: 'https://www.tsls.com.fj/' },
      { name: 'PNG Higher Education Contribution Assistance Scheme', organization: 'Department of Higher Education Papua New Guinea', amount: 20000, currency: 'PGK', country: 'Papua New Guinea', description: 'Student support scheme for eligible Papua New Guinean higher education learners.', eligibility: { gpa_min: 2.8, essay_required: true, recommendations_required: 1, citizenship: 'Papua New Guinean Citizen' }, deadline: '2026-12-31', application_url: 'https://web.dherst.gov.pg/' },
    ];

    const seededScholarships: Scholarship[] = [
      ...scholarships,
      ...additionalScholarships.map((scholarship) => ({
        ...scholarship,
        id: uuidv4(),
        created_at: new Date().toISOString(),
      })),
    ];

    seededScholarships.forEach((scholarship) => {
      this.scholarships.set(scholarship.id, scholarship);
    });
  }

  // User operations
  createUser(email: string, password_hash: string, first_name?: string, last_name?: string): User {
    if (this.usersByEmail.has(email)) {
      throw new Error('Email already registered');
    }
    const id = uuidv4();
    const user: User = { id, email, password_hash, first_name, last_name };
    this.users.set(id, user);
    this.usersByEmail.set(email, id);
    return user;
  }

  getUserByEmail(email: string): User | undefined {
    const userId = this.usersByEmail.get(email);
    return userId ? this.users.get(userId) : undefined;
  }

  getUserById(id: string): User | undefined {
    return this.users.get(id);
  }

  updateUser(id: string, updates: Partial<User>): User {
    const user = this.users.get(id);
    if (!user) throw new Error('User not found');
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  // Scholarship operations
  getAllScholarships(): Scholarship[] {
    return Array.from(this.scholarships.values());
  }

  getScholarshipById(id: string): Scholarship | undefined {
    return this.scholarships.get(id);
  }

  searchScholarships(filters: any): Scholarship[] {
    return this.getAllScholarships().filter((scholarship) => {
      if (filters.minAmount && scholarship.amount < filters.minAmount) return false;
      if (filters.maxAmount && scholarship.amount > filters.maxAmount) return false;
      if (filters.major && scholarship.eligibility.majors && !scholarship.eligibility.majors.includes(filters.major)) return false;
      if (filters.state && scholarship.eligibility.states && !scholarship.eligibility.states.includes(filters.state)) return false;
      return true;
    });
  }

  // Student profile operations
  createOrUpdateProfile(userId: string, profile: StudentProfile): StudentProfile {
    const updated = { ...profile, updated_at: new Date().toISOString() };
    this.profiles.set(userId, updated);
    return updated;
  }

  getProfile(userId: string): StudentProfile | undefined {
    return this.profiles.get(userId);
  }

  // Match operations
  createMatch(userId: string, scholarshipId: string, matchPercentage: number, reasons: string[]): Match {
    const id = uuidv4();
    const match: Match = {
      id,
      user_id: userId,
      scholarship_id: scholarshipId,
      match_percentage: matchPercentage,
      match_reasons: reasons,
      created_at: new Date().toISOString(),
    };
    this.matches.set(id, match);
    return match;
  }

  getMatchesByUserId(userId: string): Match[] {
    return Array.from(this.matches.values()).filter((m) => m.user_id === userId);
  }

  // Application operations
  createApplication(userId: string, scholarshipId: string): Application {
    const id = uuidv4();
    const app: Application = {
      id,
      user_id: userId,
      scholarship_id: scholarshipId,
      status: 'draft',
      created_at: new Date().toISOString(),
    };
    this.applications.set(id, app);
    return app;
  }

  getApplicationsByUserId(userId: string): Application[] {
    return Array.from(this.applications.values()).filter((a) => a.user_id === userId);
  }

  updateApplicationStatus(appId: string, status: Application['status']): Application {
    const app = this.applications.get(appId);
    if (!app) throw new Error('Application not found');
    const updated = { ...app, status, submitted_at: status === 'submitted' ? new Date().toISOString() : app.submitted_at };
    this.applications.set(appId, updated);
    return updated;
  }
}

export const db = new MockDatabase();
