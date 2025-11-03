// src/pages/PrivacyPolicyPage.tsx
import React from 'react';

const PrivacyPolicyPage: React.FC = () => {

  return (
    <div className="container mx-auto px-4 py-8 font-sans bg-white shadow-lg rounded-lg">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 text-center flex-grow">Privacy Policy</h1>
      </div>

      <section className="mb-8">
        <p className="text-gray-700 leading-relaxed mb-4">
          Our Privacy Policy outlines the procedures that control how personal information about users is gathered, used, and shared. At Reflect Within, we are firmly committed to protecting the confidentiality and privacy of the data that is entrusted to us. Please take the time to carefully read this privacy outline. We maintain client anonymity and protect client privacy. If the policy is not in line with the law of your country, we advise you not to use the website.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Nature of Service</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Reflect Within - A Centre for Psychological and Emotional Well-Being is a platform that delivers psychological and emotional wellness services to individuals and organisations. These include, but are not restricted to, corporate wellness and educational programmes through which employees of organisations avail various products and services. Reflect Within offerings may include/are:
        </p>
        <ul className="list-disc list-inside text-gray-700 space-y-2 pl-4">
          <li>
            <strong>Online and face-to-face consultation</strong> with expert, qualified and trained Professionals (who have been authorised by Reflect Within to use the platform for delivering their Services).
          </li>
          <li>
            <strong>Psychiatric medications</strong> are prescribed only by the visiting Psychiatrist on our panel upon consulting the patient in-person by the doctor himself/herself. In case of minors, it is a mandate that they are accompanied by a legal guardian or a family member and only then can they be considered for treatment.
          </li>
          <li>
            <strong>Psychometric assessments</strong> are conducted only when there is a need to decipher the course of intervention or when an individual or organisation asks for their own understanding of their concerns.
          </li>
          <li>
            <strong>Workshops and/or webinars</strong> for individuals/groups of different professions, communities, parents, organisations are delivered by qualified and trained professionals.
          </li>
          <li>
            <strong>Self-help tools, content and programmes</strong> through a range of channels including, but not restricted to websites, mobile applications and emails.
          </li>
        </ul>
        <p className="text-gray-700 leading-relaxed mt-4">
          Reflect Within is also committed to providing training, internships and continued psychological education programs for students and professionals while contributing to the development of the quality of professionals in the fraternity and community.
        </p>
      </section>

      <div className="text-sm text-gray-500 mt-8 text-center">
        <p>Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;