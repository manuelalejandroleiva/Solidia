exports.main = async (event, callback) => {
    const token = process.env.HUBSPOT_ACCESS_TOKEN;
  
    const { workflowId, email } = event.inputFields;
  
    const url = `https://api.hubapi.com/automation/v3/workflows/${workflowId}/enrollments/contacts/${encodeURIComponent(
      email
    )}`;
  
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
  };
  