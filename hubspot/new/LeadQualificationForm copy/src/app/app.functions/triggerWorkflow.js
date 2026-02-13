exports.main = async (event, callback) => {
    const token = process.env.HUBSPOT_ACCESS_TOKEN;
  
    const workflowId = 1776571475; // Replace with your actual workflow ID
  
    const url = `https://api.hubapi.com/automation/v4/flows/${workflowId}`;
  
    const response = await fetch(url, {
      method: "GET",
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
  