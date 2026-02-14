const hubspot = require("@hubspot/api-client");

exports.main = async (context = {}) => {
  const token = process.env.HUBSPOT_ACCESS_TOKEN;

  const hubspotClient = new hubspot.Client({
    accessToken: process.env["PRIVATE_APP_ACCESS_TOKEN"],
  });

  const {
   status
  } = context.parameters;
  const { hs_object_id } = context.propertiesToSend;

  
 
  // const clear = await hubspotClient.crm.contacts.basicApi.update(hs_object_id, {
  //   properties: {
  //     assign_agent_by_rotation: "",
  //     assigned_agent: "",
  //     marketing_qualified: false,
  //   },
  // });

  const apiResponse = await hubspotClient.crm.contacts.basicApi.update(
    hs_object_id,
    {
      properties: {
        
        status: "active", // VALOR INTERNO
      },
    },
  );

  return apiResponse;
};
