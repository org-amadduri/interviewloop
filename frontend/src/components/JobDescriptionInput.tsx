import { useState } from 'react';

const SAMPLE_JDS: { role: string; jd: string }[] = [
  {
    role: 'Software Engineer',
    jd: `We are looking for a Software Engineer to join our backend platform team.

Responsibilities:
- Design, build, and maintain scalable backend services in Go and Python
- Collaborate with product and infrastructure teams to deliver reliable systems
- Participate in code reviews, on-call rotations, and incident response
- Write thorough tests and documentation

Requirements:
- 3+ years of experience building production backend systems
- Proficiency in at least one of: Go, Python, Java
- Experience with relational databases (PostgreSQL preferred) and message queues (Kafka, RabbitMQ)
- Solid understanding of REST API design and distributed systems principles
- Experience with cloud platforms (AWS or GCP)`,
  },
  {
    role: 'QA Engineer',
    jd: `We are hiring a QA Engineer to ensure the quality of our web and mobile products.

Responsibilities:
- Design and execute manual and automated test plans for new features and regression cycles
- Build and maintain end-to-end test suites using Playwright and Cypress
- Collaborate closely with developers and product managers to catch issues early
- Track, reproduce, and verify bugs across multiple environments

Requirements:
- 2+ years of QA experience on software products
- Hands-on experience with test automation frameworks (Playwright, Cypress, Selenium)
- Familiarity with CI/CD pipelines and integrating tests into build processes
- Strong analytical mindset and attention to detail
- Experience testing REST APIs with tools like Postman or Insomnia`,
  },
  {
    role: 'Product Manager',
    jd: `We are seeking a Product Manager to drive our core consumer product roadmap.

Responsibilities:
- Define and prioritize the product roadmap in collaboration with engineering, design, and leadership
- Translate customer insights and business goals into clear product requirements
- Lead cross-functional teams from discovery through launch and iteration
- Define success metrics and monitor product performance post-launch

Requirements:
- 4+ years of product management experience in a consumer or SaaS company
- Demonstrated ability to ship 0-to-1 products and iteratively improve existing ones
- Strong written communication skills — clear PRDs, crisp executive updates
- Comfort with data: SQL or BI tools (Looker, Amplitude) experience preferred
- Track record of working closely with engineers and designers`,
  },
  {
    role: 'Marketing Manager',
    jd: `We are looking for a Marketing Manager to lead growth and brand campaigns.

Responsibilities:
- Plan and execute integrated marketing campaigns across paid, organic, and owned channels
- Own demand generation targets and report on pipeline contribution
- Manage agency and freelancer relationships for content, design, and media buying
- Collaborate with sales to align on messaging, ICP, and funnel health

Requirements:
- 3+ years of B2B or B2C marketing experience
- Proven track record of running paid campaigns (Google Ads, Meta, LinkedIn)
- Experience with marketing automation tools (HubSpot, Marketo, or similar)
- Strong analytical skills — comfortable pulling reports and making data-driven decisions
- Excellent copywriting and project management skills`,
  },
  {
    role: 'Data Scientist',
    jd: `We are hiring a Data Scientist to help us turn data into product decisions.

Responsibilities:
- Build and validate machine learning models for personalization, ranking, and forecasting
- Partner with product teams to design experiments and interpret A/B test results
- Develop data pipelines and feature engineering workflows in Python and SQL
- Communicate findings and recommendations to non-technical stakeholders

Requirements:
- 3+ years of experience in a data science or applied ML role
- Strong foundation in statistics and machine learning (regression, classification, NLP)
- Proficiency in Python (pandas, scikit-learn, PyTorch or TensorFlow)
- Experience with large-scale data (Spark, BigQuery, Snowflake)
- Excellent communication skills — you can explain a model to a PM or a VP`,
  },
];

interface Props {
  onSubmit: (jd: string) => void;
  loading: boolean;
}

export function JobDescriptionInput({ onSubmit, loading }: Props) {
  const [value, setValue] = useState('');

  const handlePreset = (jd: string) => setValue(jd);

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Quick-fill by role</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_JDS.map(({ role, jd }) => (
            <button
              key={role}
              className="px-3 py-1.5 text-xs font-medium rounded-full border border-gray-300 text-gray-600 hover:border-violet-400 hover:text-violet-700 hover:bg-violet-50 transition-colors disabled:opacity-50"
              onClick={() => handlePreset(jd)}
              disabled={loading}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <label className="text-sm font-medium text-gray-700" htmlFor="jd-input">
        Job description
      </label>
      <textarea
        id="jd-input"
        className="w-full h-48 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
        placeholder="Paste a job description or pick a role above…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={loading}
      />
      <button
        className="self-end px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
        onClick={() => onSubmit(value.trim())}
        disabled={loading || !value.trim()}
      >
        {loading ? 'Generating…' : 'Generate Question →'}
      </button>
    </div>
  );
}
