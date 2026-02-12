const hubspot = require("@hubspot/api-client");

exports.main = async (context = {}) => {
  const hubspotClient = new hubspot.Client({
    accessToken: process.env["PRIVATE_APP_ACCESS_TOKEN"],
  });

  const {
    location,
    range,
    isRotation,
    segment,
    agent,
    lead_notes,
    realtyReps,
  } = context.parameters;
  const { hs_object_id } = context.propertiesToSend;

  console.log(
    `Contact: ${hs_object_id}, Parameters: ${location} ${range} ${segment} ${isRotation} ${agent}`,
  );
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
        assign_agent_by_rotation: isRotation,
        user_assigned_agent: agent,
        marketing_qualified: true,
        preferred_area: location,
        client_segment: segment,
        lead_notes: lead_notes ?? "",
        realty_reps_on_call: realtyReps,
        // attachment: file,
      },
    },
  );

  return apiResponse;
};
