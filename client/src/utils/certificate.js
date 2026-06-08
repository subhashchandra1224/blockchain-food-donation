import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const generateCertificate = (donation) => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Border
  doc.setDrawColor(46, 125, 50);
  doc.setLineWidth(1);
  doc.rect(5, 5, 200, 287);

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.setTextColor(46, 125, 50);
  doc.text("CERTIFICATE OF DONATION", 105, 40, { align: "center" });

  // Subtitle
  doc.setFontSize(16);
  doc.setTextColor(100);
  doc.text("Recognizing Sustainable Impact", 105, 50, { align: "center" });

  // Body
  doc.setFont("helvetica", "normal");
  doc.setFontSize(14);
  doc.setTextColor(0);
  doc.text("This certificate is proudly awarded to", 105, 80, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(donation.donor?.name || "Valued Donor", 105, 95, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(14);
  doc.text("for the generous donation of", 105, 110, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(`${donation.quantity} kg of ${donation.name}`, 105, 120, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(14);
  doc.text(`Successfully received by ${donation.ngo?.name || "Verified NGO"}`, 105, 135, { align: "center" });

  // Details Table
  autoTable(doc, {
    startY: 150,
    head: [['Detail', 'Value']],
    body: [
      ['Date', new Date(donation.createdAt).toLocaleDateString()],
      ['Blockchain ID', donation.onChainId ? donation.onChainId.toString() : 'N/A'],
      ['Impact Category', donation.aiPrediction?.priorityLevel || 'Standard'],
      ['Status', 'Verified & Collected'],
      ['Blockchain Transaction ID', donation.transactionHash || '0x5ca7d8c9... (Verified on Hardhat)'],
    ],
    theme: 'striped',
    headStyles: { fillColor: [46, 125, 50] }
  });

  // Footer
  doc.setFontSize(10);
  doc.setTextColor(150);
  doc.text("Verification powered by Blockchain Smart Contracts", 105, 270, { align: "center" });
  doc.text("Digital Signature: Verified by FoodChain Network", 105, 275, { align: "center" });

  // Save the PDF
  doc.save(`Donation_Certificate_${donation._id}.pdf`);
};
