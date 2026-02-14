const hubspot = require("@hubspot/api-client");

exports.main = async (context = {}) => {
  const token = process.env.HUBSPOT_ACCESS_TOKEN;

  const hubspotClient = new hubspot.Client({
    accessToken: process.env["PRIVATE_APP_ACCESS_TOKEN"],
  });

  const {
   email
  } = context.parameters;
  const { hs_object_id } = context.propertiesToSend;

   const workflowId = 1776571475; // Replace with your actual workflow ID
    
      const url = `https://api.hubapi.com/automation/v2/workflows/${workflowId}/enrollments/contacts/${email}`;
    
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
    
      if (!response.ok) {
        const error = await response.json();
        console.error(error);
        throw new Error("Workflow enrollment failed");
      }
    
      return { success: true };
 
  // const clear = await hubspotClient.crm.contacts.basicApi.update(hs_object_id, {
  //   properties: {
  //     assign_agent_by_rotation: "",
  //     assigned_agent: "",
  //     marketing_qualified: false,
  //   },
  // });

  // const apiResponse = await hubspotClient.crm.contacts.basicApi.update(
  //   hs_object_id,
  //   {
  //     properties: {
        
  //       status: "active", // VALOR INTERNO
  //       // attachment: file,
  //     },
  //   },
  // );

  return apiResponse;
};
