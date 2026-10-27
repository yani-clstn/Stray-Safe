import { useState } from "react";
import { Sparkles, Package, MapPin, Info, Send, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface DonatePageProps {
  isDarkMode: boolean;
}

export default function DonatePage({}: DonatePageProps) {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    category: "Dry Kibble",
    weight: "",
    brand: "",
    date: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-5xl mx-auto w-full">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-stone-900 dark:text-slate-100">
            <Sparkles className="w-5 h-5 text-amber-500" /> In-Kind Food Donation - CvSU Imus
          </h2>
          <p className="text-xs text-stone-500 dark:text-slate-400 font-medium mt-0.5">
            We strictly accept direct cat food donations to replenish our station.
          </p>
        </div>
      </div>

      {submitted ? (
        <Card className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 backdrop-blur-xl p-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
          <h3 className="text-lg font-bold text-stone-900 dark:text-slate-100">Donation Pledge Submitted Successfully!</h3>
          <p className="text-xs text-stone-600 dark:text-slate-300 max-w-md mx-auto">
            Thank you for supporting CvSU Imus campus strays. Please bring your items to Station 01 (Gate 2) on your expected drop-off date for student volunteer verification.
          </p>
          <Button
            onClick={() => setSubmitted(false)}
            className="rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold px-6"
          >
            Submit Another Pledge
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Left Box: Pledge Form */}
          <Card className="rounded-3xl border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 space-y-6">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold tracking-tight text-stone-900 dark:text-slate-100">Pledge a Food Donation</h3>
                <p className="text-[11px] text-stone-500 dark:text-slate-400 font-medium">Fill out this form before dropping off cat food at the station</p>
              </div>
              <Badge className="px-3 py-1 text-[11px] font-semibold rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 shadow-none">
                In-Kind Only
              </Badge>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-stone-700 dark:text-slate-300">Your Name / Student ID (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Maria Santos or Anonymous"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-stone-700 dark:text-slate-300">Contact Info / Email (For Log Verification)</label>
                <input
                  type="text"
                  placeholder="e.g. maria@gmail.com or 09123456789"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-stone-700 dark:text-slate-300">Food Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Dry Kibble">Dry Kibble</option>
                    <option value="Wet Food Cans">Wet Food Cans</option>
                    <option value="Drinking Water">Drinking Water Refill</option>
                    <option value="Mixed Assortment">Mixed Assortment</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-stone-700 dark:text-slate-300">Weight / Quantity (kg or cans)</label>
                  <input
                    type="text"
                    placeholder="e.g. 2 kg or 5 cans"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-stone-700 dark:text-slate-300">Brand Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Whiskas, Aozi, Princess"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-stone-700 dark:text-slate-300">Expected Drop-off Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full rounded-2xl py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 transition-all shadow-md gap-2 font-bold text-xs mt-2"
              >
                <Send className="w-3.5 h-3.5" /> Submit Food Donation Pledge
              </Button>
            </form>
          </Card>

          {/* Right Box: Drop-Off Guidelines */}
          <div className="space-y-4">
            <Card className="rounded-3xl border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 space-y-6">
              <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold tracking-tight text-stone-900 dark:text-slate-100">Drop-Off Guidelines</h3>
                  <p className="text-[11px] text-stone-500 dark:text-slate-400 font-medium">How to deliver your pledged cat food safely</p>
                </div>
                <Badge className="px-3 py-1 text-[11px] font-semibold rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 shadow-none">
                  On Campus
                </Badge>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl border border-stone-200 dark:border-slate-800 bg-stone-50 dark:bg-slate-800/50 flex items-start gap-3.5">
                  <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-stone-900 dark:text-slate-100">Primary Drop Point: Station 01</p>
                    <p className="text-xs text-stone-600 dark:text-slate-300 font-medium leading-relaxed">
                      CvSU Imus Campus Gate 2 (Beside Caretaker Shelter)
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-stone-200 dark:border-slate-800 bg-stone-50 dark:bg-slate-800/50 flex items-start gap-3.5">
                  <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <Package className="w-4 h-4 shrink-0 mt-0.5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-stone-900 dark:text-slate-100">Accepted Items Only</p>
                    <p className="text-xs text-stone-600 dark:text-slate-300 font-medium leading-relaxed">
                      Unopened Dry Cat Kibble or Clean Drinking Water Refills.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/15 flex items-start gap-3.5 text-stone-900 dark:text-slate-100">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <p className="text-xs font-semibold leading-relaxed">
                    Once dropped off, student volunteers will verify your food pledge and log the weight into our public restock heatmap calendar!
                  </p>
                </div>
              </div>
            </Card>
          </div>

        </div>
      )}
    </div>
  );
}