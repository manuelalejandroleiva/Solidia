// for HubSpot API calls
const hubspot = require("@hubspot/api-client");

// Initialize HubSpot API client

// exports.main = async (event, callback) => {
exports.main = async (event, callback) => {
  const hubspotAPIKey = process.env.HUBSPOT_ACCESS_TOKEN;

  const email = event.inputFields["email"];
  const owner = event.inputFields["owner"];

  const publicObjectSearchRequest = {
    filterGroups: [
      {
        filters: [
          {
            propertyName: "email",
            operator: "EQ",
            value: email,
          },
          {
            propertyName: "hubspot_owner_id",
            operator: "EQ",
            value: owner,
          },
        ],
      },
    ],
    sorts: [""],
    properties: ["email", "hubspot_owner_id"],
    limit: 10,
    after: "0",
  };

  const object_id = "2-33301502";
  const uri = `https://api.hubapi.com/crm/v3/objects/${object_id}/search`;
  const response = await fetch(uri, {
    headers: {
      Authorization: `Bearer ${hubspotAPIKey}`,
      "content-type": "application/json",
    },
    method: "POST",
    body: JSON.stringify(publicObjectSearchRequest),
  });
  const jsonData = await response.json();

  if (jsonData.total > 0) {
    callback({
      outputFields: {
        contact_lead_exist: true,
        contact_lead_id: jsonData.results[0].properties.hs_object_id,
      },
    });
  } else {
    callback({
      outputFields: {
        contact_lead_exist: false,
        contact_lead_id: "",
      },
    });
  }
};
