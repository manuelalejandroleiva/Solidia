const hubspot = require("@hubspot/api-client");

exports.main = async (context = {}) => {
  const hubspotClient = new hubspot.Client({
    accessToken: process.env.PRIVATE_APP_ACCESS_TOKEN,
  });

  const { contacto_mql, propertyLabel } = context.parameters || {};
  const { hs_object_id } = context.propertiesToSend;

  if (!hs_object_id) throw new Error("hs_object_id is required");
  if (!contacto_mql) throw new Error("status parameter is required");
  if (!propertyLabel) throw new Error("propertyLabel parameter is required");

  // 🔹 Step 1: Get all contact properties
  const propertiesResponse = await hubspotClient.crm.properties.coreApi.getAll("contacts");
  const allProperties = propertiesResponse.results; // ✅ use `results` directly

  // 🔹 Step 2: Find the property by label
  const property = allProperties.find(p => p.label === propertyLabel);
  if (!property) {
    throw new Error(`No contact property found with label "${propertyLabel}"`);
  }

  const internalName = property.name;

  // 🔹 Step 3: Validate the status value (for dropdown/select properties)
  const allowedOptions = property.options?.map(opt => opt.value) || [];
  if (allowedOptions.length > 0 && !allowedOptions.includes(contacto_mql)) {
    throw new Error(
      `Invalid status value "${contacto_mql}" for property "${propertyLabel}". Allowed values: ${allowedOptions.join(", ")}`
    );
  }

  // 🔹 Step 4: Update the contact
  await hubspotClient.crm.contacts.basicApi.update(hs_object_id, {
    properties: {
      [internalName]: contacto_mql,
    },
  });

  return {
    success: true,
    hs_object_id,
    propertyLabel,
    contacto_mql,
  };
};
