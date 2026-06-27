import PDFDocument from 'pdfkit';

export class PdfService {
  async buildDeviceReport(deviceData: any, telemetries: any[]): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers: Buffer[] = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      // Color Palette - Industrial Slate/Blue theme
      const primaryColor = '#0F172A'; // Slate 900
      const accentColor = '#0EA5E9'; // Cyan 500
      const textColor = '#334155'; // Slate 700
      const lightBg = '#F8FAFC'; // Slate 50
      const borderClr = '#E2E8F0'; // Slate 200

      // --- Header Banner ---
      doc.rect(0, 0, doc.page.width, 100).fill(primaryColor);
      doc.fillColor('#FFFFFF').fontSize(24).font('Helvetica-Bold').text('ScadaStream', 50, 30);
      doc.fontSize(10).font('Helvetica').text('Industrial SaaS IoT Platform', 50, 60);

      doc.fillColor('#FFFFFF').fontSize(14).font('Helvetica-Bold').text('REPORTE DEL DISPOSITIVO', 300, 40, { align: 'right', width: 245 });

      // Separation line
      doc.moveTo(0, 100).lineTo(doc.page.width, 100).stroke(accentColor);

      // --- Device Info Section ---
      doc.moveDown(3);
      doc.fillColor(primaryColor).fontSize(14).font('Helvetica-Bold').text('Detalles del Dispositivo', 50, 130);

      // Draw container grid
      doc.rect(50, 155, doc.page.width - 100, 80).fill(lightBg).stroke(borderClr);

      doc.fillColor(textColor).fontSize(9).font('Helvetica-Bold').text('Nombre:', 70, 170);
      doc.font('Helvetica').text(deviceData.name, 150, 170);

      doc.font('Helvetica-Bold').text('Número de Serie:', 70, 190);
      doc.font('Helvetica').text(deviceData.serialNumber, 150, 190);

      doc.font('Helvetica-Bold').text('Tipo:', 70, 210);
      doc.font('Helvetica').text(deviceData.type, 150, 210);

      doc.font('Helvetica-Bold').text('Ubicación:', 320, 170);
      doc.font('Helvetica').text(deviceData.location || 'No registrada', 400, 170);

      doc.font('Helvetica-Bold').text('Estado:', 320, 190);
      doc.font('Helvetica').text(deviceData.status, 400, 190);

      // --- Telemetry Table ---
      doc.fillColor(primaryColor).fontSize(14).font('Helvetica-Bold').text('Histórico de Lecturas / Telemetría', 50, 260);

      // Header row
      let y = 290;
      doc.rect(50, y, doc.page.width - 100, 25).fill(primaryColor);
      doc.fillColor('#FFFFFF').fontSize(9).font('Helvetica-Bold');
      doc.text('ID Lectura', 60, y + 8);
      doc.text('Timestamp', 180, y + 8);
      doc.text('Variables / Lecturas (JSON)', 330, y + 8);

      y += 25;
      doc.fillColor(textColor).font('Helvetica');

      // Table Rows
      telemetries.forEach((t, i) => {
        // Dynamic Page break check
        if (y > doc.page.height - 80) {
          doc.addPage();
          // Redraw header for new page
          y = 50;
          doc.rect(50, y, doc.page.width - 100, 25).fill(primaryColor);
          doc.fillColor('#FFFFFF').fontSize(9).font('Helvetica-Bold');
          doc.text('ID Lectura', 60, y + 8);
          doc.text('Timestamp', 180, y + 8);
          doc.text('Variables / Lecturas (JSON)', 330, y + 8);
          y += 25;
          doc.fillColor(textColor).font('Helvetica');
        }

        // Alternate row background colors
        if (i % 2 === 0) {
          doc.rect(50, y, doc.page.width - 100, 25).fill(lightBg);
        }

        doc.fillColor(textColor).fontSize(8);
        doc.text(t.id.substring(0, 8) + '...', 60, y + 8);
        doc.text(new Date(t.timestamp).toLocaleString(), 180, y + 8);
        doc.text(JSON.stringify(t.payload), 330, y + 8, { width: 200, height: 15, ellipsis: true });

        doc.rect(50, y, doc.page.width - 100, 25).stroke(borderClr);
        y += 25;
      });

      // --- Footer for all pages ---
      const pageCount = doc.bufferedPageRange().count;
      for (let i = 0; i < pageCount; i++) {
        doc.switchToPage(i);
        doc.fillColor('#94A3B8').fontSize(7);
        doc.text(
          `ScadaStream — Generado el ${new Date().toLocaleString()} — Página ${i + 1} de ${pageCount}`,
          50,
          doc.page.height - 35,
          { align: 'center' }
        );
      }

      doc.end();
    });
  }
}
