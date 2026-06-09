import { useEffect, useMemo, useState } from 'react';
import { getStrongestMatches, loadDashboard } from './services/sdceApi';
import './styles.css';

const statusClass = {
  Open: 'success',
  Closed: 'muted',
  Pending: 'warning',
  Accepted: 'success',
  Rejected: 'danger',
  Placed: 'info',
};

function App() {
  const [dashboard, setDashboard] = useState(null);
  const [selectedOfferId, setSelectedOfferId] = useState('all');

  useEffect(() => {
    loadDashboard().then(setDashboard);
  }, []);

  const selectedOffer = dashboard?.offers.find((offer) => offer.id === selectedOfferId);

  const filteredApplications = useMemo(() => {
    if (!dashboard) return [];
    if (selectedOfferId === 'all') return dashboard.applications;

    return dashboard.applications.filter((application) => application.offerId === selectedOfferId);
  }, [dashboard, selectedOfferId]);

  if (!dashboard) {
    return (
      <main className="app-shell loading">
        <span className="loader" />
        Loading internship workspace
      </main>
    );
  }

  const openOffers = dashboard.offers.filter((offer) => offer.status === 'Open').length;
  const placedStudents = dashboard.applications.filter((application) => application.status === 'Placed').length;
  const strongestMatches = getStrongestMatches(dashboard.portfolios, dashboard.offers);

  return (
    <main className="app-shell">
      <section className="hero panel">
        <div>
          <p className="eyebrow">SDCE Project 1</p>
          <h1>Internship Management Platform</h1>
          <p className="hero-copy">
            Central placement module for internship offers, student applications, company imports,
            and portfolio-based matching.
          </p>
        </div>

        <div className="hero-card">
          <span>Integration status</span>
          <strong>Simulated REST layer</strong>
          <small>Portfolio skills + Job Fair companies</small>
        </div>
      </section>

      <section className="stats-grid">
        <Metric label="Imported companies" value={dashboard.companies.length} />
        <Metric label="Open offers" value={openOffers} />
        <Metric label="Applications" value={dashboard.applications.length} />
        <Metric label="Placed students" value={placedStudents} />
      </section>

      <section className="workspace-grid">
        <div className="panel offers-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Offer management</p>
              <h2>Available internships</h2>
            </div>
            <select
              aria-label="Filter applications by offer"
              value={selectedOfferId}
              onChange={(event) => setSelectedOfferId(event.target.value)}
            >
              <option value="all">All applications</option>
              {dashboard.offers.map((offer) => (
                <option key={offer.id} value={offer.id}>{offer.title}</option>
              ))}
            </select>
          </div>

          <div className="offer-list">
            {dashboard.offers.map((offer) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                isSelected={offer.id === selectedOfferId}
                onSelect={() => setSelectedOfferId(offer.id)}
              />
            ))}
          </div>
        </div>

        <aside className="panel">
          <p className="eyebrow">Best matches</p>
          <h2>Portfolio fit</h2>

          <div className="match-list">
            {strongestMatches.map((match) => (
              <article key={`${match.student.id}-${match.offer.id}`} className="match-card">
                <div>
                  <strong>{match.student.name}</strong>
                  <span>{match.offer.title}</span>
                </div>
                <b>{match.score}%</b>
              </article>
            ))}
          </div>
        </aside>
      </section>

      <section className="workspace-grid bottom-grid">
        <div className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Application management</p>
              <h2>{selectedOffer ? selectedOffer.title : 'All applications'}</h2>
            </div>
          </div>

          <div className="application-list">
            {filteredApplications.map((application) => (
              <article key={application.id} className="application-row">
                <div>
                  <strong>{application.student.name}</strong>
                  <span>{application.offer.company.name} · {application.submittedAt}</span>
                </div>
                <Badge tone={statusClass[application.status]}>{application.status}</Badge>
              </article>
            ))}
          </div>
        </div>

        <div className="panel">
          <p className="eyebrow">Job Fair import</p>
          <h2>Company source</h2>

          <div className="company-list">
            {dashboard.companies.map((company) => (
              <article key={company.id} className="company-card">
                <div>
                  <strong>{company.name}</strong>
                  <span>{company.industry}</span>
                </div>
                <p>{company.recruitmentAreas.join(' / ')}</p>
                <div className="tag-row">
                  {company.technologiesSought.map((technology) => (
                    <span key={technology} className="tag">{technology}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function Metric({ label, value }) {
  return (
    <article className="metric-card panel">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function OfferCard({ offer, isSelected, onSelect }) {
  return (
    <button className={`offer-card ${isSelected ? 'active' : ''}`} type="button" onClick={onSelect}>
      <div className="offer-topline">
        <div>
          <strong>{offer.title}</strong>
          <span>{offer.company.name}</span>
        </div>
        <Badge tone={statusClass[offer.status]}>{offer.status}</Badge>
      </div>

      <p>{offer.description}</p>

      <div className="offer-meta">
        <span>{offer.location}</span>
        <span>{offer.regime}</span>
        <span>{offer.vacancies} vacancies</span>
      </div>

      <div className="tag-row">
        {offer.requiredSkills.map((skill) => (
          <span key={skill} className="tag">{skill}</span>
        ))}
      </div>
    </button>
  );
}

function Badge({ tone = 'muted', children }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

export default App;
