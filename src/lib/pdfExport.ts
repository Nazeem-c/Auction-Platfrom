import jsPDF from "jspdf";
import { useAuctionStore } from "@/store/auctionStore";
import html2canvas from "html2canvas";
import { getLocalImage } from "./imageStorage";

/**
 * Adds an image with "object-fit: cover" behavior using jsPDF native clip().
 * No stretching — the image is scaled to cover the container and clipped.
 */
function addCoverImage(
  doc: any,
  imgData: string,
  x: number,
  y: number,
  containerW: number,
  containerH: number
) {
  const props = doc.getImageProperties(imgData);
  const imgW = props.width;
  const imgH = props.height;

  const containerRatio = containerW / containerH;
  const imgRatio = imgW / imgH;

  let renderW: number, renderH: number, offsetX: number, offsetY: number;

  if (imgRatio > containerRatio) {
    // Wider than container → fit height, clip width
    renderH = containerH;
    renderW = containerH * imgRatio;
    offsetX = x - (renderW - containerW) / 2;
    offsetY = y;
  } else {
    // Taller than container → fit width, clip height
    renderW = containerW;
    renderH = containerW / imgRatio;
    offsetX = x;
    offsetY = y - (renderH - containerH) / 2;
  }

  doc.saveGraphicsState();
  // Clip to container rect (no border: "n" = no stroke)
  doc.rect(x, y, containerW, containerH, "n");
  doc.clip();
  doc.addImage(imgData, "JPEG", offsetX, offsetY, renderW, renderH);
  doc.restoreGraphicsState();
}

/**
 * Programmatic Player Card PDF export using jsPDF drawing primitives.
 * Uses addCoverImage for the player photo — no stretching, properly clipped.
 */
