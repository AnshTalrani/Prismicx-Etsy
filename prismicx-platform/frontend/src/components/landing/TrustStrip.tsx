import { motion } from "framer-motion";

export const TrustStrip = () => {
  const logos = [
    "WhatsApp",
    "Meta",
    "Google",
    "Stripe",
    "AWS",
    "Twilio",
    "SendGrid",
  ];

  return (
    <section className="py-12 lg:py-16 bg-muted/30 border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-muted-foreground mb-8"
        >
          Trusted by fast-growing teams, enterprises, churches, and global communities.
        </motion.p>
        
        <div className="relative overflow-hidden">
          <motion.div
            className="flex items-center gap-12 justify-center flex-wrap"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            {logos.map((logo, index) => (
              <motion.div
                key={logo}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-2 text-lg font-semibold text-muted-foreground/60 hover:text-muted-foreground transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                  <span className="text-xs font-bold">{logo.charAt(0)}</span>
                </div>
                {logo}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
