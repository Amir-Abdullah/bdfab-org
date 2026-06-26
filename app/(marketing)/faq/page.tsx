'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, HelpCircle, Package, BrainCircuit, CreditCard, Layers } from 'lucide-react';

const faqs = [
  // General
  {
    category: 'GENERAL',
    question: 'What is BDFAB and where are you based?',
    answer: 'Bangladesh Fabrication (BDFAB) is the leading modern physical-digital manufacturing lab based in Banani, Dhaka. We specialize in custom FDM 3D printing, high-precision stereolithography resin tooling, rapid manufacturing, and product assembly design solutions across Bangladesh.',
  },
  {
    category: 'GENERAL',
    question: 'Can I visit the Banani head laboratory in person?',
    answer: 'Absolutely! Our physical lab supports client visits, filament sample tactile inspection, and face-to-face consultation. We encourage booking a slot via our Contact Tickets form before arriving to ensure a designer is reserved to assist you.',
  },
  // 3D Printing
  {
    category: 'FABRICATION',
    question: 'Which file formats should I upload for custom prints?',
    answer: 'Our instant web slicing simulator supports major CAD and mesh configurations including .STL, .OBJ, and .STEP format outputs. Ensure that model dimensions are configured correctly inside your design viewport (either in mm or inches) before export.',
  },
  {
    category: 'FABRICATION',
    question: 'What filaments do you keep regularly stocked in Dhaka?',
    answer: 'We maintain regular local stocks of Premium PLA (biodegradabile, rigid), Engineering ABS (rigid with impact resistance), PETG (chemical-resistant and outdoor proof), SLA polymers (highly precise dental/jewelry formulations), and performance nylon-carbon fiber composites.',
  },
  {
    category: 'FABRICATION',
    question: 'What is the highest layer resolution BDFAB can reach?',
    answer: 'For FDM technology, we print at resolutions ranging from 0.12mm (fine detail) up to 0.30mm (draft). For liquid SLA Resin systems, our machines reach spectacular details down to 25 microns (0.025mm), resulting in zero visible layer steps or lines.',
  },
  // Shipping & Quotes
  {
    category: 'SHIPPING & PAYMENTS',
    question: 'How long does a custom quotation assessment take?',
    answer: 'Once you upload your CAD file and submit configurations, our automated lab operators analyze the mesh immediately. Most standard quotes are updated to a PRICED status within minutes. You will receive an immediate invoice notification on your customer quotes portal.',
  },
  {
    category: 'SHIPPING & PAYMENTS',
    question: 'What are BDFAB delivery durations inside Bangladesh?',
    answer: 'Once a customized job is sliced, printed, cured, and passes quality control, we pack and hand it to express delivery. Standard Dhaka city delivery takes 24-48 hours. Shipments to Chittagong, Sylhet, and other districts take between 2 to 4 days.',
  },
  {
    category: 'SHIPPING & PAYMENTS',
    question: 'Do you accept cash on delivery (COD) or mobile payments?',
    answer: 'Yes! We support multiple flexible checkout routes. You can settle balances using Cash on Delivery (Dhaka city), bKash transfers, Nagad gateways, or Visa/Mastercard payments.',
  },
];

const categories = ['ALL', 'GENERAL', 'FABRICATION', 'SHIPPING & PAYMENTS'];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);

  const toggleIndex = (idx: number) => {
    if (openIndexes.includes(idx)) {
      setOpenIndexes((prev) => prev.filter((i) => i !== idx));
    } else {
      setOpenIndexes((prev) => [...prev, idx]);
    }
  };

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory = activeCategory === 'ALL' || faq.category === activeCategory;
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-[#FCF8F5] text-[#5C3B28] min-h-screen py-16 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="font-poppins font-black text-3xl text-[#5C3B28] tracking-tight">Technical FAQ</h1>
          <p className="text-xs text-gray-400 font-sans max-w-sm mx-auto">Got questions about infills, layer widths, and express Banani pickups? Search our repository.</p>
        </div>

        {/* Filters & Search bar section */}
        <div className="space-y-4">
          {/* Search Input bar */}
          <div className="relative bg-white border border-[#F5E6D3] rounded-2xl px-4 py-3 flex items-center shadow-xs">
            <Search className="w-5 h-5 text-gray-400 mr-3 shrink-0" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search custom slicing queries or shipping times..."
              className="w-full bg-transparent border-none outline-none text-xs text-[#5C3B28] font-sans placeholder-gray-400 focus:ring-0"
            />
          </div>

          {/* Tab Categories */}
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setOpenIndexes([]);
                }}
                className={`text-[9px] font-extrabold px-4 py-2 rounded-full border transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#8B5E3C] text-white border-[#8B5E3C]'
                    : 'bg-white text-gray-500 border-[#F5E6D3] hover:text-[#FF7A3D]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Accoridon Rows */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredFaqs.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white border border-[#F5E6D3] rounded-2xl p-12 text-center"
              >
                <HelpCircle className="w-10 h-10 text-orange-300 mx-auto mb-3" />
                <h3 className="font-poppins font-bold text-sm text-[#5C3B28]">No results found</h3>
                <p className="text-3xs text-gray-400 mt-1">Try testing other terms like PLA, stl, bkash, or timing.</p>
              </motion.div>
            ) : (
              filteredFaqs.map((faq, index) => {
                const isOpen = openIndexes.includes(index);
                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    key={`${faq.question}-${index}`}
                    className="bg-white border border-[#F5E6D3] hover:border-[#FF7A3D]/30 rounded-2xl overflow-hidden transition-all shadow-xs"
                  >
                    <button
                      onClick={() => toggleIndex(index)}
                      className="w-full flex justify-between items-center px-6 py-4.5 text-left text-xs font-semibold font-poppins text-[#5C3B28] hover:text-[#FF7A3D] select-none cursor-pointer"
                    >
                      <span className="flex items-center gap-3 pr-4 leading-relaxed">
                        <HelpCircle className="w-4.5 h-4.5 text-[#FF7A3D] shrink-0" />
                        <span>{faq.question}</span>
                      </span>
                      <ChevronDown className={`w-4 h-4 text-[#8B5E3C] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="px-6 pb-5 pt-1 border-t border-orange-50/50 text-gray-500 font-sans text-xs leading-relaxed">
                            {faq.answer}
                            <span className="inline-block mt-3 text-[8px] font-extrabold uppercase bg-orange-100/60 text-[#FF7A3D] px-2 py-0.5 rounded-md">
                              {faq.category}
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
