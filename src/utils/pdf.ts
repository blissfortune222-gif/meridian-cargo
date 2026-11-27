import { jsPDF } from 'jspdf';
import type { CargoPackage, User } from '@/types';
import { formatCurrency, formatDate } from './format';

export function generatePackagePDF(pkg: CargoPackage, customer?: User): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const M = 48;

  // Header band
  doc.setFillColor(12, 27, 42);
  doc.rect(0, 0, W, 110, 'F');
  doc.setFillColor(212, 163, 65);
  doc.rect(0, 110, W, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('MERIDIAN CARGO', M, 46);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(180, 195, 212);
  doc.text('INTERNATIONAL LOGISTICS', M, 62);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text('440 Harbor Point Drive, New York, NY 10013', M, 84);
  doc.text('+1 212 555 0184  |  hello@meridiancargo.com', M, 97);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('SHIPMENT WAYBILL', W - M, 46, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(224, 185, 92);
  doc.text(pkg.trackingNumber, W - M, 64, { align: 'right' });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text(`Issued: ${formatDate(new Date().toISOString())}`, W - M, 84, { align: 'right' });

  // Info block
  let y = 150;
  const section = (title: string, lines: [string, string][]) => {
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(242, 245, 250);
    doc.roundedRect(M, y, W - 2 * M, 26, 4, 4, 'FD');
    doc.setTextColor(12, 27, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(title, M + 12, y + 17);
    y += 40;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    lines.forEach(([label, value]) => {
      doc.setTextColor(100, 116, 139);
      doc.text(label, M + 12, y);
      doc.setTextColor(15, 23, 42);
      doc.text(String(value), M + 160, y);
      y += 18;
    });
    y += 16;
  };

  const statusRow: [string, string][] = [
    ['Status', pkg.status],
    ['Service', pkg.method === 'air' ? 'Air Freight' : 'Sea Freight'],
    ['Estimated Cost', formatCurrency(pkg.estimatedCost)],
    ['Estimated Delivery', formatDate(pkg.estimatedDelivery)],
  ];
  section('SHIPMENT OVERVIEW', statusRow);

  section('SENDER', [
    ['Name', pkg.senderName],
    ['Email', pkg.senderEmail || '—'],
    ['Phone', pkg.senderPhone || '—'],
    ...(customer
      ? ([[ 'Account', customer.company ? `${customer.name} (${customer.company})` : customer.name ]] as [string, string][])
      : []),
  ]);

  section('RECEIVER & ROUTE', [
    ['Receiver', pkg.receiverName],
    ['Email', pkg.receiverEmail || '—'],
    ['Phone', pkg.receiverPhone || '—'],
    ['Origin', pkg.origin],
    ['Destination', pkg.destination],
  ]);

  section('CARGO DETAILS', [
    ['Description', pkg.description || '—'],
    ['Weight', `${pkg.weight} kg`],
    ['Dimensions', `${pkg.dimensions.length} × ${pkg.dimensions.width} × ${pkg.dimensions.height} cm`],
    ['Special Instructions', pkg.specialInstructions || 'None'],
  ]);

  // Events
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(12, 27, 42);
  doc.text('TRACKING HISTORY', M, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  if (pkg.events.length === 0) {
    doc.setTextColor(100, 116, 139);
    doc.text('No scans recorded yet.', M + 12, y);
    y += 18;
  } else {
    pkg.events.forEach((e) => {
      doc.setTextColor(100, 116, 139);
      doc.text(formatDate(e.date), M + 12, y);
      doc.setTextColor(15, 23, 42);
      doc.text(`${e.description} — ${e.location}`, M + 90, y);
      y += 15;
    });
  }

  // Footer
  const H = doc.internal.pageSize.getHeight();
  doc.setDrawColor(226, 232, 240);
  doc.line(M, H - 70, W - M, H - 70);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Thank you for shipping with Meridian Cargo. This document is computer generated and valid without signature.',
    M,
    H - 52,
  );
  doc.text(`Generated ${new Date().toLocaleString()}`, M, H - 40);

  return doc;
}

export function downloadPackagePDF(pkg: CargoPackage, customer?: User): void {
  const doc = generatePackagePDF(pkg, customer);
  doc.save(`MeridianCargo-${pkg.trackingNumber}.pdf`);
}
