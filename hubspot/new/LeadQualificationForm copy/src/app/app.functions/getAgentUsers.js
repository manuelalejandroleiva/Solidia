// for HubSpot API calls
const hubspot = require("@hubspot/api-client");

// Initialize HubSpot API client

exports.main = async (context = {}) => {
  const token = process.env["PRIVATE_APP_ACCESS_TOKEN"];
  const hubspotClient = new hubspot.Client({
    accessToken: token,
  });
  const email = undefined;
  let after = undefined;
  const limit = 100;
  const archived = false;
  const agents = [];

  do {
    const apiResponses = await hubspotClient.crm.owners.ownersApi.getPage(email, after, limit, archived);
    agents.push(...apiResponses.results);

    after = apiResponses?.paging?.next.after;
  } while (after && after !== "0");
  return agents.filter(a=>a.userId);
};
