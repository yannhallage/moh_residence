import jsPDF from "jspdf";
import { format, differenceInDays } from "date-fns";
import { fr } from "date-fns/locale";
import { formatXOF } from "@/lib/currency";

interface ReservationPdfData {
  numeroFacture: number;
  clientNom: string;
  dateEntree: string;
  dateSortie: string;
  prixJournalier: number;
  montantTotal: number;
  logementNom: string;
  residenceNom?: string;
  entrepriseNom?: string;
  entrepriseAdresse?: string;
  entrepriseSiret?: string;
  conditionsGenerales?: string;
  logoUrl?: string;
}

async function loadImage(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } else {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function generateReservationPdf(data: ReservationPdfData): Promise<void> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Calculate stay duration
  const duree = differenceInDays(new Date(data.dateSortie), new Date(data.dateEntree));
  
  let headerY = 25;
  
  // Logo
  if (data.logoUrl) {
    try {
      const logoData = await loadImage(data.logoUrl);
      if (logoData) {
        doc.addImage(logoData, "PNG", 20, 15, 30, 30);
        headerY = 20;
      }
    } catch (error) {
      console.error("Error loading logo:", error);
    }
  }
  
  // Header - Company Info
  const companyX = data.logoUrl ? 55 : 20;
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text(data.entrepriseNom || "GestLoc", companyX, headerY);
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  if (data.entrepriseAdresse) {
    doc.text(data.entrepriseAdresse, companyX, headerY + 7);
  }
  if (data.entrepriseSiret) {
    doc.text(`SIRET: ${data.entrepriseSiret}`, companyX, headerY + 13);
  }
  
  // Invoice number and date
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  const invoiceNumber = `BON N° ${String(data.numeroFacture).padStart(6, "0")}`;
  doc.text(invoiceNumber, pageWidth - 20, 25, { align: "right" });
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Date: ${format(new Date(), "dd MMMM yyyy", { locale: fr })}`, pageWidth - 20, 32, { align: "right" });
  
  // Line separator
  const separatorY = data.logoUrl ? 50 : 45;
  doc.setDrawColor(200);
  doc.line(20, separatorY, pageWidth - 20, separatorY);
  
  // Title
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("BON DE RÉSERVATION", pageWidth / 2, separatorY + 13, { align: "center" });
  
  // Client Info Section
  let yPos = separatorY + 30;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("INFORMATIONS CLIENT", 20, yPos);
  
  yPos += 10;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Nom: ${data.clientNom}`, 20, yPos);
  
  // Stay Details Section
  yPos += 20;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("DÉTAILS DU SÉJOUR", 20, yPos);
  
  yPos += 10;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Logement: ${data.logementNom}`, 20, yPos);
  
  if (data.residenceNom) {
    yPos += 7;
    doc.text(`Résidence: ${data.residenceNom}`, 20, yPos);
  }
  
  yPos += 7;
  doc.text(`Date d'arrivée: ${format(new Date(data.dateEntree), "dd MMMM yyyy", { locale: fr })}`, 20, yPos);
  
  yPos += 7;
  doc.text(`Date de départ: ${format(new Date(data.dateSortie), "dd MMMM yyyy", { locale: fr })}`, 20, yPos);
  
  yPos += 7;
  doc.text(`Durée du séjour: ${duree} nuit${duree > 1 ? "s" : ""}`, 20, yPos);
  
  // Cost Details Section
  yPos += 20;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("DÉTAILS DES COÛTS", 20, yPos);
  
  // Cost table
  yPos += 10;
  doc.setFillColor(245, 245, 245);
  doc.rect(20, yPos - 5, pageWidth - 40, 10, "F");
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Description", 25, yPos);
  doc.text("Qté", 100, yPos);
  doc.text("Prix unitaire", 120, yPos);
  doc.text("Total", pageWidth - 25, yPos, { align: "right" });
  
  yPos += 12;
  doc.setFont("helvetica", "normal");
  doc.text("Hébergement", 25, yPos);
  doc.text(`${duree}`, 100, yPos);
  doc.text(formatXOF(data.prixJournalier), 120, yPos);
  doc.text(formatXOF(data.montantTotal), pageWidth - 25, yPos, { align: "right" });
  
  // Total
  yPos += 15;
  doc.setDrawColor(200);
  doc.line(20, yPos - 5, pageWidth - 20, yPos - 5);
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("MONTANT TOTAL:", 100, yPos);
  doc.text(formatXOF(data.montantTotal), pageWidth - 25, yPos, { align: "right" });
  
  // Conditions générales
  if (data.conditionsGenerales) {
    yPos += 25;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("CONDITIONS GÉNÉRALES", 20, yPos);
    
    yPos += 8;
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    
    // Split text into lines that fit the page width
    const maxWidth = pageWidth - 40;
    const lines = doc.splitTextToSize(data.conditionsGenerales, maxWidth);
    
    // Check if we need a new page
    if (yPos + lines.length * 5 > doc.internal.pageSize.getHeight() - 30) {
      doc.addPage();
      yPos = 25;
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text("CONDITIONS GÉNÉRALES (suite)", 20, yPos);
      yPos += 8;
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
    }
    
    doc.text(lines, 20, yPos);
  }
  
  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 15;
  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(128);
  doc.text("Ce document fait office de bon de réservation et de facture.", pageWidth / 2, footerY, { align: "center" });
  
  // Save the PDF
  doc.save(`bon-reservation-${String(data.numeroFacture).padStart(6, "0")}.pdf`);
}
