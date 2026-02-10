// for HubSpot API calls
const hubspot = require("@hubspot/api-client");
const { BatchReadInputSimplePublicObjectId } = require("@hubspot/api-client/lib/codegen/crm/companies");

// Initialize HubSpot API client

exports.main = async (context = {}) => {
  const token = process.env["PRIVATE_APP_ACCESS_TOKEN"];
  const getAssociatedLineItems = [];

  const lineItemsProperties = [
    "hs_recurring_billing_start_date",
    "hs_recurring_billing_period",
    "local_de_interes",
    "dias_adicionales_al_contrato",
    "amount",
    "hs_sku",
    "cantidad_de_unidades",
    "quantity",
    "reporte",
    "hs_product_id",
    "price",
    "name",
    "hs_discount_percentage",
    "discount",
    "recurringbillingfrequency",
    "currency",
    "precio_por__seats",
  ];

  const hubspotClient = new hubspot.Client({
    accessToken: token,
  });

  const { hs_object_id } = context.propertiesToSend;

  const email = undefined;
  let after = undefined;
  const limit = 100;
  const archived = false;
  const agents = [];

  // try {
  // do {
  const apiResponses = await hubspotClient.crm.tickets.associationsApi.getAll(
    hs_object_id,
    "deals",
  );
  const dealId = apiResponses.results?.[0].id;
  const lineItemsResponse = await hubspotClient.crm.deals.associationsApi.getAll(
    dealId,
    "line_items",
  );

  const lineItemIds = lineItemsResponse.results.map(association => association.id);

  const data = {
    inputs: lineItemIds.map((id) => ({ id })),
    properties: lineItemsProperties,
  };

  const lineItemsDetails = await hubspotClient.crm.lineItems.batchApi.read(data);

  for (const item of lineItemsDetails.results) {
    const lineItem = {
      ...item.properties,
      id: item.id,
    }
    getAssociatedLineItems.push(lineItem);
  }
  console.log("ok");
  return getAssociatedLineItems;
  // } catch (e) {
  //   e.message === "HTTP request failed" ? console.error(JSON.stringify(e.response, null, 2)) : console.error(e);
  // }
  // const apiResponse = await hubspotClient.crm.contacts.getAll();

  // const response = apiResponse.map((contact) => contact.properties);
};