export async function exportPlayerCardPdf(player: any, allPlayers?: any[]) {
  const players = allPlayers ? allPlayers : [player];
  const w = 297; // A4 landscape mm
  const h = 210;

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  const gold: [number, number, number] = [234, 179, 8];
  const dark: [number, number, number] = [5, 5, 5];
  const white: [number, number, number] = [255, 255, 255];
  const slate: [number, number, number] = [148, 163, 184];

  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (i > 0) doc.addPage('a4', 'landscape');

    // 1. Background
    doc.setFillColor(dark[0], dark[1], dark[2]);
    doc.rect(0, 0, w, h, 'F');

    // 2. Subtle dot grid
    doc.setFillColor(gold[0], gold[1], gold[2]);
    for (let gx = 10; gx < w; gx += 20) {
      for (let gy = 10; gy < h; gy += 20) {
        doc.circle(gx, gy, 0.15, 'F');
      }
    }

    // 3. LEFT HALF: Player Photo (clipped, cover)
    const imgPadding = 14;
    const imgX = imgPadding;
    const imgY = imgPadding;
    const imgW = w / 2 - imgPadding * 2; // ~134.5 mm
    const imgH = h - imgPadding * 2;     // ~182 mm

    try {
      const photoSrc = p.image;
      const photoData = await getImageData(photoSrc);
      if (photoData) {
        addCoverImage(doc, photoData, imgX, imgY, imgW, imgH);
      } else {
        doc.setFillColor(20, 20, 20);
        doc.rect(imgX, imgY, imgW, imgH, 'F');
      }
    } catch (err) {
      console.error("Failed to add image to PDF", err);
      doc.setFillColor(20, 20, 20);
      doc.rect(imgX, imgY, imgW, imgH, 'F');
    }

    // Photo frame
    doc.setDrawColor(50, 50, 50);
    doc.setLineWidth(0.3);
    doc.rect(imgX, imgY, imgW, imgH, 'D');

    // ID Badge (Overlay on photo)
    doc.setFillColor(gold[0], gold[1], gold[2]);
    doc.roundedRect(imgX + 6, imgY + 6, 28, 8, 2, 2, 'F');
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(String(p.playerId || 'MSL-00'), imgX + 20, imgY + 11.5, { align: 'center' });

    // 4. RIGHT HALF: Info
    const infoX = w / 2 + 14;
    const infoW = w / 2 - 28;
    let currentY = 35;

    // Role Label
    doc.setDrawColor(gold[0], gold[1], gold[2]);
    doc.setLineWidth(0.8);
    doc.line(infoX, currentY - 1, infoX + 12, currentY - 1);
    doc.setTextColor(gold[0], gold[1], gold[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(String(p.role || 'PLAYER').toUpperCase(), infoX + 16, currentY);

    // Name
    currentY += 15;
    const nameParts = (p.name || "UNNAMED PLAYER").split(' ');
    doc.setTextColor(white[0], white[1], white[2]);
    doc.setFontSize(38);
    doc.text(nameParts[0].toUpperCase(), infoX, currentY);

    currentY += 14;
    doc.setTextColor(gold[0], gold[1], gold[2]);
    doc.setFontSize(32);
    doc.text(nameParts.slice(1).join(' ').toUpperCase() || "NAME", infoX, currentY);

    // Category Badge
    currentY += 12;
    doc.setFillColor(255, 255, 255, 0.05);
    doc.roundedRect(infoX, currentY - 4, 30, 6, 1, 1, 'F');
    doc.setTextColor(gold[0], gold[1], gold[2]);
    doc.setFontSize(7);
    doc.text(String(p.category || 'REGULAR').toUpperCase(), infoX + 15, currentY, { align: 'center' });

    // Info Items Grid
    currentY += 18;
    const items = [
      { label: 'LOCATION', value: p.location || 'N/A' },
      { label: 'EXPERIENCE', value: (!p.previousTeam || p.previousTeam === 'None') ? 'NEW ENTRY' : p.previousTeam },
      { label: 'CONTACT', value: p.phone || 'N/A' },
      { label: 'STATUS', value: (p.status || 'UNSOLD').toUpperCase() }
    ];

    for (let j = 0; j < items.length; j++) {
      const item = items[j];
      const col = j % 2 === 0 ? infoX : infoX + (infoW / 2) + 4;
      const row = currentY + Math.floor(j / 2) * 22;

      // Card Background
      doc.setFillColor(20, 20, 20);
      doc.roundedRect(col, row - 6, (infoW / 2) - 2, 18, 2, 2, 'F');

      // Label
      doc.setTextColor(gold[0], gold[1], gold[2]);
      doc.setFontSize(6);
      doc.text(item.label, col + 4, row + 1);

      // Value
      doc.setTextColor(white[0], white[1], white[2]);
      doc.setFontSize(9);
      doc.text(String(item.value).toUpperCase(), col + 4, row + 8, { maxWidth: (infoW / 2) - 10 });
    }

    // Sold Price (if sold)
    if (p.soldPrice) {
      currentY += 50;
      doc.setFillColor(gold[0], gold[1], gold[2], 0.1);
      doc.roundedRect(infoX, currentY - 10, infoW, 20, 3, 3, 'F');

      doc.setTextColor(gold[0], gold[1], gold[2]);
      doc.setFontSize(8);
      doc.text("FINAL AUCTION BID", infoX + 6, currentY - 2);

      doc.setTextColor(white[0], white[1], white[2]);
      doc.setFontSize(18);
      doc.text(`\u20B9${p.soldPrice}L`, infoX + 6, currentY + 6);
    }

    // Footer
    const footerY = h - 20;
    doc.setDrawColor(40, 40, 40);
    doc.setLineWidth(0.2);
    doc.line(infoX, footerY, infoX + infoW, footerY);

    doc.setTextColor(slate[0], slate[1], slate[2]);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('OFFICIAL PLAYER PROFILE CERTIFICATION', infoX, footerY + 6);
    doc.setFontSize(7);
    doc.text(`${(useAuctionStore.getState().settings.tournamentName || "MAHI SUPER LEAGUE").toUpperCase()} \u00A9 ${new Date().getFullYear()}`, infoX, footerY + 11);

    // Watermark
    doc.setTextColor(20, 20, 20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(80);
    doc.text('MSL', w - 15, h - 15, { align: 'right' });
  }

  const name = player?.name?.replace(/\s+/g, '_').toUpperCase() || 'PLAYER';
  const fileName = allPlayers
    ? `MSL_All_Player_Profiles_${new Date().toISOString().slice(0, 10)}.pdf`
    : `MSL_Player_Profile_${name}.pdf`;

  doc.save(fileName);
}

/**
 * Generic PDF exporter (kept for non-player usage like squad posters).
 */
export async function exportToPdf(
  elementIds: string[],
  filename: string = "export.pdf",
  options: {
    orientation?: "portrait" | "landscape";
    format?: "a4" | "auto" | [number, number];
    unit?: "mm" | "px";
  } = {}
) {
  const { orientation = "landscape" } = options;
  let doc: any = null;

  for (let i = 0; i < elementIds.length; i++) {
    const element = document.getElementById(elementIds[i]);
    if (!element) continue;
    if (i === 0) await new Promise(resolve => setTimeout(resolve, 1000));

    const canvas = await html2canvas(element, {
      scale: 1,
      useCORS: true,
      logging: false,
      backgroundColor: '#050505',
      width: 1920,
      height: 1080,
      onclone: (clonedDoc: Document) => {
        const el = clonedDoc.getElementById(elementIds[i]);
        if (el) {
          el.style.position = 'static';
          el.style.display = 'block';
          el.style.visibility = 'visible';
          el.style.opacity = '1';
        }
      }
    });

    const imgData = canvas.toDataURL("image/jpeg", 0.85);
    const W = canvas.width;
    const H = canvas.height;

    if (i === 0) {
      doc = new jsPDF({
        orientation: W > H ? 'landscape' : 'portrait',
        unit: 'px',
        format: [W, H],
        hotfixes: ['px_scaling'],
      });
    } else {
      doc.addPage([W, H], W > H ? 'landscape' : 'portrait');
    }
    doc.addImage(imgData, "JPEG", 0, 0, W, H, undefined, 'FAST');
  }

  if (doc) doc.save(filename);
}


/**
 * Helper to get Base64 data from URL for jsPDF
 */
async function getImageData(url: string): Promise<string> {
  if (!url) return "";

  // Support local IndexedDB images
  const src = url.startsWith('local-img://') ? await getLocalImage(url) : url;
  if (!src) return "";

  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith('data:')) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      } else {
        resolve("");
      }
    };
    img.onerror = () => {
      console.warn("Failed to load image for PDF:", src.substring(0, 50) + "...");
      resolve("");
    };
    img.src = src;
  });
}

