import {
  applications,
  importedCompanies,
  internshipOffers,
  portfolioProfiles,
} from '../data';

const wait = (value) => new Promise((resolve) => {
  window.setTimeout(() => resolve(value), 140);
});

const byId = (items) => Object.fromEntries(items.map((item) => [item.id, item]));

export async function loadDashboard() {
  const companiesById = byId(importedCompanies);
  const studentsById = byId(portfolioProfiles);

  const offers = internshipOffers.map((offer) => ({
    ...offer,
    company: companiesById[offer.companyId],
  }));

  const enrichedApplications = applications.map((application) => ({
    ...application,
    offer: offers.find((offer) => offer.id === application.offerId),
    student: studentsById[application.studentId],
  }));

  return wait({
    companies: importedCompanies,
    offers,
    applications: enrichedApplications,
    portfolios: portfolioProfiles,
  });
}

export function getCompatibilityScore(student, offer) {
  const studentSkills = new Set(student.skills.map((skill) => skill.name));
  const matched = offer.requiredSkills.filter((skill) => studentSkills.has(skill));

  return Math.round((matched.length / offer.requiredSkills.length) * 100);
}

export function getStrongestMatches(portfolios, offers) {
  return portfolios.flatMap((student) => (
    offers.map((offer) => ({
      student,
      offer,
      score: getCompatibilityScore(student, offer),
    }))
  ))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}


