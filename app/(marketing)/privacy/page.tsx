import React from 'react';
import { Shield, Database, Lock, Eye, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8 font-sans text-gray-700" id="privacy-policy-view">
      {/* Back button */}
      <div className="mb-8">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-xs font-bold text-[#8B5E3C] hover:text-[#FF7A3D] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="space-y-12">
        {/* Header */}
        <div className="border-b border-[#F5E6D3] pb-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FFF7F0] border border-[#F5E6D3] rounded-full text-xs font-bold text-[#8B5E3C] font-mono">
            <Shield className="w-3.5 h-3.5 animate-pulse" />
            <span>PRIVACY COMPLIANCE</span>
          </div>
          <h1 className="text-4xl font-poppins font-extrabold text-[#5C3B28] tracking-tight">Privacy Policy</h1>
          <p className="text-gray-400 text-xs font-mono">Last Updated: June 5, 2026</p>
        </div>

        {/* Content sections */}
        <div className="space-y-8 text-sm leading-relaxed text-[#1C1410]/95">
          <section className="space-y-3" id="privacy-collect">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <span className="text-[#FF7A3D]">1.</span> Data We Collect
            </h2>
            <p>
              At BDFAB, we collect user-submitted information to perform fabrication, print ordering, and deliveries. This details include:
            </p>
            <ul className="list-disc list-inside space-y-1 pl-4 text-gray-600">
              <li><strong>Account Credentials:</strong> Email, names, avatars, and profile preferences when registering.</li>
              <li><strong>Physical Coordinates:</strong> Deliverable addresses, phone numbers, and contact names for delivery dispatching.</li>
              <li><strong>CAD Blueprints:</strong> Uploaded STL, OBJ, STEP, or 3MF model files and files geometric metadata (dimensions, volume, infills) necessary for slicing and machine setup.</li>
              <li><strong>Log Data:</strong> Diagnostic statistics, access times, IP addresses, and standard session IDs.</li>
            </ul>
          </section>

          <section className="space-y-3" id="privacy-use">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <span className="text-[#FF7A3D]">2.</span> How We Use Your Data
            </h2>
            <p>
              Your individual data and geometric fabrication blueprints are processed solely for standard operational purposes:
            </p>
            <ul className="list-disc list-inside space-y-1 pl-4 text-gray-600">
              <li>To provide, calibrate, and process physical quotes of structural 3D models.</li>
              <li>To schedule active print tracking steps across our micro-factory facilities.</li>
              <li>To administer, deliver, and complete e-commerce orders to addresses within Dhaka and other regions.</li>
              <li>To maintain security audits, identify corrupted geometry files, and prevent server-side failures.</li>
            </ul>
          </section>

          <section className="space-y-3 bg-[#FFF7F0] border border-[#F5E6D3] rounded-2xl p-5" id="privacy-storage">
            <h2 className="text-lg font-poppins font-bold text-[#8B5E3C] flex items-center gap-2">
              <Database className="w-5 h-5 text-[#FF7A3D]" />
              <span>3. Data Storage & Infrastructure Security</span>
            </h2>
            <p className="font-semibold text-[#5C3B28]">
              All database schemas, manufacturing logs, user address lists, and quotation registries are securely stored in a hosted managed Supabase PostgreSQL database clustered in the Singapore cloud region for minimal latency and high resilience.
            </p>
            <p className="text-xs text-gray-500">
              Uploaded physical STL and STEP models are retained within encrypted cloud buckets with restricted download keys. Only authorized slicing engineers and printing administrators can access these CAD files. Models are automatically marked for archival delete cycles 30 days after the completion of your physical fabrication.
            </p>
          </section>

          <section className="space-y-3" id="privacy-cookies">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <span className="text-[#FF7A3D]">4.</span> Cookies & Session States
            </h2>
            <p>
              We use standard local browser storage (such as localStorage) and secure HTTP cookie headers to manage your authentication state (including Supabase JWT session headers), user shopping cart configurations, and basic interface preferences. Disabling cookies will suspend active account logins and prevent checking out.
            </p>
          </section>

          <section className="space-y-3" id="privacy-third-party">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <span className="text-[#FF7A3D]">5.</span> Third Party Services
            </h2>
            <p>
              We integrate safe, vetted third-party services to deliver key system subsystems:
            </p>
            <ul className="list-disc list-inside space-y-1 pl-4 text-gray-600">
              <li><strong>Supabase:</strong> For cloud database persistence and customer authentication.</li>
              <li><strong>Google OAuth:</strong> To allow streamlined signup or signing in through your Google Account safely without exposing passwords.</li>
              <li><strong>SSLCommerz:</strong> For processing secure domestic payments within Bangladesh.</li>
            </ul>
          </section>

          <section className="space-y-3" id="privacy-rights">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <Eye className="w-5 h-5 text-[#FF7A3D]" />
              <span>6. Your Rights</span>
            </h2>
            <p>
              You have complete ownership over your fabrication files and account listings. You may request to extract your digital history, update delivery destinations, or permanently purge your BDFAB customer profile from our Supabase servers at any time by dropping a line to our technical support desk.
            </p>
          </section>

          <section className="space-y-3 border-t border-[#F5E6D3] pt-6" id="privacy-contact">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#8B5E3C]" />
              <span>7. Security Contact</span>
            </h2>
            <p>
              For data compliance reviews, cookie auditing queries, or deletion requests, please contact our privacy officer:
            </p>
            <div className="bg-[#FCF8F5] p-4 rounded-xl border border-[#F5E6D3]/40 font-mono text-xs text-[#5C3B28] space-y-1">
              <p>✉️ privacy@bdfab.com</p>
              <p>📍 Bangladesh Fabrication HQ, Banani, Dhaka, Bangladesh</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
