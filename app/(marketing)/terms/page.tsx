import React from 'react';
import { FileText, ShieldAlert, Copyright, HelpCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function TermsOfServicePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8 font-sans text-gray-700" id="terms-of-service-view">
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
            <FileText className="w-3.5 h-3.5" />
            <span>LEGAL DOCUMENTATION</span>
          </div>
          <h1 className="text-4xl font-poppins font-extrabold text-[#5C3B28] tracking-tight">Terms of Service</h1>
          <p className="text-gray-400 text-xs font-mono">Last Updated: June 5, 2026</p>
        </div>

        {/* Content sections */}
        <div className="space-y-8 text-sm leading-relaxed">
          <section className="space-y-3" id="sec-acceptance">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <span className="text-[#FF7A3D]">1.</span> Acceptance of Terms
            </h2>
            <p>
              Welcome to Bangladesh Fabrication (BDFAB). By accessing or using our website, services, and online fabrication workspace, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section className="space-y-3" id="sec-use">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <span className="text-[#FF7A3D]">2.</span> Use of Services
            </h2>
            <p>
              BDFAB provides digital fabrication tools, a 3D printing products e-commerce storefront, custom pricing/quoting configurations, dynamic print job tracking, and B2B industrial solutions in Bangladesh. You agree to use these services only for lawful purposes and in accordance with these Terms. Any unauthorized use, tampering, or malicious interaction with our servers and API endpoints is strictly prohibited.
            </p>
          </section>

          <section className="space-y-3" id="sec-intellectual-property">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <span className="text-[#FF7A3D]">3.</span> Intellectual Property
            </h2>
            <p>
              All core assets, logos, design tokens, illustrations, visual interface patterns, and text contents on the BDFAB platform are the exclusive intellectual property of Bangladesh Fabrication. You may not copy, reverse engineer, or redistribute our layout shells, brand marks, or software scripts without explicit prior written authorization.
            </p>
          </section>

          <section className="space-y-3 bg-[#FFF7F0] border border-[#F5E6D3] rounded-2xl p-5" id="sec-copyright">
            <h2 className="text-lg font-poppins font-bold text-[#8B5E3C] flex items-center gap-2">
              <Copyright className="w-5 h-5 text-[#FF7A3D]" />
              <span>4. 3D Model Copyright & CAD Responsibility</span>
            </h2>
            <p className="font-semibold text-[#5C3B28]">
              Users are completely and solely responsible for ensuring that they possess valid intellectual property rights, licenses, or copyrights for any 3D models or CAD files uploaded to our platform for fabrication.
            </p>
            <p className="text-xs text-gray-500">
              By uploading STL, OBJ, STEP, or 3MF files to BDFAB, you warrant that the model does not infringe upon any third-party copyrights, trademark rights, patent rights, or design rights. BDFAB reserves the right to cancel any production, print job, or order if we suspect intellectual property infringement, without liability.
            </p>
          </section>

          <section className="space-y-3" id="sec-payment">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <span className="text-[#FF7A3D]">5.</span> Payment Terms & Pricing
            </h2>
            <p>
              All custom quotes, e-commerce products, and manufacturing parameters are calculated and settled in Bangladeshi Taka (BDT). Payment must be made through our authorized payment gateways (including bKash, Nagad, card payments, or Cash on Delivery where specified) before we initiate physical production or ship physical products.
            </p>
          </section>

          <section className="space-y-3" id="sec-refund">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <span className="text-[#FF7A3D]">6.</span> Refund Policy Summary
            </h2>
            <p>
              We operate under high physical quality control standards. Physical retail products can be returned within 7 days if found defective. Custom print orders are non-refundable once physical slicing and filament extrusion starts on our 3D printers, but a partial refund or reprint may be issued if a print fails on our end. For full details, please refer to our dedicated{' '}
              <Link href="/refund-policy" className="text-[#FF7A3D] font-bold hover:underline">
                Refund Policy
              </Link>.
            </p>
          </section>

          <section className="space-y-3" id="sec-liability">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <span className="text-[#FF7A3D]">7.</span> Limitation of Liability
            </h2>
            <p>
              Bangladesh Fabrication (BDFAB) shall not be liable for any indirect, incidental, special, or consequential damages resulting from the use of or the inability to use our digital web platform, database sync failures, or structural/mechanical issues arising from 3D printed parts manufactured from user-submitted CAD files. Our maximum liability shall not exceed the total cost paid by the customer for the specific order.
            </p>
          </section>

          <section className="space-y-3 border-t border-[#F5E6D3] pt-6" id="sec-contact">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#8B5E3C]" />
              <span>8. Contact Information</span>
            </h2>
            <p>
              If you have any questions or require legal clarifications regarding these terms, please contact our support team:
            </p>
            <div className="bg-[#FCF8F5] p-4 rounded-xl border border-[#F5E6D3]/40 font-mono text-xs text-[#5C3B28] space-y-1">
              <p>📍 Bangladesh Fabrication (BDFAB)</p>
              <p>🏢 Plot 42, Road 11, Banani, Dhaka 1213, Bangladesh</p>
              <p>✉️ support@bdfab.com</p>
              <p>📞 +880 1712-345678</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
