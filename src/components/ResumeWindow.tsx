import { useCallback, useState } from "react";
import { useSettings } from "../context/useSettings";
import { sounds } from "../lib/sounds";

function ResumeWindow() {
  const { t } = useSettings();
  const r = t.resume;
  const [isGenerating, setIsGenerating] = useState(false);

  // Builds the PDF from text (not a screenshot), so recruiters' screening tools can read and search it
  const handleDownloadPDF = useCallback(async () => {
    if (isGenerating) return;
    setIsGenerating(true);

    try {
      // jsPDF is only fetched when the user actually asks for the PDF
      const { default: jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      const margin = 16;
      const width = pdf.internal.pageSize.getWidth() - margin * 2;
      const bottom = pdf.internal.pageSize.getHeight() - margin;
      let y = margin;

      const ensureRoom = (height: number) => {
        if (y + height > bottom) {
          pdf.addPage();
          y = margin;
        }
      };

      const write = (text: string, opts: { size?: number; bold?: boolean; indent?: number; gap?: number } = {}) => {
        const { size = 10, bold = false, indent = 0, gap = 0 } = opts;
        pdf.setFont("helvetica", bold ? "bold" : "normal");
        pdf.setFontSize(size);
        const lineHeight = size * 0.45;
        const lines: string[] = pdf.splitTextToSize(text, width - indent);
        lines.forEach((line) => {
          ensureRoom(lineHeight);
          pdf.text(line, margin + indent, y);
          y += lineHeight;
        });
        y += gap;
      };

      const bullet = (text: string) => {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);
        ensureRoom(4.5);
        pdf.text("•", margin + 2, y);
        write(text, { indent: 6 });
      };

      const section = (title: string) => {
        y += 3;
        ensureRoom(10);
        write(title.toUpperCase(), { size: 11, bold: true });
        pdf.setDrawColor(200);
        pdf.line(margin, y - 2.5, margin + width, y - 2.5);
        y += 1.5;
      };

      write("Lívia Neves", { size: 18, bold: true, gap: 1.5 });
      write(r.headline, { size: 11, gap: 1 });
      write("livianeves.dev@gmail.com  |  linkedin.com/in/livia-a-neves  |  github.com/liv-inn  |  liv-xp-portfolio.vercel.app", { size: 9 });

      section(r.sections.summary);
      write(r.summary);

      section(r.sections.experience);
      r.experience.forEach((job) => {
        write(`${job.role} — ${job.company} (${job.period})`, { bold: true, gap: 0.5 });
        job.bullets.forEach(bullet);
        y += 2;
      });

      section(r.sections.projects);
      r.projects.forEach((project) => {
        write(`${project.name} (${project.stack})`, { bold: true, gap: 0.5 });
        project.bullets.forEach(bullet);
        y += 2;
      });

      section(r.sections.education);
      write(r.education.degree, { bold: true });
      write(`${r.education.school} — ${r.education.period}`);
      write(r.education.note);

      section(r.sections.skills);
      r.skills.forEach(([label, value]) => write(`${label}: ${value}`, { gap: 0.5 }));

      pdf.setProperties({ title: `Lívia Neves — ${r.headline}`, author: "Lívia Neves" });
      pdf.save(r.fileName);
    } catch (err) {
      console.error("Error generating PDF:", err);
      sounds.error();
      alert(r.pdfError);
    } finally {
      setIsGenerating(false);
    }
  }, [isGenerating, r]);

  return (
    <div className="bg-white font-mono text-xs h-full flex flex-col">
      <div className="bg-[#ECE9D8] border-b border-gray-300 px-1 py-0.5 flex items-center text-xs select-none shrink-0 font-xp">
        <button
          className="px-2 py-0.5 hover:bg-[#316AC5] hover:text-white cursor-pointer disabled:cursor-wait disabled:text-gray-500"
          onClick={handleDownloadPDF}
          disabled={isGenerating}
        >
          {isGenerating ? r.menu.generating : r.menu.download}
        </button>
        <span className="px-2 py-0.5 text-gray-500 cursor-default">{r.menu.edit}</span>
        <span className="px-2 py-0.5 text-gray-500 cursor-default">{r.menu.view}</span>
      </div>
      <div className="p-4 overflow-y-auto flex-1 min-h-0" data-resume-content>
        <h2 className="text-base font-bold">Lívia Neves</h2>
        <p>
          {r.headline}
          <br />
          Email: livianeves.dev@gmail.com
          <br />
          LinkedIn: linkedin.com/in/livia-a-neves | GitHub: github.com/liv-inn
          <br />
          Portfolio: liv-xp-portfolio.vercel.app
        </p>

        <hr className="my-2 border-gray-300" />

        <h3 className="font-bold mt-2">{r.sections.summary}</h3>
        <p className="mt-1">{r.summary}</p>

        <h3 className="font-bold mt-2">{r.sections.experience}</h3>
        <div className="mt-1 space-y-2">
          {r.experience.map((job) => (
            <div key={job.company}>
              <p>
                <strong>
                  {job.role} — {job.company}
                </strong>{" "}
                ({job.period})
              </p>
              <ul className="list-disc ml-5 mt-1">
                {job.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <h3 className="font-bold mt-2">{r.sections.projects}</h3>
        <div className="mt-1 space-y-2">
          {r.projects.map((project) => (
            <div key={project.name}>
              <p>
                <strong>{project.name}</strong> ({project.stack})
              </p>
              <ul className="list-disc ml-5 mt-1">
                {project.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <h3 className="font-bold mt-2">{r.sections.education}</h3>
        <p className="mt-1">
          <strong>{r.education.degree}</strong>
          <br />
          {r.education.school}
          <br />
          {r.education.period}
          <br />
          {r.education.note}
        </p>

        <h3 className="font-bold mt-2">{r.sections.skills}</h3>
        <div className="mt-1">
          {r.skills.map(([label, value]) => (
            <p key={label}>
              <strong>{label}:</strong> {value}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ResumeWindow;
