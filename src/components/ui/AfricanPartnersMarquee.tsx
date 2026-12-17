import React from 'react';
import { motion } from 'motion/react';

export function AfricanPartnersMarquee() {
  const corporatePartners = [
    'MTN Group',
    'Dangote Group',
    'Standard Bank',
    'Safaricom',
    'Absa Group',
    'Ecobank Transnational',
    'Equity Bank Group',
    'FirstBank'
  ];

  const unicornPartners = [
    'Flutterwave',
    'OPay',
    'Wave Mobile',
    'Interswitch',
    'Moniepoint',
    'Chipper Cash',
    'Andela',
    'Sun King'
  ];

  // Quadruple lists to ensure a completely seamless continuous infinite motion loop
  const corporateLoop = [...corporatePartners, ...corporatePartners, ...corporatePartners, ...corporatePartners];
  const unicornLoop = [...unicornPartners, ...unicornPartners, ...unicornPartners, ...unicornPartners];

  return (
    <section className="relative w-full py-16 lg:py-24 text-[#F4F1E8] overflow-hidden selection:bg-[#D9A94E] selection:text-[#0D0F13]">
      <div className="relative z-10 max-w-7xl mx-auto space-y-10">

        {/* Section Heading */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto text-center px-6 space-y-3"
        >
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9A94E]">
            ECOSYSTEM &amp; CLEARING NETWORK
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#F4F1E8]">
            Institutional Corporate Giants <span className="text-[#D9A94E]">&amp;</span> African Tech Unicorns
          </h2>
        </motion.div>

        {/* Motion Streams: Only Partner Names Moving */}
        <div className="space-y-4 relative overflow-hidden">
          
          {/* Edge Fade Gradients */}
          <div className="absolute left-0 top-0 bottom-0 w-32 sm:w-48 bg-gradient-to-r from-[#071426] via-[#071426]/80 to-transparent z-20 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-32 sm:w-48 bg-gradient-to-l from-[#071426] via-[#071426]/80 to-transparent z-20 pointer-events-none" />

          {/* Row 1: Corporate Giants (Forward Stream) */}
          <div className="flex overflow-hidden select-none py-2">
            <motion.div
              className="flex items-center gap-8 sm:gap-14 whitespace-nowrap"
              animate={{ x: ['0%', '-50%'] }}
              transition={{
                repeat: Infinity,
                ease: 'linear',
                duration: 30,
              }}
            >
              {corporateLoop.map((name, idx) => (
                <div key={`corp-${idx}`} className="inline-flex items-center gap-8 sm:gap-14">
                  <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#F4F1E8]/85 hover:text-[#D9A94E] transition-colors cursor-default">
                    {name}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#D9A94E]/60 shadow-[0_0_8px_rgba(217,169,78,0.6)]" />
                </div>
              ))}
            </motion.div>
          </div>

          {/* Row 2: African Tech Unicorns (Reverse Stream) */}
          <div className="flex overflow-hidden select-none py-2">
            <motion.div
              className="flex items-center gap-8 sm:gap-14 whitespace-nowrap"
              animate={{ x: ['-50%', '0%'] }}
              transition={{
                repeat: Infinity,
                ease: 'linear',
                duration: 32,
              }}
            >
              {unicornLoop.map((name, idx) => (
                <div key={`uni-${idx}`} className="inline-flex items-center gap-8 sm:gap-14">
                  <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#F4F1E8]/85 hover:text-[#34A87E] transition-colors cursor-default">
                    {name}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#34A87E]/60 shadow-[0_0_8px_rgba(52,168,126,0.6)]" />
                </div>
              ))}
            </motion.div>
          </div>

        </div>

      </div>
    </section>
  );
}
