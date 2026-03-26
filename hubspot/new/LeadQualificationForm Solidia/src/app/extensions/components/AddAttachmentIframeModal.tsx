import { Flex } from "@hubspot/ui-extensions";
import React, { useRef, useEffect } from "react";

export default function AddAttachmentIframeModal({ contactId }) {
  const iframeRef = useRef(null);

  useEffect(() => {
    if (iframeRef.current) {
      // Enviar el contactId al iframe cuando esté disponible
      iframeRef.current.contentWindow.postMessage({ contactId }, "*");
    }
  }, [contactId]);

  const loadIframeContent = () => {
    const iframe = iframeRef.current;
    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

    iframeDoc.open();
    iframeDoc.write(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Upload Image to HubSpot</title>
            </head>
            <body>
                <form id="uploadForm" enctype="multipart/form-data">
                    <input type="file" id="fileInput" name="image" accept="image/*" />
                    <button type="submit">Upload</button>
                </form>
                <p id="status"></p>

                <script>
                    // Listener para recibir mensajes de React
                    window.addEventListener('message', function(event) {
                        if (event.data.contactId) {
                            document.getElementById('contactId').value = event.data.contactId;
                        }
                    });

                    document.getElementById('uploadForm').addEventListener('submit', function(event) {
                        event.preventDefault();
                        
                        const fileInput = document.getElementById('fileInput');
                        const contactId = document.getElementById('contactId').value;
                        const file = fileInput.files[0];

                        if (!file || !contactId) {
                            document.getElementById('status').textContent = 'Please select a file and enter a Contact ID.';
                            return;
                        }

                        const formData = new FormData();
                        formData.append('file', file);

                        fetch('https://api.hubapi.com/files/v3/files', {
                            method: 'POST',
                            headers: {
                                'Authorization': 'Bearer YOUR_ACCESS_TOKEN',
                            },
                            body: formData,
                        })
                        .then(response => response.json())
                        .then(data => {
                            if (data && data.id) {
                                // Associate the file with the contact
                                fetch(\`https://api.hubapi.com/crm/v3/objects/contacts/\${contactId}/associations/\${data.id}/3\`, {
                                    method: 'PUT',
                                    headers: {
                                        'Authorization': 'Bearer YOUR_ACCESS_TOKEN',
                                        'Content-Type': 'application/json',
                                    },
                                })
                                .then(response => response.json())
                                .then(data => {
                                    document.getElementById('status').textContent = 'Upload and association successful!';
                                })
                                .catch(error => {
                                    document.getElementById('status').textContent = 'Association failed!';
                                });
                            } else {
                                document.getElementById('status').textContent = 'Upload failed!';
                            }
                        })
                        .catch(error => {
                            document.getElementById('status').textContent = 'Upload failed!';
                        });
                    });
                </script>
            </body>
            </html>
        `);
    iframeDoc.close();
  };

  return (
    <Flex>
      <iframe
        ref={iframeRef}
        title="Upload Image to HubSpot"
        style={{ width: "100%", height: "400px", border: "none" }}
        onLoad={loadIframeContent}
      />
    </Flex>
  );
}
