import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Profile, SemesterResultGroup } from '@/types/database';
import { getStandingLabel } from './grading';
import { formatGpa } from './utils';

export function downloadResultStatementPdf(
  student: Profile,
  groups: SemesterResultGroup[],
  cgpa: number
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Header
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('ACADVault — DEPARTMENT OF COMPUTER SCIENCE', 105, 18, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('OFFICIAL STATEMENT OF ACADEMIC RESULTS', 105, 25, { align: 'center' });

  doc.setDrawColor(30, 64, 175);
  doc.setLineWidth(0.6);
  doc.line(14, 29, 196, 29);

  // Student info block
  doc.setFontSize(10);
  const infoY = 36;
  doc.setFont('helvetica', 'bold');
  doc.text('Student Name:', 14, infoY);
  doc.setFont('helvetica', 'normal');
  doc.text(student.full_name, 46, infoY);

  doc.setFont('helvetica', 'bold');
  doc.text('Matric Number:', 120, infoY);
  doc.setFont('helvetica', 'normal');
  doc.text(student.matric_no ?? 'N/A', 152, infoY);

  doc.setFont('helvetica', 'bold');
  doc.text('Level:', 14, infoY + 6);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.level ?? 'N/A'} Level`, 46, infoY + 6);

  doc.setFont('helvetica', 'bold');
  doc.text('Email:', 120, infoY + 6);
  doc.setFont('helvetica', 'normal');
  doc.text(student.email, 152, infoY + 6);

  doc.setFont('helvetica', 'bold');
  doc.text('Cumulative GPA:', 14, infoY + 12);
  doc.setFont('helvetica', 'normal');
  doc.text(`${formatGpa(cgpa)} / 5.00 (${getStandingLabel(cgpa)})`, 46, infoY + 12);

  doc.setFont('helvetica', 'bold');
  doc.text('Generated:', 120, infoY + 12);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date().toLocaleDateString(), 152, infoY + 12);

  let currentY = infoY + 20;

  if (groups.length === 0) {
    doc.setFontSize(10);
    doc.text('No published results available.', 14, currentY);
  } else {
    for (const group of groups) {
      if (currentY > 250) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(
        `${group.session.name} Session — ${group.semester === 1 ? 'First' : 'Second'} Semester`,
        14,
        currentY
      );

      autoTable(doc, {
        startY: currentY + 3,
        head: [['Code', 'Course Title', 'Units', 'CA (30)', 'Exam (70)', 'Total', 'Grade', 'GP']],
        body: group.rows.map(({ course, score }) => [
          course.code,
          course.title,
          String(course.credit_units),
          String(score.ca_score),
          String(score.exam_score),
          String(score.total),
          score.grade,
          String(score.grade_point),
        ]),
        foot: [
          [
            '',
            'Semester Summary',
            String(group.totalUnits),
            '',
            '',
            '',
            'GPA:',
            formatGpa(group.gpa),
          ],
        ],
        theme: 'grid',
        headStyles: { fillColor: [30, 58, 138], textColor: 255, fontSize: 9 },
        footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold', fontSize: 9 },
        styles: { fontSize: 8.5, cellPadding: 2.2 },
        margin: { left: 14, right: 14 },
      });

      const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY;
      currentY = (finalY ?? currentY + 30) + 10;
    }
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text(
      `AcadVault Academic Records System — Verified Published Results Only | Page ${i} of ${pageCount}`,
      105,
      290,
      { align: 'center' }
    );
  }

  const safeMatric = (student.matric_no ?? student.id).replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`AcadVault_Result_Statement_${safeMatric}.pdf`);
}
