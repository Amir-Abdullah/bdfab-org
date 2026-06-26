import React from 'react';
import { RefreshCw, Package, Printer, CreditCard, Clock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function RefundPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8 font-sans text-gray-700" id="refund-policy-view">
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
            <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
            <span>SATISFACTION & GUARANTEES</span>
          </div>
          <h1 className="text-4xl font-poppins font-extrabold text-[#5C3B28] tracking-tight">Refund Policy</h1>
          <p className="text-gray-400 text-xs font-mono">Last Updated: June 5, 2026</p>
        </div>

        {/* Content sections */}
        <div className="space-y-8 text-sm leading-relaxed text-[#1C1410]/95">
          <p>
            At Bangladesh Fabrication (BDFAB), we strive for absolute engineering excellence. Because we custom manufacture unique physical blueprints and stock premium physical supplies, our refund directives vary based on catalog division:
          </p>

          <section className="space-y-3" id="refund-physical">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <Package className="w-5 h-5 text-[#FF7A3D]" />
              <span>1. Physical Supply Products & Raw Materials</span>
            </h2>
            <p>
              For standard retail items purchased from our e-commerce catalog (such as unopened Bambu Lab PLA filament spools, SLA chemical resins, raw structural aluminum stock blocks, or standardized CAD hardware lines):
            </p>
            <ul className="list-disc list-inside space-y-1 pl-4 text-gray-600">
              <li>You may request a return or full exchange within **7 days of delivery** if the product is found to be defective, degraded during transit, or sealed vacuum packs are broken.</li>
              <li>Returns of non-defective, buyer-remorse supplies are subject to a 10% restocking fee. Must remain completely sealed, dry, and in their original packaging.</li>
            </ul>
          </section>

          <section className="space-y-3 bg-[#FFF7F0] border border-[#F5E6D3] rounded-2xl p-5" id="refund-custom">
            <h2 className="text-lg font-poppins font-bold text-[#8B5E3C] flex items-center gap-2">
              <Printer className="w-5 h-5 text-[#FF7A3D]" />
              <span>2. Custom Fabrications & 3D Printed Parts</span>
            </h2>
            <p className="font-semibold text-[#5C3B28]">
              Because custom prints are unique geometry models created specifically for your exact needs, these services have strict print boundaries:
            </p>
            <ul className="list-disc list-inside space-y-2.5 pl-4 text-gray-600 mt-2">
              <li><strong>Prior to Printing:</strong> You may cancel custom orders and claim a 100% refund as long as the status is marked as &quot;PENDING&quot; or &quot;PRICED,&quot; before our slicing engineers confirm production setup.</li>
              <li><strong>After Extrusion Starts:</strong> No refunds are permitted once physical printing or CNC cutting begins. Material, machinery machine hours, and spool weights cannot be reclaimed.</li>
              <li><strong>Failed Fabrication:</strong> If an active print job or model fabrication fails due to printer layer shift, temperature warping, nozzle clogging, or engineering faults on BDFAB&apos;s end, we will instantly queue a reprint or offer a full/partial refund credit to your account.</li>
            </ul>
          </section>

          <section className="space-y-3" id="refund-digital">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <span className="text-[#FF7A3D]">3.</span> Digital Downloads & STL Files
            </h2>
            <p>
              Any digital design schematics, structural CAD files, or custom STL files purchased or licensed over BDFAB are **immediately non-refundable** upon purchase. This is due to the digital nature of instant replication keys of these intellectual properties.
            </p>
          </section>

          <section className="space-y-3" id="refund-how">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#FF7A3D]" />
              <span>4. How to Request a Refund</span>
            </h2>
            <p>
              To report defective filaments or a failed custom manufacturing project:
            </p>
            <ol className="list-decimal list-inside space-y-1.5 pl-4 text-gray-600">
              <li>Take clear high-resolution pictures of the defects, bed warping, or damaged shipping коробка.</li>
              <li>Draft an email with your **Order / Quotation Number** to <code className="font-mono bg-gray-100 text-[#8B5E3C] px-1.5 py-0.5 rounded text-xs select-all">claims@bdfab.com</code>.</li>
              <li>Our engineering review desk will assess the geometric compliance of the physical output and reply within 24 hours.</li>
            </ol>
          </section>

          <section className="space-y-3 border-t border-[#F5E6D3] pt-6" id="refund-processing">
            <h2 className="text-lg font-poppins font-bold text-[#5C3B28] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#8B5E3C]" />
              <span>5. Refund Processing Timelines</span>
            </h2>
            <p>
              Once approved, your refund will be dispersed back to the original funding account (bKash vault, Nagad wallet, or bank visa/mastercard debit channels). Credit adjustments generally display on your ledger within **5 to 7 business days**, in compliance with domestic banking protocols in Bangladesh.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
