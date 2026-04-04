import React, { useState } from "react";
import { hubspot, Flex, Button, Link, Text, Alert } from "@hubspot/ui-extensions";

hubspot.extend(({ runServerlessFunction }) => (
  <PdfGenerator runServerless={runServerlessFunction} />
));

const PdfGenerator = ({ runServerless }) => {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGeneratePdf = async () => {
    setLoading(true);
    try {
      const res = await runServerless({
        name: "generatePdf",
        parameters: {
          title: "Hola Mundo",
          content: "Este es un documento real subido al File Manager.",
          
        }
      });

      // ¡AQUÍ ESTÁ LA CLAVE! Vamos a imprimir la respuesta completa en tu consola
      console.log("Respuesta pura del servidor:", res);

      // Buscamos la URL en la raíz (res) o dentro de (res.response)
      const url = res.pdfUrl || res.response?.pdfUrl;

      if (url) {
        setPdfUrl(url);
      } else if (res.status === "ERROR") {
        // Si el backend falló, ahora nos mostrará el motivo real (ej. permisos insuficientes)
        console.error("El servidor devolvió un error:", res.message);
      } else {
        console.error("La llamada tuvo éxito, pero la URL no vino en el formato esperado.");
      }
      
    } catch (error) {
      console.error("Falló la petición serverless por completo:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex direction="column" gap="small">
      <Text>Generador de Documentos</Text>
      
      {!pdfUrl ? (
        <Button onClick={handleGeneratePdf} disabled={loading}>
          {loading ? "Generando documento..." : "Generar PDF"}
        </Button>
      ) : (
        <Alert title="¡Documento listo!" variant="success">
          <Flex direction="column" gap="small">
            <Text>El PDF se ha generado correctamente.</Text>
            <Link href={pdfUrl} external={true}>
              Haz clic aquí para abrir tu PDF
            </Link>
          </Flex>
        </Alert>
      )}
    </Flex>
  );
};