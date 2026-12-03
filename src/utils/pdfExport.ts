import { jsPDF } from 'jspdf';
import {
  ExerciseResultSummary,
  StudentInfo,
  formatDutchDate,
  formatTotalPointsLabel,
} from '../data/cases';

export interface PdfExportResult {
  ok: boolean;
  fileName?: string;
  error?: string;
}

function sanitizeFileSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function generateResultPdf(
  student: StudentInfo,
  result: ExerciseResultSummary,
  completedAt: Date,
): PdfExportResult {
  const cleanName = student.naam.trim();
  const cleanClass = student.klas.trim();

  if (!cleanName || !cleanClass) {
    return {
      ok: false,
      error: 'Vul eerst je naam en klas in om een PDF te kunnen maken.',
    };
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  const formattedDate = formatDutchDate(completedAt);

  // Subtle top accent bar
  doc.setFillColor(29, 78, 216);
  doc.rect(0, 0, pageWidth, 4, 'F');

  // Header title
  let y = 22;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text('Resultaat communicatie op het werk', margin, y);

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Oefening formeel en informeel taalgebruik (chat en e-mail)', margin, y);

  // Hairline divider
  y += 6;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);

  // Student info grid (3 columns)
  y += 9;
  const colWidth = contentWidth / 3;

  const drawMetaCell = (label: string, value: string, x: number, topY: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(label, x, topY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    const wrapped = doc.splitTextToSize(value, colWidth - 4);
    doc.text(wrapped, x, topY + 5.5);
  };

  drawMetaCell('Naam', cleanName, margin, y);
  drawMetaCell('Klas', cleanClass, margin + colWidth, y);
  drawMetaCell('Datum van afronden', formattedDate, margin + colWidth * 2, y);

  // Result summary card
  y += 18;
  const summaryBoxHeight = 36;
  if (result.isPassed) {
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(167, 243, 208);
  } else {
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(253, 230, 138);
  }
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, contentWidth, summaryBoxHeight, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Uitslag', margin + 7, y + 10);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  if (result.isPassed) {
    doc.setTextColor(4, 120, 87);
  } else {
    doc.setTextColor(180, 83, 9);
  }
  doc.text(result.verdictLabel, margin + 7, y + 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Norm voor voldoende: 80% of hoger', margin + 7, y + 28);

  const metricCol1X = margin + contentWidth * 0.56;
  const metricCol2X = margin + contentWidth * 0.77;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Eindpercentage', metricCol1X, y + 10);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text(`${result.roundedPercentage}%`, metricCol1X, y + 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Totaalscore', metricCol2X, y + 10);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(15, 23, 42);
  doc.text(formatTotalPointsLabel(result.totalPoints), metricCol2X, y + 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(100, 116, 139);
  doc.text(`van max. ${result.maxPoints} punten`, metricCol2X, y + 26.5);

  // Per-case table section
  y += summaryBoxHeight + 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Score per casus', margin, y);

  y += 5;
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 9, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  doc.setTextColor(51, 65, 85);
  doc.text('Casus', margin + 4, y + 6);
  doc.text('Type', margin + 102, y + 6);
  doc.text('Punten', margin + 126, y + 6);
  doc.text('Percentage', margin + 153, y + 6);

  y += 9;

  result.caseSummaries.forEach((item, index) => {
    const rowHeight = 10.5;
    if (index % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    const titleText = `${item.caseId}. ${item.caseTitle}`;
    const trimmedTitle =
      titleText.length > 48 ? `${titleText.slice(0, 46)}…` : titleText;
    doc.text(trimmedTitle, margin + 4, y + 6.8);

    doc.setTextColor(71, 85, 105);
    doc.text(item.channel === 'whatsapp' ? 'Chat (10)' : 'E-mail (3)', margin + 102, y + 6.8);

    doc.setFont('helvetica', 'bold');
    if (item.isPassed) {
      doc.setTextColor(4, 120, 87);
    } else if (item.rawPercentage >= 60) {
      doc.setTextColor(180, 83, 9);
    } else {
      doc.setTextColor(190, 18, 60);
    }
    doc.text(`${item.totalPoints} / ${item.maxPoints}`, margin + 126, y + 6.8);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(`${item.roundedPercentage}%`, margin + 153, y + 6.8);

    y += rowHeight;
  });

  // Positive feedback block
  y += 11;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Terugkoppeling', margin, y);

  y += 6;
  const feedbackLines = doc.splitTextToSize(
    `${result.friendlyExplanation} ${result.pdfFeedback}`,
    contentWidth - 12,
  );
  const feedbackBoxHeight = Math.max(24, feedbackLines.length * 5.8 + 11);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, feedbackBoxHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);
  doc.text(feedbackLines, margin + 6, y + 8);

  // Scoring explanation note
  y += feedbackBoxHeight + 10;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Berekening: -1 punt = 0% · 1 punt = 79% · 3 punten = 100%. Gemiddelde van alle ${result.totalAnswers} gekozen antwoorden.`,
    margin,
    y,
  );

  // Quiet footer
  const footerY = doc.internal.pageSize.getHeight() - 14;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Communicatie op het werk · Lokaal gegenereerd op ${formattedDate}`,
    margin,
    footerY,
  );

  const slug = sanitizeFileSlug(cleanName) || 'student';
  const fileName = `resultaat-communicatie-op-het-werk-${slug}.pdf`;
  doc.save(fileName);

  return { ok: true, fileName };
}
