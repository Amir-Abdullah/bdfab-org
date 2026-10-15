'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, HelpCircle } from 'lucide-react';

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
    answer: 'We maintain regular local stocks of Premium PLA (biodegradable, rigid), Engineering ABS (rigid with impact resistance), PETG (chemical-resistant and outdoor proof), SLA polymers (highly precise dental/jewelry formulations), and performance nylon-carbon fiber composites.',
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
  const [openIndexes, setOpenIndexes] = useState<number[]>([0]); // Open first FAQ by default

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
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen py-12 sm:py-16 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-4xl mx-auto space-y-10 sm:space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <span className="pixel-badge pixel-badge-cyan">KNOWLEDGE BASE</span>
          <h1 className="font-pixel font-bold text-3xl sm:text-4xl text-[var(--text-primary)] uppercase">Technical FAQ</h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] font-sans max-w-sm mx-auto">Got questions about infills, layer widths, and express Banani pickups? Search our repository.</p>
        </div>

        {/* Filters & Search bar section */}
        <div className="space-y-4">
          {/* Search Input bar */}
          <div className="relative pixel-box p-1 flex items-center bg-[var(--bg-surface)]">
            <Search className="w-5 h-5 text-[#FF7A3D] ml-3 mr-2 shrink-0" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search custom slicing queries or shipping times..."
              className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-[var(--text-primary)] font-sans placeholder-gray-400 py-2.5 px-2"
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
                className={`text-[10px] sm:text-xs font-bold px-3.5 sm:px-4 py-2 border-2 border-[var(--border-main)] transition-all cursor-pointer min-h-[38px] flex items-center ${
                  activeCategory === cat
                    ? 'bg-[#FF7A3D] text-white shadow-[2px_2px_0px_var(--shadow-color)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Accordion Rows */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredFaqs.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pixel-box p-8 sm:p-12 text-center bg-[var(--bg-surface)]"
              >
                <HelpCircle className="w-10 h-10 text-[#FFB84D] mx-auto mb-3" />
                <h3 className="font-pixel font-bold text-base sm:text-lg text-[var(--text-primary)] uppercase">No results found</h3>
                <p className="text-xs text-[var(--text-muted)] mt-1">Try testing other terms like PLA, STL, bKash, or shipping.</p>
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
                    className="pixel-box overflow-hidden bg-[var(--bg-surface)]"
                  >
                    <button
                      onClick={() => toggleIndex(index)}
                      className="w-full flex justify-between items-center p-4 sm:p-5 text-left text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:text-[#FF7A3D] select-none cursor-pointer min-h-[48px]"
                    >
                      <span className="flex items-center gap-3 pr-3 leading-relaxed">
                        <HelpCircle className="w-4 h-4 text-[#FF7A3D] shrink-0" />
                        <span>{faq.question}</span>
                      </span>
                      <ChevronDown className={`w-4 h-4 text-[#FF7A3D] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="px-4 sm:px-5 pb-5 pt-2 border-t-2 border-[var(--border-main)] bg-[var(--bg-surface-warm)] text-[var(--text-secondary)] font-sans text-xs sm:text-sm leading-relaxed">
                            {faq.answer}
                            <div className="mt-3">
                              <span className="pixel-badge pixel-badge-gold text-[9px]">
                                {faq.category}
                              </span>
                            </div>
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