/**
 * High-Fidelity Programmatic Squad Poster (Zero-clipping, Perfect alignment)
 * This is the ultimate alternative to screenshot-based export.
 */
export async function exportSquadPoster(team: any, players: any[]) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const mslYellow = [234, 179, 8]; // yellow-600/500
  const slate900 = [15, 23, 42];
  const slate400 = [148, 163, 184];
  const zinc100 = [244, 244, 245];

  const width = 297;
  const height = 210;

  // 1. Background (White)
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, width, height, 'F');

  // Subtle Tech Grid (Dots)
  doc.setFillColor(mslYellow[0], mslYellow[1], mslYellow[2]);
  for (let x = 10; x < width; x += 20) {
    for (let y = 10; y < height; y += 20) {
      doc.circle(x, y, 0.1, 'F');
    }
  }

  // 2. Header Section
  const teamLogoData = await getImageData(team.logo);
  if (teamLogoData) {
    doc.addImage(teamLogoData, "PNG", 20, 15, 22, 22);
  } else {
    doc.setDrawColor(200, 200, 200);
    doc.rect(20, 15, 22, 22, 'D');
  }

  doc.setTextColor(slate900[0], slate900[1], slate900[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(32);
  doc.text("SQUAD ", 50, 28);
  doc.setTextColor(mslYellow[0], mslYellow[1], mslYellow[2]);
  doc.text("LIST", 94, 28);

  doc.setTextColor(slate400[0], slate400[1], slate400[2]);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`${team.name.toUpperCase()}  |  ${(useAuctionStore.getState().settings.tournamentName || "MSL 2026").toUpperCase()}`, 50, 35);

  // Official Badge
  doc.setFillColor(mslYellow[0], mslYellow[1], mslYellow[2]);
  doc.rect(width - 60, 15, 40, 6, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.text("OFFICIAL SQUAD ENTRY", width - 40, 19, { align: "center" });

  // 3. Icon Player (Prominent)
  const iconP = players.find(p => p.name === team.iconPlayerName);
  const gridStartX = 20; // Align with the Icon player's X
  const gridStartY = 55;
  const iconW = 40;
  const iconH = 65;
  const iconGap = 10;

  const iconX = gridStartX;
  const iconY = gridStartY;

  if (team.iconPlayerName || team.iconPlayerPhoto) {
    // Card BG
    doc.setFillColor(zinc100[0], zinc100[1], zinc100[2]);
    doc.roundedRect(iconX, iconY, iconW, iconH, 5, 5, 'F');
    doc.setDrawColor(mslYellow[0], mslYellow[1], mslYellow[2]);
    doc.setLineWidth(0.5);
    doc.roundedRect(iconX, iconY, iconW, iconH, 5, 5, 'D');

    // Photo
    const iconPhotoData = await getImageData(team.iconPlayerPhoto);
    if (iconPhotoData) {
      // Create a masked or simple box
      doc.addImage(iconPhotoData, "JPEG", iconX + 2, iconY + 2, iconW - 4, iconH - 22, undefined, 'FAST');
    }

    // Badge
    doc.setFillColor(mslYellow[0], mslYellow[1], mslYellow[2]);
    doc.rect(iconX + 10, iconY + (iconH - 25), 20, 4, 'F');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(6);
    doc.text("ICON", iconX + 20, iconY + (iconH - 22), { align: "center" });

    // Name
    doc.setTextColor(slate900[0], slate900[1], slate900[2]);
    doc.setFontSize(10);
    doc.text(team.iconPlayerName?.toUpperCase() || "TBD", iconX + 20, iconY + (iconH - 12), { align: "center" });

    // Details (Size/Ph)
    if (iconP) {
      doc.setFillColor(0, 0, 0);
      doc.roundedRect(iconX + 10, iconY + (iconH - 8), 20, 4, 1, 1, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(6);
      doc.text(`SIZE: ${iconP.jerseySize || "NA"}`, iconX + 20, iconY + (iconH - 5), { align: "center" });

      if (iconP.phone) {
        doc.setTextColor(slate400[0], slate400[1], slate400[2]);
        doc.setFontSize(5);
        doc.text(`PH: ${iconP.phone}`, iconX + 20, iconY + (iconH - 1), { align: "center" });
      }
    }
  }

  // 4. Regular Players Grid (Left Aligned)
  const pW = 32;
  const pH = 55;
  const gapX = 8;
  const gapY = 12;

  const regularPlayers = players.filter(p => p.name !== team.iconPlayerName);

  // Starting position logic: If icon exists, start regular players after it.
  // Otherwise, start from the left margin.
  let currentGridX = team.iconPlayerName ? gridStartX + iconW + iconGap : gridStartX;
  let currentGridY = gridStartY;

  for (let i = 0; i < regularPlayers.length; i++) {
    const p = regularPlayers[i];

    // Check if we need to wrap to next row
    if (currentGridX + pW > width - 20) {
      currentGridX = gridStartX;
      currentGridY += pH + gapY;
    }

    const px = currentGridX;
    const py = currentGridY;

    // Increment X for next card
    currentGridX += pW + gapX;

    // Card BG
    doc.setFillColor(zinc100[0], zinc100[1], zinc100[2]);
    doc.roundedRect(px, py, pW, pH, 3, 3, 'F');

    // Photo (Placeholder or Image)
    const pPhotoData = await getImageData(p.image);
    if (pPhotoData) {
      doc.addImage(pPhotoData, "JPEG", px + 1, py + 1, pW - 2, pH - 20, undefined, 'FAST');
    }

    // Role Badge
    doc.setFillColor(mslYellow[0], mslYellow[1], mslYellow[2]);
    doc.rect(px + 4, py + (pH - 22), pW - 8, 3, 'F');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(5);
    doc.text(p.role.toUpperCase(), px + pW / 2, py + (pH - 19.8), { align: "center" });

    // Name
    doc.setTextColor(slate900[0], slate900[1], slate900[2]);
    doc.setFontSize(7);
    doc.text(p.name.toUpperCase(), px + pW / 2, py + (pH - 13), { align: "center", maxWidth: pW - 2 });

    // Price
    doc.setTextColor(mslYellow[0], mslYellow[1], mslYellow[2]);
    doc.setFontSize(7);
    doc.text(`₹${p.soldPrice}L`, px + pW / 2, py + (pH - 9), { align: "center" });

    // Size/Ph
    if (p.jerseySize || p.phone) {
      doc.setFillColor(0, 0, 0);
      doc.roundedRect(px + 4, py + (pH - 6), pW - 8, 3, 0.5, 0.5, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(5);
      doc.text(`SZ: ${p.jerseySize || "NA"}`, px + pW / 2, py + (pH - 3.8), { align: "center" });

      if (p.phone) {
        doc.setTextColor(slate400[0], slate400[1], slate400[2]);
        doc.setFontSize(4);
        doc.text(`PH: ${p.phone}`, px + pW / 2, py + (pH - 0.5), { align: "center" });
      }
    }
  }

  // 5. Footer & WhatsApp Button
  const footerY = height - 25;
  doc.setDrawColor(240, 240, 240);
  doc.line(20, footerY, width - 20, footerY);

  // MSL Branding
  doc.setTextColor(slate400[0], slate400[1], slate400[2]);
  doc.setFontSize(8);
  doc.text(`${(useAuctionStore.getState().settings.tournamentName || "MAHI SUPER LEAGUE").toUpperCase()} OFFICIAL CERTIFICATION ${new Date().getFullYear()}`, 20, footerY + 8);
  doc.setFontSize(6);
  doc.text(`REGISTRY AUTHENTICATED: ${new Date().toLocaleDateString('en-GB')}`, 20, footerY + 12);

  doc.save(`${useAuctionStore.getState().settings?.tournamentAbbreviation || "MSL"}_Squad_Poster_${team.name.replace(/\s+/g, '_').toUpperCase()}.pdf`);
}

export function exportPointsTable(standings: any, pools: any, teams: any[]) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const gold = [234, 179, 8];
  const darkBg = [10, 10, 10];
  const cardBg = [20, 20, 20];
  const white = [255, 255, 255];

  const width = 297;
  const height = 210;

  doc.setFillColor(darkBg[0], darkBg[1], darkBg[2]);
  doc.rect(0, 0, width, height, 'F');

  doc.setFillColor(gold[0], gold[1], gold[2]);
  doc.rect(0, 0, width, 12, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(`${(useAuctionStore.getState().settings.tournamentName || "MAHI SUPER LEAGUE").toUpperCase()} - OFFICIAL STANDINGS`, width / 2, 8, { align: "center" });

  doc.setTextColor(white[0], white[1], white[2]);
  doc.setFontSize(32);
  doc.text("POINTS ", width / 2 - 13, 35, { align: "right" });
  doc.setTextColor(gold[0], gold[1], gold[2]);
  doc.text("TABLE", width / 2 - 10, 35, { align: "left" });

  doc.setDrawColor(gold[0], gold[1], gold[2]);
  doc.setLineWidth(1.2);
  doc.line(width / 2 - 20, 42, width / 2 + 20, 42);

  const colWidth = 130;
  const colSpacing = 10;
  const marginX = (width - (colWidth * 2 + colSpacing)) / 2;
  const yStart = 60;

  ['A', 'B'].forEach((poolName, pIdx) => {
    const startX = marginX + (pIdx * (colWidth + colSpacing));
    let currentY = yStart;

    doc.setTextColor(gold[0], gold[1], gold[2]);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(`POOL ${poolName}`, startX, currentY);

    doc.setDrawColor(40, 40, 40);
    doc.setLineWidth(0.5);
    doc.line(startX, currentY + 4, startX + colWidth, currentY + 4);

    currentY += 12;

    doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
    doc.roundedRect(startX, currentY, colWidth, 70, 4, 4, 'F');

    doc.setTextColor(150, 150, 150);
    doc.setFontSize(6);
    doc.setFont("helvetica", "black");

    const hY = currentY + 8;
    const offP = 85;
    const offW = 95;
    const offL = 105;
    const offPTS = 117;
    const offGD = 125;

    doc.text("TEAM", startX + 5, hY);
    doc.text("P", startX + offP, hY, { align: "center" });
    doc.text("W", startX + offW, hY, { align: "center" });
    doc.text("L", startX + offL, hY, { align: "center" });
    doc.text("PTS", startX + offPTS, hY, { align: "center" });
    doc.text("GD", startX + offGD, hY, { align: "center" });

    currentY += 14;

    const poolTeamIds = poolName === 'A' ? pools?.poolA : pools?.poolB;
    (poolTeamIds || []).forEach((teamId: string, idx: number) => {
      const team = teams.find(t => t.id === teamId);
      const s = standings[teamId] || { played: 0, won: 0, lost: 0, points: 0, gd: 0 };
      const rY = currentY + (idx * 11);

      if (idx > 0) {
        doc.setDrawColor(35, 35, 35);
        doc.line(startX + 4, rY - 4, startX + colWidth - 4, rY - 4);
      }

      doc.setTextColor(230, 230, 230);
      doc.setFontSize(7);
      doc.setFont("helvetica", "bold");
      doc.text(team?.name?.toUpperCase() || "TBD", startX + 5, rY + 1.5);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(180, 180, 180);
      doc.text(s.played.toString(), startX + offP, rY + 1.5, { align: "center" });
      doc.setTextColor(100, 200, 100);
      doc.text(s.won.toString(), startX + offW, rY + 1.5, { align: "center" });
      doc.setTextColor(200, 100, 100);
      doc.text(s.lost.toString(), startX + offL, rY + 1.5, { align: "center" });

      doc.setFillColor(40, 30, 5);
      doc.setDrawColor(gold[0], gold[1], gold[2]);
      doc.roundedRect(startX + offPTS - 4, rY - 3.5, 8, 7, 1, 1, 'FD');

      doc.setTextColor(gold[0], gold[1], gold[2]);
      doc.text(s.points.toString(), startX + offPTS, rY + 1.5, { align: "center" });

      doc.setTextColor(120, 120, 120);
      doc.text(s.gd > 0 ? `+${s.gd}` : s.gd.toString(), startX + offGD, rY + 1.5, { align: "center" });
    });
  });

  doc.setTextColor(100, 100, 100);
  doc.setFontSize(7);
  doc.text(`Generated by and copyright goes to ${useAuctionStore.getState().settings?.tournamentAbbreviation || "MSL"} committee`, width / 2, height - 8, { align: "center" });

  doc.save(`${useAuctionStore.getState().settings?.tournamentAbbreviation || "MSL"}_Points_Table_2026.pdf`);
}

export function exportMatchSchedule(fixtures: any[], teams: any[]) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const gold = [234, 179, 8];
  const darkBg = [10, 10, 10];
  const cardBg = [25, 25, 25];
  const white = [255, 255, 255];

  const width = 297;
  const height = 210;

  doc.setFillColor(darkBg[0], darkBg[1], darkBg[2]);
  doc.rect(0, 0, width, height, 'F');

  doc.setFillColor(gold[0], gold[1], gold[2]);
  doc.rect(0, 0, width, 12, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(`${(useAuctionStore.getState().settings.tournamentName || "MAHI SUPER LEAGUE").toUpperCase()} - OFFICIAL SCHEDULE`, width / 2, 8, { align: "center" });

  doc.setTextColor(white[0], white[1], white[2]);
  doc.setFontSize(26);
  doc.text("MATCH SCHEDULE", width / 2, 28, { align: "center" });

  doc.setDrawColor(gold[0], gold[1], gold[2]);
  doc.setLineWidth(1.2);
  doc.line(width / 2 - 25, 33, width / 2 + 25, 33);

  const grouped = fixtures.reduce((acc, f) => {
    if (!acc[f.pool]) acc[f.pool] = [];
    acc[f.pool].push(f);
    return acc;
  }, {} as Record<string, any[]>);

  const pools = Object.keys(grouped).sort();
  const colWidth = 130;
  const colSpacing = 10;
  const marginX = (width - (colWidth * 2 + colSpacing)) / 2;
  let yStart = 50;

  pools.forEach((poolName, pIdx) => {
    const startX = marginX + (pIdx * (colWidth + colSpacing));
    let currentY = yStart;

    doc.setTextColor(gold[0], gold[1], gold[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(`POOL ${poolName}`, startX, currentY);

    currentY += 12;

    grouped[poolName].forEach((f, idx) => {
      doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
      doc.roundedRect(startX, currentY, colWidth, 14, 2, 2, 'F');

      const home = teams.find(t => t.id === f.homeTeamId)?.name?.toUpperCase() || "TBD";
      const away = teams.find(t => t.id === f.awayTeamId)?.name?.toUpperCase() || "TBD";

      doc.setTextColor(white[0], white[1], white[2]);
      doc.setFontSize(8);
      doc.text(home, startX + 13, currentY + 8);
      doc.text(away, startX + colWidth - 13, currentY + 8, { align: "right" });

      doc.setTextColor(gold[0], gold[1], gold[2]);
      doc.setFontSize(6);
      doc.text("VS", startX + colWidth / 2, currentY + 8, { align: "center" });

      currentY += 17;
    });
  });

  doc.setTextColor(100, 100, 100);
  doc.setFontSize(7);
  doc.text(`Generated by and copyright goes to ${useAuctionStore.getState().settings?.tournamentAbbreviation || "MSL"} committee`, width / 2, height - 8, { align: "center" });

  doc.save(`${useAuctionStore.getState().settings?.tournamentAbbreviation || "MSL"}_Match_Schedule_2026.pdf`);
}

export function exportSinglePlayerProfile(player: any) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const gold = [234, 179, 8];
  const darkBg = [10, 10, 10];
  const cardBg = [25, 25, 25];
  const white = [255, 255, 255];

  const width = 297;
  const height = 210;

  // Background
  doc.setFillColor(darkBg[0], darkBg[1], darkBg[2]);
  doc.rect(0, 0, width, height, 'F');

  // Header
  doc.setFillColor(gold[0], gold[1], gold[2]);
  doc.rect(0, 0, width, 15, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(`${(useAuctionStore.getState().settings.tournamentName || "MAHI SUPER LEAGUE").toUpperCase()} - OFFICIAL PLAYER PROFILE`, width / 2, 10, { align: "center" });

  // Main Card Area
  doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
  doc.roundedRect(20, 25, width - 40, height - 50, 5, 5, 'F');

  // Left Column: Player Info
  doc.setTextColor(gold[0], gold[1], gold[2]);
  doc.setFontSize(10);
  doc.text("PLAYER ID", 35, 45);
  doc.setTextColor(white[0], white[1], white[2]);
  doc.setFontSize(16);
  doc.text(player.playerId || "PENDING", 35, 55);

  doc.setTextColor(gold[0], gold[1], gold[2]);
  doc.setFontSize(10);
  doc.text("NAME", 35, 75);
  doc.setTextColor(white[0], white[1], white[2]);
  doc.setFontSize(28);
  doc.text(player.name.toUpperCase(), 35, 88);

  doc.setTextColor(gold[0], gold[1], gold[2]);
  doc.setFontSize(10);
  doc.text("POSITION", 35, 110);
  doc.setTextColor(white[0], white[1], white[2]);
  doc.setFontSize(18);
  doc.text(player.role.toUpperCase(), 35, 120);

  // Stats / Details Grid
  const statsX = 35;
  const statsY = 145;
  const details = [
    { label: "AGE", value: `${player.age || "N/A"}` },
    { label: "LOCATION", value: player.location || "N/A" },
    { label: "PREV TEAM", value: player.previousTeam || "N/A" },
    { label: "BASE PRICE", value: `₹${player.basePrice}L` }
  ];

  details.forEach((det, idx) => {
    const x = statsX + (idx * 55);
    doc.setTextColor(gold[0], gold[1], gold[2]);
    doc.setFontSize(8);
    doc.text(det.label, x, statsY);
    doc.setTextColor(white[0], white[1], white[2]);
    doc.setFontSize(12);
    doc.text(det.value.toUpperCase(), x, statsY + 8);
  });

  // Stamp / Footer
  doc.setDrawColor(gold[0], gold[1], gold[2]);
  doc.setLineWidth(1);
  doc.roundedRect(width - 70, height - 40, 50, 20, 2, 2, 'D');
  doc.setTextColor(gold[0], gold[1], gold[2]);
  doc.setFontSize(8);
  doc.text(`OFFICIAL ${useAuctionStore.getState().settings?.tournamentAbbreviation || "MSL"}`, width - 45, height - 32, { align: "center" });
  doc.text("REGISTRY 2026", width - 45, height - 26, { align: "center" });


  doc.save(`${useAuctionStore.getState().settings?.tournamentAbbreviation || "MSL"}_Player_Profile_${player.name.replace(/\s+/g, '_').toUpperCase()}.pdf`);
}

export function exportPlayerProfiles(players: any[]) {
  players.forEach(p => exportSinglePlayerProfile(p));
}
