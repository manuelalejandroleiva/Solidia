const PDFDocument = require("pdfkit");

exports.main = async (context = {}, sendResponse) => {
  try {
    const { title, content } = context.parameters || {};

    // 1. Inicializamos PDFKit
    const doc = new PDFDocument({ margin: 20 });
    const buffers = [];

    // 2. Capturamos los datos generados en memoria
    doc.on("data", buffers.push.bind(buffers));
    
    // 3. Cuando el PDF termina de dibujarse, lo convertimos y enviamos
    doc.on("end", () => {
      const pdfData = Buffer.concat(buffers);
      const base64Pdf = pdfData.toString("base64");

      sendResponse({
        body: { pdfBase64: base64Pdf },
        statusCode: 200
      });
    });

    // --- DISEÑO DEL PDF ---
    
    // Título
    doc.fontSize(22)
       .font("Helvetica-Bold")
       .text(title || "Sin título", 20, 30);

    // Línea divisoria
    doc.moveTo(20, 56) // Coordenada X, Y inicial
       .lineTo(590, 56) // Coordenada X, Y final (590 es aprox el ancho de la página menos el margen)
       .strokeColor("#cccccc")
       .stroke();

    // Contenido
    doc.fontSize(12)
       .font("Helvetica")
       .fillColor("#000000")
       .text(content || "Sin contenido", 20, 70, {
         align: "left"
       });
    
    // Palabra random
    doc.fontSize(14)
       .font("Helvetica-Bold")
       .fillColor("#ff0000")
       .text("HolaMundo123!", 20, 100);

    // 4. Finalizamos el documento (esto dispara el evento 'end' de arriba)
    doc.end();

  } catch (error) {
    console.error("Error generando PDF con PDFKit:", error);
    sendResponse({
      body: { error: "Error interno del servidor" },
      statusCode: 500
    });
  }
};