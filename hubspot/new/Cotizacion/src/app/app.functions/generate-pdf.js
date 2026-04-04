const PDFDocument = require("pdfkit");
const axios = require("axios");
const FormData = require("form-data");

exports.main = async (context = {}) => {
  try {
    const { title, content, imageBase64 } = context.parameters || {};

    // =========================================================================
    // 1. DESCARGAR LA IMAGEN DESDE TU URL DE HUBSPOT
    // =========================================================================
    let abbaImageBuffer = null;
    try {
      const imageUrl = "https://50842992.fs1.hubspotusercontent-na1.net/hubfs/50842992/Abba_1.png";
      
      // La descargamos en formato binario (ArrayBuffer)
      const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
      abbaImageBuffer = Buffer.from(imageResponse.data);
    } catch (fetchError) {
      console.error("No se pudo descargar la imagen de la URL:", fetchError.message);
    }


    // =========================================================================
    // 2. GENERAR EL PDF
    // =========================================================================
    const pdfBuffer = await new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 20 });
      const buffers = [];
      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => resolve(Buffer.concat(buffers)));
      doc.on("error", reject);

      // --- PINTAMOS TU LOGO ABBA.PNG ---
      if (abbaImageBuffer) {
        // Si se descargó correctamente, la pintamos arriba a la izquierda
        doc.image(abbaImageBuffer, 60, 30, { width: 150 });
      } else {
        // Si falló la descarga, ponemos un título de respaldo para que no quede vacío
        doc.fontSize(22).font("Helvetica-Bold").text(title || "Abba Network", 20, 30);
      }

      
      // --- IMAGEN DINÁMICA (Por si mandas algo extra desde el Frontend) ---
      if (imageBase64) {
        try {
          const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
          const dinamicImageBuffer = Buffer.from(base64Data, "base64");
          doc.image(dinamicImageBuffer, 60, 180, { width: 200 });
        } catch (imgError) {
          console.error("Error al procesar la imagen dinámica del frontend:", imgError);
        }
      }
      // --- BLOQUE DE COTIZACIÓN (DERECHA / ESTILO IMAGEN) ---
      const rightX = 350; 
      const topY = 50;
      const blockWidth = 240; // Un poco más ancho para evitar saltos

      // 1. Título "Cotización" (Grande y en negrita)
      doc.fontSize(20)
         .font("Helvetica-Bold")
         .fillColor("#000000")
         .text("Cotización", rightX, topY, { width: blockWidth, align: 'right' });

      // 2. Número de cotización (Mediano, negrita, justo debajo)
      doc.fontSize(10)
         .font("Helvetica-Bold")
         .text("Número de cotización: 5557", rightX, topY + 40, { width: blockWidth, align: 'right' });

      // 3. Fecha de vencimiento (Con espacio extra abajo, como en tu imagen)
      doc.fontSize(10)
         .font("Helvetica-Bold")
         .text("Fecha de vencimiento: 06/04/2026", rightX, topY + 60, { width: blockWidth, align: 'right' });

    

      
     
   // --- SECCIÓN DE CONTACTOS (MÁS ABAJO) ---
      const contactY = 200; // Aumentamos este valor para bajar toda la sección
      const leftColX = 20;
      const rightColX = 320;
      const colWidth = 250;

      // --- COLUMNA IZQUIERDA: Con atención a ---
      doc.fontSize(11).font("Helvetica-Bold").fillColor("#000000")
         .text("Con atención a:", leftColX, contactY);

      // Datos con sangría de 10 puntos
      const dataLeftY = contactY + 25;
      doc.fontSize(10).font("Helvetica-Bold")
         .text("Ing. Salim Sigales", leftColX + 10, dataLeftY);
      
      doc.text("CREDIFIEL", leftColX + 10, dataLeftY + 15);

      doc.font("Helvetica").fontSize(9)
         .text("Insurgentes Sur 664, Piso 3, Col. del Valle, Alcaldía Benito\nJuárez, C.P. 03100, Ciudad de México.\nMEXICO, CDMX 03100\nMéxico\nTeléfono: 800 280 2733\nsalim.sigales@credifiel.com.mx", 
               leftColX + 10, dataLeftY + 35, { width: colWidth, lineGap: 3 });

      // --- COLUMNA DERECHA: Cotización preparada por ---
      doc.fontSize(11).font("Helvetica-Bold")
         .text("Cotización preparada por", rightColX, contactY);

      const dataRightY = contactY + 25;
      doc.fontSize(10).font("Helvetica-Bold")
         .text("Claudia Barba Alcantara", rightColX + 10, dataRightY);
      
      doc.text("Abba Networks, S.A.P.I. de C.V.", rightColX + 10, dataRightY + 15);

      doc.font("Helvetica").fontSize(9)
         .text("Paseo de la Reforma # 26 Piso 17, Col. Juárez\nMéxico, Ciudad de México 06600\nMéxico\nTeléfono:", 
               rightColX + 10, dataRightY + 35, { width: colWidth, lineGap: 3 });

      // Email en azul
      doc.fillColor("#0000FF")
         .text("claudia.barba@abbanetworks.com", rightColX + 10, doc.y + 3, { underline: true });

      // Restablecer color
      doc.fillColor("#000000");
      

      doc.end();
    });

    // =========================================================================
    // 3. SUBIDA A HUBSPOT
    // =========================================================================
    const form = new FormData();
    const filename = `reporte-${Date.now()}.pdf`;

    const fileOptions = {
      access: "PUBLIC_INDEXABLE",
      ttl: "P1M", 
      name: filename
    };

    form.append("file", pdfBuffer, { filename, contentType: "application/pdf" });
    form.append("options", JSON.stringify(fileOptions));
    form.append("folderPath", "/documentos-generados");

    const token = process.env.HS_FILE_MANAGER_TOKEN;
    const response = await axios.post(
      "https://api.hubapi.com/filemanager/api/v3/files/upload",
      form,
      {
        headers: {
          ...form.getHeaders(),
          Authorization: `Bearer ${token}`
        }
      }
    );

    const fileUrl = response.data.objects ? response.data.objects[0].url : response.data.url;

    if (!fileUrl) {
      throw new Error("El archivo se subió, pero HubSpot no devolvió la URL.");
    }

    return { pdfUrl: fileUrl };

  } catch (error) {
    const errorDetails = error.response?.data ? JSON.stringify(error.response.data) : error.message;
    console.error("Error crítico en el servidor:", errorDetails);
    throw new Error(`Fallo en HubSpot API: ${errorDetails}`);
  }
};