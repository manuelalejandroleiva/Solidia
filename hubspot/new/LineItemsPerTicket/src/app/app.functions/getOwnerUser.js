const hubspot = require("@hubspot/api-client");

exports.main = async (context = {}) => {
  const token = process.env["PRIVATE_APP_ACCESS_TOKEN"];
  const hubspotClient = new hubspot.Client({
    accessToken: token,
  });
  const { userId } = context.parameters;
  const { hs_object_id } = context.propertiesToSend;

  const apiResponses = await hubspotClient.crm.owners.ownersApi.getById(userId, "userId");
  
  return { owner: apiResponses };
};
