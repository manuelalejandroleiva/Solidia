const hubspot = require("@hubspot/api-client");


exports.main = async (context) => {
  const hubspotClient = new hubspot.Client({
    accessToken: process.env.PRIVATE_APP_ACCESS_TOKEN,
  });

  const objectId = context.parameters?.objectId;
  if (!objectId) {
    console.error("No se recibió objectId");
    return { fecha_fin_sla: null, stage: null, fecha_fin_sla_2: null,tiempo_consumido_planeado:null };
  }

  try {
    const { properties = {} } = await hubspotClient.crm.objects.basicApi.getById(
      "p_tickets_internos",
      objectId,
      ["fecha_fin_sla", "hs_pipeline_stage", "fecha_fin_sla_2","tiempo_consumido_planeado"]
    );

    const tiempo=parseInt(properties.tiempo_consumido_planeado??null)
    const consumido=new Date(Date.now()+tiempo)

    return {
      fecha_fin_sla: properties.fecha_fin_sla ?? null,
      stage: properties.hs_pipeline_stage ?? null,
      fecha_fin_sla_2: properties.fecha_fin_sla_2 ?? null,
      fecha_fin_sla_3: consumido.toISOString() ?? null,
      
    };
  } catch (error) {
    console.error("Error obteniendo propiedades:", error.message);
    return { fecha_fin_sla: null, stage: null, fecha_fin_sla_2: null,tiempo_consumido_planeado:null };
  }
};