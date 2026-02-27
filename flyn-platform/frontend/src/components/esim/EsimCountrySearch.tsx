import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, ArrowRight } from "lucide-react";

interface Country {
    name: string;
    flag: string;
    region: string;
    priceFrom: string;
}

const countries: Country[] = [
    { name: "United States", flag: "🇺🇸", region: "Americas", priceFrom: "$4.50" },
    { name: "Canada", flag: "🇨🇦", region: "Americas", priceFrom: "$5.00" },
    { name: "Mexico", flag: "🇲🇽", region: "Americas", priceFrom: "$4.00" },
    { name: "Brazil", flag: "🇧🇷", region: "Americas", priceFrom: "$5.50" },
    { name: "Argentina", flag: "🇦🇷", region: "Americas", priceFrom: "$5.00" },
    { name: "Colombia", flag: "🇨🇴", region: "Americas", priceFrom: "$4.50" },
    { name: "United Kingdom", flag: "🇬🇧", region: "Europe", priceFrom: "$4.00" },
    { name: "France", flag: "🇫🇷", region: "Europe", priceFrom: "$4.50" },
    { name: "Germany", flag: "🇩🇪", region: "Europe", priceFrom: "$4.50" },
    { name: "Spain", flag: "🇪🇸", region: "Europe", priceFrom: "$4.00" },
    { name: "Italy", flag: "🇮🇹", region: "Europe", priceFrom: "$4.50" },
    { name: "Netherlands", flag: "🇳🇱", region: "Europe", priceFrom: "$5.00" },
    { name: "Portugal", flag: "🇵🇹", region: "Europe", priceFrom: "$4.00" },
    { name: "Switzerland", flag: "🇨🇭", region: "Europe", priceFrom: "$6.00" },
    { name: "Turkey", flag: "🇹🇷", region: "Europe", priceFrom: "$3.50" },
    { name: "Greece", flag: "🇬🇷", region: "Europe", priceFrom: "$4.00" },
    { name: "Japan", flag: "🇯🇵", region: "Asia", priceFrom: "$4.50" },
    { name: "South Korea", flag: "🇰🇷", region: "Asia", priceFrom: "$4.00" },
    { name: "China", flag: "🇨🇳", region: "Asia", priceFrom: "$5.00" },
    { name: "Thailand", flag: "🇹🇭", region: "Asia", priceFrom: "$3.00" },
    { name: "India", flag: "🇮🇳", region: "Asia", priceFrom: "$3.00" },
    { name: "Singapore", flag: "🇸🇬", region: "Asia", priceFrom: "$4.00" },
    { name: "Malaysia", flag: "🇲🇾", region: "Asia", priceFrom: "$3.50" },
    { name: "Indonesia", flag: "🇮🇩", region: "Asia", priceFrom: "$3.50" },
    { name: "UAE", flag: "🇦🇪", region: "Middle East", priceFrom: "$5.00" },
    { name: "Saudi Arabia", flag: "🇸🇦", region: "Middle East", priceFrom: "$5.50" },
    { name: "Qatar", flag: "🇶🇦", region: "Middle East", priceFrom: "$5.00" },
    { name: "Israel", flag: "🇮🇱", region: "Middle East", priceFrom: "$5.50" },
    { name: "South Africa", flag: "🇿🇦", region: "Africa", priceFrom: "$5.00" },
    { name: "Egypt", flag: "🇪🇬", region: "Africa", priceFrom: "$4.50" },
    { name: "Morocco", flag: "🇲🇦", region: "Africa", priceFrom: "$5.00" },
    { name: "Kenya", flag: "🇰🇪", region: "Africa", priceFrom: "$5.50" },
    { name: "Australia", flag: "🇦🇺", region: "Oceania", priceFrom: "$5.00" },
    { name: "New Zealand", flag: "🇳🇿", region: "Oceania", priceFrom: "$5.50" },
];

const regions = ["All", "Americas", "Europe", "Asia", "Middle East", "Africa", "Oceania"];

export const EsimCountrySearch = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeRegion, setActiveRegion] = useState("All");

    const filtered = useMemo(() => {
        return countries.filter((c) => {
            const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesRegion = activeRegion === "All" || c.region === activeRegion;
            return matchesSearch && matchesRegion;
        });
    }, [searchQuery, activeRegion]);

    return (
        <section id="countries" className="py-20 lg:py-28 bg-[#0a0a1a] relative">
            <div className="absolute inset-0">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
            </div>

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-12"
                >
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
                        Which Country is{" "}
                        <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                            Calling You?
                        </span>
                    </h2>
                    <p className="mt-4 text-white/40 text-lg max-w-2xl mx-auto">
                        Browse our coverage in 200+ countries. Find affordable data plans for your destination.
                    </p>
                </motion.div>

                {/* Search Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="max-w-xl mx-auto mb-10"
                >
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                        <input
                            type="text"
                            placeholder="Search for a country..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/40 focus:bg-white/[0.06] transition-all text-base"
                        />
                    </div>
                </motion.div>

                {/* Region Tabs */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.15 }}
                    className="flex flex-wrap items-center justify-center gap-2 mb-10"
                >
                    {regions.map((region) => (
                        <button
                            key={region}
                            onClick={() => setActiveRegion(region)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${activeRegion === region
                                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                    : "bg-white/[0.03] text-white/40 border border-white/[0.06] hover:text-white/60 hover:border-white/10"
                                }`}
                        >
                            {region}
                        </button>
                    ))}
                </motion.div>

                {/* Country Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                    {filtered.map((country, index) => (
                        <motion.div
                            key={country.name}
                            initial={{ opacity: 0, y: 15 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: Math.min(index * 0.02, 0.3) }}
                            className="group relative p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-emerald-500/30 hover:bg-emerald-500/[0.04] transition-all duration-300 cursor-pointer"
                        >
                            <div className="text-center">
                                <span className="text-3xl">{country.flag}</span>
                                <p className="mt-2 text-sm font-medium text-white/70 group-hover:text-white transition-colors">
                                    {country.name}
                                </p>
                                <p className="mt-1 text-xs text-emerald-400/70">
                                    From {country.priceFrom}
                                </p>
                            </div>
                            <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-emerald-500/10 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <span className="flex items-center gap-1 text-sm font-medium text-emerald-400">
                                    View Plans <ArrowRight className="w-3.5 h-3.5" />
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {filtered.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-white/30 text-lg">No countries found matching your search.</p>
                    </div>
                )}
            </div>
        </section>
    );
};
