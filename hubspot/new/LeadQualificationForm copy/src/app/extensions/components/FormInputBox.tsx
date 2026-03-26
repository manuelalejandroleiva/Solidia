import { Flex, Box } from "@hubspot/ui-extensions";
import React from "react";

export default function FormInputBox({ children }) {
  return (
    <Flex direction="row" justify="center" gap="large">
      <Box flex={2 / 3}>
        {children}
      </Box>
    </Flex>
  );
}
