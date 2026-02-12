import {
  Button,
  Flex,
  Modal,
  ModalBody,
  ModalFooter,
  Text,
} from "@hubspot/ui-extensions";
import React, { useRef } from "react";
import AddAttachmentIframeModal from "./AddAttachmentIframeModal";

export default function TestButton({ actions }) {
  const iframeRef = useRef(null);
  const handleClick = () => {
    actions.openIframeModal({
      uri: "https://wikipedia.com/", // this is a relative link. Some links will be blocked since they don't allow iframing
      height: 1000,
      width: 1000,
      title: "Wikipedia in an Iframe",
      flush: true,
    });
  };

  return (
    <>
      <Flex direction="column" align="start" gap="medium">
        <Button
          overlay={
            <Modal id="default-modal" title="Example modal" width="md">
              <ModalBody>
                <Text>Welcome to my modal. Thanks for stopping by!</Text>
                <Text>
                  Close the modal by clicking the X in the top right, or using
                  the button below
                </Text>
                {/* <AddAttachmentIframeModal contactId={123} /> */}
              </ModalBody>
              <ModalFooter>
                <Button onClick={() => actions.closeOverlay("default-modal")}>
                  Close modal
                </Button>
              </ModalFooter>
            </Modal>
          }
        >
          Open modal
        </Button>
        <Button type="submit" onClick={handleClick}>
          Click me
        </Button>
      </Flex>
    </>
  );
}
