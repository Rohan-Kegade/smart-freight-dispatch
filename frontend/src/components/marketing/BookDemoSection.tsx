import { useState } from "react"
import type { FormEvent } from "react"
import { Reveal } from "@/components/marketing/Reveal"
import { SectionHeading } from "@/components/marketing/SectionHeading"

const inputClass =
  "w-full rounded-[9px] border border-[#d5dae1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#14171c] outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"

interface BookDemoSectionProps {
  onSubmit: (message: string) => void
}

export function BookDemoSection({ onSubmit }: BookDemoSectionProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [company, setCompany] = useState("")
  const [fleetSize, setFleetSize] = useState("")

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit("📅 Thanks! Our team will reach out to schedule your demo.")
    setName("")
    setEmail("")
    setCompany("")
    setFleetSize("")
  }

  return (
    <section id="demo" className="border-t border-[#f0f2f5] bg-[#f7f9fc] py-14 sm:py-[84px]">
      <div className="mx-auto max-w-[560px] px-5 sm:px-8">
        <SectionHeading
          kicker="Book a Demo"
          title="See Fleetline on your own fleet data"
          lead="Tell us a bit about your operation and we'll set up a walkthrough tailored to your dispatch workflow."
        />
        <Reveal>
          <form
            onSubmit={submit}
            className="flex flex-col gap-4 rounded-2xl border border-[#e8ebef] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,.04)] sm:p-7"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#475467]">Full name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="Jordan Reyes"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#475467]">Work email</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  placeholder="jordan@yourfleet.com"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#475467]">Company</label>
                <input
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className={inputClass}
                  placeholder="Your fleet company"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#475467]">Fleet size</label>
                <select value={fleetSize} onChange={(e) => setFleetSize(e.target.value)} className={inputClass}>
                  <option value="">Select…</option>
                  <option value="1-15">1–15 vehicles</option>
                  <option value="16-60">16–60 vehicles</option>
                  <option value="61-200">61–200 vehicles</option>
                  <option value="200+">200+ vehicles</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="mt-1 rounded-[10px] border-none bg-[#2563eb] py-3 text-sm font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
            >
              Request a demo
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
