import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export async function exportToPdf(elementIds: string[], filename: string = "players-list.pdf", orientation: "portrait" | "landscape" = "landscape") {
  const doc = new jsPDF({
    orientation: orientation,
    unit: "px",
    format: "a4",
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  for (let i = 0; i < elementIds.length; i++) {
    const element = document.getElementById(elementIds[i]);
    if (!element) continue;

    if (i > 0) {
      doc.addPage();
    }

    const canvas = await html2canvas(element, {
      scale: 3,
      useCORS: true,
      logging: false,
      backgroundColor: null, // Allow the element's own background/gradients
    });

    const imgData = canvas.toDataURL("image/png", 1.0);

    // Maintain aspect ratio while filling the page
    const canvasAspect = canvas.width / canvas.height;
    const pageAspect = width / height;

    let finalWidth, finalHeight;

    if (canvasAspect > pageAspect) {
      // Image is wider than page ratio
      finalWidth = width - 40; // Add some margin
      finalHeight = finalWidth / canvasAspect;
    } else {
      // Image is taller than page ratio
      finalHeight = height - 40;
      finalWidth = finalHeight * canvasAspect;
    }

    const xOffset = (width - finalWidth) / 2;
    const yOffset = (height - finalHeight) / 2;

    doc.addImage(imgData, "PNG", xOffset, yOffset, finalWidth, finalHeight, undefined, 'FAST');
  }

  doc.save(filename);
}

export function exportPointsTable(standings: any, pools: any, teams: any[]) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const yellow = [255, 230, 0]; // Primary Yellow
  const black = [20, 20, 20];

  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(black[0], black[1], black[2]);
  doc.text("TOURNAMENT STANDINGS", 105, 20, { align: "center" });

  let yPos = 35;

  ['A', 'B'].forEach((poolName) => {
    // Pool Header
    doc.setFillColor(yellow[0], yellow[1], yellow[2]);
    doc.rect(15, yPos, 180, 10, 'F');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text(`POOL ${poolName}`, 105, yPos + 7, { align: "center" });
    yPos += 10;

    // Table Header
    doc.setFillColor(30, 30, 30);
    doc.rect(15, yPos, 180, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text("Team", 20, yPos + 5.5);
    doc.text("P", 110, yPos + 5.5, { align: "center" });
    doc.text("W", 125, yPos + 5.5, { align: "center" });
    doc.text("L", 140, yPos + 5.5, { align: "center" });
    doc.text("D", 155, yPos + 5.5, { align: "center" });
    doc.text("PTS", 170, yPos + 5.5, { align: "center" });
    doc.text("NRR", 185, yPos + 5.5, { align: "center" });
    yPos += 8;

    // Table Rows
    const poolTeamIds = poolName === 'A' ? pools?.poolA : pools?.poolB;
    (poolTeamIds || []).forEach((teamId: string, index: number) => {
      const team = teams.find(t => t.id === teamId);
      const s = standings[teamId] || { played: 0, won: 0, lost: 0, drawn: 0, points: 0, nrr: 0 };
      
      if (index % 2 === 0) {
        doc.setFillColor(245, 245, 245);
        doc.rect(15, yPos, 180, 8, 'F');
      }
      
      doc.setTextColor(0, 0, 0);
      doc.text(team?.name || "Unknown", 20, yPos + 5.5);
      doc.text(s.played.toString(), 110, yPos + 5.5, { align: "center" });
      doc.text(s.won.toString(), 125, yPos + 5.5, { align: "center" });
      doc.text(s.lost.toString(), 140, yPos + 5.5, { align: "center" });
      doc.text(s.drawn.toString(), 155, yPos + 5.5, { align: "center" });
      
      doc.setFont("helvetica", "bold");
      doc.setTextColor(black[0], black[1], black[2]);
      doc.text(s.points.toString(), 170, yPos + 5.5, { align: "center" });
      
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80);
      doc.text(s.nrr.toFixed(3), 185, yPos + 5.5, { align: "center" });
      
      yPos += 8;
    });

    yPos += 15; // Space between pools
  });

  doc.save("standings.pdf");
}

export function exportMatchSchedule(fixtures: any[], teams: any[]) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const yellow = [255, 230, 0];
  const black = [20, 20, 20];

  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(black[0], black[1], black[2]);
  doc.text("MATCH SCHEDULE", 105, 20, { align: "center" });

  let yPos = 35;

  const grouped = fixtures.reduce((acc, f) => {
    if (!acc[f.pool]) acc[f.pool] = [];
    acc[f.pool].push(f);
    return acc;
  }, {} as Record<string, any[]>);

  Object.keys(grouped).sort().forEach((poolName) => {
    // Pool Header
    doc.setFillColor(yellow[0], yellow[1], yellow[2]);
    doc.rect(15, yPos, 180, 10, 'F');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text(`POOL ${poolName} FIXTURES`, 105, yPos + 7, { align: "center" });
    yPos += 12;

    // Table Header
    doc.setFillColor(30, 30, 30);
    doc.rect(15, yPos, 180, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text("Match", 18, yPos + 5.5);
    doc.text("Teams", 40, yPos + 5.5);
    doc.text("Time", 120, yPos + 5.5);
    doc.text("Venue", 155, yPos + 5.5);
    yPos += 8;

    grouped[poolName].forEach((f, idx) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }

      if (idx % 2 === 0) {
        doc.setFillColor(245, 245, 245);
        doc.rect(15, yPos, 180, 10, 'F');
      }

      const home = teams.find(t => t.id === f.homeTeamId)?.name || "TBD";
      const away = teams.find(t => t.id === f.awayTeamId)?.name || "TBD";

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(8);
      doc.text(`#${idx + 1}`, 18, yPos + 6);
      doc.setFont("helvetica", "bold");
      doc.text(`${home} vs ${away}`, 40, yPos + 6);
      doc.setFont("helvetica", "normal");
      doc.text(f.time || "TBD", 120, yPos + 6);
      doc.text(f.venue || "TBD", 155, yPos + 6);

      yPos += 10;
    });

    yPos += 15;
  });

  doc.save("match-schedule.pdf");
}
