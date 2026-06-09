export const importedCompanies = [
  {
    id: 'cmp-novabyte',
    name: 'NovaByte Labs',
    industry: 'Software Engineering',
    source: 'Job Fair API',
    recruitmentAreas: ['Full-stack development', 'Cloud platforms'],
    technologiesSought: ['React', 'Node.js', 'PostgreSQL'],
    contactEmail: 'talent@novabyte.example',
  },
  {
    id: 'cmp-orbit',
    name: 'Orbit Systems',
    industry: 'Cybersecurity',
    source: 'Job Fair API',
    recruitmentAreas: ['Security operations', 'Backend services'],
    technologiesSought: ['Python', 'Docker', 'Linux'],
    contactEmail: 'internships@orbit.example',
  },
  {
    id: 'cmp-atelier',
    name: 'Atelier Digital',
    industry: 'Product Design',
    source: 'Job Fair API',
    recruitmentAreas: ['Frontend engineering', 'UX prototyping'],
    technologiesSought: ['TypeScript', 'Figma', 'React'],
    contactEmail: 'hello@atelier.example',
  },
];

export const portfolioProfiles = [
  {
    id: 'stu-ana',
    name: 'Ana Ferreira',
    course: 'Computer Engineering',
    areasOfInterest: ['Web platforms', 'Product engineering'],
    skills: [
      { name: 'React', level: 4 },
      { name: 'Node.js', level: 3 },
      { name: 'PostgreSQL', level: 3 },
      { name: 'Figma', level: 2 },
    ],
    projects: [
      'Campus Events API',
      'StudyHub dashboard',
    ],
  },
  {
    id: 'stu-mateo',
    name: 'Mateo Silva',
    course: 'Computer Engineering',
    areasOfInterest: ['Security', 'Infrastructure'],
    skills: [
      { name: 'Python', level: 4 },
      { name: 'Docker', level: 3 },
      { name: 'Linux', level: 4 },
      { name: 'React', level: 1 },
    ],
    projects: [
      'Container hardening lab',
      'Incident tracker',
    ],
  },
];

export const internshipOffers = [
  {
    id: 'off-frontend',
    companyId: 'cmp-atelier',
    title: 'Frontend Product Intern',
    description: 'Build student-facing product screens, test prototypes, and improve usability with the design team.',
    location: 'Porto',
    regime: 'Hybrid',
    requiredSkills: ['React', 'TypeScript', 'Figma'],
    vacancies: 2,
    status: 'Open',
  },
  {
    id: 'off-fullstack',
    companyId: 'cmp-novabyte',
    title: 'Full-stack Intern',
    description: 'Work on placement tools, API integrations, and internal dashboards for recruitment workflows.',
    location: 'Lisbon',
    regime: 'Remote',
    requiredSkills: ['React', 'Node.js', 'PostgreSQL'],
    vacancies: 3,
    status: 'Open',
  },
  {
    id: 'off-secops',
    companyId: 'cmp-orbit',
    title: 'Security Operations Intern',
    description: 'Support monitoring pipelines, automate reports, and document response playbooks.',
    location: 'Braga',
    regime: 'Face-to-face',
    requiredSkills: ['Python', 'Docker', 'Linux'],
    vacancies: 1,
    status: 'Open',
  },
];

export const applications = [
  {
    id: 'app-1',
    offerId: 'off-fullstack',
    studentId: 'stu-ana',
    status: 'Pending',
    submittedAt: '2026-05-18',
  },
  {
    id: 'app-2',
    offerId: 'off-secops',
    studentId: 'stu-mateo',
    status: 'Placed',
    submittedAt: '2026-05-11',
  },
  {
    id: 'app-3',
    offerId: 'off-frontend',
    studentId: 'stu-ana',
    status: 'Accepted',
    submittedAt: '2026-05-22',
  },
];
