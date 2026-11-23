"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, HeartHandshake, Info, Package, QrCode, X } from "lucide-react";

const tiers = [
  { quantity: "1 kg", title: "A bowl refill", detail: "A helpful top-up for the station." },
  { quantity: "3 kg", title: "A few good days", detail: "Extra food for regular campus visitors." },
  { quantity: "5 kg", title: "Community stock-up", detail: "A larger contribution for the shared supply." },
];

const supplies = [
  { name: "Cat food", current: 78, target: "39 / 50 kg", color: "bg-[#756BAA]" },
  { name: "Dog food", current: 56, target: "14 / 25 kg", color: "bg-[#608460]" },
];

export default function DonateExperience() {
  const [foodType, setFoodType] = useState("Cat food");
  const [quantity, setQuantity] = useState("1 kg");
  const [donorName, setDonorName] = useState("");
  const [contact, setContact] = useState("");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submitPledge = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <section className="grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-end">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#756BAA]">Give with care</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-black leading-[1.05] tracking-[-0.04em] text-[#243024] dark:text-white sm:text-5xl">
            Small contributions make a real difference.
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-stone-600 dark:text-stone-300">
            Pledge food for our campus station or explore the demo payment option. Every contribution is shown transparently.
          </p>
        </div>
        <div className="rounded-2xl border border-[#756BAA]/15 bg-[#C0AAEA]/10 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#756BAA] dark:text-emerald-300" />
            <p className="text-xs leading-5 text-[#4F5E4F] dark:text-emerald-100/70">
              This prototype records a local pledge only. No payment is processed and the sample QR is not a payment code.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[26px] border border-[#756BAA]/15 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03] sm:p-7">
          {submitted ? (
            <div className="py-10 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <h2 className="mt-5 text-2xl font-black text-[#243024] dark:text-white">Thank you for showing up.</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-stone-600 dark:text-stone-300">
                Your {quantity} {foodType.toLowerCase()} pledge has been recorded in this demo. Our volunteers appreciate your support.
              </p>
              <button type="button" onClick={() => setSubmitted(false)} className="mt-6 rounded-full bg-[#608460] px-5 py-3 text-sm font-bold text-white hover:bg-[#527252]">
                Make another pledge
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-[#756BAA]/15 pb-5 dark:border-white/10">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C0AAEA]/20 text-[#756BAA] dark:bg-amber-400/10 dark:text-amber-300">
                  <Package className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-[#243024] dark:text-white">Pledge a food donation</h2>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">Choose a supply and an amount that works for you.</p>
                </div>
              </div>

              <form onSubmit={submitPledge} className="mt-5 space-y-5">
                <fieldset>
                  <legend className="mb-2 text-xs font-bold text-stone-700 dark:text-stone-200">Food supply</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {["Cat food", "Dog food"].map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={foodType === item}
                        onClick={() => setFoodType(item)}
                        className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                          foodType === item
                            ? "border-[#756BAA] bg-[#C0AAEA]/20 text-[#243024] dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200"
                            : "border-[#756BAA]/15 bg-[#FFFFEA] text-stone-600 hover:bg-[#C0AAEA]/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-300"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="mb-2 text-xs font-bold text-stone-700 dark:text-stone-200">Suggested pledge</legend>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {tiers.map((tier) => (
                      <button
                        key={tier.quantity}
                        type="button"
                        onClick={() => setQuantity(tier.quantity)}
                        aria-pressed={quantity === tier.quantity}
                        className={`rounded-xl border p-3 text-left transition ${
                          quantity === tier.quantity
                            ? "border-[#756BAA] bg-[#C0AAEA]/15 dark:border-amber-700 dark:bg-amber-950/30"
                            : "border-[#756BAA]/15 bg-[#FFFFEA] dark:border-white/10 dark:bg-white/[0.03]"
                        }`}
                      >
                        <span className="block text-lg font-black text-[#756BAA]">{tier.quantity}</span>
                        <span className="mt-1 block text-[11px] font-bold text-[#243024] dark:text-white">{tier.title}</span>
                        <span className="mt-1 block text-[10px] leading-4 text-stone-500 dark:text-stone-400">{tier.detail}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-xs font-bold text-stone-700 dark:text-stone-200">
                    Name <span className="font-normal text-stone-400">(optional)</span>
                    <input
                      value={donorName}
                      onChange={(event) => setDonorName(event.target.value)}
                      className="mt-2 w-full rounded-xl border border-[#756BAA]/15 bg-[#FFFFEA] px-3.5 py-3 text-sm font-medium outline-none transition focus:border-[#756BAA] dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      placeholder="Your name"
                    />
                  </label>
                  <label className="text-xs font-bold text-stone-700 dark:text-stone-200">
                    Contact <span className="font-normal text-stone-400">(optional)</span>
                    <input
                      value={contact}
                      onChange={(event) => setContact(event.target.value)}
                      className="mt-2 w-full rounded-xl border border-[#756BAA]/15 bg-[#FFFFEA] px-3.5 py-3 text-sm font-medium outline-none transition focus:border-[#756BAA] dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      placeholder="Email or phone"
                    />
                  </label>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button type="submit" className="flex-1 rounded-full bg-[#756BAA] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#6058a0]">
                    Submit in-kind pledge
                  </button>
                  <button type="button" onClick={() => setPaymentOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#756BAA]/20 bg-white px-5 py-3.5 text-sm font-bold text-[#243024] transition hover:bg-[#C0AAEA]/10 dark:border-white/15 dark:bg-white/5 dark:text-[#C0AAEA] dark:hover:bg-white/10">
                    <QrCode className="h-4 w-4" /> Payment / QR
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        <aside className="space-y-4">
          <section className="rounded-[26px] border border-[#756BAA]/15 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03] sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-[#756BAA]">Supply tracker</p>
                <h2 className="mt-2 text-xl font-black text-[#243024] dark:text-white">Community food goals</h2>
              </div>
              <HeartHandshake className="h-5 w-5 text-[#756BAA] dark:text-emerald-300" />
            </div>
            <div className="mt-6 space-y-5">
              {supplies.map((supply) => (
                <div key={supply.name}>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-bold text-stone-700 dark:text-stone-200">{supply.name}</span>
                    <span className="text-stone-500 dark:text-stone-400">{supply.target}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#C0AAEA]/20 dark:bg-white/10">
                    <div className={`h-full rounded-full ${supply.color}`} style={{ width: `${supply.current}%` }} />
                  </div>
                  <p className="mt-1 text-right text-[10px] font-semibold text-stone-400">{supply.current}% of monthly goal</p>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-[26px] bg-[#756BAA] p-6 text-white">
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-white/65">Your impact</p>
            <p className="mt-3 text-3xl font-black">1 kg <span className="text-base font-semibold">can help</span></p>
            <p className="mt-2 text-sm leading-6 text-white/75">
              Contributions are logged for volunteer verification and help keep the station's supply visible.
            </p>
            <p className="mt-4 text-[10px] font-semibold text-white/60">Illustrative impact · actual meals depend on portion size.</p>
          </section>
        </aside>
      </section>

      {paymentOpen && (
        <div
          role="presentation"
          onClick={() => setPaymentOpen(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#243024]/75 p-4 backdrop-blur-sm"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-title"
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-md rounded-[26px] border border-white/70 bg-[#FFFFEA] p-6 shadow-2xl dark:border-white/10 dark:bg-[#1a1a2e] sm:p-8"
          >
            <button type="button" aria-label="Close payment information" onClick={() => setPaymentOpen(false)} className="absolute right-4 top-4 rounded-full p-2 text-stone-500 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-white/10">
              <X className="h-4 w-4" />
            </button>
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C0AAEA]/20 text-[#756BAA] dark:bg-amber-400/10 dark:text-amber-300">
              <QrCode className="h-6 w-6" />
            </span>
            <h2 id="payment-title" className="mt-4 text-center text-xl font-black text-[#243024] dark:text-white">Payment options</h2>
            <p className="mt-2 text-center text-xs leading-5 text-stone-500 dark:text-stone-400">
              Payment is not connected in this demo. Please use the in-kind pledge form or contact the campus volunteers.
            </p>
            <div aria-label="Decorative sample QR pattern, not scannable" className="mx-auto mt-5 grid h-36 w-36 grid-cols-9 gap-1 rounded-xl border border-[#756BAA]/15 bg-white p-3 dark:border-white/10">
              {Array.from({ length: 81 }, (_, index) => {
                const row = Math.floor(index / 9);
                const column = index % 9;
                const finder = (row < 3 && column < 3) || (row < 3 && column > 5) || (row > 5 && column < 3);
                const dark = finder || ((row * 7 + column * 11 + row * column) % 4 === 0);
                return <span key={index} className={dark ? "rounded-[2px] bg-[#243024]" : "rounded-[2px] bg-transparent"} />;
              })}
            </div>
            <p className="mt-4 rounded-xl bg-[#C0AAEA]/20 px-3 py-2 text-center text-[10px] font-semibold text-[#243024] dark:bg-amber-400/10 dark:text-amber-200">
              Sample graphic only — no payment account or QR destination is configured.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
